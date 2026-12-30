"""Pictures of poses without the game:  python3 view.py out.jpg <clip:second[:yaw]> ..."""
import os, sys, pickle, numpy as np
from ras import view; from PIL import Image, ImageDraw
from rig import *; import rig, parts, paint
C = '/tmp/orren_mesh.pkl'
if not os.path.exists(C):
    m = load(os.environ['RAW']); k = skin(m); q = parts.cage(k['names']); n = 1024; A = np.zeros((n, 2 * n, 3)); A[:, :n] = np.asarray(paint.paint(m).resize((n, n))) / 255.; A[:, n:] = np.asarray(parts.atlas().resize((n, n))) / 255.; h = V(.5, 1); o = V(.5, 0)
    pickle.dump(dict(v=np.vstack([(m['v'] - V(0, F0, 0)) * S, q['v']]), n=np.vstack([m['n'], q['n']]), uv=np.vstack([(m['uv'] % 1) * h, q['uv'] * h + o]), t=np.vstack([m['t'], q['t'] + len(m['v'])]), W=np.vstack([k['W'], q['W']]), names=k['names'], A=np.clip(A * 1.9, 0, 1), sw=parts.swords(), robe=rig.ROBE_AT), open(C, 'wb'))
B = pickle.load(open(C, 'rb')); rig.ROBE_AT = B['robe']
from clips import *; import moves
def posed(fr):
    R, X = dict(fr[0]), dict(fr[1])
    for n in B['names']:
        if n not in R: p = PAR[n]; R[n] = R[p]; X[n] = X[p] + R[p] @ (P[n] - P[p])
    v, nn = np.zeros_like(B['v']), np.zeros_like(B['n'])
    for i, n in enumerate(B['names']):
        w = B['W'][:, i]; k = w > 0
        if k.any(): v[k] += w[k, None] * ((B['v'][k] - P[n]) @ R[n].T + X[n]); nn[k] += w[k, None] * (B['n'][k] @ R[n].T)
    v, nn, uv, t = [v], [nn], [B['uv']], [B['t']]; c = len(v[0])
    for s, k in (('R', 'long'), ('L', 'broad')):
        w = B['sw'][k]; d, f = HAND[s]['d'], HAND[s]['f']; F = np.stack([f, d, np.cross(f, d)], 1); M = R['weapon' + s] @ F
        for p in (w['body'], w['glow']): v.append((p['v'] - V(0, w['grip'], 0)) * w['length'] @ M.T + X['weapon' + s]); nn.append(p['n'] @ M.T); uv.append(p['uv'] * V(.5, 1) + V(.5, 0)); t.append(p['t'] + c); c += len(p['v'])
    return map(np.vstack, (v, nn, uv, t))
if __name__ == '__main__':
    r = []; cache = {}
    for a in sys.argv[2:]:
        n, t, *y = a.split(':'); y = float(y[0]) if y else .5; c = cache.get(n) or cache.setdefault(n, moves.ALL[n]()); f = c['fr'][min(int(round(float(t) * 30)), c['n'] - 1)]; v, nn, u, T = posed(f); im = Image.fromarray(view(v, nn, u, T, B['A'], y, .10, 44, 440, 440, (0, 3.6, .3))); d = ImageDraw.Draw(im); g = 220 + 3.6 * 44; d.line([(0, g), (440, g)], fill=(90, 160, 90)); d.text((5, 4), f"{n} {t}  low {c['low']:.2f} off {c['reach']:.2f}", fill=(255, 255, 255)); r.append(np.asarray(im))
    while len(r) % 6: r.append(np.zeros_like(r[0]))
    Image.fromarray(np.vstack([np.hstack(r[i:i + 6]) for i in range(0, len(r), 6)])).save(sys.argv[1], quality=86)
