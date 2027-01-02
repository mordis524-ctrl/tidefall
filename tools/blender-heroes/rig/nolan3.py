"""NOLAN, ABOUT 26 (switch `olderNolan`): the same Nolan with an older head. The owner, Jan 1, 2027: he looks too young for his voice.
  python3 tools/blender-heroes/rig/nolan3.py [in.glb] [folder for the results]      (default: assets/models/hero_nolan2.glb -> hero_nolan3.glb, clean-shaven, and hero_nolan3s.glb, light stubble)
Nothing is cut and nobody is rigged again: the corners of his head are moved by one smooth field (FIELD below), the joints of eyes, lids, brows, lips and hair move with it, and his skin gets painted where each
point sits on his head, so jaw, neck and face have no seams. Body, clips, weights, picture layout and the maps of what can be dyed stay as they are. Units: 1 = his height, 0 = his middle, as in nolan2_face.py. 20 seconds.
Each eye is made smaller evenly around the middle of its eyeball: that is why the lids still close. Needs numpy, scipy, Pillow, opencv."""
import io, json, shutil, struct, sys
from pathlib import Path
import numpy as np, cv2
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.ndimage import distance_transform_edt
ROOT = Path(__file__).resolve().parents[3]; H = 1.83; HALF = np.array([0, .5, 0])
TYPE = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def bump(p, c, r): return np.exp(-(((p - np.array(c)) / np.array(r)) ** 2).sum(-1))

# ---------- how much older: one number each (units of his height; .001 = 1.8 mm) ----------
OLD = dict(eye=.915, brow=-.0013, brow_out=-.0008, chin_down=.0050, chin_fwd=.0016, chin_wide=.07, jaw_out=.0016, jaw_down=.0016, cheek_in=.0022, bone_out=.0006,
           corner=-.0015, mouth_down=.0016, nose_bridge=.0012, nose_tip=(-.0010, -.0003), neck=1.06, head=.970, puff=.68, top=.85)
OUTLINE = np.array([(-.0131, .3930), (-.0138, .3960), (-.0153, .3987), (-.0174, .4009), (-.0200, .4022), (-.0230, .4031), (-.0262, .4036), (-.0300, .4037), (-.0332, .4029), (-.0360, .4018), (-.0382, .4008), (-.0402, .4000), (-.0392, .3986), (-.0381, .3971), (-.0371, .3956), (-.0354, .3932), (-.0332, .3911), (-.0306, .3899), (-.0280, .3894), (-.0250, .3892), (-.0213, .3896), (-.0182, .3902), (-.0160, .3908)])          # his right eye with its lashes


def outside(p, line):
    """how far outside a closed line (inside = 0)"""
    a, b = line, np.roll(line, -1, 0); d = np.full(len(p), 9.); ins = np.zeros(len(p), bool)
    for s, e in zip(a, b):
        ab = e - s; t = np.clip(((p - s) @ ab) / (ab @ ab), 0, 1); d = np.minimum(d, np.linalg.norm(p - s - t[:, None] * ab, axis=1)); c = (s[1] > p[:, 1]) != (e[1] > p[:, 1]); ins ^= c & (p[:, 0] < (e[0] - s[0]) * (p[:, 1] - s[1]) / (e[1] - s[1] + 1e-15) + s[0])
    return np.where(ins, 0, d)


def FIELD(p, hair, collar, eyes, headw, eyew, knot=0):
    """where a point of his head goes. hair, collar, headw = 0..1 per point, eyes = the middles of his eyeballs (right, left), eyew = this point hangs on that eye or lid"""
    o = OLD; x, y, z = p.T; ax = np.abs(x); sg = np.sign(x); m = np.zeros_like(p); flesh = (1 - hair) * (1 - collar); front = smooth(-.010, .030, z)
    # lower face: longer, a broader chin, corners on his jaw
    down = smooth(.372, .338, y) * smooth(.303, .333, y); m[:, 1] -= o['chin_down'] * down * smooth(-.015, .045, z) * flesh
    chin = smooth(.351, .338, y) * smooth(.318, .332, y) * smooth(.035, .060, z); m[:, 0] += o['chin_wide'] * x * chin * smooth(.030, .014, ax) * flesh; m[:, 2] += o['chin_fwd'] * chin * flesh
    jaw = bump(np.c_[ax, y, z], (.041, .344, .022), (.016, .013, .024)); m[:, 0] += sg * o['jaw_out'] * jaw * flesh; m[:, 1] -= o['jaw_down'] * jaw * flesh
    # cheeks: less round below, the bone above
    hollow = bump(np.c_[ax, y, z], (.031, .3615, .052), (.010, .011, .022)); m[:, 0] -= sg * o['cheek_in'] * hollow * flesh; m[:, 2] -= .7 * o['cheek_in'] * hollow * flesh
    bone = bump(np.c_[ax, y, z], (.040, .3810, .045), (.010, .007, .022)); m[:, 0] += sg * o['bone_out'] * bone * flesh
    # mouth: lower, and its corners no longer smile
    lip = np.exp(-((y - .3565) / .0095) ** 2) * smooth(.040, .058, z) * smooth(.034, .024, ax); m[:, 1] += (o['corner'] * smooth(.004, .0190, ax) - o['mouth_down'] * .35) * lip * flesh
    # nose: a straighter bridge, a tip that no longer turns up
    nose = smooth(.0125, .004, ax) * smooth(.055, .066, z); m[:, 2] += o['nose_bridge'] * nose * np.exp(-((y - .3865) / .0075) ** 2) * flesh; tip = nose * np.exp(-((y - .3735) / .0060) ** 2) * smooth(.072, .084, z); m[:, 1] += o['nose_tip'][0] * tip * flesh; m[:, 2] += o['nose_tip'][1] * tip * flesh
    # brows: lower, heavier over the eyes
    b = np.exp(-((y - .4085) / .0075) ** 2) * smooth(.030, .050, z) * smooth(.003, .010, ax) * smooth(.054, .044, ax) * flesh; m[:, 1] += (o['brow'] + (o['brow_out'] - o['brow']) * smooth(.012, .040, ax)) * b
    # eyes: evenly smaller around the eyeball, which also sets them a little deeper
    for i, s in ((0, -1), (1, 1)):
        d = outside(p[:, :2] * [-s, 1], OUTLINE); k = smooth(.0085, .0005, d) * smooth(.035, .050, z) * (sg == s) * (1 - hair); k = np.maximum(k, eyew[:, i]); C = eyes[i]; m = m * (1 - k)[:, None] + ((C - p) * (1 - o['eye']) + [0, -.0006, 0]) * k[:, None]
    # neck: a grown man's
    n = smooth(.290, .305, y) * smooth(.345, .325, y) * smooth(.040, .030, ax) * smooth(.052, .036, z) * flesh; c = np.array([0, -.014]); m[:, 0] += (o['neck'] - 1) * x * n; m[:, 2] += (o['neck'] - 1) * (z - c[1]) * n
    # hair: the same cut, but it lies closer: what sticks out far comes in
    c = np.array([0, .425, -.004]); r = (p - c) / [.056, .060, .070]; R = np.linalg.norm(r, axis=1); far = np.maximum(R - 1, 0); new = np.where(R > 1, 1 + o['puff'] * far, R); q = c + r * (new / np.maximum(R, 1e-6))[:, None] * [.056, .060, .070]; up = smooth(.462, .500, q[:, 1]); q[:, 1] -= (1 - o['top']) * np.maximum(q[:, 1] - .462, 0); m += (q - p) * (hair * (1 - knot) * smooth(.355, .400, y))[:, None]
    # and all of his head a little smaller on the same body
    at = np.array([0, .335, -.012]); m = m + (p + m - at) * (o['head'] - 1) * (headw * (1 - collar))[:, None]
    return m


# ---------------------------------------------------------------- paint
def where_is(p, uv, tri, w, h):
    """for every pixel of his picture: the point of his head it paints"""
    out = np.full((h, w, 3), np.nan, np.float32); q = uv * [w, h] - .5
    for t in tri:
        a, b, c = q[t]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, w - 1), min(y1, h - 1)
        if x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(D) < 1e-9: continue
        u = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / D; v = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / D; on = (u >= -.02) & (v >= -.02) & (u + v <= 1.02)
        if on.any(): out[Y[on], X[on]] = (p[t[0]] + u[..., None] * (p[t[1]] - p[t[0]]) + v[..., None] * (p[t[2]] - p[t[0]]))[on]
    return out


def noise(p, size, seed):
    """soft random spots in space, the same wherever two pieces of his picture meet"""
    rn = np.random.default_rng(seed); g = rn.random((32, 32, 32)).astype(np.float32); q = p / size; i = np.floor(q).astype(int); f = q - i; f = f * f * (3 - 2 * f); o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): o = o + g[(i[:, 0] + a) % 32, (i[:, 1] + b) % 32, (i[:, 2] + c) % 32] * (f[:, 0] if a else 1 - f[:, 0]) * (f[:, 1] if b else 1 - f[:, 1]) * (f[:, 2] if c else 1 - f[:, 2])
    return o


def near_line(p, pts, wide):
    """how close to a drawn line (seen from the front, his left and right alike): 1 on it, 0 farther away than `wide`, which may change along it"""
    P = np.asarray(pts, float); W = np.broadcast_to(wide, len(P)); q = np.c_[np.abs(p[:, 0]), p[:, 1]]; o = np.zeros(len(q))
    for a, b, wa, wb in zip(P[:-1], P[1:], W[:-1], W[1:]): ab = b - a; t = np.clip((q - a) @ ab / (ab @ ab), 0, 1); d = np.linalg.norm(q - a - t[:, None] * ab, axis=1); o = np.maximum(o, smooth(1, .15, d / np.maximum(wa + (wb - wa) * t, 1e-6)))
    return o


def paint(im, pos, stubble):
    """his skin, older: less pink, a little sun, a shade under the cheekbone and a hint of a fold beside his nose (drawn wrinkles made him 45 at once), and the beard he shaved this morning or three days ago"""
    on = ~np.isnan(pos[..., 0]); p = pos[on].astype(float); c = im[on].astype(float); x, y, z = p.T; ax = np.abs(x); lum = c @ [.299, .587, .114]
    skin = smooth(8, 30, c[:, 0] - c[:, 1]) * smooth(18, 42, c[:, 0] - c[:, 2]) * smooth(95, 150, c[:, 0]); mixing = lambda c, k, to: c * (1 - k[:, None]) + np.asarray(to, float) * k[:, None]; times = lambda c, k, by: c * (1 - k[:, None] * (1 - np.asarray(by, float)))
    face = smooth(.318, .335, y) * smooth(.000, .030, z) * skin
    pink = face * (bump(np.c_[ax, y], (.029, .379), (.016, .012)) + .8 * bump(np.c_[ax, y], (0, .374), (.012, .008))); c = times(c, np.clip(pink, 0, 1), (.965, .995, .96))
    sun = face * np.clip(bump(np.c_[ax, y], (.020, .385), (.030, .010)) + bump(np.c_[ax, y], (0, .425), (.035, .014)), 0, 1); c = times(c, sun, (.985, .965, .94))
    c = times(c, .28 * face * bump(np.c_[ax, y, z], (.034, .3640, .045), (.0085, .0115, .025)), (.90, .83, .79))          # the hollow of his cheek
    c = times(c, .25 * face * bump(np.c_[ax, y], (.0115, .3975), (.0042, .0055)), (.84, .74, .70))          # beside the bridge of his nose
    c = times(c, .16 * face * near_line(p, [(.0145, .3880), (.0190, .3858), (.0250, .3848), (.0310, .3856)], [.0010, .0018, .0020, .0010]), (.88, .78, .75))          # under his eyes
    c = times(c, .10 * face * near_line(p, [(.0112, .3722), (.0150, .3685), (.0178, .3650)], [.0008, .0016, .0006]), (.86, .76, .72))          # from his nose to the corners of his mouth
    # beard: upper lip, chin, jaw, up to the ears, a little down the throat
    line = np.interp(ax, [0, .006, .014, .021, .027, .034, .041, .050], [.3685, .3680, .3660, .3615, .3560, .3575, .3650, .3820]); grow = smooth(.0035, -.0035, y - line + .0025 * (noise(p, .0042, 3) - .5)) * smooth(.311, .322, y + .30 * np.clip(z - .030, 0, .05)) * smooth(-.012, .004, z); bare = np.maximum(bump(np.c_[ax, y], (0, .3505), (.0115, .0034)), bump(np.c_[ax, y], (0, .3560), (.0185, .0032))); grow = grow * (1 - .92 * np.clip(bare * 1.25, 0, 1)) * (1 - .55 * bump(np.c_[ax, y], (0, .3655), (.0030, .0035))) * skin
    # in front of his ears up into his hair (the owner, Jan 1, 10:04 pm): the strip's front edge seen from the side, from the tip of his sideburn down to the line on his cheek. Denser the closer it gets to the hair
    edge = np.interp(y, [.3540, .3585, .3630, .3690, .3760, .3850], [.0400, .0310, .0225, .0165, .0138, .0125]); burn = smooth(.0026, -.0026, z - edge + .0024 * (noise(p, .0036, 4) - .5)) * smooth(-.0050, -.0005, z) * smooth(.030, .035, ax) * smooth(.346, .354, y) * smooth(.398, .392, y) * skin; grow = np.maximum(grow, burn); dense = burn * smooth(.360, .384, y)
    grow = grow * smooth(.305, .330, y - .55 * np.clip(.045 - z, 0, .05)) * (1 - smooth(200, 225, c[:, 0]) * smooth(70, 95, c[:, 0] - c[:, 2]) * (c[:, 1] > c[:, 0] * .80))          # never on the gold of his collar
    if stubble: dots = smooth(.52, .78, noise(p, .00034, 5)); patch = .82 + .30 * noise(p, .0075, 9); k = np.clip(grow * patch, 0, 1); c = times(c, k * (.80 + .45 * dense), (.800, .800, .835)); c = times(c, k * dots * (.42 + .30 * dense), (.66, .63, .66))
    else: c = times(c, grow * .40, (.935, .945, .975))
    out = im.astype(float).copy(); out[on] = np.clip(c, 0, 255); return out


def lashes(im, pos):
    """the black line on his upper lids, a third thinner and without its long wing: he wore it like make-up"""
    on = ~np.isnan(pos[..., 0]); p = pos[on].astype(float); ax, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; L = OUTLINE[:12] * [-1, 1]; o = np.argsort(L[:, 0]); top = np.interp(ax, L[o, 0], L[o, 1]); wing = smooth(.0362, .0385, ax) * (ax < .0425) * (y > .3945) * (y < .4040)
    off = smooth(top - .0015, top - .0009, y) * (y < top + .0011) * (ax > .0135) * (ax < .0420); k = np.maximum(off, wing) * (z > .035); m = np.zeros(on.shape, np.float32); m[on] = k; rows = np.where(m.max(1) > 0)[0]
    return m


# ---------------------------------------------------------------- all together
def main(src=ROOT / 'assets/models/hero_nolan2.glb', folder=ROOT / 'assets/models'):
    src, folder = Path(src), Path(folder); d = src.read_bytes(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]; views = [b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for v in j['bufferViews']]
    def get(a): A = j['accessors'][a]; w = WIDE[A['type']]; return np.frombuffer(views[A['bufferView']], TYPE[A['componentType']], A['count'] * w, A.get('byteOffset', 0)).reshape(A['count'], w).copy()
    def put(a, x): A = j['accessors'][a]; x = np.ascontiguousarray(x.astype(TYPE[A['componentType']])); views[A['bufferView']] = x.tobytes(); ('min' in A) and A.update(min=x.min(0).tolist(), max=x.max(0).tolist())
    prim = j['meshes'][0]['primitives'][0]; at = prim['attributes']; sk = j['skins'][0]; names = [j['nodes'][i]['name'].replace('mixamorig:', '') for i in sk['joints']]; I = names.index; assert 'x_jaw' in names, 'give me Nolan with his face (nolan2_face.py)'
    P, N, UV, J, W = (get(at[a]) for a in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')); W = W.astype(float); W /= np.maximum(W.sum(1, keepdims=True), 1e-9); T = get(prim['indices']).reshape(-1, 3).astype(int); v = P / H - HALF
    pic = np.asarray(Image.open(io.BytesIO(views[j['images'][0]['bufferView']])).convert('RGB')).astype(float); hmap = np.asarray(Image.open(str(src)[:-4] + '.hair.png').convert('RGB')).astype(float) / 255
    full = np.zeros((len(P), len(names))); np.add.at(full, (np.repeat(np.arange(len(P)), 4), J.ravel().astype(int)), W.ravel())
    # one row for every corner, however many pieces of the picture meet there
    u, first, inv = np.unique(np.round(v, 6), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); TT = inv[T]; k = lambda a, f=np.maximum: (lambda o: (f.at(o, inv, a), o)[1])(np.zeros(len(u)))
    hh, hw = hmap.shape[:2]; px = np.clip((UV * [hw, hh]).astype(int), 0, [hw - 1, hh - 1]); hair = k((hmap[px[:, 1], px[:, 0], :2].max(1) > .5).astype(float)); WW = full[first]; headish = [i for i, q in enumerate(names) if q == 'Head' or q.startswith('x_') and q not in ('x_collar', 'x_lantern')]
    e = np.vstack([TT[:, [0, 1]], TT[:, [1, 2]], TT[:, [2, 0]]]); e = np.vstack([e, e[:, ::-1]]); A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(u),) * 2).tocsr(); A.data[:] = 1; A = coo_matrix(A.multiply(1 / np.maximum(np.asarray(A.sum(1)), 1))).tocsr()
    hair[u[:, 1] < .30] = 0
    for _ in range(2): hair = .5 * hair + .5 * (A @ hair)
    collar = np.clip(WW[:, I('x_collar')] * 4, 0, 1); headw = WW[:, headish].sum(1); ib = get(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); rest = [np.linalg.inv(m) for m in ib.astype(float)]; mid = lambda q: rest[I(q)][:3, 3] / H - HALF
    eyes = [mid('x_eyeR'), mid('x_eyeL')]; eyew = np.stack([WW[:, [I('x_eye' + s), I('x_lid' + s)]].sum(1) for s in 'RL'], 1); eyew = np.stack([np.where(WW[:, I('x_eye' + s)] > .5, 1, 0) for s in 'RL'], 1).astype(float)
    near = (u[:, 1] > .275) & (np.abs(u[:, 0]) < .12) & (headw + WW[:, I('Neck')] + collar > .02); mv = np.zeros_like(u); f = FIELD(u[near], hair[near], collar[near], eyes, headw[near], eyew[near], np.clip(WW[near, I('x_hair0')] * 3, 0, 1)); mv[near] = f * smooth(0, .25, (headw + WW[:, I('Neck')])[near])[:, None]; u2 = u + mv; print('corners moved', int((np.linalg.norm(mv, axis=1) > 1e-5).sum()), 'farthest', round(float(np.linalg.norm(mv, axis=1).max() * H * 1000), 1), 'mm')
    # normals: turned as much as the surface under them turned
    def flat(a): c = np.cross(a[TT[:, 1]] - a[TT[:, 0]], a[TT[:, 2]] - a[TT[:, 0]]); o = np.zeros_like(a); [np.add.at(o, TT[:, i], c) for i in range(3)]; return unit(o)
    n0, n1 = flat(u), flat(u2); moved = (np.linalg.norm(mv, axis=1) > 1e-6)[inv]; N2 = np.where(moved[:, None], unit(N + (n1 - n0)[inv]), N); put(at['POSITION'], (u2[inv] * moved[:, None] + v * ~moved[:, None] + HALF) * H if moved.any() else P); put(at['NORMAL'], N2)
    # joints
    head = rest[I('Head')]; mats = [m.copy() for m in rest]
    for q in names:
        if not q.startswith('x_') or q in ('x_collar', 'x_lantern'): continue
        i = I(q); p = mid(q)[None]; ish = q.startswith('x_hair'); e_ = np.array([[q in ('x_eyeR', 'x_lidR'), q in ('x_eyeL', 'x_lidL')]], float); m = FIELD(p, np.array([float(ish)]), np.zeros(1), eyes, np.ones(1), e_, float(q == 'x_hair0')); mats[i][:3, 3] += m[0] * H; node = j['nodes'][sk['joints'][i]]; assert sk['joints'][i] in j['nodes'][sk['joints'][I('Head')]]['children']; node['translation'] = (np.linalg.inv(head) @ np.r_[mats[i][:3, 3], 1])[:3].tolist()
    put(sk['inverseBindMatrices'], np.stack([np.linalg.inv(m) for m in mats]).transpose(0, 2, 1).reshape(-1, 16))
    # picture
    h, w = pic.shape[:2]; on = (v[T].mean(1)[:, 1] > .285) & (np.abs(v[T].mean(1)[:, 0]) < .07) & (full[:, I('x_eyeL')][T].max(1) < .5) & (full[:, I('x_eyeR')][T].max(1) < .5); pos = where_is(v, UV, T[on], w, h); got = ~np.isnan(pos[..., 0]); dist, idx = distance_transform_edt(~got, return_indices=True); pad = (dist > 0) & (dist < 5); pos[pad] = pos[idx[0][pad], idx[1][pad]]
    lk = lashes(pic, pos); zone = cv2.dilate((lk > .02).astype(np.uint8), np.ones((3, 3), np.uint8)); ys, xs = np.where(zone > 0)
    if len(ys): y0, y1, x0, x1 = ys.min() - 40, ys.max() + 40, xs.min() - 40, xs.max() + 40; part = pic[y0:y1, x0:x1]; heal = cv2.inpaint(np.uint8(part), zone[y0:y1, x0:x1], 7, cv2.INPAINT_TELEA).astype(float); q = cv2.GaussianBlur(lk, (0, 0), 1.0)[y0:y1, x0:x1, None]; pic = pic.copy(); pic[y0:y1, x0:x1] = part * (1 - q) + heal * q
    for name, stubble in (('hero_nolan3', False), ('hero_nolan3s', True)):
        t = io.BytesIO(); Image.fromarray(np.uint8(paint(pic, pos, stubble) + .5)).save(t, 'WEBP', quality=90, method=6); views[j['images'][0]['bufferView']] = t.getvalue(); body = b''
        for q, x in zip(j['bufferViews'], views): q['byteOffset'] = len(body); q['byteLength'] = len(x); body += x + b'\0' * (-len(x) % 4)
        j['buffers'][0]['byteLength'] = len(body); js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); out = folder / (name + '.glb'); out.write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(body)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(body), 0x004E4942) + body)
        for s in ('.dye.png', '.hair.png', '.dye.json', '.hair.json'): shutil.copyfile(str(src)[:-4] + s, folder / (name + s))
        q = folder / (name + '.dye.json'); q.write_text(q.read_text().replace('"model": "hero_nolan2.glb"', f'"model": "{name}.glb"'))
        print(out.name, round(out.stat().st_size / 1e6, 2), 'MB')


if __name__ == '__main__': main(*sys.argv[1:])
