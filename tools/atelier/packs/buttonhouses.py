# BUTTON HOUSES (Button Island): mends the nine pieces of the house kit and gets them ready for one shared paint. docs/BUTTONHOUSES.md
#   python3 buttonhouses.py <folder from the branch `originals`, buttonisland/houses> <raw folder>      then buttonhouses.mjs packs it
# Mended: the sweater's ribs (sculpted as a sharp zigzag) become round, stitches that stood off the cloth lie down on it. Every corner gets its shade (what is close to it takes its light).
# Meters, front = +z, a piece stands on y = 0. Needs numpy and bpy (only for its fast "what is near this point").
import json, os, struct, sys
import numpy as np
import bpy  # noqa: F401  (brings mathutils)
from mathutils import Vector
from mathutils.bvhtree import BVHTree
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
CT = {5121: 'u1', 5123: 'u2', 5125: 'u4', 5126: 'f4'}; SIZE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
LAYERS = ['Knit', 'Cloth', 'Cord', 'Wood', 'Button', 'Glass']
PIECES = {'pocket': 'Body_Pocket', 'spool': 'Body_Spool', 'sweater': 'Body_Sweater', 'hat': 'Roof_Hat', 'flap': 'Roof_Flap', 'cushion': 'Roof_Pincushion', 'open': 'Front_Open', 'shut': 'Front_Shut', 'window': 'Front_Window'}
RIB_DEEP, RIB_ROUND = .62, .30          # how deep a rib still is, how far its side bulges out (parts of what it was)
pictures, dyes = {}, []

def load(f):
    b = open(os.path.join(SRC, f + '.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; out = []
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = SIZE[a['type']]; assert not v.get('byteStride'); return np.frombuffer(B, CT[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
    for im in j['images']: v = j['bufferViews'][im['bufferView']]; pictures.setdefault(im['name'], B[v.get('byteOffset', 0):][:v['byteLength']])
    for nd in j['nodes']:
        for p in j['meshes'][nd['mesh']]['primitives'] if 'mesh' in nd else []:
            A = p['attributes']; d = j['materials'][p['material']]['extras']['dye']
            if d not in dyes: dyes.append(d)
            out.append(dict(node=nd['name'], dye=d, V=acc(A['POSITION']).astype(float), N=acc(A['NORMAL']).astype(float), U=acc(A['TEXCOORD_0']).astype(float), I=acc(p['indices']).ravel().astype(int)))
    return out
def weld(V): u, inv = np.unique(np.round(V * 1e4).astype(int), axis=0, return_inverse=True); return inv.ravel(), len(u)
def islands(V, I):
    inv, n = weld(V); up = list(range(n))
    def top(x):
        while up[x] != x: up[x] = up[up[x]]; x = up[x]
        return x
    for a, b, c in inv[I.reshape(-1, 3)]: up[top(b)] = top(a); up[top(c)] = top(a)
    return np.array([top(k) for k in inv])
def tree(parts): V, I, o = [], [], 0; [(V.append(p['V']), I.append(p['I'] + sum(len(x['V']) for x in parts[:k]))) for k, p in enumerate(parts)]; return BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(I).reshape(-1, 3).tolist())

def roundRibs(parts, center, inBand):
    """parts share their corners by place. A rib goes in, out, in, out around `center`: valleys come up a little, and every side gets a corner in its middle that is pushed out, so it is round like knitted ribs."""
    V = np.concatenate([p['V'] for p in parts]); inv, n = weld(V); W = np.zeros((n, 3)); W[inv] = V; cut = np.cumsum([0] + [len(p['V']) for p in parts]); R = lambda P: np.hypot(P[..., 0] - center[0], P[..., 2] - center[1]); band = inBand(W); near = [set() for _ in range(n)]
    for p, o in zip(parts, cut):
        for t in inv[p['I'] + o].reshape(-1, 3):
            for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                if band[a] and band[b] and abs(W[a, 1] - W[b, 1]) < .012: near[a].add(b); near[b].add(a)
    r = R(W); low = np.zeros(n); mid = np.zeros((n, 3))
    for v in range(n):
        if len(near[v]) == 2: a, b = near[v]; mid[v] = (W[a] + W[b]) / 2; low[v] = (r[a] + r[b]) / 2 - r[v]
    valley = low > .045; peak = np.array([len(near[v]) == 2 and not valley[v] and any(valley[k] for k in near[v]) for v in range(n)]); out = np.zeros((n, 3)); to = W.copy()
    for v in np.where(valley)[0]: d = mid[v] - W[v]; out[v] = d; to[v] = W[v] + d * (1 - RIB_DEEP)
    made = {}
    def middle(a, b):
        if a == b or not ((valley[a] and peak[b]) or (valley[b] and peak[a])): return None
        k = (min(a, b), max(a, b)); v = a if valley[a] else b
        if k not in made: made[k] = (to[a] + to[b]) / 2 + out[v] * RIB_DEEP * RIB_ROUND
        return made[k]
    for p, o in zip(parts, cut):
        g = inv[o:o + len(p['V'])]; V2, U2, T = list(to[g]), list(p['U']), []; new = {}
        def half(i, j):
            m = middle(g[i], g[j])
            if m is None: return None
            k = (min(i, j), max(i, j))
            if k not in new: new[k] = len(V2); V2.append(m); U2.append((p['U'][i] + p['U'][j]) / 2)
            return new[k]
        for t in p['I'].reshape(-1, 3):
            h = [half(t[k], t[(k + 1) % 3]) for k in range(3)]; c = sum(x is not None for x in h)
            if c == 0: T.append(list(t))
            elif c == 1: k = next(i for i in range(3) if h[i] is not None); a, b, d = t[k], t[(k + 1) % 3], t[(k + 2) % 3]; T += [[a, h[k], d], [h[k], b, d]]
            elif c == 2: k = next(i for i in range(3) if h[i] is None); a, b, d = t[k], t[(k + 1) % 3], t[(k + 2) % 3]; x, y = h[(k + 1) % 3], h[(k + 2) % 3]; T += [[d, y, x], [a, b, y], [b, x, y]]
            else: a, b, d = t; T += [[a, h[0], h[2]], [h[0], b, h[1]], [h[2], h[1], d], h]
        p['V'], p['U'], p['I'] = np.array(V2), np.array(U2), np.array(T).ravel()
    print('   ribs', int(valley.sum()), 'valleys', len(made), 'new corners')
def normals(parts, sharp=52):          # smooth, also from one color to the next, but not around a hard edge
    V = np.concatenate([p['V'][p['I']] for p in parts]); inv, n = weld(V); T = V.reshape(-1, 3, 3); F = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); A = np.linalg.norm(F, axis=1); D = F / np.maximum(A, 1e-12)[:, None]; at = [[] for _ in range(n)]; c = np.cos(np.radians(sharp))
    for k, v in enumerate(inv): at[v].append(k // 3)
    N = np.array([sum(F[f] for f in at[v] if D[f] @ D[k // 3] > c or f == k // 3) for k, v in enumerate(inv)]); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]; o = 0
    for p in parts:
        m = len(p['I']); rows = np.c_[p['V'][p['I']], N[o:o + m], p['U'][p['I']]]; o += m; u, inv2 = np.unique(np.round(rows, 5), axis=0, return_inverse=True); p['V'], p['N'], p['U'], p['I'] = u[:, :3], u[:, 3:6], u[:, 6:], inv2.ravel()
def layDown(p, cloth, deep, most=.75):          # every stitch by itself: what its middle line stands off the cloth becomes `deep(that)`, its thickness stays
    big = []          # a stitch lies on cloth, not on other stitches
    for q in cloth: w = islands(q['V'], q['I']); ok = np.array([np.ptp(q['V'][w == k], axis=0).max() > most if (w == k).any() else False for k in range(w.max() + 1)]); T = q['I'].reshape(-1, 3); big.append(dict(V=q['V'], I=T[ok[w[T[:, 0]]]].ravel()))
    t = tree([b for b in big if len(b['I'])]); isl = islands(p['V'], p['I']); count = 0; was, now = 0, 0
    for k in np.unique(isl):
        m = np.where(isl == k)[0]; P = p['V'][m]
        if np.ptp(P, axis=0).max() > most: continue
        hit = [t.find_nearest(Vector(q)) for q in P]; near = np.array([h[0] for h in hit]); nn = np.array([h[1] for h in hit]); mean = p['N'][m]; off = P - near; side = np.sign(np.einsum('ij,ij->i', off, nn)); dist = np.linalg.norm(off, axis=1) * np.where(side == 0, 1, side)
        if np.median(dist) < 0: nn = -nn; dist = -dist
        s = (P - P.mean(0)) @ np.linalg.svd(P - P.mean(0))[2][0]; w = np.exp(-((s[:, None] - s[None]) / .03) ** 2); line = (w @ dist) / w.sum(1); aim = np.array([deep(x) for x in line]); p['V'][m] = P - nn * (line - aim)[:, None]; count += 1; was = max(was, line.max()); now = max(now, aim.max())
    print('   stitches laid down', p['dye'], count, 'highest middle %.3f -> %.3f' % (was, now))

def shade(parts, kind, rays=72, far=1.6):
    V = np.concatenate([p['V'] for p in parts]).tolist(); I = []; o = 0
    for p in parts: I += (p['I'].reshape(-1, 3) + o).tolist(); o += len(p['V'])
    def disc(y, r): a = len(V); V.extend([[r * np.cos(k * np.pi / 8), y, r * np.sin(k * np.pi / 8)] for k in range(16)]); I.extend([[a, a + k, a + k + 1] for k in range(1, 15)])
    if kind == 'body': disc(-.01, 4.4); disc(3.02, 2.75)
    if kind == 'roof': disc(-.02, 2.9)
    t = BVHTree.FromPolygons(V, I); k = np.arange(rays); z = np.sqrt(1 - (k + .5) / rays); a = k * 2.399963; q = np.sqrt(1 - z * z); D = np.stack([q * np.cos(a), q * np.sin(a), z], 1)
    for p in parts:
        ao = np.zeros(len(p['V']))
        for i, (v, n) in enumerate(zip(p['V'], p['N'])):
            h = np.array([0, 1., 0]) if abs(n[1]) < .9 else np.array([1., 0, 0]); x = np.cross(h, n); x /= np.linalg.norm(x); y = np.cross(n, x); M = D @ np.stack([x, y, n]); o = Vector(v + n * .012); s = 0
            for d in M:
                hit = t.ray_cast(o, Vector(d), far); s += 1 if hit[0] is None else min(1, (hit[3] / far)) ** .8
            ao[i] = s / rays
        p['ao'] = np.clip(.30 + .78 * ao, 0, 1)

cols, idx, wear, at, base, boxes = [[] for _ in range(4)], [], {}, 0, 0, {}
for name, f in PIECES.items():
    parts = load(f); kind = f.split('_')[0].lower(); print(name, sum(len(p['I']) for p in parts) // 3, 'triangles'); cord = lambda d: next(p for p in parts if p['dye'] == d); cloth = [p for p in parts if p['dye'].startswith('Cloth')]
    if name == 'sweater':
        body, sleeve = [p for p in parts if p['node'] != 'Sleeve'], [p for p in parts if p['node'] == 'Sleeve']
        roundRibs(body, (0, 0), lambda W: ((W[:, 1] < .47) | (W[:, 1] > 2.46)) & (np.hypot(W[:, 0], W[:, 2]) < 2.95)); roundRibs(sleeve, (3.068, -3.067), lambda W: W[:, 1] > 2.9)
        yoke = next(p for p in body if p['dye'] == 'Knit_Yoke'); layDown(yoke, [p for p in body if p['dye'] == 'Knit_Sweater'], lambda x: .035 + .25 * max(0, min(.1, x - .035))); normals(body); normals(sleeve)
    flat = lambda x: x if x < .035 else .035 + .25 * (x - .035)
    if name == 'pocket':
        for d in ('Cloth_Welt', 'Cord_Pocket', 'Cord_Embroidery'): layDown(cord(d), cloth, flat, .62); normals([cord(d)])
    if name == 'flap': layDown(cord('Cord_Flap'), cloth, flat); normals([cord('Cord_Flap')])
    shade(parts, kind); start = at; V = np.concatenate([p['V'] for p in parts]); boxes[name] = [V.min(0).round(3).tolist(), V.max(0).round(3).tolist()]
    for p in parts:
        n = len(p['V']); T = p['I'].reshape(-1, 3); q = p['V'][T]
        seat = np.all(np.abs(q[..., 1]) < .003, axis=1) | (np.all(np.abs(q[..., 1] - 3) < .003, axis=1) & (kind == 'body')); T = T[~(seat & np.all(np.hypot(q[..., 0], q[..., 2]) < 2.52, axis=1) & (kind != 'front'))]          # lids nobody ever sees
        for c, x in zip(cols, (p['V'].astype('f4'), p['N'].astype('f4'), p['U'].astype('f4'), np.stack([np.round(p['ao'] * 255), np.full(n, LAYERS.index(p['dye'].split('_')[0])), np.full(n, dyes.index(p['dye'])), np.zeros(n)], 1).astype('u1'))): c.append(x)
        idx.append(T.ravel() + base); base += n; at += T.size
    wear[name] = [start, at - start]; print('   ->', (at - start) // 3)
U = np.concatenate(cols[2]); lo, hi = U.min(0), U.max(0); print('uv', lo, hi); UV = dict(add=(-lo).tolist(), over=(hi - lo).tolist()); cols[2] = [np.round((U - lo) / (hi - lo) * 65535).astype('u2')]
with open(os.path.join(OUT, 'buttonhouses.bin'), 'wb') as f: [f.write(np.concatenate(c).tobytes()) for c in cols]; f.write(np.concatenate(idx).astype('u4').tobytes())
json.dump(dict(corners=base, index=at, wear=wear, kit=dict(uv=UV, dyes=dyes, layers=LAYERS, boxes=boxes)), open(os.path.join(OUT, 'buttonhouses.json'), 'w'))
for n in LAYERS:
    for a, b in (('_gray', ''), ('_normal', '_N')): open(os.path.join(OUT, n + b + '.png'), 'wb').write(pictures[n + a])
print(base, 'corners', at // 3, 'triangles', dyes)
