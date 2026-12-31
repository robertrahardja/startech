# /// script
# dependencies = ["fonttools", "brotli"]
# ///
"""Writes src/home3d/cardWords.ts: the words of the footer's business card as
outlines, so they can stand up from the card (src/home3d/card.ts).

    uv run scripts/card-letters.py

Places are those of the printed card, on its 1003 x 590 grid: where a line
starts, is centred or ends, its baseline and its size.
"""
import json
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

LINES = [
    # words, weight, size, x, baseline, align, letter spacing (em), how it is raised
    ("STARTECH", 300, 32.5, 245, 341, "middle", 0.235, "name"),
    ("INNOVATION", 300, 13, 245, 369, "middle", 0.33, "print"),
    ("Robert Rahardja", 500, 45, 551, 155, "start", 0, "name"),
    ("Managing Director", 400, 32, 551, 197, "start", 0, "print"),
    ("Business.Finance.Tech", 400, 33, 551, 275, "start", 0, "print"),
    ("+65 9069 3236", 400, 32, 954, 428, "end", 0, "print"),
    ("info@startech-innovation.com", 400, 25, 954, 470, "end", 0, "print"),
    ("Singapore", 400, 25, 954, 507, "end", 0, "print"),
]
fonts = {}
out = {"name": [], "print": []}
for words, weight, size, x, base, align, space, kind in LINES:
    if weight not in fonts:
        fonts[weight] = instantiateVariableFont(TTFont("public/fonts/outfit-latin.woff2"), {"wght": weight})
    font = fonts[weight]
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    k = size / font["head"].unitsPerEm
    names = [cmap[ord(c)] for c in words]
    widths = [glyphs[n].width * k + space * size for n in names]
    total = sum(widths) - space * size
    at = x - {"start": 0, "middle": total / 2, "end": total}[align]
    for name, width in zip(names, widths):
        pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
        glyphs[name].draw(TransformPen(pen, (k, 0, 0, -k, at, base)))
        if pen.getCommands():
            out[kind].append(pen.getCommands())
        at += width
with open("src/home3d/cardWords.ts", "w") as f:
    f.write("/** Made by scripts/card-letters.py: the business card's words as outlines, a\n *  path for each letter, on the printed card's 1003 x 590 grid. */\n")
    f.write(f"export const CARD_WORDS = {json.dumps(out, indent=2)};\n".replace('"name":', "name:").replace('"print":', "print:"))
