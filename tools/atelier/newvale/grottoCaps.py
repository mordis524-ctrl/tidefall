# The mushrooms of the grotto and the water that comes down over the five giant ones. After caves.py, before cavesPack.mjs:
#   node tools/atelier/newvale/caveShape.mjs /tmp/caves && python3 tools/atelier/newvale/caves.py /tmp/caves grotto && python3 tools/atelier/newvale/grottoCaps.py /tmp/caves && ONLY=grotto node tools/atelier/newvale/cavesPack.mjs /tmp/caves        (one minute)
# Writes the shapes to <folder>/grottoThings.json (they end up in grotto.glb) and where everything stands to js/data/land/newvale/grottoCaps.js.
# Corners of a mushroom: red = soft shade, green = which part (cap, gills, stem, ring), blue = where on it (middle to rim, foot to head), alpha = how much it sways. uv = once around, and 1 on the small ones (their gills are only painted).
# Corners of the water: red = 0 at its edges, green = falling, blue = 1 where it lands, alpha = dice. uv = meters across / 16, seconds on its way / 8.
import numpy as np, json, sys, math, os
D = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); R = np.random.default_rng(7); TAU = 6.283185
V = lambda *a: np.array(a, float); nrm = lambda v: v / max(1e-9, np.linalg.norm(v)); UP = V(0, 1, 0); CAP, GILL, STEM, RING = 0, 1, 2, 3
class Mesh:
    def __init__(s): s.p, s.k, s.u, s.f, s.g = [], [], [], [], []          # g = smoothing group: corners of one group share their normals
    def grid(s, P, K, U, flip=False):          # P: rows x columns x 3
        b, (m, n) = len(s.p), P.shape[:2]; s.p += list(P.reshape(-1, 3)); s.k += list(K.reshape(-1, 4)); s.u += list(U.reshape(-1, 2)); q = b + np.arange(m * n).reshape(m, n)
        a, c, d, e = q[:-1, :-1].ravel(), q[:-1, 1:].ravel(), q[1:, :-1].ravel(), q[1:, 1:].ravel(); F = np.r_[np.c_[a, d, c], np.c_[c, d, e]]; F = F[:, ::-1] if flip else F; s.f += list(F)
    def out(s):
        P, F, K, U = np.array(s.p), np.array(s.f), np.array(s.k), np.array(s.u); ar = np.linalg.norm(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]), axis=1); F = F[ar > 1e-7]
        n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); key = np.c_[np.round(P * 4000), np.round(K[:, 1] * 255)].astype('i8'); _, w = np.unique(key, axis=0, return_inverse=True); w = w.ravel(); N = np.zeros((w.max() + 1, 3))
        for e in range(3): np.add.at(N, w[F[:, e]], n)
        N = N[w]; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); used = np.unique(F); re = np.zeros(len(P), int); re[used] = np.arange(len(used)); return dict(p=P[used].round(4).ravel().tolist(), n=N[used].round(3).ravel().tolist(), k=np.clip(K[used], 0, 1).round(4).ravel().tolist(), u=np.clip(U[used], 0, 1).round(5).ravel().tolist(), f=re[F].ravel().tolist())
part = lambda i: (i * 8 + 4) / 255
# ---- the outline of a cap, middle to lip: how far out (0 to 1), how high (in radii). Four builds
def outline(build, s):
    if build == 'parasol': r = np.sin(s * math.pi / 2); y = .46 * (1 - r ** 2.3) - .13 * r ** 9 + .07 * np.exp(-(s / .20) ** 2)          # wide, a soft boss in the middle, the edge hangs a little
    elif build == 'button': r = np.sin(s * math.pi / 2 * 1.22) / math.sin(math.pi / 2 * 1.0); y = .74 * np.cos(s * math.pi / 2 * 1.16)          # plump, the edge rolls in
    elif build == 'bonnet': r = .30 * np.sin(np.minimum(1, s * 2.2) * math.pi / 2) + .70 * s ** 1.9; y = 1.42 * (1 - s ** 1.55) - .10 * s ** 6 + .02          # a tall soft bell that flares at the rim
    else: r = np.sin(s * math.pi / 2); y = .40 * np.cos(s * math.pi / 2) ** .9 - .12 * s ** 7
    return r, y
LIFT = {'parasol': .02, 'button': -.06, 'bonnet': -1.00, 'shelf': 0}; DEEP = {'parasol': .17, 'button': .30, 'bonnet': .72, 'shelf': .16}
INTO = lambda build: float(outline(build, np.array(1.))[1]) + DEEP[build] + LIFT[build] + .05          # how far (in radii) the stem has to run up into the cap so no gap shows
WAVE = lambda a, s, q: (1 + s ** 2 * (.045 * np.sin(2 * a + q) + .035 * np.sin(3 * a + q * 2.3) + .014 * np.sin(7 * a + q * 5)), -s ** 3 * (.030 * np.sin(3 * a + q * 1.7) + .026 * np.sin(5 * a + q * 3.1)))
def cap(o, at, axis, R_, build, q, seg=16, top=6, low=3, sway=0., hub=.16, half=False, lines=True):
    """at = the head of the stem, axis = where the cap looks. hub = how thick the stem is up there (in radii)"""
    X = nrm(np.cross(axis, V(.21, .13, .95))); Z = np.cross(X, axis); at = np.array(at, float); a = np.linspace(0, TAU, seg + 1); s = np.linspace(0, 1, top + 1) ** .85
    if half: X, Z = half; a = np.linspace(-.06, math.pi + .06, seg + 1)
    r, y = outline(build, s); S, A = np.meshgrid(s, a, indexing='ij'); wr, wy = WAVE(A, S, q); lift = LIFT[build]
    put = lambda rr, yy: at + R_ * (rr[..., None] * (np.cos(A2)[..., None] * X + np.sin(A2)[..., None] * Z) + (yy + lift)[..., None] * axis)
    A2 = A; P = put(r[:, None] * wr, y[:, None] + wy); K = np.stack([np.full(S.shape, 1.), np.full(S.shape, part(CAP)), S, np.full(S.shape, sway)], -1); U = np.stack([(A % (TAU + 1e-6)) / TAU, np.full(S.shape, 0. if lines else 1.)], -1); o.grid(P, K, U)
    # below: a soft round lip, then the gills up to the stem
    e = np.linspace(0, 1, low + 1); re, ye = r[-1], y[-1]; deep = DEEP[build]; rr = re * (1 - e * (1 - hub / re)); yy = ye - .035 * np.sin(np.minimum(1, e * 6) * math.pi) + deep * np.sin(e * math.pi / 2) ** (1.25 if build != 'bonnet' else .8)
    S, A2 = np.meshgrid(e, a, indexing='ij'); wr, wy = WAVE(A2, 1 - S * .9, q); K = np.stack([1 - .55 * S, np.full(S.shape, part(GILL)), 1 - S, np.full(S.shape, sway)], -1); U = np.stack([A2 / TAU % (1 + 1e-6), np.full(S.shape, 0. if lines else 1.)], -1); o.grid(put(rr[:, None] * wr, yy[:, None] + wy), K, U, flip=True)
    return lambda ang, k=1.: put_at(at, X, Z, axis, R_, build, q, ang, k, lift)
def put_at(at, X, Z, axis, R_, build, q, ang, k, lift):          # a spot on the cap's skin, for the water
    r, y = outline(build, np.array(k)); wr, wy = WAVE(ang, k, q); return at + R_ * (r * wr * (math.cos(ang) * X + math.sin(ang) * Z) + (y + wy + lift) * axis)
def fins(o, at, axis, R_, q, n, hub, sway=0.):          # real gills for the big ones: thin leaves that hang below the cap
    X = nrm(np.cross(axis, V(.21, .13, .95))); Z = np.cross(X, axis); r1, y1 = [float(v) for v in outline('parasol', np.array(1.))]
    for i in range(n):
        a = TAU * (i + .5) / n; e = np.array([.26, .48, .76, 1.]) if i % 2 == 0 else np.array([.26, .37, .50, .64]); rr = r1 * (1 - e * (1 - hub / r1)); yy = y1 + .17 * np.sin(e * math.pi / 2) ** 1.25; wr, wy = WAVE(a, 1 - e * .9, q); d = math.cos(a) * X + math.sin(a) * Z; hang = .060 * np.sin((e - .26) / .74 * math.pi * .93)
        P = np.stack([at + R_ * ((rr * wr)[:, None] * d + (yy + wy + .03)[:, None] * axis), at + R_ * ((rr * wr)[:, None] * d + (yy + wy + .02 - hang)[:, None] * axis)]); K = np.zeros((2, 4, 4)); K[0] = np.c_[np.full(4, .35), np.full(4, part(RING)), 1 - e, np.full(4, sway)]; K[1] = np.c_[np.full(4, 1.), np.full(4, part(RING)), 1 - e, np.full(4, sway)]; o.grid(P, K, np.zeros((2, 4, 2)))
def stem(o, path, rad, sides=8, sway=0., foot=1.35, dark=.0):          # a bent stalk, thicker at the foot. path = 3 to 4 spots, smoothed
    P = np.array(path, float); n = 3 if sides < 4 else 5 if sides < 8 else 8 if sides < 14 else 16; t = np.linspace(0, 1, n); k = len(P) - 1; B = [math.comb(k, i) * t ** i * (1 - t) ** (k - i) for i in range(k + 1)]; C = sum(b[:, None] * p for b, p in zip(B, P)); G = np.gradient(C, axis=0); a = np.linspace(0, TAU, sides + 1); X = nrm(np.cross(G[0], V(.31, .2, .93))); rows = []
    for i in range(n): d = nrm(G[i]); X = nrm(X - d * X.dot(d)); Y = np.cross(d, X); r = rad * (1 + (foot - 1) * (1 - t[i]) ** 2.2 + .30 * max(0, t[i] - .82) / .18); rows.append(C[i] + r * (1 + (.05 * np.sin(3 * a + i * .9) if sides > 9 else 0))[..., None] * (np.cos(a)[:, None] * X + np.sin(a)[:, None] * Y) if sides > 9 else C[i] + r * (np.cos(a)[:, None] * X + np.sin(a)[:, None] * Y))
    T_, A_ = np.meshgrid(t, a, indexing='ij'); o.grid(np.array(rows), np.stack([.45 + .55 * np.minimum(1, T_ * 3), np.full(T_.shape, part(STEM)), T_, sway * T_ ** 1.6], -1), np.stack([A_ / TAU, np.zeros(T_.shape)], -1), flip=True); return C[-1], nrm(G[-1])
def bent(o, foot, head, bow, rad, sides, sway=0., foot_=1.35):          # from foot to head with a bow to the side; arrives nearly upright
    a, b = V(*foot), V(*head); m = (a + b) / 2; return stem(o, [a, V(a[0], m[1], a[2]) + V(*bow), V(b[0], m[1] + (b[1] - a[1]) * .22, b[2]) + V(*bow) * .35, b], rad, sides, sway, foot_)
G = {}
def one(o, build, foot, head, bow, r, thick, seg, top, low, sides, lean=.5, sway=0., lines=True, gills=0, hub=None):
    c, d = bent(o, foot, tuple(np.array(head) + UP * r * INTO(build)), bow, thick, sides, sway, 1.9 if build == 'button' and lines else 1.4); c = V(*head); ax = nrm(UP * (1 - lean) + d * lean); h = hub or thick / r * 1.12; cap(o, c, ax, r, build, R.random() * 6, seg, top, low, sway, h, lines=lines); 
    if gills: fins(o, c, ax, r, 0, gills, h, sway)
    return c, ax
# 1 the parasol, taller than the hero, with a small one at its foot  2 the plump ones, in threes  3 bonnets on thin bowed stems  4 shelves on the rock  5 pins, a handful at your feet
o = Mesh(); one(o, 'parasol', (-.25, -.2, 0), (.50, 3.15, .10), (-.95, 0, .22), 1.60, .17, 30, 8, 4, 10, .5, .25); one(o, 'parasol', (.55, -.1, .5), (.98, 1.28, .82), (.22, 0, .25), .62, .085, 18, 5, 3, 7, .6, .3); G['parasol'] = o
o = Mesh(); one(o, 'parasol', (0, -.2, 0), (-.30, 2.25, .22), (.75, 0, -.2), 1.12, .13, 26, 7, 4, 9, .55, .25); one(o, 'parasol', (-.42, -.1, -.35), (-1.02, 1.45, -.62), (-.05, 0, -.3), .70, .095, 20, 6, 3, 8, .6, .3); one(o, 'button', (.45, -.1, .42), (.55, .42, .55), (.04, 0, .03), .27, .085, 12, 4, 2, 6, .5, .1); G['twins'] = o
o = Mesh(); [one(o, 'button', (x, -.12, z), (x + a, h, z + b), (a * -.5, 0, b * -.5), r, r * .27, n, t, 2, 8, .55, .06) for x, z, h, r, a, b, n, t in [(0, 0, .62, .52, .12, .05, 18, 6), (.74, .30, .36, .36, .10, .03, 14, 5), (-.52, .50, .26, .27, -.08, .07, 12, 4), (.16, -.62, .17, .19, .02, -.05, 10, 3)]]; G['buttons'] = o
o = Mesh(); [one(o, 'bonnet', (math.sin(a) * .13, -.1, math.cos(a) * .13), (math.sin(a) * l, h, math.cos(a) * l), (math.sin(a + 1.2) * .16, 0, math.cos(a + 1.2) * .16), r, .026 + .012 * h, 11, 5, 2, 4, .75, .5 + .4 * h) for a, l, h, r in [(0.3, .20, 1.42, .27), (1.9, .46, .96, .22), (4.0, .44, 1.14, .23), (5.3, .62, .52, .16)]]; G['bonnets'] = o
o = Mesh()
for y, r, x, tw in [(0, .62, 0, 0), (.40, .44, .26, .3), (-.36, .40, -.30, -.25)]: c, s_ = math.cos(tw), math.sin(tw); ax = nrm(V(0, 1, .16)); X_ = V(c, 0, s_); cap(o, V(x, y, -.16), ax, r, 'shelf', y * 7 + 1, 11, 4, 2, 0, .10, half=(X_, nrm(np.cross(X_, ax))))
G['shelves'] = o
o = Mesh(); [one(o, 'button' if i % 3 else 'bonnet', (math.sin(i * 2.4) * .05 * i ** .7, -.05, math.cos(i * 2.4) * .05 * i ** .7), (math.sin(i * 2.4) * .085 * i ** .8, .30 - .026 * i, math.cos(i * 2.4) * .085 * i ** .8), (.02, 0, .01), .085 - .007 * i, .014, 7, 3, 1, 3, .6, .3, lines=False) for i in range(5)]; G['pins'] = o
# ---- the five giants. O = the pool, a = to the right and b = towards whoever comes in. [right, near, height of the head, radius, foot (right, near, height), bow, water leaves towards (right, near), half its width in radians]
O, A_, B_ = V(72.4, 0, -163.2), V(.692, 0, -.722), V(.722, 0, .692); at = lambda u, w, y=0.: O + A_ * u + B_ * w + UP * y
GIANT = [(.6, -7.4, 48.0, 3.1, (-3.4, -11.6, 44.6), (.0, -.2), (1.0, .60), .95), (3.7, -5.6, 44.7, 3.6, (9.2, -7.6, 40.8), (.3, .1), (-1.0, .75), .85), (-3.0, -4.3, 41.3, 4.4, (-4.4, -6.8, 34.2), (-2.6, -.3), (1.0, .55), .80), (3.4, -2.9, 38.8, 3.6, (3.6, -4.9, 34.2), (2.2, 0), (-1.0, .60), .78), (-1.3, -1.25, 37.0, 2.45, (-2.2, -2.2, 34.2), (-.7, 0), (.15, 1.0), 1.15)]
g = Mesh(); skin = []; KIN = [0, 1, 2, 0, 1]
for i, (u, w, y, r, (fu, fw, fy), (bu, bw), out_, wide) in enumerate(GIANT):
    n0 = len(g.k); a, b = at(fu, fw, fy), at(u, w, y); m = (a + b) / 2; bow = A_ * bu + B_ * bw; th = .17 * r ** .75 + .10
    top = b + UP * r * INTO('parasol'); c, d = stem(g, [a, a * .35 + b * .65 - UP * (y - fy) * .75, V(b[0], y - .55 * (y - fy), b[2]), top] if i < 2 else [a, V(a[0], fy + .45 * (y - fy), a[2]) + bow, V(b[0], fy + .62 * (y - fy), b[2]) + bow * .5, top], th, 16, 0, 1.55); c = b; lean = nrm(A_ * out_[0] + B_ * out_[1]); ax = nrm(UP + lean * .10 + B_ * .05); hub = th / r * 1.15; q = i * 1.9 + .6
    f = cap(g, c, ax, r, 'parasol', q, 50, 12, 5, 0, hub); fins(g, c, ax, r, q, 64, hub); skin.append(dict(f=f, c=c, ax=ax, r=r, lean=lean, wide=wide, q=q))
    e = np.linspace(0, TAU, 27); X = nrm(np.cross(ax, V(.21, .13, .95))); Z = np.cross(X, ax); rows = [c - ax * r * h_ + (np.cos(e)[:, None] * X + np.sin(e)[:, None] * Z) * r * k_ * (1 + .03 * np.sin(3 * e + i))[:, None] - (ax * r * .018)[None] * np.sin(4 * e + i)[:, None] * (k_ > .14) for h_, k_ in [(.20, hub * .8), (.215, hub * 1.35), (.30, hub * 1.95)]]; K = np.zeros((3, 27, 4)); K[..., 0] = np.array([.6, .85, 1.])[:, None]; K[..., 1] = part(RING); K[..., 2] = np.array([.1, .4, .9])[:, None]; g.grid(np.array(rows), K, np.zeros((3, 27, 2)))          # the soft ring round the stem
    g.k[n0:] = [np.r_[k[:3], KIN[i] * .4] for k in g.k[n0:]]          # a giant doesn't sway: its alpha says which color it wears
G['giants'] = g
# ---- the water. Every sheet runs over a cap from where it lands to the lip, and falls from there until it meets something
POOL = 35.88
def under_(p, skip):          # the highest skin straight below: another cap, or the pool
    best, who = POOL, -1
    for j, s in enumerate(skin):
        if j == skip: continue
        d = p - s['c']; h = math.hypot(d[0], d[2]) / s['r']
        if h < .97: 
            k = math.asin(min(1, h)) / (math.pi / 2); y = s['c'][1] + s['r'] * (float(outline('parasol', np.array(k))[1]) + .02) - (s['ax'][0] * d[0] + s['ax'][2] * d[2]) / s['ax'][1]
            if y < p[1] - .1 and y > best: best, who = y, j
    return best, who
w = Mesh(); hits = []; lips = []; NC = 17
def sheet(cols, wide_m, dice, fade=1.):          # cols: for every column a list of (spot, seconds, falling, landing)
    n = len(cols[0]); P = np.array([[c[i][0] for c in cols] for i in range(n)]); T = np.array([[c[i][1] for c in cols] for i in range(n)]); F_ = np.array([[c[i][2] for c in cols] for i in range(n)]); L = np.array([[c[i][3] for c in cols] for i in range(n)]); m = P.shape[1]; x = np.linspace(-1, 1, m); e = np.minimum(1, (1 - np.abs(x)) * 3.2) * fade
    w.grid(P, np.stack([np.tile(e, (n, 1)), F_, L, np.full(P.shape[:2], dice)], -1), np.stack([np.tile(.5 + x * wide_m / 2 / 16, (n, 1)), T / 8], -1))
def fall(p, vel, t0, skip, rows=11):          # one column in the air
    out, (y, who) = [], under_(p + vel * .45, skip); vy = -.35; h = p[1] - y; T = (vy + math.sqrt(vy * vy + 2 * 9.8 * max(.05, h))) / 9.8
    for i in range(rows): t = T * (i / (rows - 1)) ** .8; out.append((p + vel * t * (1 - .12 * t) + UP * (vy * t - 4.9 * t * t), t0 + t, min(1., .2 + t * 3), max(0., 1 - (T - t) / .16)))
    return out, who, T
def lipfall(i, inward, n, dice, scale=1.):
    s = skin[i]; X = nrm(np.cross(s['ax'], V(.21, .13, .95))); Z = np.cross(X, s['ax']); mid = math.atan2(s['lean'].dot(Z), s['lean'].dot(X)); cols, ends = [], []; src = s['land'] - s['c'] if 'land' in s else V(0, 0, 0); su, sv = src.dot(X) / s['r'], src.dot(Z) / s['r']; sl = min(.72, math.hypot(su, sv)); sa = math.atan2(sv, su)
    for x in np.linspace(-1, 1, n):
        a = mid + x * s['wide'] * scale; c = []; sr, sth = sl * math.cos(sa), sl * math.sin(sa); q0 = (sr + .20 * math.cos(a) - .10 * x * math.sin(a), sth + .20 * math.sin(a) + .10 * x * math.cos(a)); 
        for k in np.linspace(0, 1, 9): e = k ** .9; qx, qz = q0[0] * (1 - e) + math.cos(a) * e, q0[1] * (1 - e) + math.sin(a) * e; rr = min(1., math.hypot(qx, qz)); kk = 1 if k == 1 else math.asin(rr) / (math.pi / 2); c.append((s['f'](math.atan2(qz, qx) if k < 1 else a, kk) + s['ax'] * .055 * (1 - .5 * inward), 1.5 * (1 - .28 * k) * k, 0., 0.))
        rad = nrm(math.cos(a) * X + math.sin(a) * Z); p = s['f'](a, 1.) + rad * (.05 - .22 * inward) - UP * .03 * inward; v = rad * (.95 + .22 * math.sin(x * 5 + i)) * (1 - .4 * inward); f, who, T = fall(p, v, 1.12, i); ends.append((f[-1][0], who)); cols.append((c if not inward else []) + f)
    return cols, ends, s['r'] * s['wide'] * 2 * scale
def torn(cols, ends, wm, dice):          # where its feet stand on two different things the sheet parts
    a = 0; n = len(cols); f = [c[0] for c in cols]
    if len(cols[0]) > 12: sheet([c[:10] for c in cols], wm, dice); cols = [c[9:] for c in cols]          # what lies on the cap stays in one piece
    for b in range(1, n + 1):
        if b == n or ends[b][1] != ends[a][1]:
            if b - a > 1: sheet(cols[a:b], wm * (b - a) / n, dice + .05 * a)
            a = b
# the spring: out of the hole, over its sill, onto the first cap
src = [(u, V(*at(.8 + .95 * u, -10.6, 50.9 - .12 * u * u))) for u in np.linspace(-1, 1, 13)]; cols = []; ends = []
for u, p in src: a = [(p + B_ * d - UP * .05 * d * d, .5 * d, .0, 0.) for d in (-.6, 0., .5, .9)]; f, who, T = fall(a[-1][0], B_ * (1.25 - .25 * u * u) + A_ * .25 * u, .45, -1, 9); cols.append(a + f); ends.append(f[-1][0])
sheet(cols, 2.3, .1); cols = [[(q - B_ * .16 - UP * .02, t, g_, l) for q, t, g_, l in c] for c in cols[1:-1]]; sheet(cols, 2.0, .6); skin[0]['land'] = np.mean(ends, 0); hits.append((ends[0], ends[-1], 0))
for i in range(5):
    cols, ends, wm = lipfall(i, 0, NC, .2 + .13 * i); c2, e2, _ = lipfall(i, 1, 11, .5, .82); torn(c2, e2, wm * .8, .55 + .07 * i); torn(cols, ends, wm, .2 + .13 * i)          # the inner sheet first, it is drawn first
    want = max(set(q for _, q in ends), key=lambda k: sum(1 for _, q in ends if q == k)); E = [p for p, q in ends if q == want]; hits.append((E[0], E[-1], want)); print('cap', i, 'top', round(float((skin[i]['f'](0, 0))[1]), 1), 'lands on', [q for _, q in ends], 'from', round(float(cols[NC // 2][9][0][1]), 1), 'to', round(float(E[len(E) // 2][1]), 2))
    if want >= 0: skin[want]['land'] = np.mean(E, 0)
    lips += [(cols[j][9][0], cols[j][9][0] - cols[j][8][0]) for j in range(1, NC, 3)]
    # single threads round the rest of the edge
    s = skin[i]; X = nrm(np.cross(s['ax'], V(.21, .13, .95))); Z = np.cross(X, s['ax']); mid = math.atan2(s['lean'].dot(Z), s['lean'].dot(X))
    for j in range(5): 
        a = mid + s['wide'] * 1.12 + (TAU - 2 * s['wide'] * 1.12) * (j + .2 + .6 * R.random()) / 5; rad = nrm(math.cos(a) * X + math.sin(a) * Z); side = nrm(np.cross(rad, UP)); b = .08 + .10 * R.random(); p = s['f'](a, 1.) + rad * .02
        if rad.dot(B_) < -.35: continue
        f, _, _ = fall(p, rad * .25, 1.1, i, 7); sheet([[(q + side * b * e_, t, g_, l) for q, t, g_, l in f] for e_ in (-1, 0, 1)], b * 2, .9, .8)
# two veils beside the staircase and a broad one behind it, straight out of the rock: they give the whole bay to the water, and nobody looks for a way behind it
C = dict(np.load(D + '/grotto.npz')); vol = C['kind']; oo, hh = C['o'], float(C['h'])
def free(p): i, j, k = [int(round((a - b) / hh)) for a, b in zip(p, oo)]; return 0 <= i < vol.shape[0] and 0 <= j < vol.shape[1] and 0 <= k < vol.shape[2] and vol[i, j, k] > 0
VEILS = []
for n_, (u0, half, y0) in enumerate([(-5.6, 2.6, 47.6), (6.0, 2.2, 45.6), (-.2, 3.0, 43.0)]):
    for inner in (1, 0):
        cols = []; X_ = np.linspace(-1, 1, 13 if not inner else 9); U_ = u0 + half * X_ * (.78 if inner else 1.); Y_ = y0 - .30 * X_ ** 2; dd = []
        for u, y in zip(U_, Y_):
            d = -4.
            while d > -14 and free(at(u, d, y)): d -= .1
            dd.append(d)
        dd = np.convolve(np.pad(dd, 4, mode='edge'), np.ones(9) / 9, 'valid') - .55          # a smooth sill, not every corner of the rock
        for x, u, y, d in zip(X_, U_, Y_, dd):
            p = at(u, d, y); v = B_ * (1.75 + .35 * math.cos(x * 1.5) - .35 * inner) + A_ * .12 * x; f, _, _ = fall(p, v, .15, -2, 13); cols.append([(p - B_ * .4 + UP * .02, .0, 0., 0.)] + f)
        out_ = np.array([next((t for q, t, _, _ in c if free(q + B_ * .1) and free(q - UP * .3)), .5) for c in cols]); out_ = np.convolve(np.pad(out_, 2, mode='edge'), np.ones(5) / 5, 'valid'); cols = [[(q, max(0., t - e), g_, l) for q, t, g_, l in c] for c, e in zip(cols, out_)]          # its clock starts where it leaves the rock, so it fades in there and no corner of the stone cuts it
        sheet(cols, half * 2 * (.78 if inner else 1.), (.62 if inner else .30) + .06 * n_)
    VEILS.append((cols[0][-1][0], cols[-1][-1][0])); print('veil', n_, 'from', cols[6][0][0].round(1), 'to', cols[6][-1][0].round(1))
G['water'] = w
json.dump({k: v.out() for k, v in G.items()}, open(D + '/grottoThings.json', 'w')); tris = {k: len(v.out()['f']) // 3 for k, v in G.items()}; print(tris)
# ---- is there room for them? how deep any corner of a giant sits in the rock, and whether one reaches into the way
for i, s in enumerate(skin): ring = [s['f'](a, 1.) for a in np.linspace(0, TAU, 48)[:-1]]; print('giant', i, 'rim free', sum(free(p) for p in ring), 'of 47, top free', free(s['f'](0, 0) + UP * .4))
info = next(c for c in json.load(open(D + '/caves.json')) if c['id'] == 'grotto'); RM = np.fromfile(D + '/grotto.f32', 'f4').reshape(5, info['nj'], info['ni'])
def room(x, z): return float(RM[0, int(round((z - info['z0']) / info['step'])), int(round((x - info['x0']) / info['step']))])
print('giants stay out of the way:', round(max(room(*p[[0, 2]]) for s in skin for p in [s['f'](a, 1.) for a in np.linspace(0, TAU, 48)]), 2), '(below .25 = no camera and no hero gets there)')
# ---- where the others stand: in groups, each round a tall one, with small ones in front, and bare floor between the groups
Q2, K2, RM2, F2, S2 = C['P2'], C['K2'], C['R2'], C['F2'], C['S2']; out = {k: [] for k in ('parasol', 'twins', 'buttons', 'bonnets', 'shelves', 'pins')}; taken = []
def floors(n):
    a, b, c = Q2[F2[:, 0]], Q2[F2[:, 1]], Q2[F2[:, 2]]; ar = np.linalg.norm(np.cross(b - a, c - a), axis=1); i = R.choice(len(F2), n, p=ar / ar.sum()); u, v = R.random(n), R.random(n); k = u + v > 1; u[k], v[k] = 1 - u[k], 1 - v[k]; mix = lambda M: M[F2[i, 0]] * (1 - u - v)[:, None] + M[F2[i, 1]] * u[:, None] + M[F2[i, 2]] * v[:, None]; return mix(Q2), mix(K2), mix(RM2[:, None])[:, 0], mix(S2[:, None])[:, 0]
def put(kind, p, yaw, s, k, kin, gap): 
    if any((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2 < (gap + g_) ** 2 / 4 for q, g_ in taken): return False
    taken.append((p, gap)); out[kind].append([round(float(v), 2) for v in (*p, yaw % TAU, s, k[0], k[2], k[3])] + [kin]); return True
wet = lambda p: math.hypot((p[0] - 72.4) / 8.6, (p[2] + 163.2) / 7.6); disc = lambda p: math.hypot(p[0] - 85.4, p[2] + 148.4); hall = lambda p: p[0] < 103.5
view = lambda p: abs((p - O).dot(A_)) < 9 and (p - O).dot(B_) > -9          # what stands between him and the water
P, K, RMs, Sm = floors(90000); toward = lambda p: math.atan2(85.4 - p[0], -148.4 - p[2])
TALL = [(102.6, -135.6, 1.12, 0), (100.6, -151.2, 1.0, 1)] + [(85.4 + 17.2 * math.sin(a), -148.4 + 17.2 * math.cos(a), sc, kn) for a, sc, kn in [(2.55, 1.22, 2), (3.2, .95, 0), (4.72, 1.18, 1), (5.25, 1.0, 0), (5.85, 1.25, 2), (6.5, 1.05, 1), (7.05, 1.15, 0)]]          # two at the opening, the others round the hall
cores = []
for n, (x, z, sc, kin) in enumerate(TALL):
    c = [i for i in np.argsort((P[:, 0] - x) ** 2 + (P[:, 2] - z) ** 2)[:9000] if -2.4 < RMs[i] < .05 and wet(P[i]) > 1.25 and all(free(P[i] + V(math.sin(a) * 1.25 * sc, h * sc, math.cos(a) * 1.25 * sc)) for a in np.arange(0, 6, .8) for h in (1.6, 3.4))]
    if not c: print('no room for the tall one at', x, z); continue
    i = c[0]; kind = 'parasol' if n % 3 != 1 else 'twins'; put(kind, P[i], toward(P[i]) + R.normal(0, .5), sc * (1. if kind == 'parasol' else 1.25), K[i], kin, 2.0); cores.append((P[i], kin)); print('tall', kind, P[i].round(1), 'room', round(float(RMs[i]), 2))
near = lambda p: min(((np.hypot(*(p - q)[[0, 2]]), k) for q, k in cores), key=lambda e: e[0])
for i in range(len(P)):
    p, r = P[i], RMs[i]
    if Sm[i] < 1.5 or not free(p + UP * .6): continue
    d, kin = near(p); kin = kin if R.random() < .62 else int(R.integers(3)); f = math.exp(-(d / 3.4) ** 2); w_ = wet(p)
    if hall(p):
        if disc(p) < 10.2 or w_ < 1.0 and r > -.6: continue
        bank = 1.02 < w_ < 1.5
        if -1.9 < r < .28 and free(p + UP * 1.4):
            if R.random() < .30 * f + .025 + .05 * bank and put('buttons', p, R.random() * 6.28, .75 + 1.0 * R.random() ** 1.7, K[i], kin, 1.7): continue
            if R.random() < .22 * f + .02 + .06 * bank and put('bonnets', p, R.random() * 6.28, .75 + .8 * R.random(), K[i], kin, 1.35): continue
        if -1.4 < r < 2.6 and R.random() < (.05 * f + .006 + .02 * bank) * (1 if r < 1.1 else .3): put('pins', p, R.random() * 6.28, .85 + .8 * R.random(), K[i], kin, .85)
    elif p[0] < 128:          # the way in: only small ones, more of them the nearer the hall is
        n = (128 - p[0]) / 25; side = -.8 < r < .5
        if side and R.random() < .05 * n and put('pins', p, R.random() * 6.28, 1.2 + .8 * R.random(), K[i], int(R.integers(3)), 2.1 - .8 * n): continue
        if -.9 < r < .1 and p[0] < 121 and R.random() < .04 * n: put('bonnets', p, R.random() * 6.28, .55 + .3 * R.random(), K[i], int(R.integers(3)), 3.6 - 1.5 * n)
PW, NW, KW, GW = C['P'], C['N'], C['K'], C['G']
for i in R.permutation(C['used'])[:60000]:
    p, n, r, h = PW[i], NW[i], GW[i][0], PW[i][1] - GW[i][1] if C['inside'][i] else PW[i][1] - 36
    if abs(n[1]) > .34 or r > -.25 or not 1.2 < h < 11 or C['S'][i] < 12: continue
    d, kin = near(p); bay = (p - O).dot(B_) < -2 and abs((p - O).dot(A_)) < 7.5
    if hall(p) and h < (15 if bay else 9) and R.random() < .010 + .05 * math.exp(-(d / 3.) ** 2) + .02 * bay and free(p + n * .8): put('shelves', p, math.atan2(n[0], n[2]), .8 + 1.0 * R.random() ** 1.5, KW[i], kin if R.random() < .7 else int(R.integers(3)), 3.0 if not bay else 2.6)
    elif not hall(p) and p[0] < 122 and h < 3.4 and R.random() < .012 and free(p + n * .5): put('shelves', p, math.atan2(n[0], n[2]), .45 + .25 * R.random(), KW[i], int(R.integers(3)), 5.0)
# the shore (his walk, Dec 28: "it looks like one can go into the water"): a thick hedge of mushrooms where the hero is stopped, knee high in front of the falls, taller to both sides, and the bank behind the pool filled. Dice of its own, so the rest of the hall stays as it was
RS = np.random.default_rng(11); from scipy.spatial import cKDTree as Tree; TP = Tree(P[:, [0, 2]]); hedge = 0
def ground(u, w): q = at(u, w); d, i = TP.query([q[0], q[2]]); return i if d < .35 else None
def line(u, t):          # where, seen from the hall, there is only so much room left
    for w in np.arange(9., -4., -.05):
        q = at(u, w)
        try: r = room(q[0], q[2])
        except IndexError: r = -99
        if r < t: return w
for u, w, kind, s_, kin in [(-8.4, 1.0, 'twins', 1.1, 1), (-9.6, 1.4, 'twins', 1.0, 0), (7.0, 1.2, 'parasol', .95, 2), (5.6, -1.6, 'twins', 1.1, 1)]:          # the gaps between the falls and the rock
    i = ground(u, w)
    if i is not None and put(kind, P[i], toward(P[i]) + RS.normal(0, .4), s_, K[i], kin, .8): hedge += 1; print('gap closed with', kind, P[i].round(1), 'room', round(float(RMs[i]), 2))
    else: print('no room in the gap at', u, w)
for row, (t, step) in enumerate([(.26, .82), (-.40, 1.15)]):
    u = -11.5 + row * .5
    while u < 9.5:
        w = line(u, t + RS.uniform(-.12, .10)); side = min(1., max(0., (abs(u + .6) - 2.6) / 5.)); u0 = u; u += step * (.75 + .55 * side) * RS.uniform(.85, 1.15)
        if w is None: continue
        i = ground(u0, w)
        if i is None: continue
        big = .98 + .62 * side + .12 * row + RS.uniform(-.22, .24); kin = int(RS.choice([1, 0, 2], p=[.32, .36, .32])); kind = 'bonnets' if RS.random() < .26 + .16 * side else 'buttons'
        hedge += put(kind, P[i] + UP * (.09 * big if kind == 'buttons' else 0), RS.random() * 6.28, big * (.85 if kind == 'bonnets' else 1.), K[i], kin, .30 + .35 * big)
for _ in range(220):          # behind and beside the water
    u, w = RS.uniform(-9, 9), RS.uniform(-9, 0); i = ground(u, w)
    if i is None or wet(P[i]) < .93 or not free(P[i] + UP * 1.2) or P[i][1] < 35.8: continue
    kin = int(RS.integers(3)); kind = 'bonnets' if RS.random() < .4 else 'buttons'; hedge += put(kind, P[i], RS.random() * 6.28, RS.uniform(1.2, 1.9), K[i], kin, 2.1)
print('hedge', hedge)
print({k: len(v) for k, v in out.items()}, 'triangles', sum(len(v) * tris[k] for k, v in out.items()) + tris['giants'] + tris['water'])
# ---- what caveThings.py had put on rock that isn't there any more: gone from the list
from scipy.spatial import cKDTree
f = os.path.join(HERE, '../../../js/data/land/newvale/cavePlants.js'); s = open(f).read(); a, b = s.index('  grotto: {'), s.index('  hollow: {'); T1, T2 = cKDTree(PW[C['used']]), cKDTree(Q2); lines = []; lost = 0
for l in s[a:b].split('\n'):
    if ': [[' not in l: lines.append(l); continue
    k, L = l.strip().rstrip(',').split(': ', 1); L = json.loads(L)
    if k in ('capsA', 'capsB', 'splinters'): continue
    if k == 'tuft' and 'capsA' in s[a:b]: L = [q for i, q in enumerate(L) if i % 5 not in (1, 3)]          # the mushrooms came in, so some of the grass goes
    keep = [q for q in L if min(T1.query(q[:3])[0], T2.query(q[:3])[0] * .6) < .45 and all(math.hypot(q[0] - t[0][0], q[2] - t[0][2]) > .45 or abs(q[1] - t[0][1]) > .8 for t in taken)]; lost += len(L) - len(keep); lines.append(f"    {k}: [{','.join('[' + ','.join(f'{x:g}' for x in q) + ']' for q in keep)}],")
open(f, 'w').write(s[:a] + '\n'.join(lines) + s[b:]); print('old plants without a place:', lost)
r2 = lambda v: [round(float(x), 2) for x in v]
js = "// The mushrooms of the grotto, worked out by tools/atelier/newvale/grottoCaps.py (don't edit by hand). Every line: x, y, z, turned by, size, its light (open, day, under the crack), color (0 lilac, 1 pink, 2 turquoise).\nexport const GROTTOCAPS = {\n" + ''.join(f"  {k}: [{','.join('[' + ','.join(f'{x:g}' for x in q) + ']' for q in L)}],\n" for k, L in out.items()) + '};\n'
js += '// the giants: middle of the head, radius, color. Where water lands: from, to, on which giant (-1 = the pool). Two veils beside them: where their feet are. Where it leaves an edge: spot, way\n' + 'export const GIANTS = ' + json.dumps([r2(q['c']) + [q['r'], KIN[i]] for i, q in enumerate(skin)]).replace(' ', '') + ';\nexport const HITS = ' + json.dumps([[r2(p), r2(q), int(k)] for p, q, k in hits]).replace(' ', '') + ';\nexport const VEILS = ' + json.dumps([[r2(p), r2(q)] for p, q in VEILS]).replace(' ', '') + ';\nexport const LIPS = ' + json.dumps([[r2(p), r2(nrm(d))] for p, d in lips]).replace(' ', '') + ';\n'
open(os.path.join(HERE, '../../../js/data/land/newvale/grottoCaps.js'), 'w').write(js); print(len(js) // 1024, 'KB')
