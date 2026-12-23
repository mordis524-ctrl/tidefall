"""THE UNFINISHED's skeleton, his skin and his cape. Model space: Y up, he looks along +Z, +X is his left.
The raw model is slim. BULK makes a walking fortress of it: every bone has a width and a length, and the joints move along with them, so
nothing is stretched. Plates are stiff. Cut loose: the rough gray shoulder plate (he throws it), and the grate in his chest, in two doors.
Made here: the cape, the inside of the furnace, the burning stump under the thrown plate (a second mesh, `fire`: js/fx/unfinishedSkin.js)."""
import sys
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]; sys.path[:0] = [str(ROOT / 'tools'), str(HERE.parent / 'boss')]
from dyemap import read_glb, accessor, base_texture

ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
V = lambda *a: np.array(a, float)
nrm = lambda a: a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-9)
RAW = ('unfinished_body_30k', 'unfinished_greatsword_6k')      # the raw models (../boss/view.py)
RAW_FLOOR = -.952
# the sword: length, where the right fist holds it, its tip (both on a sword of length 1); the edge that looks forward in the open hand
CLUB, HOLD, BALL, EDGE = 1.72, -.262, .49, (-1, 0, 0)
COLS, SEGS = 4, 5                                              # the cape: strips, and bones in each
CX, CY, CZ = [0, 0], [0, 0], {}

# joints of the raw model. Left side; the right one is the mirror image
J0 = dict(hips=V(0, .17, -.030), spine=V(0, .295, -.035), chest=V(0, .385, -.035), head=V(0, .715, -.025), bellL=V(.02, .80, 0), bellR=V(-.02, .80, 0), doorL=V(.103, .49, .070), doorR=V(-.103, .49, .070),
          sh=V(.150, .585, -.055), arm=V(.170, .530, -.055), fore=V(.303, .352, -.080), hand=V(.412, .112, .005), fA=V(.452, .046, .045), fB=V(.468, -.018, .055), th=V(.388, .062, .050),
          leg=V(.118, .160, -.035), shin=V(.166, -.250, -.040), foot=V(.236, -.790, -.095), toe=V(.244, -.895, .010))
PARENT = dict(hips=None, spine='hips', chest='spine', head='chest', bellL='head', bellR='head', doorL='chest', doorR='chest')
LIMB = (('sh', 'chest'), ('arm', 'chest'), ('fore', 'arm'), ('hand', 'fore'), ('fA', 'hand'), ('fB', 'fA'), ('th', 'hand'), ('leg', 'hips'), ('shin', 'leg'), ('foot', 'shin'), ('toe', 'foot'))
GRIP0 = V(.414, -.012, .050)       # where the handle runs through the closed fist, along z

# ---------- how he is made wide ----------
along = lambda a, b, r, l: (lambda u: r * np.eye(3) + (l - r) * np.outer(u, u))(nrm(J0[b] - J0[a]))     # r = how thick, l = how long
BULK = dict(hips=np.diag([1.44, 1.0, 1.36]), spine=np.diag([1.58, 1.0, 1.46]), chest=np.diag([1.48, 1.05, 1.38]), head=np.eye(3) * 1.24, sh=np.eye(3) * 1.34,
            arm=along('arm', 'fore', 1.60, 1.02), fore=along('fore', 'hand', 1.48, .98), hand=np.eye(3) * 1.46, leg=along('leg', 'shin', 1.56, .90), shin=along('shin', 'foot', 1.42, .88), foot=np.diag([1.42, 1.12, 1.16]))
BULK.update(bellL=BULK['head'], bellR=BULK['head'], doorL=BULK['chest'], doorR=BULK['chest'], fA=BULK['hand'], fB=BULK['hand'], th=BULK['hand'], toe=BULK['foot'])
SPREAD = dict(sh=V(.022, .0, 0), arm=V(.030, -.004, 0), leg=V(.012, 0, 0))                              # and shoulders and hips a little further out
def grow():
    G = {}
    for n in PARENT: p = PARENT[n]; G[n] = J0[n].copy() if p is None else G[p] + BULK[p] @ (J0[n] - J0[p])
    for n, p in LIMB: G[n] = G[p] + BULK[p] @ (J0[n] - J0[p]) + SPREAD.get(n, 0)
    return G
J = grow(); GRIP = J['hand'] + BULK['hand'] @ (GRIP0 - J0['hand']); HAND = 1.
FLOOR = float(J['foot'][1] + BULK['foot'][1, 1] * (RAW_FLOOR - J0['foot'][1]))

# ---------- the cape at rest: u = across (-1 his right, 1 his left), w = down (0 to 1) ----------
CAPE_TOP, CAPE_LOW = J['chest'][1] + .335, FLOOR + .10
def cape(u, w):
    u, w = np.asarray(u, float), np.asarray(w, float); half = .245 + .235 * w ** .8; y = CAPE_TOP + (CAPE_LOW - CAPE_TOP) * w - .035 * u * u * (1 - w); x = u * half
    z = -.262 - .10 * ss(0, .16, w) * (1 - .4 * u * u) - .13 * w + .055 * u * u * (1 - w)
    return np.stack(np.broadcast_arrays(x, y, z), -1)
CU = np.linspace(-.80, .80, COLS); CW = np.linspace(0, 1, SEGS + 1)

def bones():
    P, par = {}, dict(PARENT)
    for n in PARENT: P[n] = J[n].copy()
    for s, k in (('L', 1), ('R', -1)):
        for n, up in LIMB: P[n + s] = J[n] * V(k, 1, 1); par[n + s] = up if up in PARENT else up + s
    P['weapon'] = GRIP * V(-1, 1, 1); par['weapon'] = 'handR'
    P['plate'] = P['shR'].copy(); par['plate'] = 'shR'
    for c in range(COLS):
        for i in range(SEGS): P[f'k{c}{i}'] = cape(CU[c], CW[i]); par[f'k{c}{i}'] = 'chest' if i == 0 else f'k{c}{i - 1}'
    return P, par


def read(path):
    j, b, s = read_glb(path); p = j['meshes'][0]['primitives'][0]; at = p['attributes']
    v, uv, n = (accessor(j, b, s, at[k]).astype(float) for k in ('POSITION', 'TEXCOORD_0', 'NORMAL')); t = accessor(j, b, s, p['indices']).astype(int).reshape(-1, 3)
    im = np.asarray(base_texture(j, b, s, p)) / 255.; h, w = im.shape[:2]
    c = im[np.clip((uv[:, 1] * h).astype(int), 0, h - 1), np.clip((uv[:, 0] * w).astype(int), 0, w - 1)]
    return dict(v=v, uv=uv, n=n, t=t, c=c, j=j, b=b, s=s, im=im)
def load(path):
    m = read(path); return blade(m) if 'greatsword' in str(path) else m
def blade(m):
    """length 1, middle at 0. A blade 20% wider as asked and a good deal thicker, a bigger guard: seen from far above it must stay a sword"""
    v = m['v']; k = 1 / np.ptp(v[:, 1]); v = (v - V(0, (v[:, 1].max() + v[:, 1].min()) / 2, 0)) * k; w = ss(-.150, -.110, v[:, 1]); g = ss(-.235, -.215, v[:, 1]) * (1 - w); s = 1 - w - g
    v[:, 0] *= 1 + .24 * w + .24 * g + .10 * s; v[:, 2] *= 1 + .60 * w + .40 * g + .10 * s; m['v'] = v; m['n'] = nrm(m['n'] / np.stack([1 + .24 * w + .24 * g + .1 * s, np.ones(len(v)), 1 + .6 * w + .4 * g + .1 * s], 1)); return m


def parts(v, c):
    """which part of him a corner belongs to (raw model space). paint.py asks the same question for every spot of the picture"""
    x, y, z = v.T; ax = abs(x); hi, lo = c.max(1), c.min(1)
    arm = ax > np.interp(y, [-.2, 0, .1, .2, .3, .4, .47, .52], [.285, .29, .275, .235, .20, .168, .166, .150])
    spike = (x > .19) & (y < .83) & (y < 1.10 - .9 * x + .0) | (x > .215) & (y < .84)
    horn = (y > .795) & (ax < .21) & ~((x > .19) & (y < .86))
    head = (y > .742) & (ax < .078) | horn | (z > .022) & (y > .622) & (ax < .010 + .42 * (y - .622)) & (y > .640 - .5 * (z - .04))
    arm &= ~head & (y > -.14); torso = ~arm & ~head
    d = J0['fore'] - J0['arm']; p = np.stack([ax, y, z], 1); q = np.clip((p - J0['arm']) @ d / (d @ d), -.6, 1.2)[:, None]; far = np.linalg.norm(p - J0['arm'] - q * d, axis=1)
    gray = (hi - lo < .10) & (hi > .17) & (x < -.150) & (y > .37) & (y < .68) | (x < -.157) & (y > .50) & (y < .68) & (far > .058)
    grate = torso & (ax < .104) & (y > .392 + .10 * np.clip(ax - .05, 0, 1)) & (y < .600 - .9 * np.clip(ax - .035, 0, 1) ** 1.2) & (z > .042)
    leg = (y < .235 - .95 * np.clip(.105 - ax, 0, 1)) & ~arm & (y < .215)
    return dict(arm=arm, head=head, torso=torso & ~leg, leg=leg, gray=gray, grate=grate, spike=spike & arm)


def weld(v): u, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); return len(u), inv.ravel()
def vote(lab, zone, inv, E, deg, n, rounds=8, up=.58, down=.36):
    """a corner surrounded by a part belongs to it, and the other way round"""
    q = np.zeros(n); np.maximum.at(q, inv, lab * 1.); z = np.zeros(n, bool); z[inv[zone]] = True
    for _ in range(rounds): a = np.bincount(E[:, 0], q[E[:, 1]], minlength=n) / deg; q = np.where(z, np.where(a > up, 1, np.where(a < down, 0, q)), q)
    return q[inv] > .5


def skin(m):
    """weights (corners, bones) and the wide body, with the gray plate and the two doors of the grate cut loose"""
    P, par = bones(); names = list(P); ix = {n: i for i, n in enumerate(names)}
    v, uv, n, t = m['v'].copy(), m['uv'], m['n'], m['t']; x, y, z = v.T; ax = abs(x); side = np.where(x >= 0, 1, -1); c = m['c']
    nu, inv = weld(v); T = inv[t]; E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = np.vstack([E, E[:, ::-1]]); deg = np.bincount(E[:, 0], minlength=nu) + 1e-9
    q = parts(v, c); arm, head, torso, leg, grate = (q[k].copy() for k in ('arm', 'head', 'torso', 'leg', 'grate'))
    gray = vote(q['gray'], (x < -.14) & (y > .37) & (y < .68), inv, E, deg, nu); W = np.zeros((len(v), len(names)))
    def put(who, name, w): W[who, ix[name]] += (w[who] if np.ndim(w) else w)
    # ---- body: the glowing waist bends, the plates above and below it are stiff
    kc = ss(.325, .365, y + .10 * np.clip(-z, 0, .1)); ks = ss(.255, .300, y); put(torso, 'chest', kc); put(torso, 'spine', (1 - kc) * ks); put(torso, 'hips', (1 - kc) * (1 - ks))
    hw = np.where((ax < .085) & (z < .03), ss(.690, .762, y), 1); put(head, 'head', hw); put(head, 'chest', 1 - hw)
    for s, k in (('L', 1), ('R', -1)):
        a = arm & (side == k); p = v * V(k, 1, 1); u = lambda i, j: (lambda d: (p - J0[i]) @ d / (d @ d))(J0[j] - J0[i]); u1, u2 = u('arm', 'fore'), u('fore', 'hand')
        d1 = J0['fore'] - J0['arm']; rad = np.linalg.norm(p - J0['arm'] - np.clip(u1, -.5, 1.2)[:, None] * d1, axis=1)
        plate = a & (y > .385) & ((rad > .052) | (y > .545)); up = ss(.40, .50, y)                                 # the shoulder plate, its lower scales go with the arm
        inn = plate * (1 - ss(.150, .185, ax)) * ss(.50, .56, y); put(plate, 'chest', inn); put(plate, 'sh' + s, (1 - inn) * up); put(plate, 'arm' + s, (1 - inn) * (1 - up))
        b = a & ~plate; kf = ss(-.10, .06, u2) * ss(.386, .366, y); kh = ss(.945, 1.03, u2)
        put(b, 'arm' + s, 1 - kf); put(b, 'fore' + s, kf * (1 - kh)); H = kf * kh
        yy, xx, zz = p[:, 1], p[:, 0], p[:, 2]; thumb = ss(.400, .388, xx - .35 * np.clip(yy, -.1, 0)) * ss(.085, .060, yy); fA = ss(.060, .034, yy) * (1 - thumb); fB = ss(-.006, -.030, yy) * (1 - thumb)
        put(b, 'th' + s, H * thumb); put(b, 'fA' + s, H * fA * (1 - fB)); put(b, 'fB' + s, H * fA * fB); put(b, 'hand' + s, H * (1 - thumb) * (1 - fA))
        # ---- legs: the tasset hangs on the thigh, the knee plate on the shin
        l = leg & (side == k); hip = ss(.150, .205, y + .25 * np.clip(.10 - ax, 0, .1)); kn = ss(-.205, -.262, y); kn = np.where((z > -.005) & (y < -.19), ss(-.190, -.230, y), kn); an = ss(-.760, -.800, y); to = ss(-.010, .030, z) * (y < -.845)
        put(l, 'hips', hip); put(l, 'leg' + s, (1 - hip) * (1 - kn)); put(l, 'shin' + s, (1 - hip) * kn * (1 - an)); put(l, 'foot' + s, (1 - hip) * kn * an * (1 - to)); put(l, 'toe' + s, (1 - hip) * kn * an * to)
    W[gray] = 0; W[gray, ix['plate']] = 1; W /= W.sum(1, keepdims=True) + 1e-12
    # ---- wide: every corner goes along with its bones
    S = {n: BULK[n if n in BULK else n[:-1] if n[:-1] in BULK else 'sh'] for n in names if n[0] != 'k' and n != 'weapon'}; Pr = {n: (J0[n] if n in J0 else J0['sh'] * V(-1, 1, 1) if n == 'plate' else J0[n[:-1]] * V(1 if n[-1] == 'L' else -1, 1, 1)) for n in S}
    out, on = np.zeros_like(v), np.zeros_like(n)
    for b in S:
        w = W[:, ix[b]]; g = w > 0; M = S[b] if not b.endswith('R') or b in PARENT else np.diag([-1, 1, 1]) @ S[b] @ np.diag([-1, 1, 1])
        if g.any(): out[g] += w[g, None] * ((v[g] - Pr[b]) @ M.T + P[b]); on[g] += w[g, None] * (n[g] @ np.linalg.inv(M))
    v, n = out, nrm(on)
    # ---- cut: every triangle belongs to one piece; corners from another piece are copied into it
    cen = m['v'][t].mean(1); door = grate[t].all(1); pl = gray[t].sum(1) >= 2; piece = np.where(door, np.where(cen[:, 0] >= 0, 1, 2), np.where(pl, 3, 0)); bone = {1: 'doorL', 2: 'doorR', 3: 'plate'}; extra, src = {}, list(range(len(v))); t = t.copy()
    home = np.where(gray, 3, 0)
    for i in np.nonzero(piece)[0]:
        for e in range(3):
            a = t[i, e]
            if (a, piece[i]) not in extra: extra[a, piece[i]] = len(src); src.append(a)
            t[i, e] = extra[a, piece[i]]
    for i in np.nonzero(piece == 0)[0]:                      # a gray corner on a body triangle stays with the body
        for e in range(3):
            a = t[i, e]
            if gray[a]:
                if (a, 0) not in extra: extra[a, 0] = len(src); src.append(a)
                t[i, e] = extra[a, 0]
    src = np.array(src); W2 = W[src]; body = np.zeros(len(names)); body[ix['armR']] = 1
    for (a, k), i in extra.items(): W2[i] = 0; W2[i, ix[bone[k]] if k else ix['armR' if ax[a] > .19 else 'chest']] = 1
    used = np.unique(t); re = np.full(len(src), -1); re[used] = np.arange(len(used)); t = re[t]; src = src[used]; W2 = W2[used]
    print('bones', len(names), 'corners', len(src), 'triangles', len(t), 'doors', int(door.sum()), 'gray plate', int(pl.sum()), 'loose', int((W2.sum(1) < .99).sum()), 'floor', round(FLOOR, 3))
    lab = np.zeros(len(v), int); [np.put(lab, np.nonzero(w)[0], i + 1) for i, w in enumerate((torso, arm, leg, head, grate, gray))]
    return dict(v=v[src], n=n[src], uv=uv[src], t=t, W=W2, names=names, par=par, P=P, lab=lab[src])


def fire():
    """the second mesh. Its uv says what a corner is: u 0..1 = the cape (u across, v down), 2..3 = inside the furnace, 4..5 = the stump under the plate"""
    P, _ = bones(); names = list(P); ix = {n: i for i, n in enumerate(names)}; v, uv, w, t = [], [], [], []
    def grid(X, U, Wt, r, c, close=False):
        o = sum(map(len, v)); v.append(X.reshape(-1, 3)); uv.append(U.reshape(-1, 2)); w.append(Wt)
        for i in range(r - 1):
            for j in range(c - 1): a, b, d, e = o + i * c + j, o + i * c + j + 1, o + (i + 1) * c + j, o + (i + 1) * c + j + 1; t.extend([[a, d, b], [b, d, e]])
    R, C = 30, 25; w_, u_ = np.meshgrid(np.linspace(0, 1, R), np.linspace(-1, 1, C), indexing='ij'); fold = .022 * np.sin(u_ * 9.5 + .6) * ss(0, .25, w_) + .012 * np.sin(u_ * 21) * ss(.1, .5, w_); X = cape(u_, w_); X[..., 2] += fold
    Wt = np.zeros((R * C, len(names))); fc = np.clip((u_ - CU[0]) / (CU[-1] - CU[0]) * (COLS - 1), 0, COLS - 1).ravel(); fi = np.clip(w_ * SEGS - .5, 0, SEGS - 1).ravel()
    for c in range(COLS):
        for i in range(SEGS): Wt[:, ix[f'k{c}{i}']] = np.clip(1 - abs(fc - c), 0, 1) * np.clip(1 - abs(fi - i), 0, 1)
    top = (1 - ss(0, .06, w_)).ravel(); Wt *= (1 - top)[:, None]; Wt[:, ix['chest']] += top; grid(X, np.stack([u_ * .5 + .5, w_], -1), Wt, R, C)
    # the furnace: a bowl behind the grate
    Q = lambda p: J['chest'] + (np.asarray(p) - J0['chest']) @ BULK['chest'].T
    r_, a_ = np.meshgrid(np.linspace(0, 1, 7), np.linspace(0, 2 * np.pi, 25), indexing='ij'); bx = .112 * r_ * np.sign(np.sin(a_)) * abs(np.sin(a_)) ** .75; by = .497 + .118 * r_ * np.cos(a_); bz = .062 - .085 * (1 - r_ ** 2.2); X = Q(np.stack([bx, by, bz], -1).reshape(-1, 3)); Wt = np.zeros((len(X), len(names))); Wt[:, ix['chest']] = 1
    grid(X, np.stack([2.5 + .5 * r_ * np.sin(a_), .5 + .5 * r_ * np.cos(a_)], -1), Wt, 7, 25)
    # the stump: a ball where the right arm meets the body
    r_, a_ = np.meshgrid(np.linspace(0, np.pi, 8), np.linspace(0, 2 * np.pi, 15), indexing='ij'); X = P['armR'] + V(-.004, .022, 0) + .092 * np.stack([np.sin(r_) * np.sin(a_), np.cos(r_), np.sin(r_) * np.cos(a_)], -1); Wt = np.zeros((8 * 15, len(names))); Wt[:, ix['armR']] = .5; Wt[:, ix['chest']] = .5
    grid(X, np.stack([4 + a_ / 6.2832, r_ / np.pi], -1), Wt, 8, 15)
    v, uv, w, t = np.vstack(v), np.vstack(uv), np.vstack(w), np.array(t); n = np.zeros_like(v); f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    for e in range(3): np.add.at(n, t[:, e], f)
    return dict(v=v, uv=uv, W=w, t=t, n=nrm(n))


def eul_y(d): a = np.radians(d); return np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
def drape(frames, wind, loop, fan=None):
    """what clips.py asks for the parts only he has: the doors of the furnace (fan = how far they stand open), the plate, and the cape, a cloth that
    hangs from his shoulders, blows with the wind, trails behind him and never goes into his back or his legs"""
    P, _ = bones(); from clips import arc, about; n = len(frames); order = [0] * 30 + list(range(n)) * (3 if loop else 1); N = SEGS + 1; ks = [(c, i) for c in range(COLS) for i in range(SEGS)]
    rest = np.array([[cape(CU[c], CW[i]) for i in range(N)] for c in range(COLS)]); down = np.linalg.norm(rest[:, 1:] - rest[:, :-1], axis=-1); across = np.linalg.norm(rest[1:] - rest[:-1], axis=-1); x = rest.copy(); old = rest.copy(); rec = {}
    for i, (R, X) in enumerate(frames):
        g = fan[i] if fan is not None else 0
        for s, k in (('L', 1), ('R', -1)): R['door' + s] = R['chest'] @ eul_y(k * g); X['door' + s] = X['chest'] + R['chest'] @ (P['door' + s] - P['chest'])
        R['plate'] = R['shR']; X['plate'] = X['shR'].copy()
    for step, i in enumerate(order):
        R, X = frames[i]; Rc, Xc = R['chest'], X['chest']; at = lambda b, p: X[b] + R[b] @ (p - P[b]); caps = [(X['leg' + s], X['shin' + s], .165) for s in 'LR'] + [(X['shin' + s], X['foot' + s], .150) for s in 'LR'] + [(at('hips', V(0, .10, -.05)), at('chest', V(0, .60, -.06)), .235)]
        back = Rc @ V(0, 0, -1); back[1] = 0; back = nrm(back)
        for sub in range(4):
            vel = (x - old) * .960; old[:] = x; tm = (step * 4 + sub) / 4 / 30; f = np.arange(N) / SEGS
            w = np.broadcast_to(wind[i], (COLS, N, 3)) + back * 1.7 + np.stack([.9 * np.sin(tm * 2.1 + np.arange(COLS)[:, None] * 1.3 - f * 3), .5 * np.sin(tm * 3.1 + np.arange(COLS)[:, None] - f * 5), .9 * np.sin(tm * 2.6 + np.arange(COLS)[:, None] * .8 - f * 4)], -1)
            x = x + vel + (V(0, -4.4, 0) + w) / 120 ** 2
            for it in range(6):
                x[:, 0] = Xc + (rest[:, 0] - P['chest']) @ Rc.T
                for s in range(1, N): d = x[:, s] - x[:, s - 1]; x[:, s] = x[:, s - 1] + nrm(d) * down[:, s - 1:s]
                for c in range(COLS - 1): d = x[c + 1] - x[c]; l = np.linalg.norm(d, axis=1, keepdims=True); e = d * (1 - across[c][:, None] / (l + 1e-9)) * .5 * np.where(l > across[c][:, None], 1, .35); e[0] = 0; x[c] += e; x[c + 1] -= e
                for a, b, r in caps:
                    ab = b - a; u = np.clip((x - a) @ ab / (ab @ ab), 0, 1)[..., None]; q = a + ab * u; d = x - q; dd = (d @ back)[..., None]; d = np.where(dd < 0, d - back * dd * 1.0 + back * .05, d); l = np.linalg.norm(d, axis=-1, keepdims=True); hit = l < r; hit[:, 0] = False; x = np.where(hit, q + nrm(d) * r, x)
                x[..., 1] = np.maximum(x[..., 1], FLOOR + .03)
        rec[i] = x.copy()
    for i in range(n):
        R, X = frames[i]; q = rec[i]
        for c in range(COLS):
            last, rl = R['chest'], P['chest']
            for s in range(SEGS):
                b = f'k{c}{s}'; last = arc(last @ (rest[c, s + 1] - rest[c, s]), q[c, s + 1] - q[c, s]) @ last; R[b] = last; X[b] = q[c, s]
