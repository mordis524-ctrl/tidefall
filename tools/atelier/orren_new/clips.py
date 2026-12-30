"""How the new Orren moves. A clip is a list of keys (seconds, pose); a pose holds only what changes and runs smoothly through its keys. Places in meters in his own space: x to his left, y up from the floor, z forward. He has no legs, he hangs in the air.
  hip   where his hips are (from their resting place; y .35 = his robes just off the floor)    hipR spine head = turn, bend, tilt in degrees (+ turn = to his left, + bend = forward, + tilt = to his left)
  RH LH   his fists     RD LD   where the blades point (long sword right, broad sword left)     Re Le   where the elbows point     sh = both shoulders up, degrees
mirror(keys) does the same move with the other hand (the swords stay where they are)."""
import os, numpy as np
from scipy.interpolate import PchipInterpolator
import rig
from rig import V, M_, SIDE, GRIP0, S, ss, LIVE
if rig.ROBE_AT is None: rig.load(os.environ['RAW'])
FPS = 30; P, PAR = rig.bones(); NAMES = [n for n in P if not n.startswith(LIVE)]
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
    d = target - a; L = np.linalg.norm(d); u = d / (L + 1e-9); L = np.clip(L, abs(l1 - l2) * 1.02 + .25, (l1 + l2) * .9985); x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = np.sqrt(max(l1 * l1 - x * x, 0)); p = pole - u * (pole @ u); return a + u * x + nrm(p) * h, a + u * L
def swing(R, ax):
    v = V(R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]); return np.degrees(2 * np.arctan2(v @ ax / 2 / np.sqrt(max(1e-9, 1 + np.trace(R))), np.sqrt(max(1e-9, 1 + np.trace(R))) / 2)) if np.trace(R) > -.999 else 180.
HAND = {}
for s, k in (('L', 1), ('R', -1)):
    m = V(k, 1, 1); d = nrm((V(*SIDE['i1'][1:]) - V(*SIDE['p1'][1:])) * m); f = (V(*SIDE['m1'][1:]) + V(*SIDE['r1'][1:])) / 2 - V(*SIDE['hand'][1:]); f = nrm(f * m); f = nrm(f - d * (f @ d)); HAND[s] = dict(d=d, f=f, A=np.stack([d, f, np.cross(d, f)], 1), off=P['weapon' + s] - P['hand' + s])
REST = dict(hip=(0, .35, 0), hipR=(0, 0, 0), spine=(6, 6, 0), head=(0, 6, 0), RH=(-1.62, 3.55, .55), RD=(-.55, -.62, .62), LH=(1.62, 3.55, .55), LD=(.55, -.62, .62), Re=(-.75, -.25, -.75), Le=(.75, -.25, -.75), sh=(0,), Rg=(1,), Lg=(1,))
REST['spine'] = (0, 6, 0)
LAG = dict(hip=-.06, hipR=-.055, spine=-.02, head=.03)
def mirror(keys):
    out = []
    for t, p in keys:
        q = {}
        for k, v in p.items():
            v = tuple(np.atleast_1d(v)); k2 = {'RH': 'LH', 'LH': 'RH', 'RD': 'LD', 'LD': 'RD', 'Re': 'Le', 'Le': 'Re', 'Rg': 'Lg', 'Lg': 'Rg'}.get(k, k); q[k2] = (-v[0], v[1], v[2]) if k in ('hip', 'RH', 'LH', 'RD', 'LD', 'Re', 'Le') else (-v[0], v[1], -v[2]) if k in ('hipR', 'spine', 'head') else v
        out.append((t, q))
    return out
def sample(keys, n, loose):
    t0 = np.arange(n) / FPS; out = {}
    for k in REST:
        t = t0 - (LAG.get(k, 0) if loose else 0); pts = [(a, p[k]) for a, p in keys if k in p]
        if not pts: out[k] = np.repeat(np.atleast_2d(np.array(REST[k], float)), n, 0); continue
        T = [a for a, _ in pts]; A = np.array([np.atleast_1d(np.array(b, float)) for _, b in pts])
        if T[0] > 0: T = [0] + T; A = np.vstack([A[:1], A])
        out[k] = np.repeat(A[:1], n, 0) if len(T) == 1 else PchipInterpolator(T, A, axis=0)(np.clip(t, T[0], T[-1]))
    return out
WRIST = 62., 16.
def wrist(H, fa, f0):
    f = H @ f0; a = np.degrees(np.arccos(np.clip(f @ fa, -1, 1))); m, k = WRIST; over = a - (m - k)
    return H if over <= 0 else about(np.cross(f, fa), a - (m - k) - k * (1 - np.exp(-over / k))) @ H
rel = lambda a, b: P[b] - P[a]
CURL = dict(i=(10, 14), m=(9, 12), r=(9, 12), p=(8, 12), t=(4, 10))
def solve(o, i, mem):
    R, X = {}, {}; g = lambda k: o[k][i]
    R['pelvis'] = eul(*g('hipR')); X['pelvis'] = P['pelvis'] + g('hip'); sp = g('spine'); R['spine'] = R['pelvis'] @ eul(*(sp * .4)); X['spine'] = X['pelvis'] + R['pelvis'] @ rel('pelvis', 'spine'); R['chest'] = R['spine'] @ eul(*(sp * .6)); X['chest'] = X['spine'] + R['spine'] @ rel('spine', 'chest')
    h = g('head'); R['neck'] = R['chest'] @ eul(*(h * .4)); X['neck'] = X['chest'] + R['chest'] @ rel('chest', 'neck'); R['head'] = R['neck'] @ eul(*(h * .6)); X['head'] = X['neck'] + R['neck'] @ rel('neck', 'head')
    for s, k in (('R', -1), ('L', 1)):
        d, grip, pole = nrm(g(s + 'D')), g(s + 'H'), g(s + 'e'); sh, a, f, tw, h, w_ = ('sh' + s, 'arm' + s, 'fore' + s, 'twist' + s, 'hand' + s, 'weapon' + s); Q = HAND[s]; L1, L2 = np.linalg.norm(rel(a, f)), np.linalg.norm(rel(f, h))
        X[sh] = X['chest'] + R['chest'] @ rel('chest', sh); base = X['chest'] + R['chest'] @ rel('chest', a); v = R['chest'].T @ (grip - base); u = nrm(v) * min(1, np.linalg.norm(v) / 2.0)          # the collarbone goes along when the arm goes up or across
        R[sh] = R['chest'] @ eul(k * -np.clip(u[2] * 12, -10, 14), 0, k * (-np.clip(u[1] + .45, 0, 1.45) * 15 - g('sh')[0])); X[a] = X[sh] + R[sh] @ rel(sh, a); pole = R['pelvis'] @ pole; w = grip - V(0, 0, .2); fing = mem.get(s, V(0, -1, 0))
        for _ in range(9):
            e, wr = limb(X[a], w, L1, L2, pole); fa = nrm(wr - e); q = fa - d * (fa @ d); m = np.linalg.norm(q); q = nrm(q + fing * max(0, .35 - m)); q = nrm(q - d * (q @ d)); fing = q; H = wrist(np.stack([d, q, np.cross(d, q)], 1) @ Q['A'].T, fa, Q['f']); w = grip - H @ Q['off']
        mem[s] = fing; X[f] = e; X[h] = wr; R[a] = arc(R['chest'] @ rel(a, f), e - X[a]) @ R['chest']; Rf = arc(R[a] @ rel(f, h), wr - e) @ R[a]
        roll = np.clip(swing(H @ Rf.T, fa), -150, 150); R[f] = about(fa, roll * .22) @ Rf; X[tw] = X[f] + R[f] @ rel(f, tw); R[tw] = about(fa, roll * .72) @ Rf; R[h] = H
        ax = H @ Q['d'] * k; g_ = float(g(s + 'g')[0])
        for n, (c1, c2) in CURL.items():
            x_ = ax if n != 't' else -ax; R[n + '1' + s] = about(x_, c1 * g_ * -1) @ H; X[n + '1' + s] = X[h] + H @ rel(h, n + '1' + s); R[n + '2' + s] = about(x_, -(c1 + c2) * g_) @ H; X[n + '2' + s] = X[n + '1' + s] + R[n + '1' + s] @ rel(n + '1' + s, n + '2' + s)
        R[w_] = H; X[w_] = X[h] + H @ rel(h, w_)
    return R, X
BLADE = dict(R=(3.62, 'long'), L=(3.20, 'broad'))          # from fist to tip, meters
def tips(f): return {s: f[1]['weapon' + s] + f[0]['weapon' + s] @ HAND[s]['d'] * BLADE[s][0] for s in 'RL'}
def bake(keys, seconds, loop=False, live=None, loose=None):
    n = int(round(seconds * FPS)) + 1; o = sample(keys, n, not loop if loose is None else loose)
    if live:
        for i in range(n):
            for k, v in live(i / FPS).items(): o[k][i] = o[k][i] + v
    mem = {}; fr = [solve(o, i, mem) for i in range(n)]
    if loop: fr = [solve(o, i, mem) for i in range(n)]
    rot = {b: np.stack([(fr[i][0][PAR[b]].T if PAR[b] else np.eye(3)) @ fr[i][0][b] for i in range(n)]) for b in NAMES}; low = min(t[1] for f in fr for t in tips(f).values()); reach = max(np.linalg.norm(f[1]['weapon' + s] - o[s + 'H'][i]) for i, f in enumerate(fr) for s in 'RL')
    return dict(rot=rot, hips=np.stack([f[1]['pelvis'] for f in fr]), n=n, fr=fr, low=low, reach=reach)
