"""Her face, painted again where it has to be: the picture is her own face seen straight from the front (face.py: K dots a unit), cleaned, with the lines of her eyes drawn along the new lids."""
import numpy as np, cv2
from face import *

W, Hh = int(round((FACE[1] - FACE[0]) * K)), int(round((FACE[3] - FACE[2]) * K)); SS = 4
px = lambda p: (np.asarray(p, float) - [FACE[0], FACE[3]]) * [K, -K]


def front(raw, shells_):
    """her head straight from the front: picture, how deep, and where there is anything"""
    X, Y = np.meshgrid((np.arange(W) + .5) / K + FACE[0], FACE[3] - (np.arange(Hh) + .5) / K); f = raw.f[np.isin(raw.shell, shells_)]; r = Rays(raw.v, f); P, T, B = r.hit(np.c_[X.ravel(), Y.ravel(), np.full(X.size, .5)], [0, 0, -1.]); C = np.zeros((X.size, 3)); on = T >= 0; C[on] = raw.at((raw.uv[f[T[on]]] * B[on][..., None]).sum(1)); return C.reshape(Hh, W, 3), P[:, 2].reshape(Hh, W), on.reshape(Hh, W)


def shape(points, soft=0):
    """a filled outline with soft edges, 0 .. 1"""
    m = np.zeros((Hh * SS, W * SS), np.uint8); cv2.fillPoly(m, [np.round(np.asarray(points) * SS * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); m = cv2.resize(m, (W, Hh), interpolation=cv2.INTER_AREA) / 255.; return cv2.GaussianBlur(m, (0, 0), soft) if soft else m
def line(points, wide, soft=0):
    """a line of changing width along points"""
    p = np.asarray(points, float); wide = np.broadcast_to(wide, len(p)); t = unit(np.gradient(p, axis=0)); n = np.stack([-t[:, 1], t[:, 0]], 1) * wide[:, None] / 2; return shape(np.vstack([p + n, (p - n)[::-1]]), soft)
def lay(im, k, color): return im * (1 - k[..., None]) + np.array(color, float) * k[..., None]
def heal(im, hole, good=None):
    """fill from the skin around it: first what is close by, then what is farther away. good = the dots it may take from"""
    good = np.ones(hole.shape, bool) if good is None else good; src = (good & ~cv2.dilate(hole.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)).astype(np.float32); s = 4; sm = lambda a: cv2.resize(a.astype(np.float32), (W // s, Hh // s), interpolation=cv2.INTER_AREA); c, k = sm(im * src[..., None]), sm(src); out = np.zeros_like(c); left = np.ones_like(k)
    for r in (2.5, 5, 10, 22, 50): a, b = cv2.GaussianBlur(c, (0, 0), r), cv2.GaussianBlur(k, (0, 0), r); t = left * np.clip(b / .22, 0, 1) ** 1.5 if r < 50 else left; out += (a / np.maximum(b, 1e-6)[..., None]) * t[..., None]; left = left - t
    fill = cv2.resize(cv2.GaussianBlur(out, (0, 0), 1.5), (W, Hh), interpolation=cv2.INTER_CUBIC); m = cv2.GaussianBlur(cv2.dilate(hole.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(np.float32), (0, 0), 3.); m = np.maximum(m, hole); return im * (1 - m[..., None]) + fill * m[..., None]


def near_skin(im, r=41):
    """how far each dot is from the skin around it"""
    m = cv2.medianBlur(cv2.medianBlur(np.clip(im, 0, 255).astype(np.uint8), 5), 255 if r > 254 else r | 1).astype(float); return np.abs(im - m).max(-1), m


BROW = np.array([(229, 556), (246, 536), (290, 511), (360, 494), (430, 496), (500, 511), (560, 531), (600, 552), (624, 580), (631, 607), (618, 616), (585, 611), (540, 595), (480, 577), (420, 563), (350, 551), (290, 548), (246, 553)], float)


def face(raw):
    im, z, on = front(raw, [6]); im0 = im.copy(); full, _, _ = front(raw, [6, 8, 18]); mir = lambda p: np.stack([W - np.asarray(p, float)[:, 0], np.asarray(p, float)[:, 1]], 1); Y, X = np.mgrid[:Hh, :W]
    # ---------- out: brows (they are pieces of their own now), everything inside and right around the eyes, hair painted on her cheeks ----------
    hole = np.zeros((Hh, W), bool); e = px(eyeline(200, -1)); c = e.mean(0)
    for m in (lambda p: p, mir):
        b = m(BROW); hole |= cv2.dilate((shape(b) > .2).astype(np.uint8), np.ones((19, 19), np.uint8)) > 0; grow = cv2.dilate((shape(m(e)) > .2).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (57, 57))) > 0; hole |= grow
        hole |= shape(m([(185, 640), (230, 604), (340, 596), (470, 596), (560, 640), (610, 720), (600, 790), (560, 850), (430, 868), (320, 850), (230, 770), (185, 720)])) > .5; hole |= shape(m([(205, 590), (200, 500), (330, 440), (470, 470), (470, 520), (250, 600)])) > .5
    skin = on & (im[..., 0] > 205) & (im[..., 0] - im[..., 2] < 100) & (im[..., 1] > 140) & (im[..., 0] - im[..., 1] > 22); skin &= cv2.erode(skin.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
    temple = (((X > 196) & (X < 380)) | ((X > W - 380) & (X < W - 196))) & (Y > 440) & (Y < 660); hole |= temple & ~skin; im = heal(im, hole, skin)
    # the strips in front of her ears: whatever isn't skin there. And nothing beside her face is black
    zone = ((X < 285) | (X > W - 285)) & (Y > 560) & (Y < 1230); far, _ = near_skin(im, 61); im = heal(im, zone & cv2.dilate((~skin | (far > 16)).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool) | (~on & (Y > 560)), skin & ~hole)
    # the white spot on her nose becomes a soft shine
    spot = shape([(690, 1030), (720, 1016), (770, 1016), (798, 1034), (794, 1074), (762, 1092), (716, 1090), (690, 1070)], 8)[..., None]; im = im * (1 - spot) + (heal(im, spot[..., 0] > .08, skin) * .66 + np.array([255, 214, 192]) * .34) * spot
    # ---------- her eyes ----------
    dark, soft_brown = (22, 16, 17), (104, 50, 46); iu = np.argmax(e[:, 0]); io = np.argmin(e[:, 0]); k = np.roll(e, -iu, 0); io = np.argmin(k[:, 0]); top, low = (k[:io + 1], np.vstack([k[io:], k[:1]])) if k[io // 2, 1] < k[(io + 200) // 2, 1] else (np.vstack([k[io:], k[:1]])[::-1], k[:io + 1][::-1]); 
    for m in (lambda p: p, mir):
        s = np.linspace(0, 1, len(top)); up = unit(np.stack([np.gradient(top[:, 1]), -np.gradient(top[:, 0])], 1)); up *= np.where(up[:, 1:] > 0, -1, 1); thick = np.interp(s, [0, .10, .35, .65, .9, 1], [5, 12, 24, 31, 28, 8])[:, None]
        # the lid above: a warm shade that follows the lash line, and the fold
        fold = top + up * np.interp(s, [0, .2, .5, .8, 1], [40, 62, 70, 70, 64])[:, None]; shade = shape(m(np.vstack([top, (top + up * 62)[::-1]])), 14); im = lay(im, shade * .52, (208, 122, 114)); im = lay(im, line(m(fold[12:-10]), np.interp(s[12:-10], [0, .15, .5, .85, 1], [1, 4, 6, 4, 1]), 1.4) * .55, (136, 66, 62))
        x_ = e[:, 0].min(); outer = np.vstack([top - up * 14, (top + up * thick)[::-1]]); j_ = int(.84 * len(top)); hi_ = (top + up * thick)[j_]; wing = [top[j_] - up[j_] * 6, [x_ + 6, 752], [x_ - 3, 748], [x_ - 20, 726], [x_ - 40, 711], [x_ - 66, 702], [x_ - 92, 693], [x_ - 50, 687], (hi_ * .45 + np.array([x_ - 50, 687]) * .55 - [0, 5]).tolist(), hi_.tolist()]; im = lay(im, shape(m(wing), .9), dark); im = lay(im, shape(m(outer), .8), dark)
        s2 = np.linspace(0, 1, len(low)); dn = unit(np.stack([np.gradient(low[:, 1]), -np.gradient(low[:, 0])], 1)); dn *= np.where(dn[:, 1:] < 0, -1, 1); a = np.interp(s2, [0, .2, .6, 1], [12, 8, 5, 3]); im = lay(im, line(m(low + dn * (a / 2 - 2)[:, None]), a + 4, 1.) * .88, (58, 32, 32)); im = lay(im, line(m(low + dn * 9), 9, 4) * .30, (190, 104, 98))
        im = lay(im, shape(m(e), 1.), (226, 168, 158))          # the inner edge of the lids, pink
        cn = m(np.array([k[0]]))[0]; im = lay(im, shape(cn + 9 * np.c_[np.cos(np.arange(12) * np.pi / 6), np.sin(np.arange(12) * np.pi / 6)], 2) * .6, (232, 150, 142))
    # ---------- her mouth: the torn middle and a clean line where her lips meet ----------
    M = np.zeros((Hh, W), bool); xs = np.linspace(-.0165, .0165, 80); mid = px(np.c_[xs, MOUTH(xs)]); M |= line(mid, np.interp(np.abs(xs), [0, .006, .0165], [46, 30, 16])) > .3; lips = im.copy(); up_, dn_ = im[1236:1246, 660:830].reshape(-1, 3).mean(0), im[1300:1306, 660:830].reshape(-1, 3).mean(0); my = np.interp((X + .5) / K + FACE[0], xs, px(np.c_[xs, MOUTH(xs)])[:, 1]); t = np.clip((Y - my) / 46 + .5, 0, 1)[..., None]
    above = np.where((Y < my)[..., None], up_ * .97, dn_ * .98); w = cv2.GaussianBlur(M.astype(np.float32), (0, 0), 3)[..., None]; im = im * (1 - w) + above * w
    xs = np.linspace(-.0192, .0192, 160); p = px(np.c_[xs, MOUTH(xs)]); im = lay(im, line(p + [0, 1], np.interp(np.abs(xs), [0, .010, .0185, .0192], [6, 6, 7, 4]), 1.1) * .88, (104, 44, 42)); im = lay(im, line(p - [0, 6], np.interp(np.abs(xs), [0, .0192], [16, 6]), 5) * .28, (176, 92, 86))
    brow = full.copy(); return np.clip(im, 0, 255), np.clip(brow, 0, 255), np.where(on, z, -1)


def eyeball(size=384):
    """one eye, seen straight from the front: white, her green, and a light that sits on it. Half = what can take another color"""
    s = size * 4; yy, xx = (np.mgrid[:s, :s] + .5) / s * 2 - 1; xx = xx * BALL * 1.001; yy = -yy * BALL * 1.001; r = np.hypot(xx, yy); R = IRIS_R; a = np.arctan2(yy, xx); rn = np.random.default_rng(4)
    white = np.array([243, 240, 236.]); im = np.repeat(np.repeat(white[None, None], s, 0), s, 1); im *= (1 - .10 * smooth(.006, .013, r))[..., None]; lidshade = .22 * smooth(.0004, .0062, yy); g = lambda c, k: im * (1 - k[..., None]) + np.array(c, float) * k[..., None]
    edge = .00012; on = 1 - smooth(R - edge, R + edge, r); streak = sum(np.sin(a * q + ph) * am for q, ph, am in zip((23, 37, 61, 89), rn.uniform(0, 6, 4), (.30, .30, .25, .15))); v = np.clip(.5 - yy / R * .5, 0, 1)          # v = 0 above, 1 below
    base = np.array([62, 92, 88.]) * (1 - v[..., None]) + np.array([136, 166, 154.]) * v[..., None]; base = base * (1 + .045 * streak * smooth(.35, .6, r / R) * (1 - smooth(.85, 1, r / R)))[..., None]; base *= (1 + .16 * smooth(.38, .5, r / R) * (1 - smooth(.5, .75, r / R)))[..., None]
    ring = smooth(.80, .95, r / R); base = base * (1 - ring[..., None]) + np.array([30, 48, 47.]) * ring[..., None]; im = im * (1 - on[..., None]) + base * on[..., None]
    im = im * (1 - lidshade[..., None] * np.array([.9, 1, 1]))
    pu = 1 - smooth(.36, .40, r / R); im = g((14, 15, 17), pu); hx, hy = -.42 * R, .40 * R; h1 = 1 - smooth(.20 * R, .235 * R, np.hypot((xx - hx) * .95, (yy - hy) * 1.05)); im = g((252, 252, 250), h1); h2 = 1 - smooth(.07 * R, .12 * R, np.hypot(xx - .44 * R, yy + .46 * R)); im = g((214, 232, 226), h2 * .75)
    iris = on * (1 - pu) * (1 - h1) * (1 - h2 * .6); d = lambda q: cv2.resize(q.astype(np.float32), (size, size), interpolation=cv2.INTER_AREA); return np.clip(d(im), 0, 255), d(iris)
