"""OLD WENDELL, the fisherman. The owner's Meshy model (Jan 1, 2027). Original: branch `originals`, people/wendell/wendell_meshy.glb.
   python3 tools/atelier/packs/wendell.py <wendell_meshy.glb> <raw folder>      needs numpy, scipy, Pillow, opencv, numba, bpy (only for its mathutils)
   then: node tools/atelier/packs/townsman2.mjs <raw folder> <folder that holds node_modules> wendell
What it does: 1.78 m with his hat, throws away the hooks that floated in the air, cleans his paint (wendell_paint.py), opens his eyes a little wider and gives him new eyeballs and lids,
two brows of his own, closes the back of the sweater (one could look through the armholes), and gives him the bones of all background people, so every move and pose fits, and one more for the ends of his rope belt.
All pieces lie in ONE mesh; which corners belong to which piece stands in the node's extras `wear`."""
import sys, json, struct, io
from pathlib import Path
import numpy as np
from PIL import Image
SRC, RAW = sys.argv[1], Path(sys.argv[2]); HERE = Path(__file__).resolve().parent; RAW.mkdir(exist_ok=True, parents=True); sys.path.insert(0, str(HERE))
from wendell_paint import paint, eye_cell, PARTS, I as PART, smooth, HAT, HEAD, BEARD, CLIPS, LURES
import bpy; from mathutils import Vector; from mathutils.bvhtree import BVHTree
from scipy.sparse import coo_matrix, diags; from scipy.sparse.csgraph import dijkstra, connected_components; from scipy.sparse.linalg import spsolve; from scipy.spatial import cKDTree
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12); REF = json.loads((HERE / 'people_rest.json').read_text())

# ---------------------------------------------------------------- read, 1.78 m, his loose parts
b = Path(SRC).read_bytes(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); BIN = b[28 + n:]
def acc(i): a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; return np.frombuffer(BIN, {5126: '<f4', 5123: '<u2', 5125: '<u4'}[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
pr = J['meshes'][0]['primitives'][0]; at_ = pr['attributes']; P0 = acc(at_['POSITION']).astype(float); lo, hi = P0[:, 1].min(), P0[:, 1].max(); K = 1.78 / (hi - lo); P0 = (P0 - [0, lo, 0]) * K; N0 = acc(at_['NORMAL']).astype(float); U0 = acc(at_['TEXCOORD_0']).astype(float); F0 = acc(pr['indices']).reshape(-1, 3).astype(int)
v = J['bufferViews'][J['images'][0]['bufferView']]; PIC = np.asarray(Image.open(io.BytesIO(BIN[v.get('byteOffset', 0):][:v['byteLength']])).convert('RGB'))
u, inv = np.unique(np.round(P0, 5), axis=0, return_inverse=True); WELD = inv.ravel(); T = WELD[F0]; S0 = connected_components(coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), (len(u),) * 2), False)[1][T[:, 0]]
m = np.where(S0 == 14)[0]; t = np.unique(np.round(P0, 6), axis=0, return_inverse=True)[1].ravel()[F0[m]]; e = np.sort(np.stack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]], 1).reshape(-1, 2), 1); k = e[:, 0] * 10 ** 7 + e[:, 1]; o = np.argsort(k); i = np.arange(len(k))[o] // 3; s = np.where(k[o][1:] == k[o][:-1])[0]
S0 = S0.copy(); S0[m] = 100 + connected_components(coo_matrix((np.ones(len(s)), (i[s], i[s + 1])), (len(t),) * 2), False)[1]          # 100 hat, 102 head, 104 beard, 106 and 109 eyeballs, 108 left brow, the rest hooks
# 0 and 55 forearms, 1 sweater, 6 vest, 8 13 42 48 pockets, 12 15 21 24 26 50 54 buttons, 4 trousers, 5 39 cuffs and socks, 3 41 boots, 2 43 soles, 7 10 11 51 53 laces, 9 belt, 34 knot, 31 35 its ends, 29 right brow
GONE = (17, 18, 20, 45, 52, 30, 47, 49, 46, 37, 28, 27, 22, 40, 44, 19, 32, 106, 109, 108)          # hooks in the air, blades in the air, threads thinner than a dot, the old eyeballs, a piece behind his teeth, the left brow (the right one is mirrored)

# ---------------------------------------------------------------- his eyes, a little wider
EYE = np.array([.0405, 1.5965, .0800]); R_ = .0215
hv = np.unique(F0[S0 == HEAD]); hw = np.unique(WELD[hv])
def rim():          # the corners around each opening: edges that only one triangle has
    t = WELD[F0[S0 == HEAD]]; e = np.sort(np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); q, c = np.unique(e, axis=0, return_counts=True); q = np.unique(q[c == 1]); out = []
    for s in (1, -1): p = u[q]; out.append(q[(np.abs(p[:, 0] * s - .0405) < .019) & (p[:, 1] > 1.585) & (p[:, 1] < 1.603) & (p[:, 2] > .088)])
    return out
RIMS = rim(); print('corners around his eyes', [len(r) for r in RIMS]); G = u.copy()
for s, r in zip((1, -1), RIMS):
    p = u[r]; ix = np.argsort(p[:, 0]); mid = np.interp(u[hw][:, 0], p[ix, 0], np.poly1d(np.polyfit(p[:, 0], p[:, 1], 2))(p[ix, 0])); c = p.mean(0); q = u[hw]; near = (np.abs(q[:, 0] * s - .0405) < .034) & (q[:, 2] > .07) & (q[:, 1] > 1.57) & (q[:, 1] < 1.625); half = np.ptp(p[:, 0]) / 2
    dx = (q[:, 0] - c[0]) / half; dy = q[:, 1] - mid; arch = np.clip(1 - (np.abs(dx) / 1.02) ** 2.4, 0, 1)          # full lift in the middle, none in the corners
    up = dy > 0; fall = np.where(up, smooth(.0210, .0035, dy), smooth(.0130, .0030, -dy)); side = smooth(1.9, 1.0, np.abs(dx)); lift = np.where(up, .0050, -.0018) * np.maximum(arch, .25 * side) * fall * side
    onrim = np.isin(hw, r); g = q + np.stack([.13 * (q[:, 0] - c[0]) * fall * side, lift, 0 * lift], 1); ball = R_ + .0007; rr = (g[:, 0] - s * EYE[0]) ** 2 + (g[:, 1] - EYE[1]) ** 2; front = EYE[2] + np.sqrt(np.maximum(ball ** 2 - rr, 0)); skin_ = near & (q[:, 2] > .0885) & (rr < (ball * .98) ** 2); g[:, 2] = np.where(skin_, np.maximum(g[:, 2], front), g[:, 2]); G[hw[near]] = g[near]
    p = G[r]; print('  opening', 'x', p[:, 0].min().round(4), p[:, 0].max().round(4), 'y', p[:, 1].min().round(4), p[:, 1].max().round(4))
mv = np.isin(WELD, hw); P0[hv] = G[WELD[hv]]
def line(r):          # upper and lower half of the opening, in order
    p = G[r]; a, b_ = p[:, 0].argmin(), p[:, 0].argmax(); k = p[:, 1] - np.interp(p[:, 0], [p[a, 0], p[b_, 0]], [p[a, 1], p[b_, 1]]); end = np.isin(np.arange(len(p)), [a, b_]); return [q[np.argsort(q[:, 0])] for q in (p[(k > 0) | end], p[(k <= 0) | end])]
LIDS = [line(r) for r in RIMS]
# the front of his brim up a little: from a camera above him it hid his brows
hat = np.unique(F0[np.isin(S0, (HAT, *LURES, *CLIPS))]); q = P0[hat]; q[:, 1] += .020 * smooth(.095, .205, q[:, 2]) * smooth(1.76, 1.70, q[:, 1]); P0[hat] = q

# ---------------------------------------------------------------- inside his mouth: what nobody sees from outside, behind his lips
def trees(P, F): return BVHTree.FromPolygons([tuple(v) for v in P], [tuple(int(i) for i in t) for t in F])
head_f = F0[S0 == HEAD]; c = P0[head_f].mean(1); bt = trees(P0, head_f); rn = np.random.default_rng(2); D = unit(rn.normal(size=(60, 3))); D = D[D[:, 2] > .15]; box = (np.abs(c[:, 0]) < .062) & (c[:, 1] > 1.455) & (c[:, 1] < 1.565) & (c[:, 2] < .118) & (c[:, 2] > -.03); BAG = np.zeros(len(F0), bool); ids = np.where(S0 == HEAD)[0]
for j in np.where(box)[0]: BAG[ids[j]] = not any(bt.ray_cast(Vector(c[j] + d * 1e-3), Vector(d), 1)[0] is None or bt.ray_cast(Vector(c[j] + d * 1e-3), Vector(d), 1)[3] > .12 for d in D)
print('triangles inside his mouth', BAG.sum())
fn = np.cross(P0[F0[:, 1]] - P0[F0[:, 0]], P0[F0[:, 2]] - P0[F0[:, 0]])
tone, lab, hexs = paint(P0, N0, U0, F0, np.where(np.isin(S0, GONE), 200, S0), PIC, BAG, LIDS); print('his own colors', hexs); H = 2560          # the picture: 2048 of his, below it a cell for his eyes

class Piece:
    def __init__(s, P, N, U, F, tag=None): s.P, s.N, s.U, s.F = np.array(P, float), np.array(N, float), np.array(U, float), np.array(F, int); s.tag = np.full(len(s.P), -1) if tag is None else tag
    def part(s, keep): F = s.F[keep]; used, i = np.unique(F, return_inverse=True); return Piece(s.P[used], s.N[used], s.U[used], i.reshape(-1, 3), s.tag[used])
    def light(s): fn = np.cross(s.P[s.F[:, 1]] - s.P[s.F[:, 0]], s.P[s.F[:, 2]] - s.P[s.F[:, 0]]); _, j = np.unique(np.round(s.P, 5), axis=0, return_inverse=True); j = j.ravel(); A = np.zeros((j.max() + 1, 3)); [np.add.at(A, j[s.F[:, k]], fn) for k in range(3)]; s.N = unit(A[j]); return s
def join(*ps): o = np.cumsum([0] + [len(p.P) for p in ps[:-1]]); return Piece(np.vstack([p.P for p in ps]), np.vstack([p.N for p in ps]), np.vstack([p.U for p in ps]), np.vstack([p.F + k for p, k in zip(ps, o)]), np.concatenate([p.tag for p in ps]))
def new(*s): keep = np.isin(S0, s); g = np.full(len(P0), -1); g[F0[keep].ravel()] = np.repeat(S0[keep], 3); return Piece(P0, N0, U0 * [1, 2048 / H], F0, g).part(keep)
tree = lambda *ps: trees(np.vstack([p.P for p in ps]), np.vstack([p.F + k for p, k in zip(ps, np.cumsum([0] + [len(p.P) for p in ps[:-1]]))]))
def spot(part, lo=.3, hi=.8):          # a place in the picture with just this part, not too dark and not too light
    from scipy.ndimage import distance_transform_edt as edt
    m = (lab == PART[part]) & (tone.mean(2) > lo * 255) & (tone.mean(2) < hi * 255); d = edt(m); y, x = np.unravel_index(d.argmax(), d.shape); return np.array([(x + .5) / 2048, (y + .5) / H])

# ---------------------------------------------------------------- eyeballs, lids, brows
def ball(s, reach=1.05, rings=8, n=24, r=R_):
    V, UV, F = [], [], []
    for j in range(rings + 1):
        for i in range(n): a, t = reach * j / rings, 2 * np.pi * i / n; d = np.array([np.sin(a) * np.cos(t), np.sin(a) * np.sin(t), np.cos(a)]); V.append(EYE * [s, 1, 1] + r * d); q = .5 + .5 * j / rings * np.array([np.cos(t), -np.sin(t)]); UV.append([q[0] * 512 / 2048, (2048 + q[1] * 512) / H])
    for j in range(rings):
        for i in range(n): a, b_ = j * n + i, j * n + (i + 1) % n; F += ([[a, a + n, b_ + n]] + ([[a, b_ + n, b_]] if j else []))
    V = np.array(V); return Piece(V, unit(V - EYE * [s, 1, 1]), UV, F, np.full(len(V), 90))
SKIN = spot('skin', .72, .80)
def lid(s, up):          # a piece of a slightly larger ball from the upper lid down over the whole opening. Its corners hang under the upper lid, so it comes down when x_lids gets tall
    r = R_ + .0005; x0, x1 = up[0][0, 0], up[0][-1, 0]; V, F = [], []; n, m_ = 13, 8; w = (x1 - x0) * .04; xs = np.linspace(x0 - w, x1 + w, n); top = np.interp(xs, up[0][:, 0], up[0][:, 1]) + .0006; bot = np.interp(xs, up[1][:, 0], up[1][:, 1]) - .0012
    for j in range(m_):
        for i in range(n): y = top[i] + (bot[i] - top[i]) * j / (m_ - 1); d = r * r - (xs[i] - s * EYE[0]) ** 2 - (y - EYE[1]) ** 2; V.append([xs[i], y, EYE[2] + max(d, 1e-6) ** .5])
    for j in range(m_ - 1):
        for i in range(n - 1): a = j * n + i; F += [[a, a + n, a + 1], [a + 1, a + n, a + n + 1]]
    V = np.array(V); U = np.tile(SKIN, (len(V), 1)); U[-n:] = spot('skin', .15, .42); return Piece(V, unit(V - EYE * [s, 1, 1]), U, F, np.full(len(V), 60))
# a few corners of his face lie on somebody else's spot in the picture (a green dot beside his eye): plain skin
bad = []
for j, t in enumerate(F0[S0 == HEAD]):
    q = P0[t].mean(0)
    if q[2] > .06 and 1.57 < q[1] < 1.63 and not BAG[ids[j]]: w = (U0[t].mean(0) * 2048).astype(int).clip(0, 2047); bad += [j] if lab[w[1], w[0]] not in (PART['skin'], PART['hair']) else []
print('corners with a wrong color', len(bad))
eyes = join(ball(1), ball(-1)); lids = join(lid(1, LIDS[0]), lid(-1, LIDS[1]))
br = new(29); c = br.P.mean(0); br.P = c + (br.P - c) * [1.10, 1.22, 1.25] + [-.001, .0035, .0006]; bl = Piece(br.P * [-1, 1, 1], br.N * [-1, 1, 1], br.U, br.F[:, ::-1], br.tag); brows = join(br, bl)

# ---------------------------------------------------------------- the sweater had no back: a lining from edge to edge, close behind the vest
sweater, vest = new(1), new(6, 8, 13, 42, 48, 12, 15, 21, 24, 26, 50, 54); vt = tree(new(6))
t = WELD[F0[S0 == 1]]; e = np.sort(np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); q, k = np.unique(e, axis=0, return_counts=True); e = q[k == 1]; g = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(u),) * 2), False)[1]; L = [np.unique(e[g[e[:, 0]] == k]) for k in np.unique(g[e[:, 0]])]; L = max((l for l in L if u[l][:, 1].max() > 1.3), key=len)
ring = {}; [ring.setdefault(a, []).append(b_) for a, b_ in np.vstack([e, e[:, ::-1]])]; way = [L[0]]
while len(way) < len(L): nx = [w for w in ring[way[-1]] if w not in way[-2:] and w in L]; way.append(nx[0]) if nx and nx[0] != way[0] else None; assert nx, 'the edge of the sweater is broken'
P_ = u[way]; top = max(range(len(P_)), key=lambda i: P_[i][1] - 3 * abs(P_[i][0])); low = min(range(len(P_)), key=lambda i: P_[i][1] + 3 * abs(P_[i][0])); n = len(P_); a = [P_[(low + i) % n] for i in range((top - low) % n + 1)]; b_ = [P_[(low - i) % n] for i in range((low - top) % n + 1)]
def even(p, k): p = np.array(p); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; return np.stack([np.interp(np.linspace(0, d[-1], k), d, p[:, i]) for i in range(3)], 1)
A, B = even(a, 26), even(b_, 26); V, F = [], []; COL = 13
for p, q in zip(A, B):
    for j in range(COL):
        s = j / (COL - 1); v = p + (q - p) * s; h = vt.ray_cast(Vector((v[0], v[1], -.02)), Vector((0, 0, -1)), .4)
        if h[0] is not None: k = np.clip(min(s, 1 - s) * 5, 0, 1); v[2] += (min(v[2], h[0][2] + .013) - v[2]) * k
        V.append(v)
for i in range(25):
    for j in range(COL - 1): a = i * COL + j; F += [[a, a + 1, a + COL], [a + 1, a + COL + 1, a + COL]]
lining = Piece(V, np.zeros((len(V), 3)), np.tile(spot('shirt', .4, .55), (len(V), 1)), F, np.full(len(V), 51)).light()
if lining.N[:, 2].mean() > 0: lining.F = lining.F[:, ::-1]; lining.light()

# ---------------------------------------------------------------- what nobody can ever see is gone (arms may move, so everything within 3 cm of something seen stays)
def hidden(ps, reach, also=()):
    t = tree(*ps, *also); r = np.random.default_rng(3); D = unit(r.normal(size=(90, 3))); D = D[D[:, 1] > -.8]; out = []
    for p, far in zip(ps, reach):
        m = p.P[p.F].mean(1); n_ = unit(np.cross(p.P[p.F[:, 1]] - p.P[p.F[:, 0]], p.P[p.F[:, 2]] - p.P[p.F[:, 0]])); s = np.array([any(t.ray_cast(Vector(a + b_ * 6e-4), Vector(d), 3)[0] is None for d in D if d @ b_ > .05) for a, b_ in zip(m, n_)]); d, _ = cKDTree(m[s]).query(m); out.append(p.part(s | (d < far)))
    return out
head, beard, hat, lures, arms, trousers, boots, belt, rope = new(HEAD), new(BEARD), new(HAT, *CLIPS), new(*[k for k in LURES if k not in GONE]), new(0, 55), new(4, 5, 39), new(2, 43, 3, 41, 7, 10, 11, 51, 53), new(9, 34), new(31, 35)
for j in bad: n = len(head.P); t = head.F[j]; head = Piece(np.vstack([head.P, head.P[t]]), np.vstack([head.N, head.N[t]]), np.vstack([head.U, np.tile(SKIN, (3, 1))]), head.F, np.r_[head.tag, head.tag[t]]); head.F[j] = [n, n + 1, n + 2]
n0 = [len(p.F) for p in (beard, vest, sweater, arms, trousers, boots, belt)]; beard, vest, sweater, arms, trousers, boots, belt = hidden([beard, vest, sweater, arms, trousers, boots, belt], [.012, .020, .045, .035, .035, .02, .02], [head, rope, lining]); print('unseen triangles gone', sum(n0) - sum(len(p.F) for p in (beard, vest, sweater, arms, trousers, boots, belt)))
k = smooth(1.492, 1.484, head.P[:, 1]) * smooth(1.440, 1.455, head.P[:, 1]) * smooth(.045, .065, head.P[:, 2]); head.P -= head.N * (.006 * k)[:, None]          # his chin stays well inside the beard when he talks
wear = dict(body=head, eyes=eyes, brows=brows, lids=lids, beard=beard, hat=hat, lures=lures, sweater=sweater, lining=lining, vest=vest, arms=arms, trousers=trousers, boots=boots, belt=belt, rope=rope)

# ---------------------------------------------------------------- bones: the same as all background people have, set into this body
at = {'spine_01': (0, 1.020, -.022), 'spine_02': (0, 1.130, -.022), 'spine_03': (0, 1.265, -.034), 'neck_01': (0, 1.452, -.055), 'Head': (0, 1.520, -.030), 'clavicle_l': (.022, 1.405, -.010), 'upperarm_l': (.196, 1.370, -.068), 'lowerarm_l': (.300, 1.145, -.070), 'hand_l': (.400, .945, .005),
      'thigh_l': (.110, .880, -.035), 'calf_l': (.142, .490, -.022), 'foot_l': (.165, .105, -.075), 'ball_l': (.205, .030, .060), 'x_lids': (0, 1.6037, .08), 'x_jaw': (0, 1.535, .000), 'x_mouth': (0, 1.513, .11), 'x_nose': (0, 1.562, .125), 'x_brow': (0, 1.628, .11), 'x_rope': (0, .936, .186)}
at['x_lids'] = (0, max(l[0][:, 1].max() for l in LIDS) + .0004, .08)
END = {'Head': (0, 1.72, -.02), 'ball_l': (.225, .012, .150), 'hand_l': (.436, .860, .030)}
fa = np.unique(WELD[F0[S0 == 55]]); ix = np.full(len(u), -1); ix[fa] = np.arange(len(fa)); uh = u[fa]; T = ix[WELD[F0[S0 == 55]]]; E_ = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); gr = coo_matrix((np.linalg.norm(uh[E_[:, 0]] - uh[E_[:, 1]], axis=1), (E_[:, 0], E_[:, 1])), (len(uh),) * 2).tocsr()
def tip(z0, z1, thumb=False): m = (uh[:, 2] > z0) & (uh[:, 2] < z1) & ((uh[:, 0] < .398) if thumb else (uh[:, 0] > .398)) & (uh[:, 1] < .87); q = uh[m]; return q[q[:, 1].argmin()]
TIPS = {'thumb': tip(-.1, .2, True), 'pinky': tip(-.03, .002), 'ring': tip(.008, .032), 'middle': tip(.045, .066), 'index': tip(.074, .11)}; print('fingertips', {k: v.round(3).tolist() for k, v in TIPS.items()})          # fingers: the way from the tip back along the skin
LONG = {'thumb': (.027, .056, .092), 'pinky': (.021, .043, .074), 'ring': (.025, .051, .088), 'middle': (.026, .054, .094), 'index': (.025, .051, .090)}
dist = np.stack([dijkstra(gr, False, int(np.argmin(np.linalg.norm(uh - t, axis=1)))) for t in TIPS.values()], 1); first = dist.argmin(1)
for i, (f, Lf) in enumerate(LONG.items()):
    mine = first == i; pts = []
    for a in Lf[:2]:
        w = .007; q = uh[mine & (np.abs(dist[:, i] - a) < w)]
        while len(q) < 5: w += .003; q = uh[mine & (np.abs(dist[:, i] - a) < w)]
        pts.append((q.min(0) + q.max(0)) / 2)
    base = pts[1] + unit(unit(pts[1] - pts[0]) * .6 + .4 * unit(np.array(at['hand_l']) - pts[1])) * (Lf[2] - Lf[1]); at[f + '_03_l'], at[f + '_02_l'], at[f + '_01_l'], END[f + '_03_l'] = pts[0], pts[1], base, np.array(TIPS[f])
for k in [k for k in at if k.endswith('_l')]: at[k[:-1] + 'r'] = np.array(at[k]) * [-1, 1, 1]
for k in [k for k in END if k.endswith('_l')]: END[k[:-1] + 'r'] = np.array(END[k]) * [-1, 1, 1]
at = {k: np.array(v, float) for k, v in at.items()}; X = ['x_lids', 'x_jaw', 'x_mouth', 'x_nose', 'x_brow', 'x_rope']
names = ['root', 'pelvis'] + [b for b in REF['bones'] if b not in ('root', 'pelvis')] + X; PAR = {b: REF['bones'][b][0] for b in names if b in REF['bones']}; PAR.update(root=None, x_lids='Head', x_jaw='Head', x_mouth='x_jaw', x_nose='Head', x_brow='Head', x_rope='pelvis')
deep = lambda b: 0 if PAR[b] is None else 1 + deep(PAR[b]); names.sort(key=deep); NEXT = {'pelvis': 'spine_01', 'spine_01': 'spine_02', 'spine_02': 'spine_03', 'spine_03': 'neck_01', 'neck_01': 'Head'}
for s in 'lr': NEXT.update({f'clavicle_{s}': f'upperarm_{s}', f'upperarm_{s}': f'lowerarm_{s}', f'lowerarm_{s}': f'hand_{s}', f'thigh_{s}': f'calf_{s}', f'calf_{s}': f'foot_{s}', f'foot_{s}': f'ball_{s}', **{f'{f}_0{i}_{s}': f'{f}_0{i + 1}_{s}' for f in LONG for i in (1, 2)}})
def swing(a, b): a, b = unit(a), unit(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def quat(q): x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def bind(pelvis):
    at['pelvis'] = np.array(pelvis); W = {}
    for b in names:
        R = np.eye(3); p = at.get(b, np.zeros(3))
        if b == 'root': R = np.array(REF['bones']['root'][1]).reshape(4, 4)[:3, :3]
        elif b not in X: M0 = np.array(REF['bones'][b][1]).reshape(4, 4); to = END[b] if b in END else at[NEXT[b]]; R = M0[:3, :3] if b == 'pelvis' else swing(M0[:3, 1], np.array(to) - p) @ M0[:3, :3]          # y runs along every bone
        M = np.eye(4); M[:3, :3] = R; M[:3, 3] = p; W[b] = M
    return W
def ankle(W, k):          # how high his ankles are when he stands
    P_ = {}
    for b in names:
        L = W[b].copy() if PAR[b] is None else np.linalg.inv(W[PAR[b]]) @ W[b]
        if b in REF['stand']: L[:3, :3] = quat(REF['stand'][b])
        if b == 'pelvis': L[:3, 3] = np.array(REF['standHips']) * k
        P_[b] = L if PAR[b] is None else P_[PAR[b]] @ L
    return min(P_['foot_l'][1, 3], P_['foot_r'][1, 3])
W = bind((0, at['thigh_l'][1] - .015, -.04)); HIPS = 1.0
for _ in range(20): HIPS += at['foot_l'][1] + .002 - ankle(W, HIPS)
print('hips', round(HIPS, 3))

# ---------------------------------------------------------------- where the arm begins on the sweater: fixed on the sleeve and on the body, and spread evenly over the cloth between them
su, si = np.unique(np.round(sweater.P, 5), axis=0, return_inverse=True); si = si.ravel(); sf = si[sweater.F]; sn = np.zeros((len(su), 3)); [np.add.at(sn, sf[:, k], np.cross(su[sf[:, 1]] - su[sf[:, 0]], su[sf[:, 2]] - su[sf[:, 0]])) for k in range(3)]; sn = unit(sn); s_ = np.where(su[:, 0] >= 0, 1, -1); q = su * np.stack([s_, 0 * s_ + 1, 0 * s_ + 1], 1); nx = sn[:, 0] * s_
sh, el = at['upperarm_l'], at['lowerarm_l']; along = (q - sh) @ unit(el - sh); axis = sh[0] + (sh[1] - q[:, 1]) / (sh[1] - el[1]) * (el[0] - sh[0]); dx = q[:, 0] - axis
one = ((along > .075) & (dx > -.030)) | ((along > .100) & (nx < -.25) & (q[:, 0] > .185)) | (q[:, 0] > .255); none = ((q[:, 0] < .150) | ((nx > .35) & (q[:, 0] < .222) & (dx < -.045) & (q[:, 1] < 1.25)) | (q[:, 1] < 1.00)) & ~one
E_ = np.vstack([sf[:, [0, 1]], sf[:, [1, 2]], sf[:, [2, 0]]]); w = 1 / np.maximum(np.linalg.norm(su[E_[:, 0]] - su[E_[:, 1]], axis=1), 1e-4); Ad = coo_matrix((np.r_[w, w], (np.r_[E_[:, 0], E_[:, 1]], np.r_[E_[:, 1], E_[:, 0]])), (len(su),) * 2).tocsr(); fix = one | none; free = ~fix; Lp = diags(np.asarray(Ad.sum(1)).ravel() + 1e-9) - Ad; ARM = one.astype(float); ARM[free] = spsolve(Lp[free][:, free].tocsc(), -Lp[free][:, fix] @ ARM[fix]); ARM = np.clip(ARM, 0, 1) * smooth(.004, .062, cKDTree(even(P_, 400)).query(su)[0]); ARM = ARM[si]          # along the open back the cloth stays tucked under the vest
print('sleeve', one.sum(), 'body', none.sum(), 'between', free.sum())
hu = np.unique(np.round(head.P, 5), axis=0); hi = np.unique(np.round(head.P, 5), axis=0, return_inverse=True)[1].ravel()[head.F]; E_ = np.vstack([hi[:, [0, 1]], hi[:, [1, 2]], hi[:, [2, 0]]]); hg = coo_matrix((np.linalg.norm(hu[E_[:, 0]] - hu[E_[:, 1]], axis=1) + 1e-7, (E_[:, 0], E_[:, 1])), (len(hu),) * 2).tocsr()
far = lambda m: dijkstra(hg, False, np.where(m)[0], min_only=True); ahead = (np.abs(hu[:, 0]) < .034) & (hu[:, 2] > .095); BELOW = far(ahead & (hu[:, 1] > 1.495) & (hu[:, 1] < 1.508)) < far(ahead & (hu[:, 1] > 1.521) & (hu[:, 1] < 1.535)); HEADS = cKDTree(hu)          # which lip a corner belongs to: the way along the skin is shorter from the chin or from under the nose

# ---------------------------------------------------------------- who follows which bone
I = {b: i for i, b in enumerate(names)}
def follow(name, pc):
    P = pc.P; x, y, z = P.T; ax = np.abs(x); w = np.zeros((len(P), len(names))); side = [('l', x > 0), ('r', x <= 0)]
    def give(where, amount, to):          # take this share away from everything and give it to somebody else
        a = np.where(where, amount, 0); w[:] *= (1 - a)[:, None]
        for b, k in to: w[:, I[b]] += a * k
    def trunk_(neck=1, clav=.30, lift=.2):
        t = lambda j, h: smooth(at[j][1] - h, at[j][1] + h, y); a, b_, c_ = t('spine_01', .06), t('spine_02', .06), t('spine_03', .065); nk_ = neck * smooth(1.425, 1.490, y + .35 * z); hd = smooth(1.470, 1.515, y + .7 * np.maximum(z, 0))
        for b, v in (('pelvis', 1 - a), ('spine_01', a * (1 - b_)), ('spine_02', b_ * (1 - c_)), ('spine_03', c_ * (1 - nk_)), ('neck_01', nk_ * (1 - hd)), ('Head', nk_ * hd)): w[:, I[b]] = v
        for s, me in side: give(me & (y > 1.2) & (y < 1.5), clav * smooth(.100, .190, ax) * smooth(1.26, 1.38, y), [('clavicle_' + s, 1 - lift), ('upperarm_' + s, lift)])
    def legs():
        r = 1 / (1 + np.exp(x / .016)); a = smooth(.955, .790, y); w[:] *= (1 - a)[:, None]; w[:, I['thigh_l']] += a * (1 - r); w[:, I['thigh_r']] += a * r
        for s in 'lr': k = smooth(at['calf_l'][1] + .065, at['calf_l'][1] - .065, y); t = w[:, I['thigh_' + s]].copy(); w[:, I['thigh_' + s]] = t * (1 - k); w[:, I['calf_' + s]] += t * k
    if name in ('body', 'sweater', 'lining', 'vest', 'belt', 'trousers'):
        trunk_({'body': 1, 'sweater': .45, 'lining': .45}.get(name, 0), *((.42, .35) if name == 'vest' else (.30, .2)))
        if name == 'trousers': legs()
        if name in ('sweater', 'vest', 'belt'): r = 1 / (1 + np.exp(x / .03)); a = .35 * smooth(.96, .86, y); w[:] *= (1 - a)[:, None]; w[:, I['thigh_l']] += a * (1 - r); w[:, I['thigh_r']] += a * r
    if name == 'sweater':
        for s, me in side:
            sh, el, ha = at['upperarm_' + s], at['lowerarm_' + s], at['hand_' + s]; k0 = smooth(0, 1, ARM) * smooth(-.085, .040, (P - sh) @ unit(el - sh)); k0 = np.maximum(k0, ARM ** 2 * smooth(.02, .08, (P - sh) @ unit(el - sh))); d = unit(unit(el - sh) + unit(ha - el)); k1 = smooth(-.055, .055, (P - el) @ d)
            give(me, k0, [('upperarm_' + s, 1)]); t = w[:, I['upperarm_' + s]].copy(); w[:, I['upperarm_' + s]] = np.where(me, t * (1 - k1), t); w[:, I['lowerarm_' + s]] += np.where(me, t * k1, 0)
    if name == 'arms':
        for s, me in side:
            sh, el, ha = at['upperarm_' + s], at['lowerarm_' + s], at['hand_' + s]; d = unit(unit(el - sh) + unit(ha - el)); k1 = smooth(-.055, .055, (P - el) @ d); k2 = smooth(-.030, .028, (P - ha) @ unit(ha - el)); w[me, I['upperarm_' + s]] = (1 - k1)[me]; w[me, I['lowerarm_' + s]] = (k1 * (1 - k2))[me]; w[me, I['hand_' + s]] = (k1 * k2)[me]
            Q = P[me] * [1 if s == 'l' else -1, 1, 1]; near = cKDTree(uh).query(Q)[1]; dd, f1 = dist[near], first[near]; rows = np.where(me)[0]
            for i, (f, Lf) in enumerate(LONG.items()):
                r = rows[f1 == i]; e = dd[f1 == i, i]; j1, j2, j3 = smooth(Lf[2] + .008, Lf[2] - .014, e), smooth(Lf[1] + .008, Lf[1] - .008, e), smooth(Lf[0] + .007, Lf[0] - .007, e); w[r] *= (1 - j1)[:, None]
                for b, v in ((1, j1 * (1 - j2)), (2, j1 * j2 * (1 - j3)), (3, j1 * j2 * j3)): w[r, I[f'{f}_0{b}_{s}']] += v
    if name == 'boots':
        for s, me in side: k = smooth(.165, .085, y); f = smooth(.030, .085, z) * smooth(.12, .08, y); w[me, I['calf_' + s]] = (1 - k)[me]; w[me, I['foot_' + s]] = (k * (1 - f))[me]; w[me, I['ball_' + s]] = (k * f)[me]
    if name in ('eyes', 'brows', 'lids', 'beard', 'hat', 'lures'): w[:, I['Head']] = 1
    if name == 'lids': w[:] = 0; w[:, I['x_lids']] = 1
    if name == 'brows': w[:] = 0; w[:, I['x_brow']] = 1
    if name == 'rope': k = smooth(.945, .915, y); w[:, I['pelvis']] = 1 - k; w[:, I['x_rope']] = k
    if name in ('body', 'beard'):
        low = y < 1.508; near = name == 'body' and (y > 1.47) & (y < 1.55) & (z > .045) & (ax < .065); low = np.where(near, BELOW[HEADS.query(P)[1]], low) if name == 'body' else low; face = (z > .02) & (y > 1.40) & (w[:, I['Head']] > .2 if name == 'body' else True)
        give(face & (y < 1.55), smooth(1.560, 1.505, y) * smooth(.0, .05, z), [('x_jaw', 1)])
        give(face & low, np.where(z > .05, 1, 0) * np.clip(1 - (ax / .046) ** 2, 0, 1) ** .6 * smooth(1.425, 1.490, y), [('x_mouth', 1)])
        if name == 'body': give(z > .09, .9 * np.exp(-((y - 1.562) / .024) ** 2 - (x / .024) ** 2) * smooth(.105, .128, z), [('x_nose', 1)])
    w = np.maximum(w, 0); K = np.argsort(-w, 1)[:, :4]; v = np.take_along_axis(w, K, 1); v[v < .01] = 0; bad = v.sum(1) < .5
    if bad.any(): print('!!', name, 'corners without a bone', bad.sum())
    v /= v.sum(1, keepdims=True); K[v == 0] = 0; return K.astype(np.uint8), v.astype(np.float32)

# ---------------------------------------------------------------- the picture: his own on top, his eye in the first cell below
ey, ep = eye_cell(); sheet = np.full((H, 2048, 3), 120, np.uint8); parts = np.full((H, 2048), PART['skin'], np.uint8); sheet[:2048] = tone; parts[:2048] = lab; sheet[2048:, :512] = ey; parts[2048:, :512] = ep
Image.fromarray(sheet).save(RAW / 'wendell.png'); Image.fromarray(parts).save(RAW / 'wendell_parts.png'); (RAW / 'colors.json').write_text(json.dumps(hexs))

# ---------------------------------------------------------------- write
def rot(M):          # 4 x 4 to a quaternion
    from mathutils import Matrix
    q = Matrix([[float(v) for v in r[:3]] for r in M[:3]]).to_quaternion(); return [q.x, q.y, q.z, q.w]
P, N, UV, JN, WT, F, RANGE = [], [], [], [], [], [], {}; o = i0 = 0
for k, pc in wear.items():
    a, v = follow(k, pc); P.append(pc.P); N.append(unit(pc.N)); UV.append(pc.U); JN.append(a); WT.append(v); F.append(pc.F + o); o += len(pc.P); RANGE[k] = [i0, len(pc.F) * 3]; i0 += len(pc.F) * 3
print({k: v[1] // 3 for k, v in RANGE.items()}, 'all', i0 // 3)
chunks, views, accs = [], [], []; pos = 0
def put(a, typ, comp, mm=False):
    global pos; a = np.ascontiguousarray(a); raw = a.tobytes(); raw += b'\0' * (-len(raw) % 4); views.append(dict(buffer=0, byteOffset=pos, byteLength=len(raw))); pos += len(raw); chunks.append(raw); d = dict(bufferView=len(views) - 1, componentType=comp, count=len(a), type=typ)
    if mm: d.update(min=a.min(0).tolist(), max=a.max(0).tolist())
    accs.append(d); return len(accs) - 1
f4 = lambda l: np.vstack(l).astype('<f4'); prim = dict(attributes=dict(POSITION=put(f4(P), 'VEC3', 5126, True), NORMAL=put(f4(N), 'VEC3', 5126), TEXCOORD_0=put(f4(UV), 'VEC2', 5126), JOINTS_0=put(np.vstack(JN), 'VEC4', 5121), WEIGHTS_0=put(f4(WT), 'VEC4', 5126)), indices=put(np.vstack(F).astype('<u4').ravel(), 'SCALAR', 5125), material=0)
ibm = put(np.stack([np.linalg.inv(W[b]).T for b in names]).astype('<f4').reshape(-1, 16), 'MAT4', 5126); nodes = [dict(name='rig', children=[1, len(names) + 1], extras=dict(tall=1))]
for b in names:
    L = W[b] if PAR[b] is None else np.linalg.inv(W[PAR[b]]) @ W[b]; d = dict(name=b, translation=[float(v) for v in L[:3, 3]], rotation=rot(L)); ch = [i + 1 for i, k in enumerate(names) if PAR[k] == b]
    if ch: d['children'] = ch
    if b == 'pelvis': d['extras'] = dict(hips=round(HIPS, 4))
    nodes.append(d)
nodes.append(dict(name='wendell', mesh=0, skin=0, extras=dict(wear=RANGE)))
g = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[0])], nodes=nodes, meshes=[dict(name='wendell', primitives=[prim])], skins=[dict(joints=list(range(1, len(names) + 1)), inverseBindMatrices=ibm, skeleton=1)], materials=[dict(name='cloth', doubleSided=True)], accessors=accs, bufferViews=views, buffers=[dict(byteLength=pos)])
js = json.dumps(g).encode(); js += b' ' * (-len(js) % 4); bn = b''.join(chunks); (RAW / 'wendell.glb').write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(bn)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bn), b'BIN\0') + bn)
