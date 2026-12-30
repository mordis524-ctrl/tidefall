"""THE NEW TOWNSMAN: one body, many townspeople. The owner's Meshy model (Dec 29) from his Flow picture. Original: branch `originals`, people/townsman_v2/Townsman_v2.glb.
   python3 tools/atelier/packs/townsman2.py <Townsman_v2.glb> <the first Townsman.glb> <raw folder>      needs numpy, scipy, Pillow, opencv, numba, bpy (only for its mathutils)
   then: node tools/atelier/packs/townsman2.mjs <raw folder> <folder that holds node_modules>
What it does: 1.78 m tall, mends and sorts his paint (townsman2_paint.py), cuts his mouth open and gives him eyelids, makes other hair and beards out of HIS hair and face,
takes hats, scarf and apron from the first townsman (ChatGPT's) and fits them, and gives him the same bones as all background people, so every move and pose fits.
All pieces lie in ONE mesh; which corners belong to which piece stands in the node's extras `wear`."""
import sys, json, struct, io, runpy
from pathlib import Path
import numpy as np
from PIL import Image
SRC, OLD, RAW = sys.argv[1], sys.argv[2], Path(sys.argv[3]); HERE = Path(__file__).resolve().parent; RAW.mkdir(exist_ok=True, parents=True); sys.path.insert(0, str(HERE))
from townsman2_paint import paint, PARTS, I as PART, MOUTH, smooth
sys.argv = ['townsman.py', OLD, str(RAW / 'first')]; O = runpy.run_path(str(HERE / 'townsman.py'))          # the first one, for his hats and his helpers
unit, swing, quat, REF = O['unit'], O['swing'], O['quat'], O['REF']
from mathutils import Vector; from mathutils.bvhtree import BVHTree
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra, connected_components

# ---------------------------------------------------------------- read, 1.78 m, his 21 loose parts
b = Path(SRC).read_bytes(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); BIN = b[28 + n:]
def acc(i): a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; return np.frombuffer(BIN, {5126: '<f4', 5123: '<u2', 5125: '<u4'}[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
pr = J['meshes'][0]['primitives'][0]; at_ = pr['attributes']; P0 = acc(at_['POSITION']).astype(float); lo, hi = P0[:, 1].min(), P0[:, 1].max(); K = 1.78 / (hi - lo); P0 = (P0 - [0, lo, 0]) * K; N0 = acc(at_['NORMAL']).astype(float); U0 = acc(at_['TEXCOORD_0']).astype(float); F0 = acc(pr['indices']).reshape(-1, 3).astype(int)
v = J['bufferViews'][J['images'][0]['bufferView']]; PIC = np.asarray(Image.open(io.BytesIO(BIN[v.get('byteOffset', 0):][:v['byteLength']])).convert('RGB'))
u, inv = np.unique(np.round(P0, 5), axis=0, return_inverse=True); T = inv.ravel()[F0]; S0 = connected_components(coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), (len(u),) * 2), False)[1][T[:, 0]]
# 3 trunk with head and trousers, 0 and 20 forearms, 1 and 19 sleeves, 2 and 18 boots, 5 hair, 4 belt, 10 buckle, 6 7 11 16 17 loops, 12 13 buttons, 8 14 brows, 9 15 eyes
tone, lab, hexs = paint(P0, N0, U0, F0, S0, PIC); print('his own colors', hexs); H = 2560          # the picture: 2048 of his, below it the first townsman's cells for hats, scarf and apron
class Piece:
    def __init__(s, P, N, U, F, low=None, tag=None): s.P, s.N, s.U, s.F = np.array(P, float), np.array(N, float), np.array(U, float), np.array(F, int); s.low = np.zeros(len(s.P), bool) if low is None else low; s.tag = np.full(len(s.P), -1) if tag is None else tag
    def part(s, keep): F = s.F[keep]; used, i = np.unique(F, return_inverse=True); return Piece(s.P[used], s.N[used], s.U[used], i.reshape(-1, 3), s.low[used], s.tag[used])
    def light(s):          # new light after the shape has changed, one light where corners share a place
        fn = np.cross(s.P[s.F[:, 1]] - s.P[s.F[:, 0]], s.P[s.F[:, 2]] - s.P[s.F[:, 0]]); _, j = np.unique(np.round(s.P, 5), axis=0, return_inverse=True); j = j.ravel(); A = np.zeros((j.max() + 1, 3)); [np.add.at(A, j[s.F[:, k]], fn) for k in range(3)]; s.N = unit(A[j]); return s
def join(*ps): o = np.cumsum([0] + [len(p.P) for p in ps[:-1]]); return Piece(np.vstack([p.P for p in ps]), np.vstack([p.N for p in ps]), np.vstack([p.U for p in ps]), np.vstack([p.F + k for p, k in zip(ps, o)]), np.concatenate([p.low for p in ps]), np.concatenate([p.tag for p in ps]))
def new(*s): keep = np.isin(S0, s); p = Piece(P0, N0, U0 * [1, 2048 / H], F0); g = np.full(len(P0), -1); g[F0.ravel()] = np.repeat(S0, 3); p.tag = g; return p.part(keep)
def cut(p, f, near=None):          # cut along f = 0: the piece where f > 0, and the rest. near = only these triangles may be cut
    d = np.where(np.abs(f) < 2e-5, 2e-5, f); P, N, U, G, new_ = [list(a) for a in (p.P, p.N, p.U, p.tag)] + [{}]; up, dn = [], []
    def mid(a, b_):
        k = (min(a, b_), max(a, b_))
        if k not in new_: t = d[a] / (d[a] - d[b_]); P.append(p.P[a] + (p.P[b_] - p.P[a]) * t); N.append(unit(p.N[a] + (p.N[b_] - p.N[a]) * t)); U.append(p.U[a] + (p.U[b_] - p.U[a]) * t); G.append(p.tag[a]); new_[k] = len(P) - 1
        return new_[k]
    for q, t in enumerate(p.F):
        s = d[t] > 0
        if s.all() or not s.any() or (near is not None and not near[q]): (up if d[t].mean() > 0 else dn).append(t); continue
        one = np.where(s == (s.sum() == 1))[0][0]; a, b_, c = t[one], t[(one + 1) % 3], t[(one + 2) % 3]; m1, m2 = mid(a, b_), mid(a, c); A, B = (up, dn) if s[one] else (dn, up); A.append([a, m1, m2]); B += [[m1, b_, c], [m1, c, m2]]
    q = Piece(P, N, U, np.vstack(up + dn), tag=np.array(G)); k = np.arange(len(q.F)) < len(up); return q.part(k), q.part(~k)
def finer(p):          # every triangle becomes four
    e = {}; P, N, U, G, F = list(p.P), list(p.N), list(p.U), list(p.tag), []
    def m(a, b_):
        k = (min(a, b_), max(a, b_))
        if k not in e: P.append((p.P[a] + p.P[b_]) / 2); N.append(unit(p.N[a] + p.N[b_])); U.append((p.U[a] + p.U[b_]) / 2); G.append(p.tag[a]); e[k] = len(P) - 1
        return e[k]
    for a, b_, c in p.F: x, y, z = m(a, b_), m(b_, c), m(c, a); F += [[a, x, z], [x, b_, y], [z, y, c], [x, y, z]]
    return Piece(P, N, U, F, tag=np.array(G))
tree = lambda *ps: BVHTree.FromPolygons([tuple(v) for p in ps for v in p.P], [tuple(int(i) + o for i in t) for p, o in zip(ps, np.cumsum([0] + [len(p.P) for p in ps[:-1]])) for t in p.F])
def spot(part, bright=None):          # a place in the picture with just this part
    from scipy.ndimage import distance_transform_edt as edt
    m = lab == PART[part]
    if bright: l = tone[..., 0].astype(float); m &= (l > bright[0]) & (l < bright[1])
    d = edt(m); y, x = np.unravel_index(d.argmax(), d.shape); return np.array([(x + .5) / 2048, (y + .5) / H])

# ---------------------------------------------------------------- the face: a mouth that opens, lids that close
trunk = new(3); c = trunk.P[trunk.F].mean(1); zone = (np.abs(c[:, 0]) < .046) & (c[:, 1] > 1.512) & (c[:, 1] < 1.560) & (c[:, 2] > .075); rest = trunk.part(~zone); lips = trunk.part(zone); WIDE = .033
f = lips.P[:, 1] - MOUTH(lips.P[:, 0]); near = (np.abs(lips.P[lips.F][:, :, 0]) < WIDE + .004).any(1); above, below = cut(lips, f, near); below.low[:] = True
g = np.linspace(-WIDE, WIDE, 15); lt = tree(trunk); front = lambda x, y: lt.ray_cast(Vector((x, y, .3)), Vector((0, 0, -1)))[0]; line = np.array([front(x, MOUTH(x)) for x in g]); V, F_, low = [], [], []
for j, t in enumerate(np.linspace(0, 1, 5)):          # the dark inside: folded away behind his lips until the lower one goes down
    for i in range(15): k = (1 - (g[i] / WIDE) ** 2) ** .5 if abs(g[i]) < WIDE else 0; V.append(line[i] + [0, .0018 * (1 - 2 * t) * k, -.0028 - .012 * np.sin(np.pi * t) * k]); low.append(t)
for j in range(4):
    for i in range(14): a = j * 15 + i; F_ += [[a, a + 15, a + 1], [a + 1, a + 15, a + 16]]
inside = Piece(V, [[0, 0, 1]] * len(V), np.tile(np.array([[(768 + 128) / 2048, (2048 + 128) / H]]), (len(V), 1)), F_, tag=np.full(len(V), 50)); inside.t = np.array(low)
def lid(s):
    p = new(s); m = np.cross(p.P[p.F[:, 1]] - p.P[p.F[:, 0]], p.P[p.F[:, 2]] - p.P[p.F[:, 0]]); p = p.part(unit(m)[:, 2] > .35); p.P = p.P + p.N * .0016 + [0, 0, .0008]; mid = p.P.mean(0); p.P[:, :2] = mid[:2] + (p.P[:, :2] - mid[:2]) * [1.10, 1.12]; e = (p.P[:, 1] - p.P[:, 1].min()) / np.ptp(p.P[:, 1]); up, lash = cut(p, e - .13); up.U[:] = SKIN; lash.U[:] = LASH; q = join(up, lash); q.tag[:] = 60; return q
SKIN, LASH = spot('skin', (195, 212)), spot('brow')
face = join(rest, above, below)
# his vest has open armholes: a bit of shirt inside them, or a lifted arm shows that he is hollow
lt0 = tree(trunk)
def side(m):
    V, F_ = [], []; mid, half = np.array([.146, 1.327, -.056]), np.array([.104, .088])
    for j, r in enumerate((0, .5, .85, 1.04)):
        for i in range(18): a = i / 18 * 2 * np.pi; V.append([m * (mid[0] + .016 * (1 - r * r) + .004 * np.cos(a) * r), mid[1] + half[0] * r * np.sin(a), mid[2] + half[1] * r * np.cos(a)])
    for j in range(3):
        for i in range(18): a, b_ = j * 18 + i, j * 18 + (i + 1) % 18; F_ += [[a, a + 18, b_], [b_, a + 18, b_ + 18]]
    for k, q in enumerate(V):          # never through the vest
        o = Vector((m * .105, float(np.clip(q[1], 1.27, 1.36)), -.056)); d = Vector(q) - o; h = lt0.ray_cast(o, d.normalized(), d.length + .012)
        if h[0] is not None: V[k] = list(o + d.normalized() * max(0, h[3] - .008))
    p = Piece(V, [[m, 0, 0]] * len(V), np.tile(SHIRT, (len(V), 1)), F_ if m < 0 else [t[::-1] for t in F_], tag=np.full(len(V), 51)); return p
SHIRT = spot('shirt', (190, 206)); holes = join(side(1), side(-1))
lids = join(lid(9), lid(15))
eyes, brows = new(9, 15), new(8, 14)

# ---------------------------------------------------------------- other hair, out of his own. The skull keeps painted short hair (that is what hats sit on)
hair = new(5); head = trunk.part(c[:, 1] > 1.50); ht = tree(head); C = np.array([0, 1.622, -.006])
def over(p, gap):          # nothing of the skull looks through
    for i, q in enumerate(p.P):
        d = q - C; r = np.linalg.norm(d); d /= r; h = ht.ray_cast(Vector(C + d * .3), Vector(-d))
        if h[0] is not None and h[3] < .3 and r < .3 - h[3] + gap and not (abs(q[0]) > .088 and q[1] < 1.645 and q[2] < .03): p.P[i] = C + d * (.3 - h[3] + gap)
    return p.light()
import copy
flip = copy.deepcopy(hair); flip.P *= [-1, 1, 1]; flip.N *= [-1, 1, 1]; flip.F = flip.F[:, ::-1]          # parted on the other side, a little flatter on top and longer at the neck
flip.P[:, 1] -= .012 * smooth(1.715, 1.775, flip.P[:, 1]); nk = smooth(1.62, 1.54, flip.P[:, 1]) * smooth(.01, -.05, flip.P[:, 2]); flip.P += np.stack([0 * nk, -.016 * nk, -.004 * nk], 1); flip.light()
back = copy.deepcopy(hair); a = np.radians(-31); R_ = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); back.P = (back.P - C) @ R_.T + C          # combed back: the whole hair turned back over his skull
lowb = smooth(1.60, 1.50, back.P[:, 1]); back.P[:, 1] += np.maximum(0, 1.505 - back.P[:, 1]) * .75; back.P[:, 2] += .012 * lowb * (back.P[:, 2] < 0); back, _ = cut(back, np.minimum(back.P[:, 1] - (1.515 + 1.35 * np.clip(back.P[:, 2] + .075, 0, .10)), np.maximum(back.P[:, 1] - 1.646, -.046 - back.P[:, 2]))); back = over(back, .005)
short = copy.deepcopy(hair)
for i, q in enumerate(short.P):
    d = q - C; r = np.linalg.norm(d); d /= r; h = ht.ray_cast(Vector(C + d * .3), Vector(-d))
    if h[0] is not None and h[3] < .3: s = .3 - h[3]; short.P[i] = C + d * (s + .0035 + max(0, r - s) * .42) if r > s else q
short.light()

# ---------------------------------------------------------------- beards, out of his own face: the skin of his jaw, lifted
def beard(rule, thick, ridge, down=0, long_=0):
    head = trunk.part(c[:, 1] > 1.45); p = head.part((head.P[head.F].mean(1)[:, 2] > -.03) & (head.P[head.F].mean(1)[:, 1] < 1.62) & (np.abs(head.P[head.F].mean(1)[:, 0]) < .098)); p = finer(finer(p)); d = rule(p.P); p, _ = cut(p, d); d = np.maximum(rule(p.P), 0); x, y, z = p.P.T; a = np.arctan2(x, z + .03)
    k = np.sqrt(np.clip(d / down if down else d / .011, 0, 1)); r = 1 - ridge * (.5 + .5 * np.sin(a * 21 + 3 * np.sin(y * 70))) ** 2; n = unit(p.N * [1, .5, 1] + [0, -.15, 0]); u_ = np.stack([np.clip(.19 + .36 * a / 3.6, .006, .366), (2048 + 10 + 230 * np.clip((1.61 - y) / .14, 0, 1)) / H], 1)
    p.P = p.P + n * (thick * k * r - .0012)[:, None]; chin = smooth(1.530, 1.490, y) * smooth(.062, .0, np.abs(x)) * smooth(.0, .06, z); p.P += np.stack([0 * x, -long_ * chin * r, .10 * long_ * chin], 1); p.U = u_; p.tag[:] = 70; return p.light()
def jaw(p): x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; top = np.interp(x, [0, .016, .034, .044, .060, .080, .097], [1.5180, 1.5195, 1.5290, 1.5380, 1.5440, 1.5650, 1.6050]); return np.minimum(np.minimum(top - y, (y + .50 * z) - 1.4925), (z - np.interp(y, [1.49, 1.535, 1.58], [-.018, .008, .026])) * .7)
def lipp(p): x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; m = MOUTH(p[:, 0]); return np.minimum(np.minimum(y - (m + .0022 - .016 * smooth(.030, .050, x)), np.interp(x, [0, .006, .022, .040, .052], [1.5480, 1.5520, 1.5500, 1.5400, 1.5260]) - y), (z - .06))
full = join(beard(jaw, .0095, .30), beard(lipp, .0055, .25, .004)); long_ = join(beard(jaw, .012, .34, long_=.062), beard(lipp, .0062, .25, .004)); stache = beard(lipp, .0072, .28, .004)

# ---------------------------------------------------------------- hats, scarf and apron of the first one
old = lambda k: (lambda p: Piece(p.P, p.N, O['uv'](p), p.F, tag=np.full(len(p.P), 80)))(O['wear'][k])
def hat(k, grow, up, ahead): p = old(k); p.P = (p.P - [0, 1.62, -.008]) * grow + [0, 1.62 + up, -.008 + ahead]; return p
straw, watch, flat = hat('strawHat', [1.09, 1.04, 1.07], .033, .005), hat('watchCap', [1.02, .90, 1.0], .036, .002), hat('flatCap', [1.03, 1.02, 1.03], .032, .003)
cloth = new(3, 4, 10, 6, 7, 11, 16, 17); ct = tree(cloth); st = tree(new(1, 19, 3))
def around(p, gap, z0, only=None, t=None):          # push it out until it lies over what he wears
    for i, q in enumerate(p.P):
        if only is not None and not only[i]: continue
        d = np.array([q[0], 0, q[2] - z0]); r = np.linalg.norm(d); d /= r + 1e-9; h = (t or ct).ray_cast(Vector(np.array([0, q[1], z0]) + d * .5), Vector(-d), .5)
        if h[0] is not None and r < .5 - h[3] + gap: p.P[i] = [d[0] * (.5 - h[3] + gap), q[1], z0 + d[2] * (.5 - h[3] + gap)]
    return p
scarf = old('scarf'); s_y = scarf.P[:, 1]; scarf.P = (scarf.P - [0, 1.435, -.014]) * [.98, .92, .98] + [0, 1.468, -.036]; k = smooth(1.36, 1.42, scarf.P[:, 1]); tail = scarf.P[:, 1] < 1.375; scarf = around(scarf, .010, -.036, scarf.P[:, 1] < 1.47, st)
apron = old('apron'); apron.P[:, 1] = np.interp(apron.P[:, 1], [.543, .95, 1.333, 1.439], [.565, 1.005, 1.395, 1.478]); apron.P *= [.93, 1, .95]; inner = apron.P[:, 1] > .80; apron = around(apron, .009, -.02, inner); 
strap = (apron.U[:, 0] > .3751) & (apron.U[:, 0] < .4999) & (apron.U[:, 1] > .9) & (apron.P[:, 1] > 1.08); vt = tree(trunk.part(c[:, 1] < 1.455), new(12, 13))
for i in np.where(strap)[0]:          # his shoulders are smaller: the straps lie down on them
    q, m, _, _ = vt.find_nearest(Vector(apron.P[i])); m = np.array(m); k = smooth(1.29, 1.33, apron.P[i][1]) if apron.P[i][2] > .03 else 1; apron.P[i] = apron.P[i] * (1 - k) + k * (np.array(q) + m * (.0100 if m @ apron.N[i] > 0 else .003))
apron.light()

# ---------------------------------------------------------------- what nobody can ever see is gone (arms may move, so everything within 4 cm of something seen stays)
def hidden(ps):
    t = tree(*ps); r = np.random.default_rng(3); D = unit(r.normal(size=(90, 3))); D = D[D[:, 1] > -.8]; out = []
    for p in ps:
        m = p.P[p.F].mean(1); n_ = unit(np.cross(p.P[p.F[:, 1]] - p.P[p.F[:, 0]], p.P[p.F[:, 2]] - p.P[p.F[:, 0]])); s = np.array([any(t.ray_cast(Vector(a + b_ * 6e-4), Vector(d), 3)[0] is None for d in D if d @ b_ > .05) for a, b_ in zip(m, n_)])
        from scipy.spatial import cKDTree
        d, _ = cKDTree(m[s]).query(m); out.append(p.part(s | (d < .028)))
    return out
arms, sleeves, boots, belt, buttons = new(0, 20), new(1, 19), new(2, 18), new(4, 10, 6, 7, 11, 16, 17), new(12, 13)
n0 = sum(len(p.F) for p in (face, arms, sleeves, boots, belt)); face, arms, sleeves, boots, belt = hidden([face, arms, sleeves, boots, belt]); print('unseen triangles gone', n0 - sum(len(p.F) for p in (face, arms, sleeves, boots, belt)))
wear = dict(body=face, eyes=eyes, brows=brows, lids=lids, inside=inside, holes=holes, buttons=buttons, arms=arms, sleeves=sleeves, boots=boots, belt=belt, hair=hair, hairFlip=flip, hairBack=back, hairShort=short, beard=full, longBeard=long_, mustache=stache, strawHat=straw, watchCap=watch, flatCap=flat, scarf=scarf, apron=apron)

# ---------------------------------------------------------------- bones: the same as all background people have, set into this body
at = {'spine_01': (0, 1.045, -.012), 'spine_02': (0, 1.150, -.012), 'spine_03': (0, 1.275, -.026), 'neck_01': (0, 1.462, -.046), 'Head': (0, 1.535, -.018), 'clavicle_l': (.020, 1.415, .000), 'upperarm_l': (.176, 1.392, -.056), 'lowerarm_l': (.268, 1.158, -.060), 'hand_l': (.372, .968, -.002),
      'thigh_l': (.096, .900, -.022), 'calf_l': (.131, .505, -.018), 'foot_l': (.172, .100, -.060), 'ball_l': (.204, .030, .062), 'x_lids': (0, 1.6262, .075), 'x_jaw': (0, 1.545, .010), 'x_mouth': (0, 1.534, .10), 'x_nose': (0, 1.572, .105), 'x_brow': (0, 1.633, .09)}
END = {'Head': (0, 1.75, -.012), 'ball_l': (.216, .012, .160), 'hand_l': (.405, .872, .026)}
u, inv = np.unique(np.round(P0[np.unique(F0[S0 == 20])], 5), axis=0, return_inverse=True); ix = np.full(len(P0), -1); ix[np.unique(F0[S0 == 20])] = inv.ravel(); T = ix[F0[S0 == 20]]; E_ = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); gr = coo_matrix((np.linalg.norm(u[E_[:, 0]] - u[E_[:, 1]], axis=1), (E_[:, 0], E_[:, 1])), (len(u),) * 2).tocsr()
TIPS = {'thumb': (.3787, .8244, .0900), 'pinky': (.4065, .7861, -.0152), 'ring': (.4083, .7635, .0144), 'middle': (.4196, .7565, .0483), 'index': (.4283, .7678, .0874)}          # fingers: the way from the tip back along the skin
LONG = {'thumb': (.027, .056, .092), 'pinky': (.020, .040, .070), 'ring': (.024, .049, .084), 'middle': (.025, .052, .090), 'index': (.024, .049, .086)}
dist = np.stack([dijkstra(gr, False, int(np.argmin(np.linalg.norm(u - t, axis=1)))) for t in TIPS.values()], 1); first = dist.argmin(1)
for i, (f, L) in enumerate(LONG.items()):
    mine = first == i; pts = []
    for a in L[:2]:
        w = .007; q = u[mine & (np.abs(dist[:, i] - a) < w)]
        while len(q) < 5: w += .003; q = u[mine & (np.abs(dist[:, i] - a) < w)]
        pts.append((q.min(0) + q.max(0)) / 2)
    base = pts[1] + unit(unit(pts[1] - pts[0]) * .6 + .4 * unit(np.array(at['hand_l']) - pts[1])) * (L[2] - L[1]); at[f + '_03_l'], at[f + '_02_l'], at[f + '_01_l'], END[f + '_03_l'] = pts[0], pts[1], base, np.array(TIPS[f])
for k in [k for k in at if k.endswith('_l')]: at[k[:-1] + 'r'] = np.array(at[k]) * [-1, 1, 1]
for k in [k for k in END if k.endswith('_l')]: END[k[:-1] + 'r'] = np.array(END[k]) * [-1, 1, 1]
at = {k: np.array(v, float) for k, v in at.items()}; X = ['x_lids', 'x_jaw', 'x_mouth', 'x_nose', 'x_brow']
names = ['root', 'pelvis'] + [b for b in REF['bones'] if b not in ('root', 'pelvis')] + X; PAR = {b: REF['bones'][b][0] for b in names if b in REF['bones']}; PAR.update(root=None, x_lids='Head', x_jaw='Head', x_mouth='x_jaw', x_nose='Head', x_brow='Head')
deep = lambda b: 0 if PAR[b] is None else 1 + deep(PAR[b]); names.sort(key=deep); NEXT = O['NEXT']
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
W = bind((0, at['thigh_l'][1] - .015, -.03)); HIPS = 1.0
for _ in range(20): HIPS += at['foot_l'][1] + .002 - ankle(W, HIPS)
print('hips', round(HIPS, 3))

# ---------------------------------------------------------------- who follows which bone
I = {b: i for i, b in enumerate(names)}
def follow(name, pc):
    P = pc.P; x, y, z = P.T; ax = np.abs(x); w = np.zeros((len(P), len(names))); side = [('l', x > 0), ('r', x <= 0)]
    def give(where, amount, to):          # take this share away from everything and give it to somebody else
        a = np.where(where, amount, 0); w[:] *= (1 - a)[:, None]
        for b, k in to: w[:, I[b]] += a * k
    def trunk_(neck=1):
        t = lambda j, h: smooth(at[j][1] - h, at[j][1] + h, y); a, b_, c_ = t('spine_01', .06), t('spine_02', .06), t('spine_03', .065); nk_ = neck * smooth(1.440, 1.500, y); hd = smooth(1.478, 1.532, y + .55 * z)
        for b, v in (('pelvis', 1 - a), ('spine_01', a * (1 - b_)), ('spine_02', b_ * (1 - c_)), ('spine_03', c_ * (1 - nk_)), ('neck_01', nk_ * (1 - hd)), ('Head', nk_ * hd)): w[:, I[b]] = v
        for s, me in side: give(me & (y > 1.2) & (y < 1.5), .50 * smooth(.100, .180, ax) * smooth(1.24, 1.36, y), [('clavicle_' + s, .65), ('upperarm_' + s, .35)])
    def legs():
        for s, me in side: q = 1 / (1 + np.exp(-(x if s == 'l' else -x) / .016)); a = smooth(.985, .800, y) * q; give(np.ones(len(P), bool), a * np.where(me, 1, 1), [('thigh_' + s, 1)]) if s == 'l' else None
        r = 1 / (1 + np.exp(x / .016)); a = smooth(.985, .800, y); l = 1 - r; w[:, I['thigh_l']] = 0; w[:] = w / np.maximum(w.sum(1, keepdims=True), 1e-9) * (1 - a)[:, None]; w[:, I['thigh_l']] += a * l; w[:, I['thigh_r']] += a * r
        for s in 'lr': k = smooth(at['calf_l'][1] + .06, at['calf_l'][1] - .06, y); t = w[:, I['thigh_' + s]].copy(); w[:, I['thigh_' + s]] = t * (1 - k); w[:, I['calf_' + s]] += t * k
    if name in ('body', 'holes', 'belt', 'buttons', 'apron', 'scarf'):
        trunk_(1 if name == 'body' else .4 if name == 'scarf' else 0)
        if name in ('body', 'belt', 'buttons'): legs()
        if name == 'apron':
            r = 1 / (1 + np.exp(x / .03)); a = .97 * smooth(.985, .66, y); w[:] *= (1 - a)[:, None]; w[:, I['thigh_l']] += a * (1 - r); w[:, I['thigh_r']] += a * r
    if name in ('arms', 'sleeves'):
        for s, m in side:
            sh, el, ha = at['upperarm_' + s], at['lowerarm_' + s], at['hand_' + s]; k0 = smooth(-.072, .066, (P - sh) @ unit(el - sh)); d = unit(unit(el - sh) + unit(ha - el)); k1 = smooth(-.050, .050, (P - el) @ d); k2 = smooth(-.026, .026, (P - ha) @ unit(ha - el))
            w[m, I['spine_03']], w[m, I['clavicle_' + s]] = ((1 - k0) * .42)[m], ((1 - k0) * .58)[m]; w[m, I['upperarm_' + s]] = (k0 * (1 - k1))[m]; w[m, I['lowerarm_' + s]] = (k0 * k1 * (1 - k2))[m]; w[m, I['hand_' + s]] = (k0 * k1 * k2)[m]
            if name == 'arms':
                Q = P[m] * [1 if s == 'l' else -1, 1, 1]; near = np.linalg.norm(u[None] - Q[:, None], axis=2).argmin(1); dd, f1 = dist[near], first[near]; rows = np.where(m)[0]
                for i, (f, L) in enumerate(LONG.items()):
                    r = rows[f1 == i]; e = dd[f1 == i, i]; j1, j2, j3 = smooth(L[2] + .008, L[2] - .014, e), smooth(L[1] + .008, L[1] - .008, e), smooth(L[0] + .007, L[0] - .007, e); w[r] *= (1 - j1)[:, None]
                    for b, v in ((1, j1 * (1 - j2)), (2, j1 * j2 * (1 - j3)), (3, j1 * j2 * j3)): w[r, I[f'{f}_0{b}_{s}']] += v
    if name == 'boots':
        for s, me in side: k = smooth(.155, .080, y); f = smooth(.035, .085, z) * smooth(.12, .08, y); w[me, I['calf_' + s]] = (1 - k)[me]; w[me, I['foot_' + s]] = (k * (1 - f))[me]; w[me, I['ball_' + s]] = (k * f)[me]
    if name in ('eyes', 'brows', 'lids', 'inside', 'hair', 'hairFlip', 'hairBack', 'hairShort', 'beard', 'longBeard', 'mustache', 'strawHat', 'watchCap', 'flatCap'): w[:, I['Head']] = 1
    if name == 'lids': w[:] = 0; w[:, I['x_lids']] = 1
    if name == 'brows': w[:] = 0; w[:, I['x_brow']] = 1
    if name in ('body', 'beard', 'longBeard', 'mustache', 'inside'):
        fr = z > .02; lipx = np.clip(1 - (ax / (WIDE + .002)) ** 2, 0, 1) ** .7; give(fr & (y > 1.47) & (name != 'mustache'), smooth(1.560, 1.505, y) * smooth(.0, .05, z) * (w[:, I['Head']] if name == 'body' else 1), [('x_jaw', 1)])
        if name == 'body': give(pc.low, lipx * smooth(1.506, 1.531, y), [('x_mouth', 1)]); give(fr, .9 * np.exp(-((y - 1.572) / .022) ** 2 - (x / .020) ** 2) * smooth(.100, .118, z), [('x_nose', 1)])
        if name == 'inside': give(np.ones(len(P), bool), lipx * smooth(0, 1, pc.t), [('x_mouth', 1)])
        if name in ('beard', 'longBeard'): give(y < 1.5315, lipx * smooth(1.500, 1.526, y) * .9, [('x_mouth', 1)])
    w = np.maximum(w, 0); K = np.argsort(-w, 1)[:, :4]; v = np.take_along_axis(w, K, 1); v[v < .01] = 0; bad = v.sum(1) < .5
    if bad.any(): print('!!', name, 'corners without a bone', bad.sum())
    v /= v.sum(1, keepdims=True); K[v == 0] = 0; return K.astype(np.uint8), v.astype(np.float32)

# ---------------------------------------------------------------- the picture: his own on top, the first one's hats below it. In the first cells: strands for beards, and the dark of his mouth
A = np.asarray(Image.open(RAW / 'first' / 'townsman.png').convert('RGB')); pal = O['reg']; sheet = np.vstack([tone, A[2048:]]).copy(); parts = np.vstack([lab, pal[2048:]]).copy()
rn = np.random.default_rng(7); xx = np.arange(1024); row = np.zeros(1024)
for w_ in (5, 11, 23, 47): row += np.interp(xx, np.arange(0, 1024 + w_, w_), rn.normal(size=len(np.arange(0, 1024 + w_, w_)))) * (w_ / 23) ** .4
row = (row - row.mean()) / row.std(); yy = np.arange(256)[:, None]; wob = (3.5 * np.sin(yy / 31)).astype(int); s_ = np.clip(.58 + .115 * row[(xx[None] + wob) % 1024] - .10 * (yy / 256 - .5), .30, .92); sr = np.where(s_ <= .0031308, s_ * 12.92, 1.055 * s_ ** (1 / 2.4) - .055); sheet[2048:2304, :1024] = (sr * 255).astype(np.uint8)[..., None]; parts[2048:2304, :1024] = PART['hair']
sheet[2048:2304, 768:1024] = 120; parts[2048:2304, 768:1024] = PART['dark']
Image.fromarray(sheet).save(RAW / 'townsman2.png'); Image.fromarray(parts).save(RAW / 'townsman2_parts.png')

# ---------------------------------------------------------------- write
P, N, UV, JN, WT, F, RANGE = [], [], [], [], [], [], {}; o = i0 = 0
for k, pc in wear.items():
    a, v = follow(k, pc); P.append(pc.P); N.append(unit(pc.N)); UV.append(pc.U); JN.append(a); WT.append(v); F.append(pc.F + o); o += len(pc.P); RANGE[k] = [i0, len(pc.F) * 3]; i0 += len(pc.F) * 3
print({k: v[1] // 3 for k, v in RANGE.items()})
chunks, views, accs = [], [], []; pos = 0
def put(a, typ, comp, mm=False):
    global pos; a = np.ascontiguousarray(a); raw = a.tobytes(); raw += b'\0' * (-len(raw) % 4); views.append(dict(buffer=0, byteOffset=pos, byteLength=len(raw))); pos += len(raw); chunks.append(raw); d = dict(bufferView=len(views) - 1, componentType=comp, count=len(a), type=typ)
    if mm: d.update(min=a.min(0).tolist(), max=a.max(0).tolist())
    accs.append(d); return len(accs) - 1
f4 = lambda l: np.vstack(l).astype('<f4'); prim = dict(attributes=dict(POSITION=put(f4(P), 'VEC3', 5126, True), NORMAL=put(f4(N), 'VEC3', 5126), TEXCOORD_0=put(f4(UV), 'VEC2', 5126), JOINTS_0=put(np.vstack(JN), 'VEC4', 5121), WEIGHTS_0=put(f4(WT), 'VEC4', 5126)), indices=put(np.vstack(F).astype('<u4').ravel(), 'SCALAR', 5125), material=0)
ibm = put(np.stack([np.linalg.inv(W[b]).T for b in names]).astype('<f4').reshape(-1, 16), 'MAT4', 5126); nodes = [dict(name='rig', children=[1, len(names) + 1], extras=dict(tall=1))]
for b in names:
    L = W[b] if PAR[b] is None else np.linalg.inv(W[PAR[b]]) @ W[b]; d = dict(name=b, translation=[float(v) for v in L[:3, 3]], rotation=O['rot'](L)); ch = [i + 1 for i, k in enumerate(names) if PAR[k] == b]
    if ch: d['children'] = ch
    if b == 'pelvis': d['extras'] = dict(hips=round(HIPS, 4))
    nodes.append(d)
nodes.append(dict(name='townsman2', mesh=0, skin=0, extras=dict(wear=RANGE)))
g = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[0])], nodes=nodes, meshes=[dict(name='townsman2', primitives=[prim])], skins=[dict(joints=list(range(1, len(names) + 1)), inverseBindMatrices=ibm, skeleton=1)], materials=[dict(name='cloth', doubleSided=True)], accessors=accs, bufferViews=views, buffers=[dict(byteLength=pos)])
js = json.dumps(g).encode(); js += b' ' * (-len(js) % 4); bn = b''.join(chunks); (RAW / 'townsman2.glb').write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(bn)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bn), b'BIN\0') + bn)
