"""Pictures of poses without the game:  python3 view.py <clip> <seconds,...> [yaws] [out.jpg]"""
import os, sys; sys.path.insert(0, os.environ['RAS']); import numpy as np, pickle
from ras import view; from PIL import Image, ImageDraw; from rig import *; import paint, parts; from clips import *; import moves
C = '/tmp/captain_mesh.pkl'
if not os.path.exists(C):
    m = load(os.environ['RAW']); crown(m); k = skin(m); keep = ~np.isin(m['part'][m['t'][:, 0]], MEDALS); q = parts.build(m, k['W'], k['names']); im = paint.paint(m); at = parts.atlas(); n = 1024; A = np.zeros((n, 3 * n, 3)); A[:, :n] = np.asarray(im.resize((n, n), 3)) / 255.; A[:, n:2 * n] = np.asarray(at) / 255.
    av, an, at_ = parts.anchor(); ai, av, an, auv, at_ = parts.anchor_picture(av, an, at_, 1024); A[:, 2 * n:] = np.asarray(ai) / 255.; h = V(1 / 3, 1)
    pickle.dump(dict(v=np.vstack([(m['v'] - V(0, F0, 0)) * S, q['v']]), n=np.vstack([m['n'], q['n']]), uv=np.vstack([(m['uv'] % 1) * h, q['uv'] * h + V(1 / 3, 0)]), t=np.vstack([m['t'][keep], q['t'] + len(m['v'])]), W=np.vstack([k['W'], q['W']]), names=k['names'], A=A, an=(av, an, auv * h + V(2 / 3, 0), at_)), open(C, 'wb'))
B = pickle.load(open(C, 'rb')); Pn = B['P'] = {n: P[n] for n in B['names']}
def posed(fr):
    R, X = dict(fr[0]), dict(fr[1])
    for n in B['names']:                    # cloth and hair: stiff here, they hang from their bone
        if n not in R: p = PAR[n]; R[n] = R[p] if not n.startswith('cape') else R['chest'] if n.endswith('_0') else np.eye(3) * .75 + R[p] * .25; X[n] = X[p] + R[p] @ (P[n] - P[p])
    v, nn = np.zeros_like(B['v']), np.zeros_like(B['n'])
    for i, n in enumerate(B['names']):
        w = B['W'][:, i]; k = w > 0
        if k.any(): v[k] += w[k, None] * ((B['v'][k] - P[n]) @ R[n].T + X[n]); nn[k] += w[k, None] * (B['n'][k] @ R[n].T)
    av, an, au, at = B['an']; W, x = R['weapon'], X['weapon']; F = W @ np.stack([E0, D0, np.cross(E0, D0)], 1); q = (av + V(0, .16, 0)) * AL @ F.T + x
    return np.vstack([v, q]), np.vstack([nn, an @ F.T]), np.vstack([B['uv'], au]), np.vstack([B['t'], at + len(v)])
if __name__ == '__main__':
    name, ts = sys.argv[1], [float(a) for a in sys.argv[2].split(',')]; yaws = [float(a) for a in (sys.argv[3] if len(sys.argv) > 3 else '.5').split(',')]; c = moves.ALL[name](); out = sys.argv[4] if len(sys.argv) > 4 else f'/tmp/p_{name}.jpg'; print(name, 'lowest point of the anchor', round(c['low'], 2), 'arm falls short by', round(c['reach'], 2)); rows = []
    for y in yaws:
        r = []
        for t in ts:
            f = c['fr'][min(int(round(t * 30)), c['n'] - 1)]; v, n, u, T = posed(f); im = Image.fromarray(view(v, n, u, T, B['A'], y, .12, 88, 420, 440, (0, 2.1, .3))); ImageDraw.Draw(im).text((6, 4), f'{name} {t}', fill=(255, 255, 255)); r.append(np.asarray(im))
        rows.append(np.hstack(r))
    Image.fromarray(np.vstack(rows)).save(out, quality=88)
