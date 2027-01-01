"""ORISON, step 2: his picture. The small pink scars on both shoulders and on the neck become fur again, and ONE big old bite goes around the root of the built wing: half a circle of healed tooth marks without wool, no blood.
Every dot of the picture knows where it sits on his body, so the bite is painted in space and no seam of the picture shows."""
import sys
import numpy as np, cv2
from scipy.spatial import cKDTree
import shape

# middle of the half circle on his right side (z, y), its radius, half the bare band, how many teeth; colors: skin, its pale rim, the pits
BITE = dict(at=(-.004, -.036), r=.083, band=.0135, teeth=11, skin=(192, 142, 120), rim=(214, 172, 150), pit=(112, 68, 54), long=.0120, wide=.0050)


def where(m, S):
    """Position and normal for every dot of the picture (S x S), and whether it is used."""
    P = np.zeros((S, S, 3), np.float32); N = np.zeros((S, S, 3), np.float32); F = np.full((S, S), -1, np.int32); uv = m['uv'] * S - .5; tri = m['v'][m['T']]; nor = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); nor /= np.linalg.norm(nor, axis=1, keepdims=True) + 1e-12
    for i, (a, b, c) in enumerate(uv):
        x0, y0 = np.floor(np.minimum(np.minimum(a, b), c) - 1).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c) + 1).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, S - 1), min(y1, S - 1)
        d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-9 or x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / d; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / d; w = 1 - u - v
        ok = (u > -.02) & (v > -.02) & (w > -.02); near = F[y0:y1 + 1, x0:x1 + 1]; ok &= (near < 0) | ((u >= 0) & (v >= 0) & (w >= 0))
        if not ok.any(): continue
        q = u[..., None] * tri[i, 0] + v[..., None] * tri[i, 1] + w[..., None] * tri[i, 2]; P[y0:y1 + 1, x0:x1 + 1][ok] = q[ok]; N[y0:y1 + 1, x0:x1 + 1][ok] = nor[i]; near[ok] = i
    return P, N, F


def paint(m, S=4096, check=None):
    im = cv2.resize(m['tex'], (S, S), interpolation=cv2.INTER_AREA) if m['tex'].shape[0] != S else m['tex'].copy(); P, N, F = where(m, S); used = F >= 0; m['used'] = used
    lab = cv2.cvtColor(im.astype(np.float32) / 255, cv2.COLOR_RGB2LAB); L, A, B = lab[..., 0], lab[..., 1], lab[..., 2]; x, y, z = P[..., 0], P[..., 1], P[..., 2]
    wing = (m['real'] | m['built'])[m['T'][np.maximum(F, 0), 0]]; body = used & ~wing & (np.abs(x - shape.MID) < .1)
    # ---- the old pink: paler than fur and hardly any yellow in it. Only between neck and ribs: nose, ears and paws keep theirs ----
    zone = body & (z > -.035) & ((z < .128) | ((z < .172) & (y > -.050) & (np.abs(x - shape.MID) < .075))) & (y > -.125) & ~((z > .10) & (np.abs(x - shape.MID) > .055) & (y < -.03))
    pink = zone & (A > 5) & (B < A * .95 + 3) & (L > 42) & (A < 32); pink &= cv2.blur(pink.astype(np.float32), (9, 9)) > .35
    pink |= body & (z > .108) & (z < .142) & (y > -.05) & (y < -.005) & (np.abs(x - shape.MID) < .06) & (L > 47) & (A > 3)          # what is left of the stripe over his neck
    hole = cv2.dilate(pink.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (65, 65))) > 0; fur = body & (B > 14.5) & (A > 11) & (L > 27) & (L < 52)
    pale = body & zone & (L > 47); hole = (hole & zone & (fur | pale | pink)) | pink
    give = fur & ~cv2.dilate(hole.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool) & (z > -.09) & (z < .11) & (y > -.15); gi = np.flatnonzero(give)[::7]; GP = P.reshape(-1, 3)[gi]; GN = N.reshape(-1, 3)[gi]; GC = im.reshape(-1, 3)[gi].astype(np.float32); tree = cKDTree(np.c_[GP, GN * .05])
    hi = np.flatnonzero(hole); q = np.c_[P.reshape(-1, 3)[hi], N.reshape(-1, 3)[hi] * .05]; _, k = tree.query(q, k=160); low = GC[k].mean(1)          # the color around it ...
    _, one = tree.query(q + np.array([0, -.011, -.016, 0, 0, 0])); hair = GC[one] - GC[tree.query(np.c_[GP[one], GN[one] * .05], k=40)[1]].mean(1)          # ... with the strands of the fur beside it
    new = np.clip(low + hair, 0, 255); flat = im.reshape(-1, 3).copy(); flat[hi] = new; soft = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 3)[..., None]; filled = flat.reshape(im.shape); out = filled.astype(np.float32)
    print('pink dots', int(pink.sum()), 'mended', len(hi))
    # ---- the bite ----
    b = BITE; side = body & (x < shape.MID - .012) & (N[..., 0] < .25); dz, dy = z - b['at'][0], y - b['at'][1]; r = np.hypot(dz, dy); a = np.arctan2(-dy, dz)          # 0 = toward his head, 90 degrees = down, 180 = toward his tail
    a = np.where(a < -np.pi / 2, a + 2 * np.pi, a); from_, to = np.radians(-22), np.radians(202); u = (a - from_) / (to - from_); wob = .0022 * np.sin(a * 9 + 1) + .0016 * np.sin(a * 23) + .0012 * np.sin(a * 41 + 2)
    Lab = cv2.cvtColor(filled.astype(np.float32) / 255, cv2.COLOR_RGB2LAB); Lab = cv2.GaussianBlur(Lab, (0, 0), 4); skin = side & (Lab[..., 1] > 11.4) & (Lab[..., 2] > 15.2)          # fur only, never leather, wood or chest
    skin = cv2.morphologyEx(skin.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); skin = cv2.morphologyEx(skin, cv2.MORPH_OPEN, np.ones((15, 15), np.uint8)); skin = cv2.GaussianBlur(cv2.erode(skin, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 2)
    n = b['teeth']; i = np.clip(np.floor(u * n), 0, n - 1); rnd = lambda k: (np.sin((i + 1) * k) * 43758.5) % 1; on = (u > 0) & (u < 1)
    lean = (rnd(3.1) - .5) * .5; cen = (i + .5 + .22 * (rnd(12.9) - .5)) / n; out_ = r - b['r'] - .005 * (rnd(5.7) - .5); along = (u - cen) * (to - from_) * r - lean * out_; big = (.82 + .42 * rnd(7.7)) * np.where((i < 1) | (i > n - 2), .7, 1)
    L_, w = b['long'] * big, b['wide'] * big * np.clip(1 - .45 * out_ / b['long'], .35, 1.5); e = np.sqrt((along / w) ** 2 + (out_ / L_) ** 2)
    grain = cv2.cvtColor(filled, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255; grain = grain - cv2.GaussianBlur(grain, (0, 0), 14)          # the strands of the wool: they reach into the bare skin, so nothing has a clean line
    far = np.hypot(along / (w + .0062), out_ / (L_ + .0058)) + 4.5 * grain + 45 * wob; thin = np.clip(1 - np.abs(out_ + wob) / (b['band'] * .95) + .22 + 3.5 * grain, 0, 1) * .97          # one band of bare skin with a ragged rim, a dent for every tooth
    bare = np.maximum(np.clip((1.06 - far) / .22, 0, 1), thin) * on * skin; pit = np.clip((1 - e) / .30, 0, 1); edge = np.exp(-((e - 1.15) / .17) ** 2); lit = np.clip(-out_ / L_, -1, 1)
    C = np.array(b['skin'], np.float32) * np.clip(1 + 1.1 * grain, .8, 1.2)[..., None]; C = C + (np.array(b['rim'], np.float32) - C) * (.22 * edge * (1 - pit))[..., None]; C = C + (np.array(b['pit'], np.float32) * (1 + .30 * lit)[..., None] - C) * (.90 * pit)[..., None]
    dark = np.exp(-((far - 1.22) / .12) ** 2) * on * skin; out *= (1 - .26 * dark)[..., None]; k = (bare * .96)[..., None]; out = out * (1 - k) + C * k
    out = np.clip(out, 0, 255).astype(np.uint8)
    # around every island of the picture its colors go on a little, or a thin line of nothing shows at the seams
    off = ~used; _, lbl = cv2.distanceTransformWithLabels(off.astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); idx = np.zeros(lbl.max() + 1, np.int64); idx[lbl[used]] = np.flatnonzero(used); out = out.reshape(-1, 3)[idx[lbl]]
    return out


if __name__ == '__main__':
    sys.path.insert(0, '/home/claude/work/scripts'); import shot
    m = shape.flatten(shape.load(sys.argv[1])); m['tex'] = paint(m); cv2.imwrite('/home/claude/work/painted.png', m['tex'][..., ::-1]); shape.write_obj_glb(m, None)
    shot.sheet([[90, 0, .05, -.05, -.03, .3], [270, -5, -.1, -.05, -.03, .3], [90, 50, 0, -.07, 0, .3], [270, -35, -.1, -.0, -.06, .35], [0, 10, -.03, -.1, -.05, .3], [290, -30, 0, 0, 0, 1.1]], sys.argv[2], 640)
