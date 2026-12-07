#!/usr/bin/env python3
"""Write dist/<brand>/palette.html: every role x state as a button and a badge, so a new
brand's derived colors can be checked by eye. Uses the brand's design-tokens.css (run
build-tokens.py first), so what you see is exactly what components will get.

    python3 tools/palette.py <brand>
"""
import html
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from colorlib import contrast  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
STATES = ["default", "hover", "pressed", "selected", "disabled"]


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__, file=sys.stderr)
        return 2
    brand = sys.argv[1]
    css_path = ROOT / "dist" / brand / "design-tokens.css"
    if not css_path.exists():
        print(f"missing {css_path}: run python3 tools/build-tokens.py {brand} first", file=sys.stderr)
        return 1
    tok = dict(re.findall(r"^\s*--([a-z0-9-]+):\s*(.+?);", css_path.read_text(encoding="utf-8"), re.M))
    roles = list(dict.fromkeys(m.group(1) for k in tok if (m := re.match(r"creation-(.+)-default-base$", k))))

    def cell(role, state, fill, text):
        f, t = tok[f"creation-{role}-{state}-{fill}"], tok[f"creation-{role}-{state}-{text}"]
        c = contrast(f, t)
        flag = "" if c >= 4.5 else (" low" if c >= 3 else " bad")
        return (f'<td><div class="sw" style="background:var(--creation-{role}-{state}-{fill});'
                f'color:var(--creation-{role}-{state}-{text})">Aa {state}</div>'
                f'<div class="meta">{f}<span class="cr{flag}">{c:.1f}:1</span></div></td>')

    rows = []
    for role in roles:
        rows.append(f'<tr><th rowspan="2">{role}</th><td class="k">button</td>'
                    + "".join(cell(role, s, "base", "on-base") for s in STATES) + "</tr>")
        rows.append('<tr><td class="k">badge</td>'
                    + "".join(cell(role, s, "container", "on-container") for s in STATES) + "</tr>")
    mains = "".join(
        f'<div class="chip"><span style="background:var(--main-{html.escape(k[5:])})"></span>{html.escape(k[5:])}'
        f'<code>{html.escape(v)}</code></div>'
        for k, v in tok.items() if k.startswith("main-"))
    page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>{html.escape(brand)} palette</title>
<link rel="stylesheet" href="design-tokens.css">
<style>
body{{font:14px/1.4 system-ui,sans-serif;margin:24px;color:#1d2939;background:#fff}}
h1{{font-size:20px}} h2{{font-size:16px;margin-top:32px}}
table{{border-collapse:collapse}} th{{text-align:left;padding-right:12px;vertical-align:top;padding-top:10px}}
td{{padding:4px}} td.k{{color:#667085;font-size:12px}}
.sw{{width:120px;height:40px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:600}}
.meta{{font:11px ui-monospace,monospace;color:#667085;display:flex;justify-content:space-between;margin-top:2px}}
.cr.low{{color:#B54708}} .cr.bad{{color:#D92D20;font-weight:700}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:6px}}
.chip{{display:flex;align-items:center;gap:8px;font-size:12px}} .chip span{{width:28px;height:28px;border-radius:6px;border:1px solid #0001;flex:none}}
.chip code{{margin-left:auto;color:#667085}}
</style></head><body>
<h1>{html.escape(brand)}: palette</h1>
<p>Each cell: text on its fill, the fill's hex and the WCAG contrast (orange: under 4.5:1, red: under 3:1).</p>
<h2>creation: role x state</h2>
<table>{"".join(rows)}</table>
<h2>main</h2>
<div class="grid">{mains}</div>
</body></html>
"""
    out = css_path.parent / "palette.html"
    out.write_text(page, encoding="utf-8")
    print(f"wrote {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
