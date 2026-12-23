"""THE LIGHTHOUSE CRAB'S FIGHT CLIPS (job 19). His body, his picture and his first three clips stay exactly as they are: this file only
adds clips, straight into the finished .glb (no Blender needed, a minute on a slow machine).
    python3 boss_moves.py                 makes them all and writes ../../assets/models/blender/lighthouse_crab.glb
    python3 boss_moves.py look rise 0,.5,1   a contact sheet of poses, /tmp/crab_rise.jpg (no browser)
    python3 boss_moves.py tips            where the big claw is at the moment of each blow (for js/data/lighthouseCrab.js)
A clip = channels of keys (seconds, values...). Front is -Y, +X is his left (the small claw), z is up, 1 unit = CRAB_MODEL.height/4.6 metres.
  pos x y z | ang yaw roll pitch | R / L (wrist x y z, direction x y z, turn, open) in the body's own space | eye rx ry rz | lid | jaw
  tuck 0..1 legs folded against the shell | shell / top: extra lean of the tower and of the lamp house (rx, ry)
The seconds of the blows are repeated in js/data/lighthouseCrab.js (CRAB_BODY): change both."""
import sys, os, json, struct, numpy as np
from anim import *
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/models/lighthouse_crab.glb'; OUT = HERE + '/../../assets/models/blender/lighthouse_crab.glb'

# ---------- the solver of anim.py, with three things more: a free body (barrel roll), folded legs, claws in the body's own space ----------
def solve2(ctrl, nf, loop):
    sub = 6; dt = 1 / FPS / sub; st = {}; out = []; warm = nf * 3 if loop else 12; prev = {}
    for f in range(-warm, nf + 1):
        for su in range(sub):
            if f == nf and su > 0: break
            t = f + su / sub; c = ctrl((t % nf if loop else max(t, 0)) / FPS); D = {'root': I}; pv = PIV['body']
            D['body'] = c['B'] if c.get('B') is not None else tr(*c['pos']) @ about(pv, rot('z', c['ang'][0]) @ rot('y', c['ang'][1]) @ rot('x', c['ang'][2])); B = D['body']; Br = B[:3, :3]
            def spring(n):
                for (nm, par, p0, q0, fr, dm, lim) in SPR:
                    if nm != n: continue
                    Dp = D[par]; h = lambda v: (Dp @ np.array([*v, 1.]))[:3]; p = h(p0); L = np.linalg.norm(q0 - p0); tg = h(q0)
                    if n == 'lamp': tg = p + np.array([0, 0, -L]) * .4 + (tg - p) * .6; tg = p + (tg - p) / (np.linalg.norm(tg - p) + 1e-9) * L
                    if n not in st: st[n] = [tg.copy(), np.zeros(3)]
                    x, v = st[n]; w = 2 * PI * fr; pp = prev.get(n, p); pv_ = (p - pp) / dt; prev[n] = p
                    a = w * w * (tg - x) - 2 * dm * w * (v - (pv_ if n != 'lamp' else pv_ * .3)); a += c.get('gust', 0) * np.array([1, .3, 0]) * (1.2 if n.startswith(('weed', 'ant')) else 0)
                    v = v + a * dt; x = x + v * dt; d = x - p; d /= np.linalg.norm(d) + 1e-9; bd = (h(q0) - p) / L; ang = np.degrees(np.arccos(np.clip(d @ bd, -1, 1))); lm = lim
                    if n == 'lamp': l = np.linalg.inv((Dp @ TOP)[:3, :3]) @ d; az = np.degrees(np.arctan2(l[0], -l[1])); lm = 15 + 25 * np.clip(1 - (abs(az) - 8) / 16, 0, 1)
                    if ang > lm: ax = np.cross(bd, d); d = (raa(ax, np.radians(lm)) @ np.array([*bd, 0]))[:3]; x = p + d * L; v = pv_ + (v - pv_) * .45
                    else: x = p + d * L
                    v = v - d * ((v - pv_) @ d); st[n] = [x, v]; M = about(p, between(bd, d)) @ Dp
                    e = c.get(n); e = (c['ant'][0], 0) if n.startswith('ant') and n.endswith('_1') and 'ant' in c else e
                    if e is not None: M = about(p, Dp[:3, :3] @ (rot('y', e[1]) @ rot('x', e[0]))[:3, :3] @ Dp[:3, :3].T if False else _r(Dp, e)) @ M
                    return M
            for n in ('shell', 'top', 'lamp', 'float'): D[n] = spring(n)
            for k in 'RL':
                A_, Ms = SP[k]; a = c[k]; fr = [B @ m for m in armpose(A_, a[:3], a[3:6], a[6], I)]; f0 = A0[k]
                D['arm1' + k] = fr[0] @ np.linalg.inv(f0[0]); D['arm2' + k] = fr[1] @ np.linalg.inv(f0[1]); D['claw' + k] = fr[2] @ np.linalg.inv(f0[2])
                D['fing' + k] = D['claw' + k] @ about(PIV['fing' + k], raa(noscale(Ms)[:3, 1], -np.radians(max(0, a[7]))))
            for n, *_ in SPR:
                if n.startswith(('weed', 'ant')): D[n] = spring(n)
        for s, k in ((1, 'L'), (-1, 'R')):
            e = c['eye' + k]; D['eye' + k] = B @ about(PIV['eye' + k], rot('x', e[0]) @ rot('y', s * e[1]) @ rot('z', e[2])); D['lid' + k] = D['eye' + k] @ about(PIV['lid' + k], rot('x', c['lid'][0]))
            D['jaw' + k] = B @ about(PIV['jaw' + k], rot('y', s * c['jaw'][0]))
        u = c['tuck'][0]
        for k in LG0:
            hip = (B @ np.array([*HIPS[k], 1]))[:3]; s = 1 if k[0] == 'L' else -1; ft = np.array(FEET[k]) + c['feet'].get(k, 0)
            if u > 0:   # folded: worked out in the body's own space, then carried by it
                tk = np.array(HIPS[k]) + (s * .56, {'1': -.10, '2': .10, '3': .28}[k[1]], -.36); lf = (np.linalg.inv(B) @ np.array([*ft, 1]))[:3]; fr = [B @ m for m in legpose(np.array(HIPS[k]), lf * (1 - u) + tk * u)]
            else: fr = legpose(hip, ft)
            for i, ch in enumerate('ABC'): D['leg' + ch + k] = fr[i] @ np.linalg.inv(LG0[k][i])
        if f >= 0: out.append({n: D[n].copy() for n in ORDER})
    return out
def _r(Dp, e): m = np.eye(4); R = (rot('y', e[1]) @ rot('x', e[0]))[:3, :3]; q = Dp[:3, :3]; m[:3, :3] = q @ R @ q.T; return m

# ---------- the mesh, to know what touches the floor ----------
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4, MAT4=16)
def read(path):
    b = open(path, 'rb').read(); l = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + l]), b[28 + l:]
def acc(j, bn, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(CT[a['componentType']]); n = NC[a['type']]; st = v.get('byteStride') or t.itemsize * n; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.stack([np.frombuffer(bn, t, a['count'], 0) if False else np.ndarray((a['count'],), t, bn, o + k * t.itemsize, (st,)) for k in range(n)], 1)
_m = None
def mesh():
    global _m
    if _m: return _m
    j, bn = read(SRC); jn = [j['nodes'][i]['name'] for i in j['skins'][0]['joints']]; V, W, J, T, C = [], [], [], [], []; o = 0
    import cv2; im = j['bufferViews'][j['images'][0]['bufferView']]; tex = cv2.imdecode(np.frombuffer(bn, 'u1', im['byteLength'], im.get('byteOffset', 0)), 1)
    for p in j['meshes'][0]['primitives']:
        at = p['attributes']; v = acc(j, bn, at['POSITION']).astype(float); V.append(np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)); W.append(acc(j, bn, at['WEIGHTS_0']) / 255.); J.append(acc(j, bn, at['JOINTS_0'])); T.append(acc(j, bn, p['indices']).reshape(-1, 3).astype(int) + o)
        if p['material'] == 0: uv = acc(j, bn, at['TEXCOORD_0']) / 65535.; C.append(tex[(uv[:, 1] * (tex.shape[0] - 1)).astype(int), (uv[:, 0] * (tex.shape[1] - 1)).astype(int)])
        else: C.append(np.full((len(v), 3), (120, 240, 255)))
        o += len(v)
    _m = dict(V=np.vstack(V), W=np.vstack(W), J=np.vstack(J), T=np.vstack(T), C=np.vstack(C), names=jn); return _m
def posed(D):
    m = mesh(); M = np.stack([D[n] for n in m['names']]); v = np.hstack([m['V'], np.ones((len(m['V']), 1))]); r = np.zeros((len(v), 3))
    for k in range(4): r += m['W'][:, k:k + 1] * np.einsum('nij,nj->ni', M[m['J'][:, k]], v)[:, :3]
    return r
def below(D, k):   # the lowest point of one claw
    m = mesh(); q = _part.get(k)
    if q is None: b = m['J'][np.arange(len(m['J'])), m['W'].argmax(1)]; q = _part[k] = [(n, m['V'][b == m['names'].index(n)]) for n in ('claw' + k, 'fing' + k)]
    return min(float((v @ D[n][2, :3] + D[n][2, 3]).min()) for n, v in q)
_part = {}
def shellLow(D):   # the lowest point of the tower alone: while he rolls, a claw may plough through the sand, but the tower never floats
    m = mesh(); v = posed(D); b = m['J'][np.arange(len(m['J'])), m['W'].argmax(1)]; return v[np.isin(b, [m['names'].index(n) for n in ('shell', 'top')]), 2].min()
def lift(D, dz):   # the whole pose up or down
    U = tr(0, 0, dz); return {n: (D[n] if n == 'root' else U @ D[n]) for n in D}

# ---------- key poses ----------
RB = (*BIG['wr'], *BIG['dir'], BIG['roll'], 6); LB = (*SML['wr'], *SML['dir'], SML['roll'], 10)
DOOR = (-.62, -1.02, .55, .95, -.30, .22, -20, 0); LTUCK = (.50, -1.22, .62, -.75, -.45, .35, 30, 0)      # the big claw closes the shell like a door
LOW = (-.62, -.72, .50, .15, -.12, -1, -20, 0)   # the claw folded under him
EYEIN = (-78, 6, 0)   # the eyes fold back into the hole of the tower
REST = dict(pos=(0, 0, 0), ang=(0, 0, 0), R=RB, L=LB, eye=(0, 0, 0), eye2=(0, 0, 0), lid=(-10,), jaw=(3,), tuck=(0,), shell=(0, 0), top=(0, 0), feet=(0,) * 6)
FN = ('L1', 'R1', 'L2', 'R2', 'L3', 'R3')
def K(**ch):
    """channels -> ctrl(t). A channel left out stays at rest. `feet` = six lifts; `gust`, `shake` = functions of t; eye2 = the right eye, added to the left"""
    F_ = {k: keyed([(r[0], tuple(r[1:])) for r in v]) if len(v) > 1 else (lambda t, q=np.array(v[0][1:], float): q) for k, v in ch.items() if isinstance(v, list)}; fn = {k: v for k, v in ch.items() if callable(v)}
    def ctrl(t):
        c = {k: (F_[k](t) if k in F_ else np.array(v, float)) for k, v in REST.items()}; c.update({k: F_[k](t) for k in F_ if k not in c})
        for k in ('pos', 'ang', 'R', 'L', 'shell', 'top'):
            if k + '_' in fn: c[k] = c[k] + np.array(fn[k + '_'](t))
        c['eyeL'] = c['eye']; c['eyeR'] = c['eye'] + c['eye2']; c['feet'] = {n: np.array([0, 0, c['feet'][i]]) for i, n in enumerate(FN)}; c['gust'] = fn['gust'](t) if 'gust' in fn else 0; c['B'] = fn['B'](t) if 'B' in fn else None; return c
    return ctrl
def with_(p, **k): i = dict(x=0, y=1, z=2, dx=3, dy=4, dz=5, roll=6, open=7); p = list(p); [p.__setitem__(i[n], v) for n, v in k.items()]; return tuple(p)
sn = np.sin; bmp = lambda t, a, b: float(bump(t, a, b))
UP = (-1.02, -.50, 1.62, .15, -.10, 1, -24, 40)      # the big claw over his head, wide open
CL = {}
def clip(name, sec, loop=False, fps=30, floor=False, **ch): CL[name] = dict(sec=sec, loop=loop, fps=fps, floor=floor, ch=ch)

# plain blows: across from his right, back again. The third is his old `slam` (the claw is up at .55 s and lands at .733 s)
clip('strike1', 1.35, pos=[(0, 0, 0, 0), (.38, .06, .14, .03), (.46, .06, .15, .03), (.60, -.04, -.28, -.05), (.80, 0, -.20, -.04), (1.35, 0, 0, 0)], ang=[(0, 0, 0, 0), (.38, -30, -7, -6), (.46, -32, -7, -6), (.60, 6, 5, 7), (.78, 30, 6, 5), (1.35, 0, 0, 0)],
     R=[(0, *RB), (.36, -1.42, -.62, 1.22, -.85, -.35, .45, -30, 36), (.46, -1.44, -.58, 1.24, -.9, -.3, .45, -30, 38), (.60, -.80, -1.62, .50, .25, -1, -.05, -20, 10), (.78, -.20, -1.50, .62, .95, -.55, .02, -20, 2), (.92, -.24, -1.46, .70, .9, -.6, .08, -24, 4), (1.35, *RB)],
     eye=[(0, 0, 0, 0), (.4, -8, 0, -14), (.62, 14, 0, 8), (1.35, 0, 0, 0)], lid=[(0, -10), (.4, 16), (.62, -26), (1.35, -10)], jaw=[(0, 3), (.4, 16), (.62, 2), (1.35, 3)])
clip('strike2', 1.25, pos=[(0, 0, 0, 0), (.26, 0, .10, 0), (.34, 0, .10, 0), (.50, -.02, -.26, -.04), (.72, 0, -.14, 0), (1.25, 0, 0, 0)], ang=[(0, 10, 3, 2), (.26, 34, 7, -3), (.34, 35, 7, -3), (.50, -4, -4, 6), (.68, -30, -7, 3), (1.25, 0, 0, 0)],
     R=[(0, -.5, -1.4, .75, .6, -.8, .05, -24, 6), (.26, -.05, -1.32, .98, .95, -.25, .35, -20, 22), (.34, -.05, -1.30, 1.0, .95, -.22, .38, -20, 24), (.50, -.75, -1.62, .52, -.1, -1, 0, -24, 12), (.68, -1.35, -.95, .72, -.95, -.45, .05, -34, 4), (1.25, *RB)],
     eye=[(0, 0, 0, 0), (.3, -6, 0, 12), (.52, 12, 0, -8), (1.25, 0, 0, 0)], lid=[(0, -10), (.3, 14), (.52, -24), (1.25, -10)], jaw=[(0, 3), (.3, 14), (.52, 2), (1.25, 3)])

# Q. the claw goes up and open, trembles, shoots forward and snaps shut at 1.05. Then it is stuck in the sand until 2.5
wig = lambda a, b, h: lambda t: h * sn(t * 24) * bmp(t, a, b)
clip('grab', 3.05, deep=lambda t: .03 + .42 * float(ss_(.95, 1.05, t) * ss_(2.55, 2.4, t)), pos=[(0, 0, 0, 0), (.45, .05, .24, -.06), (.90, .05, .30, -.05), (1.05, -.10, -.62, -.16), (1.25, -.08, -.58, -.12), (1.7, -.04, -.30, -.04), (1.95, -.08, -.54, -.12), (2.2, -.02, -.20, 0), (2.42, -.03, -.26, 0), (2.55, 0, .12, .04), (3.05, 0, 0, 0)],
     ang=[(0, 0, 0, 0), (.45, -14, -7, -14), (.90, -16, -8, -17), (1.05, 6, 6, 14), (1.25, 5, 5, 12), (1.7, 4, -3, 1), (1.95, 6, 5, 10), (2.2, 2, -4, -4), (2.42, 2, 2, 3), (2.55, -6, -4, -10), (3.05, 0, 0, 0)],
     R=[(0, *RB), (.45, *UP), (.90, *with_(UP, z=1.68, open=46)), (1.05, -.62, -1.72, .42, .18, -1, -.22, -20, 0), (1.25, -.62, -1.70, .44, .18, -1, -.24, -20, 0), (1.7, -.66, -1.62, .58, .18, -1, -.34, -22, 0), (1.95, -.62, -1.70, .46, .18, -1, -.26, -20, 0), (2.2, -.68, -1.60, .60, .2, -1, -.36, -22, 0), (2.42, -.64, -1.66, .55, .2, -1, -.3, -22, 0), (2.58, -1.05, -.95, 1.35, .15, -.6, .8, -28, 30), (3.05, *RB)], R_=lambda t: [0, 0, .02 * sn(t * 60) * bmp(t, .55, .95), 0, 0, 0, 0, 0],
     L=[(0, *LB), (.5, *with_(LB, z=1.0, dz=.8, open=30)), (1.05, *LB), (1.6, *with_(LB, y=-1.34, z=.42, dz=-.5)), (2.4, *with_(LB, y=-1.34, z=.42, dz=-.5)), (2.6, *with_(LB, z=1.05, dz=.9, open=34)), (3.05, *LB)],
     eye=[(0, 0, 0, 0), (.5, -12, 0, 6), (1.05, 18, 0, 0), (1.5, 12, 8, -6), (2.3, 14, 8, -6), (2.6, -10, 0, 0), (3.05, 0, 0, 0)], lid=[(0, -10), (.5, 22), (.9, 26), (1.05, -30), (1.4, -30), (1.7, 30), (2.4, 34), (2.6, -32), (3.05, -10)], jaw=[(0, 3), (.9, 22), (1.05, 0), (3.05, 3)])
# he has the hero: up, a squeeze, and away. The hero leaves the claw at 1.05
clip('squeeze', 1.75, pos=[(0, -.10, -.5, -.12), (.35, 0, .02, .03), (.8, 0, .10, .02), (1.05, 0, -.3, -.02), (1.75, 0, 0, 0)], ang=[(0, 6, 6, 12), (.35, -8, -4, -9), (.8, -24, -8, -12), (1.05, 16, 6, 8), (1.25, 22, 6, 6), (1.75, 0, 0, 0)],
     R=[(0, -.62, -1.72, .42, .18, -1, -.22, -20, 4), (.35, -.95, -1.25, 1.42, .2, -.85, .55, -26, 12), (.8, -1.25, -.75, 1.55, -.3, -.4, .9, -28, 12), (1.05, -.55, -1.66, 1.1, .3, -1, .25, -20, 44), (1.25, -.35, -1.62, .95, .6, -1, .05, -20, 38), (1.75, *RB)], R_=lambda t: [.03 * sn(t * 55) * bmp(t, .3, .85), 0, .03 * sn(t * 63) * bmp(t, .3, .85), 0, 0, 0, 0, -5 * bmp(t, .4, .6) - 5 * bmp(t, .6, .8)],
     eye=[(0, 14, 0, 0), (.4, -6, 0, -16), (.85, -8, 0, -18), (1.1, 6, 0, 8), (1.75, 0, 0, 0)], lid=[(0, -28), (.4, 24), (.8, 30), (1.1, -28), (1.75, -10)], jaw=[(0, 3), (.4, 20), (.8, 22), (1.1, 2), (1.75, 3)])

# W. he braces himself, the tower goes back, then he leans into the light and holds it. The beam starts at 1.2
hum = lambda t: .012 * sn(t * 37) * float(ss_(1.15, 1.4, t) * ss_(6.6, 6.2, t))
def ss_(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
BR = with_(RB, x=-1.38, y=-1.0, z=.72, dx=-.35, dy=-1, dz=-.12, open=20); BL = with_(LB, x=1.02, y=-1.1, z=.55, dx=.3, dz=-.1, open=26)
clip('beam', 7.0, fps=20, pos=[(0, 0, 0, 0), (.55, 0, .20, -.20), (1.02, 0, .24, -.22), (1.22, 0, -.14, .02), (1.6, 0, -.08, -.02), (6.2, 0, -.08, -.02), (7.0, 0, 0, 0)], pos_=lambda t: [hum(t), 0, hum(t + .4)], ang=[(0, 0, 0, 0), (.55, 0, 0, -9), (1.02, 0, 0, -11), (1.22, 0, 0, 9), (1.6, 0, 0, 6), (6.2, 0, 0, 6), (7.0, 0, 0, 0)],
     R=[(0, *RB), (.55, *with_(RB, z=1.25, dz=.6, open=24)), (1.02, *with_(RB, z=1.3, dz=.7, open=28)), (1.22, *BR), (6.2, *BR), (7.0, *RB)], L=[(0, *LB), (.55, *with_(LB, z=1.05, dz=.8, open=24)), (1.02, *with_(LB, z=1.08, dz=.85, open=28)), (1.22, *BL), (6.2, *BL), (7.0, *LB)],
     eye=[(0, 0, 0, 0), (.5, -24, 0, 0), (1.0, -26, 0, 0), (1.25, 10, 0, 0), (6.2, 8, 0, 0), (7.0, 0, 0, 0)], lid=[(0, -10), (.5, -34), (1.0, -34), (1.25, 24), (6.2, 22), (7.0, -10)], jaw=[(0, 3), (1.0, 18), (1.25, 10), (6.2, 12), (7, 3)], shell=[(0, 0, 0), (.55, 5, 0), (1.02, 7, 0), (1.22, -7, 0), (1.6, -5, 0), (6.2, -5, 0), (7, 0, 0)])

# E. everything goes into the shell, the big claw shuts it, he tips onto his side and rolls like a barrel. Rolling starts at 1.15
ROLL = dict(tip=1.0, go=1.15, metres=1.62)   # metres of road for one radian: the barrel's radius in the game (CRAB_KIT.E.speed is the road)
def barrel(theta, tip):   # tip 0..1 = upright .. on his side, tower to his left
    return rot('x', np.degrees(theta)) @ rot('y', 90 * tip) @ rot('x', 11 * tip) @ tr(0, .10 * tip, -1.75 * tip)
def rollB(t, speed=12.5 / 1.0):   # one radian per 1.62 m of road
    tip = float(ss_(.42, .98, t)) ; back = -.55 * float(ss_(.62, 1.02, t)) * float(ss_(1.28, 1.1, t)); th = max(0, t - 1.15); return barrel(back + (th * speed / ROLL['metres'] if t > 1.15 else 0), tip) @ tr(0, 0, 0)
inR = [(0, *RB), (.22, *with_(RB, z=1.2, dz=.5, open=26)), (.55, *DOOR), (.6, *DOOR)]; inL = [(0, *LB), (.22, *with_(LB, z=1.0, dz=.7, open=26)), (.5, *LTUCK), (.6, *LTUCK)]
clip('roll', 3.4, floor=True, B=rollB, R=inR, L=inL, tuck=[(0, 0), (.12, 0), (.46, 1), (.5, 1)], eye=[(0, 0, 0, 0), (.2, -10, 0, 0), (.42, *EYEIN), (.5, *EYEIN)], lid=[(0, -10), (.15, -34), (.36, 70), (.5, 78)])
# still on his side: he rocks back and goes again. Rolling starts at .8
def againB(t): th = max(0, t - .8); return barrel(.20 * sn(t * 9) * float(ss_(.5, .2, t)) - .6 * float(ss_(.1, .62, t)) * float(ss_(.95, .76, t)) + th * 12.5 / ROLL['metres'], 1)
TK = dict(R=[(0, *DOOR)], L=[(0, *LTUCK)], tuck=[(0, 1)], eye=[(0, *EYEIN)], lid=[(0, 78)])
clip('reroll', 3.0, floor=True, B=againB, **TK)
# he comes to rest, falls back on his feet and shakes his head. Free hits all the way
def upB(t): return tr(0, 0, 0) @ barrel(.42 * np.exp(-t * 4.2) * sn(t * 14), 1 - float(ss_(.55, .95, t)) + .08 * np.exp(-max(0, t - .95) * 5) * sn(max(0, t - .95) * 16))
clip('unroll', 2.3, floor=True, B=upB, R=[(0, *DOOR), (.9, *DOOR), (1.12, *with_(RB, x=-1.35, z=.45, dz=-.2, open=26)), (1.7, *with_(RB, z=.6, dz=-.15, open=16)), (2.3, *RB)], L=[(0, *LTUCK), (.9, *LTUCK), (1.12, *with_(LB, x=1.0, z=.4, dz=-.2, open=30)), (1.7, *with_(LB, z=.45, dz=-.1)), (2.3, *LB)],
     tuck=[(0, 1), (.82, 1), (1.08, 0), (2.3, 0)], eye=[(0, *EYEIN), (.95, *EYEIN), (1.18, -10, 8, 0), (1.4, 12, 14, 18), (1.65, 12, 14, -18), (1.9, 6, 8, 10), (2.3, 0, 0, 0)], eye2=[(0, 0, 0, 0), (1.2, 0, 0, 0), (1.45, 8, 0, -30), (1.75, -6, 0, 30), (2.3, 0, 0, 0)], lid=[(0, 78), (1.0, 78), (1.2, -34), (1.5, 26), (1.9, 30), (2.3, -10)], jaw=[(0, 0), (1.1, 0), (1.3, 20), (2.3, 3)])

# R. one turn of the lights: he draws himself together, throws both claws up and stands tall while the beams go round. They start at .95
HI = with_(UP, x=-1.22, y=-.62, z=1.5, dx=-.35, dy=-.2, dz=1, open=34); HL = with_(LB, x=.95, y=-.95, z=1.22, dx=.35, dy=-.3, dz=1, open=36)
clip('spokes', 3.5, fps=24, pos=[(0, 0, 0, 0), (.45, 0, .05, -.24), (.8, 0, .06, -.26), (.98, 0, -.02, .16), (1.3, 0, 0, .10), (2.9, 0, 0, .10), (3.5, 0, 0, 0)], ang=[(0, 0, 0, 0), (.45, 0, 0, 7), (.8, 0, 0, 8), (.98, 0, 0, -9), (1.3, 0, 0, -6), (2.9, 0, 0, -6), (3.5, 0, 0, 0)], ang_=lambda t: [0, 3.2 * sn((t - .98) * 5.2) * float(ss_(1.0, 1.4, t) * ss_(3.1, 2.8, t)), 0],
     R=[(0, *RB), (.45, *with_(DOOR, z=.62)), (.8, *with_(DOOR, z=.6)), (.98, *HI), (1.3, *HI), (2.9, *HI), (3.5, *RB)], L=[(0, *LB), (.45, *LTUCK), (.8, *LTUCK), (.98, *HL), (1.3, *HL), (2.9, *HL), (3.5, *LB)], R_=lambda t: [0, 0, 0, 0, 0, 0, 0, -30 * (bmp(t, 1.25, 1.5) + bmp(t, 1.75, 2.0) + bmp(t, 2.25, 2.5))], L_=lambda t: [0, 0, 0, 0, 0, 0, 0, -30 * (bmp(t, 1.5, 1.75) + bmp(t, 2.0, 2.25) + bmp(t, 2.5, 2.75))],
     eye=[(0, 0, 0, 0), (.42, -30, 0, 0), (.8, -34, 0, 0), (1.0, -10, 0, 0), (2.9, -6, 0, 0), (3.5, 0, 0, 0)], lid=[(0, -10), (.5, 60), (.8, 62), (1.0, -34), (2.9, -30), (3.5, -10)], jaw=[(0, 3), (.8, 0), (1.0, 24), (2.9, 20), (3.5, 3)])

# his own light in his eyes: he throws the claws in front of them and staggers back
clip('blind', 1.5, pos=[(0, 0, 0, 0), (.14, 0, .34, .06), (.4, .10, .42, -.02), (.75, -.12, .36, 0), (1.1, .06, .22, -.04), (1.5, 0, .05, -.10)], ang=[(0, 0, 0, 0), (.14, 0, 0, -20), (.4, 10, 9, -15), (.75, -12, -9, -11), (1.1, 6, 5, -4), (1.5, 0, 3, 5)],
     R=[(0, *RB), (.16, -.72, -1.30, 1.50, .75, -.35, .55, -10, 8), (.8, -.70, -1.30, 1.48, .75, -.35, .5, -10, 4), (1.2, -.95, -1.35, 1.0, .5, -.9, .1, -26, 10), (1.5, -1.10, -1.30, .50, .3, -1, -.25, -40, 14)], L=[(0, *LB), (.16, .55, -1.35, 1.15, -.5, -.2, .9, 20, 6), (.8, .55, -1.35, 1.15, -.5, -.2, .9, 20, 6), (1.5, .85, -1.28, .42, -.1, -1, -.2, 48, 14)],
     eye=[(0, 0, 0, 0), (.12, -34, 0, 0), (.4, 22, 0, 0), (1.5, 24, 6, 0)], lid=[(0, -10), (.10, -36), (.22, 76), (1.1, 76), (1.5, 36)], jaw=[(0, 3), (.14, 28), (.8, 22), (1.5, 8)], top=[(0, 0, 0), (.14, 10, 0), (.5, -4, 6), (.9, 3, -6), (1.5, 0, 0)])
w2 = lambda t, k=1, p=0: sn(2 * PI * t / 2 * k + p)
clip('stunned', 2, loop=True, pos=[(0, 0, .04, -.12)], pos_=lambda t: [.07 * w2(t), 0, .02 * w2(t, 2)], ang=[(0, 0, 0, 5)], ang_=lambda t: [3 * w2(t, 1, .6), 6 * w2(t), 2 * w2(t, 2, .4)], R=[(0, -1.10, -1.30, .50, .3, -1, -.25, -40, 14)], R_=lambda t: [0, .03 * w2(t, 1, 1), .05 * w2(t, 2), 0, 0, .06 * w2(t, 2, .8), 0, 6 * w2(t, 1)], L=[(0, .85, -1.28, .42, -.1, -1, -.2, 48, 14)], L_=lambda t: [0, 0, .04 * w2(t, 2, 1), 0, 0, 0, 0, 6 * w2(t, 1, 2)],
     eye=[(0, 20, 6, 0)], eyes=lambda t: 0, lid=[(0, 30)], jaw=[(0, 8)], gust=lambda t: 1.4 * w2(t))
# a phase is over: up on his toes, both claws wide, and three snaps
clip('rage', 2.0, pos=[(0, 0, 0, 0), (.4, 0, .14, -.22), (.72, 0, -.10, .16), (1.5, 0, -.06, .12), (2.0, 0, 0, 0)], ang=[(0, 0, 0, 0), (.4, 0, 0, 8), (.72, 0, 0, -12), (1.5, 0, 0, -9), (2.0, 0, 0, 0)], ang_=lambda t: [4 * sn(t * 30) * bmp(t, .7, 1.6), 0, 0],
     R=[(0, *RB), (.4, *DOOR), (.72, *HI), (1.5, *HI), (2.0, *RB)], L=[(0, *LB), (.4, *LTUCK), (.72, *HL), (1.5, *HL), (2, *LB)], R_=lambda t: [0, 0, 0, 0, 0, 0, 0, -32 * (bmp(t, .85, 1.02) + bmp(t, 1.05, 1.22) + bmp(t, 1.25, 1.42))], L_=lambda t: [0, 0, 0, 0, 0, 0, 0, -32 * (bmp(t, .95, 1.12) + bmp(t, 1.15, 1.32))],
     eye=[(0, 0, 0, 0), (.4, -30, 0, 0), (.72, -12, 0, 0), (1.5, -8, 0, 0), (2, 0, 0, 0)], lid=[(0, -10), (.4, 50), (.72, -36), (1.5, -30), (1.7, 14), (2, -10)], jaw=[(0, 3), (.7, 26), (1.5, 24), (2, 3)])

# THE WAKING. He lies folded under the sand (the scene sinks him 1.05 units), only the old lighthouse looks out. .0 to 1.7 nothing but a shiver
clip('rise', 5.0, deep=lambda t: .03 + 2.2 * float(ss_(2.35, 2.0, t)), ant=[(0, 88), (2.35, 88), (2.8, 0), (5, 0)], pos=[(0, 0, 0, 0), (2.0, 0, 0, 0), (2.75, 0, .04, .14), (3.0, 0, 0, -.10), (3.25, 0, 0, .02), (5, 0, 0, 0)], ang=[(0, 0, 0, 0), (1.95, 0, 0, 0), (2.2, 0, 5, 3), (2.5, 0, -5, -4), (2.8, 0, 2, -9), (3.02, 0, 0, 5), (3.3, 0, 0, 0), (4.0, 0, 0, -4), (4.3, 0, 0, -9), (4.7, 0, 0, -6), (5, 0, 0, 0)],
     ang_=lambda t: [1.0 * sn(t * 44) * bmp(t, 1.0, 1.35) + 1.6 * sn(t * 44) * bmp(t, 1.55, 2.0) + 9 * sn(t * 21) * bmp(t, 3.25, 3.95), 1.2 * sn(t * 39) * bmp(t, 1.55, 2.0), 0],
     tuck=[(0, 1), (2.0, 1), (2.72, 0), (5, 0)], R=[(0, *LOW), (1.95, *LOW), (2.35, -.95, -1.1, 1.3, -.1, -.5, 1, -30, 20), (2.72, -1.35, -1.1, .62, -.2, -1, -.2, -40, 20), (3.4, *RB), (4.0, *with_(RB, z=1.15, dz=.4)), (4.26, *HI), (4.7, *HI), (5, *RB)], R_=lambda t: [0, 0, 0, 0, 0, 0, 0, -30 * (bmp(t, 4.36, 4.5) + bmp(t, 4.54, 4.68))],
     L=[(0, *LTUCK), (2.1, *LTUCK), (2.5, .95, -1.05, 1.0, .3, -.6, .9, 40, 20), (2.8, *with_(LB, z=.5, dz=-.1)), (3.4, *LB), (4.0, *LB), (4.26, *HL), (4.7, *HL), (5, *LB)],
     eye=[(0, *EYEIN), (2.55, *EYEIN), (2.78, -14, 0, 0), (3.0, 4, 0, 0), (3.3, 0, 0, 0), (4.3, -8, 0, 0), (5, 0, 0, 0)], eye2=[(0, 0, 0, 0), (2.5, 0, 0, 0), (2.72, -62, 0, 0), (2.9, -54, 0, 0), (3.12, 0, 0, 0), (5, 0, 0, 0)],   # the left eye is up a moment before the right one
     lid=[(0, 78), (2.7, 78), (2.95, 52), (3.35, 70), (3.6, 20), (3.8, 60), (3.98, -30), (4.7, -36), (5, -10)], jaw=[(0, 0), (4.0, 0), (4.3, 26), (4.7, 24), (5, 3)])
# THE END. Hit, two steps that don't hold him, one last time up toward his own light, then down. The small claw lifts once more
SP2 = dict()
clip('fall', 7.0, pos=[(0, 0, 0, 0), (.16, 0, .22, .05), (.6, -.14, .14, -.12), (1.05, .16, .06, -.14), (1.5, 0, .05, -.06), (1.95, 0, .10, .17), (2.2, 0, .10, .18), (2.52, .02, -.10, -.40), (2.68, .02, -.10, -.34), (2.9, .02, -.10, -.42), (7, .02, -.10, -.43)],
     ang=[(0, 0, 0, 0), (.16, 0, 0, -17), (.6, 14, -11, 4), (1.05, -14, 12, 6), (1.5, 4, -3, 0), (1.95, 0, 0, -16), (2.2, 0, 2, -15), (2.52, -3, 6, 8), (2.7, -3, 4, 4), (3.0, -3, 6, 7), (5, -3, 7, 8), (7, -3, 7, 8)],
     R=[(0, *RB), (.16, -1.45, -.7, 1.4, -.8, -.2, .8, -30, 40), (.6, -1.35, -.9, .7, -.5, -1, -.1, -36, 20), (1.05, -1.0, -1.3, .55, .2, -1, -.2, -40, 12), (1.5, -1.2, -1.1, .9, 0, -.9, .3, -36, 18), (1.95, *with_(HI, z=1.62)), (2.2, *with_(HI, z=1.62)), (2.52, -1.38, -1.15, .62, -.45, -1, -.04, -78, 30), (2.7, -1.38, -1.15, .72, -.45, -1, .06, -78, 34), (2.95, -1.40, -1.12, .60, -.45, -1, -.06, -80, 24), (4, -1.40, -1.12, .60, -.45, -1, -.06, -80, 32), (7, -1.40, -1.12, .60, -.45, -1, -.06, -80, 34)],
     L=[(0, *LB), (.16, 1.0, -.9, 1.15, .6, -.3, .8, 40, 40), (.6, 1.0, -1.1, .6, .3, -1, .1, 48, 20), (1.05, .9, -1.2, .5, 0, -1, -.1, 48, 12), (1.95, *HL), (2.2, *HL), (2.52, 1.0, -1.15, .66, .45, -1, .06, 60, 20), (4.3, 1.0, -1.15, .64, .45, -1, 0, 60, 14), (4.75, .92, -1.2, .98, -.1, -.6, .85, 40, 30), (5.1, .92, -1.2, 1.0, -.1, -.6, .9, 40, 12), (5.5, 1.0, -1.15, .64, .45, -1, 0, 60, 16), (7, 1.0, -1.15, .64, .45, -1, 0, 60, 16)],
     eye=[(0, 0, 0, 0), (.14, -26, 0, 0), (.6, 10, 8, 10), (1.05, 10, 8, -10), (1.95, -30, 0, 0), (2.2, -30, 0, 0), (2.55, 26, 8, 0), (2.8, 16, 12, 0), (4.4, 20, 16, 0), (4.8, 6, 10, 0), (5.2, 6, 10, 0), (6.1, 34, 20, 0), (7, 34, 20, 0)], lid=[(0, -10), (.12, -36), (.6, 40), (1.05, 30), (1.9, -30), (2.2, -26), (2.55, 78), (2.9, 40), (4.3, 48), (4.8, 26), (5.2, 30), (6.1, 78), (7, 78)],
     jaw=[(0, 3), (.15, 28), (.7, 14), (1.95, 26), (2.5, 6), (5, 8), (7, 2)], shell=[(0, 0, 0), (2.3, 0, 0), (2.56, -9, 6), (2.75, -5, 4), (3.0, -8, 6), (7, -8, 7)], top=[(0, 0, 0), (.2, 8, 0), (.7, 0, -9), (1.1, 0, 9), (1.6, 0, 0), (2.4, 0, 0), (2.6, -6, 12), (2.8, -4, 8), (3.1, -8, 15), (7, -9, 17)], gust=lambda t: .6 * sn(t * 2))
SPLAY = {'L1': (.40, -.26), 'R1': (-.40, -.26), 'L2': (.42, .02), 'R2': (-.42, .02), 'L3': (.40, .30), 'R3': (-.40, .30)}   # when he falls his legs slide apart

def build(name):
    c = CL[name]; ctrl = K(**c['ch'])
    if name == 'stunned':   # his eyes go round, one against the other
        old = ctrl
        def ctrl(t): r = old(t); r['eyeL'] = r['eyeL'] + (10 * w2(t, 2), 0, 22 * w2(t, 2, 1.57)); r['eyeR'] = r['eyeR'] + (10 * w2(t, 2, 2), 0, -22 * w2(t, 2, 1.0)); return r
    if name == 'fall':
        old2 = ctrl
        def ctrl(t):
            r = old2(t); u = float(ss_(2.25, 2.55, t)); r['feet'] = {k: v + np.array([*SPLAY[k], 0]) * u for k, v in r['feet'].items()}
            for k, a, b in (('R1', .3, .55), ('R2', .35, .6), ('L1', .75, 1.0), ('L2', .8, 1.05), ('R3', 1.1, 1.35), ('L3', 1.15, 1.4)): r['feet'][k] = r['feet'][k] + np.array([(-1 if k[0] == 'R' else 1) * .10 * bmp(t, a, b), 0, .22 * bmp(t, a, b)])
            return r
    if name in ('grab', 'strike1', 'strike2', 'slam'):   # a front leg steps with the blow
        old3 = ctrl; at = {'grab': 1.05, 'strike1': .6, 'strike2': .5}[name]
        def ctrl(t):
            r = old3(t); z = bmp(t, at - .22, at + .02)
            for k in ('L1', 'R1'): r['feet'][k] = r['feet'][k] + np.array([0, -.10 * float(ss_(at - .2, at, t) * ss_(at + .7, at + .3, t)), .2 * z])
            return r
    n = round(c['sec'] * FPS); fr = solve2(ctrl, n, c['loop'])
    if not c['floor']:   # no claw goes through the ground (a little into the sand is fine; the grab digs in on purpose)
        for _ in range(3):
            deep = c['ch'].get('deep') or (lambda t: .03); up = {k: np.array([max(0, -deep(i / FPS) - below(D, k)) for i, D in enumerate(fr)]) for k in 'RL'}
            if max(u.max() for u in up.values()) < .02: break
            from scipy.ndimage import maximum_filter1d, gaussian_filter1d
            for k in 'RL':
                u = np.maximum(up[k], gaussian_filter1d(maximum_filter1d(up[k], 5), 1.4)); prev_ = ctrl
                def ctrl(t, p=prev_, u=u, k=k): r = p(t); r[k] = r[k] + np.array([0, 0, 1.05 * np.interp(t * FPS, np.arange(len(u)), u), 0, 0, 0, 0, 0]); return r
            fr = solve2(ctrl, n, c['loop'])
    if c['floor']:   # a barrel is not round: his lowest point always touches the sand
        for i, D in enumerate(fr):
            low = max(shellLow(D) - .42, posed(D)[:, 2].min()); u = float(ss_(.05, .5, i / FPS)) if name == 'roll' else 1; u *= float(ss_(1.3, .95, i / FPS)) if name == 'unroll' else 1; fr[i] = lift(D, -low * u)
    return fr

# ---------- into the .glb: everything that is there stays byte for byte, the new clips go behind it ----------
def quat(m):
    w = np.sqrt(max(0, 1 + m[0, 0] + m[1, 1] + m[2, 2])) / 2; x = np.sqrt(max(0, 1 + m[0, 0] - m[1, 1] - m[2, 2])) / 2; y = np.sqrt(max(0, 1 - m[0, 0] + m[1, 1] - m[2, 2])) / 2; z = np.sqrt(max(0, 1 - m[0, 0] - m[1, 1] + m[2, 2])) / 2
    q = [np.copysign(x, m[2, 1] - m[1, 2]), np.copysign(y, m[0, 2] - m[2, 0]), np.copysign(z, m[1, 0] - m[0, 1]), w]; q = np.array(q); i = int(np.argmax([x, y, z, w]))
    if w < 1e-3:   # half a turn: take the signs from the products
        q = np.array([x, y, z, 0.]); s = [m[0, 1] + m[1, 0], m[0, 2] + m[2, 0], m[1, 2] + m[2, 1]]; k = int(np.argmax(q))
        if k == 0: q[1] = np.copysign(y, s[0]); q[2] = np.copysign(z, s[1])
        elif k == 1: q[0] = np.copysign(x, s[0]); q[2] = np.copysign(z, s[2])
        else: q[0] = np.copysign(x, s[1]); q[1] = np.copysign(y, s[2])
    return q / np.linalg.norm(q)
def write(done):
    j, bn = read(SRC); nb = bytearray(bn[:j['buffers'][0]['byteLength']]); node = {n.get('name'): i for i, n in enumerate(j['nodes'])}; tm = {}
    def put(arr, ty, ct, norm=False, mm=False):
        while len(nb) % 4: nb.append(0)
        raw = arr.tobytes(); j['bufferViews'].append(dict(buffer=0, byteOffset=len(nb), byteLength=len(raw))); nb.extend(raw); a = dict(bufferView=len(j['bufferViews']) - 1, componentType=ct, count=len(arr), type=ty)
        if norm: a['normalized'] = True
        if mm: a['min'] = [float(x) for x in arr.min(0)]; a['max'] = [float(x) for x in arr.max(0)]
        j['accessors'].append(a); return len(j['accessors']) - 1
    for name, fr in done.items():
        step = 30 / CL[name]['fps']; at = np.unique(np.append(np.round(np.arange(0, len(fr), step)).astype(int), len(fr) - 1)); at = at[at < len(fr)]; T = put((at / FPS).astype('<f4').reshape(-1, 1), 'SCALAR', 5126, mm=True); ch, sm = [], []
        for n in ORDER:
            if n == 'root': continue
            p = PAR[n]; Q = np.array([quat((np.linalg.inv(fr[i][p][:3, :3]) @ fr[i][n][:3, :3]) / 1.) for i in at])
            for i in range(1, len(Q)):
                if Q[i] @ Q[i - 1] < 0: Q[i] = -Q[i]
            still = np.abs(Q - Q[0]).max() < 2e-4; t_ = T
            if still: Q = Q[:1]; t_ = tm.setdefault('one', None) or tm.__setitem__('one', put(np.zeros((1, 1), '<f4'), 'SCALAR', 5126, mm=True)) or tm['one']
            sm.append(dict(input=t_, output=put(np.round(np.clip(Q, -1, 1) * 32767).astype('<i2'), 'VEC4', 5122, True), interpolation='LINEAR')); ch.append(dict(sampler=len(sm) - 1, target=dict(node=node[n], path='rotation')))
            if n == 'body': X = np.array([(fr[i][n] @ np.array([*PIV[n], 1]))[:3] for i in at], '<f4'); sm.append(dict(input=T, output=put(X, 'VEC3', 5126), interpolation='LINEAR')); ch.append(dict(sampler=len(sm) - 1, target=dict(node=node[n], path='translation')))
        j['animations'].append(dict(name=name, channels=ch, samplers=sm))
    while len(nb) % 4: nb.append(0)
    j['buffers'] = [dict(byteLength=len(nb))]; js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    open(OUT, 'wb').write(struct.pack('<4sII', b'glTF', 2, 20 + len(js) + 8 + len(nb)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(nb), b'BIN\0') + bytes(nb)); print('KB', os.path.getsize(OUT) // 1024, [a['name'] for a in j['animations']])

# ---------- a look at poses ----------
def draw(D, yaw=0, S=330, tilt=.35, span=6.2, down=0):
    import cv2; m = mesh(); v = posed(D) - np.array([0, 0, down]); cy, sy = np.cos(yaw), np.sin(yaw); ct, st = np.cos(tilt), np.sin(tilt); img = np.full((S, S, 3), 90, np.uint8)
    def cam(q): x = q[:, 0] * cy - q[:, 1] * sy; y = -(q[:, 0] * sy + q[:, 1] * cy); z = q[:, 2]; return np.stack([x, z * ct - y * st, z * st + y * ct], 1)
    k = S / span; P = lambda w: np.stack([S / 2 + w[:, 0] * k, S * .72 - w[:, 1] * k], 1); w = cam(v); T = m['T']; a = w[T]; nn = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]); nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-9; col = np.clip(m['C'][T].mean(1) * (.55 + .4 * np.abs(nn[:, 2]) + .2 * nn[:, 1])[:, None], 0, 255); o = np.argsort(a[:, :, 2].mean(1)); pt = P(w.reshape(-1, 3))[T.reshape(-1)].reshape(-1, 3, 2)
    for q in np.linspace(-3, 3, 7):
        for l in (np.array([[q, -3, 0], [q, 3, 0]]), np.array([[-3, q, 0], [3, q, 0]])): g = P(cam(l)).astype(int); cv2.line(img, tuple(map(int, g[0])), tuple(map(int, g[1])), (120, 112, 112), 1)
    for i in o: cv2.fillConvexPoly(img, pt[i].round().astype(np.int32), col[i].tolist())
    return img
def tip(D): m = mesh(); v = posed(D); k = (m['W'].argmax(1)); b = m['J'][np.arange(len(k)), k]; i = [m['names'].index(n) for n in ('clawR', 'fingR')]; s = np.isin(b, i); q = v[s]; return q.mean(0), q[q[:, 1].argmin()], q[:, 2].min()
if __name__ == '__main__':
    A = sys.argv
    if len(A) > 1 and A[1] == 'look':
        import cv2; fr = build(A[2]) if A[2] in CL else solve(dict(slam=c_slam, idle=c_idle)[A[2]], 60, False); ts = [float(x) for x in A[3].split(',')]; ys = [float(x) for x in (A[4] if len(A) > 4 else '0,1.2').split(',')]; dn = float(A[5]) if len(A) > 5 else 0
        cv2.imwrite(f'/tmp/crab_{A[2]}.jpg', np.vstack([np.hstack([draw(fr[min(int(round(t * 30)), len(fr) - 1)], y, down=dn if t < 2 else 0) for t in ts]) for y in ys])); print('lowest', [round(posed(fr[min(int(round(t * 30)), len(fr) - 1)])[:, 2].min(), 2) for t in ts])
    elif len(A) > 1 and A[1] == 'tips':
        for n, t in (('strike1', .6), ('strike2', .5), ('grab', 1.05), ('squeeze', .5)): c, f, z = tip(build(n)[round(t * 30)]); print(n, 'claw', c.round(2), 'point', f.round(2), 'lowest', round(z, 2))
        c, f, z = tip(solve(c_slam, 60, False)[22]); print('slam', c.round(2), f.round(2), round(z, 2)); D = solve(c_idle, 1, False)[0]; v = posed(D); print('height', v[:, 2].max(), 'low', v[:, 2].min(), 'box', v.min(0).round(2), v.max(0).round(2))
    else:
        done = {n: build(n) for n in CL}; write(done)
