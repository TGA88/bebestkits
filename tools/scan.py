#!/usr/bin/env python3
"""Look for words that must never be published (company or client names, personal details).

    python3 tools/scan.py [PATH...]        files or folders on disk (default: the whole repo)
    python3 tools/scan.py --rev REV        the files as they are in a commit (used by the pre-push hook)

Two kinds of rules:
  - the banned list: one word or phrase per line, matched case-insensitively anywhere in a file.
    It lives OUTSIDE the repo, so the words themselves are never published:
    $BEBESTKITS_BANNED, or ~/.config/bebestkits/banned.txt. Lines starting with # are comments.
    The scan refuses to run without a list.
  - built-in patterns: e-mail addresses (except example ones) and home-folder paths
    (/Users/<name>/, /home/<name>/, C:\\Users\\<name>\\), which give away who built the file.
A hit prints the file, the line and the rule number, never the banned word. Exit 1 on any hit.
Python standard library only.
"""
import argparse
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", "dist", "__pycache__", "node_modules"}
EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}")
EXAMPLE_MAIL = re.compile(r"@(?:[a-z0-9-]+\.)*(?:example\.(?:com|org|net)|example|test|invalid|localhost)$|"
                          r"^(?:name|user|you|someone|noreply|no-reply)@", re.I)
HOME = re.compile(r"(?:/Users/|/home/|[A-Za-z]:\\\\?Users\\\\?)(?!Shared\b|<|\$|\{)[A-Za-z0-9._-]+")


def banned_list() -> list[str]:
    p = Path(os.environ.get("BEBESTKITS_BANNED") or Path.home() / ".config" / "bebestkits" / "banned.txt")
    if not p.is_file():
        sys.exit(f"scan: no banned list at {p}\n"
                 "make one (one word per line: company, client and project names, your name) and run again")
    words = [l.strip() for l in p.read_text(encoding="utf-8").splitlines() if l.strip() and not l.lstrip().startswith("#")]
    if not words:
        sys.exit(f"scan: {p} has no words")
    return words


def files_on_disk(paths):
    for root in paths:
        root = Path(root)
        if root.is_file():
            yield str(root), root.read_bytes()
            continue
        for dirpath, dirs, names in os.walk(root):
            dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
            for n in names:
                f = Path(dirpath) / n
                yield str(f.relative_to(ROOT) if f.is_relative_to(ROOT) else f), f.read_bytes()


def files_in_rev(rev):
    out = subprocess.run(["git", "-C", str(ROOT), "ls-tree", "-r", "-z", "--name-only", rev],
                         capture_output=True, check=True).stdout.decode()
    for name in filter(None, out.split("\0")):
        blob = subprocess.run(["git", "-C", str(ROOT), "show", f"{rev}:{name}"], capture_output=True, check=True).stdout
        yield f"{rev[:7]}:{name}", blob


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("paths", nargs="*")
    ap.add_argument("--rev")
    a = ap.parse_args()
    words = banned_list()
    pats = [re.compile(re.escape(w), re.I) for w in words]
    source = files_in_rev(a.rev) if a.rev else files_on_disk(a.paths or [ROOT])
    hits = files = 0
    for name, data in source:
        if b"\0" in data[:8192]:
            text = data.decode("latin-1")  # binary: still look for words
        else:
            text = data.decode("utf-8", errors="replace")
        files += 1
        for i, line in enumerate(text.splitlines(), 1):
            for k, p in enumerate(pats, 1):
                if p.search(line):
                    print(f"{name}:{i}: banned word #{k}")
                    hits += 1
            for m in EMAIL.finditer(line):
                if not EXAMPLE_MAIL.search(m.group(0)):
                    print(f"{name}:{i}: e-mail address")
                    hits += 1
            if HOME.search(line):
                print(f"{name}:{i}: home-folder path")
                hits += 1
    print(f"scan: {files} files, {len(words)} banned words, {hits} hit(s)", file=sys.stderr)
    return 1 if hits else 0


if __name__ == "__main__":
    sys.exit(main())
