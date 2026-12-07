"""Derive a full colors.md (main + creation, 325 colors) from a short brand.md.

brand.md gives 11 role colors (each with a style), a 12-step gray scale and, optionally,
tuned shade rules and per-token overrides. Every shade keeps the role's hue and moves its
OKLCH lightness toward white (+) or black (-) by a fraction, and scales its chroma
(colorfulness). OKLCH lightness matches what the eye sees, so one rule suits every hue.

Two styles, both fitted to the reference brand:
  vivid  colorful containers, brighter hover (the reference's primary / secondary)
  soft   near-white containers (the reference's status colors)

    python3 tools/derive.py <brand>                  print the derived colors.md
    python3 tools/derive.py <brand> --compare        compare with brands/<brand>/colors.md
    python3 tools/derive.py <brand> --compare --rules-only   same, ignoring overrides
"""
import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from colorlib import contrast, delta_e, hex_to_oklch, oklch_to_hex  # noqa: E402
from spec import SpecError, rows, sections, table  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
STATES = ["default", "hover", "pressed", "selected", "disabled"]
PARTS = ["base", "on-base", "container", "on-container"]

BRAND_ROLES = ["primary", "secondary"]
STATUS_ROLES = ["success", "error", "info", "warning", "new",
                "success-spare", "error-spare", "warning-spare", "new-spare"]
COLOR_ROLES = BRAND_ROLES + STATUS_ROLES
# token order of the generated file (matches the reference)
CREATION_ORDER = ["primary", "secondary", "success", "error", "info", "neutral", "warning", "new",
                  "success-spare", "error-spare", "warning-spare", "new-spare"]
MAIN_STATUS_ORDER = ["success", "success-spare", "error", "error-spare", "warning", "warning-spare",
                     "new", "new-spare", "info"]
GRAY_STEPS = ["white", "25", "50", "100", "200", "300", "400", "500", "600", "700", "800", "900"]
SHADES = ["on-base", "hover-container", "pressed-container", "hover", "selected", "pressed"]
STYLES = {  # style: {shade: (lightness, chroma)}; fitted by least color distance to the reference
    "vivid": {"on-base": (0.965, 0.04), "hover-container": (0.89, 0.18), "pressed-container": (0.78, 0.36),
              "hover": (0.215, 1.33), "selected": (-0.14, 0.77), "pressed": (-0.28, 0.59)},
    "soft": {"on-base": (0.965, 0.03), "hover-container": (0.925, 0.06), "pressed-container": (0.85, 0.12),
             "hover": (0.265, 0.66), "selected": (-0.08, 0.92), "pressed": (-0.17, 0.82)},
}
DEFAULT_BADGE_CONTRAST = 4.5  # WCAG AA for normal text
HEX = re.compile(r"#[0-9A-Fa-f]{6}")


def shade(color: str, lightness: float, chroma: float) -> str:
    """Move OKLCH lightness toward white (lightness > 0) or black (< 0) by that fraction and
    multiply chroma; hue is kept. Out-of-gamut results lose chroma, never lightness or hue."""
    L, C, H = hex_to_oklch(color)
    L = L + lightness * (1 - L) if lightness >= 0 else L * (1 + lightness)
    return oklch_to_hex(L, C * chroma, H)


def darken_to(fg: str, bg: str, target: float) -> str:
    """Lower fg's OKLCH lightness (same hue and chroma) just enough to reach `target` contrast on bg."""
    if contrast(fg, bg) >= target:
        return fg
    L, C, H = hex_to_oklch(fg)
    lo, hi = 0.0, L
    for _ in range(30):
        mid = (lo + hi) / 2
        if contrast(oklch_to_hex(mid, C, H), bg) >= target:
            lo = mid
        else:
            hi = mid
    return oklch_to_hex(lo, C, H)


def _hex(v: str, where: str) -> str:
    if not HEX.fullmatch(v):
        raise SpecError(f"{where}: '{v}' is not a #RRGGBB color")
    return v.upper()


def read_brand(md: str) -> dict:
    sec = sections(md)
    roles, styles = {}, {}
    for r, c, st in rows(sec, "roles", ["role", "color", "style"]):
        if st not in STYLES:
            raise SpecError(f"roles/{r}: style '{st}' must be one of {list(STYLES)}")
        roles[r], styles[r] = _hex(c, f"roles/{r}"), st
    missing = [r for r in COLOR_ROLES if r not in roles]
    unknown = [r for r in roles if r not in COLOR_ROLES]
    if missing or unknown:
        raise SpecError(f"roles: missing {missing} / unknown {unknown}; expected {COLOR_ROLES}")
    grays = {s: _hex(c, f"grays/{s}") for s, c in rows(sec, "grays", ["step", "color"])}
    if list(grays) != GRAY_STEPS:
        raise SpecError(f"grays: steps must be exactly {GRAY_STEPS} in that order")
    rules = {st: dict(v) for st, v in STYLES.items()}
    for st, sh, light, chroma in rows(sec, "shades", ["style", "shade", "lightness", "chroma"], optional=True):
        if st not in STYLES or sh not in SHADES:
            raise SpecError(f"shades: bad row {st} / {sh}; styles {list(STYLES)}, shades {SHADES}")
        try:
            lv, cv = float(light), float(chroma)
        except ValueError:
            raise SpecError(f"shades/{st}/{sh}: lightness and chroma must be numbers") from None
        if not -1 <= lv <= 1 or cv < 0:
            raise SpecError(f"shades/{st}/{sh}: lightness must be -1..1 and chroma 0 or more")
        rules[st][sh] = (lv, cv)
    opts = dict(rows(sec, "options", ["option", "value"], optional=True))
    unknown_opts = set(opts) - {"badge text contrast"}
    if unknown_opts:
        raise SpecError(f"options: unknown {sorted(unknown_opts)}; known: badge text contrast")
    badge = opts.get("badge text contrast", str(DEFAULT_BADGE_CONTRAST))
    if badge == "off":
        badge = None
    else:
        try:
            badge = float(badge)
        except ValueError:
            raise SpecError(f"options/badge text contrast: '{badge}' must be a number like 4.5, or off") from None
    overrides = {t: _hex(v, f"overrides/{t}") for t, v in rows(sec, "overrides", ["token", "value"], optional=True)}
    return {"roles": roles, "styles": styles, "grays": grays, "rules": rules, "badge": badge,
            "overrides": overrides}


def derive(brand: dict, use_overrides: bool = True) -> tuple:
    """Return (main: [(name, hex)], creation: {role: {state: [4 hex]}}), overrides applied."""
    g = brand["grays"]

    disabled = [g["100"], g["300"], g["25"], g["200"]]
    creation, info = {}, {}
    for role in COLOR_ROLES:
        b, rule = brand["roles"][role], brand["rules"][brand["styles"][role]]
        tint, hover, pressed, selected, hover_c, pressed_c = (shade(b, *rule[x]) for x in (
            "on-base", "hover", "pressed", "selected", "hover-container", "pressed-container"))
        creation[role] = {
            "default": [b, tint, tint, b],
            "hover": [hover, tint, hover_c, hover],
            "pressed": [pressed, tint, pressed_c, pressed],
            "selected": [selected, tint, pressed_c, selected],
            "disabled": disabled,
        }
        info[role] = {"tint": tint, "hover": hover, "selected": selected, "hover_c": hover_c, "pressed_c": pressed_c}
    creation["neutral"] = {
        "default": [g["700"], g["white"], g["white"], g["700"]],
        "hover": [g["600"], g["white"], g["25"], g["600"]],
        "pressed": [g["900"], g["white"], g["25"], g["900"]],
        "selected": [g["800"], g["white"], g["25"], g["600"]],
        "disabled": disabled,
    }

    def main_role(role):
        i = info[role]
        # brand roles show their hover color as text on a container; status roles their selected color
        on_c = i["hover"] if role in BRAND_ROLES else i["selected"]
        if brand["badge"]:
            on_c = darken_to(on_c, i["pressed_c"], brand["badge"])
        b = brand["roles"][role]
        return [(f"{role}-default", b), (f"{role}-on-default", i["tint"]), (f"{role}-container", i["pressed_c"]),
                (f"{role}-on-container", on_c), (f"{role}-surface", i["pressed_c"])]

    p = info["primary"]
    main = main_role("primary") + main_role("secondary") + [
        ("base-white", g["white"]), ("base-gray", g["25"]), ("base-light", g["500"]), ("base-lighter", g["600"]),
        ("base-muted", g["400"]), ("base-dark", g["700"]), ("base-darker", g["900"]),
        ("surface-primary", p["tint"]), ("surface-secondary", info["secondary"]["tint"]),
        ("surface-level03", g["white"]), ("surface-level02", g["white"]), ("surface-level01", g["white"]),
        ("surface-level00", g["50"]),
        ("outline-primary", p["hover_c"]), ("outline-secondary", info["secondary"]["hover_c"]),
        ("outline-lighter-gray", g["200"]), ("outline-gray", g["300"]), ("outline-darker-gray", g["600"]),
        ("outline-focus", p["hover"]),
        ("descriptive-text-normal", g["700"]), ("descriptive-text-light", g["600"]),
        ("descriptive-text-lighter", g["500"]), ("descriptive-text-lightest", g["200"]),
        ("link-text-normal", p["hover"]), ("link-text-neutral", g["700"]),
    ]
    for role in MAIN_STATUS_ORDER:
        main += main_role(role)
    main += [("neutral-default", g["500"]), ("neutral-on-default", g["25"]), ("neutral-container", g["25"]),
             ("neutral-on-container", g["500"]), ("neutral-surface", g["25"])]

    # overrides: "main-<token>" or "creation-<role>-<state>-<part>"
    names = {f"main-{k}" for k, _ in main} | {
        f"creation-{r}-{s}-{p}" for r in creation for s in STATES for p in PARTS}
    for tok, val in (brand["overrides"] if use_overrides else {}).items():
        if tok not in names:
            raise SpecError(f"overrides: unknown token '{tok}' (use main-... or creation-<role>-<state>-<part>)")
        if tok.startswith("main-"):
            main = [(k, val if f"main-{k}" == tok else v) for k, v in main]
        else:
            for r in creation:
                for s in STATES:
                    for i, part in enumerate(PARTS):
                        if tok == f"creation-{r}-{s}-{part}":
                            creation[r][s][i] = val
    return main, creation


def to_colors_md(main, creation, source: str) -> str:
    out = ["# Colors", "",
           f"GENERATED by tools/derive.py from {source}. Edit brand.md, not this file.", "",
           "## main", "", table(["token", "value"], [[k, v] for k, v in main]), "", "## creation", ""]
    for role in CREATION_ORDER:
        out += [f"### {role}", "", table(["state"] + PARTS, [[s] + creation[role][s] for s in STATES]), ""]
    return "\n".join(out)


def contrast_warnings(main, creation) -> list:
    """Text-on-fill pairs a UI relies on; WCAG AA needs 4.5:1 for text (3:1 for large text)."""
    warn = []
    for role in BRAND_ROLES + ["error"]:
        b, on_b = creation[role]["default"][0], creation[role]["default"][1]
        c = contrast(b, on_b)
        if c < 4.5:
            warn.append(f"{role}: text {on_b} on button {b} is {c:.2f}:1 (AA needs 4.5:1)")
    mm = dict(main)
    for role in BRAND_ROLES + STATUS_ROLES:
        fg, bg = mm[f"{role}-on-container"], mm[f"{role}-container"]
        c = contrast(fg, bg)
        if c < 3:
            warn.append(f"{role}: badge text {fg} on {bg} is {c:.2f}:1 (under 3:1)")
    return warn


def _read_colors_md(md: str) -> dict:
    sec = sections(md)
    flat = {f"main-{k}": v.upper() for k, v in rows(sec, "main", ["token", "value"])}
    for key in sec:
        if key.startswith("creation/"):
            role = key.split("/", 1)[1]
            for r in rows(sec, key, ["state"] + PARTS):
                for part, v in zip(PARTS, r[1:]):
                    flat[f"creation-{role}-{r[0]}-{part}"] = v.upper()
    return flat


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("brand")
    ap.add_argument("--compare", action="store_true", help="compare with brands/<brand>/colors.md")
    ap.add_argument("--rules-only", action="store_true", help="ignore the overrides table")
    a = ap.parse_args()
    d = ROOT / "brands" / a.brand
    try:
        main_, creation = derive(read_brand((d / "brand.md").read_text(encoding="utf-8")), not a.rules_only)
    except (SpecError, FileNotFoundError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    if not a.compare:
        print(to_colors_md(main_, creation, f"brands/{a.brand}/brand.md"))
        return 0
    derived = _read_colors_md(to_colors_md(main_, creation, ""))
    ref = _read_colors_md((d / "colors.md").read_text(encoding="utf-8"))
    if set(derived) != set(ref):
        print("token sets differ:", sorted(set(derived) ^ set(ref)))
        return 1
    errs = sorted(((delta_e(derived[k], ref[k]), k) for k in ref), reverse=True)
    exact = sum(1 for e, _ in errs if e == 0)
    buckets = [(0.5, "under 0.5"), (1, "0.5-1"), (2, "1-2"), (3, "2-3"), (99, "3+")]
    print(f"{len(ref)} colors: {exact} identical")
    lo = 0
    for hi, label in buckets:
        n = sum(1 for e, _ in errs if lo <= e < hi and e > 0)
        print(f"  dE {label:9} {n}")
        lo = hi
    print("largest differences:")
    for e, k in errs[:12]:
        print(f"  {e:5.2f}  {k:45} derived {derived[k]}  reference {ref[k]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
