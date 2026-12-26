# What grows and stands in the three caves: ferns, grass, small flowers, the lilac caps of the grotto, ivy, roots, old beams, a broken cart. After caves.py, before cavesPack.mjs:  python3 tools/atelier/newvale/caveThings.py /tmp/caves
# Writes the shapes to <folder>/things.json (cavesPack.mjs puts them into caves.glb) and where everything is to js/data/land/newvale/cavePlants.js.
# Corners carry: red = soft shade, green = which color (SLOTS = the order of CAVETHINGS in colors.js), blue = shaded to lit, alpha = how much it moves in the air.
import numpy as np, json, sys, math, os
from scipy.spatial import cKDTree
D = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); R = np.random.default_rng(11)
SLOTS = ['grass', 'fern', 'leaf', 'stem', 'pink', 'turquoise', 'heart', 'cap', 'capUnder', 'capStem', 'splinter', 'ivy', 'root', 'wood', 'woodCut', 'rope', 'iron', 'rust']
V = lambda *a: np.array(a, float); nrm = lambda v: v / max(1e-9, np.linalg.norm(v)); up = V(0, 1, 0)
class T:
    def __init__(s): s.p, s.n, s.k, s.f = [], [], [], []
    def tri(s, pts, slot, t, ao=1., sway=0., n=None):
        b = len(s.p); m = nrm(np.cross(pts[1] - pts[0], pts[2] - pts[0])); g = lambda v, i: v[i] if isinstance(v, (list, tuple)) else v
        for i, q in enumerate(pts): s.p.append(q); s.n.append(n[i] if isinstance(n, list) else m if n is None else n); s.k.append((g(ao, i), (SLOTS.index(slot) * 8 + 4) / 255, g(t, i), g(sway, i)))
        s.f += [b + i for i in range(3)]
    def quad(s, a, b, c, d, slot, t=.5, ao=1., sway=0., n=None): g = lambda v, *i: [v[j] for j in i] if isinstance(v, (list, tuple)) else v; s.tri([a, b, c], slot, g(t, 0, 1, 2), g(ao, 0, 1, 2), g(sway, 0, 1, 2), g(n, 0, 1, 2) if isinstance(n, list) else n); s.tri([a, c, d], slot, g(t, 0, 2, 3), g(ao, 0, 2, 3), g(sway, 0, 2, 3), g(n, 0, 2, 3) if isinstance(n, list) else n)
    def tube(s, path, rad, slot, sides=5, t=(.3, .7), sway=0., flat=False):
        path = [np.array(p, float) for p in path]; rings = []
        for i, p in enumerate(path):
            d = nrm(path[min(i + 1, len(path) - 1)] - path[max(0, i - 1)]); a = nrm(np.cross(d, V(.31, .2, .93))); b = np.cross(d, a); r = rad[i] if isinstance(rad, (list, tuple)) else rad; rings.append([(p + (a * math.cos(k / sides * 6.2832) + b * math.sin(k / sides * 6.2832)) * r, a * math.cos(k / sides * 6.2832) + b * math.sin(k / sides * 6.2832)) for k in range(sides)])
        sw = lambda i: sway * i / (len(path) - 1)
        for i in range(len(path) - 1):
            for k in range(sides):
                a, b, c, d = rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k]; tt = [t[0] + (t[1] - t[0]) * (.5 + .5 * q[1][1]) for q in (a, b, c, d)]; s.quad(a[0], d[0], c[0], b[0], slot, [tt[0], tt[3], tt[2], tt[1]], 1., [sw(i), sw(i + 1), sw(i + 1), sw(i)], None if flat else [a[1], d[1], c[1], b[1]])
    def beam(s, a, b, w, h, slot='wood', cut='woodCut', twist=0., rough=.03):          # a hewn beam, a little crooked, its ends show fresh wood
        a, b = np.array(a, float), np.array(b, float); d = nrm(b - a); x = nrm(np.cross(d, up if abs(d[1]) < .9 else V(1, 0, 0))); y = np.cross(x, d); L = np.linalg.norm(b - a); n = max(2, int(L / 1.1)); rows = []
        for i in range(n + 1):
            q = a + d * L * i / n + (x * (R.random() - .5) + y * (R.random() - .5)) * rough * 2.2; e = .86 + .2 * R.random(); rows.append([q + x * u * w * .5 * e + y * v * h * .5 * e for u, v in [(-.7, -1), (.7, -1), (1, -.7), (1, .7), (.7, 1), (-.7, 1), (-1, .7), (-1, -.7)]])
        for i in range(n):
            for k in range(8): j = (k + 1) % 8; m = nrm(np.cross(rows[i + 1][k] - rows[i][k], rows[i][j] - rows[i][k])); tt = .38 + .35 * m[1] + .15 * R.random(); s.quad(rows[i][k], rows[i][j], rows[i + 1][j], rows[i + 1][k], slot, tt)
        for r, flip in ((rows[0], 1), (rows[-1], 0)):
            c = sum(r) / 8
            for k in range(8): q = [c, r[k], r[(k + 1) % 8]]; s.tri(q if flip else q[::-1], cut, .55 + .2 * R.random())
    def out(s): return dict(p=[round(float(v), 4) for q in s.p for v in q], n=[round(float(v), 3) for q in s.n for v in q], k=[round(float(v), 4) for q in s.k for v in q], f=s.f)
G = {}
def blade(o, a, l, w, bend, slot, base=(0, 0, 0), t0=.12, t1=.95, seg=3):
    base = np.array(base, float); d = V(math.sin(a), 0, math.cos(a)); x = V(math.cos(a), 0, -math.sin(a)); q = [base + d * bend * l * (i / seg) ** 1.7 + up * l * (i / seg) * (1 - .25 * bend * (i / seg)) for i in range(seg + 1)]; n = nrm(up * .8 + d * -.3)
    for i in range(seg):
        u, v = i / seg, (i + 1) / seg; wu, wv = w * (1 - u) ** .7, w * (1 - v) ** .7; tt = lambda q: t0 + (t1 - t0) * q
        if i == seg - 1: o.tri([q[i] - x * wu, q[i] + x * wu, q[i + 1]], slot, [tt(u), tt(u), tt(1)], [.5 + .5 * u] * 2 + [1.], [u, u, 1.], n)
        else: o.quad(q[i] - x * wu, q[i] + x * wu, q[i + 1] + x * wv, q[i + 1] - x * wv, slot, [tt(u), tt(u), tt(v), tt(v)], [.5 + .5 * u, .5 + .5 * u, .5 + .5 * v, .5 + .5 * v], [u, u, v, v], n)
o = T(); [blade(o, i * 2.4 + R.random(), .24 + .26 * R.random(), .022 + .010 * R.random(), .35 + .5 * R.random(), 'grass', (R.normal(0, .10), 0, R.normal(0, .10)), seg=2) for i in range(8)]; G['tuft'] = o
def frond(o, a, l, rise, slot='fern'):
    d, x = V(math.sin(a), 0, math.cos(a)), V(math.cos(a), 0, -math.sin(a)); at = lambda u: d * l * (u - .12 * u * u) + up * (rise * l * (1.9 * u - 1.75 * u * u)); N = 7
    for i in range(N):
        u, v = i / N, (i + 1) / N; m = (u + v) / 2; w = l * .30 * math.sin(math.pi * min(1, (m + .10) ** .75)) ** .9; p, q = at(u), at(v); n = nrm(np.cross(q - p, x)); n = n if n[1] > 0 else -n; tt = .2 + .75 * m
        for e in (-1, 1): tip = at(m) + x * e * w + d * w * .45 - up * w * .16; o.tri([p, q, tip] if e > 0 else [q, p, tip], slot, [tt * .7, tt * .7, min(1, tt + .2)], [.45 + .5 * u, .45 + .5 * v, 1.], [u, v, min(1, m + .15)], nrm(n + x * e * .25))
o = T(); [frond(o, i * .785 + .25 * R.random(), .62 + .34 * R.random(), .55 + .35 * R.random()) for i in range(7)]; [frond(o, i * 2.1 + .4, .42, 1.25) for i in range(3)]; G['fern'] = o
def flower(slot, seed):
    o = T()
    for i in range(5):
        a, r = i * 2.4 + seed, .06 + .24 * R.random(); h = .20 + .26 * R.random(); foot = V(math.sin(a) * r * .5, 0, math.cos(a) * r * .5); top = V(math.sin(a) * r, h, math.cos(a) * r); o.quad(foot + V(-.008, 0, 0), foot + V(.008, 0, 0), top + V(.006, 0, 0), top - V(.006, 0, 0), 'stem', [.2, .2, .7, .7], [.5, .5, 1, 1], [0, 0, h, h], up * 1.)
        tilt = nrm(up + V(math.sin(a), 0, math.cos(a)) * .55); X = nrm(np.cross(tilt, V(.3, .1, .9))); Y = np.cross(tilt, X); s = .068 + .035 * R.random()
        for k in range(5): b = k / 5 * 6.2832; c, l, rr = X * math.cos(b) + Y * math.sin(b), X * math.cos(b - .52) + Y * math.sin(b - .52), X * math.cos(b + .52) + Y * math.sin(b + .52); o.quad(top, top + l * s * .72 + tilt * s * .22, top + c * s * 1.12 + tilt * s * .12, top + rr * s * .72 + tilt * s * .22, slot, [.15, .7, 1, .7], 1., h, tilt)
        for k in range(1): o.tri([top + tilt * s * .25 + (X * math.cos(q) + Y * math.sin(q)) * s * .26 for q in (0, 2.094, 4.19)], 'heart', .8, 1., h, tilt)
    [blade(o, i * 1.26, .15 + .1 * R.random(), .035, .8, 'leaf', seg=2) for i in range(4)]; return o
G['pinks'], G['blues'] = flower('pink', 0), flower('turquoise', 1.3)
def cap(o, x, z, h, r, lean):          # a cut stone on a short thick stem: a six-sided crystal, wide at the shoulder, a frill of ice below it
    foot = V(x, -.10, z); top = V(x + lean[0], h, z + lean[1]); o.tube([foot, (foot + top) / 2 + V(lean[0] * -.2, 0, lean[1] * -.2), top], [r * .56, r * .40, r * .46], 'capStem', 6, (.15, .85), flat=True); ax = nrm(V(lean[0] * 1.6, h + r * .5, lean[1] * 1.6)); X = nrm(np.cross(ax, V(.2, .1, .95))); Y = np.cross(ax, X); n = 6; tw = R.random() * 6
    ring = lambda rr, y, off, w=.10: [top + ax * (y + .05 * math.sin(k * 3.1 + tw)) * r + (X * math.cos((k + off) / n * 6.2832 + tw) + Y * math.sin((k + off) / n * 6.2832 + tw)) * rr * r * (1 + w * math.sin(k * 2.7 + tw * 9)) for k in range(n)]
    A, B, C, E = ring(.46, -.10, 0), ring(1.0, .42, 0), ring(.84, 1.02, 0, .16), ring(.30, 1.62, 0, .5); I = ring(1.0, -.24, .5, .3); tip = sum(E) / n + ax * r * .12
    for k in range(n):
        j = (k + 1) % n; v = R.random() * .26; w = R.random() * .26
        s_ = .5 + .5 * math.sin(k * 2.4 + tw); o.quad(A[k], B[k], B[j], A[j], 'cap', .02 + v * .4); o.quad(B[j], B[k], C[k], C[j], 'cap', [.14 + .5 * s_, .14 + .5 * s_, .26 + .5 * s_ + w, .26 + .5 * s_ + w]); o.quad(C[j], C[k], E[k], E[j], 'cap', [.42 + .4 * s_, .42 + .4 * s_, .70 + v, .70 + v]); o.tri([E[j], E[k], tip], 'cap', .95)
        o.tri([A[j] + ax * r * .1, A[k] + ax * r * .1, I[k]], 'capUnder', [.35, .35, 1.]); o.tri([(A[k] + A[j]) / 2 + ax * r * .1 + (I[k] - top) * .1, A[k] * .6 + I[k] * .4, I[k]], 'capUnder', .8)
o = T(); [cap(o, *q) for q in [(0, 0, .62, .46, (.08, .04)), (.66, .28, .36, .32, (.14, .06)), (-.50, .42, .26, .25, (-.10, .08)), (.10, -.62, .20, .20, (.02, -.09))]]; G['capsA'] = o
o = T(); [cap(o, *q) for q in [(0, 0, .34, .34, (-.05, .05)), (.46, -.22, .20, .24, (.09, -.04)), (-.36, .28, .14, .17, (-.05, .05))]]; G['capsB'] = o
o = T()
for i in range(7):
    a, r = i * 2.4, .05 + .24 * (i / 7) ** .5; h, w = .55 - .05 * i, .085 - .006 * i; d = nrm(up + V(math.sin(a), 0, math.cos(a)) * (.15 + r * 1.5)); X = nrm(np.cross(d, V(.3, .1, .9))); Y = np.cross(d, X); f = V(math.sin(a) * r, -.05, math.cos(a) * r); rg = [f + (X * math.cos(k * 1.2566) + Y * math.sin(k * 1.2566)) * w for k in range(5)]; hg = [q + d * h * .72 for q in rg]; tip = f + d * h
    for k in range(5): j = (k + 1) % 5; v = .25 * R.random(); o.quad(rg[k], rg[j], hg[j], hg[k], 'splinter', [.05, .05, .6 + v, .6 + v], [.6, .6, 1, 1]); o.tri([hg[k], hg[j], tip], 'splinter', .75 + v)
G['splinters'] = o
def strand(o, x, l, z0):
    n = 7; q = [V(x + .05 * math.sin(i * 1.3 + x * 9), -l * i / n, z0 + .04 * math.sin(i * 1.9 + x * 5)) for i in range(n + 1)]; w = V(.009, 0, 0)
    for i in range(n): o.quad(q[i] - w, q[i + 1] - w, q[i + 1] + w, q[i] + w, 'stem', .4, 1., [i / n, (i + 1) / n, (i + 1) / n, i / n], V(0, .3, .95))
    for i in range(int(l * 15)):
        u = (i + R.random()) / (l * 15); p = V(x + .05 * math.sin(u * n * 1.3 + x * 9), -l * u, z0 + .03); s = (.075 + .045 * R.random()) * (1 - .45 * u); e = 1 if i % 2 else -1; a = e * (.5 + .7 * R.random()); d = V(math.sin(a), -math.cos(a) * .8, .22); sd = V(math.cos(a), math.sin(a) * .8, 0); m = nrm(V(math.sin(a) * .3, .45 + .3 * R.random(), .8)); tt = .25 + .7 * R.random()
        o.quad(p, p + d * s * .25 - sd * s * .75, p + d * s * 1.45, p + d * s * .25 + sd * s * .75, 'ivy', [tt * .5, tt, min(1, tt + .2), tt], [.75, 1, 1, 1], u, m)
o = T(); [strand(o, x, l, z) for x, l, z in [(-.32, .75, 0), (-.13, 1.25, .04), (.09, .95, -.02), (.30, 1.5, .03)]]; G['ivy'] = o
def roots(seed):
    o = T(); r = np.random.default_rng(seed)
    for i in range(3):
        a = r.random() * 6.28; p = V(r.normal(0, .12), .25, r.normal(0, .12)); path, rad = [p], [.085 - .012 * i]; d = V(math.sin(a) * .35, -1, math.cos(a) * .35)
        for k in range(5): d = nrm(d + V(r.normal(0, .5), -.35, r.normal(0, .5))); p = p + d * (.34 - .03 * i); path.append(p); rad.append(max(.006, rad[0] * (1 - (k + 1) / 5.2)))
        o.tube(path, rad, 'root', 4, (.15, .85), .5)
        for k in (2, 3): q = [path[k]]; dd = V(r.normal(0, 1), -.5, r.normal(0, 1)); [q.append(q[-1] + nrm(dd + V(r.normal(0, .4), -.3 * j, r.normal(0, .4))) * .17) for j in range(3)]; o.tube(q, [.022, .015, .010, .004], 'root', 3, (.2, .8), .6)
    return o
G['rootsA'], G['rootsB'] = roots(3), roots(8)
o = T(); [o.tri(list(t), 'splinter', [.3, .6, 1.]) for a in range(3) for t in [(V(math.cos(a * 2.094) * .3, 0, math.sin(a * 2.094) * .3), V(0, 1, 0), V(math.cos(a * 2.094 + 2.094) * .3, 0, math.sin(a * 2.094 + 2.094) * .3)), (V(math.cos(a * 2.094 + 2.094) * .3, 0, math.sin(a * 2.094 + 2.094) * .3), V(0, -1, 0), V(math.cos(a * 2.094) * .3, 0, math.sin(a * 2.094) * .3))]]; G['sliver'] = o
# ---- things that stand in one place only, in the land's own meters: old frames that hold the roof, a broken hand cart, a coil of rope
C = {c['id']: dict(np.load(f"{D}/{c['id']}.npz")) for c in json.load(open(D + '/caves.json'))}; o = T(); fl = {}
from caves_at import room_at
for m, (x, z, dx, dz, f, ha, H) in enumerate(C['cave']['fr']):
    X = V(-dz, 0, dx); Z = V(dx, 0, dz); c = V(x, f, z); b, t = ha + .24, H + .30; bad = m == 2
    for e in (-1, 1): o.beam(c + X * e * (b + .04) - up * .35, c + X * e * (b - .04) + up * (t - .1), .34, .34); o.beam(c + X * e * (b - .02) + up * (t - 1.35), c + X * e * (b - 1.0) + up * (t + .02), .17, .19) if not (bad and e > 0) else None
    if not bad: o.beam(c - X * (b + .42) + up * t, c + X * (b + .36) + up * (t + .05), .36, .38)
    else:          # this one has broken: one half still lies on its post, the other has dropped at the crack and leans on the wall
        o.beam(c - X * (b + .42) + up * t, c - X * .5 + up * (t - .38), .36, .38); o.beam(c + X * (b + .1) + up * (t - 1.2), c + X * .1 + up * (t + .1), .33, .36)
        for q in range(5): o.beam(c - X * (.5 - .02 * q) + up * (t - .50 + .06 * q) + Z * (.13 - .065 * q), c - X * (.28 - .05 * (q % 3)) + up * (t - .56 + .07 * q) + Z * (.15 - .07 * q), .05, .05, 'woodCut')
    for e in (-.62, .62): o.beam(c + Z * e * .9 - X * (b * .78) + up * (H + .42), c + Z * e * .9 + X * (b * .7) + up * (H + .46), .24, .07, 'wood')          # boards against falling stones
cx, cz = -127.6, -18.0; f = room_at(C['cave'], cx, cz, D)[1]
def cart(o, at, yaw):
    c, s = math.cos(yaw), math.sin(yaw); W = lambda x, y, z: V(at[0] + x * c + z * s, at[1] + y, at[2] - x * s + z * c); tip = lambda x, y, z: W(x, y * .97 - x * .20, z)          # one wheel is off, it lies on its side
    for i in range(6): o.beam(tip(-.95, .56, -.50 + i * .2), tip(.95 - .3 * (i == 4), .56, -.50 + i * .2), .18, .05)
    for z in (-.60, .60):
        for y in (.66, .86): o.beam(tip(-.95, y, z), tip(.95 if y < .8 or z < 0 else .15, y, z), .05, .17)
        for x in (-.85, 0, .85): o.beam(tip(x, .50, z * 1.05), tip(x, 1.0, z * 1.05), .07, .07)
    for z in (-.42, .42): o.beam(tip(-.9, .47, z), tip(2.0, .52, z * .9), .08, .08)
    o.beam(tip(.1, .42, -.86), tip(.1, .42, .86), .10, .10)
    def wheel(P):
        ring = [P(math.cos(k / 14 * 6.2832) * .44, math.sin(k / 14 * 6.2832) * .44) for k in range(15)]; ring_ = [P(math.cos(k / 14 * 6.2832) * .485, math.sin(k / 14 * 6.2832) * .485) for k in range(15)]; o.tube(ring, .055, 'wood', 5); o.tube(ring_, .026, 'rust', 4)
        for k in range(6): o.tube([P(0, 0), P(math.cos(k * 1.047) * .43, math.sin(k * 1.047) * .43)], .032, 'wood', 4)
        o.tube([P(0, 0), P(.001, 0) + (P(0, 0) - P(0, 0)), ], .08, 'iron', 6) if False else None
    wheel(lambda a, b: tip(.1 + a, .42 + b, -.80)); wheel(lambda a, b: W(-1.55 + a * .97, .10 + a * .16 + b * .0 + .02, .55 + b))
cart(o, (cx, f, cz), .55)
rx, rz = -129.6, -16.9; ry = room_at(C['cave'], rx, rz, D)[1]
for i in range(4): o.tube([V(rx + math.cos(k / 12 * 6.2832) * (.34 - .02 * i), ry + .06 + .075 * i + .01 * math.sin(k), rz + math.sin(k / 12 * 6.2832) * (.34 - .02 * i)) for k in range(13)], .042, 'rope', 5)
o.tube([V(rx + .34, ry + .06, rz), V(rx + .7, ry + .05, rz + .12), V(rx + 1.0, ry + .05, rz - .1), V(rx + 1.3, ry + .05, rz + .05)], .042, 'rope', 5); G['old'] = o
json.dump({k: v.out() for k, v in G.items()}, open(D + '/things.json', 'w')); print({k: len(v.f) // 3 for k, v in G.items()})
# ---- where everything grows: only where it is out of the way, or so low and soft that one walks through it
out = {}
for c in json.load(open(D + '/caves.json')):
    id, d = c['id'], C[c['id']]; P, N, K, S = d['P'], d['N'], d['K'], d['S']; u = d['used']; fresh = {}; Q2, K2, RM = d['P2'], d['K2'], d['R2']; F2 = d['F2']; tree = {}
    def put(kind, p, yaw, s, k, gap, tilt=0, lean=0):
        L = tree.setdefault(gap[0], {}); g2 = 2.2; cell = tuple(int(math.floor(q / g2)) for q in p)
        for ax in range(-1, 2):
            for ay in range(-1, 2):
                for az in range(-1, 2):
                    for q in L.get((cell[0] + ax, cell[1] + ay, cell[2] + az), ()):
                        if (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2 < gap[1] ** 2: return False
        L.setdefault(cell, []).append(p); fresh.setdefault(kind, []).append([round(float(v), 2) for v in (*p, yaw % 6.2832, s, k[0], k[2], k[3], tilt, lean)]); return True
    def floors(n):          # random spots on the floor with their light, room and height
        A, B, Cc = Q2[F2[:, 0]], Q2[F2[:, 1]], Q2[F2[:, 2]]; ar = np.linalg.norm(np.cross(B - A, Cc - A), axis=1); i = R.choice(len(F2), n, p=ar / ar.sum()); a, b = R.random(n), R.random(n); w = a + b > 1; a[w], b[w] = 1 - a[w], 1 - b[w]; mix = lambda M: M[F2[i, 0]] * (1 - a - b)[:, None] + M[F2[i, 1]] * a[:, None] + M[F2[i, 2]] * b[:, None]; return mix(Q2), mix(K2), mix(RM[:, None])[:, 0], mix(d['S2'][:, None])[:, 0]
    nz = {'cave': (-146.4, -34.2, 5.2, 4.4), 'grotto': (72.4, -163.2, 8.6, 7.6), 'hollow': (0, 0, 1, 1)}[id]; wet = lambda p: math.hypot((p[0] - nz[0]) / nz[2], (p[2] - nz[1]) / nz[3])
    slabat = (-98.35, -125.7) if id == 'hollow' else (1e6, 1e6); vol = d['kind']; oo, hh = d['o'], float(d['h'])
    def clear(p, hgt): i, j, k = [int(round((a - b) / hh)) for a, b in zip((p[0], p[1] + hgt, p[2]), oo)]; return 0 <= i < vol.shape[0] and 0 <= j < vol.shape[1] and 0 <= k < vol.shape[2] and vol[i, j, k] > 0
    p, k, rm, sf = floors({'cave': 60000, 'grotto': 60000, 'hollow': 9000}[id]); y = lambda: R.random() * 6.2832
    if id == 'grotto':          # the big caps first, in a loose ring round the hall
        for a, q, r, sm in zip(p, k, rm, sf):
            if a[0] < 103 and -1.6 < r < .30 and wet(a) > 1.0 and clear(a, 1.2) and math.hypot(a[0] - 85.4, a[2] + 148.4) > 10: put('capsA', a, y(), 1.0 + .9 * R.random() ** 1.6, q, ('cap', 2.5))
    for a, q, r, sm in zip(p, k, rm, sf):
        if sm < -1.1 or math.hypot(a[0] - slabat[0], a[2] - slabat[1]) < 2.5: continue
        w = wet(a); lit = min(1, q[2] * 1.4 + q[3] * 1.5); free = clear(a, .5)
        if not free: continue
        if id == 'grotto':
            disc = math.hypot(a[0] - 85.4, a[2] + 148.4); hall = a[0] < 104
            if (w < .9 and r < .4) or disc < 9.9: continue
            if hall and (r < .45) and R.random() < .12 and put('capsB', a, y(), .7 + .7 * R.random(), q, ('cap', 1.6)): continue
            if hall and w < 1.15 and r < .33 and R.random() < .7 and put('splinters', a, y(), .7 + .9 * R.random(), q, ('cap', 1.0)): continue
            if r < .3 and R.random() < .12 and put('fern', a, y(), .7 + .6 * R.random(), q, ('fern', 2.4)): continue
            patch = math.sin(a[0] * .9) * math.sin(a[2] * .8 + 1) + .5 * math.sin(a[0] * .37 + a[2] * .5)
            if hall and patch > .35 and (w > 1.1 or r > 1.8) and put('pinks' if R.random() < .5 else 'blues', a, y(), .8 + .7 * R.random(), q, ('fl', .70)): continue
            if R.random() < (.55 if hall else .16): (w > 1.12 or r > 1.4) and put('tuft', a, y(), 1.05 + .8 * R.random(), q, ('tuft', .70 if hall else 1.1))
        elif id == 'cave':
            if w < .95: continue
            if lit > .30 and sm > -1.6 and R.random() < lit and put('tuft', a, y(), .7 + .8 * R.random() * lit, q, ('tuft', .36 if q[3] > .3 else .42)): pass
            if (q[3] > .30 or q[2] > .4) and r < .35 and R.random() < .10: put('fern', a, y(), .7 + .6 * R.random(), q, ('fern', 1.3))
            if q[3] > .45 and R.random() < .05: put('pinks', a, y(), .8 + .5 * R.random(), q, ('fl', .8))
        else:
            if r < .32 and R.random() < .3 and put('fern', a, y(), .7 + .75 * R.random(), q, ('fern', 1.35)): continue
            if r < 1.6 and R.random() < .5: put('tuft', a, y(), .6 + .6 * R.random(), q, ('tuft', .40))
    # on ledges, on the roof, round the mouths
    v = R.permutation(u)[:90000]
    for i in v:
        p, n, k, s = P[i], N[i], K[i], S[i]
        if math.hypot(p[0] - slabat[0], p[2] - slabat[1]) < 1.8 and p[1] < 47: continue
        yaw = math.atan2(n[0], n[2]); r, fy, ro, ha, hill = d['G'][i]; h = p[1] - fy if d['inside'][i] else 9
        edge = -3 < s < 2.0
        if edge and n[1] < .1 and h > 3.0 and s < .9 and R.random() < .4: put('ivy', p + n * .05, yaw, 1.0 + .9 * R.random(), k, ('ivy', .72)); continue
        if edge and n[1] > .55 and R.random() < .5 and h > .4: put('tuft', p, y(), .8 + .9 * R.random(), k, ('tuft', .30)); continue
        if edge and n[1] > .5 and h > .8 and s < .5 and R.random() < .06: put('fern', p, y(), .7 + .5 * R.random(), k, ('fern', 1.2)); continue
        if s < 3 and s > -20: continue
        if id == 'cave':
            al = d['al'][i]
            if n[1] < -.45 and (150 < al < 262 or 20 < al < 70) and r > .4 and r < ha * .72 and h < 9 and R.random() < .05: put('rootsA' if R.random() < .5 else 'rootsB', p - n * .1, y(), .75 + .55 * R.random(), k, ('root', 2.6)); continue
            if n[1] > .72 and k[3] > .30 and h > .3 and R.random() < .4: put('fern' if R.random() < .25 else 'tuft', p, y(), .8 + .6 * R.random(), k, ('tuft', .5)); continue
            if h > 12.5 and k[3] > .5 and n[1] < .2 and R.random() < .5: put('ivy', p + n * .05, yaw, 1.4 + 1.6 * R.random(), k, ('ivy', .7)); continue
        if id == 'grotto':
            hall = p[0] < 103
            if hall and n[1] > .74 and h > .5 and h < 8 and R.random() < .10 and put('capsB', p, y(), .7 + .6 * R.random(), k, ('cap', 1.7)): continue
            if n[1] > .6 and h > .3 and R.random() < .30: put('tuft', p, y(), .9 + .8 * R.random(), k, ('tuft', .7)); continue
            if hall and h > 12.8 and k[3] > .4 and n[1] < .2: put('ivy', p + n * .05, yaw, 1.8 + 2.4 * R.random(), k, ('ivy', 1.1)); continue
            if hall and n[1] < .05 and n[1] > -.5 and 3.5 < h < 9 and R.random() < .03: put('ivy', p + n * .05, yaw, 1.2 + 1.2 * R.random(), k, ('ivy', 3.8)); continue
        if id == 'hollow':
            if n[1] > .55 and h > .3 and R.random() < .35: put('fern' if R.random() < .12 else 'tuft', p, y(), .7 + .6 * R.random(), k, ('tuft', .55)); continue
            if n[1] < .0 and h > 3 and R.random() < .06: put('ivy', p + n * .05, yaw, .8 + .8 * R.random(), k, ('ivy', 1.9)); continue
    out[id] = fresh; print(id, {k: len(v) for k, v in fresh.items()}, 'triangles', sum(len(v) * len(G[k].f) // 3 for k, v in fresh.items()))
js = '// What grows in the three caves, worked out by tools/atelier/newvale/caveThings.py (don\'t edit by hand). Every line: x, y, z, turned by, size, then its light: open, day, under the crack; last two free.\nexport const CAVEPLANTS = {\n' + ''.join(f"  {i}: {{\n" + ''.join(f"    {k}: [{','.join('[' + ','.join(f'{x:g}' for x in q[:8]) + ']' for q in L)}],\n" for k, L in f.items()) + '  },\n' for i, f in out.items()) + '};\n'
js = js.replace('; last two free', ''); open(os.path.join(HERE, '../../../js/data/land/newvale/cavePlants.js'), 'w').write(js); print(len(js) // 1024, 'KB')
