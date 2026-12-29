"""What Meshy could not make, built here: the tablecloth cape with its napkin rings and chain, five pieces of silverware, seaweed and small barnacles over the holes in his shoulder, a chain around his right cuff, and the anchor.
One picture for all of them (`atlas`): the cape on the left three quarters, plain shaded stripes on the right."""
import numpy as np
from rig import V, M_, S, F0, ss, bones, CAPEN, CAPER, cape_at
from paint import ramp, hexc
STRIPES = dict(silver=('#171b2a', '#3a4352', '#6b7580', '#a7afb0', '#dcdcd2'), iron=('#0d0a13', '#221d25', '#3f3435', '#64534c', '#907d6f'), weed=('#0f1c1c', '#1c302c', '#33493a', '#566749', '#858a62'), shell=('#1f2927', '#475349', '#737a67', '#9d977c', '#c4bb9c'), coral=('#2e2230', '#5d4450', '#8f6b6a', '#bd998a', '#e0cbb2'), gold=('#3a2016', '#7c4d22', '#b9822f', '#e2b552', '#fbe6a4'), wood=('#1f1219', '#45281f', '#74462c', '#a46f42', '#d2a066'), rose=('#2a0c18', '#5a1a2b', '#8a2b3a', '#b7544f', '#dc8f7a'), rust=('#1c1119', '#432329', '#7a4030', '#ad6a3f', '#d6a468'))
NS = list(STRIPES); CW = .75
def suv(name, l): return np.stack([np.full(len(l), CW + (1 - CW) * (NS.index(name) + .5) / len(NS)), 1 - np.clip(l, .02, .98)], 1)

def normals(v, t):
    n = np.zeros_like(v); f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); [np.add.at(n, t[:, k], f) for k in range(3)]; return n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12)
def tube(pts, r, seg=6, closed=False, flat=1.):
    p = np.array(pts, float); n = len(p); r = np.broadcast_to(r, n); T = np.roll(p, -1, 0) - np.roll(p, 1, 0) if closed else np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12
    u = np.cross(T[0], (0, 1., 0)); u = u if np.linalg.norm(u) > .1 else np.cross(T[0], (1., 0, 0)); v = []
    for i in range(n):
        u = u - T[i] * (u @ T[i]); u /= np.linalg.norm(u); w = np.cross(T[i], u); a = np.arange(seg) / seg * 2 * np.pi; v.append(p[i] + r[i] * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * w * flat))
    v = np.vstack(v); t = []
    for i in range(n if closed else n - 1):
        for k in range(seg): a, b = i * seg + k, i * seg + (k + 1) % seg; c, d = (i + 1) % n * seg + k, (i + 1) % n * seg + (k + 1) % seg; t += [(a, b, d), (a, d, c)]
    if not closed:
        for e, o in ((0, 1), (n - 1, -1)): v = np.vstack([v, p[e]]); c = len(v) - 1; t += [((c, e * seg + (k + 1) % seg, e * seg + k) if o > 0 else (c, e * seg + k, e * seg + (k + 1) % seg)) for k in range(seg)]
    return v, np.array(t)
def lathe(prof, seg=10):
    a = np.arange(seg) / seg * 2 * np.pi; v = np.vstack([np.stack([np.cos(a) * r, np.full(seg, h), np.sin(a) * r], 1) for r, h in prof]); t = []
    for i in range(len(prof) - 1):
        for k in range(seg): a_, b = i * seg + k, i * seg + (k + 1) % seg; t += [(a_, a_ + seg, b + seg), (a_, b + seg, b)]
    return v, np.array(t)
def frame(y, z):                       # columns: x, y, z
    y = V(*y); y /= np.linalg.norm(y); z = V(*z); z -= y * (z @ y); z /= np.linalg.norm(z); return np.stack([np.cross(y, z), y, z], 1)
def link(at, d, n, r, w):              # one link of a chain: at, along d, its flat side looks along n
    a = np.arange(10) / 10 * 2 * np.pi; R = frame(d, n); q = np.stack([np.cos(a) * r * .62, np.sin(a) * r, 0 * a], 1); return tube(q @ R.T + at, w, 5, True)
def chain(pts, r, w, twist=90):        # links along a line
    p = np.array(pts, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; n = max(2, int(L[-1] / (r * 1.45))); out = []
    for i in range(n):
        s = (i + .5) / n * L[-1]; at = np.array([np.interp(s, L, p[:, k]) for k in range(3)]); b = np.array([np.interp(min(s + r, L[-1]), L, p[:, k]) for k in range(3)]); a = np.array([np.interp(max(s - r, 0), L, p[:, k]) for k in range(3)]); d = b - a; side = np.cross(d, (0, 0, 1.)); side = side if np.linalg.norm(side) > 1e-4 else V(1, 0, 0); q = frame(d, side); an = np.radians(45 + twist * (i % 2)); out.append(link(at, d, q[:, 2] * np.cos(an) + q[:, 0] * np.sin(an), r, w))
    return out

class Kit:
    def __init__(s): s.v, s.n, s.uv, s.t, s.w, s.o = [], [], [], [], [], 0
    def add(s, vt, stripe, bone, base=.42, up=.30, seed=0):     # shaded by where a face looks and by a little noise, like the painted body
        v, t = vt; n = normals(v, t); r = np.random.default_rng(seed); l = base + up * n[:, 1] + .16 * n[:, 2] + .07 * n[:, 0] + r.normal(0, .035, len(v)); s.put(v, n, suv(stripe, l), t, bone)
    def put(s, v, n, uv, t, bone): s.v.append(v); s.n.append(n); s.uv.append(uv); s.t.append(np.asarray(t) + s.o); s.w.append((len(v), bone)); s.o += len(v)
    def done(s, names):
        W = np.zeros((s.o, len(names))); o = 0
        for n, b in s.w:
            if isinstance(b, str): W[o:o + n, names.index(b)] = 1
            else: W[o:o + n] = b
            o += n
        return dict(v=np.vstack(s.v), n=np.vstack(s.n), uv=np.vstack(s.uv), t=np.vstack(s.t), W=W)

# ---------------------------------------------------------------- the tablecloth
NC, NR = 48, 40
def cape_point(c, r):                  # c 0..1 across (his left to his right), r 0..1 down
    p = cape_at(c, r); a = (c - .5) * 2; f = ss(.05, .7, r); w = 2 * np.pi; fold = (.055 * np.sin(c * w * 4.5 + .6) + .030 * np.sin(c * w * 9.5 + 2)) * f
    q = p + V(np.sin(a * .9) * -.6 * fold, 0, -np.cos(a * .9) * fold); q[0] += .03 * np.cos(c * w * 4.5 + .6) * f; return q
def cape(K, names, m, W0):
    ix = {n: i for i, n in enumerate(names)}; v, uv, W = [], [], []
    for j in range(NR + 1):
        for i in range(NC + 1):
            c, r = i / NC, j / NR; p = cape_point(c, r)
            if j == NR: p = p + V(0, -.030 * abs(np.sin(c * np.pi * 17)) + .0, 0)            # the lace ends in little bows
            v.append(p); uv.append((c * CW * .985 + .004, r * .985 + .005)); w = np.zeros(len(names)); fc = c * (CAPEN - 1); fr = np.clip(r * CAPER - .5, 0, CAPER - 1)
            for a in range(CAPEN):
                for b in range(CAPER): w[ix[f'cape{a}_{b}']] = max(0, 1 - abs(fc - a)) * max(0, 1 - abs(fr - b))
            k = 1 - ss(.0, .06, r); w *= 1 - k; w[ix['chest']] += k; W.append(w)
    v = np.array(v); t = []
    for j in range(NR):
        for i in range(NC): a = j * (NC + 1) + i; b = a + 1; c, d = a + NC + 1, b + NC + 1; t += [(a, b, d), (a, d, c)]
    t = np.array(t); n = normals(v, t); n = n if n[:, 2].mean() < 0 else -n; K.put(v, n, np.array(uv), t, np.array(W))
    # over the shoulders to the napkin rings in front: the cloth lies on him, gathered toward the ring
    from scipy.spatial import cKDTree
    who = (m['part'] == 2) & (m['v'][:, 1] > .17) & (m['v'][:, 1] < .325) & (np.hypot(m['v'][:, 0], m['v'][:, 2]) > .062) & ~((m['v'][:, 1] > .280) & (m['n'][:, 1] < .45)); bv, bn = m['v'][who], m['n'][who]; bw = W0[who]; tree = cKDTree(bv); nu, nt = 17, 17
    for s, k in (('L', 1), ('R', -1)):
        ring = V(k * .070, .262, .076); v, uv, wch, nz = [], [], [], []; wide = .62 if k > 0 else 1.
        for j in range(nt):
            q = j / (nt - 1)
            for i in range(nu):
                u = i / (nu - 1); z_ = u; u = u * (1 - (1 - wide) * ss(0, .45, q)); back = V(k * (.030 + .092 * u), .293 - .030 * u ** 2.2, -.086 + .010 * u); top = V(k * (.062 + .066 * u), .318 - .048 * u ** 1.6, -.012 + .006 * u); front = V(k * (.060 + .052 * u), .285 - .022 * u, .048 - .010 * u); end = ring + V(k * .010 * (u - .5), .006 * (u - .5), -.004)
                p = (1 - q) ** 3 * back + 3 * q * (1 - q) ** 2 * (top * 1.12 - back * .12) + 3 * q * q * (1 - q) * (front * 1.05 - end * .05) + q ** 3 * end
                d, n_i = tree.query(p, 8); wt = 1 / (d + .003); wt /= wt.sum(); c, nn = wt @ bv[n_i], wt @ bn[n_i]; nn /= np.linalg.norm(nn) + 1e-9; h = (p - c) @ nn; p = p + nn * (.009 - h) * (1 - .6 * ss(.85, 1, q)) * ss(-.02, .12, q); nz.append(nn); u = z_
                v.append(M_(*p)); uv.append(((.20 + .30 * u) * CW, .02 + .30 * q)); w = (wt @ bw[n_i]) * .6; w[ix['chest']] += .4; wch.append(w / w.sum())
        # smooth it (his shoulder is full of shells and seams), then lay the gathers in
        g = np.array(v).reshape(nt, nu, 3); keep_ = g.copy(); nzg = np.array(nz).reshape(nt, nu, 3)
        for _ in range(14): a_ = np.pad(g, ((1, 1), (1, 1), (0, 0)), 'edge'); b_ = (a_[:-2, 1:-1] + a_[2:, 1:-1] + a_[1:-1, :-2] + a_[1:-1, 2:]) / 4; g = .45 * g + .55 * b_; g[0], g[-1] = keep_[0], keep_[-1]; nzg = .5 * nzg + .5 * (lambda e: (e[:-2, 1:-1] + e[2:, 1:-1] + e[1:-1, :-2] + e[1:-1, 2:]) / 4)(np.pad(nzg, ((1, 1), (1, 1), (0, 0)), 'edge'))
        nzg /= np.linalg.norm(nzg, axis=-1, keepdims=True) + 1e-9; J_, I_ = np.mgrid[0:nt, 0:nu] / np.array([nt - 1, nu - 1])[:, None, None]; g = g + nzg * ((.018 + .018 * np.sin(I_ * 2 * np.pi * 2.6 + .5 + J_ * 1.2)) * np.sin(np.clip(J_ * 1.12, 0, 1) * np.pi) ** .7 + .012 - .05 * ss(.75, 1, I_) * np.sin(J_ * np.pi))[..., None]
        v = g.reshape(-1, 3); t = []
        for j in range(nt - 1):
            for i in range(nu - 1): a_ = j * nu + i; b_ = a_ + 1; c_, d_ = a_ + nu, b_ + nu; t += [(a_, b_, d_), (a_, d_, c_)]
        t = np.array(t); n = normals(v, t); n = n if (n[:, 1].mean() > 0) else -n; K.put(v, n, np.array(uv), t, np.array(wch))
        c = M_(*ring); d = V(-k * .55, -.62, .35); R = frame(d, (0, 0, 1)); q, t = lathe([(.046, -.046), (.060, -.050), (.066, -.032), (.060, 0), (.066, .032), (.060, .050), (.046, .046), (.046, -.046)], 16); K.add((q @ R.T + c, t), 'silver', 'chest', .30, .30, 3)
    a = np.linspace(-1, 1, 25); K_pts = [M_(-.066 * x_, .254 - .030 * (1 - x_ * x_), .080 + .026 * (1 - x_ * x_)) for x_ in a]
    for i, l in enumerate(chain(K_pts, .036, .0095)): K.add(l, 'iron', 'chest', .50, .28, i)

# ---------------------------------------------------------------- silverware worn like medals: handle up, on a bar
def medal(K, kind, at, R, h, names, bone, seed):
    P_ = lambda m: (m[0] @ R.T + at, m[1]); w = h * .10
    if kind == 'fork':
        K.add(P_(tube([(0, -h * .10, 0), (0, h * .18, .004), (0, h * .44, 0)], [w * .40, w * .30, w * .62], 6, flat=.5)), 'silver', bone, .40, .28, seed); K.add(P_(tube([(0, -h * .08, 0), (0, -h * .17, 0), (0, -h * .23, 0)], [w * .4, w * 1.0, w * 1.05], 8, flat=.34)), 'silver', bone, .40, .28, seed)
        for x in (-.78, -.26, .26, .78): K.add(P_(tube([(x * w, -h * .21, 0), (x * w, -h * .36, .004), (x * w * .94, -h * .5, .002)], [w * .19, w * .17, w * .06], 5)), 'silver', bone, .46, .2, seed)
    if kind == 'knife': K.add(P_(tube([(0, h * .44, 0), (0, h * .16, 0), (0, .0, 0)], [w * .60, w * .42, w * .36], 6, flat=.55)), 'silver', bone, .40, .28, seed); K.add(P_(tube([(0, .0, 0), (w * .08, -h * .10, 0), (w * .1, -h * .36, 0), (-w * .2, -h * .5, 0)], [w * .40, w * .74, w * .70, w * .08], 6, flat=.20)), 'silver', bone, .48, .22, seed)
    if kind == 'spoon': K.add(P_(tube([(0, h * .44, 0), (0, h * .12, .003), (0, -h * .16, 0)], [w * .60, w * .32, w * .34], 6, flat=.55)), 'silver', bone, .40, .28, seed); a = np.linspace(0, np.pi, 8); K.add(P_(tube([(0, -h * .32 + h * .17 * np.cos(q), 0) for q in a], np.maximum(np.sin(a), .06) * w * 1.18, 10, flat=.36)), 'silver', bone, .42, .32, seed)

def build(m, W, names):
    """m = raw model with the crown turned (raw units), W = its weights"""
    from scipy.spatial import cKDTree
    K = Kit(); cape(K, names, m, W); body = np.nonzero(m['part'] == 2)[0]; tree = cKDTree(m['v'][body])
    def on(x, y, z):                    # the cloth next to a place (raw units): place in meters, which way it looks, its bones
        d, i = tree.query((x, y, z), 6); i = body[i]; n = m['n'][i].mean(0); n /= np.linalg.norm(n); return m['v'][i], n, W[i].mean(0)
    from rig import MEDALS
    q = m['v'][body]; nb_ = m['n'][body]; near = (q[:, 0] > .058) & (q[:, 0] < .112) & (abs(q[:, 1] - .19) < .035) & (nb_[:, 2] > .35); A_ = np.c_[q[near][:, 0], q[near][:, 0] ** 2, q[near][:, 1], np.ones(near.sum())]; fit = np.linalg.lstsq(A_, q[near][:, 2], rcond=None)[0]; zz = lambda x, y: fit @ V(x, x * x, y, 1)
    bar = []; mw = sum(on(.0665 + i * .0092, .186, zz(.0665 + i * .0092, .186))[2] for i in range(3)) / 3          # one weight for all of them: they hang from one bar
    for i, kind in enumerate(('fork', 'knife', 'spoon', 'knife', 'fork')):
        x = .0665 + i * .0092; n = V(-(fit[0] + 2 * fit[1] * x), .15, 1); w = mw; R = frame((0, 1, 0), n); at = M_(x, .187, zz(x, .187)) + R[:, 2] * .022; medal(K, kind, at, R, .215, names, w, i); bar.append(at + R @ V(0, .215 * .41, 0))
    bar = np.array(bar); K.add(tube(np.vstack([bar[0] * 1.5 - bar[1] * .5, bar, bar[-1] * 1.5 - bar[-2] * .5]), .0125, 6), 'gold', w, .46, .28, 1)
    # ---- shoulder: weed and small shells over the holes between his barnacles
    r = np.random.default_rng(12); sh = body[(np.hypot((m['v'][body][:, 0] - .128) / .036, (m['v'][body][:, 1] - .225) / .055) < 1)]; pick = r.choice(sh, 40, replace=False)
    for i, a in enumerate(pick):
        p = (m['v'][a] - V(0, F0, 0)) * S; n = m['n'][a]; w = W[a]
        if i < 22:                      # leaves of weed that hang over the cloth
            g = V(r.normal(0, .5), -1, 0) + n * .15; g /= np.linalg.norm(g); L = r.uniform(.08, .17); side = np.cross(g, n); q = [p - n * .004 + n * .010, p + g * L * .4 + n * .030 + side * .012, p + g * L * .75 + n * .020 - side * .010, p + g * L + n * .006]; K.add(tube(q, [.007, .015, .011, .002], 5, flat=.30), 'weed', w, .42 + r.uniform(-.08, .1), .22, i)
        elif i < 26:                    # twigs of coral
            up = n * .8 + V(0, .5, 0); up /= np.linalg.norm(up); 
            for j in range(3): d = up + r.normal(0, .55, 3); d /= np.linalg.norm(d); K.add(tube([p - n * .01, p + d * .035, p + d * r.uniform(.055, .085)], [.010, .008, .003], 5), 'coral', w, .50, .28, i * 7 + j)
        else: s = r.uniform(.022, .036); q, t = lathe([(1.0, -.3), (.86, .45), (.55, .85), (.36, .75), (.22, .25), (.01, .2)], 9); K.add(((q * s) @ frame(n, (0, 0, 1) if abs(n[2]) < .9 else (1, 0, 0)).T + p, t), 'shell', w, .46, .32, i)
    # ---- the anchor's chain, wound twice around his right forearm just above the cuff
    P, _ = bones(); a, b = P['foreR'], P['handR']; d = b - a; d /= np.linalg.norm(d); R = frame(d, (0, 0, 1)); th = np.linspace(0, 4.3 * np.pi, 60); c = a + (b - a) * .50; pts = [c + d * (.075 * t_ / th[-1] - .03) + (R[:, 0] * np.cos(t_) * .150 + R[:, 2] * np.sin(t_) * .152) for t_ in th]
    tw = np.zeros(len(names)); tw[names.index('foreR')] = .5; tw[names.index('twistR')] = .5
    for i, l in enumerate(chain(pts, .042, .0115)): K.add(l, 'iron', tw, .48, .28, i)
    return K.done(names)

# ---------------------------------------------------------------- the picture
def atlas(n=1024):
    from PIL import Image, ImageDraw, ImageFilter; import cv2
    w = int(n * CW); r = np.random.default_rng(7); y, x = np.mgrid[0:n, 0:w] / np.array([n, w])[:, None, None]; noise = lambda s, sd: cv2.resize(np.random.default_rng(sd).random((int(s * 1.33) + 2, s + 2)).astype(np.float32), (w, n), interpolation=cv2.INTER_CUBIC)
    f = ss(.05, .7, y); fold = (np.sin(x * 2 * np.pi * 4.5 + .6 + .25 * np.sin(y * 5)) * .65 + np.sin(x * 2 * np.pi * 9.5 + 2) * .35) * f          # light and shadow of the folds, painted in
    l = .66 + .21 * fold + (noise(9, 1) - .5) * .16 + (noise(40, 2) - .5) * .07 - .10 * ss(.75, 1, y); c = ramp(l, '#4d4250', '#8b7a70', '#c2ad90', '#e8d9b8', '#fbf3dc')
    age = np.clip(noise(6, 3) * 1.6 - .8, 0, 1) * .30 + ss(.80, 1, y) * .25 * noise(12, 4); c = c * (1 - age[..., None]) + c * hexc('#b79a72') * 1.25 * age[..., None]
    ow, oh = int(w), int(n); L = Image.new('L', (ow * 2, oh * 2), 0); D = ImageDraw.Draw(L); W2, H2 = ow * 2, oh * 2; mx, my = int(.055 * W2), int(.080 * H2)                    # ---- the gold border: a vine between two lines, down both sides and along the hem
    def vine(p0, p1, amp, k):
        p0, p1 = np.array(p0, float), np.array(p1, float); d = p1 - p0; ln = np.linalg.norm(d); d /= ln; nn = np.array([-d[1], d[0]]); q = np.linspace(0, 1, int(ln / 4)); m_ = max(2, round(ln / k)); at = lambda t, o: tuple(p0 + d * t * ln + nn * o)
        D.line([at(t, amp * np.sin(t * m_ * 2 * np.pi)) for t in q], fill=255, width=11)
        for i in range(m_ * 2):
            s = 1 if i % 2 == 0 else -1; t0 = (i + .5) / (m_ * 2); cx, cy = at(t0, -s * amp * .15); R = amp * .62; a = np.linspace(0, 1.6 * 2 * np.pi, 34); D.line([(cx + np.cos(b * s + i) * R * (1 - b / 12), cy + np.sin(b * s + i) * R * (1 - b / 12)) for b in a], fill=245, width=8)
            for o in (-.9, .9): ex, ey = at(t0 + .25 / m_, s * amp * o * .5); D.ellipse((ex - 8, ey - 5, ex + 8, ey + 5), fill=230)
        for o in (-1.75, 1.75): D.line([at(0, amp * o), at(1, amp * o)], fill=235, width=8)
    hem = H2 - my - 30; vine((mx + 20, 60), (mx + 20, hem), 20, 118); vine((W2 - mx - 20, 60), (W2 - mx - 20, hem), 20, 118); vine((mx + 20, hem - 22), (W2 - mx - 20, hem - 22), 24, 124)
    for i in range(5):                                                                                       # and a faint wreath in the middle of the cloth
        a = np.linspace(0, 2 * np.pi, 300); R = 150 + 22 * i if i < 2 else 120; q = [(W2 / 2 + np.cos(b) * (R + 14 * np.sin(b * 12 + i * np.pi)), H2 * .56 + np.sin(b) * (R + 14 * np.sin(b * 12 + i * np.pi)) * 1.05) for b in a]; D.line(q, fill=150 if i < 2 else 0, width=5)
    g = np.asarray(L.filter(ImageFilter.GaussianBlur(1.2)).resize((ow, oh), Image.LANCZOS)) / 255.; g = np.clip(g * 1.25, 0, 1) * (1 - .55 * np.clip(noise(30, 5) * 1.6 - .6, 0, 1)); c = c * (1 - g[..., None]) + ramp(l - .10, '#5a3a24', '#9a6a2c', '#d39e3e', '#f3cf72', '#ffeeb0') * g[..., None]
    st = np.zeros((n, w)); fray = (noise(22, 31) - .5) * .9 + (noise(60, 32) - .5) * .55 + (noise(130, 33) - .5) * .3                       # ---- wine that soaked in and ran: ragged edges, thin in the middle, no outline
    for cx, cy, s, run in ((.24, .60, .046, .22), (.72, .42, .030, .16), (.79, .80, .060, .10), (.43, .87, .040, .04), (.56, .20, .016, .12), (.13, .34, .015, .08)):
        d = np.hypot((x - cx) * .8 + .012 * np.sin(y * 31), (y - cy) * .8) / s + fray; st = np.maximum(st, ss(1.05, .35, d) * (.50 + .30 * ss(.25, .95, d)))
        for k in range(4): xx = cx + (k - 1.4) * s * .42 + .004 * np.sin(y * 33 + k * 2); e = cy + run * (1, .55, .8, .35)[k]; wd = s * (.13, .08, .10, .07)[k] * (1 + .5 * noise(40, 60 + k)); st = np.maximum(st, .55 * ss(wd, wd * .25, abs(x - xx)) * ss(cy - s * .3, cy, y) * ss(e, cy, y) ** .6)
        for _ in range(9): a, q, z_ = cx + r.normal(0, s * 2.2), cy + r.normal(0, s * 1.8), r.uniform(.002, .006); st = np.maximum(st, .5 * ss(1.1, .5, np.hypot((x - a) * .8, y - q) / z_))
    wine = ramp(l * .9 - .05, '#2c0a1e', '#561b30', '#833547', '#b0686c'); st = st[..., None]; c = c * (1 - st) + (wine * .75 + c * wine * .6) * st
    # ---- lace along the hem and both edges: dark little holes in rows
    e = np.minimum(np.minimum(x, 1 - x) * w, (1 - y) * n + 10 * np.sin(x * np.pi * 34)) ; band = e < 34; u = np.where((1 - y) * n < np.minimum(x, 1 - x) * w, x * w, y * n); hole = band & (((np.hypot((u % 12) - 6, e - 9) < 3.2)) | (np.hypot(((u + 6) % 12) - 6, e - 19) < 3.0) | (np.hypot((u % 24) - 12, e - 28) < 2.6)); hole = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), .7); edge = (np.abs(e - 34) < 1.6) * .5; k = np.clip(hole * .85 + edge, 0, 1)[..., None]; c = c * (1 - k) + hexc('#5c4a4e') * k
    out = np.zeros((n, n, 3)); out[:, :w] = np.clip(c, 0, 1) ** 1.15 * np.array([.78, .765, .735]); sw = (n - w) / len(NS)
    for i, s in enumerate(NS): a, b = int(w + i * sw), int(w + (i + 1) * sw); out[:, a:b] = ramp(1 - (np.arange(n) + .5) / n, *STRIPES[s])[:, None]
    return Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))

# ---------------------------------------------------------------- his chair: ship's timber, low in the back so his cloth falls over it. Origin under the middle of the seat, he looks along +z
SEATH, BACKZ, BACKY = .98, -.60, 1.86
def chair():
    K = Kit(); C = 'x'; box = lambda x, y, z, a, b, c, s='wood', base=.40, sd=0: K.add(cube(x, y, z, a, b, c), s, C, base, .24, sd)
    def cube(x, y, z, a, b, c, k=.03):
        P_ = np.array([(sx, sy, sz) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)], float); f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; v, t = [], []
        for q in f: o = len(v); v += [P_[i] * V(a, b, c) + V(x, y, z) for i in q]; t += [(o, o + 1, o + 2), (o, o + 2, o + 3)]
        return np.array(v), np.array(t)
    for sx in (-1, 1):
        for z in (-.52, .52): v, t = lathe([(.085, 0), (.105, .05), (.075, .12), (.095, .30), (.070, .55), (.10, .72), (.09, .86)], 9); K.add((v + V(sx * .66, 0, z), t), 'wood', C, .40, .22, 1)
        box(sx * .66, .30, 0, .045, .05, .50, sd=2); v, t = lathe([(.05, .90), (.075, 1.05), (.05, 1.20), (.06, 1.36)], 8); K.add((v + V(sx * .76, 0, .46), t), 'wood', C, .42, .22, 3)
        K.add(tube([(sx * .70, 1.44, -.62), (sx * .80, 1.43, -.15), (sx * .80, 1.41, .30), (sx * .77, 1.36, .60)], [.055, .062, .070, .080], 8, flat=.7), 'wood', C, .46, .26, 4); K.add(lathe_ball(V(sx * .77, 1.36, .66), .105), 'gold', C, .42, .30, 5)
        v, t = lathe([(.075, .86), (.095, 1.0), (.070, 1.25), (.085, 1.60), (.075, 1.80), (.10, 1.86), (.05, 1.93), (.001, 1.97)], 9); K.add((v + V(sx * .66, 0, BACKZ), t), 'wood', C, .42, .22, 6)
    box(0, .30, .0, .62, .04, .05, sd=7); box(0, .86, 0, .76, .055, .62, sd=8); 
    v, t = cube(0, .945, .0, .64, .045, .54); K.add((v, t), 'rose', C, .42, .26, 9)
    a = np.linspace(-1, 1, 9); K.add(tube([(x * .70, BACKY - .06 * x * x + .02, BACKZ - .03 * (1 - x * x)) for x in a], [.075] * 9, 8, flat=.8), 'wood', C, .48, .28, 10)
    for x in np.linspace(-.44, .44, 5): K.add(tube([(x, .90, BACKZ + .02), (x * 1.04, 1.35, BACKZ - .03), (x * 1.06, 1.80, BACKZ - .02)], [.036, .048, .034], 7), 'wood', C, .40, .20, 11)
    return K.done([C])
def lathe_ball(c, r): v, t = lathe([(max(.001, r * np.sin(a)), -r * np.cos(a)) for a in np.linspace(0, np.pi, 7)], 10); return v + c, t

# ---------------------------------------------------------------- the anchor: 1 long, its arms at the top (+y), the ring at the bottom. The game hangs it in his hand
def anchor():
    """returns v, n, uv, t for a picture of its own (`iron`)"""
    ms = []; add = lambda vt: ms.append(vt); a = np.linspace(-1, 1, 25)
    y0, y1 = -.385, .455; add(tube([(0, y, 0) for y in np.linspace(y0, y1, 12)], np.linspace(.0155, .0235, 12), 8))             # the shank, thicker toward the arms
    add(tube([(0, y0 - .010, 0), (0, y0 + .006, 0), (0, y0 + .034, 0), (0, y0 + .046, 0)], [.020, .026, .026, .018], 8))
    b = np.linspace(0, 2 * np.pi, 21)[:-1]; add(tube([(np.cos(q) * .043, y0 - .050 + np.sin(q) * .043, 0) for q in b], .0125, 7, True))                                  # the ring
    arm = lambda s: [(s * (.013 + .185 * np.sin(q * 1.18) ** .92), .475 - .185 * (1 - np.cos(q * 1.18)) * 1.12, 0) for q in np.linspace(0, 1, 13)]
    for s in (1, -1):
        p = np.array(arm(s)); add(tube(p, np.interp(np.linspace(0, 1, 13), [0, .25, .8, 1], [.034, .028, .017, .011]), 8, flat=.72)); e = p[-1]; d = p[-1] - p[-3]; d /= np.linalg.norm(d); nn = np.array([-d[1], d[0], 0]) * s                               # a barbed point: blade, two hooks that look back
        out = lambda k, o, z=0.: e + d * k + nn * o + V(0, 0, z); T = [out(.105, 0), out(.020, .040), out(-.040, .060), out(-.012, .016), out(-.030, 0), out(-.012, -.016), out(-.040, -.058), out(.020, -.038)]
        v = np.array([out(.03, 0, .016), out(.03, 0, -.016)] + T); f = []
        for i in range(8): i0, i1 = 2 + i, 2 + (i + 1) % 8; f += [(0, i0, i1), (1, i1, i0)]
        v = v[np.array(f)].reshape(-1, 3); add((v, np.arange(len(v)).reshape(-1, 3)))
    crown_ = [(0, .505, 0), (.050, .462, 0), (.030, .425, 0), (0, .410, 0), (-.030, .425, 0), (-.050, .462, 0)]; v = np.array([(0, .455, .034), (0, .455, -.034)] + crown_); f = []
    for i in range(6): i0, i1 = 2 + i, 2 + (i + 1) % 6; f += [(0, i0, i1), (1, i1, i0)]
    v = v[np.array(f)].reshape(-1, 3); add((v, np.arange(len(v)).reshape(-1, 3)))
    V_, N, T, o = [], [], [], 0
    for v, t in ms:
        n = normals(v, t); c = v[t].mean(1); g = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); mid = v.mean(0)
        V_.append(v); N.append(n); T.append(t + o); o += len(v)
    v, n, t = np.vstack(V_), np.vstack(N), np.vstack(T); r = np.random.default_rng(5); from scipy.interpolate import RegularGridInterpolator as RG
    # colors by place: old iron, worn bright at the edges, rust in broad patches. Laid out as one texel per corner of a face
    return v, n, t
def anchor_picture(v, n, t, size=512):
    r = np.random.default_rng(6); nf = len(t); g = int(np.ceil(np.sqrt(nf))); c = size // g; im = np.zeros((size, size, 3)); uv = np.zeros((nf * 3, 2)); from paint import cloud
    for f in range(nf):
        x0, y0 = f % g * c, f // g * c; q = v[t[f]]; m = n[t[f]]; yy, xx = np.mgrid[0:c, 0:c]; a, b = np.clip((xx - 1) / (c - 3), 0, 1), np.clip((yy - 1) / (c - 3), 0, 1); k = a + b; a, b = np.where(k > 1, a / np.maximum(k, 1e-6), a), np.where(k > 1, b / np.maximum(k, 1e-6), b); w = np.stack([1 - a - b, a, b], -1); p = w @ q; nn = w @ m; nn /= np.linalg.norm(nn, axis=-1, keepdims=True) + 1e-9
        ns = cloud(p + 5, .021, 1) * .5 + cloud(p + 5, .007, 2) * .3 + cloud(p + 5, .06, 3) * .4; l = .40 + .17 * nn[..., 1] + .12 * abs(nn[..., 2]) + .10 * nn[..., 0] + (ns - .6) * .5; col = ramp(l, '#14121d', '#2e2d3a', '#565560', '#8d8a8a', '#cfc8bb'); ru = ss(.60, .78, cloud(p + 9, .05, 4) * .6 + cloud(p + 9, .013, 5) * .5); col = col * (1 - ru[..., None] * .8) + ramp(l, '#1c1119', '#4a2628', '#84452f', '#b9723f', '#e0ae72') * ru[..., None] * .8; im[y0:y0 + c, x0:x0 + c] = col; uv[f * 3:f * 3 + 3] = [((x0 + 1.5) / size, (y0 + 1.5) / size), ((x0 + c - 1.5) / size, (y0 + 1.5) / size), ((x0 + 1.5) / size, (y0 + c - 1.5) / size)]
    from PIL import Image; return Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)), v[t].reshape(-1, 3), n[t].reshape(-1, 3), uv, np.arange(nf * 3).reshape(-1, 3)
