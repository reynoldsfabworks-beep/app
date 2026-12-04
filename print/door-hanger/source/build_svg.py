"""Door hanger artwork, 4.25 x 11 in trim plus 0.125 in bleed, two sides, all text as outlines.

Usage:
  python3 -I build_svg.py <Rubik-ExtraBold.woff> <Barlow-SemiBold.ttf> <out-dir> [--trim]

Writes front.svg and back.svg (or front-trim.svg and back-trim.svg with --trim).
Needs uharfbuzz, fonttools and segno (pip install uharfbuzz fonttools segno).

The prices below match config/offers.ts in the website as of December 4, 2026.
If you change prices there, change them here and print new hangers.
"""

import io
import math
import os
import sys

import segno
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

RUBIK, BARLOW, OUT_DIR = sys.argv[1:4]
TRIM_ONLY = "--trim" in sys.argv

NAVY = "#102A48"
NAVY_DEEP = "#0B1F37"
SKY = "#3BC1F0"
WHITE = "#FFFFFF"
STEEL_LIGHT = "#B9C0C9"
LINE = "#D5DBE3"

IN = 72.0
BLEED = 0 if TRIM_ONLY else 0.125 * IN
W, H = 4.25 * IN, 11 * IN
PW, PH = W + 2 * BLEED, H + 2 * BLEED
# Keep the top of the hanger clear for the printer's hole and slit.
HOLE_ZONE = 2.0

SITE = "thegutter-guys.com"
BOOK_URL = "https://thegutter-guys.com/book"
PHONE = "(510) 371-4872"
PRICES = [
    ("Gutter cleaning", "from $150"),
    ("Window cleaning", "from $129"),
    ("Dryer vent cleaning", "from $129"),
    ("Solar panel cleaning", "from $149"),
    ("Driveway cleaning", "from $149"),
    ("House soft wash", "from $349"),
]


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
            self.glyphs[name].draw(TransformPen(pen, (s, 0, 0, -s, gx, gy)))
            parts.append(pen.getCommands())
            x += pos.x_advance * s
            if i < n - 1:
                x += tracking * size
        return " ".join(p for p in parts if p), x

    def size_for_cap(self, cap_pt):
        return cap_pt * self.upm / self.cap

    def width_in(self, s, cap_in, tracking=0.0):
        return self.shape(s, self.size_for_cap(cap_in * IN), tracking)[1] / IN


rubik = Font(RUBIK)
barlow = Font(BARLOW)


def text(font, s, cap_in, x_in, baseline_in, fill, align="center", tracking=0.0, skew=0.0, max_w_in=None):
    """Text by cap height (inches, trim coordinates). align: left, center or right of x."""
    size = font.size_for_cap(cap_in * IN)
    d, w = font.shape(s, size, tracking)
    if max_w_in and w > max_w_in * IN:
        size *= max_w_in * IN / w
        d, w = font.shape(s, size, tracking)
    x0 = BLEED + x_in * IN - {"left": 0, "center": w / 2, "right": w}[align]
    y0 = BLEED + baseline_in * IN
    tf = f"translate({x0:.2f} {y0:.2f})"
    if skew:
        cap_pt = size * font.cap / font.upm
        shift = math.tan(math.radians(skew)) * cap_pt / 2
        tf = f"translate({x0 + shift:.2f} {y0:.2f}) skewX({skew})"
    return f'<path transform="{tf}" fill="{fill}" d="{d}"/>', w / IN


def wrap(font, s, cap_in, max_w_in):
    """Greedy word wrap by measured width."""
    lines, cur = [], ""
    for word in s.split():
        trial = f"{cur} {word}".strip()
        if cur and font.width_in(trial, cap_in) > max_w_in:
            lines.append(cur)
            cur = word
        else:
            cur = trial
    if cur:
        lines.append(cur)
    return lines


def paragraph(out, font, s, cap_in, x_in, top_baseline_in, max_w_in, fill, leading=1.75):
    """Left-aligned wrapped text. Returns the baseline of the last line."""
    y = top_baseline_in
    for i, line in enumerate(wrap(font, s, cap_in, max_w_in)):
        if i:
            y += cap_in * leading
        p, _ = text(font, line, cap_in, x_in, y, fill, align="left")
        out.append(p)
    return y


def rect(x, y, w, h, fill, rx=0.0, stroke=None, sw=0.0):
    s = f' stroke="{stroke}" stroke-width="{sw * IN:.2f}"' if stroke else ""
    return f'<rect x="{BLEED + x * IN:.2f}" y="{BLEED + y * IN:.2f}" width="{w * IN:.2f}" height="{h * IN:.2f}" rx="{rx * IN:.2f}" fill="{fill}"{s}/>'


def badge(x, y, size):
    """The site's GG mark (viewBox 100), top-left at (x, y) inches."""
    k = size * IN / 100
    return (
        f'<g transform="translate({BLEED + x * IN:.2f} {BLEED + y * IN:.2f}) scale({k:.4f})">'
        f'<rect width="100" height="100" rx="18" fill="{SKY}"/>'
        f'<path d="M46.5 26.75H16.75V58.75H42.25V42.75H30" fill="none" stroke="{NAVY}" stroke-width="8.5" stroke-linejoin="round"/>'
        f'<path d="M87.5 26.75H57.75V58.75H83.25V42.75H71" fill="none" stroke="{NAVY}" stroke-width="8.5" stroke-linejoin="round"/>'
        f'<rect x="12.5" y="72" width="75" height="5.5" rx="2.75" fill="{NAVY}"/></g>'
    )


def qr(x, y, size, data):
    """QR code as one vector path, dark modules navy on a white square with a quiet zone."""
    code = segno.make(data, error="m", micro=False)
    matrix = [list(row) for row in code.matrix]
    n = len(matrix)
    quiet = 2
    cell = size * IN / (n + 2 * quiet)
    ox, oy = BLEED + x * IN + quiet * cell, BLEED + y * IN + quiet * cell
    d = []
    for r, row in enumerate(matrix):
        for c, v in enumerate(row):
            if v:
                d.append(f"M{ox + c * cell:.3f} {oy + r * cell:.3f}h{cell:.3f}v{cell:.3f}h{-cell:.3f}z")
    return rect(x, y, size, size, WHITE, rx=0.06) + f'<path fill="{NAVY}" d="{"".join(d)}"/>'


def svg(parts):
    return "\n".join(
        [f'<svg xmlns="http://www.w3.org/2000/svg" width="{PW / IN}in" height="{PH / IN}in" viewBox="0 0 {PW:.2f} {PH:.2f}">']
        + parts
        + ["</svg>"]
    )


CX = 4.25 / 2

# ---------------------------------------------------------------- front
f = [f'<rect x="0" y="0" width="{PW:.2f}" height="{PH:.2f}" fill="{NAVY}"/>']

# Brand: badge, then the wordmark, under the hole.
f.append(badge(CX - 0.55, 2.05, 1.1))
p, _ = text(rubik, "GUTTER GUYS", 0.34, CX, 3.68, WHITE, tracking=0.02, skew=-10)
f.append(p)
p, _ = text(barlow, "GUTTERS, WINDOWS & HOME CARE", 0.105, CX, 3.98, STEEL_LIGHT, tracking=0.16)
f.append(p)

# Headline.
p, _ = text(rubik, "Rain ready?", 0.3, CX, 4.72, WHITE)
f.append(p)
p, _ = text(barlow, "See your price and book online", 0.14, CX, 5.06, WHITE)
f.append(p)
p, _ = text(barlow, "in about a minute. No quote visit.", 0.14, CX, 5.31, WHITE)
f.append(p)

# Prices on a white card (navy text on white).
card_top, row = 5.6, 0.36
card_h = 0.3 + row * len(PRICES)
f.append(rect(0.35, card_top, 4.25 - 0.7, card_h, WHITE, rx=0.12))
for i, (name, price) in enumerate(PRICES):
    base = card_top + 0.42 + i * row
    p, _ = text(barlow, name, 0.13, 0.6, base, NAVY, align="left")
    f.append(p)
    p, _ = text(rubik, price, 0.13, 4.25 - 0.6, base, NAVY, align="right")
    f.append(p)
    if i < len(PRICES) - 1:
        f.append(rect(0.6, base + 0.12, 4.25 - 1.2, 0.008, LINE))

# QR code to the booking page, with the address beside it.
qr_top, qr_size = card_top + card_h + 0.3, 1.25
f.append(qr(0.4, qr_top, qr_size, BOOK_URL))
tx = 0.4 + qr_size + 0.2
p, _ = text(barlow, "Scan to see", 0.14, tx, qr_top + 0.38, WHITE, align="left")
f.append(p)
p, _ = text(barlow, "your price", 0.14, tx, qr_top + 0.63, WHITE, align="left")
f.append(p)
p, _ = text(rubik, f"{SITE}/book", 0.1, tx, qr_top + 1.0, SKY, align="left", max_w_in=4.25 - tx - 0.3)
f.append(p)

# Phone band at the bottom, into the bleed.
band_top = 9.85
f.append(f'<rect x="0" y="{BLEED + band_top * IN:.2f}" width="{PW:.2f}" height="{PH - BLEED - band_top * IN:.2f}" fill="{SKY}"/>')
p, _ = text(barlow, "CALL OR TEXT", 0.11, CX, band_top + 0.36, NAVY, tracking=0.16)
f.append(p)
p, _ = text(rubik, PHONE, 0.3, CX, band_top + 0.82, NAVY, tracking=0.02)
f.append(p)

# ---------------------------------------------------------------- back
b = [f'<rect x="0" y="0" width="{PW:.2f}" height="{PH:.2f}" fill="{WHITE}"/>']
# Navy top behind the hole.
b.append(f'<rect x="0" y="0" width="{PW:.2f}" height="{BLEED + HOLE_ZONE * IN:.2f}" fill="{NAVY}"/>')
p, _ = text(rubik, "GUTTER GUYS", 0.16, CX, HOLE_ZONE - 0.22, WHITE, tracking=0.02, skew=-10)
b.append(p)

# A note the owner fills in by hand.
LX, MAXW = 0.4, 4.25 - 0.8
p, _ = text(rubik, "Today we noticed:", 0.17, LX, 2.45, NAVY, align="left")
b.append(p)
checks = [
    "Gutters look full",
    "Plants growing in the gutters",
    "Water spilling over the edge",
    "A downspout clogged or loose",
    "Leaves along the roof edge",
    "Dusty or streaky windows",
]
y = 2.85
for c in checks:
    b.append(rect(LX, y - 0.15, 0.17, 0.17, WHITE, rx=0.02, stroke=NAVY, sw=0.014))
    p, _ = text(barlow, c, 0.12, LX + 0.3, y, NAVY, align="left")
    b.append(p)
    y += 0.33
p, _ = text(barlow, "Note:", 0.12, LX, y + 0.05, NAVY, align="left")
b.append(p)
b.append(rect(LX + 0.5, y + 0.07, MAXW - 0.5, 0.01, NAVY))
b.append(rect(LX, y + 0.42, MAXW, 0.01, NAVY))

# Ways to save.
y += 0.95
b.append(rect(LX, y - 0.3, MAXW, 0.03, SKY))
p, _ = text(rubik, "Ways to save", 0.17, LX, y + 0.05, NAVY, align="left")
b.append(p)
y += 0.42
saves = [
    "Neighbor deal: after you book, share your link. A neighbor in your ZIP code who books the same day gets $20 off, and so do you.",
    "Gutters twice a year, spring and fall: 10% off each visit.",
    "Rainy-season package: gutters, downspout flushing and the roof edge together, 10% off.",
    "Outside windows with your gutter cleaning: $6 a window instead of $7.",
]
for s in saves:
    b.append(f'<circle cx="{BLEED + (LX + 0.06) * IN:.2f}" cy="{BLEED + (y - 0.05) * IN:.2f}" r="{0.045 * IN:.2f}" fill="{NAVY}"/>')
    y = paragraph(b, barlow, s, 0.115, LX + 0.22, y, MAXW - 0.22, NAVY) + 0.36

# Other jobs.
y += 0.05
p, _ = text(rubik, "Something else?", 0.17, LX, y, NAVY, align="left")
b.append(p)
y = paragraph(
    b,
    barlow,
    f"Text a photo to {PHONE} for a price: gutter repair, gutter guards, yard work and handyman jobs.",
    0.115,
    LX,
    y + 0.36,
    MAXW,
    NAVY,
)

# Navy footer with the address and the fine print.
foot_top = 9.85
b.append(f'<rect x="0" y="{BLEED + foot_top * IN:.2f}" width="{PW:.2f}" height="{PH - BLEED - foot_top * IN:.2f}" fill="{NAVY}"/>')
p, _ = text(rubik, SITE, 0.17, CX, foot_top + 0.4, SKY)
b.append(p)
p, _ = text(barlow, "Reynolds Fabworks LLC, doing business as Gutter Guys.", 0.075, CX, foot_top + 0.68, STEEL_LIGHT)
b.append(p)
p, _ = text(barlow, "Prices as of December 2026. Trip fee beyond 35 miles of Newark.", 0.075, CX, foot_top + 0.86, STEEL_LIGHT)
b.append(p)

if y > foot_top - 0.2:
    raise SystemExit(f"back side text runs into the footer (ends at {y:.2f} in)")

suffix = "-trim" if TRIM_ONLY else ""
os.makedirs(OUT_DIR, exist_ok=True)
open(os.path.join(OUT_DIR, f"front{suffix}.svg"), "w").write(svg(f))
open(os.path.join(OUT_DIR, f"back{suffix}.svg"), "w").write(svg(b))
print(f"page {PW / IN:.3f} x {PH / IN:.3f} in; back text ends at {y:.2f} in")
