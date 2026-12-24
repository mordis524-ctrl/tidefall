"""The new Warrior (the owner's Meshy model, Dec 24): his plates and his skirt. Meshy made him as ONE closed skin, so before
rigging his skirt is cut loose from his trousers along the hem and two hidden thighs are put under it; his armor is stiff."""
import numpy as np
import scipy.sparse as sp
import scipy.sparse.csgraph as cg

smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
HEM = .034            # below this height the skirt is its own piece; above it hangs on the belt


def look(m):
    """per triangle: share of dark blue trouser color"""
    im = np.asarray(m['tex']); h, w = im.shape[:2]; bar = np.random.default_rng(0).dirichlet([1, 1, 1], 24); U = np.einsum('kb,tbj->tkj', bar, m['uv'][m['t']])
    px = im[np.clip((U[..., 1] * h).astype(int), 0, h - 1), np.clip((U[..., 0] * w).astype(int), 0, w - 1)][..., :3].astype(float)
    return ((px.max(2) < 88) & (px[..., 2] >= px[..., 0])).mean(1)


def loosen(m):
    """cut the skirt from the trousers (their shared corners are doubled) and add the thighs"""
    c = m['v'][m['t']].mean(1); navy = look(m) > .5; ax = np.abs(c[:, 0])
    buckle = (ax < .034) & (c[:, 1] > .028) & (c[:, 2] > .058)
    cloth = (c[:, 1] < .055) & (c[:, 1] > -.14) & (ax < .17) & ~navy & ~buckle | (navy & (c[:, 1] > .036) & (ax > .03) & (ax < .17) & (c[:, 1] < .055))
    for name, key in (('T', 'u'), ('t', 'v')):
        F = m[name]; P = m[key]; a = np.zeros(len(P), bool); b = a.copy(); a[F[cloth].ravel()] = True; b[F[~cloth].ravel()] = True; both = np.where(a & b & (P[:, 1] < HEM))[0]
        new = np.arange(len(P)); new[both] = len(P) + np.arange(len(both)); F = F.copy(); F[cloth] = new[F[cloth]]; m[name] = F
        if name == 'T': m['u'] = np.vstack([P, P[both]])
        else:
            for k in ('v', 'uv', 'n', 'color'): m[k] = np.vstack([m[k], m[k][both]])
            m['inv'] = np.r_[m['inv'], np.zeros(len(both), int)]
    m['inv'][m['t'].ravel()] = m['T'].ravel()
    print('dawnguard: skirt triangles', int(cloth.sum()), 'corners doubled', len(both))
    m['fill'] = np.zeros(len(m['u']), bool); trousers = np.where(navy & (c[:, 1] < -.10) & (c[:, 1] > -.14) & (np.abs(np.abs(c[:, 0]) - .075) < .02))[0]; dot = m['uv'][m['t'][trousers]].mean(1).mean(0) if 0 else m['uv'][m['t'][trousers[0]]].mean(0)
    for side in (1, -1): thigh(m, side, dot, cloth)


def thigh(m, side, dot, cloth, N=16):
    """a dark thigh from inside the trouser leg up to a round top around the hip joint, shaped like the leg it continues"""
    T = m['T'][~cloth[:len(m['T'])]] if len(cloth) == len(m['T']) else m['T'][:len(cloth)][~cloth]; u = m['u']; y0 = -.112; pts = []
    for tri in T:
        q = u[tri]; s = q[:, 1] - y0
        if s.min() > 0 or s.max() < 0 or q[:, 0].mean() * side < 0 or abs(q[:, 0].mean()) > .17: continue
        for i in range(3):
            j = (i + 1) % 3
            if s[i] * s[j] < 0: pts.append(q[i] + (q[j] - q[i]) * s[i] / (s[i] - s[j]))
    pts = np.array(pts)[:, [0, 2]]; mid = (pts.min(0) + pts.max(0)) / 2; a = np.arctan2(pts[:, 0] - mid[0], pts[:, 1] - mid[1]); r = np.linalg.norm(pts - mid, axis=1); o = np.argsort(a); ang = np.linspace(-np.pi, np.pi, N, endpoint=False)
    R = np.interp(ang, np.r_[a[o] - 2 * np.pi, a[o], a[o] + 2 * np.pi], np.r_[r[o], r[o], r[o]]); top = np.array([side * .057, -.004]); V = []; U = []
    rows = [(-.150, .93, 0), (-.128, .975, 0), (-.095, .985, .12), (-.065, .96, .34), (-.035, .92, .62), (-.008, .84, .85), (.014, .66, 1), (.028, .38, 1)]
    for y, k, f in rows:
        c = mid * (1 - f) + top * f; q = R * (1 - f) + np.minimum(R, .047) * f
        V += [[c[0] + np.sin(t) * w * k, y, c[1] + np.cos(t) * w * k] for t, w in zip(ang, q)]
    V.append([top[0], .034, top[1]]); V = np.array(V); F = []
    for i in range(len(rows) - 1):
        for j in range(N): p, q = i * N + j, i * N + (j + 1) % N; F += [[p, q, q + N], [p, q + N, p + N]]
    F += [[(len(rows) - 1) * N + j, (len(rows) - 1) * N + (j + 1) % N, len(V) - 1] for j in range(N)]; F = np.array(F)
    n = V - np.array([[*(mid * (1 - f) + top * f)] for y, k, f in rows for _ in range(N)] + [[*top]])[:, [0, 0, 1]] * [1, 0, 1] - np.c_[np.zeros(len(V)), V[:, 1], np.zeros(len(V))]; n[-N - 1:, 1] += .03; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    g = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); wrong = (g * n[F].mean(1)).sum(1) < 0; F[wrong] = F[wrong][:, ::-1]
    a, b = len(m['v']), len(m['u']); m['v'] = np.vstack([m['v'], V]); m['uv'] = np.vstack([m['uv'], np.repeat(dot[None], len(V), 0)]); m['n'] = np.vstack([m['n'], n]); m['color'] = np.vstack([m['color'], np.repeat([[.09, .11, .2]], len(V), 0)])
    m['inv'] = np.r_[m['inv'], b + np.arange(len(V))]; m['u'] = np.vstack([m['u'], V]); m['t'] = np.vstack([m['t'], a + F]); m['T'] = np.vstack([m['T'], b + F]); m['fill'] = np.r_[m['fill'], np.ones(len(V), bool)]


def parts(m, col):
    """which stiff plate every corner belongs to: name -> mask"""
    u = m['u']; x, y, z = u.T; ax = np.abs(x); hi, lo = col.max(1), col.min(1); L = col @ [.3, .59, .11]
    silver = (hi - lo < .13) & (L > .42); gold = (col[:, 0] > col[:, 2] * 1.45) & (L > .36) & (col[:, 0] - col[:, 1] < .32); brown = (col[:, 0] > col[:, 2] * 1.1) & (L < .36) & (L > .1); blue = col[:, 2] > col[:, 0] * 1.25; metal = (silver | gold) & ~blue
    P = {}; up = y > .325                                          # nothing of the head is armor, but the rims of the shoulder plates are that tall
    P['pad'] = metal & (ax > .066) & (y > .222) & (y < .35) & ~((ax < .076) & (y < .262)); P['lame'] = metal & (ax > .122) & (y > .166) & (y <= .222)
    P['chest'] = metal & (ax < .112) & (y > .128) & (y < .318) & ~P['pad'] & ~up & ~((ax < .05) & (y > .284))
    P['chest'] |= (ax < .082) & (y > .19) & (y < .268)
    P['belt'] = (gold | brown) & (ax < .10) & (y > .030) & (y < .098)
    P['fore'] = (metal | brown) & (ax > .145) & (y < .152) & (y > .006) & ~(silver & (y < .029) & (ax > .222)); P['hand'] = silver & (ax > .22) & (y < .029) & (y > -.027)
    P['knee'] = metal & (ax < .16) & (y < -.168) & (y > -.285) & (z > -.004) & ((y > -.262) | (ax - .085 < .0) & (y > -.27)); P['shin'] = metal & (ax < .16) & (y > -.412) & (y < -.225) & ~P['knee']
    return P


def skin(m, W, names, lab):
    from heroes import color, ring, head
    u = m['u']; x, y, z = u.T; ax = np.abs(x); c = color(m); I = lambda n: names.index(n); E = np.eye(len(names)); A = ring(m); P = parts(m, c)
    for k in P:                                                   # corners right between two of a plate belong to it too
        for _ in range(2): w = A @ P[k].astype(float); P[k] = (P[k] & (w > .15)) | (w > .62)
    left = x > 0; m['parts'] = P
    blue = c[:, 2] > c[:, 0] * 1.2; collar = (y < .338) & (blue | (np.hypot(ax, z + .012) > .043) & (z > -.05)) & (ax < .07)
    head(W, names, u, .343, .312, keep=collar); hair = (y > .315) & (z < -.028) & ~blue & (ax < .066) & (np.hypot(ax, z + .01) < .075); W[(y > .37) & (ax < .11)] = E[I('Head')]; W[hair & (y > .322)] = E[I('Head')]
    def stiff(who, **k):
        w = sum(v * E[I(n)] for n, v in k.items()); W[who] = w
    stiff(P['chest'], Spine2=.92, Spine1=.08); stiff(P['belt'], Hips=.6, Spine=.4)
    for s, on in (('Left', left), ('Right', ~left)):
        S = lambda **k: {s + n: v for n, v in k.items()}
        stiff(P['pad'] & on, Spine2=.10, **S(Shoulder=.52, Arm=.38)); stiff(P['lame'] & on, **S(Shoulder=.16, Arm=.84)); stiff(P['fore'] & on, **S(ForeArm=1.)); stiff(P['hand'] & on, **S(Hand=1.))
        stiff(P['knee'] & on, **S(UpLeg=.66, Leg=.34)); stiff(P['shin'] & on, **S(Leg=1.))
        f = m['fill'] & on; t = smooth(-.06, .01, y)[:, None] * .22; W[f] = (E[I(s + 'UpLeg')] * (1 - t) + E[I('Hips')] * t)[f]
    # cloth between the plates: a little rounder than the heat made it, the plates themselves stay as they are
    hard = np.any(list(P.values()), axis=0) | m['fill'] | (y > .33); hand = (ax > .195) & (y < .02)
    for _ in range(3): W2 = A @ W; W[~hard & ~hand] = .5 * W[~hard & ~hand] + .5 * W2[~hard & ~hand]
    # a thigh never drags the belt or the crotch far
    top = (~m['fill']) & (ax < .13) & (y > -.045) & (y < .06); legs = [I('LeftUpLeg'), I('RightUpLeg')]; k = smooth(-.045, .03, y)[:, None]; part = W[:, legs] * np.where(top[:, None], 1 - .75 * k, 1); W[:, I('Hips')] += (W[:, legs] - part).sum(1); W[:, legs] = part
    W /= W.sum(1, keepdims=True)


def paint(m):
    """the silver was painted almost white, and the game's warm light turned it pink: cooler, a little darker, with more shape"""
    from PIL import Image
    im = np.asarray(m['tex']).astype(float)[..., :3]; hi, lo = im.max(2), im.min(2); lum = im @ [.3, .59, .11]
    k = (smooth(46, 26, hi - lo) * smooth(96, 128, lum))[..., None]; t = np.clip((lum - 110) / 145, 0, 1); steel = (92 + 136 * t ** 1.3)[..., None] * np.array([.80, .975, 1.13])
    return Image.fromarray((im * (1 - k) + steel * k).clip(0, 255).astype(np.uint8))
