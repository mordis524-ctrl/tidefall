"""NOLAN'S FACE (switch `newNolan`): real eyes, lids that close, a mouth that opens, brows that move, and a chin that belongs to his head.
  python3 tools/blender-heroes/rig/nolan2_face.py <folder with low1.npz, n_color.png> <nolan_meshy_locked.glb> [body.glb] [out.glb]
Folder = heroes/nolan/part2/ on the branch originals, the locked model = heroes/nolan/. body.glb = Nolan as nolan2.py makes him, WITHOUT a face (default: assets/models/hero_nolan2_plain.glb; a file that already has a face is refused).
Skeleton, clips and everything below his chin stay byte for byte. His picture grows from 2048 x 2048 to 2048 x 2560: the new strip below holds his face from the front, an eyeball and the inside of his mouth. His old paint keeps its place, so .dye.png and .hair.png only get an empty strip.
The same bones and the same code as Minnow's face: x_eyeL/R, x_lidL/R, x_browL/R, x_jaw, x_lipL/R (js/looks/face.js, numbers js/data/faces.js). The cutting is hers too (../minnow/face.py), with his own lines. Needs numpy, scipy, Pillow, opencv, trimesh, embreex."""
import io, json, struct, sys
from pathlib import Path
import numpy as np, cv2
from PIL import Image
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE.parent / 'minnow')]
from mesh import shells, split, rings, Raw, Rays, unit, smooth, toward, normals, soft_normals
import face as Fa

ROOT = HERE.parents[2]; GLB = ROOT / 'assets/models/hero_nolan2.glb'; BODY = ROOT / 'assets/models/hero_nolan2_plain.glb'; H = 1.83
TYPE = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
DZ = .042          # his face lies this much farther back than hers: the cutting works in her depth
# ---------- the lines of his own face, seen from the front (1 unit = his height, 0 = his middle, soles at -.5). His right side is x < 0 ----------
Fa.EYE = np.array([(-.0136, .3931), (-.0143, .3950), (-.0157, .3967), (-.0176, .3983), (-.0200, .3996), (-.0230, .4004), (-.0262, .4006), (-.0295, .4002), (-.0325, .3994), (-.0348, .3984), (-.0363, .3970), (-.0356, .3949), (-.0340, .3930), (-.0318, .3914), (-.0290, .3902), (-.0250, .3898), (-.0205, .3902), (-.0162, .3913)])
Fa.IRIS = np.array([-.0238, .3962]); Fa.IRIS_R = .0061; Fa.BALL = .0160; Fa.ROWS = [0, .0008, .0017, .0027, .0036, .0045, .0054]; Fa.HOLD = .0030
LIPS = np.array([(-.0196, .3579), (-.0170, .3571), (-.0140, .3563), (-.0100, .3557), (-.0055, .3552), (0, .3550), (.0055, .3552), (.0100, .3557), (.0140, .3563), (.0170, .3571), (.0196, .3579)])
Fa.LIPS = LIPS; Fa.WIDE = .0192; Fa.lip = Fa.CubicSpline(LIPS[:, 0], LIPS[:, 1])
# the dark edge of his upper lid (its outer line, from the inner corner to the wing and back below to the outer corner), and the thin line under his eye
LASH = np.array([(-.0131, .3930), (-.0138, .3960), (-.0153, .3987), (-.0174, .4009), (-.0200, .4022), (-.0230, .4031), (-.0262, .4036), (-.0300, .4037), (-.0332, .4029), (-.0360, .4018), (-.0382, .4008), (-.0402, .4000), (-.0392, .3986), (-.0381, .3971), (-.0371, .3956)])
UNDER = np.array([(-.0371, .3956), (-.0354, .3932), (-.0332, .3911), (-.0306, .3899), (-.0280, .3894), (-.0250, .3892), (-.0213, .3896), (-.0182, .3902), (-.0160, .3908)]); UNDER_W = np.array([.0012, .0013, .0012, .0010, .0009, .0007, .0005, .0004, .0001])
BROW_AT = [(.0255, .4095)]          # middle of a brow (his left one)
BROW = np.array([(.0432, .4080), (.0410, .4105), (.0370, .4135), (.0325, .4160), (.0300, .4155), (.0250, .4135), (.0200, .4120), (.0150, .4105), (.0105, .4100), (.0093, .4080), (.0080, .4050), (.0086, .4032), (.0102, .4027), (.0150, .4037), (.0200, .4055), (.0250, .4070), (.0300, .4085), (.0350, .4098), (.0380, .4096), (.0420, .4080)]); AROUND = .0013          # its outline; so far outside it everything moves as one piece
# ---------- the strip: two pieces of his face, side by side, and the small things ----------
S = 2048; EXTRA = 512; KF = 9000; BOX = (-.0455, .0455); UP = (.3765, .4245); LOW = (.3425, .3845); CUT = .3805; EYEBALL = 340


def read(path):
    d = Path(path).read_bytes(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]; views = [b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for v in j['bufferViews']]
    def get(a): A = j['accessors'][a]; w = WIDE[A['type']]; return np.frombuffer(views[A['bufferView']], TYPE[A['componentType']], A['count'] * w, A.get('byteOffset', 0)).reshape(A['count'], w)
    return j, views, get


def samp(tex, uv):
    h, w = tex.shape[:2]; q = uv * [w, h] - .5; i = np.floor(q).astype(int); t = q - i; g = lambda a, b: tex[np.clip(i[:, 1] + b, 0, h - 1), np.clip(i[:, 0] + a, 0, w - 1)]
    return (g(0, 0) * (1 - t[:, :1]) + g(1, 0) * t[:, :1]) * (1 - t[:, 1:]) + (g(0, 1) * (1 - t[:, :1]) + g(1, 1) * t[:, :1]) * t[:, 1:]


def front(v, f, uv, tex, box, K):
    x0, x1, y0, y1 = box; w, h = int(round((x1 - x0) * K)), int(round((y1 - y0) * K)); X, Y = np.meshgrid(x0 + (np.arange(w) + .5) / K, y1 - (np.arange(h) + .5) / K); P, T, B = Rays(v, f).hit(np.c_[X.ravel(), Y.ravel(), np.full(X.size, .6)], [0, 0, -1.]); on = T >= 0
    C = np.zeros((X.size, tex.shape[2])); C[on] = samp(tex, (uv[f[T[on]]] * B[on][..., None]).sum(1)); return C.reshape(h, w, -1), P[:, 2].reshape(h, w)


# ---------------------------------------------------------------- mesh
def cut(l, raw, hair):
    """-> welded corners, the triangles of his face with their openings, and what each corner goes along with"""
    v, t, uv = l['v'] - [0, .5, 0], l['t'], l['uv']; u, first, inv = np.unique(np.round(v, 6), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); T = inv[t]; c = u[T].mean(1)
    hairy = samp(hair, uv[t].mean(1)).max(1) > 120; on = (c[:, 2] > -.005) & (c[:, 1] > .325) & (c[:, 1] < .432) & (np.abs(c[:, 0]) < .050) & ~hairy; ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); on &= ok
    lab = shells(u, T[on]); ids = np.where(on)[0]; on[ids[lab != np.bincount(lab).argmax()]] = False          # only his face in one piece, no crumbs of the collar
    w = u + [0, 0, DZ]; f = T[on]; rays = Rays(raw.v + [0, 0, DZ], raw.f); eyes = []; N0 = len(w)
    for s in (-1, 1):          # corners all along the outline of his brows: without them the painted edge gets wavy when a brow moves
        d = Fa.outside(w[:, :2], BROW * [s, 1]) - AROUND; d = np.where(w[:, 2] > .045, d, 1); edge = np.unique(np.concatenate(rings(f))); assert (d[edge] > 0).all(), ('a brow reaches the edge of his face', w[edge][d[edge] <= 0]); w, a, b = split(w, f, d); f = np.vstack([a, b])
    for s in (-1, 1): w, f, lid, E = Fa.eye(w, f, rays, s); eyes.append((lid, E))
    u_ = u + [0, 0, DZ]; w[:N0] = u_ + (w[:N0] - u_) * smooth(.0450, .0400, np.abs(u[:, 0]))[:, None]; w[edge] = u_[edge] if (edge < N0).all() else w[edge]          # where his hair begins nothing was moved
    w, f, low, inside = Fa.mouth(w, f, rays); lids = np.stack([np.r_[q, np.zeros(len(w) - len(q))] for q, _ in eyes], 1)
    cap = np.arange(len(w) - 60, len(w))          # the inner edge of his lips
    for r in rings(f):          # tiny tears at the corners of his mouth
        if 3 <= len(r) <= 13 and w[r].mean(0)[2] > .07 and abs(w[r].mean(0)[1] - .356) < .01: w = np.vstack([w, w[r].mean(0)]); k = len(w) - 1; f = np.vstack([f, toward(w, np.array([[r[i], r[(i + 1) % len(r)], k] for i in range(len(r))]), np.array([0, 0, 1.]))]); low = np.r_[low, low[r].mean().round()]; lids = np.vstack([lids, [0, 0]])
    return dict(v=w, f=f, n0=N0, lid=lids, low=low, E=[e for _, e in eyes], inside=inside, inv=inv, first=first, T=T, on=on, rays=rays, cap=cap, old=u + [0, 0, DZ])


# ---------------------------------------------------------------- paint
def paint(raw, l, old):
    """his face from the front: the paint of his own model, as warm as the body wears it, with clean edges around the new openings"""
    box = (*BOX, LOW[0], UP[1]); K = KF; im, _ = front(raw.v, raw.f, raw.uv, raw.tex, box, K); was, _ = front(l['v'] - [0, .5, 0], l['t'], l['uv'], old, box, K); h, w = im.shape[:2]; px = lambda p: (np.asarray(p, float) - [box[0], box[3]]) * [K, -K]
    b = lambda a: cv2.GaussianBlur(a.astype(np.float32), (0, 0), 14); im = im * np.clip(b(was) / np.maximum(b(im), 4), .6, 1.4); im = cv2.bilateralFilter(im.astype(np.float32), 5, 14, 1.6).astype(float); SS = 4
    def shape(p, soft=0): m = np.zeros((h * SS, w * SS), np.uint8); cv2.fillPoly(m, [np.round(np.asarray(p) * SS * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); m = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA) / 255.; return cv2.GaussianBlur(m, (0, 0), soft) if soft else m
    def line(p, wide, soft=0): p = np.asarray(p, float); wide = np.broadcast_to(wide, len(p)); t = unit(np.gradient(p, axis=0)); n = np.stack([-t[:, 1], t[:, 0]], 1) * wide[:, None] / 2; return shape(np.vstack([p + n, (p - n)[::-1]]), soft)
    def lay(im, k, c): return im * (1 - k[..., None]) + np.array(c, float) * k[..., None]
    def fine(p, n=90): p = np.asarray(p, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; return Fa.CubicSpline(s, p)(np.linspace(0, s[-1], n))
    # both eyes alike: the surroundings of his right one, mirrored
    zone = np.vstack([LASH, UNDER]); grow = cv2.dilate(shape(px(zone)), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (47, 47))); grow[: int((box[3] - .4062) * K)] = 0; grow = cv2.GaussianBlur(grow, (0, 0), 5); k = grow[:, ::-1][..., None]; im = im * (1 - k) + im[:, ::-1] * k
    hole = shape(px(np.vstack([LASH, UNDER[1:]]))) > .02; hole = cv2.dilate(hole.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23, 23))); lid_ = np.zeros_like(hole); lid_[: int((box[3] - .3990) * K)] = 1; hole |= cv2.dilate(hole, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21))) & lid_; hole |= hole[:, ::-1]; brows = im.max(-1) < 110; brows[int((box[3] - .4025) * K):] = False; brows = cv2.dilate(brows.astype(np.uint8), np.ones((7, 7), np.uint8)); hole &= 1 - brows          # out with the painted eye and the scratches on its lid: plain skin first
    Y, X = np.mgrid[:h, :w]; xu, yu = (X + .5) / K + box[0], box[3] - (Y + .5) / K; marks = (((np.abs(xu) > .0030) & (np.abs(xu) < .0082) & (yu > .4010) & (yu < .4125)) & (brows == 0)).astype(np.uint8)          # the pencil strokes beside his brows
    sat = (im.max(-1) - im.min(-1)) / np.maximum(im.max(-1), 1); hair_ = cv2.dilate((((sat < .2) | (im.max(-1) < 150)) & (yu > .4130) & (brows == 0) | (im.max(-1) < 150) & (yu > .4172)).astype(np.uint8), np.ones((13, 13), np.uint8)) * (cv2.dilate(brows, np.ones((3, 3), np.uint8)) * (yu < .4172) == 0); marks = marks | hair_.astype(np.uint8)          # hair hanging in front of his forehead isn't painted on it
    im = heal(im, (hole | marks) > 0, (hole | marks | cv2.dilate(brows, np.ones((5, 5), np.uint8))) == 0)
    k = (smooth(.0095, .0055, np.abs(xu)) * smooth(.3700, .3745, yu) * smooth(.3990, .3930, yu))[..., None]; im = im * (1 - k) + cv2.GaussianBlur(im.astype(np.float32), (0, 0), 7) * k          # and the ones on the bridge of his nose
    # between lash and brow: nothing but a soft run of color, because this skin is stretched when the lid is shut
    t_ = fine(LASH[:12], 70); d_ = cv2.distanceTransform(np.uint8(shape(px(np.vstack([LASH, UNDER[1:]]))) < .3), cv2.DIST_L2, 5) / K; d_ = np.minimum(d_, d_[:, ::-1]); above = yu > np.interp(-np.abs(xu), *t_[np.argsort(t_[:, 0])].T) - .0012; k = (smooth(.0046, .0030, d_) * above * (1 - cv2.dilate(brows, np.ones((5, 5), np.uint8)))).astype(np.float32); ok = (1 - cv2.dilate(brows, np.ones((9, 9), np.uint8))).astype(np.float32); bl = lambda a: cv2.GaussianBlur(a.astype(np.float32), (0, 0), 26, sigmaY=9); even = bl(im * ok[..., None]) / np.maximum(bl(ok), 1e-3)[..., None]; k = cv2.GaussianBlur(k, (0, 0), 3)[..., None]; im = im * (1 - k) + even * k
    mir = lambda p: np.asarray(p, float) * [-1, 1]; line_in = Fa.eyeline(200, -1); top = np.vstack([fine(LASH[:12], 70), fine(LASH[11:], 30)]); dark, brown = (17, 12, 13), (58, 32, 30); o = Fa.eyeline(200, -1); c = o.mean(0); inner = c + (o - c) * .93
    for m in (lambda p: np.asarray(p, float), mir):
        upper = o[o[:, 1] > np.interp(o[:, 0], [Fa.EYE[10, 0], Fa.EYE[0, 0]], [Fa.EYE[10, 1], Fa.EYE[0, 1]])]; upper = upper[np.argsort(upper[:, 0])]
        up_ = top[:70]; n_ = unit(np.stack([-np.gradient(up_[:, 1]), np.gradient(up_[:, 0])], 1)); n_ *= np.sign(n_[:, 1:] + 1e-9); im = lay(im, shape(px(m(np.vstack([up_, (up_ + n_ * .0019)[::-1]]))), 6) * .26, (206, 128, 104)); im = lay(im, line(px(m((up_ + n_ * .0021)[6:-8])), np.interp(np.linspace(0, 1, 56), [0, .2, .6, 1], [1, 4, 5, 1]), 1.5) * .42, (138, 74, 58))          # his upper lid: a warm shade and the fold
        low_ = o[o[:, 1] < np.interp(o[:, 0], [Fa.EYE[10, 0], Fa.EYE[0, 0]], [Fa.EYE[10, 1], Fa.EYE[0, 1]])]; low_ = low_[np.argsort(low_[:, 0])]; im = lay(im, line(px(m(low_ - [0, .0004])), .0016 * K, 2.) * .6, (206, 134, 112))
        im = lay(im, line(px(m(low_ - [0, .0005])), np.interp(np.linspace(0, 1, len(low_)), [0, .15, .45, .75, 1], [.0015, .0013, .0009, .0005, .0001]) * K, .8) * .88, brown); im = lay(im, shape(px(m(np.vstack([top, upper - [0, .0006]]))), .7), dark); im = lay(im, shape(px(m(inner)), 1.), (214, 150, 136))
    # the line where his lips meet, and his upper lip's shade
    xs = np.linspace(-.0188, .0188, 120); p = np.c_[xs, Fa.MOUTH(xs)]; im = lay(im, line(px(p), np.interp(np.abs(xs), [0, .010, .0175, .0188], [6, 5, 7, 4]), 1.0) * .85, (112, 52, 42)); return np.clip(im, 0, 255), box


def ball(C, sg):
    """an eyeball turned so that it looks where his painted eye sat: -> corners, triangles, where each is on its picture (-1 .. 1)"""
    from scipy.spatial.transform import Rotation as Ro
    d = np.array([Fa.IRIS[0] * -sg, Fa.IRIS[1]]) - C[:2]; to = np.r_[d, np.sqrt(Fa.BALL ** 2 - d @ d)] / Fa.BALL; e, f = Fa.ball(np.zeros(3), sg); R = Ro.align_vectors(to[None], [[0, 0, 1.]])[0].as_matrix(); R = R if R[1, 1] > .9 else np.eye(3); return e @ R.T + C, f, e[:, :2] / Fa.BALL


def heal(im, hole, good):
    """fill from the skin around it: first what is close by, then what is farther away"""
    c, k = (im * good[..., None]).astype(np.float32), good.astype(np.float32); out = np.zeros_like(c); left = np.ones_like(k)
    for r in (4, 8, 16, 32, 70): a, b = cv2.GaussianBlur(c, (0, 0), r), cv2.GaussianBlur(k, (0, 0), r); t = left * np.clip(b / .25, 0, 1) ** 1.5 if r < 70 else left; out += a / np.maximum(b, 1e-6)[..., None] * t[..., None]; left = left - t
    m = np.maximum(cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 2.5), hole)[..., None]; return im * (1 - m) + cv2.GaussianBlur(out, (0, 0), 2) * m


def eyeball(size=EYEBALL):
    """his teal eye from the front: a dark ring, lighter below, the lid's shade above and two soft lights, as his model had them"""
    s = size * 4; B, R = Fa.BALL, Fa.IRIS_R; yy, xx = (np.mgrid[:s, :s] + .5) / s * 2 - 1; xx = xx * B; yy = -yy * B; r = np.hypot(xx, yy); a = np.arctan2(yy, xx); rn = np.random.default_rng(7); C = lambda *c: np.array(c, float)
    im = np.ones((s, s, 1)) * C(244, 243, 240); im *= (1 - .10 * smooth(.006, .014, r))[..., None]; e = .00013; on = 1 - smooth(R - e, R + e, r); g = lambda c, k: im * (1 - k[..., None]) + np.array(c, float) * k[..., None]; v = np.clip(.5 - yy / R * .5, 0, 1)
    streak = sum(np.sin(a * q + p) * w for q, p, w in zip((19, 31, 53, 83), rn.uniform(0, 6, 4), (.3, .3, .25, .15))); base = C(30, 96, 92) * (1 - smooth(.1, .8, v))[..., None] + C(118, 200, 188) * smooth(.1, .8, v)[..., None]; base = base * (1 + .05 * streak * smooth(.45, .6, r / R) * (1 - smooth(.85, 1, r / R)))[..., None]
    ring = smooth(.74, .93, r / R); base = base * (1 - ring[..., None]) + C(8, 74, 66) * ring[..., None]; im = im * (1 - on[..., None]) + base * on[..., None]; shade = (.50 * smooth(-.0008, .0046, yy))[..., None]; im = im * (1 - shade * C(.92, 1, 1)); pu = 1 - smooth(.50, .54, r / R); im = g((9, 11, 13), pu)
    spot = lambda x, y, w, h: 1 - smooth(.80, 1.1, np.hypot((xx - x * R) / (w * R), (yy - y * R) / (h * R))); h1, h2 = spot(-.40, .36, .17, .21), spot(.46, -.40, .10, .10); im = g((248, 252, 250), h1); im = g((196, 236, 228), h2 * .7); return cv2.resize(np.clip(im, 0, 255).astype(np.float32), (size, size), interpolation=cv2.INTER_AREA)


# ---------------------------------------------------------------- all together
def main(folder, locked, body=BODY, out=GLB):
    l = dict(np.load(Path(folder) / 'low1.npz')); old = np.asarray(Image.open(Path(folder) / 'n_color.png').convert('RGB')).astype(float); hair = np.load(Path(folder) / 'hair.npy').astype(float); raw = Raw(locked); k = np.ptp(raw.v[:, 1]); raw.v = raw.v / k; raw.v[:, 1] -= raw.v[:, 1].min() + .5
    near = (raw.v[raw.f].mean(1)[:, 1] > .27); raw.f = raw.f[near]; j, views, get = read(body); prim = j['meshes'][0]['primitives'][0]; at = prim['attributes']; names = [j['nodes'][i]['name'].replace('mixamorig:', '') for i in j['skins'][0]['joints']]; assert 'x_jaw' not in names, 'he already has a face: give me the body of nolan2.py'
    P, Nn, J, W = (get(at[a]).copy() for a in ('POSITION', 'NORMAL', 'JOINTS_0', 'WEIGHTS_0')); W = W.astype(float); W = W / np.maximum(W.sum(1, keepdims=True), 1e-9); assert len(P) == len(l['v']) and np.abs(P - l['v'] * H).max() < 1e-4, 'body and folder belong together'
    m = cut(l, raw, hair); v, f, inv, N0 = m['v'], m['f'], m['inv'], m['n0']; nb = len(names); uv = l['uv'] * [1, S / (S + EXTRA)]
    # full weights, one row for every welded corner
    full = np.zeros((len(P), nb)); np.add.at(full, (np.repeat(np.arange(len(P)), 4), J.ravel().astype(int)), W.ravel()); WW = np.zeros((len(v), nb)); WW[:N0] = full[m['first']]; I = names.index; WW[N0:, I('Head')] = 1
    # ---------- chin and jaw belong to his head; only the neck below hands over ----------
    x, y, z = v.T; c = samp(old, l['uv'][m['first']]) / 255; skin = (c[:, 0] - c[:, 1] > .09) & (c[:, 0] - c[:, 2] > .14) & (c[:, 0] > .45); hk = samp(hair, l['uv'][m['first']]).max(1) > 90; skin = np.r_[skin, np.ones(len(v) - N0, bool)]; hk = np.r_[hk, np.zeros(len(v) - N0, bool)]; col = WW[:, I('x_collar')] > .01
    who = skin & ~hk & ~col & (y > .290) & (np.abs(x) < .060) & (WW[:, [I('Head'), I('Neck'), I('Spine2')]].sum(1) > .6); q = y + .55 * np.clip(z - .030, 0, .05); before = WW[:, I('Head')].copy(); hd = smooth(.318, .350, q); part = np.where(who & (q > .318), 1., 0.); T = np.zeros((len(v), nb)); T[:, I('Head')] = hd; T[:, I('Neck')] = 1 - hd; g = (smooth(.318, .330, q) * who)[:, None]; WW = WW * (1 - g) + T * g
    face_ = (z > .05) & (y > .335) & (np.abs(x) < .045) & (np.arange(len(v)) < N0); print('corners of the face partly on other bones: before', int(((before < .99) & face_ & ~hk & ~col).sum()), 'now', int(((WW[:, I('Head')] < .99) & face_ & ~hk & ~col).sum()))
    # ---------- the new bones ----------
    new, pos, add = [], {}, {}
    def bone(n, p): new.append(n); pos[n] = np.array(p, float) - [0, 0, DZ]; add[n] = np.zeros(len(v)); return add[n]
    h = WW[:, I('Head')]; fy = Fa.MOUTH(x); wide = Fa.WIDE; flag = np.where(np.arange(len(v)) < N0, y < fy, m['low'] > .5); soft = lambda a, b, t: smooth(a, b, t)
    for q_, s, sg in ((1, 'L', 1), (0, 'R', -1)):
        C = m['E'][q_]['C']; bone('x_eye' + s, C); lid = bone('x_lid' + s, C); lid[:] = m['lid'][:, q_]
        # his brow is part of his skin: brow and the skin right above it move as one, fading out into forehead and lid
        bx, by = BROW_AT[0]; bone('x_brow' + s, [bx * sg, by, .050 + DZ]); d = Fa.outside(v[:, :2], BROW * [sg, 1]); under_ = y < np.interp(x * sg, [.008, .020, .030, .0425], [.4050, .4087, .4120, .4095]); b = np.where(under_, smooth(.0034, AROUND + .0002, d), smooth(.0078, AROUND + .0002, d)) * (z > .045) * ~hk * smooth(.0010, .0060, x * sg); add['x_brow' + s][:] = b * (1 - lid)
    inn = np.abs(x) < wide * 1.02; c_ = smooth(.55 * wide, wide, np.abs(x)); lowk = np.where(y < fy, 1 - .5 * c_, .5 * c_); lowk = np.where(inn & (np.abs(y - fy) < .004), np.where(flag, 1 - .5 * c_, .5 * c_), lowk); side = smooth(.016, -.014, y - Fa.MOUTH(np.sign(x) * wide)); lowk = np.where(inn, np.where(y > fy, lowk * smooth(.010, 0, y - fy), lowk), side * smooth(.046, .018, np.abs(x)))
    lowk = lowk * smooth(.020, .050, z) * smooth(.322, .334, y + .4 * np.clip(z - .05, 0, .03)) * (1 - .9 * smooth(.030, .052, np.abs(x))) * ~hk * ~col * (y < .385); bone('x_jaw', [0, .378, .030])[:] = np.clip(lowk, 0, 1)
    for s, sg in (('L', 1), ('R', -1)): p = np.array([sg * wide * .97, Fa.MOUTH(sg * wide), .0852]); k_ = .85 * np.exp(-(((x - p[0]) / .0100) ** 2 + ((y - p[1]) / .0085) ** 2)) * (z > .060); bone('x_lip' + s, p)[:] = k_
    for s in 'LR': add['x_jaw'] *= 1 - add['x_lip' + s]
    tot = sum(add.values()); over = np.maximum(tot, 1); EX = np.stack([add[n] / over for n in new], 1) * h[:, None]; WW[:, I('Head')] = h - EX.sum(1); WW = np.hstack([WW, EX])
    # ---------- which triangle gets its paint from the strip ----------
    im, box = paint(raw, l, old); strip = np.zeros((EXTRA, S, 3)) + np.array([212, 152, 124.]); ww, hh = im.shape[1], int(round((UP[1] - UP[0]) * KF)); strip[2:2 + hh, 2:2 + ww] = im[:hh]; r0 = int(round((box[3] - LOW[1]) * KF)); hl = im.shape[0] - r0; X2 = ww + 8; strip[2:2 + hl, X2:X2 + ww] = im[r0:]
    X3 = X2 + ww + 8; assert X3 + EYEBALL <= S, (X3, EYEBALL); strip[2:2 + EYEBALL, X3:X3 + EYEBALL] = eyeball(); Y4 = 2 + max(hh, hl) + 12; assert Y4 + 60 <= EXTRA; gum = np.linspace(0, 1, 60)[:, None]; strip[Y4:Y4 + 60, 4:204] = (np.array([46, 16, 18.]) * (1 - gum) + np.array([108, 40, 42.]) * gum)[:, None]; strip[Y4:Y4 + 60, 224:424] = np.array([238, 233, 224.]) * (1 - .10 * np.linspace(1, 0, 60)[:, None, None])
    full_h = S + EXTRA; at_ = lambda px_, py: np.stack([np.asarray(px_) / S, (S + np.asarray(py)) / full_h], -1)
    up_uv = lambda p: at_(2 + (p[:, 0] - BOX[0]) * KF, 2 + (UP[1] - p[:, 1]) * KF); low_uv = lambda p: at_(X2 + (p[:, 0] - BOX[0]) * KF, 2 + (LOW[1] - p[:, 1]) * KF)
    known = {tuple(sorted(t)): i for i, t in zip(np.where(m['on'])[0], m['T'][m['on']])}; src = np.array([known.get(tuple(sorted(t)), -1) for t in f]); fn = unit(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])); depth = m['rays'].front(x, y); seen = (np.abs(x) < .0425) & (y > LOW[0] + .0012) & (y < UP[1] - .0012) & (np.abs(np.nan_to_num(depth, nan=9) - z) < .0022); mine = (src < 0) | (seen[f].all(1) & (fn[:, 2] > .42)); print('triangles on the strip', int(mine.sum()), 'new', int((src < 0).sum()))
    # ---------- normals ----------
    n = np.zeros((len(v), 3)); n[:N0] = Nn[m['first']]; fresh = normals(v, f); moved = np.r_[np.linalg.norm(v[:N0] - m['old'], axis=1) > 1e-5, np.ones(len(v) - N0, bool)]; dm = np.abs(y - fy) + np.maximum(0, np.abs(x) - wide); de = np.minimum(*[Fa.outside(v[:, :2], e['line']) for e in m['E']]); band = (z > .06) & (((dm < .007) & (dm > .0005)) | (de > .002) & (de < .010)); sn = soft_normals(v, f, band, .0018); fresh[band] = sn[band]; k_ = (moved & np.isin(np.arange(len(v)), f)); n[k_] = fresh[k_]
    # ---------- put the drawn corners together ----------
    V, NO, U, WT, F = [l['v'] - [0, .5, 0]], [Nn.astype(float)], [uv], [np.hstack([WW[inv]])], []; V[0] = V[0].copy(); mv = moved[:N0][inv]; V[0][mv] = (v[:N0] - [0, 0, DZ])[inv][mv]; NO[0] = NO[0].copy(); NO[0][mv] = n[:N0][inv][mv]; F.append(l['t'][~m['on']]); F.append(l['t'][src[~mine]]); base = len(V[0])
    def piece(p, no, u, w, tri):
        nonlocal base; a, i = np.unique(tri, return_inverse=True); V.append(p[a] - [0, 0, DZ]); NO.append(no[a]); U.append(u[a]); WT.append(w[a]); F.append(i.reshape(-1, 3) + base); base += len(a)
    high = v[f].mean(1)[:, 1] > CUT; piece(v, n, up_uv(v), WW, f[mine & high]); piece(v, n, low_uv(v), WW, f[mine & ~high]); K_ = WW.shape[1]; col_ = {q: nb + i for i, q in enumerate(new)}
    for q_, s in ((0, 'R'), (1, 'L')): e, ef, r = ball(m['E'][q_]['C'], 2 * q_ - 1); w = np.zeros((len(e), K_)); w[:, col_['x_eye' + s]] = 1; piece(e, unit(e - m['E'][q_]['C']), at_(X3 + EYEBALL / 2 * (1 + r[:, 0]), 2 + EYEBALL / 2 * (1 - r[:, 1])), w, ef)
    ins = m['inside']; iv = ins['v']; w = np.zeros((len(iv), K_)); w[:, col_['x_jaw']] = ins['follow']; w[:, I('Head')] = 1 - ins['follow']; g_ = np.clip((iv[:, 2] - iv[:, 2].min()) / np.ptp(iv[:, 2]), 0, 1); iu = np.where((ins['part'] == 0)[:, None], at_(10 + 188 * (iv[:, 0] / wide * .5 + .5), Y4 + 5 + 48 * g_), at_(230 + 188 * (iv[:, 0] / wide * .5 + .5), Y4 + 5 + 48 * np.clip((Fa.MOUTH(iv[:, 0]) + .0036 - iv[:, 1]) / .0052, 0, 1))); piece(iv, normals(iv, ins['f']), iu, w, ins['f'])
    # the back of his mouth hangs on the inner edge of his lips, so nobody ever looks through him
    a = v[m['cap']]; wa = WW[m['cap']]; mid, wm = a.mean(0), wa.mean(0); cv_ = np.vstack([a, mid + (a - mid) * [.9, 1, 1] - [0, 0, .008], (mid - [0, 0, .022])[None]]); cw = np.vstack([wa, wa, wm[None]]); q = np.arange(60); q1 = np.roll(q, -1); cf = np.vstack([np.c_[q, q1, q + 60], np.c_[q1, q1 + 60, q + 60], np.c_[q + 60, q1 + 60, 0 * q + 120]]); cn = cv_[cf].mean(1); cf = toward(cv_, cf, mid + [0, 0, .004] - cn); piece(cv_, np.tile([0, 0, 1.], (121, 1)), at_(10 + 188 * (cv_[:, 0] / wide * .5 + .5), Y4 + 5 + 48 * np.repeat([.55, .25, 0], [60, 60, 1])), cw, cf)
    V, NO, U, WT, F = (np.vstack(a) for a in (V, NO, U, WT, F)); used, i = np.unique(F, return_inverse=True); V, NO, U, WT, F = V[used], unit(NO[used]), U[used], WT[used], i.reshape(-1, 3)
    o = np.argsort(-WT, 1)[:, :4]; w4 = np.take_along_axis(WT, o, 1); w4 /= w4.sum(1, keepdims=True); o[w4 < 1e-6] = 0; print('triangles', len(F), 'corners', len(V), 'bones', len(names) + len(new))
    # ---------- write ----------
    def put(a, x): A = j['accessors'][a]; x = np.ascontiguousarray(x.astype(TYPE[A['componentType']])); views[A['bufferView']] = x.tobytes(); A['count'] = len(x) if x.ndim > 1 else x.size; A.pop('byteOffset', None); ('min' in A) and A.update(min=x.min(0).tolist(), max=x.max(0).tolist())
    lim = np.iinfo(TYPE[j['accessors'][at['JOINTS_0']]['componentType']]).max; assert len(names) + len(new) < lim; put(at['POSITION'], (V + [0, .5, 0]) * H); put(at['NORMAL'], NO); put(at['TEXCOORD_0'], U); put(at['JOINTS_0'], o); WA = j['accessors'][at['WEIGHTS_0']]; put(at['WEIGHTS_0'], w4 if WA['componentType'] == 5126 else np.round(w4 * np.iinfo(TYPE[WA['componentType']]).max)); A = j['accessors'][prim['indices']]; A['componentType'] = 5125 if len(V) > 65535 else A['componentType']; put(prim['indices'], F.reshape(-1, 1))
    sk = j['skins'][0]; ib = get(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); hi = names.index('Head'); head = np.linalg.inv(ib[hi]); hn = j['nodes'][sk['joints'][hi]]; mats = list(ib); print('scale of his head bone', np.linalg.norm(head[:3, 0]).round(4))
    for b in new:
        M = np.eye(4); M[:3, 3] = (pos[b] + [0, .5, 0]) * H; L = np.linalg.inv(head) @ M; from scipy.spatial.transform import Rotation as Ro; sc = np.linalg.norm(L[:3, :3], axis=0); node = dict(name=b, translation=L[:3, 3].tolist(), rotation=Ro.from_matrix(L[:3, :3] / sc).as_quat().tolist())
        if np.abs(sc - 1).max() > 1e-4: node['scale'] = sc.tolist()
        j['nodes'].append(node); k = len(j['nodes']) - 1; hn.setdefault('children', []).append(k); sk['joints'].append(k); mats.append(np.linalg.inv(M))
    put(sk['inverseBindMatrices'], np.stack(mats).transpose(0, 2, 1).reshape(-1, 16)); tex = np.vstack([old, strip]); pic = Image.fromarray(np.uint8(np.clip(tex, 0, 255) + .5)); b = io.BytesIO(); pic.save(b, 'WEBP', quality=90, method=6); views[j['images'][0]['bufferView']] = b.getvalue()
    bin_ = b''
    for q_, x_ in zip(j['bufferViews'], views): q_['byteOffset'] = len(bin_); q_['byteLength'] = len(x_); bin_ += x_ + b'\0' * (-len(x_) % 4)
    j['buffers'][0]['byteLength'] = len(bin_); js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); Path(out).write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(bin_)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(bin_), 0x004E4942) + bin_); print('file', round(Path(out).stat().st_size / 1e6, 2), 'MB', 'lid', [round(float(np.degrees(e['turn'])), 1) for e in m['E']])
    for s in ('.dye.png', '.hair.png'):          # the maps of what can be dyed: the same strip below, empty
        src_ = str(body)[:-4] + s
        if Path(src_).exists(): a = np.asarray(Image.open(src_).convert('RGB')); a = a[:len(a[0])]; Image.fromarray(np.vstack([a, np.zeros((a.shape[1] * EXTRA // S, a.shape[1], 3), np.uint8)])).save(str(out)[:-4] + s, optimize=True)
    for s in ('.dye.json', '.hair.json'):
        if Path(str(body)[:-4] + s).exists() and str(body) != str(out): Path(str(out)[:-4] + s).write_bytes(Path(str(body)[:-4] + s).read_bytes())
    return m


if __name__ == '__main__': main(*sys.argv[1:])
