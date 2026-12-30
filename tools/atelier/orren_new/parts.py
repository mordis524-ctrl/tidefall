"""THE NEW ORREN: what the raw model doesn't have. The real cage (bars that bend, two door leaves, a swing), the dark inside his helmet, his two swords. One small picture for all of it, in rows."""
import numpy as np
from PIL import Image, ImageFilter
from rig import *
N = 512; ROWS = dict(iron=0, ironedge=1, bronze=2, black=3, wood=4, steel=5, bevel=6, leather=7)

def atlas():
    r = np.random.default_rng(5); im = np.zeros((N, N, 3)); h = N // 8
    def noise(sx, sy, k=1.): a = r.random((h, N)); a = np.asarray(Image.fromarray((np.tile(a, (3, 3)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur((sx, sy)) if True else None), float)[h:2 * h, N:2 * N] / 255; a = (a - a.mean()) / (a.std() + 1e-9); return a * k
    y = (np.arange(h)[:, None] + .5) / h; e = np.abs(y - .5) * 2
    def row(n, c): i = ROWS[n] * h; im[i:i + h] = np.clip(c, 0, 1)
    col = lambda c, l: np.array(c)[None, None] * l[..., None]
    row('iron', col((.120, .118, .150), 1 + .07 * noise(5, 4) + .07 * noise(1, 1) - .25 * e ** 4) + col((.16, .10, .07), np.clip(noise(7, 6) - 1.2, 0, 1) * .4))          # dark iron, a little rust
    row('ironedge', col((.30, .30, .36), 1 + .12 * noise(3, 3)))
    row('bronze', col((.50, .355, .205), 1 + .16 * noise(7, 3) - .22 * e ** 3) + col((.30, .22, .10), (e < .22) * .35))
    row('black', np.zeros((h, N, 3)) + .006)
    row('wood', col((.34, .23, .15), 1 + .22 * noise(18, 1)))
    sc = np.zeros((h, N))
    for _ in range(70): a, b, l, g = r.integers(0, N), r.integers(2, h - 2), r.integers(8, 70), r.random(); sc[b, a:a + l] += .5 * g
    row('steel', col((.225, .225, .265), 1 + .10 * noise(22, 3) + .07 * noise(3, 1) + sc * .5 + .22 * (.5 - y)))
    row('bevel', col((.44, .445, .50), 1 + .10 * noise(14, 2) + sc * .4 + .55 * (.55 - y) * 1.0))          # y = 0: the edge itself, bright
    row('leather', col((.115, .085, .088), 1 + .15 * noise(3, 3)) * (1 - .55 * (np.abs(((np.arange(N)[None] + y * 20) % 21) - 10) > 8.4)[..., None]))
    return Image.fromarray((im * 255).astype(np.uint8))
def uv(row, u, v): return np.stack([np.asarray(u, float) % 1.0001, (ROWS[row] + .08 + .84 * np.clip(np.asarray(v, float), 0, 1)) / 8], -1)

class Mesh:
    """every face gets its own corners: hard edges, like the rest of the game's metal"""
    def __init__(s): s.v, s.n, s.uv, s.w = [], [], [], []
    def quad(s, p, row, u=((0, 0), (1, 0), (1, 1), (0, 1)), w=None):
        p = np.asarray(p, float); n = np.cross(p[1] - p[0], p[2] - p[0]) + np.cross(p[2] - p[0], p[3] - p[0]) if len(p) == 4 else np.cross(p[1] - p[0], p[2] - p[0]); l = np.linalg.norm(n)
        if l < 1e-12: return
        n /= l; q = uv(row, [a[0] for a in u], [a[1] for a in u])
        for i in ((0, 1, 2), (0, 2, 3)) if len(p) == 4 else ((0, 1, 2),):
            for k in i: s.v.append(p[k]); s.n.append(n); s.uv.append(q[k]); s.w.append(w[k] if w is not None else {})
    def tube(s, path, side, out, a, b, row='iron', edge='ironedge', w=None, cap=True, ul=1.):
        """a strap along a path. side, out = its two directions at every point, a, b = half its width and thickness"""
        path, side, out = (np.asarray(q, float) for q in (path, side, out)); a = np.broadcast_to(a, len(path)); b = np.broadcast_to(b, len(path)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))] * ul; c = .62          # corners cut a little
        sec = [(-1, -c), (-1, c), (-c, 1), (c, 1), (1, c), (1, -c), (c, -1), (-c, -1)]; R = np.stack([path + side * (a * x)[:, None] + out * (b * y)[:, None] for x, y in sec], 1); m = len(sec)
        for i in range(len(path) - 1):
            for k in range(m):
                k2 = (k + 1) % m; r = edge if k % 2 else row; s.quad([R[i, k], R[i, k2], R[i + 1, k2], R[i + 1, k]], r, ((L[i], 0), (L[i], 1), (L[i + 1], 1), (L[i + 1], 0)), None if w is None else (w[i], w[i], w[i + 1], w[i + 1]))
        if cap:
            for i, o in ((0, 1), (len(path) - 1, -1)):
                for k in range(1, m - 1): s.quad([R[i, 0], R[i, k], R[i, k + 1]][::o], row, ((0, 0), (.1, 1), (.2, 0)), None if w is None else (w[i],) * 3)
    def ball(s, c, r, row, w=None, n=8, m=5, sq=(1, 1, 1), ax=None):
        th = np.linspace(0, np.pi, m); ph = np.linspace(0, 2 * np.pi, n + 1); q = np.stack([np.sin(th)[:, None] * np.cos(ph), np.cos(th)[:, None] * np.ones_like(ph), np.sin(th)[:, None] * np.sin(ph)], -1) * r * np.array(sq)
        if ax is not None: q = q @ np.asarray(ax)
        q = q + c
        for i in range(m - 1):
            for k in range(n): f = [q[i, k], q[i, k + 1], q[i + 1, k + 1], q[i + 1, k]]; f = f if i else f[1:]; f = f if i < m - 2 else f[:3]; s.quad(f, row, ((k / n, i / m), ((k + 1) / n, i / m), ((k + 1) / n, (i + 1) / m), (k / n, (i + 1) / m))[:len(f)], None if w is None else (w,) * len(f))
    def done(s, names=None):
        v, n, q = np.array(s.v), np.array(s.n), np.array(s.uv); key = np.round(np.hstack([v * 2e4, n * 200, q * 4096])).astype(np.int64); _, i, j = np.unique(key, axis=0, return_index=True, return_inverse=True); out = dict(v=v[i], n=n[i], uv=q[i], t=j.ravel().reshape(-1, 3))
        if names is not None:
            ix = {a: b for b, a in enumerate(names)}; W = np.zeros((len(i), len(names)))
            for a, b in enumerate(i):
                for k, x in s.w[b].items(): W[a, ix[k]] = x
            out['W'] = W
        return out

def cage(names):
    m = Mesh(); on = lambda a, y, k=1.: M_v(cage_at(np.asarray(a, float), np.asarray(y, float), k)); leaf = lambda i: 'doorL' if i in (0, 1) else 'doorR' if i in (12, 13) else 'chest'
    def frame(P):                            # the way along a path, and what looks away from the middle of the chest
        d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; o = P - V(0, 0, M_(0, 0, .024)[2]); o[:, 1] = 0; o -= d * (o * d).sum(1)[:, None]; o /= np.linalg.norm(o, axis=1)[:, None]; return np.cross(d, o), o
    ys = np.r_[.100, .125, np.linspace(.150, .256, 11), .275, .297, .315, .331]
    for i in range(BARS):
        P = on(np.full(len(ys), BA(i)), ys, 1.012); sd, o = frame(P); b = np.cos(np.clip((ys - BEND) / .053, -1, 1) * np.pi / 2) ** 2; W = [{leaf(i): 1 - x, f'bar{i}': x} if x > 1e-3 else {leaf(i): 1.} for x in b]
        thick = .023 if i not in (2, 11) else .031; m.tube(P, sd, o, thick, .016, w=W, ul=.35)
    for k, y in enumerate(HOOPS):
        half = .032 if k else .050; dep = .021 if k else .030; ends = np.radians(3.0); hinge = BA(2)
        for a0, a1, b in ((ends, hinge - .03, 'doorL'), (2 * np.pi - hinge + .03, 2 * np.pi - ends, 'doorR'), (hinge - .02, 2 * np.pi - hinge + .02, 'chest')):
            if k in (0, 3) and b != 'chest': b = 'chest'                    # the lowest and the highest hoop stay: only the two in the middle open with the leaves
            a = np.linspace(a0, a1, max(4, int((a1 - a0) / .13))); P = on(a, np.full(len(a), y), 1.035); sd, o = frame(P); m.tube(P, sd, o, half, dep, w=[{b: 1.}] * len(a), ul=.35)
        for i in range(BARS): c = on(BA(i), y, 1.075 if k else 1.085); m.ball(c, .021, 'bronze', {'chest' if k in (0, 3) else leaf(i): 1.}, 6, 3)
        if k in (0, 3): a = np.linspace(-.06, .06, 3); P = on(a, np.full(3, y), 1.035); sd, o = frame(P); m.tube(P, sd, o, half, dep, w=[{'chest': 1.}] * 3)
    # the leaves' lower and upper rail, so that each is a real door
    for s, b in ((1, 'doorL'), (-1, 'doorR')):
        for y in (.122, .283): a = s * np.linspace(np.radians(3), BA(2) - .05, 9); a = a if s > 0 else a[::-1]; P = on(a, np.full(9, y), 1.01); sd, o = frame(P); m.tube(P, sd, o, .017, .014, w=[{b: 1.}] * 9, ul=.35)
        for y in (.140, .185, .268): P = on(np.full(2, s * BA(2)), V(y - .006, y + .006), 1.05); sd, o = frame(P); m.tube(P, sd, o, .040, .030, 'bronze', 'bronze', w=[{'chest': 1.}] * 2)          # hinges
    # the bolt across both leaves, and its lock
    c = M_v(cage_at(0., .254, 1.10)); w = [{'doorL': 1.}] * 2; m.tube([c - V(.115, 0, 0), c + V(.115, 0, 0)], [V(0, 1, 0)] * 2, [V(0, 0, 1)] * 2, .026, .022, 'bronze', 'bronze', w=w); q = c - V(0, .080, -.02)
    m.tube([q - V(0, .042, 0), q + V(0, .038, 0)], [V(1, 0, 0)] * 2, [V(0, 0, 1)] * 2, V(.034, .046), .024, 'iron', 'ironedge', w=w); a = np.linspace(-.3, np.pi + .3, 7); m.tube([q + V(np.cos(x) * .028, .038 + np.sin(x) * .040, 0) for x in a], [V(0, 0, 1)] * 7, [V(np.cos(x), np.sin(x), 0) for x in a], .008, .008, 'ironedge', 'ironedge', w=w[:1] * 7); m.ball(q + V(0, 0, .026), .011, 'black', w[0], 6, 3)
    # floor and ceiling of the cage
    for y, k, up, row in ((.1095, 1.0, 1, 'black'), (.3335, 1.02, -1, 'black')):
        a = np.linspace(0, 2 * np.pi, 29); P = on(a, np.full(29, y), k); c = on(0., y, 0.)
        for i in range(28): m.quad([c, P[i], P[i + 1]][::up], row, ((0, 0), (.1, 1), (.2, 1)), ({'chest': 1.},) * 3); m.quad([c, P[i], P[i + 1]][::-up], row, ((0, 0), (.1, 1), (.2, 1)), ({'chest': 1.},) * 3)
    # the swing: two cords and a rod
    top, low, z = M_(0, .312, .016), M_(0, .266, .016), M_(0, 0, .016)[2]; w = [{'swing': 1.}] * 2
    for x in (-.27, .27): m.tube([V(x * .8, top[1], z), V(x, low[1], z)], [V(1, 0, 0)] * 2, [V(0, 0, 1)] * 2, .007, .007, 'bronze', 'bronze', w=w)
    m.tube([V(-.33, low[1], z), V(.33, low[1], z)], [V(0, 1, 0)] * 2, [V(0, 0, 1)] * 2, .017, .017, 'wood', 'wood', w=w)
    # nothing but dark behind the slit of his helmet
    m.ball(M_(0, .420, .036), .036 * S, 'black', {'head': 1.}, 14, 9, (.98, 1.3, .98))
    q = m.done(names); return q
def M_v(p): return (p - V(0, F0, 0)) * S

# ---------------------------------------------------------------- swords. Made in meters, hand at 0, blade up +Y, edges along X. Then made 1 long and centered, as js/models.js wants it
def blade(m, g, ys, ws, th, ful, f0, f1, clip=0.):
    """ys = heights, ws = half widths there, ful = half width of the glowing channel, from f0 to f1"""
    n = len(ys); tk = th * np.interp(ys, [ys[0], ys[-1]], [1, .55]); fu = np.where((ys >= f0 - 1e-6) & (ys <= f1 + 1e-6), ful, 1e-4) * np.interp(ys, [f0, f1], [1, .55]); fl = np.maximum(ws * .60, fu + .004); fl = np.minimum(fl, ws * .92)
    for i in range(n - 1):
        for s in (1, -1):
            for x in (1, -1):
                e0, e1 = V(x * ws[i], ys[i], 0), V(x * ws[i + 1], ys[i + 1], 0); a0, a1 = V(x * fl[i], ys[i], s * tk[i]), V(x * fl[i + 1], ys[i + 1], s * tk[i + 1]); c0, c1 = V(x * fu[i], ys[i], s * tk[i]), V(x * fu[i + 1], ys[i + 1], s * tk[i + 1]); d0, d1 = V(0, ys[i], s * tk[i] * .35), V(0, ys[i + 1], s * tk[i + 1] * .35); o = 1 if s * x > 0 else -1
                u0, u1 = ys[i] * .3, ys[i + 1] * .3; m.quad([e0, e1, a1, a0][::o], 'bevel', [(u0, 0), (u1, 0), (u1, 1), (u0, 1)][::o]); m.quad([a0, a1, c1, c0][::o], 'steel', [(u0, 0), (u1, 0), (u1, 1), (u0, 1)][::o])
                if fu[i] > .001 or fu[i + 1] > .001: (g if True else m).quad([c0, c1, d1, d0][::o], 'bronze', [(u0, 0), (u1, 0), (u1, 1), (u0, 1)][::o])
def hilt(m, gl, r, wing, thick):
    a = np.linspace(-gl * .52, gl * .52, 7); m.tube([V(0, y, 0) for y in a], [V(1, 0, 0)] * 7, [V(0, 0, 1)] * 7, r * V(.94, 1.04, 1.0, 1.05, 1.0, 1.04, .94), r * .82, 'leather', 'leather', ul=1.2)
    for y in (-gl * .52, gl * .52): m.tube([V(0, y - .022, 0), V(0, y + .022, 0)], [V(1, 0, 0)] * 2, [V(0, 0, 1)] * 2, r * 1.35, r * 1.2, 'bronze', 'bronze')
    # pommel: a little cage, like the one in his chest
    c = V(0, -gl * .52 - .13, 0); m.ball(c, .062, 'black', None, 8, 5)
    for i in range(6): t = np.linspace(-1.35, 1.35, 6); ph = i * np.pi / 3; m.tube([c + V(np.cos(q) * np.cos(ph) * .088, np.sin(q) * .105, np.cos(q) * np.sin(ph) * .088) for q in t], [V(-np.sin(ph), 0, np.cos(ph))] * 6, [V(np.cos(ph), 0, np.sin(ph))] * 6, .012, .009, 'bronze', 'bronze', cap=False)
    m.ball(c - V(0, .118, 0), .030, 'bronze', None, 6, 4)
    # the guard: two horns that sweep up along the blade, a small sun where they meet
    y0 = gl * .52 + .03
    for s in (1, -1):
        for l, up, dn, w in ((1., .62, .07, .050), (.42, 1.15, .0, .030)):
            t = np.linspace(0, 1, 9); P = np.stack([s * (.03 + wing * l * t), y0 + (.02 if l == 1. else .09) + wing * l * up * t ** 2.4 - dn * np.sin(t * np.pi), np.zeros(9)], 1); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; z = np.tile(V(0, 0, 1), (9, 1)); m.tube(P, np.cross(d, z), z, w * np.interp(t, [0, .25, .7, 1], [1.15, .80, .72, .08]), thick * np.interp(t, [0, .7, 1], [1.2, .85, .3]), 'bronze', 'bronze', ul=.6)
    for z in (1, -1): m.ball(V(0, y0 + .065, z * .052), .058, 'bronze', None, 10, 5, (1, 1, .45))
    m.tube([V(0, y0 - .03, 0), V(0, y0 + .17, 0)], [V(1, 0, 0)] * 2, [V(0, 0, 1)] * 2, V(.085, .065), V(.075, .050), 'bronze', 'bronze'); return y0 + .10
def swords():
    out = {}
    m, g = Mesh(), Mesh(); y0 = hilt(m, .52, .050, .46, .034); L = 3.15; ys = y0 + L * V(0, .04, .10, .2, .3, .4, .5, .6, .7, .78, .85, .91, .96, .99, 1.); ws = V(.105, .122, .112, .106, .104, .102, .100, .098, .095, .092, .086, .072, .046, .018, .002); blade(m, g, ys, ws, .034, .030, ys[1], ys[9]); out['long'] = (m.done(), g.done())
    m, g = Mesh(), Mesh(); y0 = hilt(m, .52, .056, .36, .042); L = 2.75; ys = y0 + L * V(0, .05, .12, .25, .40, .55, .70, .82, .90, .945, .985, 1.); ws = V(.135, .158, .148, .150, .160, .176, .196, .214, .222, .218, .150, .060); blade(m, g, ys, ws, .046, .036, ys[1], ys[6]); out['broad'] = (m.done(), g.done())
    res = {}
    for k, (a, b) in out.items():
        lo, hi = a['v'][:, 1].min(), a['v'][:, 1].max(); L = hi - lo
        for q in (a, b): q['v'] = (q['v'] - V(0, (lo + hi) / 2, 0)) / L
        res[k] = dict(body=a, glow=b, length=float(L), grip=float((0 - (lo + hi) / 2) / L))
    return res
