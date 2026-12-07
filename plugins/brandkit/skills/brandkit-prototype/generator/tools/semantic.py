"""Semantic layer: system/semantic.md (+ optional brands/<brand>/semantic.md) -> CSS.

Turns rows like `| color-heading | main-base-darker | gray(25) | ... |` into
`--color-heading: var(--main-base-darker);` under :root and the dark value under
[data-theme="dark"]. Value syntax is documented at the top of system/semantic.md.

`@token` references become var(--token) when that token has no dark value, so a brand that
changes `space-7` also moves `space-page-x`. A reference to a token that HAS a dark value is
written out per theme instead: a custom property that holds var() is resolved where it is
declared, so `--color-link: var(--color-primary)` declared on :root would keep the light
primary inside a dark scope.
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from chartpalette import SERIES_ROLES, chart_palette  # noqa: E402
from colorlib import contrast, hex_to_oklch, oklch_to_hex  # noqa: E402
from spec import SpecError, sections  # noqa: E402

HEAD = ["token", "light", "dark", "use"]
GROUPS = ["color", "shadow", "font", "radius", "space", "size", "layout", "layer"]
# gray step -> the brand token that holds it (same for every brand)
GRAY_TOKENS = {
    "white": "main-base-white", "25": "main-base-gray", "50": "main-surface-level00",
    "100": "creation-neutral-disabled-base", "200": "main-outline-lighter-gray", "300": "main-outline-gray",
    "400": "main-base-muted", "500": "main-base-light", "600": "main-base-lighter", "700": "main-base-dark",
    "800": "creation-neutral-selected-base", "900": "main-base-darker",
}
DARK_PARTS = ["base", "hover", "pressed", "container", "on-container"]
FUNC = re.compile(r"(font|gray|dark|chart)\(([^)]*)\)")
REF = re.compile(r"@([a-z0-9-]+)")


def dark_color(base: str, part: str) -> str:
    """A role color reworked for a dark background: light enough to read as text on it,
    containers become deep tints of the same hue."""
    L, C, H = hex_to_oklch(base)
    L = max(L, 0.70)
    if part == "base":
        return oklch_to_hex(L, C, H)
    if part == "hover":
        return oklch_to_hex(min(L + 0.06, 0.95), C, H)
    if part == "pressed":
        return oklch_to_hex(L - 0.06, C, H)
    if part == "container":
        return oklch_to_hex(0.30, min(C * 0.4, 0.07), H)
    return oklch_to_hex(0.88, min(C * 0.6, 0.10), H)  # on-container


def read_semantic(md: str, where: str, base: dict = None) -> dict:
    """{token: {"group", "light", "dark", "use"}} in file order. With `base`, rows must name
    existing tokens and only change them (a brand's overrides)."""
    sec = sections(md)
    out = dict(base or {})
    seen = False
    for g in GROUPS:
        for tok, light, dark, use in _rows_allow_empty_use(sec, g, where, optional=base is not None):
            seen = True
            if base is not None and tok not in base:
                raise SpecError(f"{where}: '{tok}' is not a semantic token (see system/semantic.md)")
            if base is None and tok in out:
                raise SpecError(f"{where}: '{tok}' listed twice")
            out[tok] = {"group": g, "light": light, "dark": dark, "use": use}
    if base is not None and not seen and md.strip():
        raise SpecError(f"{where}: no tables under ## {' / ## '.join(GROUPS)}")
    return out


def _rows_allow_empty_use(sec, key, where, optional):
    if key not in sec or not sec[key]:
        if optional:
            return []
        raise SpecError(f"{where}: missing section '## {key}'")
    table = sec[key]
    if table[0] != HEAD:
        raise SpecError(f"{where}: section '{key}' must start with header | {' | '.join(HEAD)} |")
    body = []
    for r in table[1:]:
        if len(r) != 4 or not all(r[:3]):
            raise SpecError(f"{where}: section '{key}': bad row {r} (token, light and dark are required)")
        body.append(r)
    return body


class Resolver:
    def __init__(self, tokens: dict, semantic: dict):
        self.tokens, self.sem = tokens, semantic
        self.roles = [m.group(1) for k in tokens if (m := re.match(r"creation-(.+)-default-base$", k))]
        self._chart = None

    def chart(self, n: int, theme: str) -> str:
        if self._chart is None:
            self._chart = chart_palette({r: self.tokens[f"creation-{r}-default-base"] for r in SERIES_ROLES},
                                        {"light": self.tokens[GRAY_TOKENS["white"]], "dark": self.tokens[GRAY_TOKENS["800"]]})
        return self._chart[theme][n - 1]

    def css(self, tok: str, theme: str, stack=()) -> str:
        """CSS text for a semantic token in a theme ('light' or 'dark')."""
        if tok in stack:
            raise SpecError(f"semantic: '{tok}' refers to itself through {' -> '.join(stack)}")
        row = self.sem[tok]
        v = row[theme]
        if theme == "dark" and v == "-":
            v = row["light"]
            theme = "light"
        if v in self.tokens:
            return f"var(--{v})"
        v = REF.sub(lambda m: self._ref(m.group(1), theme, stack + (tok,)), v)
        return FUNC.sub(lambda m: self._func(m.group(1), m.group(2).strip(), tok, theme), v)

    def _ref(self, name, theme, stack):
        if name not in self.sem:
            raise SpecError(f"semantic '{stack[-1]}': @{name} is not a semantic token")
        if name in stack:
            raise SpecError(f"semantic: '{name}' refers to itself through {' -> '.join(stack + (name,))}")
        if self.sem[name]["dark"] == "-":
            # same value in both themes, so a live var() is safe and follows brand changes
            self.css(name, theme, stack)  # validate
            return f"var(--{name})"
        return self.css(name, theme, stack)

    def _func(self, fn, arg, tok, theme="light"):
        if fn == "chart":
            if not arg.isdigit() or not 1 <= int(arg) <= len(SERIES_ROLES):
                raise SpecError(f"semantic '{tok}': chart({arg}); use chart(1) … chart({len(SERIES_ROLES)})")
            return self.chart(int(arg), theme)
        if fn == "gray":
            if arg not in GRAY_TOKENS:
                raise SpecError(f"semantic '{tok}': gray({arg}); steps are {list(GRAY_TOKENS)}")
            return f"var(--{GRAY_TOKENS[arg]})"
        if fn == "font":
            if f"text-{arg}-size" not in self.tokens:
                raise SpecError(f"semantic '{tok}': font({arg}): no text style '{arg}' in typography.md")
            t = f"--text-{arg}"
            return f"var({t}-weight) var({t}-size)/var({t}-line-height) var({t}-font-family), sans-serif"
        parts = arg.split()
        role, part = parts[0], (parts[1] if len(parts) > 1 else "base")
        if role not in self.roles or part not in DARK_PARTS or len(parts) > 2:
            raise SpecError(f"semantic '{tok}': dark({arg}); roles {self.roles}, parts {DARK_PARTS}")
        return dark_color(self.tokens[f"creation-{role}-default-base"], part)

    def hex(self, tok: str, theme: str) -> str:
        """Resolved #RRGGBB of a color token (for contrast checks)."""
        v = self.css(tok, theme)
        for _ in range(10):
            m = re.fullmatch(r"var\(--([a-z0-9-]+)\)", v)
            if not m:
                break
            v = self.tokens[m.group(1)]
        if not re.fullmatch(r"#[0-9A-Fa-f]{6}", v):
            raise SpecError(f"semantic '{tok}' ({theme}) does not resolve to a #RRGGBB color: {v}")
        return v.upper()


# (text, background, minimum): pairs a page relies on. 4.5 = WCAG AA text, 3 = large text / UI.
CONTRAST_PAIRS = [
    ("color-heading", "color-surface", 4.5), ("color-body", "color-surface", 4.5),
    ("color-body", "color-surface-muted", 4.5), ("color-muted", "color-surface", 4.5),
    ("color-link", "color-surface", 4.5), ("color-on-primary", "color-primary", 4.5),
    ("color-on-secondary", "color-secondary", 3), ("color-on-error", "color-error", 4.5),
    ("color-on-primary-container", "color-primary-container", 4.5),
    ("color-on-error-container", "color-error-container", 4.5),
    ("color-on-success-container", "color-success-container", 4.5),
    ("color-on-warning-container", "color-warning-container", 4.5),
    ("color-on-info-container", "color-info-container", 4.5),
    ("color-on-new-container", "color-new-container", 4.5),
    ("color-on-neutral-container", "color-neutral-container", 4.5),
    ("color-on-surface-selected", "color-surface-selected", 4.5),
    ("color-on-tooltip", "color-tooltip", 4.5), ("color-border-strong", "color-surface", 3),
    ("color-focus", "color-surface", 3),
]


def build_semantic(tokens: dict, semantic: dict) -> tuple:
    """(css text, [contrast warnings])."""
    r = Resolver(tokens, semantic)
    light, dark = [":root {"], ['[data-theme="dark"] {', "  color-scheme: dark;"]
    group = None
    for tok, row in semantic.items():
        if row["group"] != group:
            group = row["group"]
            light.append(f"{'' if len(light) == 1 else chr(10)}  /* ---- {group} ---- */")
        light.append(f"  --{tok}: {r.css(tok, 'light')};")
        if row["dark"] != "-":
            dark.append(f"  --{tok}: {r.css(tok, 'dark')};")
    warnings = []
    for theme in ("light", "dark"):
        for fg, bg, need in CONTRAST_PAIRS:
            if fg in semantic and bg in semantic:
                c = contrast(r.hex(fg, theme), r.hex(bg, theme))
                if c < need:
                    warnings.append(f"{theme}: --{fg} on --{bg} is {c:.2f}:1 (needs {need}:1)")
    head = ["", "/* Semantic layer — GENERATED from system/semantic.md (+ the brand's semantic.md).",
            "   Use these in components and pages. data-theme=\"dark\" on <html> switches to dark. */"]
    return "\n".join(head + light + ["}", ""] + dark + ["}", ""]), warnings


def tokens_from_css(css: str) -> dict:
    return dict(re.findall(r"^\s*--([a-z0-9-]+):\s*(.+?);\s*$", css, re.M))
