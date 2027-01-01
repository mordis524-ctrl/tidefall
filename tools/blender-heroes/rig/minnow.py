"""THE NEW MINNOW (switch `newMinnow`), step 2 of 2: python3 tools/blender-heroes/rig/minnow.py <work folder of minnow/build.py> [out.glb]
The heroes' 52 bones with fingers, and bones of her own: x_eyeL/R and x_lidL/R (turn around the middle of the eyeball), x_browL/R, x_jaw (hinged by her ears), x_lipL/R (the corners of her mouth),
x_skirt<chain>_<row> (10 chains around her, from the front to her left), x_lock<chain>_<row> (her long hair, 7 chains from her right to her left), x_bow<chain>_<row> (the two ends), x_bracelet.
Cloth and hair move live (js/looks/longCloth.js, numbers js/data/longCloth.js), her face too (js/looks/face.js). Her moves: minnow_moves.py. Needs bpy, numpy, scipy, Pillow, trimesh, embreex."""
import sys, json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE.parent / 'minnow')]
import rig
from glb import write, ROOT
from heroes import smooth, share, ride
from nolan import frame
from mesh import Rays, unit, weld
import face as Fa

H = 1.70; OUT = ROOT / 'assets/models/minnow2.glb'; BODY = ['skin', 'dress', 'arms', 'legs', 'shoes']; FINGERS = ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb')
SKIRT = dict(chains=10, rows=[.035, -.085, -.205, -.328]); LOCK = dict(chains=7, rows=[.335, .272, .209, .146, .098]); BOW = [[(-.0060, .1600, .1180), (-.0125, .0980, .1265), (-.0135, .0380, .1330)], [(.0060, .1600, .1180), (.0115, .0860, .1250), (.0160, .0140, .1330)]]
up = lambda p: (np.asarray(p, float) + [0, .5, 0]) * H


class Her:
    def __init__(s, folder):
        m, u = np.load(Path(folder) / 'mesh.npz'), np.load(Path(folder) / 'uv.npz'); s.folder = Path(folder); s.m = m; s.names = []; [s.names.append(k.split('.')[0]) for k in m.files if '.v' in k and k.endswith('.v')]
        s.v, s.n, s.uv, s.t, s.i, s.part, o, q = [], [], [], [], [], [], 0, 0          # drawn corners (doubled along the seams of the picture) and the real ones
        s.rv, s.rpart, s.rf, s.at = [], [], [], {}
        for k in s.names:
            i = u[k + '.i']; s.v.append(m[k + '.v'][i]); s.n.append(m[k + '.n'][i]); s.uv.append(u[k + '.uv']); s.t.append(u[k + '.t'] + o); s.i.append(i + q); s.part += [k] * len(u[k + '.t']); o += len(i); s.rv.append(m[k + '.v']); s.rf.append(m[k + '.f'] + q); s.rpart += [k] * len(m[k + '.v']); s.at[k] = np.arange(len(m[k + '.v'])) + q; q += len(m[k + '.v'])
        for a in ('v', 'n', 'uv', 't', 'rv', 'rf'): setattr(s, a, np.vstack(getattr(s, a)))
        s.i = np.concatenate(s.i); s.part = np.array(s.part); s.rpart = np.array(s.rpart)


def skirt_lines(her):
    """where the chains of her skirt run: on the cloth, folds evened out"""
    d = Rays(her.m['dress.v'], her.m['dress.f']); mid = lambda y: np.interp(y, [-.33, -.1, .03, .15], [0., .014, .024, .035]); C, R = SKIRT['chains'], SKIRT['rows']; P = np.zeros((C, len(R), 3))
    for j, y in enumerate(R):
        a = np.arange(120) * 2 * np.pi / 120; way = np.c_[np.sin(a), 0 * a, np.cos(a)]; o = np.tile([0, y, mid(y)], (120, 1)); r = np.linalg.norm(d.hit(o, way)[0] - o, axis=1); r = np.where(np.isfinite(r), r, np.nanmedian(r)); w = 7; r = np.array([np.median(np.roll(r, w - i)[:2 * w + 1]) for i in range(120)])
        for c in range(C): i = int(c * 120 / C); P[c, j] = o[i] + way[i] * r[i]
    return P, mid


def lock_lines(her):
    """where the chains of her hair run: in the middle of its thickness"""
    v = her.m['hair.v']; h = Rays(v, her.m['hair.f']); C, R = LOCK['chains'], LOCK['rows']; P = np.zeros((C, len(R), 3)); wide = lambda y: np.interp(y, [.098, .146, .209, .272, .335, .38], [.083, .094, .102, .104, .090, .074])
    for j, y in enumerate(R):
        for c in range(C):
            x = (c / (C - 1) * 2 - 1) * wide(y) * .84; o = np.array([[x + e, y, 0] for e in (-.004, 0, .004)]); a = h.hit(o + [0, 0, -.4], [0, 0, 1.])[0][:, 2]; b = h.hit(o + [0, 0, .010], [0, 0, -1.])[0][:, 2]; a = np.nanmedian(a) if np.isfinite(a).any() else -.09; b = np.nanmedian(b) if np.isfinite(b).any() else a + .03; P[c, j] = [x, y, (a + max(a, min(b, a + .06))) / 2]
    return P, wide


def skin(her, names, P):
    v, part, at = her.rv, her.rpart, her.at; x, y, z = v.T; ax = np.abs(x); I = names.index; E = np.eye(len(names)); W = np.zeros((len(v), len(names))); body = np.isin(part, BODY); F = her.rf[body[her.rf[:, 0]]]; ids = np.unique(F); new = np.full(len(v), -1); new[ids] = np.arange(len(ids))
    W[ids] = rig.heat(up(v[ids]), new[F], names, P); good = np.where(body & (W.sum(1) > .5))[0]; lost = body & (W.sum(1) < .5); print('heat missed', int(lost.sum())); ride(W, v, np.where(lost)[0], good) if lost.any() else None
    def give(who, a, b, k):          # part k of what `a` holds goes to b
        m = W[who][:, a].sum(1) * k; W[np.ix_(who, a)] *= (1 - k)[:, None] if np.ndim(k) else 1 - k; W[who, b] += m
    d, s, a, l = at['dress'], at['skin'], at['arms'], at['legs']; arms_ = [I(q + w) for q in ('Left', 'Right') for w in ('Arm',)]; legs_ = [I(q + w) for q in ('Left', 'Right') for w in ('UpLeg', 'Leg', 'Foot', 'ToeBase')]; hand_ = [i for i, n in enumerate(names) if 'Hand' in n or 'ForeArm' in n]
    # her dress: nothing of it follows a hand, and above the skirt's own bones it belongs to hips and spine
    W[np.ix_(d, hand_)] = 0; W[np.ix_(d, legs_)] = 0; sk_ = d[y[d] < .122]; W[np.ix_(sk_, [i for i, n in enumerate(names) if n not in ('Hips', 'Spine', 'Spine1')])] = 0; W[sk_, I('Hips')] += 1e-6
    trunk = d[(ax[d] < .080) & (y[d] < .215)]; W[np.ix_(trunk, arms_)] *= .12; W[np.ix_(trunk, [I('LeftShoulder'), I('RightShoulder')])] *= .3
    low = d[y[d] < .22]; k = y[low]; w = np.stack([smooth(.075, .035, k), smooth(.035, .075, k) * smooth(.145, .105, k), smooth(.105, .145, k) * smooth(.215, .170, k), smooth(.170, .215, k)], 1); w /= w.sum(1, keepdims=True); own = smooth(.20, .13, k)[:, None] * ((ax[low] < .088) | (k < .122))[:, None]; col = [I(q) for q in ('Hips', 'Spine', 'Spine1', 'Spine2')]; t = np.zeros((len(low), len(names))); t[:, col] = w; W[low] /= np.maximum(W[low].sum(1, keepdims=True), 1e-9); W[low] = W[low] * (1 - own) + t * own
    # sleeves hang on the upper arm, arms bend under them as one with them
    for m, sd in ((1, 'Left'), (-1, 'Right')):
        sl = d[(x[d] * m > .088) & (y[d] > .122)]; c = np.array([.0985, .257]); ou = smooth(.000, .050, (x[sl] * m - c[0]) * .56 - (y[sl] - c[1]) * .83 + .008); W[sl] /= np.maximum(W[sl].sum(1, keepdims=True), 1e-9); T = np.zeros((len(sl), len(names))); T[:, I(sd + 'Arm')] = 1; W[sl] = W[sl] * (1 - ou[:, None]) + T * ou[:, None]
        on = a[x[a] * m > 0]; wrong = [i for i, n in enumerate(names) if not n.startswith(sd) or n.endswith(('UpLeg', 'Leg', 'Foot', 'ToeBase', 'Shoulder'))]; W[np.ix_(on, wrong)] = 0; top = on[y[on] > .165]; W[top] = E[I(sd + 'Arm')]
        lg = np.r_[l, at['shoes']]; lg = lg[x[lg] * m > 0]; wrong = [i for i, n in enumerate(names) if n not in (sd + 'UpLeg', sd + 'Leg', sd + 'Foot', sd + 'ToeBase')]; W[np.ix_(lg, wrong)] = 0
        k = y[lg]; T = np.zeros((len(lg), len(names))); q = smooth(-.200, -.245, k); T[:, I(sd + 'UpLeg')] = 1 - q; f = smooth(-.415, -.452, k); T[:, I(sd + 'Leg')] = q * (1 - f); to = smooth(.030, .062, z[lg]) * (k < -.44); T[:, I(sd + 'Foot')] = q * f * (1 - to); T[:, I(sd + 'ToeBase')] = q * f * to; W[lg] = T
    lay = np.r_[d[(y[d] > .235) & (ax[d] < .10)], s[y[s] < .318]]; share(W, v, np.isin(np.arange(len(v)), lay), .020, 4)          # the edge of the neckline and the skin under it move as one
    # head and neck: the face never bends, the neck hands over below her jaw
    hd = smooth(.318, .352, y[s] + .55 * np.clip(z[s] - .030, 0, .05)); nk = smooth(.283, .318, y[s]); W[s] /= np.maximum(W[s].sum(1, keepdims=True), 1e-9); W[s] = W[s] * (1 - nk[:, None]) + E[I('Neck')] * nk[:, None]; W[s] = W[s] * (1 - hd[:, None]) + E[I('Head')] * hd[:, None]
    for k in ('eyes', 'mouth', 'brows', 'lash', 'hair'): W[at[k]] = E[I('Head')]
    b = at['bow']; W[b] = 0; W[b, I('Spine1')] = 1; g = np.r_[at['cord'], at['shells']]; W[g] = E[I('LeftForeArm')]
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9); own_fingers(v, W, names, P, a); return W


def own_fingers(v, W, names, P, arms):
    """a finger follows only its own three bones, the palm the hand; the webs between them hand over softly"""
    V = up(v)
    for s, sign in (('Left', 1), ('Right', -1)):
        h = s + 'Hand'; who = arms[v[arms, 0] * sign > 0]; who = who[v[who, 1] < .030]; dist, along = [], []
        for f in FINGERS:
            pts = [np.array(P[f'{h}{f}{i}']) for i in (1, 2, 3, 4)]; best = np.full(len(who), 9.); al = np.zeros(len(who)); acc = 0
            for i in range(3): p, q = pts[i], pts[i + 1]; L = np.linalg.norm(q - p); w = (q - p) / L; t = (V[who] - p) @ w; c = np.clip(t, 0 if i else -L * .7, L * (1.4 if i == 2 else 1)); dd = np.linalg.norm(V[who] - p - c[:, None] * w, axis=1); b = dd < best; best[b] = dd[b]; al[b] = acc + c[b]; acc += L
            dist.append(best); along.append(al)
        dist, along = np.stack(dist, 1), np.stack(along, 1); k = np.exp(-(dist / .0062) ** 2) + 1e-12; near = dist.argmin(1); tip = along[np.arange(len(who)), near] > np.where(near == 4, .020, .030); hard = np.zeros_like(k); hard[np.arange(len(who)), near] = 1; k = k / k.sum(1, keepdims=True); k = np.where(tip[:, None], hard, k); N = np.zeros((len(who), len(names)))
        for j, f in enumerate(FINGERS):
            pts = [np.array(P[f'{h}{f}{i}']) for i in (1, 2, 3, 4)]; L1, L2 = np.linalg.norm(pts[1] - pts[0]), np.linalg.norm(pts[2] - pts[1]); a = along[:, j]; e = .0065; s0 = smooth(-e * 1.5, e, a); s1 = smooth(L1 - e, L1 + e, a); s2 = smooth(L1 + L2 - e * .8, L1 + L2 + e * .8, a)
            N[:, names.index(h)] += k[:, j] * (1 - s0); N[:, names.index(f'{h}{f}1')] += k[:, j] * s0 * (1 - s1); N[:, names.index(f'{h}{f}2')] += k[:, j] * s1 * (1 - s2); N[:, names.index(f'{h}{f}3')] += k[:, j] * s2
        t = smooth(.030, .012, v[who, 1])[:, None]; W[who] = W[who] * (1 - t) + N * t; print(s, 'finger corners', [int((tip & (near == j)).sum()) for j in range(5)])


def extras(her, W, names, rest):
    """every bone of her own: where it sits, what hangs on it"""
    v, at = her.rv, her.at; x, y, z = v.T; I = names.index; R, parent, N = {}, {}, []; add = {}
    def bone(n, par, p, m=np.eye(3)): M = np.eye(4); M[:3, :3] = m; M[:3, 3] = up(p); R[n] = M; parent[n] = par; N.append(n); add[n] = np.zeros(len(v)); return add[n]
    def take(who, n, k, base='Head'): add[n][who] += k * W[who, I(base)]; W[who, I(base)] *= 1 - k
    def chain(name, pts, par):
        for r in range(len(pts) - 1): m = frame(pts[r], pts[r + 1]); bone(f'{name}_{r}', par if r == 0 else f'{name}_{r - 1}', pts[r], m)
    # ---------- face ----------
    ec = her.m['eye_c']; sk, ey, mo, br = at['skin'], at['eyes'], at['mouth'], at['brows']
    for q, s in ((1, 'L'), (0, 'R')):          # 0 = her right eye (x < 0)
        bone('x_eye' + s, 'Head', ec[q]); take(ey[her.m['eyes.side'] == q], 'x_eye' + s, 1.); bone('x_lid' + s, 'Head', ec[q]); lid = her.m['skin.lid'][:, q]; on = sk[lid > .004]; take(on, 'x_lid' + s, lid[lid > .004])
        bone('x_brow' + s, 'Head', [(-1, 1)[q] * .028, .416, .088]); take(br[her.m['brows.side'] == q], 'x_brow' + s, 1.); la = her.m['lash.side'] == q; take(at['lash'][la], 'x_lid' + s, her.m['lash.k'][la])
    my = Fa.MOUTH(x); flag = her.m['skin.low'] > .5; xs, ys, zs = x[sk], y[sk], z[sk]; wide = Fa.WIDE; c = smooth(.55 * wide, wide, np.abs(xs)); inn = np.abs(xs) < wide * 1.02
    lowk = np.where(ys < my[sk], 1 - .5 * c, .5 * c); lowk = np.where(inn & (np.abs(ys - my[sk]) < .004), np.where(flag, 1 - .5 * c, .5 * c), lowk); side = smooth(.016, -.014, ys - Fa.MOUTH(np.sign(xs) * wide)); lowk = np.where(inn, np.where(ys > my[sk], lowk * smooth(.010, .0, ys - my[sk]), lowk), side * smooth(.046, .018, np.abs(xs))); lowk *= smooth(.020, .050, zs) * smooth(.326, .337, ys + .4 * np.clip(zs - .05, 0, .03)); lowk *= 1 - .9 * smooth(.030, .052, np.abs(xs))
    bone('x_jaw', 'Head', [0, .378, .030]); take(sk, 'x_jaw', np.clip(lowk, 0, 1)); take(mo, 'x_jaw', her.m['mouth.follow'])
    for s, m in (('L', 1), ('R', -1)): p = np.array([m * wide * .97, Fa.MOUTH(m * wide), .086]); bone('x_lip' + s, 'Head', p); k = .85 * np.exp(-(((xs - p[0]) / .0100) ** 2 + ((ys - p[1]) / .0085) ** 2)) * (zs > .060); tot = add['x_jaw'][sk] + W[sk, I('Head')]; add['x_lip' + s][sk] = k * tot; add['x_jaw'][sk] *= 1 - k; W[sk, I('Head')] *= 1 - k
    # ---------- skirt ----------
    L, mid = skirt_lines(her); C, rows = SKIRT['chains'], SKIRT['rows']; d = at['dress']; yy = y[d]; ang = (np.arctan2(x[d], z[d] - mid(yy)) / (2 * np.pi)) % 1 * C; c0 = np.floor(ang).astype(int) % C; t = smooth(.10, .90, ang % 1)
    for c in range(C): chain(f'x_skirt{c}', L[c], 'Hips')
    s = np.interp(-yy, -np.array(rows), np.arange(len(rows))); s = np.where(yy > rows[0], -(yy - rows[0]) / (rows[0] - rows[1]), s); hang = smooth(-.42, .30, s); rw = np.zeros((len(d), 3))
    for r in range(3): rw[:, r] = (smooth(r - .32, r + .32, s) if r else 1) * (1 - smooth(r + 1 - .32, r + 1 + .32, s) if r < 2 else 1)
    rw /= rw.sum(1, keepdims=True); on = hang > 1e-3; keep = W[d].copy(); W[d] = keep * (1 - hang)[:, None]
    for r in range(3):
        for c in range(C): k = np.where(c0 == c, 1 - t, 0) + np.where((c0 + 1) % C == c, t, 0); add[f'x_skirt{c}_{r}'][d] += k * rw[:, r] * hang
    # ---------- hair ----------
    L, width = lock_lines(her); C, rows = LOCK['chains'], LOCK['rows']; h = at['hair']; yy = y[h]; q = np.clip(x[h] / (width(yy) * .84), -1, 1); ang = (q + 1) / 2 * (C - 1); c0 = np.minimum(np.floor(ang).astype(int), C - 2); t = smooth(.05, .95, ang - c0)
    for c in range(C): chain(f'x_lock{c}', L[c], 'Head')
    s = np.interp(-yy, -np.array(rows), np.arange(len(rows))); s = np.where(yy > rows[0], -(yy - rows[0]) / (rows[0] - rows[1]), s); hang = smooth(-.60, .35, s) * smooth(.030, .0, z[h] - .012); n = len(rows) - 1; rw = np.stack([(smooth(r - .36, r + .36, s) if r else 1 + 0 * s) * (1 - smooth(r + 1 - .36, r + 1 + .36, s) if r < n - 1 else 1) for r in range(n)], 1); rw /= rw.sum(1, keepdims=True); W[h] *= (1 - hang)[:, None]
    for r in range(n):
        for c in range(C): add[f'x_lock{c}_{r}'][h] += (np.where(c0 == c, 1 - t, 0) + np.where(c0 + 1 == c, t, 0)) * rw[:, r] * hang
    # ---------- the two ends of the bow ----------
    b = at['bow']
    for c, pts in enumerate(BOW):
        chain(f'x_bow{c}', np.array(pts), 'Spine1'); on = b[(y[b] < .150) & ((x[b] < -.0005) == (c == 0)) & (np.abs(x[b]) < .0225) & ((y[b] < .130) | (np.abs(x[b]) < .010))]; k = smooth(.158, .130, y[on]); m = smooth(pts[1][1] + .022, pts[1][1] - .022, y[on]); add[f'x_bow{c}_0'][on] += k * (1 - m); add[f'x_bow{c}_1'][on] += k * m; W[on] *= (1 - k)[:, None]
    bone('x_bracelet', 'LeftForeArm', her.m['wrist'], frame(her.m['wrist'], her.m['wrist'] + her.m['wrist_axis'])); g = np.r_[at['cord'], at['shells']]; W[g] = 0; add['x_bracelet'][g] = 1
    return np.hstack([W, np.stack([add[n] for n in N], 1)]), N, parent, R


def maps(her, out, size=1024):
    """what can take another color. .dye.png: red = dress, green = ribbon, blue = eyes. .hair.png: red = hair and brows, blue = the darker edges at neck and hem"""
    M = np.load(her.folder / 'masks.npz'); im = np.asarray(Image.open(her.folder / 'color.png').convert('RGB').resize((size, size), Image.LANCZOS), float) / 255; lin = np.where(im <= .04045, im / 12.92, ((im + .055) / 1.055) ** 2.4); lum = lin @ [.2126, .7152, .0722]; soft = lin @ [.299, .587, .114]; g = lambda k: np.asarray(Image.fromarray(M[k]).resize((size, size), Image.BOX), float) / 255
    dress, ribbon, iris, hair, edge = (g(k) for k in ('dress', 'ribbon', 'iris', 'hair', 'edge')); b8 = lambda *a: Image.fromarray(np.uint8(np.stack(a, -1) * 255 + .5)); base = str(out)[:-4]; b8(dress, ribbon, iris).save(base + '.dye.png', optimize=True); b8(hair, 0 * hair, edge).save(base + '.hair.png', optimize=True)
    of = lambda k: dict(lum=round(float(lum[k > .5].mean()), 5), share=round(float((k > .5).mean()), 3), color='#%02x%02x%02x' % tuple(int(round(q * 255)) for q in im[k > .5].mean(0))); z = dict(main=of(dress), trim=of(ribbon), metal=of(iris), lining=of(edge))
    Path(base + '.dye.json').write_text(json.dumps(dict(model=Path(out).name, size=size, zones=z, note='made by tools/blender-heroes/rig/minnow.py; main = dress, trim = ribbon, metal = eyes; lining = the edges at neck and hem, the blue of .hair.png'), indent=1) + '\n'); Path(base + '.hair.json').write_text(json.dumps(dict(lum=round(float(soft[hair > .5].mean()), 5))) + '\n'); print('maps', {k: (q['share'], q['color'], q['lum']) for k, q in z.items()})


def make(folder, out, clips=None):
    her = Her(folder); names, parent, rest, P = rig.fit('minnow'); W = skin(her, names, P); W, n2, p2, r2 = extras(her, W, names, rest); W /= np.maximum(W.sum(1, keepdims=True), 1e-9); J, w = rig.four(W); i = her.i; brace = np.isin(her.part, ['cord', 'shells'])
    def piece(tri): u, t = np.unique(tri, return_inverse=True); return dict(v=up(her.v[u]), n=her.n[u], uv=her.uv[u], t=t.reshape(-1, 3), J=J[i[u]], W=w[i[u]])
    mesh = piece(her.t[~brace]); mesh['more'] = dict(bracelet=piece(her.t[brace])); print('triangles', len(her.t), 'height', round(float(np.ptp(mesh['v'][:, 1])), 3), 'bones', len(names) + len(n2)); rest2, par2 = {**rest, **r2}, {**parent, **p2}
    still = dict(rest=dict(rot={n: np.linalg.inv(rest[parent[n]][:3, :3] if parent[n] else np.eye(3))[None] @ rest[n][:3, :3] for n in names}, hips=rest['Hips'][:3, 3][None], n=1)); write(out, mesh, names + n2, par2, rest2, clips or still, Image.open(her.folder / 'color.png').convert('RGB'), 'minnow', size=2048, quality=90); return her, names, parent, rest, P


if __name__ == '__main__':
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else OUT; bare = Path(sys.argv[1]) / 'bare.glb'; her, names, parent, rest, P = make(sys.argv[1], bare); import minnow_moves; clips = minnow_moves.make(bare, names, parent, rest, P); make(sys.argv[1], out, clips); maps(her, out)
