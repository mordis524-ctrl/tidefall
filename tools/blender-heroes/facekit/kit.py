"""THE FACE KIT: one face that lives for any new person, and everybody keeps his own. Real eyeballs that turn, lids that close, teeth, a mouth that opens, brows and the corners of the mouth that move.
  python3 tools/blender-heroes/facekit/kit.py <name in people.py> <the raw Meshy model> <finished body.glb, rigged, without a face> <out.glb>
Nothing is copied from anybody: the lines of his eyes, lips, brows and lashes are drawn on his own painted face (people.py, one entry a person), his skin, his freckles and the color of his eyes come out of his own picture.
How it works: his head is moved and scaled so that eyes and mouth lie where Minnow's do, then her cutting does the work (../minnow/face.py), then everything goes back. Skeleton, clips and everything outside of his face stay byte for byte.
His picture gets a strip below: his face from the front, an eyeball, the inside of his mouth. .dye.png and .hair.png grow by the same empty strip.
The bones every face in the game has: x_eyeL/R, x_lidL/R, x_browL/R, x_jaw, x_lipL/R under his head bone. What they do: js/looks/face.js, numbers js/data/faces.js (a new entry: copy `minnow`, put in the `lid` this script prints).
A new person: 1. `python3 kit.py --rulers <raw model> <out.png> x0 x1 y0 y1` = his face with a ruler on it  2. read the lines off it into people.py  3. run  4. js/data/faces.js. Needs numpy, scipy, Pillow, opencv, trimesh, embreex, matplotlib."""
import io, json, struct, sys
from pathlib import Path
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy.spatial import cKDTree, ConvexHull
from scipy.spatial.transform import Rotation as Ro
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE.parent / 'minnow'), str(HERE.parent / 'rig')]
from mesh import shells, rings, split, Raw, Rays, unit, smooth, toward, normals, soft_normals
import face as Fa
from nolan2_face import read, samp, front, heal, ball, TYPE, WIDE

MID, LIP = .3970, .3550          # where the cutting wants the middle of an eye and the line of the lips, and how deep the eyes lie
DEEP = .0843
mir = lambda p: np.asarray(p, float) * [-1, 1]


def load(path): r = Raw(path); k = np.ptp(r.v[:, 1]); r.v = r.v / k; r.v[:, 1] -= r.v[:, 1].min() + .5; return r


def rulers(path, out, box, K=20000, step=.002):
    r = load(path); im, _ = front(r.v, r.f, r.uv, r.tex, box, K); I = Image.fromarray(np.uint8(np.clip(im, 0, 255))); d = ImageDraw.Draw(I)
    for a in (0, 1):
        q = np.ceil(box[2 * a] / step) * step
        while q < box[2 * a + 1]:
            t = (q - box[0]) * K if a == 0 else (box[3] - q) * K; big = abs(round(q / step)) % 5 == 0; d.line([t, 0, t, I.height] if a == 0 else [0, t, I.width, t], fill=(255, 0, 255) if big else (120, 120, 255)); big and d.text((t + 2, 2) if a == 0 else (2, t + 2), f'{q:.3f}', fill=(255, 0, 0)); q += step
    I.save(out)


class Person:
    """his own lines, moved to where the cutting works"""
    def __init__(s, D, raw):
        s.D = D; iy, ly = D['iris'][1], float(np.interp(0, *np.array(D['lips']).T)); s.k = (MID - LIP) / (iy - ly); s.ty = MID - s.k * iy; E = np.array(D['eye'], float); rays = Rays(raw.v, raw.f); s.tz = DEEP - s.k * float(np.nanmedian(rays.front(E[:, 0], E[:, 1])))
        L = lambda p: np.asarray(p, float) * s.k + [0, s.ty]; s.eye, s.iris, s.iris_r, s.lips, s.lash, s.under, s.brow = L(E), L([D['iris']])[0], D['iris_r'] * s.k, L(D['lips']), L(D['lash']), L(D['under']), L(D['brow']); s.wide = D['wide'] * s.k; s.L = L
        Fa.EYE = s.eye; Fa.IRIS = s.iris; Fa.IRIS_R = s.iris_r; Fa.BALL = D.get('ball', .0160); Fa.ROWS = D.get('rows', [0, .0008, .0017, .0026, .0036, .0046, .0056]); Fa.HOLD = D.get('hold', .0028); Fa.LIPS = s.lips; Fa.WIDE = s.wide; Fa.lip = Fa.CubicSpline(s.lips[:, 0], s.lips[:, 1])
        print('scale', round(s.k, 4), 'up', round(s.ty, 4), 'deep', round(s.tz, 4))
    def to(s, v): return np.asarray(v, float) * s.k + [0, s.ty, s.tz]
    def back(s, v): return (np.asarray(v, float) - [0, s.ty, s.tz]) / s.k


def paint(raw, M, old_front, box, K):
    """his face from the front in his own paint, with plain lids where the painted eye was, and clean edges around the openings"""
    D = M.D; im, _ = front(raw.v, raw.f, raw.uv, raw.tex, box, K); h, w = im.shape[:2]; px = lambda p: (np.asarray(p, float) - [box[0], box[3]]) * [K, -K]; SS = 4
    b = lambda a: cv2.GaussianBlur(a.astype(np.float32), (0, 0), 14)
    if old_front is not None: im = im * np.clip(b(old_front) / np.maximum(b(im), 4), .7, 1.3)          # as warm as the body wears it
    im = cv2.bilateralFilter(im.astype(np.float32), 5, 12, 1.4).astype(float); Y, X = np.mgrid[:h, :w]; xu, yu = (X + .5) / K + box[0], box[3] - (Y + .5) / K
    def shape(p, soft=0): m = np.zeros((h * SS, w * SS), np.uint8); cv2.fillPoly(m, [np.round(np.asarray(p) * SS * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); m = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA) / 255.; return cv2.GaussianBlur(m, (0, 0), soft) if soft else m
    def line(p, wide, soft=0): p = np.asarray(p, float); wide = np.broadcast_to(wide, len(p)); t = unit(np.gradient(p, axis=0)); n = np.stack([-t[:, 1], t[:, 0]], 1) * wide[:, None] / 2; return shape(np.vstack([p + n, (p - n)[::-1]]), soft)
    def lay(im, k, c): return im * (1 - k[..., None]) + np.array(c, float) * k[..., None]
    def fine(p, n=90): p = np.asarray(p, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; return Fa.CubicSpline(s, p)(np.linspace(0, s[-1], n))
    grow = lambda m, r: cv2.dilate(np.uint8(m > .02), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))) > 0
    brows = np.maximum(shape(px(M.brow)), shape(px(mir(M.brow)))); tip = int(np.argmin(M.lash[:, 0])); zone = np.vstack([M.lash, M.under[1:]]); eyes = np.maximum(shape(px(zone)), shape(px(mir(zone))))
    above = yu > np.interp(-np.abs(xu), *M.lash[:tip + 1][np.argsort(M.lash[:tip + 1, 0])].T) - .001
    # out with the painted eye, its lid fold and the specks around it: his plain skin first. Hair that hangs in front of it is not painted on
    hole = grow(eyes, int(.0011 * K)) | grow(eyes, int(D.get('fold', .0034) * K)) & above; hole &= ~grow(brows, int(.0004 * K)); g = im[..., 1]; hair = (g < D['skin_g']) & ~grow(eyes, int(.0016 * K)) & ~grow(brows, int(.0016 * K)) & (yu > M.iris[1] - .010); hair = cv2.dilate(hair.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; hair &= ~grow(brows, int(.0004 * K))
    seam = grow(brows, int(.0016 * K)) & ~grow(brows, int(.0004 * K)) if D.get('clean_brow', True) else np.zeros((h, w), bool)          # Meshy's white specks beside the brows
    bad = hole | hair | seam; im = heal(im, bad, ~(bad | grow(brows, int(.0010 * K))) & (g > D['skin_g']))
    dist = cv2.distanceTransform(np.uint8(eyes < .3), cv2.DIST_L2, 5) / K; k = (smooth(.0052, .0032, dist) * above * (1 - grow(brows, 3))).astype(np.float32); okk = (1 - grow(brows, int(.0010 * K))).astype(np.float32); bl = lambda a: cv2.GaussianBlur(a.astype(np.float32), (0, 0), 24, sigmaY=9); even = bl(im * okk[..., None]) / np.maximum(bl(okk), 1e-3)[..., None]; k = cv2.GaussianBlur(k, (0, 0), 3)[..., None]; im = im * (1 - k) + even * k
    top = np.vstack([fine(M.lash[:tip + 1], 70), fine(M.lash[tip:], 30)]); dark = D['lash_c']; skin = np.median(im[(dist > .004) & (dist < .008) & ~above], 0); o = Fa.eyeline(200, -1); c = o.mean(0); inner = c + (o - c) * .93; edge = lambda x: np.interp(x, [M.eye[10, 0], M.eye[0, 0]], [M.eye[10, 1], M.eye[0, 1]])
    warm = lambda f: np.clip(skin * np.array(f), 0, 255)
    for m in (lambda p: np.asarray(p, float), mir):
        upper = o[o[:, 1] > edge(o[:, 0])]; upper = upper[np.argsort(upper[:, 0])]; low = o[o[:, 1] < edge(o[:, 0])]; low = low[np.argsort(low[:, 0])]
        up_ = top[:70]; n_ = unit(np.stack([-np.gradient(up_[:, 1]), np.gradient(up_[:, 0])], 1)); n_ *= np.sign(n_[:, 1:] + 1e-9); im = lay(im, shape(px(m(np.vstack([up_, (up_ + n_ * .0020)[::-1]]))), 6) * D.get('shade', .32), warm([.86, .70, .66])); fold = (up_ + n_ * D.get('fold_at', .0023))[4:-10]; im = lay(im, line(px(m(fold)), np.interp(np.linspace(0, 1, len(fold)), [0, .25, .7, 1], [1, 5, 5, 1]), 1.3) * .62, warm([.62, .40, .36]))          # the shade of her upper lid, and its fold
        im = lay(im, line(px(m(low - [0, .0004])), .0016 * K, 2.) * .6, warm([.90, .76, .72])); un = fine(M.under, 90); im = lay(im, line(px(m(un)), np.interp(np.linspace(0, 1, 90), np.linspace(0, 1, len(D['under_w'])), np.array(D['under_w']) * M.k) * K, .8) * .92, D.get('under_c', dark))
        gap = np.vstack([un[un[:, 0] < D.get('under_to', -.02) * M.k], low[low[:, 0] < D.get('under_to', -.02) * M.k][::-1]]); len(gap) > 4 and (im := lay(im, shape(px(m(gap)), .7) * .9, D.get('under_c', dark)))
        im = lay(im, shape(px(m(np.vstack([top, upper - [0, .0006]]))), .7), dark); im = lay(im, shape(px(m(inner)), 1.), warm([.92, .74, .70]))
    gone = (np.abs(yu - Fa.MOUTH(xu)) < .0024) & (np.abs(xu) < M.wide * 1.16); im = heal(im, gone, ~gone & (np.abs(yu - Fa.MOUTH(xu)) < .012))          # the painted crease and its crumbs: the lips meet in one clean line
    W = M.wide * .98; xs = np.linspace(-W, W, 120); p = np.c_[xs, Fa.MOUTH(xs)]; im = lay(im, line(px(p), np.interp(np.abs(xs) / W, [0, .55, .93, 1], [6, 5, 6, 3]), 1.0) * .85, D['lip_c']); return np.clip(im, 0, 255)


def eyeball(raw, M, size=340):
    """his own eye: the colors are read from his painted iris, ring by ring, and then drawn clean and round, with his own two lights"""
    D = M.D; r0 = D['iris_r']; cx, cy = D['iris']; K = 40000; box = (cx - r0 * 1.1, cx + r0 * 1.1, cy - r0 * 1.1, cy + r0 * 1.1); im, _ = front(raw.v, raw.f, raw.uv, raw.tex, box, K); h, w = im.shape[:2]; yy, xx = np.mgrid[:h, :w]; xx = (xx + .5) / K - r0 * 1.1; yy = r0 * 1.1 - (yy + .5) / K; rr = np.hypot(xx, yy) / r0; low = yy < -.1 * r0
    ring_ = lambda a, b: np.median(im[low & (rr > a) & (rr < b)], 0); light, body, rim = (np.array(D[k], float) if k in D else q for k, q in (('eye_light', ring_(.60, .80)), ('eye_body', ring_(.62, .86)), ('eye_rim', ring_(.90, .98)))); print('eye', light.round(), body.round(), rim.round())
    s = size * 4; B, R = Fa.BALL, M.iris_r; yy, xx = (np.mgrid[:s, :s] + .5) / s * 2 - 1; xx = xx * B; yy = -yy * B; r = np.hypot(xx, yy); a = np.arctan2(yy, xx); rn = np.random.default_rng(7); C = lambda *c: np.array(c, float); im = np.ones((s, s, 1)) * C(246, 245, 243); im *= (1 - .10 * smooth(.006, .014, r))[..., None]
    e = .00013; on = 1 - smooth(R - e, R + e, r); g = lambda c, k: im * (1 - k[..., None]) + np.array(c, float) * k[..., None]; v = np.clip(.5 - yy / R * .5, 0, 1); streak = sum(np.sin(a * q + p) * w_ for q, p, w_ in zip((19, 31, 53, 83), rn.uniform(0, 6, 4), (.3, .3, .25, .15))); t = smooth(.1, .8, v)[..., None]; base = body * .42 * (1 - t) + np.clip(light * 1.06, 0, 255) * t; base = base * (1 + .07 * streak * smooth(.45, .6, r / R) * (1 - smooth(.85, 1, r / R)))[..., None]
    k = smooth(.78, .95, r / R)[..., None]; base = base * (1 - k) + rim * k; im = im * (1 - on[..., None]) + base * on[..., None]; shade = (.46 * smooth(-.0008, .0046, yy))[..., None]; im = im * (1 - shade * C(.92, 1, 1)); pu = D.get('pupil', .46); im = g((9, 10, 12), 1 - smooth(pu, pu + .05, r / R)); spot = lambda x, y, w_, h_: 1 - smooth(.80, 1.1, np.hypot((xx - x * R) / (w_ * R), (yy - y * R) / (h_ * R)))
    for x, y, w_, h_, much in D.get('lights', [(-.40, .36, .19, .22, 1), (.46, -.40, .10, .10, .6)]): im = g((250, 252, 250), spot(x, y, w_, h_) * much)
    return cv2.resize(np.clip(im, 0, 255).astype(np.float32), (size, size), interpolation=cv2.INTER_AREA)


def main(name, rawfile, body, out):
    from people import PEOPLE
    D = PEOPLE[name]; raw = load(rawfile); M = Person(D, raw); H = D['height']; raw.v = M.to(raw.v); near = (raw.v[raw.f].mean(1)[:, 1] > .28) & (raw.v[raw.f].mean(1)[:, 1] < .50); raw.f = raw.f[near]; raw.uv = raw.uv
    j, views, get = read(body); prim = j['meshes'][0]['primitives'][0]; at = prim['attributes']; pre = lambda n: n.replace('mixamorig:', ''); names = [pre(j['nodes'][i]['name']) for i in j['skins'][0]['joints']]; assert 'x_jaw' not in names, 'there is a face already: give me the body without one'
    P, Nn, J, W, UV = (get(at[a]).copy() for a in ('POSITION', 'NORMAL', 'JOINTS_0', 'WEIGHTS_0', 'TEXCOORD_0')); W = W.astype(float); W /= np.maximum(W.sum(1, keepdims=True), 1e-9); t = get(prim['indices']).astype(int).reshape(-1, 3); I = names.index; nb = len(names)
    img = j['images'][0]['bufferView']; old = np.asarray(Image.open(io.BytesIO(views[img])).convert('RGB')).astype(float); S = old.shape[1]; assert old.shape[0] == S, 'this picture has a strip already'
    l = M.to(P / H - [0, .5, 0]); u, first, inv = np.unique(np.round(l, 6), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); T = inv[t]; c = u[T].mean(1)
    # ---------- his face: what one sees from the front between chin and hair, in one piece ----------
    rays = Rays(raw.v, raw.f); tex = samp(old, UV[t].mean(1)); E0 = Fa.eyeline(200, -1); area = np.vstack([M.lash, M.under, mir(M.brow), E0]); area = area[ConvexHull(area).vertices]; feat = Fa.outside(np.c_[-np.abs(c[:, 0]), c[:, 1]], area);          # brow, lid, fold and lash are dark as hair: inside this piece everything is face
    lipk = np.hypot(np.maximum(np.abs(c[:, 0]) - M.wide, 0), c[:, 1] - Fa.MOUTH(c[:, 0]))
    bx = D.get('face', (.044, .325, .430)); fx, fy0, fy1 = bx; seen = np.abs(np.nan_to_num(Rays(l, t).front(c[:, 0], c[:, 1]), nan=9) - c[:, 2]) < .0035; fn0 = unit(np.cross(u[T[:, 1]] - u[T[:, 0]], u[T[:, 2]] - u[T[:, 0]])); skinny = (tex[:, 1] > D['skin_g']) | (feat < .0022) | (lipk < .0045)
    ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); on = ok & skinny & (np.abs(c[:, 0]) < fx) & (c[:, 1] > fy0) & (c[:, 1] < fy1) & (fn0[:, 2] > -.05) & (c[:, 2] > .035) & (seen | (fn0[:, 2] < .30) | (lipk < .006) | (feat < .004))
    lab = shells(u, T[on]); ids = np.where(on)[0]; on[ids[lab != np.bincount(lab).argmax()]] = False; print('face', int(on.sum()), 'triangles')
    w = u.copy(); f = T[on]; N0 = len(w); AROUND = .0013; browL = M.brow if M.brow[:, 0].mean() > 0 else mir(M.brow); eyes = []
    edge = np.unique(np.concatenate(rings(f)))
    for s in (-1, 1): d = Fa.outside(w[:, :2], browL * [s, 1]) - AROUND; d = np.where(w[:, 2] > .045, d, 1); w, a, b = split(w, f, d); f = np.vstack([a, b])
    for s in (-1, 1): w, f, lid, E = Fa.eye(w, f, rays, s); eyes.append((lid, E))
    loose = ~np.isin(np.arange(N0), f); w[:N0][loose] = u[loose]          # hair that hangs in front of an eye has nothing to do with it
    w[:N0] = u + (w[:N0] - u) * smooth(fx * 1.02, fx * .90, np.abs(u[:, 0]))[:, None]; w[edge] = u[edge]; w, f, low, inside = Fa.mouth(w, f, rays); lids = np.stack([np.r_[q, np.zeros(len(w) - len(q))] for q, _ in eyes], 1); cap = np.arange(len(w) - 60, len(w))
    for r in rings(f):
        if 3 <= len(r) <= 13 and w[r].mean(0)[2] > .07 and abs(w[r].mean(0)[1] - LIP) < .012: w = np.vstack([w, w[r].mean(0)]); k = len(w) - 1; f = np.vstack([f, toward(w, np.array([[r[i], r[(i + 1) % len(r)], k] for i in range(len(r))]), np.array([0, 0, 1.]))]); low = np.r_[low, low[r].mean().round()]; lids = np.vstack([lids, [0, 0]])
    w[:N0][loose] = u[loose]; v = w; E = [e for _, e in eyes]; x, y, z = v.T; fy = Fa.MOUTH(x); wide = Fa.WIDE
    # ---------- weights: the whole face belongs to his head, the new bones take their share of that ----------
    full = np.zeros((len(P), nb)); np.add.at(full, (np.repeat(np.arange(len(P)), 4), J.ravel().astype(int)), W.ravel()); WW = np.zeros((len(v), nb)); WW[:N0] = full[first]; new_ = np.arange(N0, len(v)); WW[N0:] = WW[cKDTree(u[edge]).query(v[N0:])[1] * 0 + edge[0]] * 0; WW[N0:, I('Head')] = 1; inface = np.unique(f); k = smooth(fy0 - .004, fy0 + .010, y) * np.isin(np.arange(len(v)), inface); k[edge] = 0; WW = WW * (1 - k[:, None]); WW[:, I('Head')] += k
    new, pos, add = [], {}, {}
    def bone(n, p): new.append(n); pos[n] = np.array(p, float); add[n] = np.zeros(len(v)); return add[n]
    isf = np.isin(np.arange(len(v)), inface); h = WW[:, I('Head')]; flag = np.where(np.arange(len(v)) < N0, y < fy, low > .5)
    for q_, s, sg in ((1, 'L', 1), (0, 'R', -1)):
        C = E[q_]['C']; bone('x_eye' + s, C); bone('x_lid' + s, C)[:] = lids[:, q_]; line = browL * [sg, 1]; mid = line.mean(0); bone('x_brow' + s, [*mid, .092]); d = Fa.outside(v[:, :2], line); lo = np.array(sorted(browL[browL[:, 1] < np.interp(browL[:, 0], [browL[:, 0].min(), browL[:, 0].max()], [browL[browL[:, 0].argmin(), 1], browL[browL[:, 0].argmax(), 1]])].tolist())); under_ = y < np.interp(x * sg, *lo.T)
        add['x_brow' + s][:] = np.where(under_, smooth(.0034, AROUND + .0002, d), smooth(.0078, AROUND + .0002, d)) * (z > .045) * isf * smooth(.0010, .0060, x * sg) * (1 - lids[:, q_]); add['x_brow' + s][edge] = 0
    c_ = smooth(.55 * wide, wide, np.abs(x)); inn = np.abs(x) < wide * 1.02; lowk = np.where(y < fy, 1 - .5 * c_, .5 * c_); lowk = np.where(inn & (np.abs(y - fy) < .004), np.where(flag, 1 - .5 * c_, .5 * c_), lowk); side = smooth(.016, -.014, y - Fa.MOUTH(np.sign(x) * wide)); lowk = np.where(inn, np.where(y > fy, lowk * smooth(.010, 0, y - fy), lowk), side * smooth(.046, .018, np.abs(x)))
    lowk = lowk * smooth(.020, .050, z) * smooth(*D.get('chin', (.322, .336)), y + .4 * np.clip(z - .05, 0, .03)) * (1 - .9 * smooth(.030, .052, np.abs(x))) * (y < .385) * h; was_head = np.r_[full[first][:, I('Head')] > .95, np.ones(len(v) - N0, bool)]; bone('x_jaw', [0, .378, .030])[:] = np.clip(lowk, 0, 1) * (isf | was_head & (tex_at(old, UV, first, len(v), N0) > D['skin_g']))
    for s, sg in (('L', 1), ('R', -1)): p = np.array([sg * wide * .97, Fa.MOUTH(sg * wide), .086]); bone('x_lip' + s, p)[:] = .85 * np.exp(-(((x - p[0]) / .0100) ** 2 + ((y - p[1]) / .0085) ** 2)) * (z > .060) * isf
    for s in 'LR': add['x_jaw'] *= 1 - add['x_lip' + s]
    tot = sum(add.values()); over = np.maximum(tot, 1); EX = np.stack([add[n] / over for n in new], 1) * h[:, None]; WW[:, I('Head')] = h - EX.sum(1); WW = np.hstack([WW, EX])
    # ---------- the strip below his picture ----------
    KF = D.get('dots', 9000) * S // 2048; BX = (-fx - .002, fx + .002); UP = (.3765, min(fy1 + .002, .4300)); LOW = (fy0 - .002, .3845); CUT = .3805; box = (*BX, LOW[0], UP[1]); oldf, _ = front(l, t, UV, old, box, KF); im = paint(raw, M, oldf, box, KF); SZ = 340 * S // 2048; q4 = S // 4; ww, hh = im.shape[1], int(round((UP[1] - UP[0]) * KF)); r0 = int(round((box[3] - LOW[1]) * KF)); hl = im.shape[0] - r0; X2 = ww + 8; X3 = X2 + ww + 8; EXTRA = int(np.ceil((max(hh, hl, SZ) + 82) / 64) * 64); EXTRA = next(e for e in (S // 4, S // 4 + 64, S // 4 + 128, S // 2) if e >= EXTRA)
    strip = np.zeros((EXTRA, S, 3)) + np.median(im.reshape(-1, 3), 0); strip[2:2 + hh, 2:2 + ww] = im[:hh]; strip[2:2 + hl, X2:X2 + ww] = im[r0:]; assert X3 + SZ <= S, (X3, SZ); strip[2:2 + SZ, X3:X3 + SZ] = eyeball(load(rawfile), M, SZ); Y4 = 2 + max(hh, hl, SZ) + 12; gum = np.linspace(0, 1, 60)[:, None]; strip[Y4:Y4 + 60, 4:204] = (np.array([46, 16, 18.]) * (1 - gum) + np.array([108, 40, 42.]) * gum)[:, None]; strip[Y4:Y4 + 60, 224:424] = np.array([240, 236, 228.]) * (1 - .10 * np.linspace(1, 0, 60)[:, None, None])
    HT = S + EXTRA; uv = UV * [1, S / HT]; at_ = lambda a, b: np.stack([np.asarray(a) / S, (S + np.asarray(b)) / HT], -1); up_uv = lambda p: at_(2 + (p[:, 0] - BX[0]) * KF, 2 + (UP[1] - p[:, 1]) * KF); low_uv = lambda p: at_(X2 + (p[:, 0] - BX[0]) * KF, 2 + (LOW[1] - p[:, 1]) * KF)
    known = {tuple(sorted(a)): i for i, a in zip(np.where(on)[0], T[on])}; src = np.array([known.get(tuple(sorted(a)), -1) for a in f]); fn = unit(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])); depth = rays.front(x, y); vis = (np.abs(x) < fx) & (y > LOW[0] + .001) & (y < UP[1] - .001) & (np.abs(np.nan_to_num(depth, nan=9) - z) < .0024); mine = (src < 0) | (vis[f].all(1) & (fn[:, 2] > .42)); print('on the strip', int(mine.sum()), 'new', int((src < 0).sum()), 'strip', EXTRA)
    # ---------- normals ----------
    n = np.zeros((len(v), 3)); n[:N0] = Nn[first]; fresh = normals(v, f); moved = np.r_[np.linalg.norm(v[:N0] - u, axis=1) > 1e-5, np.ones(len(v) - N0, bool)]; dm = np.abs(y - fy) + np.maximum(0, np.abs(x) - wide); de = np.minimum(*[Fa.outside(v[:, :2], e['line']) for e in E]); band = (z > .06) & (((dm < .007) & (dm > .0005)) | (de > .002) & (de < .010)); sn = soft_normals(v, f, band, .0018); fresh[band] = sn[band]; k_ = moved & isf; n[k_] = fresh[k_]
    near1 = np.r_[np.arange(N0), edge[cKDTree(u[edge]).query(v[N0:])[1]]]          # whoever is new takes what else a corner carries (her floating hair) from the nearest old one
    # ---------- put the drawn corners together ----------
    old_ = np.zeros(len(t), bool)          # the painted eyes and the torn crease of the lips lay there as pieces of their own: they would shine through
    for e in E: old_ |= (Fa.outside(c[:, :2], e['line']) < .0022) & (np.abs(c[:, 2] - e['C'][2] - Fa.BALL) < .010)
    wing = np.minimum(*[Fa.outside(c[:, :2], q) for q in (np.vstack([M.lash, M.under[1:]]), mir(np.vstack([M.lash, M.under[1:]])))]); sh_ = shells(u, T); small = np.bincount(sh_)[sh_] < 600; old_ |= (wing < D.get('wing', .0012)) & (small | (tex[:, 1] < D['skin_g'] * .8)) & (np.abs(c[:, 2] - E[0]['C'][2] - Fa.BALL * .6) < .024) & (c[:, 2] < depth_of(rays, c) + .004)
    old_ |= (np.hypot(np.maximum(np.abs(c[:, 0]) - wide * .96, 0), np.where(c[:, 1] > Fa.MOUTH(c[:, 0]), 2.3, 1) * (c[:, 1] - Fa.MOUTH(c[:, 0]))) < .013) & (c[:, 2] > .040); old_ &= ~on; print('old pieces taken out', int(old_.sum()))
    V, NO, U, WT, F, O = [l.copy()], [Nn.astype(float)], [uv], [WW[inv].copy()], [], [np.arange(len(P))]; mv = moved[:N0][inv]; V[0][mv] = v[:N0][inv][mv]; NO[0][mv] = n[:N0][inv][mv]; F += [t[~on & ~old_], t[src[~mine]]]; base = len(P)
    def piece(p, no, u_, w_, tri, o_=None):
        nonlocal base; a, i = np.unique(tri, return_inverse=True); V.append(p[a]); NO.append(no[a]); U.append(u_[a]); WT.append(w_[a]); F.append(i.reshape(-1, 3) + base); O.append(first[near1[a]] if o_ is None else np.full(len(a), o_)); base += len(a)
    K_ = WW.shape[1]; col = {q: nb + i for i, q in enumerate(new)}
    for s, sg in (('L', 1), ('R', -1)):          # brows that are raised pieces of their own move as one
        b_ = ~on & ~old_ & (Fa.outside(c[:, :2], browL * [sg, 1]) < .0024) & (c[:, 2] < depth_of(rays, c) + .004) & (c[:, 2] > .05) & D.get('brow_piece', False); ids_ = np.unique(t[b_]); WT[0][ids_] = 0; WT[0][ids_, col['x_brow' + s]] = 1
    col = {q: nb + i for i, q in enumerate(new)}; high = v[f].mean(1)[:, 1] > CUT; piece(v, n, up_uv(v), WW, f[mine & high]); piece(v, n, low_uv(v), WW, f[mine & ~high]); nose = first[edge[0]]
    for q_, s in ((0, 'R'), (1, 'L')): e, ef, r = ball(E[q_]['C'], 2 * q_ - 1); w_ = np.zeros((len(e), K_)); w_[:, col['x_eye' + s]] = 1; piece(e, unit(e - E[q_]['C']), at_(X3 + SZ / 2 * (1 + r[:, 0]), 2 + SZ / 2 * (1 - r[:, 1])), w_, ef, nose)
    iv = inside['v']; w_ = np.zeros((len(iv), K_)); w_[:, col['x_jaw']] = inside['follow']; w_[:, I('Head')] = 1 - inside['follow']; g_ = np.clip((iv[:, 2] - iv[:, 2].min()) / np.ptp(iv[:, 2]), 0, 1); iu = np.where((inside['part'] == 0)[:, None], at_(10 + 188 * (iv[:, 0] / wide * .5 + .5), Y4 + 5 + 48 * g_), at_(230 + 188 * (iv[:, 0] / wide * .5 + .5), Y4 + 5 + 48 * np.clip((Fa.MOUTH(iv[:, 0]) + .0036 - iv[:, 1]) / .0052, 0, 1))); piece(iv, normals(iv, inside['f']), iu, w_, inside['f'], nose)
    a = v[cap]; wa = WW[cap]; mid, wm = a.mean(0), wa.mean(0); cv_ = np.vstack([a, mid + (a - mid) * [.9, 1, 1] - [0, 0, .008], (mid - [0, 0, .022])[None]]); cw = np.vstack([wa, wa, wm[None]]); q = np.arange(60); q1 = np.roll(q, -1); cf = np.vstack([np.c_[q, q1, q + 60], np.c_[q1, q1 + 60, q + 60], np.c_[q + 60, q1 + 60, 0 * q + 120]]); cf = toward(cv_, cf, mid + [0, 0, .004] - cv_[cf].mean(1)); piece(cv_, np.tile([0, 0, 1.], (121, 1)), at_(10 + 188 * (cv_[:, 0] / wide * .5 + .5), Y4 + 5 + 48 * np.repeat([.55, .25, 0], [60, 60, 1])), cw, cf, nose)
    V, NO, U, WT, F = (np.vstack(a) for a in (V, NO, U, WT, F)); O = np.concatenate(O); used, i = np.unique(F, return_inverse=True); V, NO, U, WT, O, F = V[used], unit(NO[used]), U[used], WT[used], O[used], i.reshape(-1, 3); o = np.argsort(-WT, 1)[:, :4]; w4 = np.take_along_axis(WT, o, 1); w4 /= np.maximum(w4.sum(1, keepdims=True), 1e-9); o[w4 < 1e-6] = 0; print('triangles', len(F), 'corners', len(V), 'bones', nb + len(new))
    # ---------- write: what wasn't touched keeps its bytes ----------
    def put(a, x): A = j['accessors'][a]; x = np.ascontiguousarray(x.astype(TYPE[A['componentType']])); views[A['bufferView']] = x.tobytes(); A['count'] = len(x) if x.ndim > 1 else x.size; A.pop('byteOffset', None); ('min' in A) and A.update(min=x.min(0).tolist(), max=x.max(0).tolist())
    Pn = P[O] * 0 + (M.back(V) + [0, .5, 0]) * H; same = (used < len(P)); same[same] &= ~mv[used[same]]; Pn[same] = P[O[same]]; extra = {k: get(a)[O] for k, a in at.items() if k not in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')}
    put(at['POSITION'], Pn); put(at['NORMAL'], NO); A = j['accessors'][at['TEXCOORD_0']]; assert A['componentType'] == 5126; put(at['TEXCOORD_0'], U); put(at['JOINTS_0'], o); WA = j['accessors'][at['WEIGHTS_0']]; put(at['WEIGHTS_0'], w4 if WA['componentType'] == 5126 else np.round(w4 * np.iinfo(TYPE[WA['componentType']]).max))
    for k, a in extra.items(): put(at[k], a)
    A = j['accessors'][prim['indices']]; A['componentType'] = 5125 if len(V) > 65535 else A['componentType']; put(prim['indices'], F.reshape(-1, 1)); sk = j['skins'][0]; ib = get(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); hi = names.index('Head'); head = np.linalg.inv(ib[hi]); hn = j['nodes'][sk['joints'][hi]]; mats = list(ib)
    for b in new:
        X_ = np.eye(4); X_[:3, 3] = (M.back(pos[b]) + [0, .5, 0]) * H; L = np.linalg.inv(head) @ X_; sc = np.linalg.norm(L[:3, :3], axis=0); node = dict(name=b, translation=L[:3, 3].tolist(), rotation=Ro.from_matrix(L[:3, :3] / sc).as_quat().tolist())
        if np.abs(sc - 1).max() > 1e-4: node['scale'] = sc.tolist()
        j['nodes'].append(node); k = len(j['nodes']) - 1; hn.setdefault('children', []).append(k); sk['joints'].append(k); mats.append(np.linalg.inv(X_))
    put(sk['inverseBindMatrices'], np.stack(mats).transpose(0, 2, 1).reshape(-1, 16)); pic = Image.fromarray(np.uint8(np.clip(np.vstack([old, strip]), 0, 255) + .5)); b = io.BytesIO(); pic.save(b, 'WEBP', quality=90, method=6); views[img] = b.getvalue(); bin_ = b''
    for q_, x_ in zip(j['bufferViews'], views): q_['byteOffset'] = len(bin_); q_['byteLength'] = len(x_); bin_ += bytes(x_) + b'\0' * (-len(x_) % 4)
    j['buffers'][0]['byteLength'] = len(bin_); js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); Path(out).write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(bin_)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(bin_), 0x004E4942) + bin_)
    for s in ('.dye.png', '.hair.png'):
        f_ = Path(str(body)[:-4] + s)
        if f_.exists(): a = np.asarray(Image.open(f_).convert('RGB')); a = a[:len(a[0])]; Image.fromarray(np.vstack([a, np.zeros((a.shape[1] * EXTRA // S, a.shape[1], 3), np.uint8)])).save(str(out)[:-4] + s, optimize=True)
    for s in ('.dye.json', '.hair.json'):
        f_ = Path(str(body)[:-4] + s)
        if f_.exists() and str(body) != str(out): Path(str(out)[:-4] + s).write_bytes(f_.read_bytes())
    print('file', round(Path(out).stat().st_size / 1e6, 2), 'MB. For js/data/faces.js: lid', round(float(np.mean([np.degrees(e['turn']) for e in E])), 1), 'move', round(H / 1.70 / M.k, 2))


def depth_of(rays, c): return np.nan_to_num(rays.front(c[:, 0], c[:, 1]), nan=-9)


def tex_at(old, UV, first, n, N0): return np.r_[samp(old, UV[first])[:, 1], np.full(n - N0, 255.)]


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == '--rulers': rulers(a[1], a[2], tuple(map(float, a[3:7])), *(map(int, a[7:8])))
    else: main(*a)
