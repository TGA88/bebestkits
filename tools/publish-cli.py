#!/usr/bin/env python3
"""Get a command-line tool (an npm package) ready to ship as a bebestkits release asset (for maintainers).

    python3 tools/publish-cli.py <package .tgz from npm pack> [--dry-run]
    python3 tools/publish-cli.py ../component-repo-kit/cli/crk-0.4.0.tgz

CLIs are not kept in git: each version is one release asset, tag <cli>-v<version>, and users install it with
    npm install -g https://github.com/TGA88/bebestkits/releases/download/<cli>-v<version>/<cli>-<version>.tgz
The script unpacks the package, scans every file in it (tools/scan.py: banned words, e-mail addresses,
home-folder paths; nothing is shipped if it finds anything), refuses a version that already has a tag,
copies it to dist/<cli>-<version>.tgz and prints the release command and the install line for README.
A release asset never passes the pre-push hook, so this scan is the only check: always ship through here.
Python standard library only.
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO = "TGA88/bebestkits"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("tgz", type=Path)
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    with tempfile.TemporaryDirectory() as tmp, tarfile.open(a.tgz) as t:
        t.extractall(tmp, filter="data")
        pj = next(Path(tmp).glob("*/package.json"), None)
        if not pj:
            sys.exit(f"{a.tgz}: no package.json inside (make it with npm pack)")
        meta = json.loads(pj.read_text(encoding="utf-8"))
        cli = meta.get("name", "").split("/")[-1]
        ver = meta.get("version", "")
        if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", cli) or not re.fullmatch(r"\d+\.\d+\.\d+", ver):
            sys.exit(f"package.json: name '{meta.get('name')}' / version '{ver}' not usable")
        if subprocess.run([sys.executable, str(ROOT / "tools" / "scan.py"), str(pj.parent)]).returncode:
            sys.exit("not shipped: the scan found words that must not be published (see above); fix them at the source")
    tag = f"{cli}-v{ver}"
    if subprocess.run(["git", "-C", str(ROOT), "rev-parse", "-q", "--verify", f"refs/tags/{tag}"],
                      capture_output=True).returncode == 0:
        sys.exit(f"tag {tag} already exists: bump the version in package.json")
    name = f"{cli}-{ver}.tgz"
    print(f"{cli} {ver}: scanned, ok")
    if a.dry_run:
        return 0
    (ROOT / "dist").mkdir(exist_ok=True)
    shutil.copyfile(a.tgz, ROOT / "dist" / name)
    print(f"next: git tag {tag} && git push origin {tag}")
    print(f"      gh release create {tag} dist/{name} --title '{cli} {ver}' --notes-file <changelog part>")
    print(f"install: npm install -g https://github.com/{REPO}/releases/download/{tag}/{name}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
