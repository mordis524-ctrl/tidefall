"""STILL WATER: the owner's button signs as letters, so they can stand inside any line of words ("Press X to talk"). Three colors in every letter: edge, dark glass, sign.
   python3 tools/signs/font.py <bold font>      writes assets/fonts/padKeysStill.ttf. The order must be NAMES in js/ui/padIcons.js, the first letter FIRST + 32."""
import sys, os, math, re
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.colorLib.builder import buildCOLR, buildCPAL
HERE = os.path.dirname(os.path.abspath(__file__)); BOLD = TTFont(sys.argv[1]); GS, CM, UPM = BOLD.getGlyphSet(), BOLD.getBestCmap(), BOLD['head'].unitsPerEm
src = open(f'{HERE}/../../js/ui/padIcons.js').read(); body = src[src.index('export const SHAPES'):src.index('export const NAMES')]; NAMES = re.findall(r'(?:[{,]\s*|^\s+)(\w+): (?:face|bumper|trigger|middle|stick|cross)\(', body, re.M)
EM, C, R, K, FIRST = 1000, 350, 575, .5522847, 0xE0C0          # C = the middle of a sign over the line, R = half its height

class Draw:
    def __init__(self): self.g = TTGlyphPen(None); self.p = Cu2QuPen(self.g, 1.0, reverse_direction=False)
    def path(self, pts, hole=False):
        area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1])); pts = pts if (area > 0) == hole else pts[::-1]          # outside clockwise, holes the other way round
        self.p.moveTo(pts[0]); [self.p.lineTo(q) for q in pts[1:]]; self.p.closePath()
    def box(self, x, y, w, h, r, hole=False):          # x, y = the middle
        pts = []; n = 10; r = min(r, w / 2, h / 2)
        for cx, cy, a in ((x + w / 2 - r, y + h / 2 - r, 0), (x - w / 2 + r, y + h / 2 - r, 90), (x - w / 2 + r, y - h / 2 + r, 180), (x + w / 2 - r, y - h / 2 + r, 270)): pts += [(cx + r * math.cos(math.radians(a + 90 * i / n)), cy + r * math.sin(math.radians(a + 90 * i / n))) for i in range(n + 1)]
        self.path(pts, hole)
    def disc(self, x, y, r, hole=False): self.path([(x + r * math.cos(t * math.pi / 24), y + r * math.sin(t * math.pi / 24)) for t in range(48)], hole)
    def bar(self, a, b, w):
        t = math.atan2(b[1] - a[1], b[0] - a[0]); u, v = -math.sin(t) * w / 2, math.cos(t) * w / 2; self.path([(a[0] + u, a[1] + v), (b[0] + u, b[1] + v), (b[0] - u, b[1] - v), (a[0] - u, a[1] - v)])
    def text(self, s, x, y, size):
        k = size / UPM; wide = sum(GS[CM[ord(c)]].width for c in s) * k; at = x - wide / 2; cap = BOLD['OS/2'].sCapHeight * k
        for c in s: GS[CM[ord(c)]].draw(TransformPen(self.p, (k, 0, 0, k, at, y - cap / 2))); at += GS[CM[ord(c)]].width * k
    def done(self): return self.g.glyph()

ARMS = {'up': (0, 1), 'down': (0, -1), 'left': (-1, 0), 'right': (1, 0)}
def base(d, name, grow):
    X = 40 + (R * 1.5 if name in ('l1', 'l2', 'r1', 'r2', 'select', 'start') else R)
    if name in ARMS or name == 'dpad':          # one outline, so nothing overlaps
        a, L, s = 205 + grow, R - 20 + grow, []; s = [(a, a), (a, L), (-a, L), (-a, a), (-L, a), (-L, -a), (-a, -a), (-a, -L), (a, -L), (a, -a), (L, -a), (L, a)]; d.path([(X + p, C + q) for p, q in s])
    elif X > 40 + R: d.box(X, C, R * 3 + 2 * grow - 60, R * 2 + 2 * grow - 60, R)
    else: d.disc(X, C, R - 30 + grow)
    return X
def sign(d, name, X):
    if name == 'south': [d.bar((X - 250, C - 250 * s), (X + 250, C + 250 * s), 140) for s in (1, -1)]
    if name == 'east': d.disc(X, C, 335); d.disc(X, C, 205, True)
    if name == 'west': d.box(X, C, 590, 590, 10); d.box(X, C, 340, 340, 4, True)
    if name == 'north': t = lambda r, y: [(X + r * math.cos(math.radians(a)), y + r * math.sin(math.radians(a))) for a in (90, 210, 330)]; d.path(t(425, C - 60)); d.path(t(185, C - 60), True)
    if name in ('l1', 'l2', 'r1', 'r2'): d.text(name.upper(), X, C, 960)
    if name in ('l3', 'r3'): d.text(name.upper(), X, C, 640)
    if name in ('stickL', 'stickR'):
        d.disc(X, C, 330); d.disc(X, C, 262, True); d.text(name[-1], X, C, 440)
        for a in range(4): t = a * math.pi / 2; d.path([(X + r * math.cos(t) - s * math.sin(t), C + r * math.sin(t) + s * math.cos(t)) for r, s in ((475, 0), (385, 85), (385, -85))])
    if name == 'start': [d.box(X, C + y, 520, 84, 42) for y in (-175, 0, 175)]
    if name == 'select': [d.bar((X + math.cos(a) * 150, C - 215 + math.sin(a) * 150), (X + math.cos(a) * 470, C - 215 + math.sin(a) * 470), 96) for a in (.64, math.pi / 2, 2.5)]
    if name in ARMS:
        x, y = ARMS[name]; d.box(X + x * 375, C + y * 375, 350 if x else 400, 350 if y else 400, 30)

glyphs, order, cmap, metric, layers = {}, ['.notdef'], {}, {}, {}; glyphs['.notdef'] = TTGlyphPen(None).glyph(); metric['.notdef'] = (EM, 0)
for i, n in enumerate(NAMES):
    parts = []
    for part, f in (('edge', lambda d: base(d, n, 0)), ('glass', lambda d: base(d, n, -42)), ('sign', lambda d: sign(d, n, 40 + (R * 1.5 if n in ('l1', 'l2', 'r1', 'r2', 'select', 'start') else R)))):
        d = Draw(); f(d); g = d.done(); key = f'{n}.{part}'; glyphs[key] = g; order.append(key); metric[key] = (0, 0); parts.append(key)
    d = Draw(); X = base(d, n, 0); glyphs[n] = d.done(); order.append(n); cmap[FIRST + i] = n; metric[n] = (round(X * 2), 0); layers[n] = [(parts[0], 0), (parts[1], 1)] + ([(parts[2], 2)] if n != 'dpad' else [])
fb = FontBuilder(EM, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
G = fb.font['glyf']; fb.setupHorizontalMetrics({n: (max(w, 0) or metric[n.split('.')[0]][0], getattr(G[n], 'xMin', 0) or 0) for n, (w, _) in ((n, metric[n]) for n in order)})
fb.setupHorizontalHeader(ascent=900, descent=-240); fb.setupNameTable({'familyName': 'Evershore Signs', 'styleName': 'Regular'}); fb.setupOS2(sTypoAscender=900, sTypoDescender=-240, usWinAscent=900, usWinDescent=240); fb.setupPost()
fb.font['COLR'] = buildCOLR(layers, version=0, glyphMap=fb.font.getReverseGlyphMap()); fb.font['CPAL'] = buildCPAL([[(.72, .90, .93, 1), (.035, .165, .215, 1), (.95, .985, 1, 1)]])
out = f'{HERE}/../../assets/fonts/padKeysStill.ttf'; fb.save(out); print(len(NAMES), 'signs', NAMES, os.path.getsize(out) // 1024, 'KB')
