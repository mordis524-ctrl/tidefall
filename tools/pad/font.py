"""The controller pictures as a font (called by tools/pad/font.mjs): every shape of js/ui/padIcons.js as outlines, one color."""
import json, sys, math
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

src, out = sys.argv[1:3]
data = json.load(open(src)); EM = 1000; S = 1180 / 24; DROP = 240   # the picture stands a little below the line, like a round letter that is bigger than the rest
K = .5522847

def pt(x, y): return (round(x * S), round((24 - y) * S - DROP))
def box(pen, x, y, w, h, r, hole=False):
    r = min(r, w / 2, h / 2); n = 5
    corners = [(x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)]
    pts = []
    for cx, cy, a in corners:   # each corner as two quadratic curves
        for i in range(2):
            a0, a1 = math.radians(a + 45 * i), math.radians(a + 45 * (i + 1)); m = (a0 + a1) / 2; q = r / math.cos((a1 - a0) / 2)
            pts += [((cx + r * math.cos(a0), cy + r * math.sin(a0)), 1), ((cx + q * math.cos(m), cy + q * math.sin(m)), 0)]
        pts.append(((cx + r * math.cos(a1), cy + r * math.sin(a1)), 1))
    if hole: pts = pts[::-1]
    on = [i for i, p in enumerate(pts) if p[1]]; pts = pts[on[0]:] + pts[:on[0]]
    pen.moveTo(pt(*pts[0][0])); i = 1
    while i < len(pts):
        if pts[i][1]: pen.lineTo(pt(*pts[i][0])); i += 1
        else:
            e = pts[i + 1][0] if i + 1 < len(pts) else pts[0][0]; pen.qCurveTo(pt(*pts[i][0]), pt(*e)); i += 2
    pen.closePath()

glyphs, cmap, metrics = {}, {}, {}
order = ['.notdef']
pen = TTGlyphPen(None); glyphs['.notdef'] = pen.glyph(); metrics['.notdef'] = (EM, 0)
for i, (name, shapes) in enumerate(data['glyphs']):
    pen = TTGlyphPen(None)
    for s in shapes:
        if 'c' in s: x, y, r = s['c']; box(pen, x - r, y - r, 2 * r, 2 * r, r, bool(s.get('hole')))
        elif 'r' in s: box(pen, *s['r'])
        else:
            x, y, w, h, r, t = s['o']; box(pen, x, y, w, h, r); box(pen, x + t, y + t, w - 2 * t, h - 2 * t, r - t, True)
    order.append(name); glyphs[name] = pen.glyph(); cmap[data['first'] + i] = name; metrics[name] = (round(EM * 1.26), 30)
fb = FontBuilder(EM, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({n: (w, (fb.font['glyf'][n].xMin + 40) if getattr(fb.font['glyf'][n], 'numberOfContours', 0) else 0) for n, (w, _) in metrics.items()})
fb.setupHorizontalHeader(ascent=900, descent=-240); fb.setupNameTable({'familyName': 'Tidefall Pad', 'styleName': 'Regular'}); fb.setupOS2(sTypoAscender=900, sTypoDescender=-240, usWinAscent=900, usWinDescent=240); fb.setupPost()
fb.save(out); print('wrote', out, len(cmap), 'pictures')
