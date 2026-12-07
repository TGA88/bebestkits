#!/usr/bin/env python3
"""Bring a prototype project's kit files up to this skill's version.

    update_project.py [--project DIR] [--dry-run]

A project keeps its own copy of the kit in <project>/brandkit/<brand>/ (theme.css, ds.css, ds.js),
copied once when the first page was made, so a newer skill does not reach it by itself. This
script refreshes those copies:
    brands bundled with the skill (reference, sample)  copied again from the skill
    brands made with new_brand.py (they have spec/)     rebuilt from spec/ with this skill's generator
    any other folder                                    left as it is, and reported
Pages, brandkit/ext.css (your own components) and data files are never touched.
The previous files go to brandkit/.backup/<old version>/ first. Writes brandkit/VERSION.
Then checks every page with check_page.py. No dependencies.
"""
import argparse
import shutil
import subprocess
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
BUNDLED = SKILL / "assets" / "brands"
FILES = ["theme.css", "ds.css", "ds.js"]
VERSION = (SKILL / "VERSION").read_text(encoding="utf-8").strip()


def project_version(kit: Path) -> str:
    f = kit / "VERSION"
    return f.read_text(encoding="utf-8").strip() if f.exists() else "unknown (before 1.1.0)"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--project", type=Path, default=Path("."), help="folder the prototype lives in (default: current)")
    ap.add_argument("--dry-run", action="store_true", help="only say what would change")
    a = ap.parse_args()
    project = a.project.resolve()
    kit = project / "brandkit"
    brands = sorted(p for p in kit.iterdir() if p.is_dir() and not p.name.startswith(".")
                    and all((p / f).exists() for f in FILES)) if kit.is_dir() else []
    if not brands:
        print(f"no brand folders in {kit}: nothing to update", file=sys.stderr)
        return 2
    old = project_version(kit)
    print(f"project kit: {old} -> skill: {VERSION}")

    plan = []
    for b in brands:
        spec = b / "spec"
        if (spec / "brand.md").exists():
            plan.append((b, "rebuild from spec/"))
        elif (BUNDLED / b.name).is_dir():
            plan.append((b, "copy from the skill"))
        else:
            plan.append((b, None))
    for b, how in plan:
        print(f"  {b.name:<16} {how or 'left as it is (not bundled and no spec/brand.md)'}")
    if a.dry_run:
        return 0

    backup = kit / ".backup" / old.split()[0]
    for b, how in plan:
        if not how:
            continue
        dest = backup / b.name
        dest.mkdir(parents=True, exist_ok=True)
        for f in FILES + ["palette.html"]:
            if (b / f).exists():
                shutil.copyfile(b / f, dest / f)
        if how.startswith("copy"):
            for f in FILES:
                shutil.copyfile(BUNDLED / b.name / f, b / f)
        else:
            spec = b / "spec"
            cmd = [sys.executable, str(SKILL / "scripts" / "new_brand.py"), str(spec / "brand.md"),
                   "--name", b.name, "--project", str(project)]
            for opt, name in [("--typography", "typography.md"), ("--shadows", "shadows.md"), ("--semantic", "semantic.md")]:
                if (spec / name).exists():
                    cmd += [opt, str(spec / name)]
            r = subprocess.run(cmd, capture_output=True, text=True)
            if r.returncode:
                print(f"\n{b.name}: rebuild failed, the old files are kept in {dest}\n{r.stdout}{r.stderr}", file=sys.stderr)
                return 1
            warnings = [l for l in r.stdout.splitlines() if l.startswith("  ")]
            if warnings:
                print(f"{b.name}: contrast warnings\n" + "\n".join(warnings))
    (kit / "VERSION").write_text(VERSION + "\n", encoding="utf-8")
    print(f"updated to {VERSION} · previous files in {backup}")
    print(f"what changed: {SKILL / 'CHANGELOG.md'}")

    pages = sorted(p for p in project.rglob("*.html") if kit not in p.parents)
    if pages:
        r = subprocess.run([sys.executable, str(SKILL / "scripts" / "check_page.py"), *map(str, pages)],
                           capture_output=True, text=True)
        print("\n" + r.stdout.strip())
        if r.returncode:
            print("\nsome pages have errors with the new kit: fix them (see CHANGELOG.md for what changed)")
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
