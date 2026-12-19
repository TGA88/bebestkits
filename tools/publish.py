#!/usr/bin/env python3
"""Put a kit's built output into bebestkits and set the versions (for maintainers).

    python3 tools/publish.py <plugin> <built skill folder>  --kit KIT [--description TEXT] [--dry-run]
    python3 tools/publish.py <plugin> <built plugin folder> --kit KIT [--description TEXT] [--dry-run]

    python3 tools/publish.py brandkit ../brandkit-design-system/dist/skills/brandkit-prototype --kit brandkit
    python3 tools/publish.py task-flow ../component-repo-kit/plugins/task-flow --kit component-repo-kit

A skill folder holds SKILL.md (name = folder name), VERSION and CHANGELOG.md; it goes into
plugins/<plugin>/skills/<skill>/ and the plugin takes the highest VERSION of its skills.
A plugin folder holds .claude-plugin/plugin.json with a version; it replaces plugins/<plugin>/ as a whole.

First the input is scanned (tools/scan.py: banned words, e-mail addresses, home-folder paths) and nothing
is published if it finds anything. Then the script:
  - replaces the old folder as a whole (nothing old is left behind)
  - refuses when the content changed but the version did not (users would not get it)
  - sets the version in plugin.json only (Claude Code reads it there; the marketplace entry has none)
  - records the kit as the marketplace entry's category, so README and tools can group plugins by kit,
    and refuses a plugin name that another kit already uses
  - writes dist/<skill>.skill for each skill and dist/<plugin>-plugin.zip, for the GitHub release
Then commit, tag <plugin>-v<version>, push and make the release (MAINTAINING.md).
Python standard library only.
"""
import argparse
import filecmp
import json
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MARKET = ROOT / ".claude-plugin" / "marketplace.json"
SEMVER = re.compile(r"(\d+)\.(\d+)\.(\d+)")
NAME = re.compile(r"[a-z0-9][a-z0-9-]*")
IGNORE = shutil.ignore_patterns(".DS_Store", "__pycache__", "node_modules", ".git", "evals")


def same_tree(a: Path, b: Path) -> bool:
    if not a.is_dir() or not b.is_dir():
        return False
    c = filecmp.dircmp(a, b, ignore=[".DS_Store", "__pycache__"])
    if c.left_only or c.right_only or c.funny_files:
        return False
    if filecmp.cmpfiles(a, b, c.common_files, shallow=False)[1:] != ([], []):
        return False
    return all(same_tree(a / d, b / d) for d in c.common_dirs)


def vkey(v: str):
    m = SEMVER.fullmatch(v or "")
    if not m:
        sys.exit(f"version must be MAJOR.MINOR.PATCH, got '{v}'")
    return tuple(int(x) for x in m.groups())


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8").strip() if p.exists() else ""


def check_skill(d: Path) -> str:
    m = re.search(r"^name:\s*(\S+)", read(d / "SKILL.md"), re.M)
    if not m or m.group(1) != d.name:
        sys.exit(f"{d / 'SKILL.md'}: name must be '{d.name}' (the folder name)")
    v = read(d / "VERSION")
    vkey(v)
    if not re.search(rf"^## {re.escape(v)}\b", read(d / "CHANGELOG.md"), re.M):
        sys.exit(f"{d / 'CHANGELOG.md'}: needs a '## {v}' heading")
    return v


def zip_dir(src: Path, out: Path, top: str) -> None:
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(src.rglob("*")):
            if f.is_file() and f.name != ".DS_Store" and "__pycache__" not in f.parts:
                z.write(f, Path(top) / f.relative_to(src))


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("plugin")
    ap.add_argument("source", type=Path)
    ap.add_argument("--kit", required=True, help="the kit this plugin belongs to (brandkit, component-repo-kit, …)")
    ap.add_argument("--description", help="plugin description (needed for a new plugin made from a skill)")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    if not NAME.fullmatch(a.plugin) or not NAME.fullmatch(a.kit):
        sys.exit("plugin and kit names: lowercase letters, digits and dashes")

    src = a.source.resolve()
    is_plugin = (src / ".claude-plugin" / "plugin.json").is_file()
    if not is_plugin and not (src / "SKILL.md").is_file():
        sys.exit(f"{src}: neither a skill (SKILL.md) nor a plugin (.claude-plugin/plugin.json)")
    if subprocess.run([sys.executable, str(ROOT / "tools" / "scan.py"), str(src)]).returncode:
        sys.exit("not published: the scan found words that must not be published (see above); fix them at the source")

    market = json.loads(MARKET.read_text(encoding="utf-8"))
    entry = next((p for p in market["plugins"] if p["name"] == a.plugin), None)
    if entry and entry.get("category") not in (None, a.kit):
        sys.exit(f"plugin name '{a.plugin}' already belongs to kit '{entry['category']}'")
    pdir = ROOT / "plugins" / a.plugin

    if is_plugin:
        meta = json.loads((src / ".claude-plugin" / "plugin.json").read_text(encoding="utf-8"))
        if meta.get("name") != a.plugin:
            sys.exit(f"plugin.json name is '{meta.get('name')}', expected '{a.plugin}'")
        new = meta.get("version", "")
        for d in (src / "skills").glob("*/") if (src / "skills").is_dir() else []:
            if (d / "SKILL.md").exists() and (d / "VERSION").exists():
                check_skill(d)
        old_meta = pdir / ".claude-plugin" / "plugin.json"
        old = json.loads(old_meta.read_text(encoding="utf-8")).get("version") if old_meta.exists() else None
        changed = not same_tree(src, pdir)
        label = a.plugin
    else:
        new = check_skill(src)
        dest = pdir / "skills" / src.name
        old = read(dest / "VERSION") or None
        changed = not same_tree(src, dest)
        label = f"{a.plugin}/{src.name}"
    vkey(new)
    if old and changed and vkey(new) <= vkey(old):
        sys.exit(f"{label} changed but its version is still {new} (was {old}): bump it and add a changelog entry")
    if entry is None and not is_plugin and not a.description:
        sys.exit(f"'{a.plugin}' is a new plugin: pass --description")
    print(f"{label}: {old or 'new'} -> {new}" + ("" if changed else " (same content)"))
    if a.dry_run:
        return 0

    if is_plugin:
        if changed:
            if pdir.exists():
                shutil.rmtree(pdir)
            shutil.copytree(src, pdir, ignore=IGNORE)
        meta = json.loads((pdir / ".claude-plugin" / "plugin.json").read_text(encoding="utf-8"))
    else:
        if changed:
            if dest.exists():
                shutil.rmtree(dest)
            shutil.copytree(src, dest, ignore=IGNORE)
        pj = pdir / ".claude-plugin" / "plugin.json"
        pj.parent.mkdir(parents=True, exist_ok=True)
        meta = json.loads(pj.read_text(encoding="utf-8")) if pj.exists() else {
            "name": a.plugin, "author": {"name": market["owner"]["name"]}}
        found = [read(d / "VERSION") for d in (pdir / "skills").iterdir() if (d / "VERSION").exists()]
        meta["version"] = max(found + [new], key=vkey)
        if a.description:
            meta["description"] = a.description
        pj.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    version = meta["version"]

    if entry is None:
        entry = {"name": a.plugin, "source": f"./plugins/{a.plugin}"}
        market["plugins"].append(entry)
    entry.pop("version", None)
    entry["description"] = a.description or meta.get("description") or entry.get("description", "")
    entry["category"] = a.kit
    market["plugins"].sort(key=lambda p: (p.get("category", ""), p["name"]))
    MARKET.write_text(json.dumps(market, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    out = ROOT / "dist"
    out.mkdir(exist_ok=True)
    assets = []
    for d in sorted((pdir / "skills").glob("*/")) if (pdir / "skills").is_dir() else []:
        if (d / "SKILL.md").exists():
            zip_dir(d, out / f"{d.name}.skill", d.name)
            assets.append(f"dist/{d.name}.skill")
    zip_dir(pdir, out / f"{a.plugin}-plugin.zip", a.plugin)
    assets.append(f"dist/{a.plugin}-plugin.zip")
    print(f"plugin {a.plugin} {version} (kit {a.kit}) · wrote {' '.join(assets)}")
    print(f"next: git add -A && git commit -m '{a.plugin} {version}' && git tag -a {a.plugin}-v{version} -m '{a.plugin} {version}' && git push --follow-tags")
    print(f"      gh release create {a.plugin}-v{version} {' '.join(assets)} --title '{a.plugin} {version}' --notes-file <changelog part>")
    return 0


if __name__ == "__main__":
    sys.exit(main())
