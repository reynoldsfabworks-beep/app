"""Two small print pieces, front and back, all text as outlines.

  closing  6 x 4 in postcard real estate agents put in a closing folder: the
           move-in special, a QR code to book it, and lines to write a gift
           certificate code and the agent's name.
  trade    3.5 x 2 in card other trades (plumbers, roofers, painters,
           landscapers) hand out: a line to write their name, the services
           and a QR code to the booking page.

Usage:
  python3 -I build_cards.py <Rubik-ExtraBold.woff> <Barlow-SemiBold.ttf> <out-dir> [--trim]

Writes closing-front.svg, closing-back.svg, trade-front.svg and
trade-back.svg (with -trim before .svg when --trim is given). Needs
uharfbuzz, fonttools and segno (pip install uharfbuzz fonttools segno).

The move-in special price matches config/offers.ts in the website as of
December 5, 2026 (moveIn: $750 for homes up to 2,000 sq ft, 1 or 2 stories).
If you change it there, change it here and print new cards.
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
SKY = "#3BC1F0"
WHITE = "#FFFFFF"
STEEL_LIGHT = "#B9C0C9"
# Small print on white: dark enough to read (about 7:1 on white).
GRAY = "#475569"
LINE = "#D5DBE3"

IN = 72.0
BLEED = 0 if TRIM_ONLY else 0.125 * IN

SITE = "thegutter-guys.com"
PHONE = "(510) 371-4872"
MOVE_IN_URL = "https://thegutter-guys.com/book?offer=move-in-special"
BOOK_URL = "https://thegutter-guys.com/book"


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


class Card:
    """One side of a card: trim size in inches, drawing in trim coordinates."""

    def __init__(self, w_in, h_in, background):
        self.w, self.h = w_in, h_in
        self.pw, self.ph = w_in * IN + 2 * BLEED, h_in * IN + 2 * BLEED
        self.parts = [f'<rect x="0" y="0" width="{self.pw:.2f}" height="{self.ph:.2f}" fill="{background}"/>']
        self.bottom = 0.0  # lowest text baseline drawn, to check for overlaps

    def text(self, font, s, cap_in, x_in, baseline_in, fill, align="center", tracking=0.0, skew=0.0, max_w_in=None):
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
        self.parts.append(f'<path transform="{tf}" fill="{fill}" d="{d}"/>')
        return w / IN

    def paragraph(self, font, s, cap_in, x_in, top_baseline_in, max_w_in, fill, leading=1.75):
        """Left-aligned wrapped text. Returns the baseline of the last line."""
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
        y = top_baseline_in
        for i, line in enumerate(lines):
            if i:
                y += cap_in * leading
            self.text(font, line, cap_in, x_in, y, fill, align="left")
        return y

    def rect(self, x, y, w, h, fill, rx=0.0, stroke=None, sw=0.0):
        s = f' stroke="{stroke}" stroke-width="{sw * IN:.2f}"' if stroke else ""
        self.parts.append(
            f'<rect x="{BLEED + x * IN:.2f}" y="{BLEED + y * IN:.2f}" width="{w * IN:.2f}" height="{h * IN:.2f}" rx="{rx * IN:.2f}" fill="{fill}"{s}/>'
        )

    def band(self, top_in, fill):
        """A full-width band from top_in to the bottom edge, into the bleed."""
        y = BLEED + top_in * IN
        self.parts.append(f'<rect x="0" y="{y:.2f}" width="{self.pw:.2f}" height="{self.ph - y:.2f}" fill="{fill}"/>')

    def badge(self, x, y, size):
        """The site's GG mark (viewBox 100), top-left at (x, y) inches."""
        k = size * IN / 100
        self.parts.append(
            f'<g transform="translate({BLEED + x * IN:.2f} {BLEED + y * IN:.2f}) scale({k:.4f})">'
            f'<rect width="100" height="100" rx="18" fill="{SKY}"/>'
            f'<path d="M46.5 26.75H16.75V58.75H42.25V42.75H30" fill="none" stroke="{NAVY}" stroke-width="8.5" stroke-linejoin="round"/>'
            f'<path d="M87.5 26.75H57.75V58.75H83.25V42.75H71" fill="none" stroke="{NAVY}" stroke-width="8.5" stroke-linejoin="round"/>'
            f'<rect x="12.5" y="72" width="75" height="5.5" rx="2.75" fill="{NAVY}"/></g>'
        )

    def qr(self, x, y, size, data):
        """QR code as one vector path, navy on a white square with a quiet zone."""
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
        self.rect(x, y, size, size, WHITE, rx=0.04)
        self.parts.append(f'<path fill="{NAVY}" d="{"".join(d)}"/>')

    def write_line(self, label, x, baseline, width, cap, color=NAVY):
        """A label and a line to write on by hand."""
        w = self.text(barlow, label, cap, x, baseline, color, align="left")
        self.rect(x + w + 0.08, baseline + 0.01, width - w - 0.08, 0.012, color)

    def svg(self):
        return "\n".join(
            [f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.pw / IN}in" height="{self.ph / IN}in" viewBox="0 0 {self.pw:.2f} {self.ph:.2f}">']
            + self.parts
            + ["</svg>"]
        )


def wordmark(card, x, baseline, cap, tag_cap, tag_gap, color=WHITE, tag_color=STEEL_LIGHT):
    card.text(rubik, "GUTTER GUYS", cap, x, baseline, color, align="left", tracking=0.02, skew=-10)
    card.text(barlow, "GUTTERS, WINDOWS & HOME CARE", tag_cap, x, baseline + tag_gap, tag_color, align="left", tracking=0.16)


# ------------------------------------------------ closing card, 6 x 4 in
CW, CH = 6.0, 4.0

cf = Card(CW, CH, NAVY)
cf.badge(0.4, 0.38, 0.78)
wordmark(cf, 1.36, 0.82, 0.24, 0.075, 0.27)
cf.text(rubik, "Welcome home.", 0.42, 0.4, 2.05, WHITE, align="left")
last = cf.paragraph(
    barlow,
    "A clean start for your new place: gutters, windows and more, all in one visit. Turn over for the details.",
    0.14,
    0.4,
    2.5,
    5.0,
    WHITE,
)
cf.bottom = last
cf.band(3.3, SKY)
cf.text(rubik, SITE, 0.13, 0.4, 3.73, NAVY, align="left")
cf.text(rubik, PHONE, 0.13, CW - 0.4, 3.73, NAVY, align="right")
if last > 3.1:
    raise SystemExit(f"closing front text runs into the band (ends at {last:.2f} in)")

cb = Card(CW, CH, WHITE)
LX, COLW = 0.35, 3.35
cb.text(rubik, "The move-in special", 0.2, LX, 0.58, NAVY, align="left")
y = cb.paragraph(
    barlow,
    "One visit: the gutters, 20 windows inside and out, the dryer vent, a two-car driveway and 3 trash cans. $750 for homes up to 2,000 sq ft on one or two stories.",
    0.105,
    LX,
    0.92,
    COLW,
    NAVY,
)
y = cb.paragraph(
    barlow,
    "Scan the code to pick a day and book it online, or call or text us.",
    0.105,
    LX,
    y + 0.34,
    COLW,
    NAVY,
)
cb.write_line("Gift certificate code:", LX, y + 0.55, COLW, 0.1)
cb.write_line("With best wishes from:", LX, y + 0.95, COLW, 0.1)
end = y + 0.95
cb.paragraph(
    barlow,
    "Price as of December 2026. Bigger and three-story homes are priced by size. Trip fee beyond 35 miles of Newark. Reynolds Fabworks LLC, doing business as Gutter Guys.",
    0.06,
    LX,
    3.5,
    CW - 0.7,
    GRAY,
)
if end > 3.25:
    raise SystemExit(f"closing back runs into the small print (ends at {end:.2f} in)")

QX, QS = 3.95, 1.7
cb.rect(QX - 0.08, 0.3, QS + 0.16, 2.75, "#F2F5F8", rx=0.1)
cb.qr(QX, 0.38, QS, MOVE_IN_URL)
cb.text(rubik, "Scan to book", 0.11, QX + QS / 2, 2.38, NAVY)
cb.text(barlow, "Call or text", 0.085, QX + QS / 2, 2.66, NAVY)
cb.text(rubik, PHONE, 0.1, QX + QS / 2, 2.9, NAVY)

# ------------------------------------------------ trade card, 3.5 x 2 in
TW, TH = 3.5, 2.0

tf = Card(TW, TH, NAVY)
tf.badge(0.2, 0.2, 0.5)
wordmark(tf, 0.82, 0.48, 0.15, 0.05, 0.18)
tf.rect(0.2, 0.9, TW - 0.4, 0.58, WHITE, rx=0.06)
tf.text(barlow, "Recommended by", 0.07, 0.32, 1.06, NAVY, align="left")
tf.rect(0.32, 1.36, TW - 0.64, 0.01, NAVY)
tf.text(barlow, "CALL OR TEXT", 0.05, 0.2, 1.8, STEEL_LIGHT, align="left", tracking=0.16)
tf.text(rubik, PHONE, 0.12, TW - 0.2, 1.81, SKY, align="right")

tb = Card(TW, TH, WHITE)
TX, TQ = 0.2, 1.05
tb.text(rubik, "See your price online", 0.1, TX, 0.36, NAVY, align="left")
services = [
    "Gutter cleaning and guards",
    "Window cleaning",
    "Dryer vents",
    "Soft washing and driveways",
    "Solar panels",
    "Holiday lights",
]
y = 0.6
for s in services:
    tb.parts.append(
        f'<circle cx="{BLEED + (TX + 0.03) * IN:.2f}" cy="{BLEED + (y - 0.03) * IN:.2f}" r="{0.022 * IN:.2f}" fill="{NAVY}"/>'
    )
    tb.text(barlow, s, 0.068, TX + 0.1, y, NAVY, align="left")
    y += 0.165
tb.text(barlow, "Tell us who sent you when you book.", 0.062, TX, y + 0.06, GRAY, align="left")
if y + 0.06 > TH - 0.15:
    raise SystemExit(f"trade back text runs off the card (ends at {y:.2f} in)")
tb.qr(TW - 0.2 - TQ, 0.2, TQ, BOOK_URL)
tb.text(rubik, SITE, 0.062, TW - 0.2 - TQ / 2, 1.5, NAVY, max_w_in=TQ + 0.1)

suffix = "-trim" if TRIM_ONLY else ""
os.makedirs(OUT_DIR, exist_ok=True)
for name, card in [("closing-front", cf), ("closing-back", cb), ("trade-front", tf), ("trade-back", tb)]:
    open(os.path.join(OUT_DIR, f"{name}{suffix}.svg"), "w").write(card.svg())
print(f"closing {cf.pw / IN:.3f} x {cf.ph / IN:.3f} in, trade {tf.pw / IN:.3f} x {tf.ph / IN:.3f} in")
