"""THE TOWNSWOMAN: one body, many townswomen. The owner's Meshy model (Dec 29) from his Flow picture. Original: branch `originals`, people/townswoman/Townswoman.glb.
   python3 tools/atelier/packs/townswoman.py <Townswoman.glb> <raw folder>      needs numpy, scipy, Pillow, opencv, numba, bpy (only for its mathutils)
   then: node tools/atelier/packs/townsman2.mjs <raw folder> <folder that holds node_modules> townswoman
What it does: 1.68 m tall, takes her shells apart (hair, belt and trousers come off), closes the holes in her forehead, turns the raised strips there into brows of their own, mends and sorts her paint
(townswoman_paint.py), cuts her mouth open and gives her eyelids, makes three more kinds of hair out of HER hair, sews skirt, stockings, apron, bib, shawl and vest around her,
and gives her the same bones as all background people, so every move and pose fits. All pieces lie in ONE mesh; which corners belong to which piece stands in the node's extras `wear`."""
import sys, json, struct, io, copy
from pathlib import Path
import numpy as np
from PIL import Image
import bpy  # brings mathutils along
from mathutils import Vector; from mathutils.bvhtree import BVHTree
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra, connected_components; from scipy.spatial import cKDTree; from scipy import ndimage as nd
SRC, RAW = sys.argv[1], Path(sys.argv[2]); HERE = Path(__file__).resolve().parent; RAW.mkdir(exist_ok=True, parents=True); sys.path.insert(0, str(HERE)); TALL, H = 1.68, 2560          # H: 2048 lines of her own picture, below it cells for what is sewn here
from townswoman_paint import paint, PARTS, I as PART, MOUTH, HAIRLINE, smooth, front
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12); V3 = lambda v: Vector([float(a) for a in v])

# ---------------------------------------------------------------- read, 1.68 m, her shells (an edge that two triangles share holds them together)
b = Path(SRC).read_bytes(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); BIN = b[28 + n:]
def acc(i): a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; return np.frombuffer(BIN, {5126: '<f4', 5123: '<u2', 5125: '<u4'}[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
pr = J['meshes'][0]['primitives'][0]; at_ = pr['attributes']; P0 = acc(at_['POSITION']).astype(float); lo = P0[:, 1].min(); P0 = (P0 - [0, lo, 0]) * TALL / np.ptp(P0[:, 1]); N0 = acc(at_['NORMAL']).astype(float); U0 = acc(at_['TEXCOORD_0']).astype(float); F0 = acc(pr['indices']).reshape(-1, 3).astype(int)
v = J['bufferViews'][J['images'][J['textures'][J['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']]; PIC = np.asarray(Image.open(io.BytesIO(BIN[v.get('byteOffset', 0):][:v['byteLength']])).convert('RGB'))
def weld(P, F): u, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); return u, inv.ravel()[F]
def shells(P, F):
    u, T = weld(P, F); e = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); tri = np.tile(np.arange(len(T)), 3); k = e[:, 0].astype(np.int64) * len(u) + e[:, 1]; o = np.argsort(k, kind='stable'); k, tri = k[o], tri[o]; s = k[1:] == k[:-1]
    return connected_components(coo_matrix((np.ones(s.sum()), (tri[1:][s], tri[:-1][s])), (len(T),) * 2), False)[1]
NAMES = ['top', 'hair', 'pants', 'belt', 'buckle', 'loops', 'boots', 'arms', 'eyes', 'wisps', 'gone']; ID = {k: i for i, k in enumerate(NAMES)}; S0 = np.full(len(F0), -1); sh = shells(P0, F0); WISP = np.full(len(F0), -1)
for q in range(sh.max() + 1):
    m = sh == q; p = P0[F0[m]].reshape(-1, 3); hi = p.max(0)[1]; k = m.sum()
    w = 'top' if k > 8000 else 'hair' if k > 3000 else 'boots' if hi < .35 else 'arms' if k > 2000 else 'pants' if k > 1500 else ('belt' if k > 700 else 'loops' if k == 52 else 'buckle') if hi < 1.01 else 'eyes' if k == 284 else 'gone' if hi < 1.40 else 'wisps'; S0[m] = ID[w]
    if w == 'wisps': WISP[m] = p[:, 2].max() < -.05          # the two beside the bun belong to the bun
print({k: int((S0 == i).sum()) for k, i in ID.items()}); tone, lab, hexs = paint(P0, N0, U0, F0, S0, ID, PIC); print('her own colors', hexs)

class Piece:
    def __init__(s, P, N, U, F, low=None): s.P, s.N, s.U, s.F = np.array(P, float).reshape(-1, 3), np.array(N, float).reshape(-1, 3), np.array(U, float).reshape(-1, 2), np.array(F, int).reshape(-1, 3); s.low = np.zeros(len(s.P), bool) if low is None else low; s.w = None
    def part(s, keep): F = s.F[keep]; used, i = np.unique(F, return_inverse=True); q = Piece(s.P[used], s.N[used], s.U[used], i.reshape(-1, 3), s.low[used]); q.w = None if s.w is None else s.w[used]; return q
    def light(s, soft=None):          # new light after the shape has changed, one light where corners share a place
        fn = np.cross(s.P[s.F[:, 1]] - s.P[s.F[:, 0]], s.P[s.F[:, 2]] - s.P[s.F[:, 0]]); _, j = np.unique(np.round(s.P, 5), axis=0, return_inverse=True); j = j.ravel(); A = np.zeros((j.max() + 1, 3)); [np.add.at(A, j[s.F[:, k]], fn) for k in range(3)]; s.N = unit(A[j]); return s
    mid = property(lambda s: s.P[s.F].mean(1))
def join(*ps):
    o = np.cumsum([0] + [len(p.P) for p in ps[:-1]]); q = Piece(np.vstack([p.P for p in ps]), np.vstack([p.N for p in ps]), np.vstack([p.U for p in ps]), np.vstack([p.F + k for p, k in zip(ps, o)]), np.concatenate([p.low for p in ps]))
    if any(p.w is not None for p in ps): q.w = np.concatenate([np.zeros(len(p.P)) if p.w is None else p.w for p in ps])
    return q
def new(*s, only=None): keep = np.isin(S0, [ID[k] for k in s]); keep = keep if only is None else keep & only; return Piece(P0, N0, U0 * [1, 2048 / H], F0).part(keep)
def cut(p, f, near=None):          # cut along f = 0: the piece where f > 0, and the rest. near = only these triangles may be cut
    d = np.where(np.abs(f) < 2e-5, 2e-5, f); P, N, U, new_ = [list(a) for a in (p.P, p.N, p.U)] + [{}]; up, dn = [], []
    def mid(a, b_):
        k = (min(a, b_), max(a, b_))
        if k not in new_: t = d[a] / (d[a] - d[b_]); P.append(p.P[a] + (p.P[b_] - p.P[a]) * t); N.append(unit(p.N[a] + (p.N[b_] - p.N[a]) * t)); U.append(p.U[a] + (p.U[b_] - p.U[a]) * t); new_[k] = len(P) - 1
        return new_[k]
    for q, t in enumerate(p.F):
        s = d[t] > 0
        if s.all() or not s.any() or (near is not None and not near[q]): (up if d[t].mean() > 0 else dn).append(t); continue
        one = np.where(s == (s.sum() == 1))[0][0]; a, b_, c = t[one], t[(one + 1) % 3], t[(one + 2) % 3]; m1, m2 = mid(a, b_), mid(a, c); A, B = (up, dn) if s[one] else (dn, up); A.append([a, m1, m2]); B += [[m1, b_, c], [m1, c, m2]]
    q = Piece(P, N, U, np.vstack(up + dn)); k = np.arange(len(q.F)) < len(up); return q.part(k), q.part(~k)
def finer(p):          # every triangle becomes four
    e = {}; P, N, U, F = list(p.P), list(p.N), list(p.U), []
    def m(a, b_):
        k = (min(a, b_), max(a, b_))
        if k not in e: P.append((p.P[a] + p.P[b_]) / 2); N.append(unit(p.N[a] + p.N[b_])); U.append((p.U[a] + p.U[b_]) / 2); e[k] = len(P) - 1
        return e[k]
    for a, b_, c in p.F: x, y, z = m(a, b_), m(b_, c), m(c, a); F += [[a, x, z], [x, b_, y], [z, y, c], [x, y, z]]
    return Piece(P, N, U, F)
tree = lambda *ps: BVHTree.FromPolygons([tuple(v) for p in ps for v in p.P], [tuple(int(i) + o for i in t) for p, o in zip(ps, np.cumsum([0] + [len(p.P) for p in ps[:-1]])) for t in p.F])
def grid(P, U, wrap=False, flip=False):          # a sheet out of rows of points: P[row, column]
    r, c = P.shape[:2]; F = []
    for j in range(r - 1):
        for i in range(c if wrap else c - 1): a, b_, d, e = j * c + i, j * c + (i + 1) % c, (j + 1) * c + i, (j + 1) * c + (i + 1) % c; F += [[a, d, b_], [b_, d, e]]
    F = np.array(F); F = F[:, ::-1] if flip else F; return Piece(P.reshape(-1, 3), np.zeros((r * c, 3)), U.reshape(-1, 2), F).light()
def tube(path, rad, uv, sides=6, side=None, flat=1.0, caps=True):          # a round (or flat) band along a path; uv(t, k): where it lies in the picture
    path = np.array(path, float); t = np.linspace(0, 1, len(path)); d = unit(np.gradient(path, axis=0)); up = np.array([0, 0, 1.]) if side is None else np.array(side, float); P, U = [], []; rad = np.broadcast_to(rad, len(path)); s = None
    for i in range(len(path)):
        s = unit(np.cross(d[i], up)) if s is None else unit(s - d[i] * (s @ d[i])); o = np.cross(s, d[i])
        for k in range(sides + 1): a = 2 * np.pi * k / sides; P.append(path[i] + rad[i] * (s * np.cos(a) + o * np.sin(a) * flat)); U.append(uv(t[i], k / sides))
    return grid(np.array(P).reshape(len(path), sides + 1, 3), np.array(U).reshape(len(path), sides + 1, 2), flip=True)
def bez(*p, n=20): p = [np.array(q, float) for q in p]; t = np.linspace(0, 1, n)[:, None]; from math import comb; m = len(p) - 1; return sum(comb(m, i) * (1 - t) ** (m - i) * t ** i * q for i, q in enumerate(p))
def spline(pts, n):          # a soft line through all these points
    from scipy.interpolate import CubicSpline; p = np.array(pts, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; return CubicSpline(s, p)(np.linspace(0, s[-1], n))
CELL = dict(strands=(0, 2048, 512, 512), skirt=(512, 2048, 768, 512), apron=(1280, 2048, 384, 256), shawl=(1280, 2304, 384, 256), vest=(1664, 2048, 384, 256), fore=(1664, 2304, 256, 128), dark=(1920, 2304, 64, 64), rope=(1984, 2304, 64, 64), band=(1920, 2368, 64, 64), plain=(1984, 2368, 64, 64))
def at_cell(k, u, v): x, y, w, h = CELL[k]; u, v = np.clip(u, 0, 1), np.clip(v, 0, 1); return np.stack(np.broadcast_arrays((x + 3 + u * (w - 6)) / 2048, (y + 3 + v * (h - 6)) / H), -1)
def spot(part, bright=None):          # a place in the picture with just this part
    m = lab == PART[part]
    if bright: l = tone[..., 0].astype(float); m &= (l > bright[0]) & (l < bright[1])
    d = nd.distance_transform_edt(m); y, x = np.unravel_index(d.argmax(), d.shape); return np.array([(x + .5) / 2048, (y + .5) / H])

# ---------------------------------------------------------------- the head: brows, forehead, a mouth that opens, lids that close
top = new('top'); q = top.P[top.F]; c = q.mean(1); a = np.abs(c[:, 0]); e = np.linalg.norm(q - np.roll(q, 1, 1), axis=2).max(1)
strip = (a > .014) & (a < .070) & (q[:, :, 1].min(1) > 1.538) & (q[:, :, 1].max(1) < 1.5585) & (c[:, 2] > .09) & (e < .0068) & (c[:, 1] > np.interp(a, [.019, .0315, .0435, .0548, .0667], [1.543, 1.5475, 1.5499, 1.5478, 1.5435]) - .0004)
brows = top.part(strip); brows.U[:] = at_cell('plain', .5, .5); yc = np.interp(np.abs(brows.P[:, 0]), [.0175, .025, .034, .045, .056, .068], [1.5445, 1.5484, 1.5513, 1.5528, 1.5506, 1.5440]); brows.P[:, 1] = yc - .0006 + (brows.P[:, 1] - yc) * 1.32; brows.P = brows.P + brows.N * .0004; top = top.part(~strip)
def loops(p):          # the open edges, as rings of corners
    u, T = weld(p.P, p.F); E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); has = {(x, y) for x, y in E}; nxt, out = {}, []
    for x, y in has:
        if (y, x) not in has: nxt.setdefault(y, []).append(x)
    while any(nxt.values()):
        r = [next(k for k, l in nxt.items() if l)]
        while nxt.get(r[-1]):
            x = nxt[r[-1]].pop()
            if x in r: i = r.index(x); out.append(u[r[i:]]); r = r[:i + 1]          # back at a corner it has been to: one ring is closed
            else: r.append(x)
    return out
def fill(ring, uv, out):          # close a ring of corners with a flat patch (ears cut off one by one)
    ring = np.array(ring); c = ring.mean(0); o = unit(np.array(out, float)); s = unit(np.cross([0, 1, 0], o)); w = np.cross(o, s); Q = np.stack([(ring - c) @ s, (ring - c) @ w], 1); ix = list(range(len(Q))); F = []; area = lambda a, b_, c_: (b_[0] - a[0]) * (c_[1] - a[1]) - (b_[1] - a[1]) * (c_[0] - a[0])
    if sum(Q[i][0] * Q[(i + 1) % len(Q)][1] - Q[(i + 1) % len(Q)][0] * Q[i][1] for i in ix) < 0: ix = ix[::-1]
    while len(ix) > 3:
        best = None
        for j in range(len(ix)):
            a, b_, d = ix[j - 1], ix[j], ix[(j + 1) % len(ix)]; ar = area(Q[a], Q[b_], Q[d])
            if ar <= 1e-10 or any(k not in (a, b_, d) and min(area(Q[a], Q[b_], Q[k]), area(Q[b_], Q[d], Q[k]), area(Q[d], Q[a], Q[k])) > -1e-12 for k in ix): continue
            l = np.linalg.norm(Q[a] - Q[d]); best = min(best or (9, 0), (l, j))
        if best is None: break
        j = best[1]; F.append([ix[j - 1], ix[j], ix[(j + 1) % len(ix)]]); ix.pop(j)
    F.append(ix[:3]); return Piece(ring, np.tile(o, (len(ring), 1)), uv(ring), F)
FORE = (-.080, .080, 1.530, 1.610); fore_uv = lambda p: at_cell('fore', (p[:, 0] - FORE[0]) / .16, (FORE[3] - p[:, 1]) / .08); patches = []
for r in loops(top):
    m = r.mean(0)
    if len(r) < 3 or m[1] < 1.45: continue
    patches.append(fill(r, fore_uv, (np.sign(m[0]) * .3, .1, 1)) if m[2] > .05 else fill(r, lambda p: np.tile(spot('skin', (190, 210)), (len(p), 1)), (np.sign(m[0]), 0, -.6))); print('hole closed at', m.round(3), len(r))
top = join(top, *patches); wn = Piece(top.P, top.N, top.U, top.F).light().N; k = np.zeros(len(top.P), bool); k[-sum(len(p.P) for p in patches):] = True; near_ = cKDTree(np.vstack([p.P for p in patches])).query(top.P)[0] < 1e-4; top.N[near_] = wn[near_]
WIDE = .0268; c = top.mid; zone = (np.abs(c[:, 0]) < .040) & (c[:, 1] > 1.428) & (c[:, 1] < 1.468) & (c[:, 2] > .075); rest, lips = top.part(~zone), top.part(zone); lt = tree(top); front_ = lambda x, y: np.array(lt.ray_cast(Vector((x, y, .3)), Vector((0, 0, -1)))[0])
near = (np.abs(lips.P[lips.F][:, :, 0]) < WIDE + .003).any(1); above, below = cut(lips, lips.P[:, 1] - MOUTH(lips.P[:, 0]), near); below.low[:] = True
g = np.linspace(-WIDE, WIDE, 15); line = np.array([front_(x, MOUTH(x)) for x in g]); V, F_, low = [], [], []; MZ = line[7][2]
for j, t in enumerate(np.linspace(0, 1, 5)):          # the dark inside: folded away behind her lips until the lower one goes down
    for i in range(15): k = (1 - (g[i] / WIDE) ** 2) ** .5 if abs(g[i]) < WIDE else 0; V.append(line[i] + [0, .0017 * (1 - 2 * t) * k, -.0026 - .011 * np.sin(np.pi * t) * k]); low.append(t)
for j in range(4):
    for i in range(14): a = j * 15 + i; F_ += [[a, a + 15, a + 1], [a + 1, a + 15, a + 16]]
inside = Piece(V, [[0, 0, 1]] * len(V), np.tile(at_cell('dark', .5, .5), (len(V), 1)), F_); inside.w = np.array(low); SKIN = spot('skin', (195, 212)); LASH = at_cell('plain', .5, .5)
eyes = new('eyes')
def lid(s):
    p = eyes.part(np.sign(eyes.mid[:, 0]) == s); m = np.cross(p.P[p.F[:, 1]] - p.P[p.F[:, 0]], p.P[p.F[:, 2]] - p.P[p.F[:, 0]]); p = p.part(unit(m)[:, 2] > .35); p.P = p.P + p.N * .0015 + [0, 0, .0010]; mid = p.P.mean(0); p.P[:, :2] = mid[:2] + (p.P[:, :2] - mid[:2]) * [1.10, 1.10]; e = (p.P[:, 1] - p.P[:, 1].min()) / np.ptp(p.P[:, 1]); up, lash = cut(p, e - .15); up.U[:] = SKIN; lash.U[:] = LASH; return join(up, lash)
lids = join(lid(1), lid(-1)); body = join(rest, above, below); HT = tree(top)

# ---------------------------------------------------------------- hair. First her own without the bun, then a braid, loose hair and a high bun on it
own = new('hair'); wisp = new('wisps', only=WISP == 0); bunwisp = new('wisps', only=WISP == 1); C = np.array([0, 1.545, .004]); mir = copy.deepcopy(own); mir.P *= [-1, 1, 1]; mir.N *= [-1, 1, 1]; mir.F = mir.F[:, ::-1]; mir = mir.part((mir.mid[:, 0] > -.004) & (mir.mid[:, 2] > np.interp(mir.mid[:, 1], [1.43, 1.50, 1.53, 1.56], [-.086, -.113, -.124, -.20]))); mt = tree(mir)
def isbun(p):
    if p[1] > 1.512 or p[2] > -.060 or p[0] < -.004: return False
    if ((p[0] - .048) / .058) ** 2 + ((p[1] - 1.456) / .056) ** 2 < 1: return True
    h = mt.ray_cast(V3([p[0], p[1], -.4]), Vector((0, 0, 1))); return h[0] is None or p[2] < h[0][2] - .0035
m = np.array([isbun(p) for p in own.mid]); q = own.part(~m); l = shells(q.P, q.F); m[np.where(~m)[0][l != np.bincount(l).argmax()]] = True; bun, cap = own.part(m), own.part(~m); ck = cKDTree(np.vstack([cap.P, cap.mid])); mm = mir.mid; out_ = unit(np.cross(mir.P[mir.F[:, 1]] - mir.P[mir.F[:, 0]], mir.P[mir.F[:, 2]] - mir.P[mir.F[:, 0]])); pk = (mm[:, 1] < 1.53) & (mm[:, 2] < -.03) & (ck.query(mm)[0] > .003)
patch = mir.part(pk); cap = join(cap, patch); print('bun', len(bun.F), 'patch', len(patch.F))
def strand(path, wide, thick, out, tip=.12, start=.6, u0=0, w=0.25, seg=None):          # one lock: five corners wide, thick in the middle, thin at its end
    path = np.array(path); t = np.linspace(0, 1, len(path)); d = unit(np.gradient(path, axis=0)); o = unit(np.array(out) - d * (np.array(out) * d).sum(1, keepdims=True)); s = np.cross(d, o); P, U = [], []; sec = [(-1, -.35), (-.6, .55), (0, 1), (.6, .55), (1, -.35), (0, -.6), (-1, -.35)]
    for i, k in enumerate(t):
        ww = wide * (start + (1 - start) * np.sin(min(1, k / .35) * np.pi / 2)) * (1 - (1 - tip) * smooth(.62, 1, k) ** 1.2); h = thick * (.5 + .5 * np.sin(min(1, k / .3) * np.pi / 2)) * (1 - .75 * smooth(.7, 1, k))
        for j, (x, y) in enumerate(sec): P.append(path[i] + s[i] * x * ww + o[i] * y * h); U.append(at_cell('strands', u0 + w * (j / 4 if j < 5 else .5), k))
    return grid(np.array(P).reshape(len(t), 7, 3), np.array(U).reshape(len(t), 7, 2), flip=True)
ct = tree(cap)
def outer(d, t=None, far=.35): d = unit(np.array(d, float)); h = (t or ct).ray_cast(V3(C + d * far), V3(-d)); return C + d * (far - h[3]) if h[0] is not None else C + d * .1
rn = np.random.default_rng(11); jit = lambda a: rn.uniform(-a, a)
# loose hair: from her crown around the back, a closed sheet and over it broad locks that lie on each other, ends turned in, down to the shoulders
def fall(a, lift=0., long_=0., n=12, y0=1.625, curl=1.):          # a = where around her head (0 = straight back, + = her left)
    s, c_ = np.sin(a), -np.cos(a); r = np.array([s, 0, c_]); k = np.abs(s) ** 2; fr = smooth(.2, .9, c_); pts = []
    for y in (y0, 1.585, 1.545): d = np.array([s, 0, c_ * 1.02]); q = np.array([0, y, .004]); h = ct.ray_cast(V3(q + d * .3), V3(-d)); pts.append(q + d * ((.3 - h[3]) if h[0] is not None else .1))
    R = max(np.linalg.norm((pts[2] - [0, 0, .004]) * [1, 0, 1]), np.linalg.norm((pts[1] - [0, 0, .004]) * [1, 0, 1])); base = np.array([0, 0, .004]); hug = np.interp(k, [0, 1], [1.0, 1.02]); end = 1.385 - .012 * (1 - k) - long_
    pts = [pts[0] + r * (lift * .3 - .003), pts[1] + r * (lift * .8 + .002), pts[2] * [1, 0, 1] + [0, 1.545, 0] + r * (lift + .005)] + [base * 1 + r * (R * m * hug + lift) + [0, y, 0] for y, m in ((1.495, 1.055), (1.445, 1.045 + .02 * fr))] + [base + r * (R * (1.02 - .13 * curl) * hug + lift * .7) + [0, end, 0]]
    return spline(pts, n)
A0, NL, NC, NR = 1.80, 12, 121, 15; aa = np.linspace(-A0, A0, NC); ph = (aa + A0) / (2 * A0) * NL + .30 * np.sin(aa * 2.3 + 1); inl = ph % 1; idn = np.floor(ph).astype(int); llen = rn.uniform(-.010, .016, NL + 3)[idn + 1]; lout = rn.uniform(-.002, .005, NL + 3)[idn + 1]; hump = np.sqrt(np.clip(1 - (2 * inl - 1) ** 2, 0, 1)); cols = []
for i, a in enumerate(aa):          # every lock is round across, and pointed at its end
    p = fall(a, -.0005, llen[i] - .026 * (1 - hump[i] ** .8) , NR, 1.632, curl=.75); t = np.linspace(0, 1, NR); o = unit((p - [0, 0, .004]) * [1, 0, 1]); cols.append(p + o * ((-.0025 * (1 - smooth(0, .12, t)) + smooth(.05, .75, t) * (.0085 * hump[i] - .002 + lout[i] * .7))[:, None]))
sheet_ = np.stack(cols, 1); uu = np.stack([at_cell('strands', np.full(NR, abs(((i / (NC - 1) * 4) % 2) - 1)), np.linspace(.02, .97, NR)) for i in range(NC)], 1); L_ = [grid(sheet_, uu), grid(sheet_[:, ::3] - unit((sheet_[:, ::3] - [0, 0, .004]) * [1, 0, 1]) * np.linspace(.004, .009, NR)[:, None, None], uu[:, ::3], flip=True)]
for s in (-1, 1):          # in front of the ears, falling to her chin
    p = spline([outer([s * .86, .62, .34]) - [s * .003, 0, 0], outer([s * .97, .22, .42]) + [s * .003, 0, 0], [s * .1085, 1.515, .046], [s * .1065, 1.465, .044], [s * .0935, 1.408, .040]], 12); L_.append(strand(p, .0165, .0085, [[s, 0, .30]] * 12, start=.3, u0=.3, w=.35))
# a twisted strand around the back of her head, from temple to temple: it holds the loose hair and lies over the line where it begins
ta = np.linspace(-A0 - .12, A0 + .12, 100); cr = []
for a in ta: d = np.array([np.sin(a), 0, -np.cos(a) * 1.02]); q = np.array([0, 1.600 - .012 * np.cos(a) ** 2 * (np.cos(a) > 0) + .012 * smooth(1.2, 1.9, abs(a)), .004]); h = ct.ray_cast(V3(q + d * .3), V3(-d)); cr.append(q + d * (.3 - h[3] + .0045))
cr = nd.gaussian_filter1d(np.array(cr), 1.5, axis=0, mode='nearest'); d = unit(np.gradient(cr, axis=0)); o = unit((cr - [0, 0, .004]) * [1, 0, 1]); u2 = np.cross(d, o); tp = np.minimum(1, 6 * np.minimum(np.linspace(0, 1, 100), 1 - np.linspace(0, 1, 100))) * .75 + .25
for k in (0, np.pi): f_ = np.linspace(0, 1, 100) * 2 * np.pi * 11 + k; L_.append(tube(cr + (u2 * np.sin(f_)[:, None] * .0062 + o * np.cos(f_)[:, None] * .0036) * tp[:, None], .0074 * tp, lambda t_, k_, z=k: at_cell('strands', .1 + z * .15 + .3 * abs(2 * k_ - 1), (t_ * 9) % 1 * 0 + .1 + .8 * t_), sides=5, side=(0, 1, 0)))
loose = join(cap, *L_)
# a braid: out of her nape, over her left shoulder, down to her chest
BR = spline([(.010, 1.474, -.080), (.052, 1.440, -.092), (.092, 1.408, -.066), (.110, 1.386, -.014), (.106, 1.366, .046), (.098, 1.318, .096), (.092, 1.262, .131), (.088, 1.205, .157), (.086, 1.160, .165)], 64); d = unit(np.gradient(BR, axis=0)); ou = np.array([smooth(.2, .45, np.linspace(0, 1, 64)) * 0 + .35, .6 * np.sin(np.linspace(0, 1, 64) * np.pi), np.interp(np.linspace(0, 1, 64), [0, .25, .45, 1], [-1, -.5, .4, 1])]).T; ou = unit(ou - d * (ou * d).sum(1, keepdims=True)); si = np.cross(d, ou); t = np.linspace(0, 1, 64); size = np.interp(t, [0, .12, .5, .93, 1], [1.05, 1.05, .95, .62, .5]); knots = 7.2
parts_ = []
for k in range(3):
    ph = 2 * np.pi * (t * knots / 1 + k / 3); q = BR + si * (np.sin(ph) * .0145 * size)[:, None] + ou * (np.sin(2 * ph) * .0068 * size)[:, None]; parts_.append(tube(q, .0118 * size, lambda t_, k_, u=k * .31: at_cell('strands', u + .3 * abs(2 * k_ - 1), (t_ * 5) % 1 if False else t_), sides=6, side=(0, 0, 1)))
tie = tube([BR[-1] - d[-1] * .006, BR[-1] - d[-1] * .002, BR[-1] + d[-1] * .003, BR[-1] + d[-1] * .007], [.0105, .0125, .0125, .0105], lambda t_, k_: at_cell('band', t_, k_), 8); tail = [strand(bez(BR[-1], BR[-1] + d[-1] * .02 + [s * .004, 0, .004], BR[-1] + d[-1] * .045 + [s * .005, 0, 0], n=6), .0085, .0085, [[0, 0, 1]] * 6, start=.7, tip=.1, u0=.2 + s * .2) for s in (-1, 0, 1)]
for p in (*parts_, tie, *tail): p.w = np.clip(cKDTree(BR).query(p.P)[1] / 63, 1e-3, 1)
braid = join(cap, *parts_, tie, *tail)
# the bun, turned up onto the back of her crown
bc = bun.P[(bun.P[:, 2] > -.105)].mean(0); axis = unit(bun.P.mean(0) - bc); to = unit(np.array([0, .86, -.52])); v = np.cross(axis, to); K_ = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); R_ = np.eye(3) + K_ + K_ @ K_ / (1 + axis @ to); high = copy.deepcopy(bun); ba = outer(to); high.P = (bun.P - bc) @ R_.T * [1.12, 1.0, 1.12] + ba - to * .006; high.N = bun.N @ R_.T; highbun = join(cap, high)
hair, loose, braid, highbun = join(own, wisp, bunwisp), join(loose, wisp), join(braid, wisp), join(highbun, wisp)

# ---------------------------------------------------------------- clothes. First what they lie on
boots, arms, belt, pants = new('boots'), new('arms'), new('belt', 'buckle', 'loops'), new('pants'); cp = pants.mid; pants = pants.part(~((cp[:, 1] > .972) & (np.abs(cp[:, 0]) < .12) & (cp[:, 2] > -.08) & (cp[:, 2] < .115)))          # without the lid on top
ARM = lambda y: np.interp(y, [1.10, 1.165, 1.25, 1.335, 1.36, 1.40], [.175, .152, .160, .178, .172, .15]); shirt = top.part(top.mid[:, 1] < 1.40); st, wt = tree(shirt), tree(new('belt', 'pants'))
def ring_at(t, y, z0=.018, n=72, far=.5):          # how far away the surface is, all around, at this height
    r = np.zeros(n)
    for i in range(n): a = 2 * np.pi * i / n; d = Vector((np.sin(a), 0, np.cos(a))); h = t.ray_cast(Vector((0, y, z0)) + d * far, -d); r[i] = far - h[3] if h[0] is not None else np.nan
    return r
ring = lambda f, a: (lambda q: np.r_[q, q[0]])(f(a[:-1]))          # all around without a seam: the last point is the first one
NA = 96; th = np.linspace(0, 2 * np.pi, NA + 1); Z0 = .018; hipt = tree(new('pants')); full = lambda y, t: np.interp(th, np.linspace(0, 2 * np.pi, 73), np.r_[ring_at(t, y), ring_at(t, y)[0]])
w0 = full(.945, hipt) - .001; hp = ring(lambda a: nd.gaussian_filter1d(a, 3, mode='wrap'), np.maximum(full(.86, hipt), full(.82, hipt))) + .010
fold = .55 * np.cos(11 * th + .6 + .5 * np.sin(2 * th)) + .30 * np.cos(17 * th + 2.0) + .25 * np.cos(6 * th + 1.1)
HEM = .245
def skirt_r(y): k = smooth(.945, .855, y); f = np.clip((.86 - y) / (.86 - HEM), 0, 1); oval = np.sqrt((.272 * np.sin(th)) ** 2 + (.240 * np.cos(th)) ** 2); r = w0 * (1 - k) + hp * k; g_ = f ** .92; return r * (1 - g_) + oval * g_ + fold * (.0020 + .0215 * f ** 1.15) * smooth(.95, .88, y) + .0016 * np.cos(48 * th) * smooth(.95, .925, y) * smooth(.84, .92, y)
def place(r, y, z=None): return np.stack([r * np.sin(th), np.broadcast_to(y, r.shape), r * np.cos(th) + Z0], -1)
ys = np.r_[.966, .950, .936, .912, .88, .84, .79, .73, .67, .60, .53, .46, .39, .33, .28, HEM]; rows = [place(skirt_r(y), y + .010 * np.cos(3 * th + .5) * smooth(.6, HEM, y)) for y in ys]; lip = rows[-1].copy(); lip[:, [0, 2]] *= .965; lip[:, 1] += .004; rows += [lip, lip * [.99, 1, .99] + [0, .035, 0]]
vv = np.r_[(ys[0] - ys) / (ys[0] - HEM), 1, .95]; skirt = grid(np.array(rows), np.stack([at_cell('skirt', th / (2 * np.pi), np.full(NA + 1, v_)) for v_ in vv]), flip=False)
# the apron lies on the skirt, its band where the belt would be
def apron_r(y): return ring(lambda a: nd.gaussian_filter1d(nd.maximum_filter1d(a, 7, mode='wrap'), 2.2, mode='wrap'), skirt_r(y)) + .012 + .010 * smooth(.95, .88, y) * smooth(.40, .50, y)          # room for the folds under it where the cloth bends, at her hip and, when she sits, at her knees
hw = 1.02; NT = 19; ta = np.linspace(-hw, hw, NT); AY = np.r_[.962, .935, .90, .865, .825, .785, .74, .70, .64, .58, .54, .50, .46, .43]          # rows where it bends (hip, knee): nothing of it is taken away when it is packed; arow = []
for i, y in enumerate(AY):
    sh_ = np.interp(y, [.43, .47, .54, .96], [.84, .95, 1, .92]); a = ta * sh_; r = np.interp(a % (2 * np.pi), th, apron_r(y)); arow.append(np.stack([r * np.sin(a), np.full(NT, y) + .010 * (1 - np.abs(ta / hw) ** 4) * 0, r * np.cos(a) + Z0], -1))
arow = np.array(arow); auv = np.stack([at_cell('apron', (ta / hw + 1) / 2, np.full(NT, .30 + .70 * (AY[0] - y) / (AY[0] - AY[-1]))) for y in AY]); under = arow.copy(); under[:, :, [0, 2]] -= .004 * np.stack([np.sin(ta), np.cos(ta)], -1); panel = grid(arow, auv)
rim_ = np.vstack([arow[:, 0], arow[-1, 1:-1], arow[::-1, -1]]); rin = np.vstack([under[:, 0], under[-1, 1:-1], under[::-1, -1]]); panel = join(panel, grid(np.stack([rim_, rin]), np.broadcast_to(at_cell('apron', .02, .6), (2, len(rim_), 2)).copy(), flip=True))
bb = np.nanmax([full(y, hipt) for y in (.93, .945, .96, .975)] + [full(.99, st)], 0); bb = ring(lambda a: nd.gaussian_filter1d(a, 2, mode='wrap'), bb) + .006; prof = [(.941, -.004), (.939, .003), (.950, .0055), (.968, .0040), (.980, .0010), (.980, -.008)]; band = grid(np.array([place(bb + d_, y)[::2] for y, d_ in prof]), np.stack([at_cell('apron', th / (2 * np.pi), np.full(NA + 1, .02 + .03 * i))[::2] for i in range(6)]), flip=True)
zb = -(bb[NA // 2]) + Z0 - .010; aw = lambda t_, k_: at_cell('apron', .2 + .5 * t_, .12 + .1 * k_); bow = [tube(bez((0, .962, zb), (s * .03, .995, zb - .012), (s * .075, .985, zb - .010), (s * .072, .945, zb - .008), (s * .03, .945, zb - .008), (0, .960, zb), n=12), np.r_[.006, .010, .013, .015, .015, .015, .015, .015, .014, .012, .009, .006], aw, 6, (0, 0, 1), .30) for s in (-1, 1)]
bow += [tube(bez((0, .960, zb), (s * .02, .92, zb - .012), (s * .035, .86, zb - .016 - .01 * s), (s * .045, .78, zb - .022), n=8), np.linspace(.008, .016, 8), aw, 6, (0, 0, 1), .22) for s in (-1, 1)]; bow.append(tube([(0, .972, zb - .004), (0, .966, zb - .010), (0, .956, zb - .010), (0, .950, zb - .004)], [.006, .012, .012, .006], aw, 6, (1, 0, 0), .8)); apron = join(panel, band, *bow)
# a bib on it, with two straps that cross on her back
ft = tree(shirt, new('belt', 'pants'))
def on_front(x, y, gap): h = ft.ray_cast(Vector((x, y, .5)), Vector((0, 0, -1))); return np.array([x, y, h[0][2] + gap])
by = np.linspace(.972, 1.215, 9); bx = np.linspace(-1, 1, 11); G = np.array([[on_front(x * np.interp(y, [.97, 1.215], [.092, .072]), y, .011) for x in bx] for y in by]); G[..., 2] = np.maximum(nd.gaussian_filter(G[..., 2], 1.2, mode='nearest'), G[..., 2]); G[0, :, 2] = np.maximum(G[0, :, 2], [on_front(p[0], p[1], .02)[2] for p in G[0]]); buv = np.stack([at_cell('apron', .25 + .25 * (bx + 1), np.full(11, .30 + .15 * (1.215 - y) / .243)) for y in by]); in_ = G - [0, 0, .004]
bib = [grid(G, buv, flip=True), grid(in_, buv), grid(np.stack([np.vstack([G[:, 0], G[-1, 1:-1], G[::-1, -1]]), np.vstack([in_[:, 0], in_[-1, 1:-1], in_[::-1, -1]])]), np.broadcast_to(at_cell('apron', .3, .32), (2, 27, 2)).copy())]
def lay(pts, gap, n):          # a line that lies on her shirt
    p = spline(pts, n); out = []
    for q in p: h, m, _, _ = st.find_nearest(V3(q)); m = np.array(m); m = m if m @ (np.array(q) - [0, q[1] - .02, .0]) > 0 else -m; out.append((np.array(h) + m * gap, m))
    a = np.array([o[0] for o in out]); m = np.array([o[1] for o in out]); return nd.gaussian_filter1d(a, 1.0, axis=0, mode='nearest'), unit(nd.gaussian_filter1d(m, 1.5, axis=0, mode='nearest'))
def ribbon(a, m, w, thick, uv): d = unit(np.gradient(a, axis=0)); s = unit(np.cross(d, m)); sec = [(-1, 0), (-1, 1), (1, 1), (1, 0), (-1, 0)]; P = np.array([[a[i] + s[i] * x * w + m[i] * y * thick for x, y in sec] for i in range(len(a))]); return grid(P, np.array([[uv(i / (len(a) - 1), j / 4) for j in range(5)] for i in range(len(a))]), flip=False)
for s in (-1, 1): a, m = lay([(s * .066, 1.205, .16), (s * .074, 1.27, .13), (s * .090, 1.335, .06), (s * .092, 1.368, -.01), (s * .080, 1.34, -.07), (s * .045, 1.24, -.11), (0, 1.14, -.10), (-s * .040, 1.05, -.09), (-s * .058, .985, -.09)], .0065, 34); bib.append(ribbon(a, m, .0125, .0035, lambda t_, k_: at_cell('apron', .1 + .8 * t_, .16 + .08 * k_)))
bib = join(*bib)
# the vest: her own shirt without sleeves, lifted and taken in at the waist, laced in front. Without a vest she wears the piece of shirt it covers
def vest_f(p, low=True):
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; arm = np.interp(y, [1.155, 1.17, 1.21, 1.28, 1.40], [.30, .150, .132, .126, .128]) - x; fr = z > .0; neck = np.where(fr, x - np.interp(y, [1.02, 1.12, 1.15, 1.25, 1.38], [.007, .010, .022, .066, .088]), np.interp(x, [0, .06, .10], [1.352, 1.362, 1.40]) - y); return np.minimum(np.minimum(arm, neck), y - .985 if low else 1)
tors = shirt.part((np.abs(shirt.mid[:, 0]) < .19) & (shirt.mid[:, 1] > .95) & (shirt.mid[:, 1] < 1.40)); tl = shells(tors.P, tors.F); tors = tors.part(tl == np.bincount(tl).argmax()); nm = unit(np.cross(tors.P[tors.F[:, 1]] - tors.P[tors.F[:, 0]], tors.P[tors.F[:, 2]] - tors.P[tors.F[:, 0]])); tors = tors.part((nm * unit(tors.mid - [0, 0, .015] - tors.mid * [0, 1, 0])).sum(1) > -.35)
def shell(p, f, gap, thick, uv, soft=6, bend=None, times=1):          # cloth: cut out of what lies under it, made smooth, lifted, with an edge
    for _ in range(times): p = finer(p)
    p, _ = cut(p, f(p.P)); u, T = weld(p.P, p.F); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; l = shells(u, T); T = T[l == np.bincount(l).argmax()]; used, T = np.unique(T, return_inverse=True); u = u[used]; T = T.reshape(-1, 3); E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); has = {(x, y) for x, y in E}; ed = [(x, y) for x, y in has if (y, x) not in has]; rim = np.zeros(len(u), bool); rim[np.array(ed).ravel()] = True
    A = coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (len(u),) * 2).tocsr(); A.data[:] = 1; Ae = coo_matrix((np.ones(len(ed) * 2), (np.r_[[a for a, _ in ed], [b_ for _, b_ in ed]], np.r_[[b_ for _, b_ in ed], [a for a, _ in ed]])), (len(u),) * 2).tocsr(); da, de = np.maximum(A.sum(1).A1 if hasattr(A.sum(1), 'A1') else np.asarray(A.sum(1)).ravel(), 1), np.maximum(np.asarray(Ae.sum(1)).ravel(), 1); q = u.copy()
    for _ in range(soft): m = (A @ q) / da[:, None]; me = (Ae @ q) / de[:, None]; q = np.where(rim[:, None], q * .5 + me * .5, q * .4 + m * .6)
    n_ = Piece(q, q * 0, q[:, :2] * 0, T).light().N; q = q + n_ * gap
    if bend: q = bend(q)
    for i in range(len(q)):          # never under what it lies on
        h = st.ray_cast(V3(q[i] + n_[i] * .06), V3(-n_[i]), .10)
        if not bend and h[0] is not None and .06 - h[3] > -gap * .6: q[i] = q[i] + n_[i] * (.06 - h[3] + gap * .6)
    n_ = Piece(q, q * 0, q[:, :2] * 0, T).light().N; ins = q - n_ * thick; o = len(q); R = np.array([[[a, a + o, b_], [b_, a + o, b_ + o]] for a, b_ in ed]).reshape(-1, 3); P = np.vstack([q, ins]); a = Piece(P, np.vstack([n_, n_]), uv(np.vstack([u, u])), np.vstack([T, R])); a.ed = ed; a.n = n_; return a
cyl = lambda name, y0, y1: (lambda p: at_cell(name, (np.abs(np.arctan2(p[:, 0], p[:, 2] - .01)) / np.pi + 1) / 2, (y1 - p[:, 1]) / (y1 - y0)))
def waist(p): x, y, z = p.T; k = .105 * np.exp(-((y - 1.055) / .055) ** 2); return np.stack([x * (1 - k), y, np.where(z < .015, .015 + (z - .015) * (1 - k * .6), .015 + (z - .015) * (1 - k * .55))], 1)
vest = shell(tors, vest_f, .0085, .007, cyl('vest', .98, 1.38), soft=5, bend=waist); shirtIn, body = cut(body, np.where((np.abs(body.P[:, 0]) < np.where(body.P[:, 1] < 1.155, .158, 1)) & (body.P[:, 1] < 1.40), np.minimum(np.minimum(vest_f(body.P, False) - .012, 1.36 - body.P[:, 1]), 1), -1)); vt = tree(vest); lace = []
for p in (body, shirtIn): m = (p.P[:, 1] < 1.40) & (np.abs(p.P[:, 0]) < np.where(p.P[:, 1] < 1.155, .158, 1)); p.P = p.P - p.N * (.0060 * smooth(.0005, .009, vest_f(p.P, False)) * smooth(1.368, 1.350, p.P[:, 1]) * m)[:, None]          # under the vest the shirt lies a little lower, so it never looks through
def on_vest(x, y): h = vt.ray_cast(Vector((x, y, .5)), Vector((0, 0, -1))); return np.array([x, y, (h[0][2] if h[0] is not None else on_front(x, y, .006)[2]) + .003])
for i in range(5):
    y = 1.012 + i * .026
    for s in (-1, 1): a_, b_ = on_vest(-s * .017, y), on_vest(s * .017, y + .020); m_ = (a_ + b_) / 2; m_[2] = max(m_[2], a_[2], b_[2]) + .002; lace.append(tube(bez(a_ - [0, 0, .004], a_ + [0, 0, .002], m_, b_ + [0, 0, .002], b_ - [0, 0, .004], n=7), .0021, lambda t_, k_: at_cell('rope', .5, .5), 5))
yk = 1.012 + 4 * .026 + .022; kk = on_vest(0.012, yk) * [0, 1, 1] + [0, 0, .006]; lace += [tube(bez(kk, kk + [s * .022, .012, .006], kk + [s * .030, -.006, .004], kk + [s * .004, -.004, .002], n=9), .0020, lambda t_, k_: at_cell('rope', .5, .5), 5) for s in (-1, 1)] + [tube(bez(kk, kk + [s * .008, -.02, .006], kk + [s * .012, -.045, .004], n=7), .0020, lambda t_, k_: at_cell('rope', .5, .5), 5) for s in (-1, 1)]; laces = join(*lace)
# the shawl: over shoulders and upper arms, a point on her back, knotted on her chest
def shawl_f(p):
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; k = smooth(.030, -.030, z); lowf = np.interp(x, [0, .05, .12, .16, .20, .30], [1.185, 1.182, 1.205, 1.215, 1.205, 1.185]); lowb = np.interp(x, [0, .06, .12, .16, .20, .30], [1.045, 1.100, 1.165, 1.200, 1.195, 1.185]); kn = smooth(-.070, -.045, z); neck = (x - np.interp(y, [1.19, 1.21, 1.30, 1.385], [.000, .008, .056, .088])) * kn + .03 * (1 - kn); return np.minimum(np.minimum(y - (lowf * (1 - k) + lowb * k), neck), 1.366 - y)
c = shirt.mid; upper = shirt.part((c[:, 1] > 1.0) & (np.abs(c[:, 0]) < .30)); uvm = upper.U[upper.F].mean(1); upper = upper.part(lab[np.clip((uvm[:, 1] * H).astype(int), 0, 2047), np.clip((uvm[:, 0] * 2048).astype(int), 0, 2047)] == PART['shirt']); shawl = shell(upper, shawl_f, .0165, .005, cyl('shawl', 1.04, 1.38), soft=16); q = shawl.P; ed = shawl.ed; fr = []
for a, b_ in ed:          # a fringe along the lower edge
    A_, B_ = q[a], q[b_]
    if A_[1] > 1.255 or (A_[2] > .05 and abs(A_[0]) < .06 and A_[1] > 1.20): continue
    L = np.linalg.norm(B_ - A_)
    for k in np.arange(rn.uniform(0, .0085), L, .0085): p_ = A_ + (B_ - A_) * k / L; s = unit(B_ - A_) * .0032; dn = np.array([0, -1, 0]) + shawl.n[a] * .22; l_ = .024 + jit(.004); fr.append(Piece([p_ - s, p_ + s, p_ + s * .7 + dn * l_, p_ - s * .7 + dn * l_], [shawl.n[a]] * 4, at_cell('shawl', np.array([.1, .12, .12, .1]), np.array([.9, .9, .99, .99])), [[0, 1, 2], [0, 2, 3]]))
kc = on_front(0, 1.198, .025); su = lambda t_, k_: at_cell('shawl', .3 + .2 * k_, .3 + .3 * t_); knot = [tube([kc + [-.020, .004, -.010], kc + [-.013, .003, .001], kc + [0, 0, .004], kc + [.013, -.003, .001], kc + [.020, -.004, -.010]], [.008, .015, .0165, .015, .008], su, 8, (0, 0, 1), .8)] + [tube(bez(kc + [s * .004, -.008, 0], kc + [s * .014, -.03, .006], kc + [s * .020, -.065, .000], kc + [s * .030, -.098 - .012 * s, -.004], n=8), np.r_[.007, .010, .014, .017, .019, .020, .020, .019], su, 6, (0, 0, 1), .30) for s in (-1, 1)]
print('shawl', len(shawl.F), 'fringe', len(fr)); shawl = join(shawl, *fr, *knot)
# stockings: her trousers, slim, only what a skirt can show
sk = pants.mid[:, 1] < .74; stock = pants.part(sk); LEGX = lambda y: np.interp(y, [.28, .33, .43, .53, .63, .73], [.148, .145, .137, .122, .110, .098]); LEGZ = lambda y: np.interp(y, [.28, .33, .43, .53, .63, .73], [-.043, -.037, -.016, .006, .009, .008]); s_ = np.where(stock.P[:, 0] > 0, 1, -1); y = stock.P[:, 1]; k = np.interp(y, [.27, .32, .40, .50, .62, .74], [.94, .72, .60, .50, .46, .46]); stock.P = np.stack([s_ * LEGX(y) + (stock.P[:, 0] - s_ * LEGX(y)) * k, y, LEGZ(y) + (stock.P[:, 2] - LEGZ(y)) * k], 1); stock.light(); stock.U[:] = stock.U

# ---------------------------------------------------------------- what nobody can ever see is gone (arms may move, so everything within 3 cm of something seen stays)
def hidden(ps, also=()):
    t = tree(*ps, *also); r = np.random.default_rng(3); D = unit(r.normal(size=(90, 3))); D = D[D[:, 1] > -.8]; out = []
    for p in ps:
        m = p.mid; n_ = unit(np.cross(p.P[p.F[:, 1]] - p.P[p.F[:, 0]], p.P[p.F[:, 2]] - p.P[p.F[:, 0]])); s = np.array([any(t.ray_cast(V3(a + b_ * 6e-4), V3(d), 3)[0] is None for d in D if d @ b_ > .05) for a, b_ in zip(m, n_)]); d, _ = cKDTree(m[s]).query(m); out.append(p.part(s | (d < .026)))
    return out
n0 = sum(len(p.F) for p in (body, shirtIn, arms, boots, belt, pants)); body, shirtIn, arms, boots, belt, pants = hidden([body, shirtIn, arms, boots, belt, pants], [skirt] if False else []); print('unseen triangles gone', n0 - sum(len(p.F) for p in (body, shirtIn, arms, boots, belt, pants)))
wear = dict(body=body, eyes=eyes, brows=brows, lids=lids, inside=inside, arms=arms, boots=boots, shirtIn=shirtIn, pants=pants, belt=belt, skirt=skirt, stockings=stock, apron=apron, bib=bib, vest=vest, laces=laces, shawl=shawl, hair=hair, hairLoose=loose, hairBraid=braid, hairHigh=highbun)

# ---------------------------------------------------------------- bones: the same as all background people have, set into this body
REF = json.loads((HERE / 'people_rest.json').read_text())
at = {'spine_01': (0, .985, .008), 'spine_02': (0, 1.085, .008), 'spine_03': (0, 1.205, -.004), 'neck_01': (0, 1.380, -.026), 'Head': (0, 1.449, -.004), 'clavicle_l': (.019, 1.335, -.004), 'upperarm_l': (.150, 1.298, -.020), 'lowerarm_l': (.252, 1.095, -.032), 'hand_l': (.355, .908, .022),
      'thigh_l': (.088, .850, .002), 'calf_l': (.127, .482, -.002), 'foot_l': (.167, .095, -.044), 'ball_l': (.198, .028, .062), 'x_lids': (0, 1.5262, .075), 'x_jaw': (0, 1.458, .010), 'x_mouth': (0, 1.448, MZ - .008), 'x_nose': (0, 1.485, .118), 'x_brow': (0, 1.549, .10)}
END = {'Head': (0, 1.652, .002), 'ball_l': (.211, .012, .140), 'hand_l': (.385, .822, .042)}
A = arms.part(arms.mid[:, 0] > 0); u, T = weld(A.P, A.F); E_ = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); gr = coo_matrix((np.linalg.norm(u[E_[:, 0]] - u[E_[:, 1]], axis=1), (E_[:, 0], E_[:, 1])), (len(u),) * 2).tocsr(); gr = gr.maximum(gr.T)
wr = int(np.argmin(np.linalg.norm(u - np.array(at['hand_l']), axis=1))); dw = dijkstra(gr, False, wr); dw[~np.isfinite(dw)] = 0; cand = (u[:, 1] < .82); tips = []          # finger tips: the five farthest ends of her hand
while len(tips) < 5: i = int(np.argmax(np.where(cand, dw, -1))); tips.append(i); cand &= dijkstra(gr, False, i) > .078
tips = u[tips]; th_ = tips[np.argmin(tips[:, 0] + (tips[:, 1] < .765) * 1)]; rest_ = np.array(sorted([t for t in tips if not np.allclose(t, th_)], key=lambda t: t[2])); TIPS = dict(thumb=th_, pinky=rest_[0], ring=rest_[1], middle=rest_[2], index=rest_[3]); print('tips', {k: v.round(3).tolist() for k, v in TIPS.items()})
LONG = {'thumb': (.025, .051, .085), 'pinky': (.018, .036, .062), 'ring': (.022, .045, .077), 'middle': (.024, .049, .083), 'index': (.022, .045, .078)}
dist = np.stack([dijkstra(gr, False, int(np.argmin(np.linalg.norm(u - t, axis=1)))) for t in TIPS.values()], 1); first = dist.argmin(1)
for i, (f, L) in enumerate(LONG.items()):
    mine = first == i; pts = []
    for a in L[:2]:
        w = .007; q = u[mine & (np.abs(dist[:, i] - a) < w)]
        while len(q) < 5: w += .003; q = u[mine & (np.abs(dist[:, i] - a) < w)]
        pts.append((q.min(0) + q.max(0)) / 2)
    base = pts[1] + unit(unit(pts[1] - pts[0]) * .6 + .4 * unit(np.array(at['hand_l']) - pts[1])) * (L[2] - L[1]); at[f + '_03_l'], at[f + '_02_l'], at[f + '_01_l'], END[f + '_03_l'] = pts[0], pts[1], base, np.array(TIPS[f])
for D_ in (at, END):
    for k in [k for k in D_ if k.endswith('_l')]: D_[k[:-1] + 'r'] = np.array(D_[k]) * [-1, 1, 1]
at = {k: np.array(v, float) for k, v in at.items()}; SKIRT = {'x_skirt_' + k: v for k, v in dict(f=(0, .860, .030), b=(0, .860, -.010), l=(.050, .860, .010), r=(-.050, .860, .010), f2=(0, .490, .030), b2=(0, .490, -.010), l2=(.050, .490, .010), r2=(-.050, .490, .010)).items()}; at.update({k: np.array(v) for k, v in SKIRT.items()}); X = ['x_lids', 'x_jaw', 'x_mouth', 'x_nose', 'x_brow', *SKIRT]
names = ['root', 'pelvis'] + [b for b in REF['bones'] if b not in ('root', 'pelvis')] + X; PAR = {b: REF['bones'][b][0] for b in names if b in REF['bones']}; PAR.update(root=None, x_lids='Head', x_jaw='Head', x_mouth='x_jaw', x_nose='Head', x_brow='Head', **{k: 'pelvis' for k in SKIRT})
deep = lambda b: 0 if PAR[b] is None else 1 + deep(PAR[b]); names.sort(key=deep); NEXT = {'pelvis': 'spine_01', 'spine_01': 'spine_02', 'spine_02': 'spine_03', 'spine_03': 'neck_01', 'neck_01': 'Head'}
for s in 'lr': NEXT.update({f'clavicle_{s}': f'upperarm_{s}', f'upperarm_{s}': f'lowerarm_{s}', f'lowerarm_{s}': f'hand_{s}', f'thigh_{s}': f'calf_{s}', f'calf_{s}': f'foot_{s}', f'foot_{s}': f'ball_{s}', **{f'{f}_0{i}_{s}': f'{f}_0{i + 1}_{s}' for f in LONG for i in (1, 2)}})
def swing(a, b): a, b = unit(a), unit(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def quat(q): x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
from mathutils import Matrix
def rot(L): q = Matrix(L[:3, :3].tolist()).to_quaternion(); return [q.x, q.y, q.z, q.w]
at['pelvis'] = np.array([0, at['thigh_l'][1] - .014, -.004]); W = {}
for b in names:
    R = np.eye(3); p = at.get(b, np.zeros(3))
    if b == 'root': R = np.array(REF['bones']['root'][1]).reshape(4, 4)[:3, :3]
    elif b not in X: M0 = np.array(REF['bones'][b][1]).reshape(4, 4); to_ = END[b] if b in END else at[NEXT[b]]; R = M0[:3, :3] if b == 'pelvis' else swing(M0[:3, 1], np.array(to_) - p) @ M0[:3, :3]          # y runs along every bone
    M = np.eye(4); M[:3, :3] = R; M[:3, 3] = p; W[b] = M
def ankle(k):          # how high her ankles are when she stands
    P_ = {}
    for b in names:
        L = W[b].copy() if PAR[b] is None else np.linalg.inv(W[PAR[b]]) @ W[b]
        if b in REF['stand']: L[:3, :3] = quat(REF['stand'][b])
        if b == 'pelvis': L[:3, 3] = np.array(REF['standHips']) * k
        P_[b] = L if PAR[b] is None else P_[PAR[b]] @ L
    return min(P_['foot_l'][1, 3], P_['foot_r'][1, 3])
HIPS = 1.0
for _ in range(20): HIPS += at['foot_l'][1] + .002 - ankle(HIPS)
print('hips', round(HIPS, 3))

# ---------------------------------------------------------------- who follows which bone
I = {b: i for i, b in enumerate(names)}; HEADS = ('eyes', 'hair', 'hairLoose', 'hairBraid', 'hairHigh')
def follow(name, pc, raw=False):
    P = pc.P; x, y, z = P.T; ax = np.abs(x); w = np.zeros((len(P), len(names))); side = [('l', x > 0), ('r', x <= 0)]
    def give(where, amount, to):          # take this share away from everything and give it to somebody else
        a = np.where(where, amount, 0); w[:] *= (1 - a)[:, None]
        for b, k in to: w[:, I[b]] += a * k
    def arm(s, m):
        sh, el, ha = at['upperarm_' + s], at['lowerarm_' + s], at['hand_' + s]; k0 = smooth(-.068, .062, (P - sh) @ unit(el - sh)); d = unit(unit(el - sh) + unit(ha - el)); k1 = smooth(-.048, .048, (P - el) @ d); k2 = smooth(-.024, .024, (P - ha) @ unit(ha - el)); q = np.zeros_like(w)
        q[:, I['spine_03']], q[:, I['clavicle_' + s]] = (1 - k0) * .42, (1 - k0) * .58; q[:, I['upperarm_' + s]] = k0 * (1 - k1); q[:, I['lowerarm_' + s]] = k0 * k1 * (1 - k2); q[:, I['hand_' + s]] = k0 * k1 * k2; return q
    def trunk_(neck=1, sleeves=True):
        t = lambda j, h: smooth(at[j][1] - h, at[j][1] + h, y); a, b_, c_ = t('spine_01', .055), t('spine_02', .055), t('spine_03', .06); nk_ = neck * smooth(1.360, 1.415, y); hd = smooth(1.395, 1.446, y + .55 * z)
        for b, v in (('pelvis', 1 - a), ('spine_01', a * (1 - b_)), ('spine_02', b_ * (1 - c_)), ('spine_03', c_ * (1 - nk_)), ('neck_01', nk_ * (1 - hd)), ('Head', nk_ * hd)): w[:, I[b]] = v
        for s, me in side:
            give(me & (y > 1.13) & (y < 1.41), .50 * smooth(.095, .165, ax) * smooth(1.17, 1.28, y), [('clavicle_' + s, .65), ('upperarm_' + s, .35)])
            if sleeves: g_ = np.where(me & (y > .99) & (y < 1.40), smooth(-.030, .026, ax - ARM(y)) if True else 0, 0); w[:] = w * (1 - g_)[:, None] + arm(s, me) * g_[:, None]
    def legs(share=1, spread=.016, knee=1):
        r = 1 / (1 + np.exp(x / spread)); a = share * smooth(.930, .755, y); w[:] = w * (1 - a)[:, None]; w[:, I['thigh_l']] += a * (1 - r); w[:, I['thigh_r']] += a * r
        for s in 'lr': k = knee * smooth(at['calf_l'][1] + .056, at['calf_l'][1] - .056, y); t = w[:, I['thigh_' + s]].copy(); w[:, I['thigh_' + s]] = t * (1 - k); w[:, I['calf_' + s]] += t * k
    if name in ('body', 'shirtIn'): trunk_(1 if name == 'body' else 0)
    if name in ('vest', 'laces', 'shawl', 'bib'):          # what lies on her shirt moves exactly like the shirt under it
        sw = follow('shirtIn', shirt, True); d_, i_ = cKDTree(shirt.P).query(P, k=6); k_ = 1 / (d_ + .004) ** 2; w[:] = np.einsum('nk,nkb->nb', k_ / k_.sum(1, keepdims=True), sw[i_])
    if name in ('pants', 'belt', 'stockings', 'skirt', 'apron'): trunk_(0, False)
    if name in ('pants', 'belt', 'stockings'): legs()
    if name in ('skirt', 'apron'):          # four bones of its own: ahead, behind, left, right, and four more from her knees down (2), for sitting. js/packs/people.js turns them by where her legs are
        a = smooth(.900, .700, y); lowr = smooth(.560, .425, y); t = np.arctan2(x, z - Z0); c_ = np.cos(t); c_ = np.sign(c_) * np.sqrt(c_ ** 2 / (c_ ** 2 + .30 * (1 - c_ ** 2))); w[:] *= (1 - a)[:, None]
        for b, v in (('x_skirt_f', np.where(c_ > 0, c_ ** 2, 0)), ('x_skirt_b', np.where(c_ < 0, c_ ** 2, 0)), ('x_skirt_l', np.where(x > 0, 1 - c_ ** 2, 0)), ('x_skirt_r', np.where(x <= 0, 1 - c_ ** 2, 0))): w[:, I[b]] += a * v * (1 - lowr); w[:, I[b + '2']] += a * v * lowr
    if name == 'arms':
        for s, m in side:
            w[m] = arm(s, m)[m]; Q = P[m] * [1 if s == 'l' else -1, 1, 1]; nr = cKDTree(u).query(Q)[1]; dd, f1 = dist[nr], first[nr]; ro = np.where(m)[0]
            for i, (f, L) in enumerate(LONG.items()):
                r = ro[f1 == i]; e = dd[f1 == i, i]; j1, j2, j3 = smooth(L[2] + .008, L[2] - .013, e), smooth(L[1] + .0075, L[1] - .0075, e), smooth(L[0] + .0065, L[0] - .0065, e); w[r] *= (1 - j1)[:, None]
                for b, v in ((1, j1 * (1 - j2)), (2, j1 * j2 * (1 - j3)), (3, j1 * j2 * j3)): w[r, I[f'{f}_0{b}_{s}']] += v
    if name == 'boots':
        for s, me in side: k = smooth(.146, .076, y); f = smooth(.033, .080, z) * smooth(.113, .076, y); w[me, I['calf_' + s]] = (1 - k)[me]; w[me, I['foot_' + s]] = (k * (1 - f))[me]; w[me, I['ball_' + s]] = (k * f)[me]
    if name in HEADS: w[:, I['Head']] = 1
    if name == 'hairBraid': t = pc.w; give(t > 0, smooth(.05, .30, t), [('neck_01', 1)]); give(t > 0, smooth(.22, .48, t), [('spine_03', 1)])          # it lies on her shoulder when she turns her head
    if name == 'hairLoose': give(y < 1.47, .45 * smooth(1.465, 1.375, y) * smooth(.06, .0, z), [('neck_01', 1)])
    if name == 'lids': w[:, I['x_lids']] = 1
    if name == 'brows': w[:, I['x_brow']] = 1
    if name == 'inside': w[:, I['Head']] = 1
    if name in ('body', 'inside'):
        fr = z > .030; lipx = np.clip(1 - (ax / (WIDE + .002)) ** 2, 0, 1) ** .7; give(fr & (y > 1.40), smooth(1.473, 1.420, y) * smooth(.010, .060, z) * (w[:, I['Head']] if name == 'body' else 1), [('x_jaw', 1)])
        if name == 'body': give(pc.low, lipx * smooth(1.421, 1.445, y), [('x_mouth', 1)]); give(fr, .9 * np.exp(-((y - 1.485) / .021) ** 2 - (x / .019) ** 2) * smooth(.118, .134, z), [('x_nose', 1)])
        else: give(np.ones(len(P), bool), lipx * smooth(0, 1, pc.w), [('x_mouth', 1)])
    if raw: return w
    w = np.maximum(w, 0); K = np.argsort(-w, 1)[:, :4]; v = np.take_along_axis(w, K, 1); v[v < .01] = 0; bad = v.sum(1) < .5
    if bad.any(): print('!!', name, 'corners without a bone', bad.sum())
    v /= v.sum(1, keepdims=True); K[v == 0] = 0; return K.astype(np.uint8), v.astype(np.float32)

# ---------------------------------------------------------------- the picture: her own on top, below it the cells for what was sewn
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055); sheet = np.vstack([tone, np.full((512, 2048, 3), 206, np.uint8)]); parts = np.vstack([lab, np.zeros((512, 2048), np.uint8)]); rg = np.random.default_rng(7)
def cloth(h, w, long_=1.0):          # soft painted strokes, as Meshy's cloth has them
    a = sum(nd.gaussian_filter(rg.normal(size=(h, w)), (s * long_, s), mode='wrap') * s for s in (5, 14, 34)); return a / a.std()
def cell(k, light_, part): x, y, w, h = CELL[k]; sheet[y:y + h, x:x + w] = (np.clip(srgb(np.clip(light_, .05, 1)), 0, 1) * 255 + .5).astype(np.uint8)[..., None] if np.ndim(light_) else int(srgb(light_) * 255); parts[y:y + h, x:x + w] = PART[part]
row = np.zeros(512); xx = np.arange(512)
for w_ in (5, 11, 23, 47): row += np.interp(xx, np.arange(0, 512 + w_, w_), rg.normal(size=len(np.arange(0, 512 + w_, w_)))) * (w_ / 23) ** .4
row = (row - row.mean()) / row.std(); yy = np.arange(512)[:, None]; wob = (3 * np.sin(yy / 50)).astype(int); cell('strands', np.clip(.60 + .10 * row[(xx[None] + wob) % 512] - .10 * (yy / 512 - .4) - .10 * smooth(.92, 1, yy / 512), .26, .92), 'hair')
u_ = np.linspace(0, 2 * np.pi, 762); fx = np.interp(u_, th, fold); fx = np.pad(fx, 3, mode='edge')[None]; v_ = np.linspace(0, 1, 512)[:, None]; s_ = .62 + (.150 * np.tanh(fx * 1.5) + .02) * smooth(.05, .6, v_) + .030 * cloth(512, 768, 4) + .05 * np.sin(np.linspace(0, 2 * np.pi * 48, 768))[None] * smooth(.16, .02, v_) - .10 * smooth(.10, 0, v_)
for c_, d_ in ((.905, .16), (.955, .16)): s_ = s_ - d_ * np.exp(-((v_ - c_) / .0035) ** 2)
s_ = s_ - .07 * ((v_ > .905) & (v_ < .955)); cell('skirt', np.clip(s_, .2, .95), 'skirt')
v_, h_ = np.linspace(0, 1, 256)[:, None], np.linspace(0, 1, 384)[None]; s_ = .62 + .035 * cloth(256, 384, 3) + .03 * np.sin(h_ * 40 + np.sin(v_ * 5)) * (v_ > .3)
e_ = np.minimum(np.minimum(h_, 1 - h_), np.where(v_ > .3, 1 - v_, 1)); s_ = s_ - .13 * np.exp(-((e_ - .035) / .006) ** 2) * (v_ > .3)
for x0_ in (.30, .70): bx_ = np.maximum(np.abs(h_ - x0_) / .095, np.abs(v_ - .60) / .10); s_ = s_ - .17 * np.exp(-((bx_ - 1) / .05) ** 2) - .15 * np.exp(-((bx_ - .86) / .03) ** 2) * (np.sin(h_ * 260) * np.sin(v_ * 260) > -.2) - .07 * np.exp(-((v_ - .515) / .018) ** 2) * (np.abs(h_ - x0_) < .09)          # two pockets
cell('apron', np.clip(s_, .2, .95), 'apron')
kn = np.abs(np.sin(h_ * np.pi * 96)) * .5 + .5 * np.abs(np.sin(v_ * np.pi * 34 + (np.sin(h_ * np.pi * 96) > 0) * 1.2)); s_ = .54 + .16 * kn + .035 * cloth(256, 384); s_ = s_ - .14 * ((np.abs(v_ - .80) < .012) | (np.abs(v_ - .72) < .006)); cell('shawl', np.clip(s_, .2, .95), 'scarf')
s_ = .62 + .040 * cloth(256, 384, 3); a_ = (h_ * 2 - 1) * np.pi
for c_ in (.62, 1.45, 2.55): s_ = s_ - .13 * np.exp(-((np.abs(a_) - c_ - .10 * np.sin(v_ * 2.6)) / .014) ** 2)
s_ = s_ - .10 * np.exp(-((v_ - .955) / .008) ** 2); cell('vest', np.clip(s_, .2, .95), 'vest')
for k_, p_, l_ in (('dark', 'dark', .20), ('rope', 'rope', .62), ('band', 'band', .62), ('plain', 'brow', .62)): cell(k_, l_, p_)
bodyF = F0[(S0 == ID['top'])]; im_, D_ = front(P0, U0, bodyF, tone, FORE[0], FORE[3], .16 / 250, 122 + 3, 250); ok = (im_.sum(2) > 0) & (D_ > .06); gx = FORE[0] + np.arange(250) * .16 / 250; gy = FORE[3] - np.arange(125)[:, None] * .16 / 250; ok &= (np.abs(gx)[None] < .058) & (gy < np.minimum(HAIRLINE(gx)[None], 1.60) - .004) & ~((gy > 1.541) & (gy < 1.568) & (np.abs(gx)[None] > .012)); f1 = lambda s: nd.gaussian_filter(np.where(ok[..., None], im_, 0), (s, s, 0)) / np.maximum(nd.gaussian_filter(ok.astype(float), s), 1e-4)[..., None]; k = np.clip(nd.gaussian_filter(ok.astype(float), 6) * 5, 0, 1)[..., None]; sm = f1(6) * k + f1(30) * (1 - k); x, y, w, h = CELL['fore']; sheet[y:y + h, x:x + w] = np.pad(sm, ((3, h - 128), (3, 3), (0, 0)), mode='edge')[:h, :w].astype(np.uint8); parts[y:y + h, x:x + w] = PART['skin']
Image.fromarray(sheet).save(RAW / 'townswoman.png'); Image.fromarray(parts).save(RAW / 'townswoman_parts.png')

# ---------------------------------------------------------------- write
P, N, UV, JN, WT, F, RANGE = [], [], [], [], [], [], {}; o = i0 = 0
for k, pc in wear.items():
    a, v = follow(k, pc); P.append(pc.P); N.append(unit(pc.N)); UV.append(pc.U); JN.append(a); WT.append(v); F.append(pc.F + o); o += len(pc.P); RANGE[k] = [i0, len(pc.F) * 3]; i0 += len(pc.F) * 3
print({k: v[1] // 3 for k, v in RANGE.items()}); np.savez(RAW / 'raw.npz', P=np.vstack(P), N=np.vstack(N), U=np.vstack(UV), J=np.vstack(JN), W=np.vstack(WT), F=np.vstack(F), names=names, par=[PAR[b] or '' for b in names], bind=np.stack([W[b] for b in names]), hips=HIPS, wear=json.dumps(RANGE))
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
nodes.append(dict(name='townswoman', mesh=0, skin=0, extras=dict(wear=RANGE)))
g = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[0])], nodes=nodes, meshes=[dict(name='townswoman', primitives=[prim])], skins=[dict(joints=list(range(1, len(names) + 1)), inverseBindMatrices=ibm, skeleton=1)], materials=[dict(name='cloth', doubleSided=True)], accessors=accs, bufferViews=views, buffers=[dict(byteLength=pos)])
js = json.dumps(g).encode(); js += b' ' * (-len(js) % 4); bn = b''.join(chunks); (RAW / 'townswoman.glb').write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(bn)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bn), b'BIN\0') + bn)
