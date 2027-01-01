"""The logo of the water menus (switch waterMenus): "Evershore" in Marko One, white, no gold, with the little lighthouse of the old logo on the h.
Shapes, not a picture, so it is sharp at every size. Writes assets/art/logo-water.svg.
   python3 tools/atelier/title/logoWater.py                                     the demo's (needs pip install fonttools brotli)
   python3 tools/atelier/title/logoWater.py Tidefall logo-water-tidefall.svg      the old name: no h in it, so the lighthouse is the dot of the i"""
import sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
ROOT = Path(__file__).resolve().parents[3]; WORD = sys.argv[1] if len(sys.argv) > 1 else 'Evershore'; FILE = sys.argv[2] if len(sys.argv) > 2 else 'logo-water.svg'; ON = 'h' if 'h' in WORD else 'i'; TIGHT = -.012
f = TTFont(str(ROOT / 'assets/fonts/MarkoOne.woff2')); gs = f.getGlyphSet(); cm = f.getBestCmap(); em = f['head'].unitsPerEm; k = 400 / em
x = 0; letters = []; stem = None; top = 0; low = 0; left = None
for ch in WORD:
    g = gs[cm[ord('ı' if ch == ON == 'i' else ch)]]; b = BoundsPen(gs); g.draw(b); p = SVGPathPen(gs, lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    g.draw(TransformPen(p, (k, 0, 0, -k, x * k, 0))); letters.append(p.getCommands())
    left = x + b.bounds[0] if left is None else left; right = x + b.bounds[2]; top = max(top, b.bounds[3]); low = min(low, b.bounds[1])
    if ch == ON:   # the middle of its tall stem, measured halfway between the top of the small letters and its own top
        import re
        from fontTools.pens.recordingPen import DecomposingRecordingPen
        from fontTools.pens.pointPen import SegmentToPointPen
        xs = []; r = DecomposingRecordingPen(gs); g.draw(r); last = None; y = b.bounds[3] * .82
        for op, a in r.value:
            if op == 'moveTo': last = first = a[0]
            elif op in ('lineTo', 'qCurveTo', 'curveTo'):
                for q in a:
                    if q is None: continue
                    if (last[1] - y) * (q[1] - y) < 0: xs.append(last[0] + (q[0] - last[0]) * (y - last[1]) / (q[1] - last[1]))
                    last = q
            elif op == 'closePath':
                if (last[1] - y) * (first[1] - y) < 0: xs.append(last[0] + (first[0] - last[0]) * (y - last[1]) / (first[1] - last[1]))
        xs.sort(); stem = ((x + (xs[0] + xs[-1]) / 2) * k, -b.bounds[3] * k, (xs[-1] - xs[0]) * k)
    x += g.width + TIGHT * em
cx, y0, w = stem; u = w / 54                       # u: the lighthouse is drawn 100 wide, almost twice the stem, so it reads from far away
P = lambda pts: 'M' + 'L'.join(f'{cx + a * u:.1f} {y0 - b * u:.1f}' for a, b in pts) + 'Z'
gallery = P([(-50, -6), (50, -6), (54, 11), (-54, 11)]); rail = P([(-54, 11), (54, 11), (54, 17), (-54, 17)]); room = P([(-33, 17), (33, 17), (33, 64), (-33, 64)])
cap = f'M{cx - 46 * u:.1f} {y0 - 64 * u:.1f}C{cx - 44 * u:.1f} {y0 - 100 * u:.1f} {cx - 20 * u:.1f} {y0 - 114 * u:.1f} {cx:.1f} {y0 - 114 * u:.1f}S{cx + 44 * u:.1f} {y0 - 100 * u:.1f} {cx + 46 * u:.1f} {y0 - 64 * u:.1f}Z'
bars = ''.join(P([(a - 2.6, 17), (a + 2.6, 17), (a + 2.6, 64), (a - 2.6, 64)]) for a in (-15, 15))
ly = y0 - 40 * u; ray = lambda s: f'M{cx + s * 33 * u:.1f} {ly - 7 * u:.1f}L{cx + s * 300 * u:.1f} {ly - 40 * u:.1f}V{ly + 34 * u:.1f}L{cx + s * 33 * u:.1f} {ly + 7 * u:.1f}Z'
M = 46; X0 = left * k - M; Y0 = min(y0 - 128 * u, -top * k) - 30; W = (right - left) * k + 2 * M; H = -low * k + M - Y0
word = ''.join(letters)
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{X0:.0f} {Y0:.0f} {W:.0f} {H:.0f}" role="img" aria-label="{WORD}"><defs>
<linearGradient id="a" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{y0:.0f}" y2="0"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#d9f3fb"/></linearGradient>
<linearGradient id="c" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#4fd6d8"/><stop offset="1" stop-color="#0f7fa3"/></linearGradient>
<linearGradient id="l" gradientUnits="userSpaceOnUse" x1="{cx - 300 * u:.0f}" x2="{cx - 33 * u:.0f}" y1="0" y2="0"><stop stop-color="#fff3c4" stop-opacity="0"/><stop offset="1" stop-color="#fff3c4" stop-opacity=".85"/></linearGradient>
<linearGradient id="r" gradientUnits="userSpaceOnUse" x1="{cx + 300 * u:.0f}" x2="{cx + 33 * u:.0f}" y1="0" y2="0"><stop stop-color="#fff3c4" stop-opacity="0"/><stop offset="1" stop-color="#fff3c4" stop-opacity=".85"/></linearGradient>
<filter id="s" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="3" flood-color="#06385f" flood-opacity=".55"/><feDropShadow dx="0" dy="8" stdDeviation="15" flood-color="#06385f" flood-opacity=".5"/></filter><filter id="b"><feGaussianBlur stdDeviation="4"/></filter></defs>
<g filter="url(#b)"><path fill="url(#l)" d="{ray(-1)}"/><path fill="url(#r)" d="{ray(1)}"/></g>
<g filter="url(#s)"><path fill="url(#a)" d="{word}"/><path fill="#fff" d="{gallery}"/><path fill="#bfe6f2" d="{rail}"/><path fill="#fff0a8" d="{room}"/><path fill="#2b6f92" d="{bars}"/><path fill="url(#c)" d="{cap}"/><circle cx="{cx:.1f}" cy="{y0 - 119 * u:.1f}" r="{8.5 * u:.1f}" fill="#fff"/></g></svg>'''
(ROOT / 'assets/art' / FILE).write_text(svg); print(len(svg), f'{W:.0f}x{H:.0f}', 'stem', [round(v) for v in stem])
