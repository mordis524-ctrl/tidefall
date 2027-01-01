# BUTTON FOREST (Button Island): mends ChatGPT's forest kit and gets it ready for one shared paint. docs/BUTTONFOREST.md
#   python3 -I buttonforest.py <folder from the branch `originals`, buttonisland/forest> <raw folder>      then buttonforest.mjs packs it
# Mended: every cord and cushion is rounded (its corners stay where they were), the treetops are new (a knitted cushion with lace hanging over it, they were flat umbrellas), stitches lie on the braid, pins are round,
# the moss runs from dark to light without patches and its ends are round, the light cord on the ferns is laid on top. Meters, front = +z, a piece stands on y = 0, a vine hangs from it. Needs numpy, scipy and bpy.
import json, os, struct, sys
import numpy as np
import bpy, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
CT = {5121: 'u1', 5123: 'u2', 5125: 'u4', 5126: 'f4'}; SIZE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}; TAU = 2 * np.pi
LAYERS = ['Knit', 'Cloth', 'Cord', 'Polish', 'Lace']; pictures, dyes = {}, []; rng = np.random.default_rng(7)
def dye(d):
    if d not in dyes: dyes.append(d)
    return dyes.index(d)

def load(f):
    b = open(os.path.join(SRC, f + '.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; out = []
    def acc(i): a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = SIZE[a['type']]; assert not v.get('byteStride'); return np.frombuffer(B, CT[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
    for im in j['images']: v = j['bufferViews'][im['bufferView']]; pictures.setdefault(im['name'], B[v.get('byteOffset', 0):][:v['byteLength']])
    for nd in j['nodes']:
        for p in j['meshes'][nd['mesh']]['primitives'] if 'mesh' in nd else []:
            A = p['attributes']; lay, color = j['materials'][p['material']]['name'].split(' '); out.append(dict(node=nd['name'].split('.')[-1], lay=lay, color=color, V=acc(A['POSITION']).astype(float) + nd.get('translation', [0, 0, 0]), U=acc(A['TEXCOORD_0']).astype(float), I=acc(p['indices']).ravel().astype(int)))
    return out
def weld(V): u, inv = np.unique(np.round(V * 2e4).astype(int), axis=0, return_inverse=True); return inv.ravel(), len(u)
def islands(V, I):
    inv, n = weld(V); up = list(range(n))
    def top(x):
        while up[x] != x: up[x] = up[up[x]]; x = up[x]
        return x
    for a, b, c in inv[I.reshape(-1, 3)]: up[top(b)] = top(a); up[top(c)] = top(a)
    return np.array([top(k) for k in inv])
def tree(parts): o = np.cumsum([0] + [len(p['V']) for p in parts]); return BVHTree.FromPolygons(np.concatenate([p['V'] for p in parts]).tolist(), np.concatenate([p['I'] + k for p, k in zip(parts, o)]).reshape(-1, 3).tolist())

def soften(parts, times=1):
    """Catmull-Clark that goes THROUGH the sculpted corners, so cords become round without getting thinner."""
    o = np.cumsum([0] + [len(p['V']) for p in parts]); V = np.concatenate([p['V'] for p in parts]); U = np.concatenate([p['U'] for p in parts]); inv, n = weld(V); W = np.zeros((n, 3)); W[inv] = V
    b = bmesh.new(); vs = [b.verts.new(w) for w in W]; uv = b.loops.layers.uv.new('u'); b.verts.ensure_lookup_table()
    for k, (p, s) in enumerate(zip(parts, o)):
        for t in p['I'].reshape(-1, 3) + s:
            g = inv[t]
            if len(set(g)) < 3: continue
            try: f = b.faces.new([vs[x] for x in g])
            except ValueError: continue
            f.material_index = k; f.smooth = True
            for l, x in zip(f.loops, t): l[uv].uv = U[x]
    bmesh.ops.join_triangles(b, faces=b.faces[:], cmp_materials=True, cmp_uvs=True, angle_face_threshold=.9, angle_shape_threshold=1.2)
    me = bpy.data.meshes.new('m'); b.to_mesh(me); b.free(); ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob); m = ob.modifiers.new('s', 'SUBSURF'); m.levels = times; m.uv_smooth = 'PRESERVE_BOUNDARIES'; m.use_limit_surface = False
    own = np.array([v.co for v in me.vertices]); ctl = own.copy()
    def run(): me.vertices.foreach_set('co', ctl.ravel()); me.update(); dg = bpy.context.evaluated_depsgraph_get(); dg.update(); return ob.evaluated_get(dg).to_mesh()
    for _ in range(4): e = run(); now = np.zeros(len(e.vertices) * 3, 'f4'); e.vertices.foreach_get('co', now); ctl += (own - now.reshape(-1, 3)[:len(own)]) * .9
    e = run(); e.calc_loop_triangles(); co = np.zeros(len(e.vertices) * 3, 'f4'); e.vertices.foreach_get('co', co); co = co.reshape(-1, 3); q = np.zeros(len(e.loops) * 2, 'f4'); e.uv_layers[0].data.foreach_get('uv', q); q = q.reshape(-1, 2); L = len(e.loop_triangles); tl = np.zeros(L * 3, 'i4'); tv = np.zeros(L * 3, 'i4'); mi = np.zeros(L, 'i4'); e.loop_triangles.foreach_get('loops', tl); e.loop_triangles.foreach_get('vertices', tv); e.loop_triangles.foreach_get('material_index', mi)
    for k, p in enumerate(parts):
        s = np.repeat(mi == k, 3); rows = np.c_[co[tv[s]], q[tl[s]]].astype(float); u, i = np.unique(np.round(rows, 5), axis=0, return_inverse=True); p['V'], p['U'], p['I'] = u[:, :3], u[:, 3:], i.ravel()
    bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)

def normals(parts, sharp=None):          # smooth over everything that touches. sharp = not around an edge of more than so many degrees
    V = np.concatenate([p['V'][p['I']] for p in parts]); inv, n = weld(V); T = V.reshape(-1, 3, 3); F = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); A = np.linalg.norm(F, axis=1); D = F / np.maximum(A, 1e-12)[:, None]
    if sharp is None: S = np.zeros((n, 3)); np.add.at(S, inv, np.repeat(F, 3, 0)); N = S[inv]
    else:
        at = [[] for _ in range(n)]; c = np.cos(np.radians(sharp)); [at[v].append(k // 3) for k, v in enumerate(inv)]; N = np.array([sum(F[f] for f in at[v] if D[f] @ D[k // 3] > c or f == k // 3) for k, v in enumerate(inv)])
    l = np.linalg.norm(N, axis=1); N = np.where(l[:, None] > 1e-10, N / np.maximum(l, 1e-12)[:, None], np.repeat(D, 3, 0)); o = 0
    for p in parts: m = len(p['I']); rows = np.c_[p['V'][p['I']], N[o:o + m], p['U'][p['I']]]; o += m; u, i = np.unique(np.round(rows, 5), axis=0, return_inverse=True); p['V'], p['N'], p['U'], p['I'] = u[:, :3], u[:, 3:6], u[:, 6:], i.ravel()
def make(lay, color, V, U, I, sharp=None, **more): p = dict(node='made', lay=lay, color=color, V=np.array(V, float), U=np.array(U, float), I=np.array(I, int).ravel(), **more); normals([p], sharp); return p
def cordAlong(color, pts, r, around=5, tile=.35, closed=False, up=None):          # a cord through these points. Closed = a ring
    P = np.array(pts, float); D = (np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else np.gradient(P, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; n = len(P)
    if closed: P = np.r_[P, P[:1]]; D = np.r_[D, D[:1]]
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; L *= max(1, round(L[-1] / tile)) / L[-1]; V, U, I = [], [], []; w = around + 1
    for i, (q, d) in enumerate(zip(P, D)):
        h = np.array(up if up is not None else [0, 1., 0] if abs(d[1]) < .9 else [1., 0, 0]); x = np.cross(d, h); x /= np.linalg.norm(x); y = np.cross(d, x)
        for k in range(w): a = -k / around * TAU; V.append(q + r * (np.cos(a) * x + np.sin(a) * y)); U.append([k / around, L[i]])
    for i in range(len(P) - 1):
        for k in range(around): a = i * w + k; I += [[a, a + w, a + 1], [a + 1, a + w, a + w + 1]]
    return make('Cord', color, V, U, I)

# ---- THE TREETOPS, made here: a lumpy knitted cushion the branch goes into, lace laid over it that hangs down in folds, a second lace under it in another color, a small one on top ----
def sheet(fn, around, rings, lay, color, uv, flip=False, **more):          # fn(angle, 0 .. 1) -> point
    V, U, I = [], [], []; w = around + 1
    for s in rings:
        for k in range(w): a = k / around * TAU; V.append(fn(a, s)); U.append(uv(a, s))
    for i in range(len(rings) - 1):
        for k in range(around): a = i * w + k; I += [[a, a + 1, a + w], [a + 1, a + w + 1, a + w]] if flip else [[a, a + w, a + 1], [a + 1, a + w, a + w + 1]]
    return make(lay, color, V, U, I, **more)
def crown(seed, R=3.6, high=1.35, puffs=7, folds=3, around=84, drop=.80):
    """puffs = how many pillows the outline is made of, folds = how many folds hang from each"""
    r = np.random.default_rng(seed); a1, a2, a3, a4, a5 = r.uniform(0, TAU, 5); size = r.uniform(.86, 1.12, puffs); F = puffs * folds
    def puff(a): x = ((a + a1) / TAU * puffs) % puffs; i = int(x); t = x - i; return t, size[i % puffs] * np.sin(t * np.pi) ** .7 # 0 in a valley, about 1 in the middle of a pillow
    out = lambda a: .84 + .20 * puff(a)[1] + .05 * np.sin(2 * a + a3)
    def dome(a, f, by=0.): k = puff(a)[1]; w = np.sin(min(f, np.pi / 2)) ** 2; q = R * .92 * (1 + (out(a) - 1) * w) * np.sin(f) ** .8 + by * np.sin(f); y = high * np.cos(f) * (1 + .10 * np.sin(3 * a + a2) * np.sin(f)) + .26 * k * np.sin(f) ** 3 + .10 * np.sin(4 * a + a4) * np.sin(2 * f) + by * np.cos(f); return np.array([np.sin(a) * q, y, np.cos(a) * q])
    def cushion(a, s):          # over the top, around the edge, and back in underneath, gathered
        if s < .62: return dome(a, s / .62 * np.pi * .56) * [.9, 1, .9] - [0, .07, 0]
        e = (s - .62) / .38; p = dome(a, np.pi * .56) * [.9, 1, .9] - [0, .07, 0]; k = 1 - e * .88; return np.array([p[0] * k, p[1] - .42 * np.sin(min(1, e * 1.5) * np.pi / 2) + .30 * np.sin(e * np.pi) * e - .10 * e ** 4 + .05 * np.cos(a * 21) * np.sin(e * np.pi), p[2] * k])
    def lace(a, s, ph=0., R1=1., deep=drop, wide=.27, lift=.07, outward=.34):          # s < .5 lies on the cushion, then it hangs
        if s < .5: return dome(a, s * np.pi * .92, lift) * [R1, 1, R1]
        e = (s - .5) * 2; p = dome(a, np.pi * .46, lift) * [R1, 1, R1]; n = np.array([np.sin(a), 0, np.cos(a)]); w = np.cos(F * (a + a1) + ph); return p + n * (outward * np.sin(e * np.pi * .5) + wide * w * e ** 1.2) + np.array([0, -deep * e ** 1.25 * (1 + .16 * np.sin(3 * a + a5)) - .17 * (.5 + .5 * w) * e ** 2, 0])
    under = lambda a, s: lace(a, .5 + s * .5, 2.6, .88, drop * 1.5, .22, -.08, .26)
    top = lambda a, s: dome(a, .03 + s * np.pi * .25, .10 + .05 * s) + np.array([0, .035 * np.cos(14 * a) * s ** 2, 0])
    disc = lambda q, n=1: (lambda a, s: [.5 + .497 * q(s) * np.sin(n * a), .5 + .497 * q(s) * np.cos(n * a)]); ring = lambda f, s, c, t, n: cordAlong(c, [f(k / n * TAU, s) for k in range(n)], t, 5, .42, True)
    P = [sheet(cushion, 42, [0, .12, .25, .40, .53, .62, .72, .84, .93, 1], 'Knit', 'Heart', lambda a, s: [round(R * TAU / 1.9) * a / TAU, s * (R * 2.1) / 1.9]),
         sheet(lace, around, [0, .13, .25, .37, .46, .56, .68, .84, 1], 'Lace', 'Leaf', disc(lambda s: .30 + .70 * s, 2)), sheet(under, around, [0, .4, .7, 1], 'Lace', 'Second', disc(lambda s: .60 + .40 * s, 2)), sheet(top, 42, [0, .35, .7, 1], 'Lace', 'Leaf', disc(lambda s: s)),
         ring(lace, 1, 'LeafTrim', .075, around), ring(under, 1, 'SecondTrim', .065, around), ring(top, 1, 'LeafTrim', .05, 42)]
    for p in P:
        y = p['V'][:, 1]; f = np.clip((y + drop * 1.6) / (high + drop * 1.6), 0, 1); q = np.hypot(p['V'][:, 0], p['V'][:, 2]) / R; p['own'] = np.clip(.84 + .16 * f - .22 * np.clip(1 - q / .35, 0, 1) * (p['N'][:, 1] < .3), .4, 1) if p['color'] == 'Heart' else np.clip(.70 + .32 * f, .6, 1)
        p['mix'] = np.clip(.05 + .95 * f, 0, 1) if p['color'] != 'Heart' else np.clip(.5 - .5 * p['N'][:, 1], 0, 1)
    return P

# ---- a finger's width of care for each piece ----
def button(parts, out=0.):          # the button stays a button: only its edge is rounded by light. out = pulled free of the cords around it
    B = [p for p in parts if p['node'].startswith('Button')]
    if out:
        f = B[0]; w = np.linalg.svd(f['V'] - f['V'].mean(0), full_matrices=False)[2][2]; w = w * np.sign(w[2])
        for p in B: p['V'] = p['V'] + w * out
    for p in B: normals([p], 50)
    return B
def pins(parts):          # every head a real ball
    for p in parts:
        if p['node'] != 'Pins' or p['color'] == 'gold': continue
        w = islands(p['V'], p['I']); V, U, I = [], [], []
        for k in np.unique(w):
            q = p['V'][w == k]; c = (q.min(0) + q.max(0)) / 2; r = np.linalg.norm(q - c, axis=1).max() * .98; n, m = 12, 7
            a0 = len(V)
            for i in range(m + 1):
                for j in range(n + 1): t, a = i / m * np.pi, j / n * TAU; V.append(c + r * np.array([np.sin(t) * np.sin(a), np.cos(t), np.sin(t) * np.cos(a)])); U.append([j / n, i / m])
            for i in range(m):
                for j in range(n): s = a0 + i * (n + 1) + j; I += ([[s, s + n + 1, s + 1]] if i else []) + ([[s + 1, s + n + 1, s + n + 2]] if i < m - 1 else []) if i else [[s, s + n + 1, s + n + 2]]
        p.update({**make('Polish', p['color'], V, U, I), 'node': 'Pins'})
def crosses(parts, count, size, r):          # red crosses that lie on the braid, as many as in his picture
    braid = [p for p in parts if p['node'] == 'Cap' and p['lay'] == 'Cord' and p['color'] in ('cream', 'milk')]; t = tree(braid); A = np.concatenate([p['V'] for p in braid]); c = A.mean(0); axis = np.linalg.svd(A - c, full_matrices=False)[2][2]; axis *= np.sign(axis[1]); x = np.cross(axis, [0, 0, 1.]); x /= np.linalg.norm(x); z = np.cross(x, axis); far = np.linalg.norm(A - c, axis=1).max() * 1.5; made = 0
    def near(a, h):          # on the braid, seen from outside: the height where it stands out most is its middle
        d = np.cos(a) * x + np.sin(a) * z; best = None
        for k in np.linspace(-.5, .5, 21): hit = t.ray_cast(Vector(c + d * far + axis * (k * size * 5)), Vector(-d)); best = hit if hit[0] is not None and (best is None or hit[3] < best[3]) else best
        m = np.array(best[0]) + axis * h; hit = t.ray_cast(Vector(m + d * size * 2), Vector(-d)); return (np.array(hit[0]) if hit[0] is not None and hit[3] < size * 4 else m) + d * r * .55, d
    for i in range(count):
        a = i / count * TAU; R = np.linalg.norm(near(a, 0)[0] - c)
        for s in (1, -1): q = [near(a + s * k * size * .5 / R, k * size * .5)[0] for k in np.linspace(-1, 1, 5)]; d = near(a, 0)[1]; o = [(x - c) @ d for x in q]; q = [x + d * (.8 * (max(o) - y)) for x, y in zip(q, o)]; parts.append({**cordAlong('ruby', q, r, 5, .12), 'node': 'Cap'}); made += 1
    parts[:] = [p for p in parts if not (p['color'] == 'ruby' and p['node'] == 'Cap' and 'N' not in p)]; print('   crosses', made // 2)
def lift(p, on, by):          # a cord that half sinks in is laid on top, whole cords at a time keep their thickness
    t = tree(on); hit = [t.find_nearest(Vector(v)) for v in p['V']]; near = np.array([h[0] for h in hit]); nn = np.array([h[1] for h in hit]); d = np.einsum('ij,ij->i', p['V'] - near, nn); w = islands(p['V'], p['I'])
    for k in np.unique(w):          # rings of corners along the cord: the middle of each goes to `by`
        m = np.where(w == k)[0]
        for i in m: g = m[np.linalg.norm(p['V'][m] - p['V'][i], axis=1) < .045]; hit[i] = nn[g].mean(0) * (by - d[g].mean())
    p['V'] = p['V'] + np.array([np.array(h) for h in hit])

def shade(parts, floor=True, rays=64, far=1.6, base=.30):
    V = []; I = []; o = 0
    for p in parts:
        if p['node'] == 'Pins': continue          # a pin throws no dirt on the cushion
        V += p['V'].tolist(); I += (p['I'].reshape(-1, 3) + o).tolist(); o += len(p['V'])
    if floor: a = len(V); V.extend([[-30, -.02, -30], [30, -.02, -30], [30, -.02, 30], [-30, -.02, 30]]); I.extend([[a, a + 2, a + 1], [a, a + 3, a + 2]])
    t = BVHTree.FromPolygons(V, I); k = np.arange(rays); z = np.sqrt(1 - (k + .5) / rays); a = k * 2.399963; q = np.sqrt(1 - z * z); D = np.stack([q * np.cos(a), q * np.sin(a), z], 1)
    for p in parts:
        if 'own' in p: p['ao'] = p['own']; continue
        _, first, back = np.unique(np.round(np.c_[p['V'] * 1e3, p['N'] * 20]).astype(int), axis=0, return_index=True, return_inverse=True); ao = np.zeros(len(first))
        for i, f in enumerate(first):
            v, n = p['V'][f], p['N'][f]; h = np.array([0, 1., 0]) if abs(n[1]) < .9 else np.array([1., 0, 0]); x = np.cross(h, n); x /= np.linalg.norm(x); M = D @ np.stack([x, np.cross(n, x), n]); o = Vector(v + n * .008 * far); s = 0
            for d in M: hit = t.ray_cast(o, Vector(d), far); s += 1 if hit[0] is None else min(1, hit[3] / far) ** .8
            ao[i] = s / rays
        p['ao'] = np.clip(base + (1.08 - base) * ao[back.ravel()], 0, 1)
        if p.get('tips') is not None: d = np.min(np.linalg.norm(p['V'][:, None] - p['tips'][None], axis=2), axis=1); p['ao'] *= .2 + .8 * np.clip((d - 1.3) / 2.0, 0, 1)          # where a branch goes into its treetop it is dark

FINE = np.array([2., 2.])          # big cords are wound of twice as many threads
def moss():
    P = load('Moss_Mound'); soften(P); P = [p for p in P if len(p['I'])]
    for p in P:
        w = islands(p['V'], p['I']); V = p['V'].copy(); k0 = np.zeros(len(V))
        for k in np.unique(w): m = w == k; k0[m] = rng.uniform(-.5, .5)
        y = V[:, 1].copy(); x, z = V[:, 0] / 2.02, V[:, 2] / .78; q = np.clip(np.abs(x), 0, 1); V[:, 2] *= np.sqrt(np.clip(1 - q ** 3.2, .03, 1)) * 1.12; V[:, 1] = y * (1 - .55 * np.clip(np.abs(z), 0, 1) ** 2.4 * (1 - q)) - .05          # from above an egg, no longer a plank
        p['U'] = p['U'] * FINE; p['V'] = V; p['mix'] = np.clip(.10 + .62 * np.clip(y, 0, 1) + .26 * k0 + .12 * np.sin(V[:, 0] * 3.1 + k0 * 9), 0, 1) if p['lay'] == 'Cord' else np.zeros(len(V)); p['color'] = 'Moss'
    return P
def ferns(f):
    P = load(f); soften(P); main = [p for p in P if p['lay'] == 'Cord' and p['color'] == 'moss']
    for p in P:
        if p['lay'] == 'Cord' and p['color'] == 'leaf': lift(p, main, .012); p['color'] = 'FernLight'
        elif p['lay'] == 'Cord': p['mix'] = np.clip(.15 + .5 * p['V'][:, 1], 0, 1); p['color'] = 'Fern'
        else: p['color'] = 'LeafDark' if p['color'] == 'pine' else 'LeafMid'
    return P
ROLE = {'Tree': {'milk': 'BarkA', 'flax': 'BarkB', 'cream': 'BarkC', 'gold': 'Gold', 'honey': 'Honey', 'jade': 'Jade'}, 'Mush': {'red': 'CapB', 'bright': 'CapA', 'jade': 'Jade', 'cream': 'TrimA', 'milk': 'TrimB', 'ruby': 'Stitch', 'gold': 'Gold', 'honey': 'Honey', 'ink': 'Ink'}, 'Vine': {'sun': 'VineA', 'gold': 'VineB', 'leaf': 'VineC', 'moss': 'VineD', 'pine': 'VineE'}, 'Flow': {'pine': 'LeafDark', 'moss': 'LeafMid', 'flax': 'Twig', 'gold': 'Gold', 'ruby': 'Stitch', 'red': 'PetalA', 'bright': 'PetalB', 'sun': 'PetalC', 'cream': 'PetalD', 'pool': 'PetalE', 'milk': 'PetalF'}}
def piece(f):
    P = load(f); R = ROLE[f[:4]]
    if f[:4] == 'Tree': T = [p for p in P if p['node'] == 'Trunk']; tips = np.array([p['V'][np.argmax(p['V'][:, 1])] for p in P if p['node'].startswith('Crown') and p['lay'] == 'Lace']); soften(T); [p.update(mix=np.clip(p['V'][:, 1] / 9, 0, 1), U=p['U'] * FINE, tips=tips) for p in T]; P = T + button(P, .40 if f == 'Tree_Giant' else .10)
    elif f[:4] == 'Mush':
        big = f == 'Mushroom_Giant'; C = [p for p in P if p['node'] == 'Cap' and p['color'] != 'ruby']; soften(C); soften([p for p in P if p['node'] == 'Stem']); [p.update(U=p['U'] * FINE) for p in P if p['node'] == 'Stem' and big]; button(P); pins(P); crosses(P, 44 if big else 30, .20 if big else .082, .030 if big else .0125)
        for p in P:
            if p['lay'] == 'Cloth': p['color'] = 'Gill'
            elif p['node'] == 'Stem': p['color'] = {'milk': 'BarkA', 'flax': 'BarkB', 'cream': 'BarkC'}[p['color']]
    else: soften([p for p in P if not p['node'].startswith('Button')]); button(P)
    for p in P: p['color'] = ('PinShaft' if p['color'] == 'gold' else 'Pin' + p['color'].title()) if p['node'] == 'Pins' else R.get(p['color'], p['color'])
    return P

ALL = {'giant': (lambda: piece('Tree_Giant'), dict(far=3)), 'gold': (lambda: piece('Tree_Gold'), dict(far=3)), 'crownA': (lambda: crown(1), dict(floor=False)), 'crownB': (lambda: crown(5, high=1.15, puffs=8, around=96, drop=.72), dict(floor=False)), 'crownC': (lambda: crown(9, high=1.6, puffs=5, folds=4, around=80, drop=.92), dict(floor=False)),
       'shroom': (lambda: piece('Mushroom_Giant'), dict(far=3)), 'shroomling': (lambda: piece('Mushroom_Small'), dict(far=1)), 'moss': (moss, dict(far=.8, base=.16)), 'fern': (lambda: ferns('Fern_Curls'), dict(far=.6)), 'flowers': (lambda: piece('Flowers'), dict(far=.4)), 'vine': (lambda: piece('Vine_Chain'), dict(floor=False, far=.4))}
cols, idx, wear, at, base, boxes = [[] for _ in range(4)], [], {}, 0, 0, {}
for name, (fn, how) in ALL.items():
    parts = [p for p in fn() if len(p['I'])]; raw = [p for p in parts if 'N' not in p]; extra = [(p, p.get('mix'), p['V'].copy()) for p in raw]
    for p, m, V0 in extra:          # normals() sorts the corners anew, so what hangs on them is looked up again by place
        normals([p])
        if m is not None: p['mix'] = m[cKDTree(V0).query(p['V'])[1]]
    if name not in ('crownA', 'crownB', 'crownC'): touch = {}; [touch.setdefault((p['node'], p['lay']), []).append(p) for p in raw]; [(normals(g), [p.update(mix=m[cKDTree(V0).query(p['V'])[1]]) for p, m, V0 in extra if m is not None and any(p is q for q in g)]) for g in touch.values() if len(g) > 1]
    shade(parts, **{**dict(floor=True), **how}); V = np.concatenate([p['V'] for p in parts]); boxes[name] = [V.min(0).round(3).tolist(), V.max(0).round(3).tolist()]; start = at
    for p in parts:
        n = len(p['V']); mix = p.get('mix'); mix = np.zeros(n) if mix is None else mix
        for c, x in zip(cols, (p['V'].astype('f4'), p['N'].astype('f4'), p['U'].astype('f4'), np.stack([np.round(p['ao'] * 255), np.full(n, LAYERS.index(p['lay'])), np.full(n, dye(p['color'])), np.round(mix * 255)], 1).astype('u1'))): c.append(x)
        idx.append(p['I'] + base); base += n; at += len(p['I'])
    wear[name] = [start, at - start]; print(name, (at - start) // 3, 'triangles', boxes[name], flush=True)
U = np.concatenate(cols[2]); lo, hi = U.min(0), U.max(0); UV = dict(add=(-lo).tolist(), over=(hi - lo).tolist())
with open(os.path.join(OUT, 'buttonforest.bin'), 'wb') as f: [f.write(np.concatenate(c).tobytes()) for c in cols]; f.write(np.concatenate(idx).astype('u4').tobytes())
json.dump(dict(corners=base, index=at, wear=wear, kit=dict(uv=UV, dyes=dyes, layers=LAYERS, boxes=boxes)), open(os.path.join(OUT, 'buttonforest.json'), 'w'))
for n in LAYERS:
    for b in ('', '_N'): open(os.path.join(OUT, n + b + '.png'), 'wb').write(pictures[n + b])
print(base, 'corners', at // 3, 'triangles', dyes)
