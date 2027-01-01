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
PIECES = {'pocket': 'Body_Pocket', 'spool': 'Body_Spool', 'sweater': 'Body_Sweater', 'hat': 'Roof_Hat', 'flap': 'Roof_Flap', 'cushion': 'Roof_Pincushion', 'window': 'Front_Window'}          # Front_Open and Front_Shut are out, the owner, Jan 1: a door is a zipper now, made below
DOOR = (.84, 2.56)          # the hole in every floor: half its width, its height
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
        bad = ~(np.linalg.norm(p['N'], axis=1) > .5); p['N'][bad] = (0, 1, 0); ao = np.zeros(len(p['V']))
        for i, (v, n) in enumerate(zip(p['V'], p['N'])):
            h = np.array([0, 1., 0]) if abs(n[1]) < .9 else np.array([1., 0, 0]); x = np.cross(h, n); x /= np.linalg.norm(x); y = np.cross(n, x); M = D @ np.stack([x, y, n]); o = Vector(v + n * .012); s = 0
            for d in M:
                hit = t.ray_cast(o, Vector(d), far); s += 1 if hit[0] is None else min(1, (hit[3] / far)) ** .8
            ao[i] = s / rays
        p['ao'] = np.clip(.30 + .78 * ao, 0, 1)

# ---- THE ZIPPER DOOR, made here: a padded frame, a small room behind it, one tooth, the slider and the button one pulls. The two cloths are made in js/packs/zipDoor.js, because they move.
import bmesh
LIT = 8          # added to the layer: this stands in the warm light of the room
def part(dye, V, I, U=None, N=None, size=1.0, lit=False, hard=40):
    V = np.array(V, float); I = np.array(I, int).ravel()
    if dye not in dyes: dyes.append(dye)
    p = dict(node='made', dye=dye, V=V, N=np.zeros_like(V), U=np.zeros((len(V), 2)) if U is None else np.array(U, float), I=I, lit=lit)
    if U is None:          # laid on from the side it faces most
        T = V[I.reshape(-1, 3)]; F = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); ax = np.abs(F).argmax(1); uv = np.zeros((len(T), 3, 2))
        for k, (a, b) in enumerate(((2, 1), (0, 2), (0, 1))): m = ax == k; uv[m, :, 0] = T[m][:, :, a]; uv[m, :, 1] = T[m][:, :, b]
        p['V'] = T.reshape(-1, 3); p['U'] = uv.reshape(-1, 2) / size; p['I'] = np.arange(len(T) * 3); p['N'] = np.zeros_like(p['V'])
    normals([p], hard); return p
def pad(dye, at, size, soft=.03, seg=2, lit=False, tile=1.0):          # a box with soft edges
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1)
    for v in b.verts: v.co = Vector([v.co[c] * size[c] for c in range(3)])
    bmesh.ops.bevel(b, geom=b.edges[:], offset=soft, segments=seg, profile=.5, affect='EDGES'); bmesh.ops.triangulate(b, faces=b.faces[:]); b.verts.index_update(); V = [np.array(v.co) + at for v in b.verts]; I = [[v.index for v in f.verts] for f in b.faces]; b.free(); return part(dye, V, I, lit=lit, size=tile, hard=60)
def cordAlong(dye, pts, r, around=6, tile=.35, lit=False):          # a cord through these points
    P = np.array(pts, float); D = np.gradient(P, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; V, U, I = [], [], []
    for i, (q, d) in enumerate(zip(P, D)):
        h = np.array([0, 0, 1.]) if abs(d[2]) < .9 else np.array([0, 1., 0]); x = np.cross(d, h); x /= np.linalg.norm(x); y = np.cross(d, x)
        for k in range(around + 1): a = -k / around * 2 * np.pi; V.append(q + r * (np.cos(a) * x + np.sin(a) * y)); U.append([k / around, L[i] / tile])
    w = around + 1
    for i in range(len(P) - 1):
        for k in range(around): a = i * w + k; I += [[a, a + w, a + 1], [a + 1, a + w, a + w + 1]]
    for e, flip in ((0, 1), (len(P) - 1, 0)):
        for k in range(1, around - 1): t = [e * w, e * w + k, e * w + k + 1]; I.append(t if flip else t[::-1])
    return part(dye, V, I, U, lit=lit, hard=70)
def cross(at, r=.055): x, y, z = at; return [cordAlong('Cord_Stitch', [(x - k * r, y - r, z), (x - k * r * .5, y - r * .5, z + .02), (x, y, z + .026), (x + k * r * .5, y + r * .5, z + .02), (x + k * r, y + r, z)], .016, 5) for k in (1, -1)]
def takeFrom(f, want, scale, at, lit=False, spin=0):          # a part of ChatGPT's kit, small
    out = []; c, s = np.cos(spin), np.sin(spin)
    for p in load(f):
        if not want(p['dye']): continue
        V = p['V'] * scale; V = np.c_[V[:, 0] * c + V[:, 2] * s, V[:, 1], V[:, 2] * c - V[:, 0] * s]; N = p['N'] / np.array(scale); N = np.c_[N[:, 0] * c + N[:, 2] * s, N[:, 1], N[:, 2] * c - N[:, 0] * s]; N /= np.linalg.norm(N, axis=1)[:, None]; out.append({**p, 'V': V + at, 'N': N, 'lit': lit})
    return out
def doorParts():
    J, H = .82, 2.5; Z = .02
    frame = [pad('Cloth_Frame', (k * (J + .05), 1.24, Z), (.14, 2.56, .26), .045, 3) for k in (1, -1)] + [pad('Cloth_Frame', (0, 2.6, Z), (1.88, .22, .28), .05, 3)]
    out = [(-.945, -.05)] + [(-.945, y) for y in np.linspace(.3, 2.62, 9)] + [(-.90, 2.70)] + [(x, 2.72) for x in np.linspace(-.75, .75, 9)] + [(.90, 2.70)] + [(.945, y) for y in np.linspace(2.62, .3, 9)] + [(.945, -.05)]
    frame.append(cordAlong('Cord_Eyelet', [(x, y, .10) for x, y in out], .034, 7)); inn = [(-J + .01, 0)] + [(-J + .01, y) for y in np.linspace(.3, 2.44, 7)] + [(-J + .05, H - .01)] + [(x, H) for x in np.linspace(-.6, .6, 6)] + [(J - .05, H - .01)] + [(J - .01, y) for y in np.linspace(2.44, .3, 7)] + [(J - .01, 0)]
    frame.append(cordAlong('Cord_Eyelet', [(x, y, .13) for x, y in inn], .02, 6))
    for x in (-.66, -.44, .44, .66): frame += cross((x, 2.605, .158))
    for k in (1, -1):
        for y in np.arange(.3, 2.4, .3): frame.append(cordAlong('Cord_Stitch', [(k * .83, y - .03, .14), (k * .87, y, .168), (k * .91, y + .03, .14)], .016, 5))
    frame.append(pad('Cloth_Frame', (0, -.035, .06), (1.78, .11, .30), .035, 2))          # the threshold
    # the room: a round end, two cloths in stripes, a curtain at the back, a rug, a spool for a table, a cushion to sit on
    a = np.linspace(0, np.pi, 13); plan = [(J, .0), (J, -.35), (J, -.7)] + [(J * np.cos(t), -.7 - J * np.sin(t)) for t in a[1:-1]] + [(-J, -.7), (-J, -.35), (-J, .0)]; ys = [0, .9, 1.8, H]; room = []
    for i in range(len(plan) - 1):
        (x0, z0), (x1, z1) = plan[i], plan[i + 1]; V = [(x, y, z) for y in ys for x, z in ((x0, z0), (x1, z1))]; I = []
        for k in range(len(ys) - 1): q = k * 2; I += [[q, q + 2, q + 1], [q + 1, q + 2, q + 3]]
        room.append(part(('Cloth_NookA', 'Cloth_NookB')[i % 2], V, I, lit=True))
    fan = lambda y, up: (np.array([(0, y, -.5)] + [(x, y, z) for x, z in plan]), [[0, k + 1, k] if up else [0, k, k + 1] for k in range(1, len(plan))] + [[0, 1, len(plan)] if up else [0, len(plan), 1]])
    room.append(part('Cloth_NookFloor', *fan(.012, True), lit=True)); room.append(part('Cloth_NookB', *fan(H, False), lit=True))
    n = 33; V = [(x, y, -1.22 + .05 * np.sin(x * 26) * (1.15 - .1 * y)) for y in (.03, 1.1, 2.18) for x in np.linspace(-.66, .66, n)]; I = []
    for r in range(2):
        for k in range(n - 1): q = r * n + k; I += [[q, q + 1, q + n], [q + 1, q + n + 1, q + n]]
    room.append(part('Cloth_Curtain', V, I, lit=True)); room.append(cordAlong('Wood_Spool', [(x, 2.2, -1.2) for x in (-.7, 0, .7)], .03, 7, lit=True))
    for r0, r1, y, d in ((0, .2, .035, 'Knit_RugA'), (.2, .34, .035, 'Knit_RugB'), (.34, .48, .03, 'Knit_RugA')):
        t = np.linspace(0, 2 * np.pi, 25); V = [(r * np.cos(q), y, -.5 + r * np.sin(q) * .9) for r in (r0, r1) for q in t]; I = []
        for k in range(24): I += [[k, k + 1, k + 25], [k + 1, k + 26, k + 25]]
        room.append(part(d, V, I, lit=True))
    room += takeFrom('Body_Spool', lambda d: True, (.072, .15, .072), (.52, .02, -.92), True, 1.2); room += takeFrom('Roof_Pincushion', lambda d: d in ('Cloth_Cushion', 'Cloth_Gores', 'Cord_Cinch'), (.085, .11, .085), (-.5, .02, -.86), True)
    tooth = [pad('Button_Teeth', (.012, 0, .0), (.10, .068, .07), .018, 1)]
    slider = [pad('Button_Slider', (0, 0, .045), (.20, .17, .055), .024, 2), pad('Button_Slider', (0, .02, .085), (.055, .12, .05), .018, 2)]
    B = [p for p in load('Roof_Flap') if p['dye'] in ('Button_Flap', 'Cord_Button')]; allV = np.concatenate([p['V'] for p in B]); mid = (allV.min(0) + allV.max(0)) / 2; face = next(p for p in B if p['dye'] == 'Button_Flap'); w = np.linalg.svd(face['V'] - face['V'].mean(0))[2][2]; w *= np.sign(w[2]); x = np.cross([0, 1, 0], w); x /= np.linalg.norm(x); R = np.stack([x, np.cross(w, x), w]); k = .135 / (np.abs((face['V'] - mid) @ R.T)[:, 0].max())
    tab = [dict(p, V=((p['V'] - mid) @ R.T) * k + (0, -.21, 0), N=p['N'] @ R.T, dye=dict(Button_Flap='Button_Pull', Cord_Button='Cord_Button')[p['dye']]) for p in B]
    for p in tab:
        if p['dye'] not in dyes: dyes.append(p['dye'])
    tab.append(cordAlong('Cord_Stitch', [(0, .0, .0), (-.028, -.035, .004), (-.028, -.08, .006), (0, -.115, .01), (.028, -.08, .006), (.028, -.035, .004), (0, .0, .0)], .015, 5))
    return dict(zip=('front', frame), nook=('front', room), tooth=('bit', tooth), slider=('bit', slider), tab=('bit', tab))
def doorway(p):          # the hole: what lies inside is cut away, along its edges
    V, U, N, T = list(p['V']), list(p['U']), list(p['N']), []; x, y = DOOR; planes = [(np.array([1., 0, 0]), x), (np.array([-1., 0, 0]), x), (np.array([0, 1., 0]), y)]
    def cut(poly, n, d):          # -> what is beyond the plane, what is on this side
        out, inn = [], []
        for i in range(len(poly)):
            a, b = poly[i], poly[(i + 1) % len(poly)]; da, db = V[a] @ n - d, V[b] @ n - d; (out if da > 0 else inn).append(a)
            if (da > 0) != (db > 0): t = da / (da - db); V.append(V[a] + (V[b] - V[a]) * t); U.append(U[a] + (U[b] - U[a]) * t); m = N[a] + (N[b] - N[a]) * t; N.append(m / np.linalg.norm(m)); out.append(len(V) - 1); inn.append(len(V) - 1)
        return out, inn
    for t in p['I'].reshape(-1, 3):
        P = np.array([V[k] for k in t])
        if P[:, 2].max() < 2.2 or np.abs(P[:, 0]).min() > x and (P[:, 0] > 0).all() == (P[:, 0] > 0).any() or P[:, 1].min() > y: T.append(list(t)); continue
        rest = list(t)
        for n, d in planes:
            if len(rest) < 3: break
            out, rest = cut(rest, n, d); T += [[out[0], out[k], out[k + 1]] for k in range(1, len(out) - 1)]
        # what is left lies in the hole and is gone
    p['V'], p['U'], p['N'], p['I'] = np.array(V), np.array(U), np.array(N), np.array(T).ravel()

cols, idx, wear, at, base, boxes = [[] for _ in range(4)], [], {}, 0, 0, {}
made = {}
for name in list(PIECES) + ['zip', 'nook', 'tooth', 'slider', 'tab']:
    if name in PIECES: f = PIECES[name]; parts = load(f); kind = f.split('_')[0].lower()
    else: made = made or doorParts(); kind, parts = made[name]
    print(name, sum(len(p['I']) for p in parts) // 3, 'triangles'); cord = lambda d: next(p for p in parts if p['dye'] == d); cloth = [p for p in parts if p['dye'].startswith('Cloth')]
    if name == 'sweater':
        body, sleeve = [p for p in parts if p['node'] != 'Sleeve'], [p for p in parts if p['node'] == 'Sleeve']
        roundRibs(body, (0, 0), lambda W: ((W[:, 1] < .47) | (W[:, 1] > 2.46)) & (np.hypot(W[:, 0], W[:, 2]) < 2.95)); roundRibs(sleeve, (3.068, -3.067), lambda W: W[:, 1] > 2.9)
        yoke = next(p for p in body if p['dye'] == 'Knit_Yoke'); layDown(yoke, [p for p in body if p['dye'] == 'Knit_Sweater'], lambda x: .035 + .25 * max(0, min(.1, x - .035))); normals(body); normals(sleeve)
    flat = lambda x: x if x < .035 else .035 + .25 * (x - .035)
    if name == 'pocket':
        for d in ('Cloth_Welt', 'Cord_Pocket', 'Cord_Embroidery'): layDown(cord(d), cloth, flat, .62); normals([cord(d)])
    if name == 'flap': layDown(cord('Cord_Flap'), cloth, flat); normals([cord('Cord_Flap')])
    if kind == 'body':
        for p in parts:
            if p['node'] != 'Sleeve': doorway(p)
    shade(parts, kind, far=.9 if name == 'nook' else 1.6); start = at; V = np.concatenate([p['V'] for p in parts]); boxes[name] = [V.min(0).round(3).tolist(), V.max(0).round(3).tolist()]
    for p in parts:
        n = len(p['V']); T = p['I'].reshape(-1, 3); q = p['V'][T]
        seat = np.all(np.abs(q[..., 1]) < .003, axis=1) | (np.all(np.abs(q[..., 1] - 3) < .003, axis=1) & (kind == 'body')); T = T[~(seat & np.all(np.hypot(q[..., 0], q[..., 2]) < 2.52, axis=1) & (kind in ('body', 'roof')))]          # lids nobody ever sees
        for c, x in zip(cols, (p['V'].astype('f4'), p['N'].astype('f4'), p['U'].astype('f4'), np.stack([np.round(p['ao'] * 255), np.full(n, LAYERS.index(p['dye'].split('_')[0]) + (LIT if p.get('lit') else 0)), np.full(n, dyes.index(p['dye'])), np.zeros(n)], 1).astype('u1'))): c.append(x)
        idx.append(T.ravel() + base); base += n; at += T.size
    wear[name] = [start, at - start]; print('   ->', (at - start) // 3)
U = np.concatenate(cols[2]); lo, hi = U.min(0), U.max(0); print('uv', lo, hi); UV = dict(add=(-lo).tolist(), over=(hi - lo).tolist()); cols[2] = [np.round((U - lo) / (hi - lo) * 65535).astype('u2')]
with open(os.path.join(OUT, 'buttonhouses.bin'), 'wb') as f: [f.write(np.concatenate(c).tobytes()) for c in cols]; f.write(np.concatenate(idx).astype('u4').tobytes())
json.dump(dict(corners=base, index=at, wear=wear, kit=dict(uv=UV, dyes=dyes, layers=LAYERS, boxes=boxes)), open(os.path.join(OUT, 'buttonhouses.json'), 'w'))
for n in LAYERS:
    for a, b in (('_gray', ''), ('_normal', '_N')): open(os.path.join(OUT, n + b + '.png'), 'wb').write(pictures[n + a])
print(base, 'corners', at // 3, 'triangles', dyes)
