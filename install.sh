#!/usr/bin/env bash
# Install bebestkits skills into an agent tool that reads Agent Skills folders
# (Codex, Copilot, Cursor, Claude Code without plugins, ...). Claude Code users can use the
# plugin marketplace instead (see README).
#
#   install.sh <skill>... --tool <tool> [--project DIR]
#   install.sh <skill>... --dest DIR
#   install.sh --list
#
#   --tool claude          ~/.claude/skills            (Claude Code, every project)
#          claude-project  <project>/.claude/skills
#          codex           <project>/.agents/skills    (Codex, VS Code)
#          copilot         <project>/.github/skills
#   --project DIR          the project folder (default: current folder)
#   --dest DIR             any other skills folder
#   --ref REF              branch or tag to install from (default: main), e.g. brandkit-v1.1.0
#
# Straight from GitHub, no clone needed (needs curl and tar):
#   curl -fsSL https://raw.githubusercontent.com/TGA88/bebestkits/main/install.sh | bash -s -- brandkit-prototype --tool codex
# Running it again updates: the old skill folder is replaced as a whole.
set -euo pipefail

REPO="TGA88/bebestkits"
ref="main" tool="" project="." dest="" list=0 skills=()
die() { echo "install.sh: $*" >&2; exit 1; }

while [ $# -gt 0 ]; do
  case "$1" in
    --tool) tool="${2:-}"; shift 2 ;;
    --project) project="${2:-}"; shift 2 ;;
    --dest) dest="${2:-}"; shift 2 ;;
    --ref) ref="${2:-}"; shift 2 ;;
    --list) list=1; shift ;;
    -h|--help) sed -n '2,23p' "${BASH_SOURCE[0]:-/dev/null}" 2>/dev/null || echo "see https://github.com/$REPO"; exit 0 ;;
    -*) die "unknown option $1" ;;
    *) skills+=("$1"); shift ;;
  esac
done

# use this clone when run from one, otherwise download the repo
here=""
if [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "${BASH_SOURCE[0]}" ]; then here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; fi
if [ -n "$here" ] && [ -d "$here/plugins" ] && [ "$ref" = "main" ]; then
  src="$here"
else
  tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
  curl -fsSL "https://codeload.github.com/$REPO/tar.gz/$ref" | tar -xz -C "$tmp" || die "could not download $REPO ($ref)"
  src="$(find "$tmp" -mindepth 1 -maxdepth 1 -type d | head -1)"
fi

if [ "$list" = 1 ]; then
  for d in "$src"/plugins/*/skills/*/; do
    [ -f "$d/SKILL.md" ] || continue
    v="$(cat "$d/VERSION" 2>/dev/null || echo '-')"
    p="$(basename "$(dirname "$(dirname "$d")")")"
    printf '%-28s %-10s plugin %s\n' "$(basename "$d")" "$v" "$p"
  done
  exit 0
fi

[ ${#skills[@]} -gt 0 ] || die "name at least one skill (install.sh --list shows them)"
if [ -z "$dest" ]; then
  case "$tool" in
    claude) dest="$HOME/.claude/skills" ;;
    claude-project) dest="$project/.claude/skills" ;;
    codex) dest="$project/.agents/skills" ;;
    copilot) dest="$project/.github/skills" ;;
    "") die "give --tool (claude, claude-project, codex, copilot) or --dest DIR" ;;
    *) die "unknown tool '$tool': use --dest DIR for other tools" ;;
  esac
fi
mkdir -p "$dest"

for s in "${skills[@]}"; do
  found=""
  for d in "$src"/plugins/*/skills/"$s"; do [ -f "$d/SKILL.md" ] && found="$d"; done
  [ -n "$found" ] || die "no skill '$s' (install.sh --list shows them)"
  old="$(cat "$dest/$s/VERSION" 2>/dev/null || true)"
  new="$(cat "$found/VERSION" 2>/dev/null || echo '?')"
  rm -rf "${dest:?}/$s"
  cp -R "$found" "$dest/$s"
  if [ -n "$old" ]; then echo "updated $s $old -> $new in $dest"; else echo "installed $s $new in $dest"; fi
done
echo "start a new session of your agent so it loads the skill"
