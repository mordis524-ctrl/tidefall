"""How the Captain moves. A clip is a list of keys (seconds, pose); a pose holds only what changes and runs smoothly through its keys. Places in meters in his own space: x to his left, y up from the floor, z forward. He is 4.1 m tall with candles, his shoulders are at 3.15.
  hip   where his hips go (from rest)    hipR spine head = turn, bend, tilt in degrees (+ turn = to his left, + bend = forward, + tilt = to his left)
  RH    his right fist   C = where its thumb points along the shaft   E = the side one arm of the anchor points to   flip = 1: the anchor hangs the other way round in his fist (arms down, as in the owner's picture)
  gp    where on the anchor he holds it (-.5 = the ring, +.5 = the arms)   Rg Lg = how closed the fists are (0 relaxed, 1 closed, -1 flat)
  LH    his left fist   LD = where its thumb points   LB = where the back of that hand looks (0 = by itself)   two = 1: it holds the anchor too, `at` meters from the right one toward the thumb
  Lp    0..1 the left thumb and first finger meet, as if they pinched out a wick
  LF RF feet from rest (x, up, z)   Ly Ry = heel up and toes out in degrees   Re Le = where the elbows point"""
import numpy as np
from scipy.interpolate import PchipInterpolator
from rig import bones, V, M_, SIDE, ARMDZ, GRIP0, S, ss
FPS = 30; AL = 3.1                         # the anchor's length in meters
P, PAR = bones(); LIVE = ('coat', 'cape', 'hair'); NAMES = [n for n in P if not n.startswith(LIVE)]
nrm = lambda a: a / (np.linalg.norm(a) + 1e-9)
def eul(yaw, pitch, roll):
    a, b, c = np.radians([yaw, pitch, roll]); ca, sa, cb, sb, cc, sc = np.cos(a), np.sin(a), np.cos(b), np.sin(b), np.cos(c), np.sin(c); return np.array([[ca, 0, sa], [0, 1, 0], [-sa, 0, ca]]) @ np.array([[1, 0, 0], [0, cb, -sb], [0, sb, cb]]) @ np.array([[cc, sc, 0], [-sc, cc, 0], [0, 0, 1]])
def about(ax, deg):
    x, y, z = nrm(np.asarray(ax, float)); a = np.radians(deg); K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def arc(a, b):
    a, b = nrm(a), nrm(b); v = np.cross(a, b); c = a @ b
    if c < -.9995: p = nrm(np.cross(a, V(1, 0, 0) if abs(a[0]) < .9 else V(0, 1, 0))); return 2 * np.outer(p, p) - np.eye(3)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def limb(a, target, l1, l2, pole):
    d = target - a; L = np.linalg.norm(d); u = d / (L + 1e-9); L = np.clip(L, abs(l1 - l2) * 1.02, (l1 + l2) * .9985); x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = np.sqrt(max(l1 * l1 - x * x, 0)); p = pole - u * (pole @ u); return a + u * x + nrm(p) * h, a + u * L
def swing(R, ax):                          # how far a turn rolls around an axis, in degrees
    v = V(R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]); return np.degrees(2 * np.arctan2(v @ ax / 2 / np.sqrt(max(1e-9, 1 + np.trace(R))), np.sqrt(max(1e-9, 1 + np.trace(R))) / 2)) if np.trace(R) > -.999 else 180.
# the hands as Meshy made them: thumb side, fingers, back
HAND = {}
for s, k in (('L', 1), ('R', -1)):
    m = V(k, 1, 1); d = nrm((V(*SIDE['i1'][1:]) - V(*SIDE['p1'][1:])) * m); f = (V(*SIDE['m1'][1:]) + V(*SIDE['r1'][1:])) / 2 - V(*SIDE['hand'][1:]); f = nrm(f * m); f = nrm(f - d * (f @ d)); b = np.cross(d, f); b = b * np.sign(b @ V(k, .3, 0)); off = (V(*GRIP0) - V(*SIDE['hand'][1:])) * m * S; HAND[s] = dict(d=d, f=f, b=b, off=off, A=np.stack([d, f, np.cross(d, f)], 1), side=np.sign(np.cross(b, d) @ f), curl=np.sign(np.cross(f, -b) @ d))
D0 = HAND['R']['d']; E0 = nrm(V(1, 0, 0) - D0 * D0[0]); W0 = np.stack([D0, E0, np.cross(D0, E0)], 1)     # the anchor in his resting hand: shaft along the thumb, one arm to his left

REST = dict(hip=(0, 0, 0), hipR=(0, 0, 0), spine=(0, 0, 0), head=(0, 0, 0), RH=(-.95, 1.95, .27), C=(0, .3, 1), E=(1, 0, 0), flip=(0,), gp=(-.16,), Rg=(1,), Lg=(.15,), Lp=(0,), LH=(.86, 1.86, .22), LD=(-.25, -.05, 1), LB=(0, 0, 0), two=(0,), Lw=(1,), at=(-.45,), Re=(-1, -.3, -.7), Le=(1, -.3, -.7),
            LF=(0, 0, 0), RF=(0, 0, 0), Ly=(0, 0), Ry=(0, 0), sh=(0,), swirl=(0,))
# LOOSE: nothing in a body moves at the same moment. The hips go first, the chest follows, the free hand and the head come last. Seconds; only for blows, never for what loops
LAG = dict(hip=-.060, hipR=-.055, spine=-.020, head=.030, LH=.075, LD=.075, LB=.075, Lg=.10, E=.0, Le=.05)
def sample(keys, n, loose=False):
    t0 = np.arange(n) / FPS; out = {}
    for k in REST:
        t = t0 - (LAG.get(k, 0) if loose else 0)
        pts = [(a, p[k]) for a, p in keys if k in p]
        if not pts: out[k] = np.repeat(np.atleast_2d(np.array(REST[k], float)), n, 0); continue
        T = [a for a, _ in pts]; A = np.array([np.atleast_1d(np.array(b, float)) for _, b in pts])
        if T[0] > 0: T = [0] + T; A = np.vstack([A[:1], A])
        out[k] = np.repeat(A[:1], n, 0) if len(T) == 1 else PchipInterpolator(T, A, axis=0)(np.clip(t, T[0], T[-1]))
    return out
WRIST = 48., 14.               # his free hand never bends farther than this against his arm, in degrees, and how softly it gets there (the owner, Dec 29: his hand looked broken)
def wrist(H, fa, f0, two):
    f = H @ f0; a = np.degrees(np.arccos(np.clip(f @ fa, -1, 1))); m, k = WRIST; over = a - (m - k)
    if over <= 0 or two >= 1: return H
    return about(np.cross(f, fa), (a - (m - k) - k * (1 - np.exp(-over / k))) * (1 - two)) @ H
rel = lambda a, b: P[b] - P[a]
def solve(o, i, mem):
    R, X = {}, {}; g = lambda k: o[k][i]
    R['pelvis'] = eul(*g('hipR')); X['pelvis'] = P['pelvis'] + g('hip'); sp = g('spine'); R['spine'] = R['pelvis'] @ eul(*(sp * .45)); X['spine'] = X['pelvis'] + R['pelvis'] @ rel('pelvis', 'spine'); R['chest'] = R['spine'] @ eul(*(sp * .55)); X['chest'] = X['spine'] + R['spine'] @ rel('spine', 'chest')
    h = g('head'); R['neck'] = R['chest'] @ eul(*(h * .4)); X['neck'] = X['chest'] + R['chest'] @ rel('chest', 'neck'); R['head'] = R['neck'] @ eul(*(h * .6)); X['head'] = X['neck'] + R['neck'] @ rel('neck', 'head')
    C = nrm(g('C')); RH = g('RH'); two = float(np.clip(g('two')[0], 0, 1)); LH = g('LH'); LD = nrm(g('LD')); LB = g('LB') * (1 - two)
    if two > 0: LH = LH * (1 - two) + (RH + C * g('at')[0]) * two; LD = nrm(LD * (1 - two) + C * two)
    for s, k, grip, d, bk in (('R', -1, RH, C, V(0, 0, 0)), ('L', 1, LH, LD, LB)):
        sh, a, f, tw, h = ('sh' + s, 'arm' + s, 'fore' + s, 'twist' + s, 'hand' + s); Q = HAND[s]; L1, L2 = np.linalg.norm(rel(a, f)), np.linalg.norm(rel(f, h)); X[sh] = X['chest'] + R['chest'] @ rel('chest', sh); base = X['chest'] + R['chest'] @ rel('chest', a)
        # the collarbone goes along when the arm goes up or across
        v = R['chest'].T @ (grip - base); u = nrm(v) * min(1, np.linalg.norm(v) / 1.2); R[sh] = R['chest'] @ eul(k * np.clip(u[2] * 13, -10, 15) , 0, k * (-np.clip(u[1] + .45, 0, 1.45) * 14 - g('sh')[0])); X[a] = X[sh] + R[sh] @ rel(sh, a); pole = R['chest'] @ g(s + 'e'); w = grip.copy(); fing = mem.get(s, nrm(V(0, -1, .2)))
        for _ in range(9):
            e, wr = limb(X[a], w, L1, L2, pole); fa = nrm(wr - e); q = fa - d * (fa @ d); m = np.linalg.norm(q); q = nrm(q + fing * max(0, .35 - m)); q = nrm(q - d * (q @ d))
            if np.linalg.norm(bk) > .1: b = bk - d * (bk @ d); q = nrm(np.cross(nrm(b), d) * Q['side'])
            fing = q; H = np.stack([d, q, np.cross(d, q)], 1) @ Q['A'].T; H = wrist(H, fa, Q['f'], max(two, 1 - float(g('Lw')[0]))) if s == 'L' else H; w = grip - H @ Q['off']
        mem[s] = fing; X[f] = e; X[h] = wr; R[a] = arc(R['chest'] @ rel(a, f), e - X[a]) @ R['chest']; Rf = arc(R[a] @ rel(f, h), wr - e) @ R[a]
        roll = swing(H @ Rf.T, fa); roll = np.clip(roll, -140, 140); R[f] = about(fa, roll * .22) @ Rf; X[tw] = X[f] + R[f] @ rel(f, tw); R[tw] = about(fa, roll * .72) @ Rf; R[h] = H
        g_ = float(g(s + 'g')[0]); g_ = max(g_, two) if s == 'L' else g_; ax = H @ Q['d'] * Q['curl']
        pin = float(np.clip(g('Lp')[0], 0, 1)) if s == 'L' else 0
        for n, (c1, c2) in dict(i=(20, 34), m=(19, 32), r=(20, 34), p=(24, 38), t=(-4, 20)).items():
            x_ = ax if n != 't' else H @ nrm(np.cross(P['t2' + s] - P['t1' + s], P['m2' + s] - P['t2' + s])); c = g_ * (1 if g_ > 0 else 1.1); c = c * (1 - pin) + pin * dict(i=.75, m=-.10, r=-.45, p=-.75, t=.9)[n]; R[n + '1' + s] = about(x_, c1 * c) @ H; X[n + '1' + s] = wr + H @ rel(h, n + '1' + s); R[n + '2' + s] = about(x_, c2 * c) @ R[n + '1' + s]; X[n + '2' + s] = X[n + '1' + s] + R[n + '1' + s] @ rel(n + '1' + s, n + '2' + s)
    # the anchor in his right hand
    E = g('E'); E = E - C * (E @ C); E = nrm(E) if np.linalg.norm(E) > .05 else R['handR'] @ E0; F = np.stack([C, E, np.cross(C, E)], 1); fl = float(g('flip')[0]); W = about(np.cross(C, E), -180 * fl) @ F @ W0.T; R['weapon'] = W; head = W @ D0; X['weapon'] = X['handR'] + R['handR'] @ rel('handR', 'weapon') - head * (g('gp')[0] + .16) * AL
    for s, k in (('L', 1), ('R', -1)):
        a, f, h, t = 'leg' + s, 'shin' + s, 'foot' + s, 'toe' + s; heel, out = g(s + 'y'); X[a] = X['pelvis'] + R['pelvis'] @ rel('pelvis', a); F = eul(k * out, heel, 0); ball = P[t] * V(1, 1, 1) + g(s + 'F'); ank = ball - F @ rel(h, t); kn, an = limb(X[a], ank, np.linalg.norm(rel(a, f)), np.linalg.norm(rel(f, h)), nrm(F @ V(.10 * k, 0, 1) + .5 * R['pelvis'] @ V(.12 * k, 0, 1)))
        X[f] = kn; X[h] = an; R[a] = arc(R['pelvis'] @ rel(a, f), kn - X[a]) @ R['pelvis']; R[f] = arc(R[a] @ rel(f, h), an - kn) @ R[a]; R[h] = F; X[t] = an + F @ rel(h, t); R[t] = eul(k * out, min(heel, 0), 0)
    return R, X
def bake(keys, seconds, loop=False, live=None, step=2, loose=None, still=False):          # still = a pose of his entrance: exactly as the owner liked it, no LAG, no WRIST
    n = int(round(seconds * FPS)) + 1; o = sample(keys, n, not (loop or still) if loose is None else loose)
    if still: o['Lw'][:] = 0
    if live:
        for i in range(n):
            for k, v in live(i / FPS).items(): o[k][i] = o[k][i] + v
    mem = {}; fr = [solve(o, i, mem) for i in range(n)]
    if loop: fr = [solve(o, i, mem) for i in range(n)]
    rot = {b: np.stack([(fr[i][0][PAR[b]].T if PAR[b] else np.eye(3)) @ fr[i][0][b] for i in range(n)]) for b in NAMES}; slide = np.stack([f[0]['handR'].T @ (f[1]['weapon'] - f[1]['handR']) for f in fr]); low = min(anchor_low(f) for f in fr); reach = max(np.linalg.norm(f[1]['handR'] + f[0]['handR'] @ HAND['R']['off'] - o['RH'][i]) for i, f in enumerate(fr))
    return dict(rot=rot, hips=np.stack([f[1]['pelvis'] for f in fr]), n=n, step=step, slide=slide, fr=fr, low=low, reach=reach)
def anchor_points(f):                      # ring, both barbs, crown in the world
    W, x = f[0]['weapon'], f[1]['weapon']; return np.stack([x + W @ (D0 * (a + .16) * AL + E0 * b * AL) for a, b in ((-.48, 0), (.35, .21), (.35, -.21), (.505, 0))])
anchor_low = lambda f: anchor_points(f)[:, 1].min()
