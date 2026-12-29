"""The controller signs as a font (called by tools/pad/font.mjs): every shape of js/ui/padIcons.js as outlines, one color.
A plate is solid and what is drawn on it is cut out. An arrow of the cross is solid, with a thin gap around it."""
import json, sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from shapely.geometry import LineString, Point, Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

src, out = sys.argv[1:3]
data = json.load(open(src)); EM = 1000; S = 1180 / 24; DROP = 240   # the sign stands a little below the line, like a round letter that is bigger than the rest

def pt(x, y): return (round(x * S), round((24 - y) * S - DROP))
def rounded(x, y, w, h, r): r = min(r, w / 2 - .01, h / 2 - .01); return box(x + r, y + r, x + w - r, y + h - r).buffer(r, quad_segs=6)
def shape(s):
    if 'c' in s: x, y, r = s['c']; plate = Point(x, y).buffer(r, quad_segs=12)
    elif 'r' in s: plate = rounded(*s['r'])
    else: plate = unary_union([rounded(8.2, -.4, 7.6, 24.8, 2), rounded(-.4, 8.2, 24.8, 7.6, 2)]); plate = plate.difference(plate.buffer(-1.25))   # the cross is only a line, so the arrow is what one sees
    for line in s.get('draw', []): plate = plate.difference(LineString(line).buffer(s['w'] / 2, quad_segs=5))
    for a in s.get('arrow', []):
        a = Polygon(a); plate = plate.difference(a.buffer(2.1 if len(s['arrow']) < 2 else 1)) if 'x' in s else plate.difference(a)
        if 'x' in s: plate = plate.union(a.buffer(.5))
    return plate.simplify(.03)

glyphs, cmap, metrics = {}, {}, {}
order = ['.notdef']
pen = TTGlyphPen(None); glyphs['.notdef'] = pen.glyph(); metrics['.notdef'] = (EM, 0)
for i, (name, s) in enumerate(data['glyphs']):
    pen = TTGlyphPen(None); g = shape(s)
    for part in getattr(g, 'geoms', [g]):
        part = orient(part, 1)   # y turns over in pt(), so this comes out clockwise, as a font wants its outsides
        for ring in [part.exterior, *part.interiors]:
            pts = [pt(*p) for p in ring.coords[:-1]]; pen.moveTo(pts[0]); [pen.lineTo(p) for p in pts[1:]]; pen.closePath()
    order.append(name); glyphs[name] = pen.glyph(); cmap[data['first'] + i] = name; metrics[name] = (round(EM * 1.26), 30)
assert len(cmap) <= 32, 'only U+E0A0 to U+E0BF belong to us'
fb = FontBuilder(EM, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({n: (w, (fb.font['glyf'][n].xMin + 40) if getattr(fb.font['glyf'][n], 'numberOfContours', 0) else 0) for n, (w, _) in metrics.items()})
fb.setupHorizontalHeader(ascent=900, descent=-240); fb.setupNameTable({'familyName': 'Tidefall Pad', 'styleName': 'Regular'}); fb.setupOS2(sTypoAscender=900, sTypoDescender=-240, usWinAscent=900, usWinDescent=240); fb.setupPost()
fb.save(out); print('wrote', out, len(cmap), 'signs')
