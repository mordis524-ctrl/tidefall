"""CLAY: a small sculpting kit for soft creatures. Shapes are blended into each other (signed distances), the skin is cut out of them,
and every corner is painted where it lies: base color, light from above, saturated shade in the folds. Writes a .glb of named parts that
the game can turn, squash and blink one by one. No textures. x right, y up, z forward, meters.
  part = Part('head', pivot, parent); part.add(ell(...), 'moss', k=.05); part.cut(plane(...)); part.dab(where, color, amount); save('x.glb', parts)
Needs numpy, scikit-image and fast-simplification."""
import json, struct, numpy as np
from skimage.measure import marching_cubes
from fast_simplification import simplify

def rgb(h): h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)])
def lin(c): c = np.clip(c, 0, 1); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def rot(x=0, y=0, z=0):
    x, y, z = np.radians([x, y, z]); cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
_r = np.random.default_rng(7); _T = _r.random((64, 64, 64)).astype('f4')
def noise(P, f=1., o=0):
    q = P * f + 100 + o * 17.3; i = np.floor(q).astype(int); t = q - i; t = t * t * (3 - 2 * t); out = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                out = out + _T[(i[..., 0] + a) % 64, (i[..., 1] + b) % 64, (i[..., 2] + c) % 64] * (t[..., 0] if a else 1 - t[..., 0]) * (t[..., 1] if b else 1 - t[..., 1]) * (t[..., 2] if c else 1 - t[..., 2])
    return out
def fbm(P, f=1., o=0): return .55 * noise(P, f, o) + .29 * noise(P, f * 2.1, o + 3) + .16 * noise(P, f * 4.3, o + 5)

# ---- shapes: each gives a function P -> distance ----
def ell(c, r, R=None):
    c, r = np.array(c, float), np.array(r if np.ndim(r) else [r] * 3, float)
    def f(P):
        p = P - c
        if R is not None: p = p @ R
        a = np.sqrt((p / r) ** 2 @ np.ones(3)) + 1e-9; b = np.sqrt((p / r ** 2) ** 2 @ np.ones(3)) + 1e-9; return a * (a - 1) / b
    f.box = (c - np.max(r), c + np.max(r)); return f
def cap(a, b, ra, rb=None):
    a, b = np.array(a, float), np.array(b, float); rb = ra if rb is None else rb
    def f(P): d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
    m = max(ra, rb); f.box = (np.minimum(a, b) - m, np.maximum(a, b) + m); return f
def curve(pts, n=24):
    p = np.array(pts, float); t = np.linspace(0, len(p) - 1, n); i = np.minimum(t.astype(int), len(p) - 2); u = (t - i)[:, None]
    g = lambda k: p[np.clip(k, 0, len(p) - 1)]; a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
    return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)
def tube(pts, n=20):
    q = curve(pts, n); S = [cap(q[i, :3], q[i + 1, :3], q[i, 3], q[i + 1, 3]) for i in range(n - 1)]
    def f(P): return np.min([s(P) for s in S], axis=0)
    f.box = (np.min([s.box[0] for s in S], axis=0), np.max([s.box[1] for s in S], axis=0)); return f
def plane(n, d): n = np.array(n, float); n /= np.linalg.norm(n); return lambda P: P @ n - d
def both(a, b): f = lambda P: np.maximum(a(P), b(P)); f.box = getattr(a, 'box', None) or b.box; return f
def bump(a, g): f = lambda P: a(P) - g(P); f.box = a.box; return f

class Part:
    def __init__(s, name, pivot=(0, 0, 0), parent=None, mat='skin', step=.016):
        s.name, s.pivot, s.parent, s.mat, s.step, s.adds, s.cuts, s.dabs, s.mesh, s.keep, s.relief = name, np.array(pivot, float), parent, mat, step, [], [], [], None, .22, None
    def add(s, f, color, k=.04): s.adds.append((f, color, k)); return s
    def cut(s, f, k=.01, color=None): s.cuts.append((f, k, color)); return s        # away where f < 0
    def dab(s, where, color, amount=1.): s.dabs.append((where, color, amount)); return s
    def dist(s, P, colors=False):
        d = None; C = None
        for f, c, k in s.adds:
            e = f(P); q = rgb(c) if isinstance(c, str) else None
            if colors: ec = np.broadcast_to(q, P.shape).copy() if q is not None else c(P)
            if d is None: d = e; C = ec if colors else None; continue
            h = np.clip(.5 + .5 * (d - e) / k, 0, 1); d = d + (e - d) * h - k * h * (1 - h)
            if colors: h2 = smooth(.3, .7, h)[..., None]; C = C + (ec - C) * h2
        if s.relief: d = d - s.relief(P)
        for f, k, c in s.cuts:
            e = -f(P)
            if colors and c: C = np.where((e > d - .004)[..., None], rgb(c), C)
            h = np.clip(.5 - .5 * (d - e) / k, 0, 1); d = d + (e - d) * h + k * h * (1 - h)
        return (d, C) if colors else d
    def build(s, world):
        if s.mesh: return s.mesh
        lo = np.min([f.box[0] for f, _, _ in s.adds], axis=0) - .06; hi = np.max([f.box[1] for f, _, _ in s.adds], axis=0) + .06; n = np.ceil((hi - lo) / s.step).astype(int) + 1
        ax = [lo[i] + np.arange(n[i]) * s.step for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); D = s.dist(G.reshape(-1, 3)).reshape(n)
        V, F, _, _ = marching_cubes(D, 0, spacing=(s.step,) * 3); V = V + lo; F = F[:, ::-1]
        if s.keep < 1: V, F = simplify(V.astype('f4'), F.astype('i4'), 1 - s.keep); V = V.astype(float)     # fewer corners where the skin is flat, then back onto the skin
        e = .004; N = np.stack([s.dist(V + np.eye(3)[i] * e) - s.dist(V - np.eye(3)[i] * e) for i in range(3)], -1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; V = V - N * np.clip(s.dist(V), -.004, .004)[:, None]
        a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
        if np.sum(np.cross(b - a, c - a) * N[F[:, 0]]) < 0: F = F[:, ::-1]
        _, C = s.dist(V, True)
        for w, col, k in s.dabs: m = np.clip(w(V, N), 0, 1)[:, None] * k; C = C * (1 - m) + (rgb(col) if isinstance(col, str) else col(V, N)) * m
        ao = np.zeros(len(V))
        for h, w in ((.025, 1.3), (.06, 1.), (.13, .7)): ao += w * np.clip(h - np.min([o(V + N * h) for o in world], axis=0), 0, h) / h
        ao = np.clip(1 - .42 * ao, .25, 1)[:, None]; up = smooth(-.9, .9, N[:, 1])[:, None]; st = (fbm(V, 9, 2)[:, None] - .5)
        sh = C ** 1.55 * np.array([.86, .72, 1.0]); C = sh + (C - sh) * ao; C = C * (.80 + .27 * up + .16 * st) + .05 * up * np.array([1., .93, .75])
        s.mesh = (V - s.pivot, N, np.clip(C, 0, 1), F); return s.mesh
def raw(name, V, F, C, pivot=(0, 0, 0), parent=None, mat='skin', N=None):
    """a part from corners and faces made by hand: petals, leaves, lids"""
    p = Part(name, pivot, parent, mat); V, F = np.array(V, float), np.array(F, int)
    if N is None:
        N = np.zeros_like(V); f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
        for i in range(3): np.add.at(N, F[:, i], f)
        N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    p.mesh = (V - p.pivot, N, np.clip(np.broadcast_to(C, V.shape), 0, 1), F); return p
def join(name, list_, pivot=(0, 0, 0), parent=None, mat='skin'):
    V, N, C, F, o = [], [], [], [], 0
    for p in list_: v, n, c, f = p.mesh; V.append(v + p.pivot); N.append(n); C.append(c); F.append(f + o); o += len(v)
    q = Part(name, pivot, parent, mat); q.mesh = (np.concatenate(V) - q.pivot, np.concatenate(N), np.concatenate(C), np.concatenate(F)); return q
def dome(c, r, color, R=None, a0=0, a1=90, nu=28, nv=10, shade=None):
    """a slice of a ball around its own +z: eyelids, irises, pupils, glints"""
    c, r = np.array(c, float), np.array(r if np.ndim(r) else [r] * 3, float); V, F = [], []
    for j in range(nv + 1):
        t = np.radians(a0 + (a1 - a0) * j / nv)
        for i in range(nu): u = 2 * np.pi * i / nu; V.append([np.sin(t) * np.cos(u), np.sin(t) * np.sin(u), np.cos(t)])
    V = np.array(V); D = V.copy()
    for j in range(nv):
        for i in range(nu): a, b = j * nu + i, j * nu + (i + 1) % nu; F += [[a, a + nu, b], [b, a + nu, b + nu]]
    P = V * r; N = V / r; N /= np.linalg.norm(N, axis=1, keepdims=True)
    if R is not None: P, N = P @ R.T, N @ R.T
    C = np.broadcast_to(rgb(color), P.shape) if isinstance(color, str) else color(D); 
    if shade: C = shade(D, C)
    q = raw('d', P + c, F, C, N=N); return q
def save(path, parts, world=None):
    """world: everything that can shade everything (defaults to all sculpted parts)"""
    world = world or [p.dist for p in parts if p.adds]; blob, views, acc, meshes, nodes, mats, tris = b'', [], [], [], [], [], 0
    def put(a, target, kind, typ, norm=False):
        nonlocal blob
        blob += b'\0' * (-len(blob) % 4); views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': a.nbytes, 'target': target}); blob += a.tobytes()
        e = {'bufferView': len(views) - 1, 'componentType': kind, 'count': len(a) if typ != 'SCALAR' else a.size, 'type': typ}
        if norm: e['normalized'] = True
        if typ == 'VEC3' and not norm: e['min'], e['max'] = a.min(0).tolist(), a.max(0).tolist()
        acc.append(e); return len(acc) - 1
    index = {p.name: i for i, p in enumerate(parts)}
    for p in parts:
        n = {'name': p.name}; q = p.pivot - (parts[index[p.parent]].pivot if p.parent else 0)
        if np.any(q): n['translation'] = [float(x) for x in q]
        if p.adds or p.mesh:
            V, N, C, F = p.build(world); tris += len(F)
            if p.mat not in mats: mats.append(p.mat)
            col = (np.concatenate([lin(C), np.ones((len(C), 1))], 1) * 65535).round().astype('<u2'); idx = F.astype('<u4' if len(V) > 65535 else '<u2').ravel()
            meshes.append({'primitives': [{'attributes': {'POSITION': put(V.astype('<f4'), 34962, 5126, 'VEC3'), 'NORMAL': put(N.astype('<f4'), 34962, 5126, 'VEC3'), 'COLOR_0': put(col, 34962, 5123, 'VEC4', True)}, 'indices': put(idx, 34963, 5125 if idx.dtype.itemsize == 4 else 5123, 'SCALAR'), 'material': mats.index(p.mat)}]}); n['mesh'] = len(meshes) - 1
        kids = [i for i, o in enumerate(parts) if o.parent == p.name]
        if kids: n['children'] = kids
        nodes.append(n)
    g = {'asset': {'version': '2.0', 'generator': 'tools/atelier/pets/clay.py'}, 'scene': 0, 'scenes': [{'nodes': [i for i, p in enumerate(parts) if not p.parent]}], 'nodes': nodes, 'meshes': meshes, 'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}], 'materials': [{'name': m, 'doubleSided': m in ('leaf', 'wing'), 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .8}} for m in mats]}
    j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); blob += b'\0' * (-len(blob) % 4)
    open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(blob)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(blob), 0x004E4942) + blob); print(path, tris, 'triangles', len(blob) // 1024, 'KB')
