#!/usr/bin/env python3
"""Review round for a prototype: one page where the people you build for say what is right and
what to change, and a summary of what they sent back.

    new_review.py --project . [--items review/items.md] [--title "..."] [--lang th|en]
                  [--pages a.html b.html ...] [--round N] [--force]
    new_review.py --read review/round-1 [more feedback-*.json ...]

Make: writes <project>/review/round-<N>/index.html (N = the next round) that shows every page of
the prototype in a frame with "right / needs a change" and a comment box, then the items to
confirm from items.md (rules built, assumptions, changes since the last round) with
"yes / no / not sure" and a comment. The answers of round N-1 (its feedback-*.json) show beside
each page and item. The reviewer opens the file in a browser, answers, and presses Send, which
downloads feedback-<name>.json; it goes back into review/round-<N>/.

items.md:  "## Group" headings, then "- item" lines. End an item with (page.html) to link it to
a page. Indented lines continue the item above. Lines before the first heading go into one group.

Read: prints a summary of the feedback files (needs a change and "no" first) and, for a round
folder, writes it to summary.md there. Format of the files: references/review.md. No dependencies.
"""
import argparse
import hashlib
import html
import json
import os
import re
import shutil
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
ASSETS = SKILL / "assets" / "review"
SKIP_DIRS = {"brandkit", "review", "node_modules", "spec"}
PAGE_REF = re.compile(r"\s*\(([^()\s]+\.html(?:[#?][^()\s]*)?)\)\s*$")
WORDS = {
    "th": {"group": "ข้อที่ต้องยืนยัน", "summary": "สรุปความเห็น", "round": "รอบที่", "reviewers": "ผู้ทบทวน",
           "change": "หน้าที่ต้องแก้", "no": "ข้อที่ตอบว่าไม่ใช่หรือไม่แน่ใจ", "notes": "ความเห็นอื่น ๆ บนหน้าและข้อ",
           "general": "ความเห็นทั่วไป", "open": "ยังไม่มีใครตอบ", "okpages": "หน้าที่ทุกคนบอกว่าถูกแล้ว",
           "yesitems": "ข้อที่ทุกคนตอบว่าใช่", "ok": "ถูกแล้ว", "chg": "ต้องแก้", "yes": "ใช่", "nope": "ไม่ใช่",
           "unsure": "ไม่แน่ใจ", "none": "ไม่มี", "page": "หน้า", "item": "ข้อ",
           "partial": "ตอบไม่ครบทุกคน", "missing": "ยังไม่ตอบ"},
    "en": {"group": "To confirm", "summary": "Feedback summary", "round": "Round", "reviewers": "Reviewers",
           "change": "Pages that need a change", "no": "Items answered no or not sure", "notes": "Other comments on pages and items",
           "general": "General comments", "open": "Not answered by anyone", "okpages": "Pages everyone said are right",
           "yesitems": "Items everyone answered yes", "ok": "right", "chg": "needs a change", "yes": "yes", "nope": "no",
           "unsure": "not sure", "none": "none", "page": "page", "item": "item",
           "partial": "Answered by some reviewers, not all", "missing": "not answered yet"},
}


def norm(text: str) -> str:
    return re.sub(r"\s+", " ", PAGE_REF.sub("", text)).strip().lower()


def find_pages(project: Path) -> list:
    out = []
    for p in project.rglob("*.html"):
        rel = p.relative_to(project)
        if SKIP_DIRS & set(rel.parts[:-1]) or any(part.startswith(".") for part in rel.parts):
            continue
        out.append(rel.as_posix())
    return sorted(out, key=lambda r: (r.count("/"), r != "index.html", r))


def page_title(path: Path) -> str:
    m = re.search(r"<title>(.*?)</title>", path.read_text(encoding="utf-8", errors="replace"), re.S | re.I)
    return html.unescape(re.sub(r"\s+", " ", m.group(1))).strip() if m else ""


def parse_items(text: str, default_group: str) -> list:
    groups, item = [], None
    for raw in text.splitlines():
        line = raw.rstrip()
        if m := re.match(r"^##\s+(.+)$", line):
            groups.append({"name": m.group(1).strip(), "items": []}); item = None
        elif m := re.match(r"^\s{0,3}[-*]\s+(.+)$", line):
            if not groups:
                groups.append({"name": default_group, "items": []})
            item = {"text": m.group(1).strip()}
            groups[-1]["items"].append(item)
        elif item is not None and line.strip() and raw[:1] in (" ", "\t"):
            item["text"] += "\n" + line.strip()
        elif not line.strip():
            item = None
    seen = set()
    for g in groups:
        for it in g["items"]:
            if m := PAGE_REF.search(it["text"]):
                it["page"] = m.group(1)
                it["text"] = PAGE_REF.sub("", it["text"]).strip()
            # id from the text, so answers kept in the browser stay with their item when items.md changes
            base = hashlib.sha1(norm(it["text"]).encode()).hexdigest()[:8]
            it["id"], k = base, 2
            while it["id"] in seen:
                it["id"], k = f"{base}-{k}", k + 1
            seen.add(it["id"])
    return [g for g in groups if g["items"]]


def read_feedback(paths) -> list:
    out = []
    for p in paths:
        try:
            data = json.loads(Path(p).read_text(encoding="utf-8"))
        except (OSError, ValueError) as e:
            print(f"skip {p}: {e}", file=sys.stderr)
            continue
        if data.get("kind") != "brandkit-review":
            print(f"skip {p}: not a brandkit review file", file=sys.stderr)
            continue
        data["_file"] = str(p)
        out.append(data)
    return out


def round_files(folder: Path) -> list:
    return sorted(folder.glob("feedback*.json"))


def brand_assets(project: Path, pages: list) -> str:
    for rel in pages:
        m = re.search(r'href="([^"]*brandkit/[^"/]+)/theme\.css"', (project / rel).read_text(encoding="utf-8", errors="replace"))
        if m and not m.group(1).startswith("http"):
            folder = ((project / rel).parent / m.group(1)).resolve()
            if (folder / "ds.css").exists():
                return str(folder)
    for d in sorted((project / "brandkit").glob("*/")):
        if (d / "ds.css").exists():
            return str(d)
    return ""


def make(a) -> int:
    project = a.project.resolve()
    pages = a.pages or find_pages(project)
    missing = [p for p in pages if not (project / p).is_file()]
    if missing:
        print(f"not found: {', '.join(missing)}", file=sys.stderr)
        return 2
    if not pages:
        print(f"no pages in {project}; make them with new_prototype.py first", file=sys.stderr)
        return 2
    assets = brand_assets(project, pages)
    if not assets:
        print("no brandkit/<brand>/ with ds.css in the project; make pages with new_prototype.py first", file=sys.stderr)
        return 2

    review = project / "review"
    done = sorted(int(m.group(1)) for d in review.glob("round-*") if (m := re.fullmatch(r"round-(\d+)", d.name)))
    n = a.round or ((done[-1] + 1) if done else 1)
    out_dir = review / f"round-{n}"
    out = out_dir / "index.html"
    if out.exists() and not a.force:
        print(f"{out} exists; pass --force to write it again (answers already given in a browser are kept)", file=sys.stderr)
        return 2

    first = (project / pages[0]).read_text(encoding="utf-8", errors="replace")
    lang = a.lang or (m.group(1) if (m := re.search(r'<html[^>]*\blang="([a-z]{2})', first)) else "th")
    lang = "en" if lang == "en" else "th"
    w = WORDS[lang]
    items_file = a.items or (review / "items.md")
    if a.items and not items_file.is_file():
        print(f"not found: {items_file}", file=sys.stderr)
        return 2
    groups = parse_items(items_file.read_text(encoding="utf-8"), w["group"]) if items_file.is_file() else []
    title = a.title or page_title(project / pages[0]) or project.name

    prev_n = n - 1 if n > 1 else None
    prev = read_feedback(round_files(review / f"round-{prev_n}")) if prev_n else []
    if prev_n and not prev:
        print(f"note: review/round-{prev_n} has no feedback-*.json yet; this round starts without last round's answers")
    prev_pages, prev_items = {}, {}
    for f in prev:
        for p in f.get("pages", []):
            if p.get("status") or p.get("comment"):
                prev_pages.setdefault(p["page"], []).append({"reviewer": f.get("reviewer", ""), "status": p.get("status"), "comment": p.get("comment", "")})
        for it in f.get("items", []):
            if it.get("answer") or it.get("comment"):
                prev_items.setdefault(norm(it.get("text", "")), []).append({"reviewer": f.get("reviewer", ""), "answer": it.get("answer"), "comment": it.get("comment", "")})
    for g in groups:
        for it in g["items"]:
            it["prev"] = prev_items.get(norm(it["text"]), [])

    out_dir.mkdir(parents=True, exist_ok=True)
    rel = lambda target: os.path.relpath(target, out_dir).replace(os.sep, "/")
    data = {
        "project": project.name, "title": title, "round": n, "lang": lang, "prevRound": prev_n,
        "key": "brandkit-review:" + hashlib.sha1(f"{project}|{n}".encode()).hexdigest()[:12],
        "pages": [{"path": p, "src": rel(project / p), "title": page_title(project / p)} for p in pages],
        "groups": groups, "prevPages": prev_pages,
        "prevGeneral": [{"reviewer": f.get("reviewer", ""), "general": f.get("general", "")} for f in prev],
    }
    css = (ASSETS / "review.css").read_text(encoding="utf-8")
    js = (ASSETS / "review.js").read_text(encoding="utf-8")
    kit = rel(Path(assets))
    blob = json.dumps(data, ensure_ascii=False, indent=1).replace("</", "<\\/")
    page = f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<link rel="stylesheet" href="{kit}/theme.css">
<link rel="stylesheet" href="{kit}/ds.css">
<script src="{kit}/ds.js" defer></script>
<style>
{css}</style>
</head>
<body>
<div class="rv-wrap">
  <div class="rv-head">
    <div>
      <h1 class="ds-page-title" id="rv-title"></h1>
      <p class="ds-page-subtitle" id="rv-lead"></p>
    </div>
    <div class="rv-actions">
      <span class="rv-progress" id="rv-progress"></span>
      <button class="ds-btn ds-btn-outline" id="rv-copy" type="button"></button>
      <button class="ds-btn ds-btn-primary" id="rv-send" type="button"></button>
    </div>
  </div>
  <div class="rv-who">
    <label class="ds-field"><span class="ds-label" id="rv-who-label"></span><input class="ds-input" id="rv-who" autocomplete="name"></label>
  </div>
  <div class="ds-tabs" data-ds-tabs>
    <button class="ds-tab" id="rv-tab-pages" aria-controls="rv-panel-pages" aria-selected="true"></button>
    <button class="ds-tab" id="rv-tab-items" aria-controls="rv-panel-items"></button>
    <button class="ds-tab" id="rv-tab-general" aria-controls="rv-panel-general"></button>
  </div>
  <section class="ds-tab-panel" id="rv-panel-pages">
    <div class="rv-pages"><nav class="rv-page-list" id="rv-page-list"></nav><div id="rv-frame"></div></div>
  </section>
  <section class="ds-tab-panel" id="rv-panel-items" hidden><div class="rv-groups" id="rv-groups"></div></section>
  <section class="ds-tab-panel" id="rv-panel-general" hidden>
    <div class="ds-card">
      <label class="ds-field"><span class="ds-label" id="rv-general-label"></span>
        <span class="rv-hint" id="rv-general-hint"></span>
        <textarea class="ds-textarea" id="rv-general" rows="6"></textarea></label>
    </div>
  </section>
</div>
<script type="application/json" id="rv-data">{blob}</script>
<script>
{js}</script>
</body>
</html>
'''
    out.write_text(page, encoding="utf-8")
    if items_file.is_file():
        shutil.copyfile(items_file, out_dir / "items.md")
    n_items = sum(len(g["items"]) for g in groups)
    print(f"wrote {out} (round {n}: {len(pages)} pages, {n_items} items to confirm, lang {lang})")
    if not groups:
        print("note: no items to confirm; write review/items.md (rules built, assumptions) and run again with --force")
    print(f"reviewers open it in a browser and send back feedback-<name>.json; put those files in {out_dir}")
    return 0


def summarize(paths, words=None) -> str:
    files = read_feedback(paths)
    for f in files:
        for it in f.get("items", []):
            it["text"] = re.sub(r"\s*\n\s*", " / ", it.get("text", ""))
    if not files:
        return ""
    w = words or WORDS["en" if files[0].get("lang") == "en" else "th"]
    word = {"ok": w["ok"], "change": w["chg"], "yes": w["yes"], "no": w["nope"], "unsure": w["unsure"]}
    rnd = files[0].get("round")
    everyone = list(dict.fromkeys(f.get("reviewer") or "?" for f in files))
    lines = [f"# {w['summary']}: {files[0].get('title', '')} · {w['round']} {rnd}",
             f"{w['reviewers']}: " + ", ".join(f.get("reviewer") or "?" for f in files), ""]

    pages, items = {}, {}
    for f in files:
        who = f.get("reviewer") or "?"
        for p in f.get("pages", []):
            e = pages.setdefault(p["page"], {"title": p.get("title", ""), "answers": []})
            e["answers"].append((who, p.get("status"), p.get("comment", "")))
        for it in f.get("items", []):
            e = items.setdefault(it.get("id") or norm(it.get("text", "")), {"text": it.get("text", ""), "group": it.get("group", ""), "page": it.get("page"), "answers": []})
            e["answers"].append((who, it.get("answer"), it.get("comment", "")))

    def block(title, rows):
        lines.append(f"## {title}")
        lines.extend(rows or [f"- {w['none']}"])
        lines.append("")

    def said(answers, show=lambda s, c: True):
        return [f"  - {who}: " + " — ".join(x for x in (word.get(s), c) if x) for who, s, c in answers if (s or c) and show(s, c)]

    def done_some(e):
        return any(s for _, s, _ in e["answers"])

    def missing(e):
        """reviewers who gave this page or item no answer (null, or the item is not in their file)"""
        done = {who for who, s, _ in e["answers"] if s}
        return [who for who in everyone if who not in done]

    def with_missing(e):
        rows = said(e["answers"])
        if done_some(e) and (m := missing(e)):
            rows.append(f"  - {w['missing']}: " + ", ".join(m))
        return rows

    page_line = lambda k, e: f"- {e['title'] or k} ({k})"
    item_line = lambda e: f"- [{e['group']}] {e['text']}" + (f" ({e['page']})" if e["page"] else "")
    change = [(k, e) for k, e in pages.items() if any(s == "change" for _, s, _ in e["answers"])]
    block(w["change"], [r for k, e in change for r in [page_line(k, e), *with_missing(e)]])
    no = [e for e in items.values() if any(s in ("no", "unsure") for _, s, _ in e["answers"])]
    block(w["no"], [r for e in no for r in [item_line(e), *with_missing(e)]])
    # the rest that someone answered (all of them yes / right) but not everyone: nothing may drop out of the summary
    part_p = [(k, e) for k, e in pages.items() if (k, e) not in change and done_some(e) and missing(e)]
    part_i = [e for e in items.values() if e not in no and done_some(e) and missing(e)]
    block(w["partial"], [r for k, e in part_p for r in [f"- {w['page']} {page_line(k, e)[2:]}", *with_missing(e)]]
          + [r for e in part_i for r in [f"- {w['item']} {item_line(e)[2:]}", *with_missing(e)]])
    other = []
    for k, e in pages.items():
        if (k, e) not in change and (k, e) not in part_p and (rows := said(e["answers"], lambda s, c: bool(c))):
            other += [f"- {w['page']} {e['title'] or k} ({k})", *rows]
    for e in items.values():
        if e not in no and e not in part_i and (rows := said(e["answers"], lambda s, c: bool(c))):
            other += [f"- {w['item']} [{e['group']}] {e['text']}", *rows]
    block(w["notes"], other)
    gen = [f"- {f.get('reviewer') or '?'}: {f['general']}" for f in files if f.get("general")]
    block(w["general"], gen)
    open_ = [f"- {w['page']} {page_line(k, e)[2:]}" for k, e in pages.items() if not done_some(e)]
    open_ += [f"- {w['item']} {item_line(e)[2:]}" for e in items.values() if not done_some(e)]
    block(w["open"], open_)
    okp = [f"- {e['title'] or k} ({k})" for k, e in pages.items() if not missing(e) and all(s == "ok" for _, s, _ in e["answers"])]
    block(w["okpages"], okp)
    yes = [f"- [{e['group']}] {e['text']}" for e in items.values() if not missing(e) and all(s == "yes" for _, s, _ in e["answers"])]
    block(w["yesitems"], yes)
    return "\n".join(lines).rstrip() + "\n"


def read(paths) -> int:
    files, folder = [], None
    for p in map(Path, paths):
        if p.is_dir():
            folder = folder or p
            files += round_files(p)
        else:
            files.append(p)
    if not files:
        print(f"no feedback-*.json in {', '.join(paths)}", file=sys.stderr)
        return 2
    text = summarize(files)
    if not text:
        return 2
    print(text)
    if folder:
        (folder / "summary.md").write_text(text, encoding="utf-8")
        print(f"(also written to {folder / 'summary.md'})")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--project", type=Path, default=Path("."), help="folder the prototype lives in (default: current)")
    ap.add_argument("--items", type=Path, help="items to confirm (default: <project>/review/items.md)")
    ap.add_argument("--title", help="what is being reviewed (default: the first page's title)")
    ap.add_argument("--lang", choices=["th", "en"], help="language of the review page (default: the first page's)")
    ap.add_argument("--pages", nargs="+", help="pages to review, in order, relative to --project (default: all)")
    ap.add_argument("--round", type=int, help="round number (default: the next one)")
    ap.add_argument("--force", action="store_true", help="write an existing round again")
    ap.add_argument("--read", nargs="+", metavar="PATH", help="summarize feedback: a round folder or feedback-*.json files")
    a = ap.parse_args()
    return read(a.read) if a.read else make(a)


if __name__ == "__main__":
    sys.exit(main())
