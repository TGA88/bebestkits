#!/usr/bin/env python3
"""Make a Brandkit brand from a brand.md (see references/brands.md).

    new_brand.py brand.md --name acme [--project DIR] [--typography FILE] [--shadows FILE] [--semantic FILE]

Writes <project>/brandkit/<name>/:
    theme.css, ds.css, ds.js   what pages link to
    palette.html               every role and state with contrast ratios, to review with the user
    spec/                      the inputs, so the brand can be rebuilt or edited later
Prints contrast warnings. Uses the generator bundled in this skill (Python 3, no dependencies).
"""
import argparse
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
GEN = SKILL / "generator"
VERSION = (SKILL / "VERSION").read_text(encoding="utf-8").strip()


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("brand_md", type=Path)
    ap.add_argument("--name", required=True, help="folder name: lowercase letters, digits, dashes")
    ap.add_argument("--project", type=Path, default=Path("."))
    ap.add_argument("--typography", type=Path, help="typography.md (default: the bundled one)")
    ap.add_argument("--shadows", type=Path, help="shadows.md (default: the bundled one)")
    ap.add_argument("--semantic", type=Path, help="semantic overrides for this brand (optional)")
    a = ap.parse_args()
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", a.name):
        print("--name: use lowercase letters, digits and dashes", file=sys.stderr)
        return 2
    if not a.brand_md.is_file():
        print(f"{a.brand_md} not found", file=sys.stderr)
        return 2

    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        for part in ["tools", "system", "kit"]:
            shutil.copytree(GEN / part, root / part)
        bdir = root / "brands" / a.name
        bdir.mkdir(parents=True)
        shutil.copyfile(a.brand_md, bdir / "brand.md")
        shutil.copyfile(a.typography or GEN / "brands" / "reference" / "typography.md", bdir / "typography.md")
        shutil.copyfile(a.shadows or GEN / "brands" / "reference" / "shadows.md", bdir / "shadows.md")
        if a.semantic:
            shutil.copyfile(a.semantic, bdir / "semantic.md")

        build = subprocess.run([sys.executable, "-I", str(root / "tools" / "build-tokens.py"), a.name], capture_output=True, text=True)
        log = (build.stdout + build.stderr).strip()
        if build.returncode != 0:
            print(log, file=sys.stderr)
            print("\nthe brand was not built; fix brand.md (see references/brands.md)", file=sys.stderr)
            return 1
        subprocess.run([sys.executable, "-I", str(root / "tools" / "palette.py"), a.name], capture_output=True, text=True)

        dist = root / "dist" / a.name
        dest = (a.project / "brandkit" / a.name).resolve()
        stamp = dest.parent / "VERSION"
        if not stamp.exists() and not any((p / "ds.css").exists() for p in dest.parent.glob("*/")):
            dest.parent.mkdir(parents=True, exist_ok=True)
            stamp.write_text(VERSION + "\n", encoding="utf-8")
        dest.mkdir(parents=True, exist_ok=True)
        for f in ["theme.css", "ds.css", "ds.js", "palette.html"]:
            if (dist / f).exists():
                shutil.copyfile(dist / f, dest / f)
        spec = dest / "spec"
        spec.mkdir(exist_ok=True)
        for f in bdir.iterdir():
            shutil.copyfile(f, spec / f.name)
        if (dist / "colors.md").exists():
            shutil.copyfile(dist / "colors.md", spec / "colors-derived.md")

    warnings = [l for l in log.splitlines() if "warning" in l.lower()]
    print(f"brand '{a.name}' written to {dest}")
    print(f"review the colors: {dest / 'palette.html'}")
    if warnings:
        print(f"\n{len(warnings)} contrast warning(s) (text or border that may be hard to read):")
        for w in warnings:
            print("  " + w)
    else:
        print("no contrast warnings")
    print(f"\nnext: new_prototype.py --brand {a.name} --page … --out … --project {a.project}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
