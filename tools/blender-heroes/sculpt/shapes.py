"""COMET MAGE, second sculpt (Claude). Every solid piece is a distance function, like tools/blender-kit (crab, chest).
Units here: 1 = 100 mm. x = the hero's left, y = up, z = forward. Numbers written in mm go through mm().
Each part = shape + paint(q, N, ao, cv, attr) -> (color, zone) + weights(points) -> {bone: weight}.
zone: 0 nothing, 1 cloth, 2 braid, 3 brass (the wardrobe's main / trim / metal), 4 hair (hair color)."""
import sys, os
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]
sys.path[:0] = [str(ROOT / 'tools/blender-kit'), str(HERE.parent)]
from sdf import *
from PIL import Image
import mesh as chat                    # ChatGPT's helpers: the Summoner's skeleton (joint, bones, bind)
J = {k: np.array(v) / 100 for k, v in chat.joint.items()}
mm = lambda *v: tuple(x / 100 for x in v)
P = {}
def part(name, f, lo, hi, h, tris, paint, weights, w=1., mirror=False, soft=None, chart=None, drop=None):
    """a sculpted lump: marching cubes, then thinned to `tris`. soft = (rounder shape, share) for calmer toon shading. drop(p, n): hidden faces to leave out"""
    P[name] = dict(kind='lump', f=f, bb=(np.array(mm(*lo)), np.array(mm(*hi))), h=h / 100, tris=tris, paint=paint, weights=weights, w=w, mirror=mirror, soft=soft, chart=chart, drop=drop)
def loft(name, f, rows, n, reach, paint, weights, w=1., mirror=False, start=-np.pi / 2, soft=None):   # start = where the seam runs: out of sight, on the inner side
    """a sleeve, a trouser leg, a trunk: clean rings shot onto the shape from a middle line. rows = [(center, x axis, y axis, inset)]"""
    P[name] = dict(kind='loft', f=f, rows=rows, n=n, reach=reach, paint=paint, weights=weights, w=w, mirror=mirror, start=start, soft=soft)
def sheet(name, V, faces, attr, uv, paint, weights, w=1., mirror=False):
    """points placed by hand"""
    P[name] = dict(kind='sheet', f=None, V=V, F=faces, attr=attr, uv=uv, paint=paint, weights=weights, w=w, mirror=mirror, soft=None)
def quads(r, c, wrap=False):   # faces of a grid of r rows and c columns
    i, j = np.meshgrid(np.arange(r - 1), np.arange(c if wrap else c - 1), indexing='ij'); a = i * c + j; b = i * c + (j + 1) % c
    return np.concatenate([np.stack([a, b, b + c], -1).reshape(-1, 3), np.stack([a, b + c, a + c], -1).reshape(-1, 3)])

# ================= colors =================
NAVY = ('#12183a', '#1d2a56', '#2d427a', '#44629f', '#6d8dc2', '#a0bae0')
GOLD = ('#5a2a18', '#9a5a22', '#cf8f2e', '#efbf58', '#ffe29a', '#fff4cf')
SKIN = ('#7a3428', '#b8654a', '#dd9870', '#efb48c', '#fbd0ab', '#ffe3c6')
LEATHER = ('#24110f', '#46231a', '#6f3b25', '#965632', '#c07f4c', '#e2ac74')
TROUSER = ('#0d1028', '#191e40', '#282f5c', '#3a447a', '#53609c', '#7280ba')
def lit(N, ao, cv, q, base=.44, up=.2, front=.1, grain=.05, size=.5, seed=0):
    """painted light: top light, dark creases, bright worn edges, soft brush dabs"""
    L = base + up * N[:, 1] + front * N[:, 2] - (1 - ao) * .5 + np.clip(cv, 0, .6) * .45 + np.clip(cv, -.6, 0) * .75
    return L + (fbm(q, size, seed) - .5) * grain * 2 + (noise(q * A(1, .35, 1), .16, seed + 3) - .5) * grain
Z = lambda q, z: np.full(len(q), z, np.int8)

# ================= the head =================
HC = A(*mm(0, 1560, 15)); HS = 1.17                         # a little larger than drawn: it has to read from the game camera
def hl(p): return (p - HC) / HS + HC
def E(p, c, r): return ell(p, mm(*c), mm(*r))
def C(p, a, b, ra, rb): return cone(p, mm(*a), mm(*b), ra / 100, rb / 100)
def sym(p): return np.concatenate([np.abs(p[:, :1]), p[:, 1:]], 1)
def f_skull(p):   # head without the face, already in head space
    d = E(p, (0, 1716, 20), (84, 92, 104)); s = sym(p)
    d = smin(d, E(p, (0, 1655, 46), (68, 74, 66)), .30)
    d = smin(d, C(s, (54, 1628, 26), (13, 1577, 95), 19, 16), .26)
    return smin(d, E(p, (0, 1574, 96), (20, 15, 21)), .12)
def f_neck(p): return smin(C(p, (0, 1450, -2), (0, 1610, 14), 58, 51), C(sym(p), (30, 1470, 40), (56, 1600, 10), 13, 15), .16)
def f_face(p):
    q = hl(p); s = sym(q); d = f_skull(q)
    d = smin(d, E(q, (0, 1614, 82), (42, 40, 43)), .30)                                    # muzzle: the mouth is painted on it
    d = smin(d, E(s, (45, 1652, 80), (27, 26, 28)), .25)                                   # cheeks
    d = smin(d, C(s, (14, 1703, 115), (50, 1708, 95), 9, 8), .2)                           # brow
    d = smax(d, -E(s, (35, 1684, 138), (22, 12, 17)), .16)                                 # eye sockets
    d = smin(d, C(q, (0, 1690, 117), (0, 1642, 132), 5, 8), .13); d = smin(d, E(q, (0, 1631, 132), (12, 10, 11)), .08); d = smin(d, E(s, (11, 1628, 124), (7.5, 7, 9)), .06)     # nose
    a = s - A(*mm(86, 1657, 2)); c1, s1 = np.cos(.5), np.sin(.5); a = np.stack([a[:, 0] * c1 + a[:, 2] * s1, a[:, 1], -a[:, 0] * s1 + a[:, 2] * c1], 1)
    e = smin(ell(a, mm(0, 9, -2), mm(8, 25, 21)), ell(a, mm(0, -14, 5), mm(7, 20, 12)), .1); e = smax(e, -ell(a, mm(9, 4, 2), mm(7, 20, 12)), .04)   # ears: wide on top, narrow lobe
    return smin(d, e, .06) * HS
def f_round(p): q = hl(p); return smin(E(q, (0, 1690, 8), (86, 122, 112)), f_neck(p), .5)
def f_head(p): return smin(f_face(p), f_neck(p), .14)
REF = np.asarray(Image.open(ROOT / 'docs/blender/mage-reference.png').convert('RGB'), np.float32) / 255
def refcolor(x, y):   # the owner's drawing, front view, at x, y in mm
    from scipy.ndimage import map_coordinates
    X = 430.7 + x / 1.41; Y = 342 - (y - 1556) / 1.41
    return np.stack([map_coordinates(REF[..., i], (Y, X), order=1, mode='nearest') for i in range(3)], 1)
def p_head(q, N, ao, cv, attr):
    s = hl(q) * 100; x, y, z = s[:, 0], s[:, 1], s[:, 2]
    L = .70 + .10 * N[:, 1] + .05 * N[:, 2] - (1 - np.maximum(ao, .45)) * .34 + np.clip(cv, -.5, .3) * .22 - .16 * ss(1590, 1560, y) * ss(20, 60, z)
    c = ramp(L, *SKIN)
    for sx in (-1, 1): c = mix(c, '#f0896a', np.exp(-(((x - sx * 47) / 20) ** 2 + ((y - 1645) / 15) ** 2)) * (z > 40) * .30)      # warm cheeks
    ear = (np.abs(x) > 82) & (z < 40) & (y < 1705); c = mix(c, '#d9785a', ear * ss(.0, -.35, cv) * .5)
    # the drawing's own face, straight from the front, with the eyes a touch larger
    fx, fy = x.copy(), y.copy()
    for sx, ex in ((-1, -31), (1, 30)):
        dx, dy = x - ex, y - 1684; k = np.exp(-((dx / 27) ** 2 + (dy / 17) ** 2) ** 2) * .18; fx -= dx * k; fy -= dy * k
    span = np.interp(y, [1556, 1566, 1590, 1620, 1660, 1700, 1735, 1760], [12, 26, 48, 62, 68, 70, 68, 60])
    m = ss(1., .84, np.abs(x) / span) * ss(1563, 1571, y) * ss(1752, 1738, y) * ss(.18, .5, N[:, 2]) * (z > 40) * (1 - .8 * ss(-.25, -.6, N[:, 1]) * (np.abs(x) < 16) * (y > 1612) * (y < 1640))
    d = refcolor(fx, fy)
    return np.clip(mix(c, d * (.96 + .04 * ao[:, None]), m) * 1.07, 0, 1), Z(q, 0)
def w_head(p):
    s = (p[:, 1] - 15.6) + (p[:, 2] - .2) * .9; h = ss(-.05, .5, s); n = ss(14.9, 15.5, p[:, 1])
    return {'Head': h, 'Neck': (1 - h) * n, 'Spine2': (1 - h) * (1 - n)}
def d_head(p, n):   # under the hair or down inside the collar
    return ((f_mass(hl(p)) < -.10) & (p[:, 1] > 16.4)) | (p[:, 1] < 14.7)
part('head', f_head, (-125, 1462, -105), (125, 1835, 190), 3.2, 2300, p_head, w_head, 1.5, soft=(f_round, .84), drop=d_head,
     chart=lambda p, n: (n[:, 2] > .28) & (p[:, 2] > .45) & (p[:, 1] > 15.75))

# ================= hair =================
# One swept mass, and flat flame locks that lie over it like feathers and flick free at the tips.
# lock: four control points (mm, head space), half width, where the gold starts and is full (0 root .. 1 tip)
LOCKS = [
  ((10, 1752, 118), (2, 1838, 146), (84, 1866, 98), (58, 1958, 2), 54, .46, .74),
  ((38, 1754, 106), (74, 1816, 128), (142, 1812, 68), (164, 1912, -38), 46, .40, .70),
  ((60, 1748, 90), (104, 1786, 98), (146, 1754, 24), (190, 1822, -50), 41, .38, .70),
  ((78, 1724, 60), (112, 1744, 56), (134, 1696, -8), (166, 1744, -62), 32, .42, .78),
  ((-16, 1754, 118), (-20, 1832, 144), (-78, 1856, 100), (-46, 1946, 40), 42, .44, .74),
  ((-42, 1752, 104), (-76, 1812, 118), (-130, 1784, 64), (-132, 1872, 4), 44, .42, .72),
  ((-72, 1732, 72), (-112, 1750, 66), (-126, 1706, 0), (-150, 1764, -52), 33, .44, .8),
  ((26, 1800, 80), (52, 1884, 60), (104, 1842, -36), (112, 1900, -106), 50, .28, .6),
  ((-24, 1802, 74), (-58, 1884, 46), (-90, 1840, -48), (-88, 1908, -110), 48, .28, .6),
  ((0, 1812, 30), (4, 1896, -10), (26, 1862, -120), (12, 1908, -176), 52, .18, .42),
  ((56, 1794, 0), (98, 1846, -36), (122, 1776, -104), (142, 1822, -160), 46, .18, .42),
  ((-56, 1794, 0), (-98, 1846, -36), (-118, 1776, -104), (-134, 1826, -156), 46, .18, .42),
  ((14, 1810, -50), (34, 1836, -122), (58, 1790, -164), (66, 1766, -190), 42, .02, .3),
  ((-10, 1800, -50), (-30, 1826, -122), (-52, 1764, -160), (-52, 1728, -182), 40, .02, .3),
  ((0, 1780, -60), (4, 1800, -140), (12, 1730, -152), (2, 1684, -146), 46, .02, .3),
  ((48, 1770, -50), (88, 1782, -98), (92, 1706, -124), (124, 1716, -158), 40, .05, .35),
  ((-48, 1770, -50), (-88, 1782, -98), (-94, 1708, -120), (-126, 1720, -152), 40, .05, .35),
  ((26, 1755, -84), (52, 1740, -132), (44, 1682, -128), (50, 1640, -116), 34, .05, .4),
  ((-26, 1755, -80), (-52, 1736, -130), (-46, 1684, -122), (-44, 1640, -112), 34, .05, .4),
  ((64, 1745, -46), (94, 1738, -84), (90, 1682, -90), (100, 1656, -92), 30, .1, .5),
  ((-66, 1745, -46), (-96, 1738, -82), (-90, 1686, -86), (-102, 1662, -90), 29, .1, .5),
  ((82, 1696, -4), (106, 1702, -36), (108, 1662, -66), (138, 1692, -106), 24, .55, .95),
  ((-82, 1696, -4), (-106, 1702, -36), (-108, 1662, -66), (-136, 1696, -104), 24, .55, .95),
]
NL = 10; HM = A(*mm(0, 1735, -5))
def lock_d(p, L):   # only look closely at points near this lock
    b = bez(np.array(L[:4]) / 100, NL).astype(F); r = L[4] / 100 + .5; m = ((p > b.min(0) - r) & (p < b.max(0) + r)).all(1); d = np.full(len(p), 9., F); u = np.zeros(len(p), F); s = np.zeros(len(p), F)
    if m.any(): d[m], u[m], s[m] = lock_full(p[m], L)
    return d, u, s
def lock_full(p, L):   # distance, place along the lock (0..1), place across it (-1..1)
    c = bez(np.array(L[:4]) / 100, NL).astype(F); d = np.full(len(p), 9., F); u = np.zeros(len(p), F); s = np.zeros(len(p), F); R = L[4] / 100
    ds, us, ss_ = [], [], []; prof = lambda t: R * min(1., .42 + 2.2 * t) * max(0., 1 - max(0., (t - .38) / .62) ** 1.3) + .010
    for i in range(NL - 1):
        a, b = c[i], c[i + 1]; ba = b - a; q = p - a; h = np.clip((q @ ba) / (ba @ ba), 0, 1); o = q - h[:, None] * ba
        t = ba / np.linalg.norm(ba); n = (a + b) / 2 - HM; n = n - t * (n @ t); n /= np.linalg.norm(n) + 1e-6; m = np.cross(t, n); x, y = o @ m, o @ n; z = o @ t
        flat = .40 + .35 * (i + h) / (NL - 1); r = prof(i / (NL - 1)) * (1 - h) + prof((i + 1) / (NL - 1)) * h
        k0 = np.sqrt(x * x + z * z + (y / flat) ** 2) + 1e-6; k1 = np.sqrt(x * x + z * z + (y / flat ** 2) ** 2) + 1e-6; e = k0 * (k0 - r) / k1
        ds.append(e); us.append((i + h) / (NL - 1)); ss_.append(x / r); d = np.minimum(d, e) if i == 0 else smin(d, e, .04)
    e = np.stack(ds); w = np.exp(-(e - e.min(0)) / .07); w /= w.sum(0); return d, (w * np.stack(us)).sum(0), (w * np.stack(ss_)).sum(0)
LINE = ([0, .10, .30, .62, .95, 1.2, 1.36, 1.5, 1.66, 1.95, 2.15, 2.6, 3.15], [1743, 1758, 1767, 1763, 1738, 1700, 1664, 1690, 1712, 1706, 1656, 1616, 1590])
def f_mass(q):
    a = np.arctan2(np.abs(q[:, 0]), q[:, 2] - .15); y = np.interp(a, *LINE) / 100 + .05 * np.sin(q[:, 0] * 17) * np.sin(a * 9)
    skull = smin(E(q, (0, 1716, 20), (84, 92, 104)), f_neck((q - HC) * HS + HC) / HS, .3) - .015 - .07 * ss(.0, .5, q[:, 1] - y)
    top = smin(E(q, (4, 1776, 0), (102, 82, 120)), E(q, (6, 1794, 84), (70, 42, 40)), .3)
    return smax(smin(skull, top, .25), y - q[:, 1], .05)
def f_hair(p):
    q = hl(p); d = np.full(len(p), 9., F)
    for L in LOCKS: d = smin(d, lock_d(q, L)[0], .03)
    return smin(f_mass(q), d, .10) * HS
def f_hairball(p): return E(hl(p), (0, 1770, -10), (120, 110, 140))
def p_hair(q, N, ao, cv, attr):
    s = hl(q); x, y, z = s[:, 0] * 100, s[:, 1] * 100, s[:, 2] * 100; n = len(q); best = f_mass(s) + .015; second = np.full(n, 9., F)
    u = np.clip((60 - z) / 220, 0, 1).astype(F) * .5; ac = np.arctan2(x, y - 1690) * 2.2; g0 = np.full(n, 2., F); g1 = np.full(n, 3., F); who = np.zeros(n, F)
    for i, L in enumerate(LOCKS):
        d, t, c = lock_d(s, L); m = d < best; second = np.where(m, best, np.minimum(second, d)); best = np.where(m, d, best); u = np.where(m, t, u); ac = np.where(m, c, ac); g0 = np.where(m, L[5], g0); g1 = np.where(m, L[6], g1); who = np.where(m, i + 1., who)
    k3 = lambda a, b, o: noise(np.stack([ac * a, u * b, who * 3.3], 1).astype(F), 1., o)       # streaks that run along the lock
    st = .5 * np.sin(ac * 5.2 + who * 2.3 + u * 1.5); fi = .35 * np.sin(ac * 13 + who * 5.1 + 2 * np.sin(u * 4 + who)) + .4 * (k3(5, 1.2, 9) - .5)
    L_ = .40 + .20 * N[:, 1] + .06 * N[:, 2] - (1 - ao) * .45 + np.clip(cv, 0, .5) * .30 + np.clip(cv, -.7, 0) * 1.0 + st * .10 + fi * .13 - .13 * ss(.16, .34, fi) * (who > 0) - .10 * ss(.55, 1., np.abs(ac)) * (who > 0)
    sheen = np.exp(-((u - .27 - .07 * st - .12 * fi + .05 * np.sin(who * 2.4)) / .085) ** 2) * ss(.0, .6, N[:, 1] + .6 * N[:, 2]) * ss(.9, .3, np.abs(ac)) * (.55 + fi) * (who > 0)
    navy = ramp(L_ - .04 + sheen * .5, '#151b42', '#1f2b60', '#2f4283', '#4e6cb0', '#86a5e0', '#c6d8fa')
    fire = ramp(L_ + .13 + .28 * np.clip(u * 1.2, 0, 1), '#a2541a', '#d58a24', '#f3b73e', '#ffd869', '#ffeda6', '#fffbe2')
    k = ss(-.12, 1.12, (u - g0 + .12 * np.cos(ac * 2.6) - .06 + st * .10 + fi * .16) / np.maximum(.01, g1 - g0))
    back = ss(10, -60, z + st * 12 + fi * 24) * ss(1695, 1735, y + fi * 30); k = np.maximum(k, back)
    c = mix(navy, fire, ss(.30, .70, k)); c = mix(c, '#c07a2c', np.exp(-((k - .42) / .13) ** 2) * .45)          # a warm step between the two
    rim = ss(.10, .05, second - best) * ss(.015, .04, second - best) * ss(.12, .3, u) * (who > 0) * (z > -40); c = mix(c, '#e9b85a', rim * .75 * (1 - k))
    return c, np.where(k < .5, 4, 0).astype(np.int8)
part('hair', f_hair, (-190, 1560, -265), (238, 2060, 205), 3.4, 2900, p_hair, lambda p: {'Head': np.ones(len(p))}, 1.0, soft=(f_hairball, .5),
     drop=lambda p, n: (f_skull(hl(p)) < -.02))

# ================= robe, upper body =================
TR = np.array([(985, 134, 100, 33), (1040, 138, 102, 32), (1100, 142, 104, 28), (1160, 150, 112, 22), (1230, 164, 122, 14), (1310, 178, 131, 7), (1370, 182, 131, 3), (1420, 170, 120, 0),
               (1455, 142, 101, 1), (1485, 106, 84, 4), (1512, 71, 67, 7), (1540, 61, 60, 9)], float); TR[:8, 1] *= 1.08; TR[:8, 2] *= 1.05
def trunk_d(p, off=0.):
    y = p[:, 1] * 100; rx, rz, cz = [np.interp(y, TR[:, 0], TR[:, i]) / 100 + (off if i < 3 else 0) for i in (1, 2, 3)]
    q = np.stack([p[:, 0] / rx, (p[:, 2] - cz) / rz], 1); k = ln(q)
    d = (k - 1) * np.minimum(rx, rz) * .93
    return smax(d, p[:, 1] + .40 * p[:, 2] - 15.42, .06)
# the crossing collar: signed distance (mm) from the middle of a gold band on the front, and how far down the skin shows
def bands(p):
    x, y = p[:, 0] * 100, p[:, 1] * 100
    def seg(ax, ay, bx, by): dx, dy = bx - ax, by - ay; l = np.hypot(dx, dy); return ((x - ax) * dy - (y - ay) * dx) / l
    a = seg(66, 1535, -34, 1085)      # from the hero's left shoulder down to the sash: on top
    b = seg(-66, 1535, 30, 1300)      # the other side, tucked under
    return a, b                        # a > 0 on the hero's right side ... sign fixed below
def robe_zones(p):
    x, y, z = p[:, 0] * 100, p[:, 1] * 100, p[:, 2] * 100
    a, b = bands(p); front = z > 20 - ss(1470, 1535, y) * 22
    over = front & (np.abs(a) < 17); under = front & (np.abs(b) < 13) & (a < -17) if a[np.argmax(x)] > 0 else front & (np.abs(b) < 13) & (a > 17)
    return a, b, front, over, under
SA = -1.   # which side of band a is the open neck (the hero's right)
def open_neck(p):
    a, b = bands(p); x = p[:, 0] * 100
    ia = x < 66 + (p[:, 1] * 100 - 1535) * (100 / 450) - 17; ib = x > -66 - (p[:, 1] * 100 - 1535) * (96 / 235) + 13
    return ia, ib
def seam(p):   # 0..1 masks: over band, under band, skin, inner cloth, back collar
    x, y, z = p[:, 0] * 100, p[:, 1] * 100, p[:, 2] * 100; fr = ss(-6, 10, z - (18 - ss(1480, 1530, y) * 22))
    xa = 66 + (y - 1535) * .2222; xb = -66 - (y - 1535) * .4085; na, nb = .976, .926
    da, db = (x - xa) * na, (x - xb) * nb                   # mm across each band; the neck opening is da < 0 and db > 0
    over = ss(18.5, 16.5, np.abs(da)) * fr
    inside = ss(-15, -18, da) * fr
    under = ss(14.5, 12.5, np.abs(db)) * inside
    left = ss(11, 14, db) * inside                          # between the bands
    skin = left * ss(1392, 1402, y + np.abs(x + 12) * .0 - ss(0, 40, np.abs(x + 8)) * 0)
    lineA = ss(2.6, 1.4, np.abs(da - 27)) * fr; lineB = ss(2.4, 1.3, np.abs(db + 21)) * inside
    back = ss(1493, 1497, y + .4 * z) * (1 - fr)
    lineC = ss(2.4, 1.3, np.abs(y + .4 * z - 1481)) * (1 - fr)
    return over, under, skin, left, np.maximum(np.maximum(lineA, lineB), lineC), back, fr
def f_robe(p):
    d = trunk_d(p); s = sym(p)
    d = smin(d, C(s, (60, 1452, -2), (176, 1414, -14), 62, 66), .42)                          # shoulders
    y = p[:, 1] * 100
    fold = .035 * np.sin(p[:, 0] * 5.2 + p[:, 1] * 3.0) * ss(13.6, 11.6, p[:, 1]) + .03 * np.sin(s[:, 0] * 9 - p[:, 1] * 2.2) * ss(12.6, 11.2, p[:, 1])
    over, under, skin, left, line, back, fr = seam(p)
    return d - fold - .075 * over - .035 * under + .05 * left + .05 * skin - .06 * back
STAR = []
def p_robe(q, N, ao, cv, attr):
    x, y, z = q[:, 0] * 100, q[:, 1] * 100, q[:, 2] * 100
    L = lit(N, np.maximum(ao, .35), cv, q, .53, .20, .12); c = ramp(L, *NAVY); zone = Z(q, 1)
    over, under, skin, left, line, back, fr = seam(q)
    G = ramp(lit(N, np.maximum(ao, .72), cv, q, .56, .15, .1, .06, .35, 4) + .10 * np.sin(y * .05 + x * .03), *GOLD)
    sk = ramp(.66 + .10 * N[:, 1] - (1 - np.maximum(ao, .45)) * .3 + np.exp(-((x + 2) / 5) ** 2) * -.08, *SKIN)
    c = mix(c, ramp(L - .10, *NAVY), left); c = mix(c, sk, skin); zone = np.where(skin > .5, 0, zone)
    gold = np.maximum(np.maximum(over, under), np.maximum(back, line)); c = mix(c, G, gold); zone = np.where(gold > .5, 2, zone)
    # the comet on his back: a star at the lower left with a tail sweeping up (seen from behind, left = the hero's left)
    bx, by = -(x - 40) / 1.4, (y - 1300) / 1.4; bk = (z < 0)
    def star(px, py, R, n=5, inner=.45, turn=0.):
        a = np.arctan2(px, py) + turn; r = np.hypot(px, py); k = np.abs(((a / (2 * np.pi) * n) % 1) - .5) * 2; lim = R * inner / (inner + (1 - inner) * (1 - k) ** 1.0 + 1e-6) if False else R * (inner + (1 - inner) * k ** 1.35)
        return ss(1.5, -1.5, r - lim)
    m = star(bx, by, 27, turn=.15)
    t = (bx * .80 + by * .60); v = (-bx * .60 + by * .80)
    for off, l0, l1, w in ((0, 20, 118, 7), (15, 14, 88, 6), (-13, 16, 96, 6), (26, 6, 52, 4)):
        f = np.clip((t - l0) / (l1 - l0), 0, 1); mid = off * (1 - f * .35) + 10 * f * f; m = np.maximum(m, ss(1.2, -1.2, np.abs(v - mid) - w * np.sin(np.pi * np.clip(f * .92 + .08, 0, .999)).clip(0) ** .7 * (1 - f * .6)) * (t > l0) * (t < l1))
    m = m * bk; c = mix(c, ramp(.74 + .16 * N[:, 1] + t * .0012, *GOLD), m); zone = np.where(m > .5, 2, zone)
    return c, zone
def w_robe(p):
    y = p[:, 1] * 100; a = np.clip((y - 1080) / 140, 0, 1); b = np.clip((y - 1210) / 142, 0, 1); h = np.clip((1080 - y) / 160, 0, 1) * .55
    s = np.clip((np.abs(p[:, 0]) * 100 - 88) / 130, 0, 1) * ss(1300, 1400, y) * .62; n = ss(1490, 1545, y) * .55
    S2 = b * (1 - s) * (1 - n)
    return {'Hips': h, 'Spine': (1 - a) * (1 - h), 'Spine1': a * (1 - b), 'Spine2': S2, 'LeftShoulder': b * s * (p[:, 0] > 0), 'RightShoulder': b * s * (p[:, 0] <= 0), 'Neck': b * (1 - s) * n}
def ring(y, inset=0.):   # the top rings lean forward: a collar is high behind and low in front
    k = .40 * float(ss(1405, 1500, np.array(float(y)))); return (A(0, y / 100, np.interp(y, TR[:, 0], TR[:, 3]) / 100), A(1, 0, 0), A(0, -k, 1) / np.hypot(k, 1), inset)
loft('robe', f_robe, [ring(y) for y in (1060, 1105, 1150, 1200, 1250, 1300, 1345, 1385, 1418, 1446, 1470, 1487, 1493, 1512, 1526)] + [ring(1526, .06), ring(1500, .32)], 40, 3.2, p_robe, w_robe, 1.05)

# ================= sash =================
def f_sash(p):
    y = p[:, 1] * 100; rx, rz, cz = np.interp(y, [985, 1045, 1105], [160, 159, 162]) / 100, np.interp(y, [985, 1045, 1105], [119, 116, 117]) / 100, .31
    k = ln(np.stack([p[:, 0] / rx, (p[:, 2] - cz) / rz], 1)); a = np.arctan2(p[:, 0], p[:, 2] - cz); d = (k - 1) * np.minimum(rx, rz) * .95
    wrap = 0
    for o, am in ((0, 24), (2.1, -22), (4.2, 14)): t = (y - 1045 - am * np.sin(a + o)) / 16; wrap = np.maximum(wrap, np.exp(-t ** 4))
    d = d - .035 - .035 * wrap - .012 * np.sin((y - 1045) * .22 + 2 * np.sin(a + 1))
    return d
def p_sash(q, N, ao, cv, attr):   # three wraps crossing each other, each with a bright edge and a dark line under it
    a = np.arctan2(q[:, 0], q[:, 2] - .31); y = q[:, 1] * 100; L = lit(N, ao, cv, q, .52, .20, .08, .06, .3, 8) + .05 * np.sin(a * 5 + q[:, 1] * 3); line = np.zeros(len(q))
    for o, am, w in ((0, 26, 17), (2.6, 30, 15)):
        t = y - 1045 - am * np.sin(a + o); inside = np.abs(t) < w; line = np.where(inside, 0, line)
        L = np.where(inside, L + .07 * t / w + .10 * np.exp(-((t - w + 4) / 2.5) ** 2), L); line = np.maximum(line, ss(2.6, 1.2, np.abs(np.abs(t) - w)))
    return mix(ramp(L, *GOLD), '#6e3a16', line * .8), Z(q, 3)
loft('sash', f_sash, [(A(0, y / 100, .31), A(1, 0, 0), A(0, 0, 1), i) for y, i in ((990, .09), (992, 0), (1008, 0), (1026, 0), (1045, 0), (1064, 0), (1082, 0), (1098, 0), (1100, .1))], 28, 2.6, p_sash, lambda p: {'Hips': 1 - np.clip((p[:, 1] * 100 - 937) / 170, 0, 1), 'Spine': np.clip((p[:, 1] * 100 - 937) / 170, 0, 1)}, .8)

# ================= left arm (mirrored) =================
S, EL, HD = J['LeftArm'], J['LeftForeArm'], J['LeftHand']
def along(p):   # place along the arm: 0 shoulder, 1 elbow, 2 wrist (runs on past both ends), and the distance from the axis
    def pr(a, b): ba = (b - a).astype(F); t = ((p - a.astype(F)) @ ba) / (ba @ ba); return t, ln(p - a.astype(F) - t[:, None] * ba)
    t0, r0 = pr(S, EL); t1, r1 = pr(EL, HD)
    use = ss(-.12, .12, (t0 - 1) + t1); return np.minimum(t0, 1.) * (1 - use) + np.maximum(t1 + 1, 1.) * use, r0 * (1 - use) + r1 * use
def w_arm(p):
    t, _ = along(p); a = np.clip((t + .22) / .51, 0, 1); e = np.clip((t - .72) / .58, 0, 1); h = np.clip((t - 1.78) / .36, 0, 1)
    return {'LeftShoulder': (1 - a), 'LeftArm': a * (1 - e), 'LeftForeArm': a * e * (1 - h), 'LeftHand': a * e * h}
pt = lambda t: S + (EL - S) * t if t < 1 else EL + (HD - EL) * (t - 1)
SL = [(-.3, 64), (0, 76), (.3, 79), (.6, 75), (.85, 72), (1, 71), (1.2, 74), (1.4, 86), (1.56, 96), (1.68, 91), (1.77, 62), (1.82, 48)]
def f_sleeve(p):
    d = None
    for (a, ra), (b, rb) in zip(SL, SL[1:]): e = cone(p, pt(a), pt(b), ra / 100, rb / 100); d = e if d is None else smin(d, e, .05)
    t, _ = along(p)
    fold = .05 * np.sin(p[:, 0] * 7.5 + p[:, 2] * 5.5 - p[:, 1] * 2) * np.exp(-((t - 1.02) / .3) ** 2) + .045 * np.sin(np.arctan2(p[:, 2] - .1, (p @ A(.75, .66, 0)) - (EL @ A(.75, .66, 0))) * 7) * ss(1.45, 1.74, t)
    return d - fold
def p_sleeve(q, N, ao, cv, attr): return ramp(lit(N, ao, cv, q, .45, .24, .06, .05, .45, 12), *NAVY), Z(q, 1)
def arm_ring(t, inset=0.):   # a ring across the arm; at the elbow it leans half way
    d0, d1 = (EL - S) / np.linalg.norm(EL - S), (HD - EL) / np.linalg.norm(HD - EL); k = np.clip((t - .75) / .5, 0, 1); d = d0 * (1 - k) + d1 * k; d /= np.linalg.norm(d)
    x = np.cross(A(0, 0, 1), d); x /= np.linalg.norm(x); return (pt(t).astype(F), x.astype(F), np.cross(d, x).astype(F), inset)
loft('sleeve', f_sleeve, [arm_ring(t) for t in (.0, .16, .34, .52, .68, .82, .94, 1.05, 1.17, 1.30, 1.43, 1.55, 1.65, 1.72, 1.77)], 18, 1.6, p_sleeve, w_arm, .85, True)
def f_cuff(p):
    t, r = along(p); d = r - np.interp(t, [1.70, 1.74, 1.80, 1.96, 2.02, 2.05], [.67, .72, .66, .615, .66, .65]).astype(F)
    return d - .03 * np.exp(-((t - 1.755) / .022) ** 2) - .025 * np.exp(-((t - 2.0) / .02) ** 2)
def p_cuff(q, N, ao, cv, attr):
    t, _ = along(q); return ramp(lit(N, ao, cv, q, .52, .22, .1, .06, .3, 14) + .12 * np.exp(-((t - 1.87) / .03) ** 2), *GOLD), Z(q, 3)
loft('cuff', f_cuff, [arm_ring(1.70, .12)] + [arm_ring(t) for t in (1.71, 1.755, 1.80, 1.88, 1.95, 2.0, 2.04)] + [arm_ring(2.04, .1), arm_ring(1.93, .14)], 16, 1.2, p_cuff, w_arm, .8, True)
# the winged shoulder of his robe: a sleeve cap that flares out and up to a point, open underneath
CA, CB = A(*mm(96, 1452, -4)), A(*mm(300, 1390, -20)); CX = (CB - CA) / np.linalg.norm(CB - CA); CU = np.cross(A(0, 0, 1), CX); CU /= np.linalg.norm(CU); CU = CU.astype(F); CL = float(np.linalg.norm(CB - CA))
NA = 22; CROW = [(0., 0), (.2, 0), (.42, 0), (.60, 0), (.74, 0), (.78, .05), (.90, .05), (1., .045), (1., -.04), (.80, -.09), (.55, -.10)]
def cape():
    V, T = [], []
    for s_, o in CROW:
        for j in range(NA + 1):
            a = j / NA * 2 * np.pi - np.pi / 2; up = .5 + .5 * np.sin(a); end = .60 + .44 * up ** .8; t = s_ * end
            r = .52 + .27 * ss(-.05, .34, t) + .21 * t + o; lift = .13 * t * t * up; V.append(CA + CX * CL * t + CU * (np.sin(a) * r + lift) + A(0, 0, 1) * np.cos(a) * r * 1.05); T.append((s_ if o > -.03 else 2 - s_, a, end))
    return np.array(V, float), np.array(T, float)
CV, CT = cape(); CF = quads(len(CROW), NA + 1)
def p_cape(q, N, ao, cv, attr):
    s_, a, end = attr[:, 0], attr[:, 1], attr[:, 2]; g = ramp(lit(N, ao, cv, q, .56, .18, .08, .06, .3, 17) + .12 * np.exp(-((s_ - .80) / .02) ** 2), *GOLD); c = ramp(lit(N, ao, cv, q, .47, .22, .06, .05, .4, 16) - .14 * ss(.70, .765, s_) * (s_ < .77), *NAVY)
    b = ss(.765, .772, s_) * (s_ < 1.05); l = ss(.016, .008, np.abs(s_ - .66 + .05 * np.abs(np.sin(a * 2.5)) ** .5)); m = np.maximum(b, l); c = mix(c, g, m)
    inn = s_ > 1.05; c = np.where(inn[:, None], hexc('#10153a'), c); return c, np.where(inn, 0, np.where(m > .5, 2, 1)).astype(np.int8)
def w_cape(p):
    q = p - CA; t = (q @ CX) / CL; u = q @ CU; a = np.clip(t * .62, 0, .55) + .25 * ss(.1, -.9, u) * np.clip(t, 0, 1); s2 = ss(.25, -.1, t) * .5
    return {'Spine2': s2, 'LeftShoulder': (1 - s2) * (1 - a), 'LeftArm': (1 - s2) * a}
sheet('cape', CV, CF[:, ::-1], CT, np.stack([CT[:, 1] * .85, np.repeat(np.cumsum([0, .45, .5, .42, .3, .1, .28, .24, .1, .3, .3]), NA + 1)], 1), p_cape, w_cape, .9, True)

# ================= left hand (mirrored) =================
FING = {d: [J['LeftHand' + d + str(i)] for i in (1, 2, 3)] for d in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb')}
FR = dict(Index=18, Middle=18.5, Ring=17.5, Pinky=15.5, Thumb=21)
def fpts(d):
    a, b, c = FING[d]; e = (c - b) / np.linalg.norm(c - b); base = a - (b - a) * .3 if d != 'Thumb' else a - (b - a) * .25 + (HD - a) * .25
    return [base, a, b, c, c + e * (.30 if d != 'Thumb' else .24)]
def f_hand(p):
    palm = J['LeftHandMiddle1'] * .55 + J['LeftHandRing1'] * .45; d = cone(p, HD - (palm - HD) * .15, HD + (palm - HD) * .25, .40, .42)
    for a, b, r, r2 in ((HD * .5 + FING['Index'][0] * .5, FING['Index'][0], .27, .21), (HD * .5 + FING['Middle'][0] * .5, FING['Middle'][0], .29, .215), (HD * .5 + FING['Pinky'][0] * .5, FING['Pinky'][0], .26, .19)): d = smin(d, cone(p, a, b, r, r2), .16)
    d = smin(d, cone(p, HD * .6 + FING['Thumb'][0] * .4, FING['Thumb'][0], .25, .21), .16)
    for k in FING:
        q = fpts(k); r = FR[k] / 100; f = cone(p, q[0], q[1], r * 1.08, r * 1.06)
        for a, b, x, y in ((1, 2, 1.06, 1.0), (2, 3, 1.0, .96), (3, 4, .96, .84)): f = smin(f, cone(p, q[a], q[b], r * x, r * y), .025)
        d = smin(d, f, .055)
    return d
def near(p):
    ds = []
    for k in FING:
        q = fpts(k); best = np.full(len(p), 9., F); t = np.zeros(len(p), F)
        for i in range(4):
            a, b = q[i].astype(F), q[i + 1].astype(F); ba = b - a; h = np.clip(((p - a) @ ba) / (ba @ ba), 0, 1); e = ln(p - a - h[:, None] * ba); m = e < best; t = np.where(m, i + h, t); best = np.minimum(best, e)
        ds.append((best - FR[k] / 100, t))
    return ds
def w_hand(p):
    ds = near(p); D = np.stack([d for d, _ in ds]); i = D.argmin(0); out = {'LeftHand': np.zeros(len(p))}
    for n, k in enumerate(FING):
        t = ds[n][1]; m = (i == n) & (D[n] < .12); a = ss(.45, 1.35, t); b = ss(1.6, 2.4, t); c = ss(2.6, 3.4, t); z = 'LeftHand' + k
        out['LeftHand'] += m * (1 - a); out[z + '1'] = m * a * (1 - b); out[z + '2'] = m * a * b * (1 - c); out[z + '3'] = m * a * b * c
    out['LeftHand'] += ~((D.min(0) < .12)); return out
def p_hand(q, N, ao, cv, attr):
    ds = near(q); D = np.stack([d for d, _ in ds]); t = np.take_along_axis(np.stack([t for _, t in ds]), D.argmin(0)[None], 0)[0]
    L = .68 + .12 * N[:, 1] + .06 * N[:, 2] - (1 - np.maximum(ao, .4)) * .3 + np.clip(cv, -.7, .4) * .30; c = ramp(L, *SKIN); c = mix(c, '#e8846a', ss(3.2, 4, t) * .35)
    return c, Z(q, 0)
part('hand', f_hand, (478, 815, -10), (665, 1075, 185), 3.0, 900, p_hand, w_hand, .85, True, drop=lambda p, n: along(p)[0] < 1.93)

# ================= left leg (mirrored) =================
def leg_c(y): return np.stack([1.98 - .107 * y, np.minimum(.35, -.73 + y * .15)], -1)      # center of the leg at height y (same line as ChatGPT's, so the robe still clears it)
def kw(y): return np.interp(y * 100, [119, 146, 162, 182, 248, 275, 333, 390, 452, 500, 536, 575], [0, .012, .044, .082, .147, .165, .182, .194, .215, .32, .54, .8])
def f_trouser(p):
    y = p[:, 1]; c = leg_c(y).astype(F); r = np.interp(y * 100, [270, 320, 352, 380, 415, 455, 510, 560, 640, 740, 800], [62, 74, 85, 90, 84, 75, 71, 69, 68, 66, 60]) / 100
    q = np.stack([p[:, 0] - c[:, 0], p[:, 2] - c[:, 1]], 1); a = np.arctan2(q[:, 0], q[:, 1]); k = ln(q)
    fold = .05 * np.sin(y * 10 + 1.6 * np.sin(a + .6)) * np.exp(-((y - 4.2) / .7) ** 2) + .02 * np.sin(a * 5 + y * 2)
    return (k - r - fold) * .9
def p_trouser(q, N, ao, cv, attr): return ramp(lit(N, ao, cv, q, .46, .24, .08, .05, .4, 20) - .3 * ss(4.4, 5.6, q[:, 1]), *TROUSER), Z(q, 0)
def w_trouser(p): k = np.clip(kw(p[:, 1]), 0, 1); h = ss(7.0, 7.8, p[:, 1]) * .0; return {'LeftLeg': 1 - k, 'LeftUpLeg': k}
def leg_ring(y, inset=0.): c = leg_c(np.array(y / 100)); return (A(c[0], y / 100, c[1]), A(1, 0, 0), A(0, 0, 1), inset)
loft('trouser', f_trouser, [leg_ring(y) for y in (300, 335, 352, 375, 400, 425, 452, 482, 520, 570, 640, 720)], 16, 1.6, p_trouser, w_trouser, .6, True)
AN, TO = J['LeftFoot'], J['LeftToeBase']; YAW = np.arctan2(TO[0] - AN[0], TO[2] - AN[2]) * .8; FW = A(np.sin(YAW), 0, np.cos(YAW)); FS = A(np.cos(YAW), 0, -np.sin(YAW))
def foot(p): q = p - A(AN[0], 0, AN[2]); return q @ FS, p[:, 1], q @ FW       # across, up, forward from the ankle
def f_boot(p):
    x, y, z = foot(p); q = np.stack([x, y, z], 1)
    d = smin(ell(q, mm(3, 50, 124), mm(66, 57, 88)), ell(q, mm(0, 54, 40), mm(58, 63, 98)), .3)          # toe box and instep
    d = smin(d, ell(q, mm(0, 50, -16), mm(54, 64, 62)), .25); d = smin(d, cone(q, mm(0, 78, 58), mm(0, 140, 2), .46, .52), .25)
    c = leg_c(y).astype(F); r = np.interp(y * 100, [80, 130, 170, 220, 275, 320], [60, 62, 67, 73, 79, 83]) / 100
    a = np.arctan2(p[:, 0] - c[:, 0], p[:, 2] - c[:, 1]); k = ln(np.stack([p[:, 0] - c[:, 0], p[:, 2] - c[:, 1]], 1))
    fold = .055 * np.sin(y * 15 + 1.3 * np.sin(a + .5)) * np.exp(-((y - 1.5) / .5) ** 2)
    return smax(smin(d, smax(smax(k - r - fold, .95 - y, .3), y - 3.1, .05), .30), .10 - y, .05)
def p_boot(q, N, ao, cv, attr):
    x, y, z = foot(q); L = lit(N, ao, cv, q, .47, .24, .10, .06, .35, 22) - .22 * ss(2.35, 2.62, y) - .16 * ss(.30, .14, y)
    c = ramp(L, *LEATHER); welt = ss(.028, .012, np.abs(z - 1.28 - .35 * x * x)) * ss(.25, .4, y) * (z > .8); return mix(c, '#3a1d14', welt * .8), Z(q, 0)
def w_boot(p):
    y = p[:, 1] * 100; low = np.clip((y - 84) / 118, 0, 1); k = np.clip(kw(p[:, 1]), 0, 1); hi = y >= 119; toe = np.clip((p[:, 2] * 100 - 60) / 110, 0, 1) * ss(118, 80, y)
    calf = ss(100, 175, y); up = calf * k
    return {'LeftFoot': (1 - calf) * (1 - toe), 'LeftToeBase': (1 - calf) * toe, 'LeftLeg': calf - up, 'LeftUpLeg': up}
part('boot', f_boot, (85, 0, -150), (345, 325, 225), 4., 760, p_boot, w_boot, .85, True, drop=lambda p, n: (p[:, 1] > 2.95) | ((p[:, 1] < .2) & (n[:, 1] < -.6)))
# the folded cuff, notched at the front and outside
def bcuff():
    V, T, n = [], [], 20
    for r_, h, k in ((74, 3.34, 0), (91, 3.42, .06), (99, 3.40, .12), (105, 3.03, .5), (99, 2.60, 1.), (86, 2.64, 1.1)):
        for j in range(n + 1):
            a = j / n * 2 * np.pi - np.pi; notch = max(np.exp(-((a - .35) / .13) ** 2), 0); y = h + (k > .9) * (.40 * notch + .05 * np.sin(a * 2 + 1)); c = leg_c(np.array(h)); r = r_ / 100 * (1 + .03 * np.sin(a * 3 + h * 2))
            V.append((c[0] + np.sin(a) * r, y, c[1] + np.cos(a) * r)); T.append((k, a))
    return np.array(V, float), quads(6, n + 1)[:, ::-1], np.array(T, float)
BV, BF, BT = bcuff()
def p_bcuff(q, N, ao, cv, attr):
    k, a = attr[:, 0], attr[:, 1]; c = ramp(lit(N, ao, cv, q, .56, .2, .1, .06, .35, 23) + .14 * np.exp(-((k - .12) / .05) ** 2) - .12 * ss(.8, 1., k), *LEATHER)
    stitch = ss(.05, .025, np.abs(k - .27)) * (np.sin(a * 24) > -.2); return mix(c, '#efc48a', stitch * .75), Z(q, 0)
sheet('bootcuff', BV, BF, BT, np.stack([BT[:, 1] * .9, BT[:, 0] * .85], 1), p_bcuff, w_boot, .85, True)
# sole and heel
def sole():
    zs = np.array([-.78, -.68, -.42, -.04, .02, .3, .75, 1.2, 1.6, 1.88, 2.04, 2.1]); hw = np.array([.18, .40, .52, .52, .51, .50, .56, .63, .59, .43, .23, .07]); lo = np.array([0, 0, 0, 0, .10, .10, .02, 0, 0, .02, .05, .06])
    out = [(w, z, l) for w, z, l in zip(hw, zs, lo)] + [(-w, z, l) for w, z, l in zip(hw[::-1], zs[::-1], lo[::-1])]; n = len(out); V, T = [], []
    O = A(AN[0], 0, AN[2])
    for k, (g, top) in enumerate(((-.05, 1), (.035, 1), (.035, 0), (-.03, 0))):
        for w, z, l in out + out[:1]: V.append(O + FS * (w + np.sign(w) * g + .02) + FW * (z + g * np.sign(z)) + A(0, .17 if top else l, 0)); T.append((k, z))
    f = quads(4, n + 1); b = 3 * (n + 1); m = len(zs); und = []
    for i in range(m - 1): und += [(b + i, b + i + 1, b + n - 2 - i), (b + i, b + n - 2 - i, b + n - 1 - i)]
    return np.array(V, float), np.concatenate([f, np.array(und)]), np.array(T, float), np.stack([np.tile(np.arange(n + 1) * .25, 4), np.repeat([0, .08, .25, .33], n + 1)], 1)
SV, SF, ST, SU = sole()
def p_sole(q, N, ao, cv, attr): return ramp(.40 + .3 * N[:, 1] + .15 * ss(.4, 1., attr[:, 0]) * (attr[:, 0] < 1.4), '#150a0a', '#2c1712', '#4a2a1c', '#6d4430'), Z(q, 0)
sheet('sole', SV, SF, ST, SU, p_sole, w_boot, .35, True)
