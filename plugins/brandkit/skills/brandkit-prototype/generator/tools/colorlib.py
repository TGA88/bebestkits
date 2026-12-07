"""Small color helpers: hex <-> sRGB <-> OKLab/OKLCH, gamut mapping, contrast, color distance.

OKLCH (Björn Ottosson, 2020) is used because its L tracks perceived lightness, so "make it
10% lighter" means the same thing for every hue. No third-party dependencies.
"""
import math


def hex_to_rgb(h: str) -> tuple:
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        raise ValueError(f"bad hex color: #{h}")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def rgb_to_hex(rgb: tuple) -> str:
    return "#" + "".join(f"{round(max(0.0, min(1.0, c)) * 255):02X}" for c in rgb)


def _lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _delin(c):
    return 12.92 * c if c <= 0.0031308 else 1.055 * (c ** (1 / 2.4)) - 0.055


def rgb_to_oklab(rgb):
    r, g, b = (_lin(c) for c in rgb)
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = (math.copysign(abs(x) ** (1 / 3), x) for x in (l, m, s))
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)


def oklab_to_rgb(lab):
    L, a, b = lab
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return tuple(_delin(c) if c >= 0 else -_delin(-c) for c in (r, g, bb))


def hex_to_oklch(h: str) -> tuple:
    L, a, b = rgb_to_oklab(hex_to_rgb(h))
    C = math.hypot(a, b)
    H = math.degrees(math.atan2(b, a)) % 360
    return (L, C, H)


def _in_gamut(rgb, eps=1e-6):
    return all(-eps <= c <= 1 + eps for c in rgb)


def oklch_to_hex(L: float, C: float, H: float) -> str:
    """Convert, reducing chroma (keeping L and hue) until the color fits in sRGB."""
    L = max(0.0, min(1.0, L))
    C = max(0.0, C)
    hr = math.radians(H)
    rgb = oklab_to_rgb((L, C * math.cos(hr), C * math.sin(hr)))
    if not _in_gamut(rgb):
        lo, hi = 0.0, C
        for _ in range(30):
            mid = (lo + hi) / 2
            if _in_gamut(oklab_to_rgb((L, mid * math.cos(hr), mid * math.sin(hr)))):
                lo = mid
            else:
                hi = mid
        rgb = oklab_to_rgb((L, lo * math.cos(hr), lo * math.sin(hr)))
    return rgb_to_hex(rgb)


def delta_e(h1: str, h2: str) -> float:
    """Euclidean distance in OKLab x100 (about 1 = just noticeable, under 3 = hard to tell apart)."""
    a, b = rgb_to_oklab(hex_to_rgb(h1)), rgb_to_oklab(hex_to_rgb(h2))
    return 100 * math.dist(a, b)


def luminance(h: str) -> float:
    r, g, b = (_lin(c) for c in hex_to_rgb(h))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(h1: str, h2: str) -> float:
    """WCAG 2 contrast ratio (4.5 = AA for body text, 3 = AA for large text / UI parts)."""
    l1, l2 = sorted((luminance(h1), luminance(h2)), reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)
