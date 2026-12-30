"""A quick picture of the body as it stands: python3 look.py out.jpg"""
import os, sys, numpy as np
from ras import view
from rig import *; import parts, paint
m = load(os.environ['RAW']); k = skin(m); q = parts.cage(k['names']); print('cage', len(q['t']), 'triangles'); im = paint.paint(m); n = 2048; A = np.zeros((n, 2 * n, 3)); A[:, :n] = np.asarray(im) / 255.; A[:, n:] = np.asarray(parts.atlas().resize((n, n))) / 255.
sw = parts.swords(); v = [(m['v'] - V(0, F0, 0)) * S, q['v']]; nn = [m['n'], q['n']]; uv = [(m['uv'] % 1) * V(.5, 1), q['uv'] * V(.5, 1) + V(.5, 0)]; t = [m['t'], q['t'] + len(m['v'])]; c = len(m['v']) + len(q['v'])
for x, s in ((-2.6, sw['long']), (2.6, sw['broad'])):
    print(s['length'], s['grip'], len(s['body']['t']))
    for p in (s['body'], s['glow']): v.append(p['v'] * s['length'] + V(x, 2.6, 0)); nn.append(p['n']); uv.append(p['uv'] * V(.5, 1) + V(.5, 0)); t.append(p['t'] + c); c += len(p['v'])
v, nn, uv, t = map(np.vstack, (v, nn, uv, t)); A = np.clip(A * 1.9, 0, 1)
r = [view(v, nn, uv, t, A, 0, 0, 120, 900, 900, (0, 3.35, 0)), view(v, nn, uv, t, A, .7, .1, 330, 700, 900, (0, 4.9, 0)), view(v, nn, uv, t, A, 3.3, 0, 330, 700, 900, (0, 4.9, 0))]; Image.fromarray(np.hstack(r)).save(sys.argv[1], quality=88)
