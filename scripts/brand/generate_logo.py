"""
Generates the Ivory Gazette brand SVGs with text converted to outlines
(no font dependency at runtime). Requires: pip install fonttools brotli
Usage: python scripts/brand/generate_logo.py
"""
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import os

FONT = "node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2"
OUT = "public/brand"
INK, IVORY = "#282823", "#FAF8F4"

font = instantiateVariableFont(TTFont(FONT), {"wght": 600})
gs = font.getGlyphSet()
cmap = font.getBestCmap()
upm = font["head"].unitsPerEm


def text_path(text, size, tracking_em=0.0, x0=0.0, baseline=0.0):
    """Return (svg path d, width) for text at `size` px with letter tracking."""
    scale = size / upm
    pen = SVGPathPen(gs)
    x = x0
    for i, ch in enumerate(text):
        g = cmap.get(ord(ch))
        if ch == " ":
            x += gs[cmap[32]].width * scale + tracking_em * size
            continue
        tp = TransformPen(pen, (scale, 0, 0, -scale, x, baseline))
        gs[g].draw(tp)
        x += gs[g].width * scale + (tracking_em * size if i < len(text) - 1 else 0)
    return pen.getCommands(), x - x0


def bounds(text, size, tracking):
    d, w = text_path(text, size, tracking)
    return w


def svg(width, height, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width:.0f} {height:.0f}" '
            f'width="{width:.0f}" height="{height:.0f}" role="img" aria-label="{title}"><title>{title}</title>{body}</svg>\n')


os.makedirs(OUT, exist_ok=True)

# Horizontal wordmark
for name, fill in (("wordmark", INK), ("wordmark-light", IVORY)):
    size, tr = 40, 0.16
    d, w = text_path("IVORY GAZETTE", size, tr, x0=4, baseline=40)
    open(f"{OUT}/{name}.svg", "w").write(svg(w + 8, 52, f'<path fill="{fill}" d="{d}"/>', "Ivory Gazette"))

# Compact stacked wordmark (mobile)
for name, fill in (("wordmark-stacked", INK), ("wordmark-stacked-light", IVORY)):
    s1, s2, tr = 30, 30, 0.2
    w1 = bounds("IVORY", s1, tr); w2 = bounds("GAZETTE", s2, tr)
    W = max(w1, w2) + 8
    d1, _ = text_path("IVORY", s1, tr, x0=(W - w1) / 2, baseline=30)
    d2, _ = text_path("GAZETTE", s2, tr, x0=(W - w2) / 2, baseline=66)
    open(f"{OUT}/{name}.svg", "w").write(svg(W, 76, f'<path fill="{fill}" d="{d1} {d2}"/>', "Ivory Gazette"))

# IG monogram (square, framed)
def monogram(bg, fg, size=512, frame=True):
    s = size * 0.5
    w = bounds("IG", s, 0.02)
    d, _ = text_path("IG", s, 0.02, x0=(size - w) / 2, baseline=size * 0.68)
    rect = f'<rect width="{size}" height="{size}" fill="{bg}"/>' if bg else ""
    inset = size * 0.1
    fr = (f'<rect x="{inset}" y="{inset}" width="{size - 2 * inset}" height="{size - 2 * inset}" fill="none" '
          f'stroke="{fg}" stroke-width="{size * 0.012:.1f}"/>') if frame else ""
    return svg(size, size, f'{rect}{fr}<path fill="{fg}" d="{d}"/>', "Ivory Gazette")

open(f"{OUT}/monogram.svg", "w").write(monogram(IVORY, INK))
open(f"{OUT}/monogram-light.svg", "w").write(monogram(INK, IVORY))
open("src/app/icon.svg", "w").write(monogram(INK, IVORY, frame=False))

# Social sharing lockup (1200x630): wordmark + taglines
size, tr = 72, 0.16
w = bounds("IVORY GAZETTE", size, tr)
d, _ = text_path("IVORY GAZETTE", size, tr, x0=(1200 - w) / 2, baseline=300)
t_size = 34
tw = bounds("Everything worth celebrating.", t_size, 0.01)
td, _ = text_path("Everything worth celebrating.", t_size, 0.01, x0=(1200 - tw) / 2, baseline=380)
line = f'<rect x="560" y="330" width="80" height="1.5" fill="#B29A7E"/>'
open(f"{OUT}/social-lockup.svg", "w").write(svg(1200, 630, f'<rect width="1200" height="630" fill="{IVORY}"/><path fill="{INK}" d="{d}"/>{line}<path fill="{INK}" d="{td}"/>', "Ivory Gazette — Everything worth celebrating."))
print("ok")

# Round coordinates to keep files small.
import re, glob
for f in glob.glob(f"{OUT}/*.svg") + ["src/app/icon.svg"]:
    s = open(f).read()
    s = re.sub(r"(\d+\.\d{2})\d+", lambda m: m.group(1).rstrip("0").rstrip("."), s)
    open(f, "w").write(s)
