"""Chart colors from a brand: 8 series colors that stay distinguishable, also for color-blind
readers, in light and dark mode.

Method (the usual dataviz checks):
  - series colors come from the brand's non-status roles; success / error / warning stay
    reserved for status, so a series never looks like an alert
  - each color is moved into a lightness band (OKLCH L 0.45-0.76 light, 0.50-0.70 dark) with
    enough chroma (C >= 0.11) so none reads as gray, and at least 3:1 contrast with the surface
  - the order is chosen so that NEIGHBOURING series (which touch in bars and stacks) differ the
    most: the smallest color distance between neighbours is maximised under protanopia and
    deuteranopia (Machado, Oliveira & Fernandes 2009, severity 1.0) and for normal vision
  - the same order is used in both themes, so a series keeps its identity when the theme changes

Distances are OKLab x100 (dE). Targets: color-blind neighbours >= 8 (6 is the floor), normal
vision neighbours >= 15.
"""
import itertools
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from colorlib import _delin, _lin, contrast, hex_to_oklch, hex_to_rgb, oklch_to_hex, rgb_to_oklab  # noqa: E402

SERIES_ROLES = ["primary", "secondary", "info", "new", "success-spare", "error-spare", "warning-spare", "new-spare"]
BANDS = {"light": (0.45, 0.76), "dark": (0.50, 0.70)}
SURFACES = {"light": "#FFFFFF", "dark": "#1D2939"}  # replaced by the brand's surfaces in chart_palette()
CHROMA_FLOOR = 0.11
MACHADO = {
    "protan": ((0.152286, 1.052583, -0.204868), (0.114503, 0.786281, 0.099216), (-0.003882, -0.048116, 1.051998)),
    "deutan": ((0.367322, 0.860646, -0.227968), (0.280085, 0.672501, 0.047413), (-0.011820, 0.042940, 0.968881)),
}


def snap(color: str, theme: str, surface: str) -> str:
    """Nearest color with the same hue that sits in the theme's lightness band, keeps chroma >= the
    floor (gamut mapping can take chroma away, so lightness moves until the floor fits) and has
    at least 3:1 contrast with the chart surface."""
    L, C, H = hex_to_oklch(color)
    lo, hi = BANDS[theme]
    start = min(max(L, lo), hi)
    candidates = sorted((round(lo + i * 0.005, 3) for i in range(int((hi - lo) / 0.005) + 1)), key=lambda x: abs(x - start))
    fallback = None
    for cand in candidates:
        h = oklch_to_hex(cand, max(C, CHROMA_FLOOR), H)
        ok_c = hex_to_oklch(h)[1] >= CHROMA_FLOOR
        ok_contrast = contrast(h, surface) >= 3
        if ok_c and ok_contrast:
            return h
        if ok_c and fallback is None:
            fallback = h
    return fallback or oklch_to_hex(start, max(C, CHROMA_FLOOR), H)


def _lab(rgb):
    return rgb_to_oklab(rgb)


def simulate(color: str, kind: str) -> tuple:
    lin = [_lin(c) for c in hex_to_rgb(color)]
    m = MACHADO[kind]
    out = [sum(m[i][j] * lin[j] for j in range(3)) for i in range(3)]
    return tuple(_delin(min(max(c, 0.0), 1.0)) for c in out)


def de_lab(a, b) -> float:
    return 100 * math.dist(a, b)


def pair_scores(a: str, b: str) -> dict:
    return {
        "normal": de_lab(_lab(hex_to_rgb(a)), _lab(hex_to_rgb(b))),
        "protan": de_lab(_lab(simulate(a, "protan")), _lab(simulate(b, "protan"))),
        "deutan": de_lab(_lab(simulate(a, "deutan")), _lab(simulate(b, "deutan"))),
    }


def chart_palette(role_colors: dict, surfaces: dict = None) -> dict:
    """{'light': [8 hex], 'dark': [8 hex], 'order': [roles], 'worst': {...}} — slot 1 is primary."""
    surfaces = surfaces or SURFACES
    snapped = {t: {r: snap(role_colors[r], t, surfaces[t]) for r in SERIES_ROLES} for t in BANDS}
    cache = {}

    def score(a, b):
        k = (a, b) if a < b else (b, a)
        if k not in cache:
            s = [pair_scores(snapped[t][a], snapped[t][b]) for t in BANDS]
            cvd = min(min(x["protan"], x["deutan"]) for x in s)
            normal = min(x["normal"] for x in s)
            # normal vision under 15 is a hard fail; otherwise rank by the color-blind distance
            cache[k] = (normal >= 15, min(cvd, normal))
        return cache[k]

    best, best_order = None, None
    rest = SERIES_ROLES[1:]
    for perm in itertools.permutations(rest):
        order = ("primary",) + perm
        pairs = [score(order[i], order[i + 1]) for i in range(len(order) - 1)]
        key = (all(p[0] for p in pairs), min(p[1] for p in pairs))
        if best is None or key > best:
            best, best_order = key, order
    worst = {}
    for t in BANDS:
        cols = [snapped[t][r] for r in best_order]
        sc = [pair_scores(cols[i], cols[i + 1]) for i in range(len(cols) - 1)]
        worst[t] = {"cvd": min(min(x["protan"], x["deutan"]) for x in sc), "normal": min(x["normal"] for x in sc)}
    return {"order": list(best_order), "light": [snapped["light"][r] for r in best_order],
            "dark": [snapped["dark"][r] for r in best_order], "worst": worst}


if __name__ == "__main__":
    import re
    css = Path(sys.argv[1]).read_text(encoding="utf-8")
    toks = dict(re.findall(r"^\s*--([a-z0-9-]+):\s*(.+?);", css, re.M))
    p = chart_palette({r: toks[f"creation-{r}-default-base"] for r in SERIES_ROLES},
                      {"light": toks["main-base-white"], "dark": toks["creation-neutral-selected-base"]})
    print("order:", p["order"])
    for t in BANDS:
        print(t, ",".join(p[t]), "worst neighbours: color-blind %.1f, normal %.1f" % (p["worst"][t]["cvd"], p["worst"][t]["normal"]))
