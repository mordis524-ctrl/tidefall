"""Lays all her pieces on one picture (xatlas) and paints it: her face from paint.py, everything else off the owner's model, without the spots that don't belong there.
Also writes which dot belongs to what, so hair, eyes, dress, ribbon and edges can each take another color."""
import numpy as np, cv2, xatlas
from PIL import Image
from scipy import ndimage as nd
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mesh import *
import face as Fa

SHELL = dict(hair=(4, 5, 7), dress=(1,), arms=(0, 22), legs=(3, 17), shoes=(2, 21), bow=(11, 13, 14, 15, 16), skin=(6,))
MASKS = ['hair', 'iris', 'dress', 'ribbon', 'edge', 'skin']


def unfold(P, fine, face_fine, size):
    """-> for every part its corners doubled along the seams: i = which corner, t = triangles, uv"""
    jobs = []          # (part, triangles, flat or not, dots a unit)
    for k, p in P.items():
        v, f = p['v'], p['f']
        if k == 'skin':
            n = unit(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])); c = v[f]; ahead = (c[..., 2] > .034).all(1) & (n[:, 2] > .30) & (c[..., 1] > .3365).all(1) & (c[..., 1] < .4585).all(1) & (np.abs(c[..., 0]) < .0612).all(1)
            for _ in range(2):          # no single triangles at its edge
                cnt = np.zeros(len(v)); np.add.at(cnt, f[ahead].ravel(), 1); ahead = ahead & (cnt[f].min(1) > 1)
            l = shells(v, f[ahead]); ids = np.where(ahead)[0][l == np.bincount(l).argmax()]; front = np.zeros(len(f), bool); front[ids] = True; r = Rays(v, f); back = ~front
            # inner rims of lids and lips face elsewhere but lie in the same picture: the nearest place of it
            jobs += [(k, np.where(front)[0], 'face', face_fine), (k, np.where(back)[0], None, fine[k])]
        elif k in ('eyes', 'brows'): one = p['side'][f[:, 0]] == 0; jobs += [(k, np.where(one)[0], 'flat', fine[k]), (k, np.where(~one)[0], 'flat', fine[k])]
        elif 'free' in p: dim = p['free'] < .10; jobs += [(k, np.where(~dim)[0], None, fine[k]), (k, np.where(dim)[0], None, fine[k] * .42)]          # what hardly anybody sees: coarse
        else: jobs.append((k, np.arange(len(f)), None, fine[k]))
    lo, hi, best = .4, 2.5, None
    for _ in range(9):
        g = (lo + hi) / 2; A = xatlas.Atlas()
        for k, tri, how, q in jobs:
            v, f = P[k]['v'], P[k]['f'][tri]; u, i = np.unique(f, return_inverse=True); x = v[u] * (q * g); x = x * [1, 1, 0] if how else x; A.add_mesh(x.astype(np.float32), i.reshape(-1, 3).astype(np.uint32), (np.tile([0, 0, 1.], (len(x), 1)) if how else P[k]['n'][u]).astype(np.float32))
        co, po = xatlas.ChartOptions(), xatlas.PackOptions(); co.max_cost = 5.; co.max_iterations = 3; po.padding = 5; po.texels_per_unit = 1.; po.resolution = size; po.bilinear = True; po.rotate_charts = True; A.generate(co, po)
        if A.atlas_count == 1 and A.width <= size and A.height <= size: best, lo = (g, A), g
        else: hi = g
    g, A = best; print('picture', A.width, A.height, 'charts', A.chart_count, 'full', round(float(A.utilization), 2), 'dots x', round(g, 2)); out = {}
    for j, (k, tri, how, q) in enumerate(jobs):
        vm, t, uv = A[j]; u = np.unique(P[k]['f'][tri]); uv = uv * [A.width / size, A.height / size]; o = out.setdefault(k, dict(i=np.zeros(0, int), t=np.zeros((0, 3), int), uv=np.zeros((0, 2)), how=np.zeros(0, int))); b = len(o['i']); o['i'] = np.r_[o['i'], u[vm]]; o['t'] = np.vstack([o['t'], t.astype(int) + b]); o['uv'] = np.vstack([o['uv'], uv]); o['how'] = np.r_[o['how'], np.full(len(t), how == 'face', int)]
    return out


def raster(uv, t, size):
    """every dot of these triangles: row, column, triangle, where in it"""
    R, C, T, B = [], [], [], []; p = uv[t] * size - .5
    for q, (a, b, c) in enumerate(p):
        x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1; x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1; xx, yy = np.meshgrid(np.arange(max(x0, 0), min(x1, size - 1) + 1), np.arange(max(y0, 0), min(y1, size - 1) + 1)); d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-12: continue
        u = ((b[1] - c[1]) * (xx - c[0]) + (c[0] - b[0]) * (yy - c[1])) / d; v = ((c[1] - a[1]) * (xx - c[0]) + (a[0] - c[0]) * (yy - c[1])) / d; w = 1 - u - v; soft = .75 / max(1., abs(d) ** .5); on = (u > -soft) & (v > -soft) & (w > -soft)
        if on.any(): R.append(yy[on]); C.append(xx[on]); T.append(np.full(on.sum(), q)); B.append(np.stack([u[on], v[on], w[on]], 1))
    R, C, T, B = np.concatenate(R), np.concatenate(C), np.concatenate(T), np.concatenate(B); o = np.argsort(np.minimum(B.min(1), 0), kind='stable'); key = R[o].astype(np.int64) * size + C[o]; last = np.unique(key[::-1], return_index=True)[1]; o = o[len(o) - 1 - last]          # a dot belongs to the triangle it really lies in, not to a neighbor's soft edge
    return R[o], C[o], T[o], np.clip(B[o], 0, 1) / np.clip(B[o], 0, 1).sum(1, keepdims=True)


def main(raw, P, out, size, fine, face_fine, centers):
    U = unfold(P, fine, face_fine, size); pic = np.zeros((size, size, 3)); own = np.zeros((size, size), np.int16); M = {k: np.zeros((size, size)) for k in MASKS}; bad = np.zeros((size, size), bool); Fp = np.load(out / 'face.npz'); Ep = np.load(out / 'eye.npz'); soft = {1: raw.tex}; keep_tex = raw.tex
    def grab(im, q): x, y = np.clip(q[:, 0] - .5, 0, im.shape[1] - 1.01), np.clip(q[:, 1] - .5, 0, im.shape[0] - 1.01); i, j = x.astype(int), y.astype(int); a, b = (x - i), (y - j); s = (lambda z: z[..., None]) if im.ndim == 3 else (lambda z: z); return (im[j, i] * s(1 - a) + im[j, i + 1] * s(a)) * s(1 - b) + (im[j + 1, i] * s(1 - a) + im[j + 1, i + 1] * s(a)) * s(b)
    for num, k in enumerate(P):
        p, u = P[k], U[k]; r, c, t, b = raster(u['uv'], u['t'], size); pos = (p['v'][u['i'][u['t'][t]]] * b[..., None]).sum(1); own[r, c] = num + 1; col = np.zeros((len(r), 3))
        if k == 'eyes':
            n = len(Ep['e']); s0 = u['how'][t] * 0 + (p['side'][u['i'][u['t'][t][:, 0]]]); q = (pos[:, :2] - np.array([Fa.IRIS, Fa.IRIS * [-1, 1]])[s0]) / Fa.BALL; q = np.stack([(q[:, 0] + 1) / 2 * n, (1 - q[:, 1]) / 2 * n], 1); col = grab(Ep['e'], q); M['iris'][r, c] = grab(Ep['i'], q)
        elif k == 'brows': q = (pos[:, :2] - [Fa.FACE[0], Fa.FACE[3]]) * [Fa.K, -Fa.K]; col = brow(pos, p, u, t, b); M['hair'][r, c] = 1
        elif k == 'lash': col = np.tile([20, 14, 16.], (len(r), 1))
        elif k == 'mouth': kind = p['kind'][u['i'][u['t'][t][:, 0]]]; col = np.array([[74, 26, 30], [246, 240, 232.]])[kind]
        elif k == 'cord': col = np.tile([92, 54, 40.], (len(r), 1)) * (1 + .10 * np.sin(pos @ [900., 700, 500]))[:, None]
        elif k == 'shells': q = u['i'][u['t'][t]]; n = (p['n'][q] * b[..., None]).sum(1); w = p['which'][q[:, 0]]; first = np.array([np.where(p['which'] == z)[0][0] for z in range(7)]); far = np.linalg.norm(pos - p['v'][first[w]], axis=1); far = far / np.array([far[w == z].max() for z in range(7)])[w]; tone = np.array([[255, 250, 238], [236, 128, 120], [255, 236, 206], [255, 250, 238], [236, 150, 110], [255, 244, 226], [224, 112, 122.]])[w]; groove = (p['rib'][q] * b).sum(1); col = tone * (1 - .20 * groove * smooth(.12, .5, far))[:, None] * (1 - .22 * (1 - smooth(0, .30, far)))[:, None] * (1 - .10 * smooth(.90, 1, far))[:, None]
        else:
            f = raw.f[np.isin(raw.shell, SHELL[k])]; tree = BVHTree.FromPolygons(raw.v.tolist(), f.tolist()); hit = np.zeros((len(r), 3)); tri = np.zeros(len(r), int)
            for i, x in enumerate(pos.tolist()): h = tree.find_nearest(Vector(x)); hit[i] = h[0]; tri[i] = h[2]
            uvw = trimesh.triangles.points_to_barycentric(raw.v[f[tri]], hit); q = (raw.uv[f[tri]] * np.nan_to_num(np.clip(uvw, 0, 1))[..., None]).sum(1)
            if fine[k] < 1800: raw.tex = cv2.GaussianBlur(keep_tex, (0, 0), .9 if k != 'dress' else 1.1)
            col = raw.at(q); raw.tex = keep_tex; R_, G_, B_ = col.T; lum = col @ [.299, .587, .114]
            if k == 'hair': wrong = (G_ > R_ - 8) | (R_ - G_ > 50) | (G_ - B_ < 20) | (lum < 62); M['hair'][r, c] = 1
            elif k == 'dress': wrong = (R_ > G_ - 20) | (lum < 24); M['dress'][r, c] = 1
            elif k == 'bow': wrong = R_ > G_ - 10; M['ribbon'][r, c] = 1
            elif k in ('arms', 'legs'): wrong = (G_ > R_ - 25) | (lum < (172 if k == 'arms' else 175)); M['skin'][r, c] = 1
            elif k == 'skin':
                is_face = u['how'][t] == 1; q = (pos[:, :2] - [Fa.FACE[0], Fa.FACE[3]]) * [Fa.K, -Fa.K]; kf = (is_face * smooth(.337, .349, pos[:, 1]))[:, None]; col = col * (1 - kf) + grab(Fp['skin'], q) * kf; hairy = (col[:, 0] < 208) & (col[:, 0] - col[:, 2] > 48) & (col[:, 1] - col[:, 2] > 26); x, y, z = pos.T; low_ = (y < .345) | (z > -.002) & (y < .418 + .12 * np.clip(z - .03, 0, .05)); scalp = ~low_ | (y > .425); side_ = ~is_face & (y > .339) & (y < .432) & (np.abs(x) < .0605) & (np.abs(x) < .050 + .35 * np.clip(z - .030, 0, .05)); k_ = (smooth(.018, .034, z) * smooth(.337, .349, y) * side_)[:, None]; col = col * (1 - k_) + grab(Fp['skin'], q) * k_; hairy &= k_[:, 0] < .5; 
                # inside the folds of lids and lips: the color of their edge
                away = np.minimum(*[Fa.outside(pos[:, :2], Fa.eyeline(80, w)) for w in (-1, 1)]); eye_in = ~is_face & (z > .045) & (away < .0002); col[eye_in] = [84, 42, 42]; deep = grab(np.nan_to_num(Fp['deep'], nan=-1), q); lip_in = ~is_face & (z > .065) & (np.abs(y - Fa.MOUTH(x)) < .005) & (np.abs(x) < Fa.WIDE + .002) & (z < deep - .0012); col[lip_in] = [140, 62, 60]
                wrong = ~is_face & low_ & ~eye_in & ~lip_in & (k_[:, 0] < .5) & (hairy | (G_ > R_ - 22) | (lum < 120)); M['hair'][r, c] = (hairy | ~(col[:, 0] > 200)) & (scalp | is_face & (y > .425)) & ~eye_in; M['skin'][r, c] = 1 - M['hair'][r, c]
            else: wrong = np.zeros(len(r), bool)
            bad[r, c] = wrong; print(k, 'mended', round(float(wrong.mean()) * 100, 1), '%')
            if k == 'dress': Dp = (r, c, pos, lum)
        pic[r, c] = col
    # ribbon around her waist, the edges at neck and hem: by where they are and how dark they are
    r, c, pos, lum = Dp; x, y, z = pos.T; np.savez(out / 'dress_px.npz', r=r, c=c, pos=pos, lum=lum, col=pic[r, c]); rib, edge = bands(pos, lum, P['dress']); M['ribbon'][r, c] = rib; M['edge'][r, c] = edge * (1 - rib); M['dress'][r, c] = (1 - rib) * (1 - edge)
    # mend: each part only out of itself
    for num, k in enumerate(P):
        on = own == num + 1; hole = on & (nd.binary_dilation(bad & on, iterations=2))
        if not hole.any(): continue
        src = (on & ~hole).astype(np.float32); acc, left, fill = None, np.ones((size, size), np.float32), np.zeros((size, size, 3), np.float32)
        for s in (1.5, 3, 6, 12, 30): a = cv2.GaussianBlur((pic * src[..., None]).astype(np.float32), (0, 0), s); w = cv2.GaussianBlur(src, (0, 0), s); g = left * np.clip(w / .15, 0, 1); fill += a / np.maximum(w, 1e-5)[..., None] * g[..., None]; left = left - g
        mean = pic[on & ~hole].mean(0); fill += left[..., None] * mean; pic[hole] = fill[hole]
    i = nd.distance_transform_edt(own == 0, return_distances=False, return_indices=True); pic = pic[i[0], i[1]]; M = {k: m[i[0], i[1]] for k, m in M.items()}
    pic = grade(pic, M); Image.fromarray(np.clip(pic, 0, 255).astype('u1')).save(out / 'color.png'); np.savez_compressed(out / 'masks.npz', **{k: np.uint8(np.clip(m, 0, 1) * 255) for k, m in M.items()}); np.savez(out / 'uv.npz', **{f'{k}.{a}': b for k, o in U.items() for a, b in o.items()}); return U


def grade(pic, M):
    """the evening light of our lands makes everything paler and bluer: beside Nolan and Nell her skin has to be warmer, her dress and hair richer"""
    c = np.clip(pic, 0, 255) / 255; grey = c @ [.299, .587, .114]
    for k, mul, sat, dark in (('skin', (1.0, .955, .855), 1.06, 1.10), ('hair', (1.0, .97, .86), 1.10, 1.14), ('dress', (.84, 1.0, .98), 1.10, 1.06), ('ribbon', (.84, 1.02, .94), 1.12, 1.0), ('edge', (.84, 1.02, .94), 1.12, 1.0), ('iris', (.84, 1.05, .98), 1.5, .92)):
        g = np.clip(grey[..., None] + (c - grey[..., None]) * sat, 0, 1) ** dark * np.array(mul); w = M[k][..., None]; c = c * (1 - w) + np.clip(g, 0, 1) * w
    return c * 255


def brow(pos, p, u, t, b):
    """her brows: the brown of the picture, darker below, fine hairs along them"""
    q = u['i'][u['t'][t]]; half = len(p['v']) // 2; row = ((np.arange(len(p['v'])) % half) // 13) / 5.; col = ((np.arange(len(p['v'])) % half) % 13) / 12.; r, c = (row[q] * b).sum(1), (col[q] * b).sum(1); base = np.array([134, 104, 68.]) * (1 - r[:, None]) + np.array([92, 66, 42.]) * r[:, None]; hairs = .5 + .5 * np.sin(r * 30 - c * 22 + 1.5 * np.sin(c * 17) + 1.1 * np.sin(c * 41 + r * 5)); return base * (.93 + .11 * hairs)[:, None]


def bands(pos, lum, d):
    """the ribbon around her (it runs a little higher in front), and the darker edges at her neck and hem"""
    x, y, z = pos.T; lo = np.interp(z, [-.03, .10], [.1425, .1512]); hi = np.interp(z, [-.03, .10], [.1572, .1682]); rib = ((y > lo + .0015) & (y < hi - .0015) | (y > lo - .0005) & (y < hi + .0005) & (lum < 108)).astype(float)
    b = ((np.arctan2(x, z) + np.pi) / (2 * np.pi) * 180).astype(int) % 180; low = y < -.28; h = np.array([y[low & (b == i)].min() if (low & (b == i)).any() else -.34 for i in range(180)]); up = y - h[b]; hem = (up < .011) | (up < .0175) & (lum < 122)
    v, f = d['v'], d['f']; r = max(rings(f), key=len); e = v[r]; e = np.vstack([e + (np.roll(e, -1, 0) - e) * t for t in (0, .25, .5, .75)]); near = cKDTree(e).query(pos)[0]; neck = (near < .0095) | (near < np.interp(z, [0, .03], [.017, .0135])) & (lum < 122); return rib, (hem | neck).astype(float)
