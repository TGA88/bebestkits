#!/usr/bin/env python3
"""Check a Brandkit prototype page.

    check_page.py page.html [more.html ...]

Errors (fix them): kit files not linked or missing, ds-* classes that the kit does not have,
unknown icon names, var(--…) tokens that do not exist, broken JSON in data-ds-chart /
data-ds-datagrid, no <html lang>.
Warnings (fix unless there is a reason): raw colors (#hex, rgb(), hsl()) or px font sizes in
styles, which do not follow the brand or dark mode; a badge, count or chip with no text and no
aria-label, whose status would be shown by color alone (high contrast mode drops the color); expand /
collapse all of a tree as text buttons (the tree has standard icon tools).
Your own components (references/custom-components.md): classes start with x- and live in a linked
brandkit/ext.css (or the page's <style>). The same checks run on ext.css: tokens must exist,
no raw colors or px font sizes, and no new ds-* classes (ds- belongs to the kit).
Exit code 1 when there are errors. No dependencies.
"""
import json
import re
import sys
from pathlib import Path

# classes the kit adds from JS or that pages may use as plain hooks
EXTRA_CLASSES = {"ds-floating", "ds-done"}


def line_of(text: str, pos: int) -> int:
    return text.count("\n", 0, pos) + 1


def kit_files(page: Path, html: str) -> dict:
    found = {}
    for kind, pat in [("theme.css", r'<link[^>]+href="([^"]*theme\.css)"'), ("ds.css", r'<link[^>]+href="([^"]*ds\.css)"'),
                      ("ds.js", r'<script[^>]+src="([^"]*ds\.js)"')]:
        m = re.search(pat, html)
        found[kind] = (page.parent / m.group(1)).resolve() if m and not m.group(1).startswith("http") else None
    return found


def ext_files(page: Path, html: str) -> list:
    """Linked stylesheets with the page's own components (ext.css), local ones only."""
    out = []
    for m in re.finditer(r'<link[^>]+href="([^"]*ext\.css)"', html):
        if not m.group(1).startswith("http"):
            out.append((page.parent / m.group(1)).resolve())
    return out


def check_styles(text: str, where, warnings: list) -> None:
    """Raw colors and px font sizes in CSS text; where(pos) names the place."""
    for m in re.finditer(r"#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(", text):
        warnings.append(f"{where(m.start())}: raw color '{m.group(0)}' (use a --color-* token)")
    for m in re.finditer(r"font(-size)?\s*:[^;\"]*\b\d+px", text):
        warnings.append(f"{where(m.start())}: px font size (use a --font-* token)")


STATUS = {"ds-badge", "ds-count", "ds-chip"}


def check_status_text(html: str, warnings: list) -> None:
    """A status shown by color alone: a badge / count / chip with no text and no aria-label.
    Elements with hidden are skipped (ds.js or the page fills them in later), and so is markup built in JS."""
    for m in re.finditer(r'<(span|b|strong|i|div|a|button|li)\b([^>]*)\bclass="([^"]*)"([^>]*)>(.*?)</\1>', html, re.S):
        tag, attrs, cls, content = m.group(1), m.group(2) + m.group(4), m.group(3).split(), m.group(5)
        if not STATUS & set(cls) or re.search(r"\bhidden\b|aria-label=|title=", attrs):
            continue
        if re.search(r"['`+]|\$\{", content):
            continue  # built in a script
        if not re.sub(r"<[^>]*>|&nbsp;|\s", "", content):
            warnings.append(f"line {line_of(html, m.start())}: <{tag} class=\"{m.group(3)}\"> has no text — "
                            "a status needs words (or an aria-label on an icon), not color alone")


def check_tree_buttons(html: str, warnings: list) -> None:
    """Expand all / collapse all as text buttons: the tree has standard icon tools (data-ds-tree-tools)."""
    for m in re.finditer(r'<(button|a)\b([^>]*\bdata-ds-tree-(?:expand|collapse)\b[^>]*)>(.*?)</\1>', html, re.S):
        content = m.group(3)
        if re.search(r"['`+]|\$\{", content):
            continue  # built in a script
        if re.sub(r"<[^>]*>|&nbsp;|\s", "", content):
            warnings.append(f"line {line_of(html, m.start())}: expand / collapse all as a text button — use the tree's "
                            "tools (data-ds-tree-tools on the table, or a .ds-tree-tools box): icon buttons with "
                            "a tooltip at the top right of the table")


def check(page: Path) -> tuple:
    html = page.read_text(encoding="utf-8")
    errors, warnings = [], []
    files = kit_files(page, html)
    ext = []  # (path, text)
    for path in ext_files(page, html):
        if path.exists():
            ext.append((path, re.sub(r"/\*.*?\*/", lambda c: " " * len(c.group(0)), path.read_text(encoding="utf-8"), flags=re.S)))
        else:
            errors.append(f"ext.css not found at {path}")
    ext_css = "\n".join(t for _, t in ext)
    for kind, path in files.items():
        if path is None:
            errors.append(f"{kind} is not linked (copy the <head> of a template)")
        elif not path.exists():
            errors.append(f"{kind} not found at {path}")
    if not re.search(r"<html[^>]*\blang=", html):
        errors.append("<html> has no lang (th or en): date pickers and messages depend on it")
    if files["ds.js"] and files["ds.css"] and files["ds.js"].exists() and files["ds.css"].exists():
        if html.find("ds.css") > html.find("ds.js") > 0:
            warnings.append("ds.js is loaded before ds.css")

    css = files["ds.css"].read_text(encoding="utf-8") if files["ds.css"] and files["ds.css"].exists() else ""
    theme = files["theme.css"].read_text(encoding="utf-8") if files["theme.css"] and files["theme.css"].exists() else ""
    js = files["ds.js"].read_text(encoding="utf-8") if files["ds.js"] and files["ds.js"].exists() else ""

    # page's own <style> may define classes and custom properties
    own_css = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", html, re.S))
    if css:
        kit = set(re.findall(r"\.(ds-[a-z0-9-]+)", css)) | EXTRA_CLASSES
        known = kit | set(re.findall(r"\.(ds-[a-z0-9-]+)", own_css))
        for path, text in ext:
            for m in re.finditer(r"\.(ds-[a-z0-9-]+)", text):
                if m.group(1) not in kit:
                    errors.append(f"{path.name} line {line_of(text, m.start())}: new class '{m.group(1)}' — "
                                  "ds- belongs to the kit, name your own components x-…")
        mine = set(re.findall(r"\.(x-[a-z0-9-]+)", ext_css + own_css))
        for m in re.finditer(r'class="([^"]*)"', html):
            for c in m.group(1).split():
                # markup built in JS ('<div class="x-a' + extra + '">'): the class list ends at the quote
                cut = re.split(r"['`]", c, maxsplit=1)
                c = cut[0]
                if c.startswith("ds-") and c not in known:
                    errors.append(f"line {line_of(html, m.start())}: unknown class '{c}'")
                elif c.startswith("x-") and c not in mine:
                    warnings.append(f"line {line_of(html, m.start())}: class '{c}' is not defined in ext.css or <style>")
                if len(cut) > 1:
                    break
    if js:
        block = re.search(r"const ICONS = \{(.*?)\n  \};", js, re.S)
        icons = set(re.findall(r"^\s*'?([a-z0-9-]+)'?:\s*'<", block.group(1), re.M)) if block else set()
        for m in re.finditer(r'data-ds-icon="([^"]+)"', html):
            if icons and m.group(1) not in icons:
                errors.append(f"line {line_of(html, m.start())}: unknown icon '{m.group(1)}' (icons: {', '.join(sorted(icons))})")
        for m in re.finditer(r"ds\.icon\('([a-z0-9-]+)'", html):
            if icons and m.group(1) not in icons:
                errors.append(f"line {line_of(html, m.start())}: unknown icon '{m.group(1)}'")
    if theme:
        defined = set(re.findall(r"--([a-z0-9-]+)\s*:", theme + css + own_css + ext_css + html))
        for m in re.finditer(r"var\(--([a-z0-9-]+)", html):
            if m.group(1) not in defined:
                errors.append(f"line {line_of(html, m.start())}: token --{m.group(1)} does not exist (see references/tokens.md)")
        for path, text in ext:
            for m in re.finditer(r"var\(--([a-z0-9-]+)", text):
                if m.group(1) not in defined:
                    errors.append(f"{path.name} line {line_of(text, m.start())}: token --{m.group(1)} does not exist (see references/tokens.md)")

    # raw colors and px font sizes in style attributes and <style> blocks
    styles = [(m.start(1), m.group(1)) for m in re.finditer(r'style="([^"]*)"', html)]
    styles += [(m.start(1), m.group(1)) for m in re.finditer(r"<style[^>]*>(.*?)</style>", html, re.S)]
    for start, s in styles:
        check_styles(s, lambda pos, start=start: f"line {line_of(html, start + pos)}", warnings)
    for path, text in ext:
        check_styles(text, lambda pos, path=path, text=text: f"{path.name} line {line_of(text, pos)}", warnings)

    check_status_text(html, warnings)
    check_tree_buttons(html, warnings)

    # JSON configs
    for attr in ["data-ds-chart", "data-ds-datagrid"]:
        for m in re.finditer(attr + r'[^>]*>\s*<script type="application/json">(.*?)</script>', html, re.S):
            try:
                cfg = json.loads(m.group(1))
            except json.JSONDecodeError as e:
                errors.append(f"line {line_of(html, m.start(1))}: {attr} JSON is invalid: {e}")
                continue
            if attr == "data-ds-chart":
                n = len(cfg.get("labels", []))
                for s in cfg.get("series", []):
                    if len(s.get("data", [])) != n:
                        errors.append(f"line {line_of(html, m.start(1))}: chart series '{s.get('name')}' has {len(s.get('data', []))} values for {n} labels")
            else:
                fields = {c.get("field") for c in cfg.get("columns", [])}
                if not cfg.get("columns"):
                    errors.append(f"line {line_of(html, m.start(1))}: data grid has no columns")
                for c in cfg.get("columns", []):
                    if c.get("type") == "select" and not c.get("options"):
                        errors.append(f"line {line_of(html, m.start(1))}: select column '{c.get('field')}' has no options")
                rk = cfg.get("rowKey", "id")
                if cfg.get("rows") and any(rk not in r for r in cfg["rows"]):
                    warnings.append(f"line {line_of(html, m.start(1))}: some rows have no '{rk}' (row key); edits are tracked by it")
                unknown = {k for r in cfg.get("rows", []) for k in r} - fields - {rk}
                if unknown:
                    warnings.append(f"line {line_of(html, m.start(1))}: row fields without a column: {', '.join(sorted(unknown))}")
    return errors, warnings


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    bad = False
    for arg in sys.argv[1:]:
        page = Path(arg)
        if not page.is_file():
            print(f"{page}: not found")
            bad = True
            continue
        errors, warnings = check(page)
        print(f"{page}: {len(errors)} error(s), {len(warnings)} warning(s)")
        for e in errors:
            print("  error   " + e)
        for w in warnings:
            print("  warning " + w)
        bad = bad or bool(errors)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
