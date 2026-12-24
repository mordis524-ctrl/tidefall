"""How the Tollkeeper moves. A clip is a list of keys (seconds, pose). A pose holds only what changes; everything runs smoothly through its keys.
  hip   where the hips go (from rest)      hipR / spine / head   turn, bend, tilt in degrees (+ turn = to his left, + bend = forward, + tilt = to his left)
  RH    where his right fist is, C = where the club points, CF = which way the back of that hand looks when the club alone can't say it
  LH    the left fist, LD = which way its thumb looks, Lg = how closed (0 to 1), two = 1: the left hand holds the club, `at` below the right one
  LF RF feet (from rest: x, up, z), Ly Ry = heel up and toes out in degrees        up = how far the fist has slid up the shaft
  edge = the direction the blade's edge looks (the shaft rolls in the fist)        fan = how far feathers lift, in degrees
  bell = how far the two halves of the bell stand open
Places are in his own space: 1.9 units tall, x to his left, y up from the floor, z forward."""
import numpy as np
from scipy.interpolate import PchipInterpolator
import rig
from rig import J, GRIP, HAND, FLOOR, V, bones, COLS, SEGS, CX, CY, CZ, ss
FPS = 30
P, PAR = bones(); NAMES = list(P)
CLUB, HOLD, BALL = getattr(rig, 'CLUB', 1.24), getattr(rig, 'HOLD', -.27), getattr(rig, 'BALL', .374)  # a boss's own rig.py may bring other numbers       # its length, where the fist holds it, the middle of the ball (both on a club of length 1)


CURL = getattr(rig, 'CURL', (62, 82))
def eul(yaw, pitch, roll):
    a, b, c = np.radians([yaw, pitch, roll]); ca, sa, cb, sb, cc, sc = np.cos(a), np.sin(a), np.cos(b), np.sin(b), np.cos(c), np.sin(c)
    return np.array([[ca, 0, sa], [0, 1, 0], [-sa, 0, ca]]) @ np.array([[1, 0, 0], [0, cb, -sb], [0, sb, cb]]) @ np.array([[cc, sc, 0], [-sc, cc, 0], [0, 0, 1]])
def nrm(a): return a / (np.linalg.norm(a) + 1e-9)
def arc(a, b):
    a, b = nrm(a), nrm(b); v = np.cross(a, b); c = a @ b
    if c < -.9995: p = nrm(np.cross(a, V(1, 0, 0) if abs(a[0]) < .9 else V(0, 1, 0))); return 2 * np.outer(p, p) - np.eye(3)      # straight back: half a turn (the plain minus was a mirror, not a turn)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def about(ax, deg):
    x, y, z = nrm(np.asarray(ax, float)); a = np.radians(deg); K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def limb(a, target, l1, l2, pole):
    """two bones: where the middle joint goes, and where the end really reaches"""
    d = target - a; L = np.linalg.norm(d); u = d / (L + 1e-9); L = np.clip(L, abs(l1 - l2) * 1.02, (l1 + l2) * .9985); x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = np.sqrt(max(l1 * l1 - x * x, 0)); p = pole - u * (pole @ u)
    return a + u * x + nrm(p) * h, a + u * L

REST = dict(hip=(0, 0, 0), hipR=(0, 0, 0), spine=(0, 0, 0), head=(0, 0, 0), RH=(-.56, 1.0, .20), C=(-.2, -.75, .62), CF=(0, 0, 0), LH=(.55, .98, .16), LD=(-.2, -.1, 1), Lg=(.35,), two=(0,), at=(-.2,), Re=(-1, -.3, -.7), Le=(1, -.3, -.7),
            LF=(0, 0, 0), RF=(0, 0, 0), Ly=(0, 0), Ry=(0, 0), bell=(0,), rattle=(0,), up=(0,), wind=(0, 0, 0), edge=(0, 0, 0), fan=(0,))

def sample(keys, n, loop):
    t = np.arange(n) / FPS; out = {}; cur = dict(REST); K = []
    for at, p in keys: K.append((at, p))
    for k in REST:
        pts = [(at, p[k]) for at, p in K if k in p]
        if not pts: out[k] = np.repeat(np.atleast_2d(np.array(REST[k], float)), n, 0); continue
        T = [a for a, _ in pts]; A = np.array([np.atleast_1d(np.array(b, float)) for _, b in pts])
        if T[0] > 0: T = [0] + T; A = np.vstack([A[:1], A])
        out[k] = np.repeat(A[:1], n, 0) if len(T) == 1 else PchipInterpolator(T, A, axis=0, extrapolate=False)(np.clip(t, T[0], T[-1]))
    return out

def solve(o, i):
    """one frame: world rotation and place of every bone"""
    R, X = {}, {}; I = np.eye(3); g = lambda k: o[k][i]; up = V(0, -FLOOR, 0); rel = lambda a, b: P[b] - P[a]
    R['hips'] = eul(*g('hipR')); X['hips'] = P['hips'] + g('hip')
    sp = g('spine'); R['spine'] = R['hips'] @ eul(*(sp * .45)); X['spine'] = X['hips'] + R['hips'] @ rel('hips', 'spine'); R['chest'] = R['spine'] @ eul(*(sp * .55)); X['chest'] = X['spine'] + R['spine'] @ rel('spine', 'chest')
    ra = g('rattle')[0]; R['head'] = R['chest'] @ eul(*g('head')) @ eul(ra * 3 * np.sin(i * 2.4), ra * 2 * np.sin(i * 3.1 + 1), ra * 6 * np.sin(i * 2.7)); X['head'] = X['chest'] + R['chest'] @ rel('chest', 'head')
    for s, k in (('L', 1), ('R', -1)): X['bell' + s] = X['head'] + R['head'] @ rel('head', 'bell' + s); R['bell' + s] = R['head'] @ eul(0, 0, k * g('bell')[0])
    C = nrm(g('C')); RH = g('RH') - up; two = g('two')[0]; LH = g('LH') - up; LD = nrm(g('LD'))
    if two > 0: LH = LH * (1 - two) + (RH + C * g('at')[0]) * two; LD = nrm(LD * (1 - two) + C * two)
    for s, k, grip, d in (('R', -1, RH, C), ('L', 1, LH, LD)):
        a = 'arm' + s; f = 'fore' + s; h = 'hand' + s; X[a] = X['chest'] + R['chest'] @ rel('chest', a); L1 = np.linalg.norm(rel(a, f)); L2 = np.linalg.norm(rel(f, h)); off = (GRIP - J['hand']) * V(k, 1, 1) * HAND
        pole = R['chest'] @ g(s + 'e'); w = grip.copy(); fing = V(0, -1, 0); bk = g('CF') if s == 'R' else V(0, 0, 0)
        for _ in range(8):
            e, wr = limb(X[a], w, L1, L2, pole); fa = nrm(wr - e); q = fa - d * (fa @ d); m = np.linalg.norm(q)
            q = nrm(q + fing * max(0, .3 - m)); q = nrm(q - d * (q @ d)); fing = q
            if np.linalg.norm(bk) > .1: b = bk - d * (bk @ d); q = nrm(np.cross(nrm(b), d) * k); q = q if True else q
            A0 = np.stack([V(0, 0, 1), V(0, -1, 0), V(1, 0, 0)], 1); H = np.stack([d, q, np.cross(d, q)], 1) @ A0.T; w = grip - H @ off
        X[f] = e; X[h] = wr; R[a] = arc(R['chest'] @ rel(a, f), e - X[a]) @ R['chest']; R[f] = arc(R[a] @ rel(f, h), wr - e) @ R[a]
        # the wrist's twist is shared with the forearm, so no plate wrings
        tw = H @ R[f].T; ang = np.degrees(np.arctan2(V(tw[2, 1] - tw[1, 2], tw[0, 2] - tw[2, 0], tw[1, 0] - tw[0, 1]) @ fa / 2, (np.trace(tw) - 1) / 2)); R[f] = about(fa, np.clip(ang, -150, 150) * .40) @ R[f]
        R[h] = H; g_ = 1. if s == 'R' else float(g('Lg')[0]); R['fA' + s] = H @ about(V(0, 0, 1), -k * (8 + CURL[0] * g_)); R['fB' + s] = R['fA' + s] @ about(V(0, 0, 1), -k * (6 + CURL[1] * g_)); R['th' + s] = H @ about(V(.3 * k, 0, 1), k * 34 * g_)
        X['fA' + s] = X[h] + H @ rel(h, 'fA' + s); X['fB' + s] = X['fA' + s] + R['fA' + s] @ rel('fA' + s, 'fB' + s); X['th' + s] = X[h] + H @ rel(h, 'th' + s)
        # the shoulder plate goes along with half of the arm's lift
        lift = R[a] @ R['chest'].T; c = np.clip((np.trace(lift) - 1) / 2, -1, 1); an = np.degrees(np.arccos(c)); axis = V(lift[2, 1] - lift[1, 2], lift[0, 2] - lift[2, 0], lift[1, 0] - lift[0, 1]); R['sh' + s] = (about(axis, an * .55) if an > .5 else I) @ R['chest']; X['sh' + s] = X['chest'] + R['chest'] @ rel('chest', 'sh' + s)
    ed = g('edge'); E0 = R['handR'] @ V(*getattr(rig, 'EDGE', (-1, 0, 0))); eq = ed - C * (ed @ C)      # edge: which way the blade's edge looks (the shaft rolls in the fist)
    R['weapon'] = R['handR'] if np.linalg.norm(eq) < .05 else about(C, np.degrees(np.arctan2(np.cross(E0, nrm(eq)) @ C, E0 @ nrm(eq)))) @ R['handR']
    X['weapon'] = X['handR'] + R['handR'] @ (rel('handR', 'weapon') - V(0, 0, g('up')[0]))
    for s, k in (('L', 1), ('R', -1)):
        a, f, h, t = 'leg' + s, 'shin' + s, 'foot' + s, 'toe' + s; heel, out = g(s + 'y'); X[a] = X['hips'] + R['hips'] @ rel('hips', a); F = eul(k * out, heel, 0); ball = P[t] + g(s + 'F'); ank = ball - F @ rel(h, t)
        kn, an = limb(X[a], ank, np.linalg.norm(rel(a, f)), np.linalg.norm(rel(f, h)), nrm(F @ V(.12 * k, 0, 1) + .4 * R['hips'] @ V(0, 0, 1))); X[f] = kn; X[h] = an
        R[a] = arc(R['hips'] @ rel(a, f), kn - X[a]) @ R['hips']; R[f] = arc(R[a] @ rel(f, h), an - kn) @ R[a]; R[h] = F; X[t] = an + F @ rel(h, t); R[t] = eul(k * out, min(heel, 0) if heel < 0 else 0, 0)
    return R, X

def drape(frames, wind, loop):
    """the long cloth: ropes that hang from the belt, blown and pushed aside by the legs"""
    rest = {f: np.array([[V(CX[c], CY[i], CZ[f]) for i in range(SEGS + 1)] for c in range(COLS)]) for f in 'fb'}; seg = CY[0] - CY[1]; pos = {f: rest[f].copy() for f in 'fb'}; old = {f: rest[f].copy() for f in 'fb'}; out = []
    n = len(frames); order = list(range(n)) * (3 if loop else 1); order = [0] * 24 + order; rec = {}
    for step, i in enumerate(order):
        R, X = frames[i]; caps = [(X['leg' + s], X['shin' + s], .118) for s in 'LR'] + [(X['shin' + s], X['foot' + s], .098) for s in 'LR']
        for sub in range(4):
            for f, k in (('f', 1), ('b', -1)):
                x = pos[f]; vel = (x - old[f]) * .955; old[f] = x.copy(); t = (step * 4 + sub) / 4 / FPS
                acc = V(0, -4.2, 0) + wind[i] + .5 * np.stack([np.sin(t * 2.1 + np.arange(COLS))[:, None] * np.ones(SEGS + 1), np.zeros((COLS, SEGS + 1)), np.sin(t * 2.9 + np.arange(COLS)[:, None] * .7 + np.arange(SEGS + 1) * .9)], -1); x = x + vel + acc / (FPS * 4) ** 2
                for it in range(5):
                    x[:, 0] = X['hips'] + (rest[f][:, 0] - P['hips']) @ R['hips'].T
                    x[:, 1] += (X['hips'] + (rest[f][:, 1] - P['hips']) @ R['hips'].T - x[:, 1]) * .10
                    for s in range(1, SEGS + 1): d = x[:, s] - x[:, s - 1]; l = np.linalg.norm(d, axis=1, keepdims=True); x[:, s] = x[:, s - 1] + d / l * seg
                    for s in range(1, SEGS + 1):   # strips keep their places side by side
                        mid = x[1, s].copy(); w = R['hips'] @ V(CX[-1], 0, 0) * (1 - .12 * s / SEGS); x[2, s] += (mid + w - x[2, s]) * .5; x[0, s] += (mid - w - x[0, s]) * .5
                    for a, b, r in caps:
                        ab = b - a; u = np.clip((x - a) @ ab / (ab @ ab), 0, 1)[..., None]; q = a + ab * u; d = x - q; fw = R['hips'] @ V(0, 0, k); l = np.linalg.norm(d, axis=-1, keepdims=True); d = np.where((d @ fw)[..., None] < 0, d + fw * .06, d); hit = l < r; x = np.where(hit, q + d / (np.linalg.norm(d, axis=-1, keepdims=True) + 1e-9) * r, x)
                    x[..., 1] = np.maximum(x[..., 1], FLOOR + .03)
                pos[f] = x
        rec[i] = {f: pos[f].copy() for f in 'fb'}
    for i in range(n):
        R, X = frames[i]
        for f in 'fb':
            for c in range(COLS):
                last = R['hips']
                for s in range(SEGS): p, q = rec[i][f][c, s], rec[i][f][c, s + 1]; last = arc(last @ V(0, -1, 0), q - p) @ last; R[f'c{f}{c}{s}'] = last; X[f'c{f}{c}{s}'] = p

def bake(keys, seconds, loop=False, live=None, step=2):
    n = int(round(seconds * FPS)) + 1; o = sample(keys, n, loop)
    if live:
        for i in range(n):
            for k, v in live(i / FPS).items(): o[k][i] = o[k][i] + v
    fr = [solve(o, i) for i in range(n)]; (rig.drape(fr, o['wind'], loop, o['fan'][:, 0]) if hasattr(rig, 'drape') else drape(fr, o['wind'], loop)); rot = {}
    for b in NAMES: rot[b] = np.stack([(fr[i][0][PAR[b]].T if PAR[b] else np.eye(3)) @ fr[i][0][b] for i in range(n)])
    slide = np.stack([P['weapon'] - P['handR'] - V(0, 0, o['up'][i][0]) for i in range(n)])
    low = min(min(f[1]['weapon'][1] + (f[0]['weapon'] @ V(0, 0, 1))[1] * (BALL - HOLD) * CLUB - FLOOR for f in fr), 9)
    return dict(rot=rot, hips=np.stack([f[1]['hips'] for f in fr]), n=n, step=step, slide=slide, fr=fr, low=low)
