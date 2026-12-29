"""CLOSE GRIP (switch `closeGrip`): where a handle lies in a hero's own hand, and how far every finger bends until its skin touches it.

python3 tools/heroes/close_grip.py heroNolan hero_nolan [handle radius in mm] [place]      needs numpy, scipy
Prints the row for js/data/closeGrip.js. Everything is measured on the skin of the hand, not on the bones: a finger goes on until it touches, never through.
The axes of the joints are worked out as in fistOf() (js/weapons.js). Keep the two alike."""
import json, struct, sys
from pathlib import Path
import numpy as np
from scipy.optimize import minimize
from scipy.spatial.transform import Rotation as Q
ROOT = Path(__file__).resolve().parents[2]; RAD = np.pi / 180; U = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True)
PLACE, LEAN = sys.argv[4:5], (20,)          # how far out along the hand the handle lies (share of wrist to knuckles), and how slanted. More slant than 20 turns the blade away from where the swings point it
ACROSS = 1.5          # THUMB_ACROSS in js/weapons.js
TYPE = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
FINGERS = ['Index', 'Middle', 'Ring', 'Pinky']


class Hand:
    def __init__(s, file, side='Right'):
        b = Path(file).read_bytes(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); d = b[28 + n:]
        def acc(i):
            a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); k = N[a['type']]; t = np.dtype(TYPE[a['componentType']]); st = v.get('byteStride') or k * t.itemsize
            return np.stack([np.frombuffer(d, t, k, o + i * st) for i in range(a['count'])]) if st != k * t.itemsize else np.frombuffer(d, t, a['count'] * k, o).reshape(-1, k)
        name = [x.get('name', '').replace('mixamorig:', '').replace('mixamorig', '') for x in g['nodes']]; up = {c: i for i, x in enumerate(g['nodes']) for c in x.get('children', [])}
        def local(i):
            x = g['nodes'][i]; m = np.eye(4)
            if 'matrix' in x: return np.array(x['matrix']).reshape(4, 4).T
            m[:3, :3] = Q.from_quat(x.get('rotation', [0, 0, 0, 1])).as_matrix() * np.array(x.get('scale', [1, 1, 1])); m[:3, 3] = x.get('translation', [0, 0, 0]); return m
        world = lambda i: (world(up[i]) if i in up else np.eye(4)) @ local(i)
        at = {m: i for i, m in enumerate(name)}; H = side + 'Hand'; W = world(at[H]); s.scale = np.linalg.norm(W[:3, 0]); inv = np.linalg.inv(W); s.names = [H] + [H + f + str(j) for f in FINGERS + ['Thumb'] for j in (1, 2, 3)]
        s.L = {m: local(at[m]) for m in s.names[1:]}; s.rest = {m: inv @ world(at[m]) for m in s.names}; s.parent = {m: name[up[at[m]]] for m in s.names[1:]}
        sk = g['skins'][0]; ibm = acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); js = [name[j] for j in sk['joints']]
        p = g['meshes'][0]['primitives'][0]['attributes']; P, J, w = acc(p['POSITION']).astype(float), acc(p['JOINTS_0']).astype(int), acc(p['WEIGHTS_0']).astype(float); mine = np.isin(np.array(js)[J], s.names) * w; keep = mine.sum(1) > .9
        s.P = np.c_[P[keep], np.ones(keep.sum())]; J, w = J[keep], mine[keep] / mine[keep].sum(1, keepdims=True); s.W = np.stack([(w * (np.array(js)[J] == m)).sum(1) for m in s.names], 1); s.ibm = [ibm[js.index(m)] for m in s.names]; s.most = s.W.argmax(1)
        # the joints, as fistOf() bends them
        pos = {m: s.rest[m][:3, 3] for m in s.names}; along = U(pos[H + 'Middle1']); across = U(pos[H + 'Index1'] - pos[H + 'Pinky1']); palm = U(np.cross(along, across)) * (-1 if side == 'Right' else 1); s.along, s.across, s.palm = along, across, palm; s.ax = {}; s.H = H
        for f in FINGERS + ['Thumb']:
            for j in (1, 2, 3):
                m = H + f + str(j); nx = H + f + str(j + 1); dr = U(pos[nx] - pos[m]) if nx in pos else along; bend = palm if f != 'Thumb' else U(palm - across * ACROSS); R = s.rest[m][:3, :3] / np.linalg.norm(s.rest[m][:3, 0]); s.ax[m] = (R.T @ U(np.cross(dr, bend)), R.T @ palm)
    def pose(s, curl, spread, only=None):
        """skin of the hand, in the hand's own space, meters"""
        M = {s.H: np.eye(4)}
        for f in FINGERS + ['Thumb']:
            for j in (1, 2, 3):
                m = s.H + f + str(j); a, b = s.ax[m]; r = Q.from_rotvec(a * curl[f][j - 1] * RAD)
                if f == 'Thumb' and j == 1: r = r * Q.from_rotvec(b * spread * RAD)
                x = s.L[m].copy(); x[:3, :3] = x[:3, :3] @ r.as_matrix(); M[m] = M[s.parent[m]] @ x
        s.M = M; v = s.P if only is None else s.P[only]; w = s.W if only is None else s.W[only]; return sum(w[:, [i]] * (v @ (M[m] @ s.ibm[i] @ np.eye(4)).T)[:, :3] for i, m in enumerate(s.names)) * s.scale
    def of(s, f, j=None): i = [s.names.index(s.H + f + str(k)) for k in ((1, 2, 3) if j is None else (j,))]; return np.isin(s.most, i)


def handle(h, x):          # x = height out of the palm, place along the hand (meters), lean toward the fingertips, tilt out of the palm (degrees)
    c = h.palm * x[0] + h.along * x[1]; y = Q.from_rotvec(U(np.cross(h.across, h.along)) * x[2] * RAD).apply(h.across); return c, U(Q.from_rotvec(h.along * x[3] * RAD).apply(y))
def gap(v, c, y, r): u = v - c; return np.linalg.norm(u - (u @ y)[:, None] * y, axis=1) - r
SOFT = .0015          # skin gives this much


def finger(h, f, c, y, r, start=(45, 55, 35)):
    all_ = h.of(f); parts = [h.of(f, j)[all_] for j in (1, 2, 3)]; keep = np.where(all_)[0]
    def cost(a):
        v = h.pose({**{k: (0, 0, 0) for k in FINGERS + ['Thumb']}, f: a}, 0, keep); g = gap(v, c, y, r); near = [np.partition(g[q], 6)[6] for q in parts]
        return (np.minimum(g + SOFT, 0) ** 2).sum() * 4e5 + sum(w * (n * 1000) ** 2 for w, n in zip((.5, 1, 1), near)) + .004 * ((a[2] - .6 * a[1]) ** 2) + .02 * (np.maximum(np.array(a) - (88, 105, 78), 0) ** 2).sum() + .02 * (np.minimum(np.array(a) - (0, 5, 5), 0) ** 2).sum()
    b = min((minimize(cost, s0, method='Nelder-Mead', options=dict(xatol=.2, fatol=1e-3, maxiter=260)) for s0 in (start, (65, 70, 40), (12, 86, 48))), key=lambda o: o.fun); return b.x, b.fun


def thumb(h, C, c, y, r):
    T = h.of('Thumb'); keep = np.where(T)[0]; pad = [h.of('Thumb', j)[T] for j in (2, 3)]; F = h.pose({**C, 'Thumb': (0, 0, 0)}, 0); other = F[h.of('Index') | h.of('Middle')]
    def cost(a):
        v = h.pose({**C, 'Thumb': a[:3]}, a[3], keep); g = gap(v, c, y, r); d = np.linalg.norm(v[:, None, ::1][::3] - other[None, ::3], axis=2).min(1); tip = v[pad[1]]; near = min(np.partition(g[pad[1]], 6)[6], d[pad[1][::3]].min() if pad[1][::3].any() else 9)
        # closed over the front: its last part lies on the handle or on the first two fingers, past the handle, never inside them
        inside = np.array([((other - q) @ h.palm).max() for q in tip[::4]]); return (np.minimum(g + SOFT, 0) ** 2).sum() * 4e5 + 1.2 * (near * 1000) ** 2 + (np.maximum(.0045 - d, 0) ** 2).sum() * 3e5 + 90 * abs((tip.mean(0) - c) @ y - .020) * 10 + 260 * max(0, -((tip.mean(0) - c) @ U(h.palm - h.along * .15)) + r * .9) * 10 + .003 * (np.array(a) ** 2 * (1, .6, .6, .8)).sum() / 10 + .03 * (np.minimum(a[1:3], 0) ** 2).sum() + .02 * (np.maximum(np.array(a) - (60, 60, 70, 70), 0) ** 2).sum()
    return min((minimize(cost, s0, method='Nelder-Mead', options=dict(xatol=.3, fatol=1e-3, maxiter=500)) for s0 in ((10, 30, 30, 30), (-10, 20, 40, 45), (25, 10, 10, 10), (0, 40, 40, 55))), key=lambda o: o.fun)


def solve(h, r):
    flat = h.pose({k: (0, 0, 0) for k in FINGERS + ['Thumb']}, 0); skin = flat[h.most == 0]; size = np.linalg.norm(h.rest[h.H + 'Middle1'][:3, 3]) * h.scale; best = None; print(f'hand to knuckles {size * 100:.1f} cm, handle {r * 2000:.0f} mm thick', file=sys.stderr)
    for k in ([float(a) for a in PLACE] if PLACE else (.76, .84, .92)):
        for lean in LEAN:
            # as deep in the palm as its skin lets it
            lo, hi = 0, .09
            for _ in range(18):
                m = (lo + hi) / 2; c, y = handle(h, (m, size * k, lean, 0)); lo, hi = (lo, m) if gap(skin, c, y, r).min() > -SOFT else (m, hi)
            c, y = handle(h, (hi, size * k, lean, 0)); C = {}; e = 0
            for f in FINGERS: C[f], q = finger(h, f, c, y, r); e += q
            print(f'  at {k:.2f} lean {lean}: height {hi * 1000:.0f} mm, cost {e:.1f}', {f: [round(a) for a in C[f]] for f in C}, file=sys.stderr)
            if best is None or e < best[0]: best = (e, c, y, C, lean, k)
    e, c, y, C, lean, k = best; t = thumb(h, C, c, y, r); C['Thumb'] = t.x[:3]; v = h.pose(C, t.x[3]); g = gap(v, c, y, r) * 1000
    for f in FINGERS + ['Thumb']: print(f'  {f}: nearest skin of its three parts to the handle', [round(float(np.partition(g[h.of(f, j)], 6)[6]), 1) for j in (1, 2, 3)], 'mm, deepest', round(float(g[h.of(f)].min()), 1), file=sys.stderr)
    return dict(at=[round(float(a), 4) for a in c], lean=lean, r=round(r, 4), fist={**{f: [round(float(a), 1) for a in C[f]] for f in ['Thumb'] + FINGERS}, 'thumbSpread': round(float(t.x[3]), 1)}), v


if __name__ == '__main__':
    key, file = sys.argv[1:3]; r = float(sys.argv[3]) / 1000 if len(sys.argv) > 3 else .0145; row = {}
    for side in ('Right', 'Left'): row[side] = solve(Hand(ROOT / f'assets/models/{file}.glb', side), r)[0]
    print(key + ':', json.dumps(row))
