# BUTTON CASTLE (Button Island): mends the eight pieces of the castle kit, adds windows, a gate and a hall, and gets all of it ready for one shared paint. docs/BUTTONCASTLE.md
#   python3 -I buttoncastle.py <folder from the branch `originals`, buttonisland> <raw folder>      then buttoncastle.mjs packs it
# Mended: everything turned on a lathe gets twice the corners, set on the arc, so nothing looks eight-sided near by. Ropes and pennants are made new. Every corner gets its shade.
# Meters, front = +z, a piece stands on y = 0. Needs numpy and bpy (only for its fast "what is near this point" and soft boxes).
import json, os, struct, sys
import numpy as np
import bpy, bmesh  # noqa: F401
from mathutils import Vector
from mathutils.bvhtree import BVHTree
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
CT = {5121: 'u1', 5123: 'u2', 5125: 'u4', 5126: 'f4'}; SIZE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
LAYERS = ['Quilt', 'Knit', 'Yarn', 'Pearwood', 'Button', 'Brass', 'Glass', 'Window']; LIT = 8          # 4 to 7 share the smooth picture. LIT: stands in the warm light of the hall
pictures, dyes, PI = {}, [], np.pi
R = lambda a: np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])          # turns the front (+z) toward +x

def load(f, folder='castle', pics=True):
    b = open(os.path.join(SRC, folder, f + '.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; out = []
    def acc(i): a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = SIZE[a['type']]; assert not v.get('byteStride'); return np.frombuffer(B, CT[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
    if pics:
        for im in j['images']: v = j['bufferViews'][im['bufferView']]; pictures.setdefault(im['name'], B[v.get('byteOffset', 0):][:v['byteLength']])
    for nd in j['nodes']:
        for p in j['meshes'][nd['mesh']]['primitives'] if 'mesh' in nd else []:
            A = p['attributes']; m = j['materials'][p['material']]; d = m['name'].replace(' • ', '_') if folder == 'castle' else m['extras']['dye']; out.append(dict(node=nd['name'], dye=d, V=acc(A['POSITION']).astype(float), N=acc(A['NORMAL']).astype(float), U=acc(A['TEXCOORD_0']).astype(float), I=acc(p['indices']).ravel().astype(int)))
    return out
def weld(V): u, inv = np.unique(np.round(V * 1e4).astype(int), axis=0, return_inverse=True); return inv.ravel(), len(u)
def islands(V, I):
    inv, n = weld(V); up = list(range(n))
    def top(x):
        while up[x] != x: up[x] = up[up[x]]; x = up[x]
        return x
    for a, b, c in inv[I.reshape(-1, 3)]: up[top(b)] = top(a); up[top(c)] = top(a)
    return np.array([top(k) for k in inv])
def copy(p, **more): return {**p, 'V': p['V'].copy(), 'N': p['N'].copy(), 'U': p['U'].copy(), 'I': p['I'].copy(), **more}
def moved(parts, scale=1.0, turn=0.0, to=(0, 0, 0), around=(0, 0, 0), dye=None, **more):
    M = R(turn); s = np.array([scale] * 3 if np.isscalar(scale) else scale); return [copy(p, V=((p['V'] - around) * s) @ M.T + to, N=(p['N'] / s) @ M.T, dye=(dye or {}).get(p['dye'], p['dye']), **more) for p in parts]
def bounds(parts): V = np.concatenate([p['V'] for p in parts]); return V.min(0), V.max(0)

def rounder(p, limit, axis=1, whole=False, rounds=2):
    """Every island of p is a thing turned around `axis` through its own middle (whole = one middle for all). Edges that run around it and are wider than `limit` degrees are cut in the middle, on the arc."""
    a, b = [(1, 2), (2, 0), (0, 1)][axis]
    for _ in range(rounds):
        V, U, I = p['V'], p['U'], p['I'].reshape(-1, 3); isl = np.zeros(len(V), int) if whole else islands(V, p['I']); C = np.zeros((len(V), 2))
        for k in np.unique(isl): m = isl == k; C[m] = (V[m][:, [a, b]].min(0) + V[m][:, [a, b]].max(0)) / 2
        P = V[:, [a, b]] - C; r = np.hypot(*P.T); t = np.degrees(np.arctan2(P[:, 1], P[:, 0])); inv, n = weld(V); have = {tuple(x) for x in np.round(V / .004).astype(int)}; made = {}; V2, U2, T, new = list(V), list(U), [], {}
        def half(i, j):
            e = (min(inv[i], inv[j]), max(inv[i], inv[j]))
            if e not in made:
                d = (t[j] - t[i] + 180) % 360 - 180; made[e] = None
                if limit < abs(d) < 50 and min(r[i], r[j]) > .02:
                    q = np.radians(t[i] + d / 2); rr = (r[i] + r[j]) / 2; m = (V[i] + V[j]) / 2; m[a], m[b] = C[i][0] + rr * np.cos(q), C[i][1] + rr * np.sin(q); near = np.round(m / .004).astype(int)
                    if not any((near[0] + x, near[1] + y, near[2] + z) in have for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1)): made[e] = m          # a line across a lid has a corner of the rim there already
            if made[e] is None: return None
            k = (min(i, j), max(i, j))
            if k not in new: new[k] = len(V2); V2.append(made[e]); U2.append((U[i] + U[j]) / 2)
            return new[k]
        for tri in I:
            h = [half(tri[k], tri[(k + 1) % 3]) for k in range(3)]; c = sum(x is not None for x in h)
            if c == 0: T.append(list(tri))
            elif c == 1: k = next(i for i in range(3) if h[i] is not None); x, y, z = tri[k], tri[(k + 1) % 3], tri[(k + 2) % 3]; T += [[x, h[k], z], [h[k], y, z]]
            elif c == 2: k = next(i for i in range(3) if h[i] is None); x, y, z = tri[k], tri[(k + 1) % 3], tri[(k + 2) % 3]; e, f = h[(k + 1) % 3], h[(k + 2) % 3]; T += [[z, f, e], [x, y, f], [y, e, f]]
            else: x, y, z = tri; T += [[x, h[0], h[2]], [h[0], y, h[1]], [h[2], h[1], z], h]
        if len(T) == len(I): break
        p['V'], p['U'], p['I'] = np.array(V2), np.array(U2), np.array(T).ravel(); p['N'] = np.zeros_like(p['V'])
def normals(parts, sharp=50):          # smooth, also from one color to the next, but not around a hard edge
    V = np.concatenate([p['V'][p['I']] for p in parts]); inv, n = weld(V); T = V.reshape(-1, 3, 3); F = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); A = np.linalg.norm(F, axis=1); D = F / np.maximum(A, 1e-12)[:, None]; at = [[] for _ in range(n)]; c = np.cos(np.radians(sharp))
    for k, v in enumerate(inv): at[v].append(k // 3)
    N = np.array([sum(F[f] for f in at[v] if D[f] @ D[k // 3] > c or f == k // 3) for k, v in enumerate(inv)]); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]; o = 0
    for p in parts:
        m = len(p['I']); X = p.get('wave'); rows = np.c_[p['V'][p['I']], N[o:o + m], p['U'][p['I']], (X[p['I']] if X is not None else np.zeros(m))]; o += m; u, inv2 = np.unique(np.round(rows, 5), axis=0, return_inverse=True); p['V'], p['N'], p['U'], p['I'] = u[:, :3], u[:, 3:6], u[:, 6:8], inv2.ravel()
        if X is not None: p['wave'] = u[:, 8]
def shade(parts, ground=True, rays=56, far=1.8, low=.30):
    V = np.concatenate([p['V'] for p in parts]).tolist(); I = []; o = 0
    for p in parts: I += (p['I'].reshape(-1, 3) + o).tolist(); o += len(p['V'])
    if ground: a = len(V); V.extend([[40 * x, -.03, 40 * z] for x, z in ((-1, -1), (-1, 1), (1, 1), (1, -1))]); I.extend([[a, a + 1, a + 2], [a, a + 2, a + 3]])
    t = BVHTree.FromPolygons(V, I); k = np.arange(rays); z = np.sqrt(1 - (k + .5) / rays); a = k * 2.399963; q = np.sqrt(1 - z * z); D = np.stack([q * np.cos(a), q * np.sin(a), z], 1)
    for p in parts:
        bad = ~(np.linalg.norm(p['N'], axis=1) > .5); p['N'][bad] = (0, 1, 0); p['N'] /= np.linalg.norm(p['N'], axis=1)[:, None]; ao = np.zeros(len(p['V']))
        for i, (v, n) in enumerate(zip(p['V'], p['N'])):
            h = np.array([0, 1., 0]) if abs(n[1]) < .9 else np.array([1., 0, 0]); x = np.cross(h, n); x /= np.linalg.norm(x); y = np.cross(n, x); M = D @ np.stack([x, y, n]); o = Vector(v + n * .014); s = 0
            for d in M: hit = t.ray_cast(o, Vector(d), far); s += 1 if hit[0] is None else min(1, hit[3] / far) ** .8
            ao[i] = s / rays
        p['ao'] = np.clip(low + (1.08 - low) * ao, 0, 1)

# ---- things made here ------------------------------------------------------------------------------------------------
def part(dye, V, I, U=None, size=1.0, hard=45, **more):
    V = np.array(V, float); I = np.array(I, int).ravel(); p = dict(node='made', dye=dye, V=V, N=np.zeros_like(V), U=np.zeros((len(V), 2)) if U is None else np.array(U, float), I=I, **more)
    if U is None:          # laid on from the side it faces most
        T = V[I.reshape(-1, 3)]; F = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); ax = np.abs(F).argmax(1); uv = np.zeros((len(T), 3, 2))
        for k, (a, b) in enumerate(((2, 1), (0, 2), (0, 1))): m = ax == k; uv[m, :, 0] = T[m][:, :, a]; uv[m, :, 1] = T[m][:, :, b]
        p['V'] = T.reshape(-1, 3); p['U'] = uv.reshape(-1, 2) / size; p['I'] = np.arange(len(T) * 3); p['N'] = np.zeros_like(p['V'])
    normals([p], hard); return p
def soft(dye, size, at=(0, 0, 0), bevel=.05, tile=1.4, M=None, seg=2, **more):          # a box with soft edges, M = its three directions
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1)
    for v in b.verts: v.co = Vector([v.co[c] * size[c] for c in range(3)])
    bmesh.ops.bevel(b, geom=b.edges[:], offset=bevel, segments=seg, profile=.5, affect='EDGES'); bmesh.ops.triangulate(b, faces=b.faces[:]); b.verts.index_update(); V = np.array([list(v.co) for v in b.verts]); I = [[v.index for v in f.verts] for f in b.faces]; b.free(); p = part(dye, V, I, size=tile, hard=60, **more)
    if M is not None: M = np.array(M, float); p['V'] = p['V'] @ M; p['N'] = p['N'] @ M
    p['V'] = p['V'] + np.array(at, float); return p
def cord(dye, pts, r, around=8, tile=1.6, loop=False, **more):          # a round cord through these points
    P = np.array(pts, float); n = len(P); D = np.roll(P, -1, 0) - np.roll(P, 1, 0) if loop else np.gradient(P, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; V, U, I = [], [], []; rows = n + 1 if loop else n; end = L[-1] + np.linalg.norm(P[0] - P[-1])
    for i in range(rows):
        q, d = P[i % n], D[i % n]; h = np.array([0, 1., 0]) if abs(d[1]) < .9 else np.array([0, 0, 1.]); x = np.cross(d, h); x /= np.linalg.norm(x); y = np.cross(d, x)
        for k in range(around + 1): a = -k / around * 2 * PI; V.append(q + r * (np.cos(a) * x + np.sin(a) * y)); U.append([k / around, (L[i] if i < n else end) / tile])
    w = around + 1
    for i in range(rows - 1):
        for k in range(around): a = i * w + k; I += [[a, a + w, a + 1], [a + 1, a + w, a + w + 1]]
    if not loop:
        for e, flip in ((0, 1), (n - 1, 0)):
            for k in range(1, around - 1): t = [e * w, e * w + k, e * w + k + 1]; I.append(t if flip else t[::-1])
    return part(dye, V, I, U, hard=70, **more)
def lathe(dye, prof, seg=20, tile=1.4, **more):          # prof = [(radius, z), ...] turned around z, the front last
    V, U, I = [], [], []; n = len(prof); run = np.r_[0, np.cumsum(np.hypot(*np.diff(np.array(prof, float), axis=0).T))]
    for j, (r, z) in enumerate(prof):
        for k in range(seg + 1): a = k / seg * 2 * PI; V.append((r * np.cos(a), r * np.sin(a), z)); U.append((k / seg * max(1, round(2 * PI * prof[0][0] / tile)), run[j] / tile))
    for j in range(n - 1):
        for k in range(seg):
            a = j * (seg + 1) + k; b = a + seg + 1
            if prof[j][0] > 1e-6: I.append([a, a + 1, b + 1 if prof[j + 1][0] > 1e-6 else b])
            if prof[j + 1][0] > 1e-6: I.append([a, b + 1, b])
    return part(dye, V, I, U, **more)
def arcs(c, r, a0, a1, n): return [(c[0] + r * np.cos(t), c[1] + r * np.sin(t)) for t in np.linspace(a0, a1, n)]
def knob():          # a real sewing button, .56 m across, a rim, a dip, four holes, a thread through them
    B = lathe('Button_Knob', [(.17, -.10), (.235, -.08)] + arcs((.235, 0), .045, -PI / 2, PI / 2, 6) + [(.205, .03), (.185, .012), (.10, .006), (0, .004)], 20); out = [B]
    for x in (-1, 1):
        for y in (-1, 1): out.append(part('Knit_Ink', [(x * .065, y * .065, .0115)] + [(x * .065 + .03 * np.cos(t), y * .065 + .03 * np.sin(t), .0115) for t in np.linspace(0, 2 * PI, 8)[:-1]], [[0, k + 1, (k + 1) % 7 + 1] for k in range(7)], size=.5))
    for k in (1, -1): out.append(cord('Yarn_Stitch', [(-.065, -.065 * k, -.005), (-.045, -.045 * k, .035), (0, 0, .046 + .012 * k), (.045, .045 * k, .035), (.065, .065 * k, -.005)], .018, 6, .4))
    return out
def onWall(tree, parts, turn, y, half, size=1.0, sink=.1, dye=None, **more):          # parts face +z around their own middle: sets them on a round thing at this angle and height, on its most outward part
    d = np.array([np.sin(turn), 0, np.cos(turn)]); side = np.array([np.cos(turn), 0, -np.sin(turn)]); best = 0
    for u in np.linspace(-.7, .7, 7):
        for w in np.linspace(-.8, .8, 9):
            o = d * 20 + side * u * half + np.array([0, y + w * half, 0]); h = tree.ray_cast(Vector(o), Vector(-d)); best = max(best, 20 - h[3]) if h[0] is not None else best
    return moved(parts, size, turn, d * (best - sink) + np.array([0, y, 0]), dye=dye, **more), best
def tree(parts): V, I, o = [], [], 0; [(V.append(p['V']), I.append(p['I'] + sum(len(x['V']) for x in parts[:k]))) for k, p in enumerate(parts)]; return BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(I).reshape(-1, 3).tolist())
def cutAway(p, planes, where=lambda P: True):          # what lies inside all planes is gone. A plane: (normal, distance), inside = below it
    V, U, N, T = list(p['V']), list(p['U']), list(p['N']), []
    def cut(poly, n, d):
        out, inn = [], []
        for i in range(len(poly)):
            a, b = poly[i], poly[(i + 1) % len(poly)]; da, db = V[a] @ n - d, V[b] @ n - d; (out if da > 0 else inn).append(a)
            if (da > 0) != (db > 0): t = da / (da - db); V.append(V[a] + (V[b] - V[a]) * t); U.append(U[a] + (U[b] - U[a]) * t); N.append(N[a] + (N[b] - N[a]) * t); out.append(len(V) - 1); inn.append(len(V) - 1)
        return out, inn
    for t in p['I'].reshape(-1, 3):
        P = np.array([V[k] for k in t])
        if any((P @ n - d > 0).all() for n, d in planes): T.append(list(t)); continue
        rest = list(t)
        for n, d in planes:
            if len(rest) < 3: break
            out, rest = cut(rest, n, d); T += [[out[0], out[k], out[k + 1]] for k in range(1, len(out) - 1)]
    return {**p, 'V': np.array(V), 'U': np.array(U), 'N': np.array(N), 'I': np.array(T, int).ravel()}

KEEP, TALL, SMALL, WALL, BRIDGE, FLAG, NEEDLE, ZIP = (load(f) for f in ('Castle_Keep', 'Castle_TowerTall', 'Castle_TowerSmall', 'Castle_Wall', 'Castle_Bridge', 'Castle_Flag', 'Needle_Giant', 'Zipper_Giant')); named = lambda K, *n: [copy(p) for p in K if any(x in p['node'] for x in n)]; only = lambda ps, *d: [p for p in ps if p['dye'] in d]
pin = named(FLAG, 'pin'); [rounder(p, 24) for p in pin if p['dye'].startswith('Brass')]; BALL = next(p for p in pin if p['dye'].startswith('Glass'))
# the button window of the village homes, .9 m of frame, a cork of cloth behind it so it can stand out of a round wall
ROUND = [copy(p, dye=dict(Knit_Frame='Yarn_Frame', Glass_Window='Window_Round')[p['dye']]) for p in load('Front_Window', 'houses', False) if p['dye'] in ('Knit_Frame', 'Glass_Window')]; lo, hi = bounds(ROUND); ROUND = moved(ROUND, 1, 0, (0, 0, 0), ((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2] + .05))
ROUND.append(lathe('Knit_Peacock', [(.93, -.75), (.93, -.02), (.90, .03), (.60, .04)], 28)); BIG = named(KEEP, 'lower cross'); lo, hi = bounds(BIG[:1]); BIG = moved(BIG, 1, 0, (0, 0, 0), ((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]))
SQUARE = [p for p in named(TALL, 'windows')]; FRONT = []          # the sewn window at the top of the tall tower, by itself
for p in SQUARE:
    isl = islands(p['V'], p['I']); keep = [k for k in np.unique(isl) if p['V'][isl == k][:, 1].mean() > 9]; T = p['I'].reshape(-1, 3); T = T[np.isin(isl[T[:, 0]], keep)]
    if len(T): u, inv = np.unique(T, return_inverse=True); FRONT.append({**p, 'V': p['V'][u] - (0, 10, 1.72), 'N': p['N'][u], 'U': p['U'][u], 'I': inv.ravel()})
glow = lambda ps: [{**p, 'dye': 'Window_Square', 'V': p['V'] + p['N'] * .05} if p['dye'] == 'Knit_Ink' else p for p in ps]          # a little out, or threads poke through the pane
FRONT = glow(FRONT); RED = dict(Knit_Teal='Knit_Crimson')

def keep():
    K = [p for p in KEEP if p['dye'] != 'Knit_Aubergine' or 'recess' not in p['node']]; K = [copy(p) for p in K if 'crown braid' not in p['node']]
    for p in K:
        if 'tiers' in p['node']: rounder(p, 8, rounds=1)
        elif 'taper' in p['node']: rounder(p, 11, rounds=1)
        elif 'hem' in p['node']: rounder(p, 7, whole=True, rounds=1)
    n = 36; t = np.linspace(0, 2 * PI, n * 7 + 1)[:-1]
    for turn, d in ((0, 'Yarn_Cream'), (PI, 'Yarn_Mustard')): a = t * n / 1.5 / 1 + turn; r = 6.72 + .175 * np.cos(a); K.append(cord(d, np.stack([r * np.sin(t), 6.08 + .175 * np.sin(a), r * np.cos(t)], 1), .185, 9, 1.6, True))          # two cords around each other, 24 turns
    wall = tree([p for p in K if 'tiers' in p['node'] or 'taper' in p['node']]); D = np.radians
    for a, y, s, c in ((58, 16.6, 1.28, 'Yarn_Frame'), (-58, 16.6, 1.28, 'Yarn_Frame'), (96, 10.2, 1.4, 'Yarn_Cream'), (-96, 10.2, 1.4, 'Yarn_Cream'), (104, 21.9, 1.2, 'Yarn_Frame'), (-104, 21.9, 1.2, 'Yarn_Frame'), (148, 24.0, 1.1, 'Yarn_Cream'), (-140, 15.2, 1.28, 'Yarn_Frame'), (143, 11.2, 1.28, 'Yarn_Frame'), (24, 32.2, .62, 'Yarn_Cream'), (-120, 31.6, .62, 'Yarn_Cream'), (168, 33.0, .55, 'Yarn_Frame')): K += onWall(wall, ROUND, D(a), y, .95 * s, s, .04, dict(Yarn_Frame=c))[0]
    for a, y, s in ((180, 18.4, 1.0), (-166, 9.4, .74)): K += onWall(wall, BIG, D(a), y, 3 * s, (s, s, s), .30)[0]          # the back has its own big buttons
    return K
def tall():
    K = named(TALL, 'reel', 'windings', 'crown', 'windows')
    for p in K:
        if 'crown' in p['node']: rounder(p, 11, rounds=1)
        elif 'reel' in p['node']: rounder(p, 9, whole=p['dye'] == 'Yarn_Cream', rounds=1)
    W = [p for p in K if 'windows' in p['node']]; K = [p for p in K if 'windows' not in p['node']]; return K + glow(W) + moved(FRONT, 1, 2.62, (1.72 * np.sin(2.62), 7.9, 1.72 * np.cos(2.62)), dye=RED) + moved(FRONT, 1, 3.7, (1.72 * np.sin(3.7), 10.6, 1.72 * np.cos(3.7))) + moved(FRONT, 1, 3.45, (1.72 * np.sin(3.45), 4.1, 1.72 * np.cos(3.45)))
def small():
    K = [copy(p) for p in SMALL]
    for p in K:
        if 'roof' in p['node']: rounder(p, 11, rounds=1)
        if 'bindings' in p['node']: rounder(p, 9, whole=True, rounds=1)
    wall = tree(only(K, 'Quilt_Cream'))
    for a, y, d in ((.0, 3.45, None), (2.25, 2.75, RED), (4.1, 3.7, RED)): K += onWall(wall, FRONT, a, y, .62, .92, .36, d)[0]
    return K
def spools(K):
    for p in K:
        if 'spool' in p['node']: rounder(p, 24, rounds=1)
    return K
wall = lambda: spools(named(WALL, 'diamonds', 'parapet', 'tape'))          # its little chips are out, real buttons (knob) go on it
GW, GH = 1.75, 3.3          # the gate: half its width on the ground, how high its point is
def gate():
    K = wall(); n = np.array([GH, GW, 0]) / np.hypot(GH, GW); d = GH * GW / np.hypot(GH, GW); up = [(n, d), (n * (-1, 1, 1), d)]; K = [p if 'parapet' in p['node'] else cutAway(p, up) for p in K]; L = np.hypot(GW, GH); go = lambda k: np.array([-k * GW, GH, 0]) / L          # k = 1: from the right foot up to the point
    for k in (1, -1):
        along = go(k); out = np.array([k * GH, GW, 0]) / L; mid = np.array([k * GW / 2, GH / 2, 0]); M = [out, along, np.cross(out, along)]
        K.append(part('Knit_Peacock', [(k * GW, 0, z) for z in (.95, -.95)] + [(0, GH, z) for z in (.95, -.95)], [[0, 1, 2], [1, 3, 2]] if k > 0 else [[0, 2, 1], [1, 2, 3]], size=1.4))
        for s in (1, -1):
            K.append(soft('Knit_Crimson', (.36, L + .34, .16), mid + out * .17 + (0, .03, s * .99), .05, M=M)); e = mid + out * .36; K.append(cord('Yarn_Mustard', [e - along * (L / 2 - .02) + (0, 0, s * 1.03), e + (0, 0, s * 1.05), e + along * (L / 2 + .17) + (0, 0, s * 1.03)], .045, 7))
            for t in np.arange(.35, L - .1, .42): c = np.array([k * GW, 0, 0]) + along * t + out * .17 + (0, 0, s * 1.065); K.append(cord('Yarn_Cream', [c - along * .12 - (0, 0, s * .03), c - along * .06 + (0, 0, s * .02), c + along * .06 + (0, 0, s * .02), c + along * .12 - (0, 0, s * .03)], .032, 6))
    return K
def bridge():
    K = [copy(p) for p in BRIDGE if 'rails' not in p['node']]
    for p in K:
        if 'bobbins' in p['node']: rounder(p, 24, rounds=1)
        if 'runner' in p['node'] and p['dye'] != 'Knit_Crimson': top = p['V'][:, 1] > 5.1; p['V'][top, 1] += dict(Knit_Teal=.025, Yarn_Mustard=.035, Yarn_Cream=.02).get(p['dye'], 0)          # the cloths lay in one plane and flickered from afar
    x = np.linspace(-6, 6, 97)          # a whole number of turns, so two spans go into each other
    for s in (1, -1):
        for turn, d in ((0, 'Yarn_Cream'), (PI, 'Yarn_Mustard')): a = (x + 6) / 12 * 2 * PI * 7 + turn; K.append(cord(d, np.stack([x, 5.845 + .078 * np.sin(a), s * 1.815 + .078 * np.cos(a)], 1), .082, 8, 1.1))
    return K
def flag():          # the pin stays, the pennant is new: longer, gets narrower, a swallow's tail. wave = how far out a corner is (0 at the pin)
    K = [copy(p, wave=np.zeros(len(p['V']))) for p in pin]; L, n, mid = 6.2, 30, 3.62; hi = lambda u: .56 - .30 * u; edge = .075
    for d, lo_, up_ in (('Knit_Crimson', lambda u: -hi(u) + edge, lambda u: hi(u) - edge), ('Knit_Mustard', lambda u: -hi(u), lambda u: -hi(u) + edge), ('Knit_Mustard', lambda u: hi(u) - edge, hi)):
        m = 4 if d == 'Knit_Crimson' else 1
        for s in (1, -1):
            V, U, I, W = [], [], [], []
            for i in range(n + 1):
                for j in range(m + 1): u = i / n; y = lo_(u) + (up_(u) - lo_(u)) * j / m; notch = .95 * max(0, u - .55) / .45 * (1 - abs(y) / hi(u)); q = u * L - notch * 1.1 * u; V.append((.06 + q, mid + y, s * .018)); U.append((q * .7, y * .7)); W.append(min(1, q / L))
            for i in range(n):
                for j in range(m): a = i * (m + 1) + j; t = [[a, a + m + 1, a + 1], [a + 1, a + m + 1, a + m + 2]]; I += t if s > 0 else [x[::-1] for x in t]
            K.append(part(d, V, I, U, wave=np.array(W)))
    return K
def needle():
    K = [copy(p) for p in NEEDLE]
    for p in K: rounder(p, 15, axis=0, whole=True, rounds=2)
    return K
def nook():          # the hall behind the king's door, as far as one sees into it: striped cloth, a runner, a curtain with his button, two lamps (a glass pin on a spool)
    H, B, zf, zb = 5.15, 2.55, 5.98, 1.1; a = np.linspace(0, PI, 15); plan = [(B, zf), (B, 4.8), (B, 3.65)] + [(B * np.cos(t), 3.65 - B * np.sin(t)) for t in a[1:-1]] + [(-B, 3.65), (-B, 4.8), (-B, zf)]; ys = np.linspace(0, H, 6); K = []; lit = dict(lit=True)
    for i in range(len(plan) - 1):
        (x0, z0), (x1, z1) = plan[i], plan[i + 1]; V = [(x, y, z) for y in ys for x, z in ((x0, z0), (x1, z1))]; I = []
        for k in range(len(ys) - 1): q = k * 2; I += [[q, q + 2, q + 1], [q + 1, q + 2, q + 3]]
        K.append(part(('Quilt_HallA', 'Quilt_HallB')[i % 2], V, I, size=2.4, **lit))
    for y, up, d in ((.014, True, 'Pearwood_Hall'), (H, False, 'Quilt_HallA')): I = [[0, k + 1, k] if up else [0, k, k + 1] for k in range(1, len(plan))] + [[0, 1, len(plan)] if up else [0, len(plan), 1]]; K.append(part(d, [(0, y, 4)] + [(x, y, z) for x, z in plan], I, size=2.2, **lit))
    for w, y, d in ((1.5, .022, 'Knit_Crimson'), (1.28, .030, 'Yarn_Mustard'), (1.2, .038, 'Knit_Teal')): K.append(part(d, [(x, y, z) for z in (zf + .1, 2.0) for x in (-w, w)], [[0, 1, 2], [1, 3, 2]], size=1.4, **lit))
    n = 61; rows = np.linspace(.04, 4.3, 7); V = [(x, y, 1.75 + .11 * np.sin(x * 11) * (1.2 - .15 * y) + .09 * abs(x)) for y in rows for x in np.linspace(-1.95, 1.95, n)]; I = []
    for r in range(len(rows) - 1):
        for k in range(n - 1): q = r * n + k; I += [[q, q + 1, q + n], [q + 1, q + n + 1, q + n]]
    K.append(part('Knit_Curtain', V, I, size=1.6, **lit)); K.append(cord('Brass_Gold', [(-2.2, 4.34, 1.78), (-1, 4.34, 1.74), (1, 4.34, 1.74), (2.2, 4.34, 1.78)], .07, 10, **lit)); K.append(cord('Knit_Mustard', [(x, .1, 1.9 + .11 * np.sin(x * 11) * 1.2 + .09 * abs(x)) for x in np.linspace(-1.95, 1.95, 45)], .09, 7, **lit))
    K += moved(BIG, (.27, .27, .2), 0, (0, 3.05, 1.84), lit=True); sp = [p for p in spools(named(WALL, 'parapet'))]; one = []
    for p in sp:
        m = np.abs(p['V'][p['I'].reshape(-1, 3)][:, :, 0] + 2.5).max(1) < .6; T = p['I'].reshape(-1, 3)[m]
        if len(T): u, inv = np.unique(T, return_inverse=True); one.append({**p, 'V': p['V'][u] - (-2.5, 3.79, .5), 'N': p['N'][u], 'U': p['U'][u], 'I': inv.ravel()})
    for s in (1, -1): K += moved(one, (.9, 1.0, .9), 0, (s * 1.85, .03, 4.1), lit=True); K += moved([copy(BALL, dye='Window_Lamp')], .62, 0, (s * 1.85, 1.45, 4.1), (0, 4.65, 0), lit=True); K.append(cord('Brass_Gold', [(s * 1.85, 1.15, 4.1), (s * 1.85, 1.2, 4.1), (s * 1.85, 1.32, 4.1)], .05, 8, **lit))
    return K
def zipBits():          # ChatGPT's giant zipper as it is, and a small one of the same make for the king's door, in the measures of js/packs/zipDoor.js
    T, S, Q = named(ZIP, 'Tooth'), named(ZIP, 'Slider'), named(ZIP, 'Pull'); z = next(iter(ZIP)); T = moved(T, 1); lo, hi = bounds(T); print('tooth as it came', lo, hi)
    door = moved(T, (-.1136, .1136, .19), 0, (0, 0, 0), (.0, .364, 0)); [p.update(I=p['I'].reshape(-1, 3)[:, ::-1].ravel()) for p in door]
    tab = moved([p for p in BIG], (.05, .05, .045), 0, (0, -.215, -.01)); tab.append(cord('Yarn_Mustard', [(0, .0, .0), (-.028, -.035, .004), (-.028, -.08, .006), (0, -.115, .01), (.028, -.08, .006), (.028, -.035, .004), (0, .0, .0)], .013, 6, .4))
    return dict(tooth=T, slider=S, pull=Q, doorTooth=door, doorSlider=moved(S, (.088, .088, .085), 0, (0, -.13, .05)), tab=tab)

# the origins the giant zipper hangs on: its parts lie apart in ChatGPT's file
def origins():
    b = open(os.path.join(SRC, 'castle', 'Zipper_Giant.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return {x['name']: x.get('translation', [0, 0, 0]) for x in json.loads(b[20:20 + n])['nodes']}
cols, idx, wear, at, base, boxes = [[] for _ in range(4)], [], {}, 0, 0, {}; Z = zipBits(); print(origins())
MAKE = dict(keep=(keep, 3.2, True), tall=(tall, 2.2, True), small=(small, 1.8, True), wall=(wall, 1.6, True), gate=(gate, 1.6, True), knob=(knob, .2, False), bridge=(bridge, 1.6, False), flag=(flag, .8, False), needle=(needle, 1.5, False), nook=(nook, 2.2, False), **{k: ((lambda k=k: Z[k]), .5 if k in ('tooth', 'slider', 'pull') else .05, False) for k in Z})
for name, (make, far, ground) in MAKE.items():
    parts = make(); quilt = [p for p in parts if p['dye'] == 'Quilt_Cream']; rest = [p for p in parts if p['dye'] != 'Quilt_Cream']
    if quilt: normals(quilt, 100)          # padded cloth has no edges, only dips
    normals(rest, 50 if name not in ('tooth', 'slider', 'pull', 'doorTooth', 'doorSlider') else 30); shade(parts, ground, far=far, low=.42 if name == 'nook' else .30); start = at; V = np.concatenate([p['V'] for p in parts]); boxes[name] = [V.min(0).round(3).tolist(), V.max(0).round(3).tolist()]
    for p in parts:
        if p['dye'] not in dyes: dyes.append(p['dye'])
        n = len(p['V']); T = p['I'].reshape(-1, 3); q = p['V'][T]; seat = np.all(np.abs(q[..., 1]) < .003, axis=1) & (name in ('keep', 'tall', 'small', 'wall', 'gate')); T = T[~seat]          # nobody sees them from below
        for c, x in zip(cols, (p['V'].astype('f4'), p['N'].astype('f4'), p['U'].astype('f4'), np.stack([np.round(p['ao'] * 255), np.full(n, LAYERS.index(p['dye'].split('_')[0]) + (LIT if p.get('lit') else 0)), np.full(n, dyes.index(p['dye'])), np.round(p.get('wave', np.zeros(n)) * 255)], 1).astype('u1'))): c.append(x)
        idx.append(T.ravel() + base); base += n; at += T.size
    wear[name] = [start, at - start]; print(name.ljust(11), (at - start) // 3, 'triangles', boxes[name], flush=True)
U = np.concatenate(cols[2]); lo, hi = U.min(0), U.max(0); print('uv', lo, hi)
with open(os.path.join(OUT, 'buttoncastle.bin'), 'wb') as f: [f.write(np.concatenate(c).tobytes()) for c in cols]; f.write(np.concatenate(idx).astype('u4').tobytes())
json.dump(dict(corners=base, index=at, wear=wear, kit=dict(uv=dict(add=(-lo).tolist(), over=(hi - lo).tolist()), dyes=dyes, layers=LAYERS, boxes=boxes)), open(os.path.join(OUT, 'buttoncastle.json'), 'w'))
for a, b in (('Quilt', 'Quilt'), ('Knit', 'Knit'), ('Cord', 'Yarn'), ('Pearwood', 'Pearwood'), ('Satin', 'Button')):
    for k, e in (('', ''), ('N', '_N')): open(os.path.join(OUT, b + e + '.png'), 'wb').write(pictures[a + k])
print(base, 'corners', at // 3, 'triangles', dyes)
