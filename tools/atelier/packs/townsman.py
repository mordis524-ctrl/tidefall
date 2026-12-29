"""THE TOWNSMAN: one body, many townspeople. Sculpted by ChatGPT (Dec 29), original: branch `originals`, people/townsman/Townsman.glb.
   python3 tools/atelier/packs/townsman.py <Townsman.glb> <raw folder>      needs numpy, Pillow, bpy (only for its mathutils)
   then: node tools/atelier/packs/townsman.mjs <raw folder> <folder that holds node_modules>
What it does: mends the sculpt (collar, chin, swept hair, vest at the back), throws away what clothes hide, puts both paint sheets into one, takes the colors out
(light and dark only, the colors are data: js/data/packPeople.js), and gives him the same bones as all background people, so every move and pose of js/packs and js/town fits.
Six more bones: x_eyes (blink), x_mouth (talk), x_jaw, x_nose, x_brow (another face from the same head).
All pieces lie in ONE mesh; which corners belong to which piece stands in the node's extras `wear`. A townsman is a list of pieces."""
import sys, json, struct, io
from pathlib import Path
import numpy as np
from PIL import Image
import bpy  # brings mathutils along
from mathutils import Vector
from mathutils.bvhtree import BVHTree
SRC, RAW = sys.argv[1], Path(sys.argv[2]); HERE = Path(__file__).resolve().parent; RAW.mkdir(exist_ok=True, parents=True)
def smooth(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)

# ---------------------------------------------------------------- read
b = Path(SRC).read_bytes(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); BIN = b[28 + n:]
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    return np.frombuffer(BIN, {5126: '<f4', 5123: '<u2', 5125: '<u4'}[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
def picture(i): v = J['bufferViews'][J['images'][i]['bufferView']]; return np.asarray(Image.open(io.BytesIO(BIN[v.get('byteOffset', 0):][:v['byteLength']])).convert('RGB')).astype(float) / 255
def shells(P, F):
    u, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); par = np.arange(len(u)); T = inv.ravel()[F]
    def find(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    for t in T:
        a = [find(k) for k in t]; m = min(a)
        for k in a: par[k] = m
    root = np.array([find(i) for i in range(len(u))]); return np.unique(root, return_inverse=True)[1][T[:, 0]]          # numbered in the order of x, like the lists below
class Piece:
    def __init__(s, P, N, U, F, sheet, S=None): s.P, s.N, s.U, s.F, s.sheet = np.array(P, float), np.array(N, float), np.array(U, float), np.array(F, int), sheet; s.S = shells(s.P, s.F) if S is None else S
    def part(s, keep):          # a new piece out of some triangles
        F = s.F[keep]; used, inv = np.unique(F, return_inverse=True); return Piece(s.P[used], s.N[used], s.U[used], inv.reshape(-1, 3), s.sheet, s.S[keep])
    def vs(s, shells): return np.unique(s.F[np.isin(s.S, shells)])
    def bend(s, f, where=None):          # move corners by a rule for places, the light goes along
        i = np.arange(len(s.P)) if where is None else where; p = s.P[i]; e = 1e-4; q = f(p); D = np.stack([(f(p + np.eye(3)[k] * e) - q) / e for k in range(3)], -1); s.N[i] = unit(np.einsum('nji,nj->ni', np.linalg.inv(D + np.eye(3) * 1e-9), s.N[i])); s.P[i] = q
G = {}
for nd in J['nodes']:
    p = J['meshes'][nd['mesh']]['primitives'][0]; at = p['attributes']; G[nd['name'][:2]] = Piece(acc(at['POSITION']), acc(at['NORMAL']), acc(at['TEXCOORD_0']), acc(p['indices']).reshape(-1, 3), p['material'])
tree = lambda *ps: BVHTree.FromPolygons([tuple(v) for p in ps for v in p.P], [tuple(int(i) + o for i in t) for p, o in zip(ps, np.cumsum([0] + [len(p.P) for p in ps[:-1]])) for t in p.F])

# ---------------------------------------------------------------- mend the sculpt
# chin: it was cut off straight from the lower lip down. Now it comes forward, with a hollow under the lip
def chin(p):
    x, y, z = p.T; f = smooth(.03, .08, z); g = lambda cy, wy, wx: np.exp(-((y - cy) / wy) ** 2 - (x / wx) ** 2) * f
    return p + np.stack([0 * x, -.004 * g(1.452, .014, .034), .0112 * g(1.4635, .0145, .034) - .0035 * g(1.4885, .006, .028)], 1)
for k in ('01', '10', '11'): G[k].bend(chin, np.where(G[k].P[:, 1] > 1.36)[0])
# the neck is a little stronger, and the collar lies closer to it
neck = G['01'].vs([2]); T0 = G['01'].P[neck]
def necks(p): x, y, z = p.T; k = 1 + .09 * smooth(1.37, 1.43, y); return np.stack([x * k, y, z * k], 1)
G['01'].bend(necks, neck); nk = tree(G['01'].part(G['01'].S == 2))
def radius(p):
    out = np.full(len(p), .06)
    for i, q in enumerate(p):
        d = Vector((q[0], 0, q[2])); d.normalize(); h = nk.ray_cast(Vector((0, min(q[1], 1.50), 0)) + d * .2, -d); out[i] = .2 - h[3] if h[0] is not None else .06
    return out
def closer(share, a, b):
    def f(p): r = np.hypot(p[:, 0], p[:, 2]); rn = radius(p) + .004; k = smooth(a, b, p[:, 1]); want = np.where(r > rn, rn + (r - rn) * share, r); s = 1 + (want / np.maximum(r, 1e-6) - 1) * k; return p * np.stack([s, np.ones_like(s), s], 1)
    return f
shirt = G['02']; inner = shirt.vs([2, 3, 4, 7]); shirt.bend(closer(.45, 1.365, 1.425), inner); G['03'].bend(closer(.62, 1.385, 1.45), G['03'].vs([0]))
# the shirt never looks through the vest
vest = G['03']; vt = tree(vest.part(vest.S == 0)); sb = shirt.vs([2])
for i in sb:
    p, m = shirt.P[i], unit(np.array([shirt.P[i][0], 0, shirt.P[i][2]]))
    if p[1] > 1.425 or p[2] > .02 and abs(p[0]) < .13: continue
    h = vt.ray_cast(Vector(p + m * .05), Vector(-m), .09)
    if h[0] is not None and .05 - h[3] < .007: shirt.P[i] = p + m * (.05 - h[3] - .007)
low = [i for i in shirt.vs([4]) if shirt.P[i][1] < 1.42 and shirt.P[i][2] < .01]; shirt.P[low, 1] -= .012          # at the back one saw skin under the collar
# and the points of the collar lie on the vest, not in it
for i in shirt.vs([3, 7]):
    p, m = shirt.P[i], unit(np.array([shirt.P[i][0] * 2, .35 * abs(shirt.P[i][0]) + .03, .12])); h = vt.ray_cast(Vector(p + m * .05), Vector(-m), .075)
    if h[0] is not None and p[1] < 1.435 and .05 - h[3] > -.009: shirt.P[i] = p + m * (.05 - h[3] + .009)
# scarf: a little wider at the bottom, so vest and shirt stay under it
G['17'].bend(lambda p: p * np.stack([1 + .05 * smooth(1.44, 1.38, p[:, 1]), np.ones(len(p)), 1 + .05 * smooth(1.44, 1.38, p[:, 1])], 1), G['17'].vs([1]))

# swept hair: the cap stays, every strand is new. Side parting on his left, combed over to his right and back
cap = G['09'].part(G['09'].S == 5); ct = tree(cap); C = np.array([0, 1.612, -.012])
def on(d, up): d = unit(d); h = ct.ray_cast(Vector(C + d * .3), Vector(-d)); r = .3 - h[3] if h[0] is not None else .1; return C + d * (r + up)
def strand(A, M, E, wide, thick, lift, lay=.002, seg=8, tip=.10, start=.45):
    A, M, E = map(lambda v: unit(np.array(v, float)), (A, M, E)); t = np.linspace(0, 1, seg + 1); path = np.array([on((1 - k) ** 2 * A + 2 * k * (1 - k) * M + k * k * E, lay + lift * np.sin(np.pi * min(1, k * 1.08)) ** 1.2) for k in t])
    way = unit(np.gradient(path, axis=0)); out = unit(path - C); side = unit(np.cross(way, out)); out = np.cross(side, way); V, F, U = [], [], []
    sec = [(-1, -.25), (-.62, .62), (0, 1), (.62, .62), (1, -.25)]
    for i, k in enumerate(t):
        w = wide * (start + (1 - start) * np.sin(min(1, k / .4) * np.pi / 2)) * (1 - (1 - tip) * smooth(.52, 1, k) ** 1.15); h = thick * (.35 + .65 * np.sin(min(1, k / .3) * np.pi / 2)) * (1 - .8 * smooth(.6, 1, k))
        for j, (x, y) in enumerate(sec): V.append(path[i] + side[i] * x * w + out[i] * y * h); U.append((.262 + .225 * j / 4, .012 + .226 * k))
    for i in range(seg):
        for j in range(5):
            q = [i * 5 + j, i * 5 + (j + 1) % 5, (i + 1) * 5 + (j + 1) % 5, (i + 1) * 5 + j]; F += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
    o = seg * 5; F += [(o, o + 1, o + 2), (o, o + 2, o + 3), (o, o + 3, o + 4)]; V, F = np.array(V), np.array(F); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    if (fn * (V[F].mean(1) - path.mean(0))).sum() < 0: F = F[:, ::-1]; fn = -fn
    N = np.zeros_like(V); [np.add.at(N, F[:, k], fn) for k in range(3)]; return V, unit(N), np.array(U), F
def strands():
    r = np.random.default_rng(4); W = []; j = lambda a: r.uniform(-a, a)
    for x in (-.78, -.52, -.26, 0, .26, .52, .78): W.append(strand((x * .75, .62, -.62), (x * 1.0, .1, -1), (x * .92 + j(.05), -1.02 + .30 * abs(x) + j(.10), -.92), .0215, .010, .004, tip=.12))      # back, down to the nape
    for s in (-1, 1):
        for i, (y0, z0, y1, z1) in enumerate([(.42, .66, .02, -.62), (.16, .60, -.22, -.72), (.55, .30, .10, -.80)]): W.append(strand((s * .80, y0, z0), (s * 1.08, (y0 + y1) / 2 + .16, (z0 + z1) / 2 + .05), (s * .74, y1 + j(.04), z1), .0195, .010, .005))      # sides, combed back over the ears
        W.append(strand((s * .86, .22, .56), (s * .98, .02, .42), (s * .92, -.34, .30), .010, .007, .001, seg=6))      # in front of the ear
    for i in range(4): k = i / 3; W.append(strand((.44, .86, .56 - 1.0 * k), (.80, .74, .42 - 1.1 * k), (.96, .20 + j(.05), .10 - .95 * k), .022, .011, .006))      # short side of the parting
    for i in range(8): k = i / 7; W.append(strand((.46, .90, .70 - 1.25 * k), (-.20 + .05 * k, 1.12, .80 - 1.35 * k), (-1.0, .34 + .10 * np.sin(i * 2.1) + j(.03), .26 - 1.0 * k), .0235, .013, .024 - .014 * k, lay=.004 + .001 * (i % 2)))      # over the top
    W.append(strand((.40, .74, .84), (-.10, .98, 1.02), (-.80, .52, .72), .019, .012, .019, lay=.003)); W.append(strand((.30, .66, .86), (-.22, .72, 1.0), (-.74, .30, .78), .012, .008, .009, lay=.002))      # the front, standing up a little
    return W
P, N, U, F, S = [cap.P], [cap.N], [cap.U], [cap.F], [cap.S * 0]; o = len(cap.P)
for i, (v, nn, u, f) in enumerate(strands()): P.append(v); N.append(nn); U.append(u); F.append(f + o); S.append(np.full(len(f), i + 1)); o += len(v)
G['09'] = Piece(np.vstack(P), np.vstack(N), np.vstack(U), np.vstack(F), 1, np.concatenate(S))

# ---------------------------------------------------------------- pieces. What clothes always hide is gone
body = G['01']; c = lambda p: p.P[p.F].mean(1); m = c(body); arms, legs = np.isin(body.S, [0, 24]), np.isin(body.S, [1, 17]); body = body.part(~legs & ~(arms & (np.abs(m[:, 0]) < .395)) & ~((body.S == 2) & (m[:, 1] < 1.27)))
m = c(shirt); trunk = shirt.S == 2; hid = np.zeros(len(shirt.F), bool)
for i in np.where(trunk)[0]:          # under the vest: every corner and the middle has vest over it
    q = np.vstack([shirt.P[shirt.F[i]], m[i]]); hid[i] = all(vt.ray_cast(Vector(x), Vector(unit(np.array([x[0], 0, x[2]]))), .08)[0] is not None for x in q) and q[:, 1].max() < 1.40
hid |= trunk & (m[:, 1] < .93)
wear = dict(body=body, shirt=shirt.part(~hid & ~np.isin(shirt.S, [3, 7])), shirtOpen=shirt.part(hid & (m[:, 1] >= .93)), collar=shirt.part(np.isin(shirt.S, [3, 7])), vest=vest, belt=G['04'], trousers=G['05'], boots=G['06'], windblown=G['07'], crop=G['08'], swept=G['09'],
            beard=G['10'], longBeard=G['11'], mustache=G['12'], strawHat=G['13'], watchCap=G['14'], flatCap=G['15'], apron=G['16'], scarf=G['17'])

# without a vest the belt sits tighter
slim = G['04'].part(np.ones(len(G['04'].F), bool)); slim.P = slim.P * [.962, 1, .915] - [0, .010, 0]; wear['beltIn'] = slim
# the apron hangs a little further in front of his knees
ap = wear['apron']; ap.P[:, 2] += .020 * smooth(.95, .70, ap.P[:, 1]) * smooth(.02, .08, ap.P[:, 2])

# ---------------------------------------------------------------- bones: the pack's, set into this body
REF = json.loads((HERE / 'people_rest.json').read_text())          # name: [parent, 4 x 4 at rest] of assets/models/packs/people_moves.glb, and its standing move
at = {'spine_01': (0, 1.03, -.012), 'spine_02': (0, 1.135, -.010), 'spine_03': (0, 1.255, -.012), 'neck_01': (0, 1.435, -.014), 'Head': (0, 1.505, -.002), 'clavicle_l': (.018, 1.375, .045), 'upperarm_l': (.163, 1.333, 0), 'lowerarm_l': (.355, 1.127, -.004), 'hand_l': (.508, .960, 0),
      'thigh_l': (.098, .872, 0), 'calf_l': (.125, .475, .006), 'foot_l': (.148, .098, -.022), 'ball_l': (.163, .030, .105), 'x_eyes': (0, 1.5772, .075), 'x_jaw': (0, 1.505, .02), 'x_mouth': (0, 1.5005, .095), 'x_nose': (0, 1.545, .100), 'x_brow': (0, 1.603, .09)}
END = {'Head': (0, 1.70, 0), 'ball_l': (.170, .012, .20), 'hand_l': (.566, .872, .004)}
# fingers: the way from the tip back along the skin, its middle at every third of the finger
A = G['01'].part(G['01'].S == 24); u, inv = np.unique(np.round(A.P, 5), axis=0, return_inverse=True); T = inv.ravel()[A.F]; E_ = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra
g = coo_matrix((np.linalg.norm(u[E_[:, 0]] - u[E_[:, 1]], axis=1), (E_[:, 0], E_[:, 1])), (len(u),) * 2).tocsr()
TIPS = {'thumb': (.562, .845, .074), 'pinky': (.596, .823, -.060), 'ring': (.611, .814, -.024), 'middle': (.623, .811, .010), 'index': (.624, .818, .044)}
LONG = {'thumb': (.022, .046, .076), 'pinky': (.017, .034, .056), 'ring': (.021, .042, .066), 'middle': (.022, .044, .070), 'index': (.021, .042, .066)}
dist = np.stack([dijkstra(g, False, int(np.argmin(np.linalg.norm(u - t, axis=1)))) for t in TIPS.values()], 1); first = dist.argmin(1)
for i, (f, L) in enumerate(LONG.items()):
    mine = first == i; mid = lambda a, w=.007: u[mine & (np.abs(dist[:, i] - a) < w)]
    pts = [];
    for a in L[:2]:
        q = mid(a); w = .007
        while len(q) < 5: w += .003; q = mid(a, w)
        pts.append((q.min(0) + q.max(0)) / 2)
    tip = np.array(TIPS[f]); d = unit(pts[1] - pts[0]); base = pts[1] + unit(d * .6 + .4 * unit(np.array(at['hand_l']) - pts[1])) * (L[2] - L[1]); at[f + '_03_l'], at[f + '_02_l'], at[f + '_01_l'], END[f + '_03_l'] = pts[0], pts[1], base, tip
for k in [k for k in at if k.endswith('_l')]: at[k[:-1] + 'r'] = np.array(at[k]) * [-1, 1, 1]
for k in [k for k in END if k.endswith('_l')]: END[k[:-1] + 'r'] = np.array(END[k]) * [-1, 1, 1]
at = {k: np.array(v, float) for k, v in at.items()}; X = ['x_eyes', 'x_jaw', 'x_mouth', 'x_nose', 'x_brow']
names = ['root', 'pelvis'] + [b for b in REF['bones'] if b not in ('root', 'pelvis')] + X; PAR = {b: REF['bones'][b][0] for b in names if b in REF['bones']}; PAR.update(root=None, x_eyes='Head', x_jaw='Head', x_mouth='x_jaw', x_nose='Head', x_brow='Head')
names.sort(key=lambda b: (lambda f: f(f, b))(lambda f, b: 0 if PAR[b] is None else 1 + f(f, PAR[b])))
NEXT = {'pelvis': 'spine_01', 'spine_01': 'spine_02', 'spine_02': 'spine_03', 'spine_03': 'neck_01', 'neck_01': 'Head'}
for s in 'lr': NEXT.update({f'clavicle_{s}': f'upperarm_{s}', f'upperarm_{s}': f'lowerarm_{s}', f'lowerarm_{s}': f'hand_{s}', f'thigh_{s}': f'calf_{s}', f'calf_{s}': f'foot_{s}', f'foot_{s}': f'ball_{s}', **{f'{f}_0{i}_{s}': f'{f}_0{i + 1}_{s}' for f in LONG for i in (1, 2)}})
def swing(a, b): a, b = unit(a), unit(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def bind(pelvis):
    at['pelvis'] = np.array(pelvis); W = {}
    for b in names:
        if b == 'root' or b in X: M0 = np.array(REF['bones']['root'][1]).reshape(4, 4) if b == 'root' else np.eye(4); R = M0[:3, :3]; p = at.get(b, np.zeros(3))
        else:
            M0 = np.array(REF['bones'][b][1]).reshape(4, 4); p = at[b]; to = END[b] if b in END else at[NEXT[b]]; R = M0[:3, :3] if b == 'pelvis' else swing(M0[:3, 1], np.array(to) - p) @ M0[:3, :3]          # y runs along every bone
        M = np.eye(4); M[:3, :3] = R; M[:3, 3] = p; W[b] = M
    return W
def quat(q): x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def ankle(W, k):          # how high his ankles are when he stands
    P_ = {}
    for b in names:
        L = np.eye(4) if PAR[b] is None else np.linalg.inv(W[PAR[b]]) @ W[b]
        if PAR[b] is None: L = W[b].copy()
        if b in REF['stand']: L[:3, :3] = quat(REF['stand'][b])
        if b == 'pelvis': L[:3, 3] = np.array(REF['standHips']) * k
        P_[b] = L if PAR[b] is None else P_[PAR[b]] @ L
    return min(P_['foot_l'][1, 3], P_['foot_r'][1, 3])
W = bind((0, at['thigh_l'][1] - .015, -.03)); HIPS = 1.0          # HIPS: how much of the moves' hip height fits his legs, so his soles are on the ground (read by fitMoves in js/packs/people.js)
for _ in range(20): HIPS += at['foot_l'][1] + .002 - ankle(W, HIPS)
print('hips', round(HIPS, 3), 'ankle', round(ankle(W, HIPS), 3))

# ---------------------------------------------------------------- who follows which bone
I = {b: i for i, b in enumerate(names)}
def follow(name, pc):
    P = pc.P; x, y, z = P.T; ax = np.abs(x); w = np.zeros((len(P), len(names))); side = [('l', x > 0), ('r', x <= 0)]; of = np.zeros(len(P), int); of[pc.F.ravel()] = np.repeat(pc.S, 3)
    def trunk(at_, cloth):
        t = lambda j, h: smooth(at[j][1] - h, at[j][1] + h, y); a, b_, c_ = t('spine_01', .05), t('spine_02', .055), t('spine_03', .055); nk_ = np.zeros(len(P)) if cloth else smooth(1.395, 1.455, y); hd = np.zeros(len(P)) if cloth else smooth(1.478, 1.515, y)
        for b, v in (('pelvis', 1 - a), ('spine_01', a * (1 - b_)), ('spine_02', b_ * (1 - c_)), ('spine_03', c_ * (1 - nk_)), ('neck_01', nk_ * (1 - hd)), ('Head', nk_ * hd)): w[at_, I[b]] = v[at_]
    def give(where, amount, to):          # take this share away from everything and give it to somebody else
        a = np.where(where, amount, 0); w[:] *= (1 - a)[:, None]
        for b, k in to: w[:, I[b]] += a * k
    def hips(share, hi, lo):
        for s, me in side: q = 1 / (1 + np.exp(-(x if s == 'l' else -x) / .016)); a = smooth(hi, lo, y) * share * q; keep = a[:, None]; w[:, :] = w * (1 - keep * (w.sum(1, keepdims=True) > 0)); w[:, I['thigh_' + s]] += a
    if name == 'body' or name == 'shirt':
        sleeves = np.isin(of, [0, 24] if name == 'body' else [0, 1, 8, 9])
        for s, me in side:
            m = sleeves & me; sh, el, ha = at['upperarm_' + s], at['lowerarm_' + s], at['hand_' + s]; k0 = smooth(-.055, .055, (P - sh) @ unit(el - sh)); d = unit(unit(el - sh) + unit(ha - el)); k1 = smooth(-.045, .045, (P - el) @ d); k2 = smooth(-.024, .024, (P - ha) @ unit(ha - el))
            w[m, I['spine_03']], w[m, I['clavicle_' + s]] = ((1 - k0) * .45)[m], ((1 - k0) * .55)[m]; w[m, I['upperarm_' + s]] = (k0 * (1 - k1))[m]; w[m, I['lowerarm_' + s]] = (k0 * k1 * (1 - k2))[m]; w[m, I['hand_' + s]] = (k0 * k1 * k2)[m]
            if name == 'body':
                Q = P[m] * [1 if s == 'l' else -1, 1, 1]; near = np.linalg.norm(u[None] - Q[:, None], axis=2).argmin(1); dd, f1 = dist[near], first[near]; rows = np.where(m)[0]
                for i, (f, L) in enumerate(LONG.items()):
                    r = rows[f1 == i]; e = dd[f1 == i, i]; j1, j2, j3 = smooth(L[2] + .006, L[2] - .012, e), smooth(L[1] + .007, L[1] - .007, e), smooth(L[0] + .006, L[0] - .006, e); w[r] *= (1 - j1)[:, None]
                    for b, v in ((1, j1 * (1 - j2)), (2, j1 * j2 * (1 - j3)), (3, j1 * j2 * j3)): w[r, I[f'{f}_0{b}_{s}']] += v
        trunk(~sleeves, name == 'shirt')
        if name == 'body':
            head = ~sleeves & (of != 2); w[head] = 0; w[head, I['Head']] = 1; sk = of == 5; lipped = np.clip(1 - (ax / .040) ** 2, 0, 1)
            jaw = np.where(np.isin(of, [5, 11, 12, 13]), smooth(1.525, 1.475, y) * smooth(-.03, .03, z), 0); give(head, jaw, [('x_jaw', 1)])
            give(sk, .55 * np.exp(-((y - 1.482) / .013) ** 2 - (x / .030) ** 2) * (z > .06) * (y < 1.499), [('x_mouth', 1)]); give(of == 13, lipped, [('x_mouth', 1)]); give((of == 11) & (y < 1.5012), lipped, [('x_mouth', .85), ('x_jaw', .15)])
            give(np.isin(of, [7, 9, 10, 18, 20, 21]), 1, [('x_eyes', 1)]); give(np.isin(of, [6, 16]), 1, [('x_brow', 1)])
            give(sk, .9 * np.exp(-((y - 1.542) / .020) ** 2 - (x / .018) ** 2) * smooth(.095, .115, z), [('x_nose', 1)]); give(np.isin(of, [14, 15]), .8, [('x_nose', 1)])
        else: stand = ~sleeves & (y > 1.42); give(stand, .30 * smooth(1.42, 1.47, y), [('neck_01', 1)])
    elif name in ('shirtOpen', 'vest', 'collar', 'belt', 'beltIn', 'apron', 'scarf'): trunk(slice(None), True)
    if name in ('shirt', 'shirtOpen', 'vest', 'apron'):
        for s, me in side: give(me & (y > 1.2) & ~(np.isin(of, [0, 1, 8, 9]) if name == 'shirt' else np.zeros(len(P), bool)), .5 * smooth(.125, .205, ax) * smooth(1.24, 1.33, y), [('clavicle_' + s, .6), ('upperarm_' + s, .4)])
    if name == 'collar': give(np.ones(len(P), bool), .30 * smooth(1.40, 1.47, y), [('neck_01', 1)])
    if name == 'scarf': give(np.isin(of, [1]), .45 * smooth(1.36, 1.46, y), [('neck_01', 1)]); give(of != 1, 0, [])
    if name == 'vest': hips(.62, .93, .78)
    if name in ('belt', 'beltIn'): hips(.55, .93, .78)
    if name == 'apron': hips(.97, .95, .62); lo = smooth(.56, .50, y) * .25; [give(me, lo * q, [('calf_' + s, 1)]) for (s, me), q in zip(side, (1, 1))]
    if name == 'trousers':
        w[:, I['pelvis']] = 1; hips(1, .95, .77)
        for s, me in side: k = smooth(at['calf_l'][1] + .055, at['calf_l'][1] - .055, y); a = w[:, I['thigh_' + s]].copy(); w[:, I['thigh_' + s]] = a * (1 - k); w[:, I['calf_' + s]] += a * k
    if name == 'boots':
        for s, me in side: k = smooth(.150, .075, y); f = smooth(.080, .125, z) * smooth(.12, .08, y); w[me, I['calf_' + s]] = (1 - k)[me]; w[me, I['foot_' + s]] = (k * (1 - f))[me]; w[me, I['ball_' + s]] = (k * f)[me]
    if name in ('windblown', 'crop', 'swept', 'strawHat', 'watchCap', 'flatCap'): w[:, I['Head']] = 1
    if name in ('beard', 'longBeard'): w[:, I['Head']] = 1; give(z > -9, smooth(1.545, 1.475, y) * smooth(-.03, .03, z), [('x_jaw', 1)]); give(z > .05, .7 * np.exp(-(x / .045) ** 2) * smooth(1.503, 1.494, y), [('x_mouth', 1)])
    if name == 'mustache': w[:, I['Head']] = 1
    w = np.maximum(w, 0); K = np.argsort(-w, 1)[:, :4]; v = np.take_along_axis(w, K, 1); v[v < .01] = 0; bad = v.sum(1) < .5
    if bad.any(): print('!!', name, 'corners without a bone', bad.sum())
    v /= v.sum(1, keepdims=True); K[v == 0] = 0; return K.astype(np.uint8), v.astype(np.float32)

# ---------------------------------------------------------------- one paint sheet of light and dark, one of parts
PARTS = ['skin', 'eyes', 'hair', 'shirt', 'vest', 'trousers', 'leather', 'dark', 'metal', 'cap', 'skirt', 'apron', 'brow', 'sleeves', 'rope', 'band', 'scarf', 'iris']; R = {p: i for i, p in enumerate(PARTS)}
A0, A1 = picture(0), picture(1); H = 2560; sheet = np.zeros((H, 2048, 3)); reg = np.zeros((H, 2048), np.uint8); grp = np.zeros((H, 2048), np.uint8); sheet[:2048] = A0
for r in range(4):
    for q in range(4): i = r * 4 + q; sheet[2048 + 256 * (i // 8):][:256, 256 * (i % 8):][:, :256] = A1[256 * r:][:256, 256 * q:][:, :256]
def cell(x0, x1, y0, y1, part, group=0): reg[y0:y1, x0:x1] = R[part]; grp[y0:y1, x0:x1] = group
cell(0, 2048, 0, 460, 'skin'); cell(1024, 1376, 0, 224, 'eyes')
for i, p in enumerate(['eyes', 'brow', 'eyes', 'skin', 'eyes', 'skin', 'skin', 'skin', 'skin']): cell(1024 + 112 * i, 1136 + 112 * i, 352, 460, p)
cell(0, 1024, 460, 656, 'skin'); cell(1024, 2048, 460, 656, 'hair'); cell(0, 1024, 656, 1296, 'vest'); cell(1024, 2048, 656, 1296, 'shirt'); cell(0, 1024, 1296, 2048, 'trousers'); cell(1024, 1664, 1296, 1760, 'leather'); cell(1344, 1664, 1528, 1760, 'dark')
cell(1664, 1856, 1296, 1450, 'metal'); cell(1856, 2048, 1296, 1760, 'shirt'); cell(1664, 1856, 1450, 1600, 'vest'); cell(1664, 1856, 1600, 1760, 'shirt'); cell(1024, 2048, 1760, 2048, 'rope')
for i, (p, g_) in enumerate([('hair', 1)] * 4 + [('cap', 1), ('cap', 1), ('band', 0), ('cap', 2), ('cap', 2), ('cap', 3), ('cap', 3), ('leather', 1), ('apron', 0), ('apron', 0), ('apron', 0), ('scarf', 0)]): cell(256 * (i % 8), 256 * (i % 8) + 256, 2048 + 256 * (i // 8), 2304 + 256 * (i // 8), p, g_)
yy, xx = np.mgrid[0:224, 0:352]; eye = sheet[0:224, 1024:1376]; ring_ = (eye[..., 0] - eye[..., 2] > .10) & (np.hypot((xx - 160) / 74, (yy - 119) / 74) < 1); reg[0:224, 1024:1376][ring_] = R['iris']
lin = np.where(sheet <= .04045, sheet / 12.92, ((sheet + .055) / 1.055) ** 2.4); srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055); SHOWN = np.zeros((H, 2048), bool); out = np.zeros_like(lin); hexs = {}
def uv(pc):
    if pc.sheet == 0: return np.stack([pc.U[:, 0], pc.U[:, 1] * 2048 / H], 1)
    t = np.floor(np.clip(pc.U[pc.F].mean(1), 0, .999) * 4); k = np.zeros((len(pc.U), 2)); k[pc.F.ravel()] = np.repeat(t, 3, 0); i = k[:, 1] * 4 + k[:, 0]; l = pc.U * 4 - k; return np.stack([(i % 8 + l[:, 0]) / 8, (2048 + 256 * (i // 8 + l[:, 1])) / H], 1)
for p in PARTS:
    for g_ in range(4):
        t = (reg == R[p]) & (grp == g_)
        if not t.any(): continue
        if p == 'eyes': out[t] = lin[t]; continue
        q = lin[t]; ok = np.abs(sheet[t] - .51).max(1) > .02; mean = np.median(q[ok], 0) if ok.any() else q.mean(0); hexs[(p, g_)] = '#%02x%02x%02x' % tuple((srgb(mean) * 255 + .5).astype(int))
        lum = lambda v: v @ [.2126, .7152, .0722]
        out[t] = np.clip(q / mean * .62, 0, 1) if p == 'skin' else np.clip(.62 * lum(q) / lum(mean), 0, 1)[:, None]          # .62: HALF in js/packs/people.js
print('his own colors', {f'{k[0]}{k[1] or ""}': v for k, v in hexs.items()})
Image.fromarray((np.clip(srgb(out), 0, 1) * 255 + .5).astype(np.uint8)).save(RAW / 'townsman.png'); Image.fromarray(reg[::2, ::2]).save(RAW / 'townsman_parts.png')

# ---------------------------------------------------------------- write
P, N, UV, JN, WT, F, RANGE = [], [], [], [], [], [], {}; o = i0 = 0
for k, pc in wear.items():
    a, v = follow(k, pc); P.append(pc.P); N.append(unit(pc.N)); UV.append(uv(pc)); JN.append(a); WT.append(v); F.append(pc.F + o); o += len(pc.P); RANGE[k] = [i0, len(pc.F) * 3]; i0 += len(pc.F) * 3
print({k: v[1] // 3 for k, v in RANGE.items()}); chunks, views, accs = [], [], []; pos = 0
def put(a, typ, comp, mm=False):
    global pos; a = np.ascontiguousarray(a); raw = a.tobytes(); raw += b'\0' * (-len(raw) % 4); views.append(dict(buffer=0, byteOffset=pos, byteLength=len(raw))); pos += len(raw); chunks.append(raw); d = dict(bufferView=len(views) - 1, componentType=comp, count=len(a), type=typ)
    if mm: d.update(min=a.min(0).tolist(), max=a.max(0).tolist())
    accs.append(d); return len(accs) - 1
f4 = lambda l: np.vstack(l).astype('<f4'); prim = dict(attributes=dict(POSITION=put(f4(P), 'VEC3', 5126, True), NORMAL=put(f4(N), 'VEC3', 5126), TEXCOORD_0=put(f4(UV), 'VEC2', 5126), JOINTS_0=put(np.vstack(JN), 'VEC4', 5121), WEIGHTS_0=put(f4(WT), 'VEC4', 5126)), indices=put(np.vstack(F).astype('<u4').ravel(), 'SCALAR', 5125), material=0)
ibm = put(np.stack([np.linalg.inv(W[b]).T for b in names]).astype('<f4').reshape(-1, 16), 'MAT4', 5126)
def rot(M):
    from mathutils import Matrix; q = Matrix(M[:3, :3].tolist()).to_quaternion(); return [q.x, q.y, q.z, q.w]
nodes = [dict(name='rig', children=[1, len(names) + 1], extras=dict(tall=1))]
for b in names:
    L = W[b] if PAR[b] is None else np.linalg.inv(W[PAR[b]]) @ W[b]; d = dict(name=b, translation=[float(v) for v in L[:3, 3]], rotation=rot(L)); ch = [i + 1 for i, k in enumerate(names) if PAR[k] == b]
    if ch: d['children'] = ch
    if b == 'pelvis': d['extras'] = dict(hips=round(HIPS, 4))
    nodes.append(d)
nodes.append(dict(name='townsman', mesh=0, skin=0, extras=dict(wear=RANGE)))
g = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[0])], nodes=nodes, meshes=[dict(name='townsman', primitives=[prim])], skins=[dict(joints=list(range(1, len(names) + 1)), inverseBindMatrices=ibm, skeleton=1)], materials=[dict(name='cloth', doubleSided=True)], accessors=accs, bufferViews=views, buffers=[dict(byteLength=pos)])
js = json.dumps(g).encode(); js += b' ' * (-len(js) % 4); bn = b''.join(chunks); (RAW / 'townsman.glb').write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(bn)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bn), b'BIN\0') + bn)
