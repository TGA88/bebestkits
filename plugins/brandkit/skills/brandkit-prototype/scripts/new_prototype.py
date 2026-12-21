#!/usr/bin/env python3
"""Start a Brandkit prototype page.

    new_prototype.py --list [--project DIR]
    new_prototype.py --brand reference --page list --out approvals.html [--project DIR] [--title "..."] [--lang en] [--force]

Copies the brand's theme.css, ds.css and ds.js into <project>/brandkit/<brand>/ (once; a brand made
with new_brand.py is already there) and writes the page from a template, linked to those files.
Pages: blank, list, form, dashboard, grid. No dependencies.
"""
import argparse
import re
import shutil
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
BUNDLED = SKILL / "assets" / "brands"
TEMPLATES = SKILL / "assets" / "templates"
FILES = ["theme.css", "ds.css", "ds.js"]
VERSION = (SKILL / "VERSION").read_text(encoding="utf-8").strip()
PAGES = ["blank", "list", "form", "dashboard", "grid", "tree"]


def brands(project: Path) -> dict:
    """name -> where it is ('project' wins over 'bundled')."""
    out = {p.name: "bundled" for p in sorted(BUNDLED.iterdir()) if all((p / f).exists() for f in FILES)}
    local = project / "brandkit"
    if local.is_dir():
        for p in sorted(local.iterdir()):
            if p.is_dir() and all((p / f).exists() for f in FILES):
                out[p.name] = "project"
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--list", action="store_true", help="list brands and pages")
    ap.add_argument("--brand", default="reference")
    ap.add_argument("--page", choices=PAGES, default="blank")
    ap.add_argument("--out", type=Path, help="page file to write, relative to --project")
    ap.add_argument("--project", type=Path, default=Path("."), help="folder the prototype lives in (default: current)")
    ap.add_argument("--title", help="page title (shown in the tab)")
    ap.add_argument("--lang", default="th", help="th (default; Buddhist-era dates) or en")
    ap.add_argument("--force", action="store_true", help="overwrite an existing page")
    a = ap.parse_args()
    project = a.project.resolve()
    found = brands(project)

    if a.list:
        print("brands:")
        for name, where in found.items():
            print(f"  {name:<16} {where}")
        print("pages: " + ", ".join(PAGES))
        return 0
    if a.brand not in found:
        print(f"unknown brand '{a.brand}'. Brands: {', '.join(found)}. Make one with new_brand.py.", file=sys.stderr)
        return 2
    if not a.out:
        print("--out is required (the page file to write)", file=sys.stderr)
        return 2

    dest = project / "brandkit" / a.brand
    stamp = project / "brandkit" / "VERSION"
    had_kit = any((p / "ds.css").exists() for p in (project / "brandkit").glob("*/")) if (project / "brandkit").is_dir() else False
    if found[a.brand] == "bundled" and not all((dest / f).exists() for f in FILES):
        dest.mkdir(parents=True, exist_ok=True)
        for f in FILES:
            shutil.copyfile(BUNDLED / a.brand / f, dest / f)
        print(f"copied brand '{a.brand}' to {dest}")
    if not had_kit:
        stamp.write_text(VERSION + "\n", encoding="utf-8")
    else:
        have = stamp.read_text(encoding="utf-8").strip() if stamp.exists() else "older than 1.1.0"
        if have != VERSION:
            print(f"note: this project's kit files are version {have}, the skill is {VERSION}; "
                  f"update_project.py --project {a.project} brings them up to date")

    page = (project / a.out).resolve()
    if page.exists() and not a.force:
        print(f"{page} exists; pass --force to overwrite", file=sys.stderr)
        return 2
    page.parent.mkdir(parents=True, exist_ok=True)
    rel = Path(*([".."] * len(page.parent.relative_to(project).parts)), "brandkit", a.brand).as_posix() \
        if page.parent != project else f"brandkit/{a.brand}"
    html = (TEMPLATES / f"{a.page}.html").read_text(encoding="utf-8")
    html = html.replace("{{ASSETS}}", rel)
    html = re.sub(r'<html lang="[^"]*"', f'<html lang="{a.lang}"', html, count=1)
    if a.title:
        html = re.sub(r"<title>.*?</title>", lambda m: "<title>" + a.title.replace("&", "&amp;").replace("<", "&lt;") + "</title>", html, count=1)
    page.write_text(html, encoding="utf-8")
    print(f"wrote {page} (template '{a.page}', brand '{a.brand}', lang {a.lang})")
    print("next: replace the sample content, then run check_page.py on it")
    return 0


if __name__ == "__main__":
    sys.exit(main())
