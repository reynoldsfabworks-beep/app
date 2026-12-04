"""Truck magnet artwork, 24 x 12 in trim plus 0.125 in bleed, all text as outlines.

Usage: python3 -I build_svg.py <rubik-800.woff> <barlow-600.woff2> <out.svg> [--trim]
Units are points (72 per inch). With --trim the page is exactly 24 x 12 in.
"""

import io
import math
import sys

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

RUBIK, BARLOW, OUT = sys.argv[1:4]
TRIM_ONLY = "--trim" in sys.argv

NAVY = "#102A48"
SKY = "#3BC1F0"
WHITE = "#FFFFFF"
STEEL_LIGHT = "#B9C0C9"

IN = 72.0
BLEED = 0 if TRIM_ONLY else 0.125 * IN
W, H = 24 * IN, 12 * IN
PW, PH = W + 2 * BLEED, H + 2 * BLEED


class Font:
    def __init__(self, path):
        tt = TTFont(path)
        tt.flavor = None
        buf = io.BytesIO()
        tt.save(buf)
        self.tt = TTFont(io.BytesIO(buf.getvalue()))
        self.glyphs = self.tt.getGlyphSet()
        self.upm = self.tt["head"].unitsPerEm
        self.cap = self.tt["OS/2"].sCapHeight
        self.hb_font = hb.Font(hb.Face(hb.Blob(buf.getvalue())))
        self.order = self.tt.getGlyphOrder()

    def shape(self, text, size, tracking=0.0):
        """Glyph outlines for one line, origin at (0, baseline). Returns (d, width)."""
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.hb_font, buf, {"kern": True, "liga": True})
        s = size / self.upm
        x = 0.0
        parts = []
        n = len(buf.glyph_infos)
        for i, (info, pos) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
            name = self.order[info.codepoint]
            pen = SVGPathPen(self.glyphs)
            gx = x + pos.x_offset * s
            gy = -pos.y_offset * s
            # Font units are y-up; SVG is y-down.
            self.glyphs[name].draw(TransformPen(pen, (s, 0, 0, -s, gx, gy)))
            parts.append(pen.getCommands())
            x += pos.x_advance * s
            if i < n - 1:
                x += tracking * size
        return " ".join(p for p in parts if p), x

    def size_for_cap(self, cap_pt):
        return cap_pt * self.upm / self.cap


rubik = Font(RUBIK)
barlow = Font(BARLOW)


def text(font, s, cap_in, cx_in, baseline_in, fill, tracking=0.0, skew=0.0, max_w_in=None):
    """Centered text by cap height (inches, trim coordinates)."""
    size = font.size_for_cap(cap_in * IN)
    d, w = font.shape(s, size, tracking)
    if max_w_in and w > max_w_in * IN:
        size *= max_w_in * IN / w
        d, w = font.shape(s, size, tracking)
    x0 = BLEED + cx_in * IN - w / 2
    y0 = BLEED + baseline_in * IN
    tf = f"translate({x0:.2f} {y0:.2f})"
    if skew:
        # Lean about the baseline, then shift back so the middle of the
        # capitals stays centered on cx.
        cap_pt = size * font.cap / font.upm
        shift = math.tan(math.radians(skew)) * cap_pt / 2
        tf = f"translate({x0 + shift:.2f} {y0:.2f}) skewX({skew})"
    return f'<path transform="{tf}" fill="{fill}" d="{d}"/>', w / IN


def rounded_parallelogram(x, y, w, h, r, skew_deg, pivot_y):
    """A rounded rect (inches) slanted about pivot_y, as an SVG group transform."""


    t = math.tan(math.radians(skew_deg))
    X, Y = BLEED + x * IN, BLEED + y * IN
    py = BLEED + pivot_y * IN
    return (
        f'<g transform="translate(0 {py:.2f}) skewX({skew_deg}) translate(0 {-py:.2f})">'
        f'<rect x="{X:.2f}" y="{Y:.2f}" width="{w * IN:.2f}" height="{h * IN:.2f}" rx="{r * IN:.2f}" fill="{SKY}"/></g>'
    )


out = []
out.append(
    f'<svg xmlns="http://www.w3.org/2000/svg" width="{PW / IN}in" height="{PH / IN}in" viewBox="0 0 {PW:.2f} {PH:.2f}">'
)
# Background (navy) and phone band (sky), both run into the bleed.
BAND_TOP = 8.6
out.append(f'<rect x="0" y="0" width="{PW:.2f}" height="{PH:.2f}" fill="{NAVY}"/>')
out.append(
    f'<rect x="0" y="{BLEED + BAND_TOP * IN:.2f}" width="{PW:.2f}" height="{PH - BLEED - BAND_TOP * IN:.2f}" fill="{SKY}"/>'
)

# GG badge, the site's mark (viewBox 100), 7.3 in square.
BADGE = 7.3
bx, by = 0.75, (BAND_TOP - BADGE) / 2
k = BADGE * IN / 100
out.append(
    f'<g transform="translate({BLEED + bx * IN:.2f} {BLEED + by * IN:.2f}) scale({k:.4f})">'
    f'<rect width="100" height="100" rx="18" fill="{SKY}"/>'
    f'<path d="M46.5 26.75H16.75V58.75H42.25V42.75H30" fill="none" stroke="{NAVY}" stroke-width="8.5" stroke-linejoin="round"/>'
    f'<path d="M87.5 26.75H57.75V58.75H83.25V42.75H71" fill="none" stroke="{NAVY}" stroke-width="8.5" stroke-linejoin="round"/>'
    f'<rect x="12.5" y="72" width="75" height="5.5" rx="2.75" fill="{NAVY}"/></g>'
)

# Right column, centered on CX, top to bottom inside the navy area.
CX = 16.1
SKEW = -10

# GUTTER, white, slanted like the site's wordmark.
g_cap, g_base = 2.1, 0.75 + 2.1
p, gutter_w = text(rubik, "GUTTER", g_cap, CX, g_base, WHITE, tracking=0.01, skew=SKEW)
out.append(p)

# GUYS on its slanted sky bar.
bar_top, bar_h = 3.2, 2.45
guys_cap = 1.6
guys_base = bar_top + bar_h / 2 + guys_cap / 2
_, guys_w = rubik.shape("GUYS", rubik.size_for_cap(guys_cap * IN), 0.01)
guys_w /= IN
bar_w = guys_w + 2 * 1.75
out.append(rounded_parallelogram(CX - bar_w / 2, bar_top, bar_w, bar_h, 0.32, SKEW, bar_top + bar_h / 2))
p, _ = text(rubik, "GUYS", guys_cap, CX, guys_base, NAVY, tracking=0.01, skew=SKEW)
out.append(p)

# Tagline, as on the magnet, letter-spaced.
tag_cap, tag_base = 0.4, 6.35
p, tag_w = text(barlow, "GUTTERS · WINDOWS · HOME CARE", tag_cap, CX, tag_base, STEEL_LIGHT, tracking=0.16)
out.append(p)

# Website, new: sky on navy, same width as the tagline at most.
p, web_w = text(rubik, "thegutter-guys.com", 0.7, CX, 7.62, SKY, tracking=0.01, max_w_in=tag_w)
out.append(p)

# Phone, navy on the sky band.
band_h = 12 - BAND_TOP
ph_cap = 1.7
p, ph_w = text(rubik, "(510) 371-4872", ph_cap, 12, BAND_TOP + band_h / 2 + ph_cap / 2, NAVY, tracking=0.02)
out.append(p)

out.append("</svg>")
open(OUT, "w").write("\n".join(out))
print(f"page {PW / IN:.3f} x {PH / IN:.3f} in; GUTTER {gutter_w:.2f} in, bar {bar_w:.2f} in, tagline {tag_w:.2f} in, web {web_w:.2f} in, phone {ph_w:.2f} in")
