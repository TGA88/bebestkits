#!/usr/bin/env python3
"""Put a built skill into a bebestkits plugin and bump the versions (for maintainers).

    python3 tools/publish.py <plugin> <built skill folder> [--description TEXT] [--dry-run]

    python3 tools/publish.py brandkit ../brandkit-design-system/dist/skill/brandkit-prototype

The skill folder must hold SKILL.md (name = folder name), VERSION (MAJOR.MINOR.PATCH) and
CHANGELOG.md with a "## <version>" heading. The script:
  - replaces plugins/<plugin>/skills/<skill>/ with the built folder (nothing old is left behind)
  - sets the plugin's version in plugin.json to the skill's VERSION (Claude Code reads it from there;
    the marketplace entry carries no version); a plugin with several skills takes the highest one
  - refuses when the content changed but the version did not, because users would not get it
  - writes dist/<skill>.skill and dist/<plugin>-plugin.zip for the GitHub release, for apps that
    take an upload (claude.ai: Customize > Skills or Customize > Plugins > Upload plugin)
Then commit, tag <plugin>-v<version>, push, and make the release (see MAINTAINING.md).
Python standard library only.
"""
import argparse
import filecmp
import json
import re
import shutil
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MARKET = ROOT / ".claude-plugin" / "marketplace.json"
SEMVER = re.compile(r"(\d+)\.(\d+)\.(\d+)")


def same_tree(a: Path, b: Path) -> bool:
    if not a.is_dir() or not b.is_dir():
        return False
    c = filecmp.dircmp(a, b)
    if c.left_only or c.right_only or c.funny_files:
        return False
    if filecmp.cmpfiles(a, b, c.common_files, shallow=False)[1:] != ([], []):
        return False
    return all(same_tree(a / d, b / d) for d in c.common_dirs)


def vkey(v: str):
    return tuple(int(x) for x in SEMVER.fullmatch(v).groups())


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("plugin")
    ap.add_argument("skill", type=Path)
    ap.add_argument("--description", help="plugin description (only needed for a new plugin)")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    src = a.skill.resolve()
    name = src.name
    md = src / "SKILL.md"
    if not md.is_file():
        sys.exit(f"{md} not found")
    m = re.search(r"^name:\s*(\S+)", md.read_text(encoding="utf-8"), re.M)
    if not m or m.group(1) != name:
        sys.exit(f"SKILL.md name must be '{name}' (the folder name)")
    version = (src / "VERSION").read_text(encoding="utf-8").strip() if (src / "VERSION").exists() else ""
    if not SEMVER.fullmatch(version):
        sys.exit(f"{src / 'VERSION'}: need MAJOR.MINOR.PATCH, got '{version}'")
    log = src / "CHANGELOG.md"
    if not log.exists() or not re.search(rf"^## {re.escape(version)}\b", log.read_text(encoding="utf-8"), re.M):
        sys.exit(f"{log}: needs a '## {version}' heading")
    if any(p.name in ("evals", ".git") for p in src.rglob("*") if p.is_dir()):
        sys.exit("the built skill contains evals/ or .git/: build it without them")

    pdir = ROOT / "plugins" / a.plugin
    dest = pdir / "skills" / name
    old = (dest / "VERSION").read_text(encoding="utf-8").strip() if (dest / "VERSION").exists() else None
    unchanged = same_tree(src, dest)
    if old and not unchanged and vkey(version) <= vkey(old):
        sys.exit(f"{name} changed but its VERSION is still {version} (was {old}): bump it and add a changelog entry")

    market = json.loads(MARKET.read_text(encoding="utf-8"))
    entry = next((p for p in market["plugins"] if p["name"] == a.plugin), None)
    if entry is None and not a.description:
        sys.exit(f"'{a.plugin}' is a new plugin: pass --description")

    print(f"{a.plugin}/{name}: {old or 'new'} -> {version}" + (" (same content)" if unchanged else ""))
    if a.dry_run:
        return 0

    if not unchanged:
        if dest.exists():
            shutil.rmtree(dest)
        shutil.copytree(src, dest, ignore=shutil.ignore_patterns(".DS_Store", "__pycache__"))

    skills = [d for d in (pdir / "skills").iterdir() if (d / "SKILL.md").exists()]
    found = [(d / "VERSION").read_text(encoding="utf-8").strip() for d in skills if (d / "VERSION").exists()]
    pversion = max(found + [version], key=vkey)

    pj = pdir / ".claude-plugin" / "plugin.json"
    pj.parent.mkdir(parents=True, exist_ok=True)
    meta = json.loads(pj.read_text(encoding="utf-8")) if pj.exists() else {
        "name": a.plugin, "description": a.description, "author": {"name": market["owner"]["name"]}}
    meta["version"] = pversion
    if a.description:
        meta["description"] = a.description
    pj.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    if entry is None:
        entry = {"name": a.plugin, "source": f"./plugins/{a.plugin}", "description": a.description}
        market["plugins"].append(entry)
    entry.pop("version", None)
    if a.description:
        entry["description"] = a.description
    MARKET.write_text(json.dumps(market, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    out = ROOT / "dist" / f"{name}.skill"
    out.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(dest.rglob("*")):
            if f.is_file() and f.name != ".DS_Store":
                z.write(f, Path(name) / f.relative_to(dest))
    pzip = ROOT / "dist" / f"{a.plugin}-plugin.zip"
    with zipfile.ZipFile(pzip, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(pdir.rglob("*")):
            if f.is_file() and f.name != ".DS_Store" and "__pycache__" not in f.parts:
                z.write(f, Path(a.plugin) / f.relative_to(pdir))
    print(f"plugin {a.plugin} {pversion} · wrote {out.relative_to(ROOT)} and {pzip.relative_to(ROOT)}")
    print(f"next: git add -A && git commit -m '{a.plugin} {pversion}' && git tag {a.plugin}-v{pversion} && git push --follow-tags")
    print(f"      gh release create {a.plugin}-v{pversion} {out.relative_to(ROOT)} {pzip.relative_to(ROOT)} --title '{a.plugin} {pversion}' --notes-file <changelog part>")
    return 0


if __name__ == "__main__":
    sys.exit(main())
