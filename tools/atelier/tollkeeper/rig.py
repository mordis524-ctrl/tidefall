"""THE TOLLKEEPER's skeleton and skin. Model space: Y up, he looks along +Z, +X is his left, feet at y = -.952.
Armor is stiff, so every plate, chain and coral follows one bone and only the joints between them bend. The cloth has its own bones."""
import sys
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]; sys.path[:0] = [str(ROOT / 'tools'), str(HERE.parent / 'boss')]   # boss = what every final boss shares: clips.py, view.py
from dyemap import read_glb, accessor, base_texture

ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
V = lambda *a: np.array(a, float)
FLOOR = -.952
HAND = 1.18          # a giant's fists: a little bigger than on the raw model
BELL = 1.13          # and a bell that sits a little larger on his shoulders
COLS, SEGS = 3, 4    # strips of cloth in front and behind, bones in each

# joints. Left side; the right one is the mirror image
J = dict(hips=V(0, .10, 0), spine=V(0, .22, -.01), chest=V(0, .33, -.015), head=V(0, .555, 0), bellL=V(.03, .60, 0), bellR=V(-.03, .60, 0),
         sh=V(.215, .475, -.02), arm=V(.235, .455, -.02), fore=V(.355, .245, -.015), hand=V(.455, .035, .0), fA=V(.500, -.050, .01), fB=V(.503, -.095, .01), th=V(.432, -.012, .045),
         leg=V(.135, .045, 0), shin=V(.190, -.375, .015), foot=V(.235, -.795, -.045), toe=V(.262, -.885, .115))
PARENT = dict(hips=None, spine='hips', chest='spine', head='chest', bellL='head', bellR='head')
GRIP = V(.440, -.062, .022)      # where a shaft runs through the closed fist, along z
CX = np.linspace(-.066, .066, COLS); CY = np.linspace(.125, -.47, SEGS + 1); CZ = dict(f=.135, b=-.160)


def bones():
    P, par = {}, dict(PARENT)
    for n in ('hips', 'spine', 'chest', 'head', 'bellL', 'bellR'): P[n] = J[n].copy()
    for s, k in (('L', 1), ('R', -1)):
        m = V(k, 1, 1); H = J['hand'] * m
        for n, up in (('sh', 'chest'), ('arm', 'chest'), ('fore', 'arm'), ('hand', 'fore'), ('fA', 'hand'), ('fB', 'fA'), ('th', 'hand'), ('leg', 'hips'), ('shin', 'leg'), ('foot', 'shin'), ('toe', 'foot')):
            p = J[n] * m
            if n in ('fA', 'fB', 'th'): p = H + (p - H) * HAND
            P[n + s] = p; par[n + s] = up if up in PARENT else up + s
    P['weapon'] = J['hand'] * V(-1, 1, 1) + (GRIP - J['hand']) * V(-1, 1, 1) * HAND; par['weapon'] = 'handR'
    for f in 'fb':
        for c in range(COLS):
            for i in range(SEGS): P[f'c{f}{c}{i}'] = V(CX[c], CY[i], CZ[f]); par[f'c{f}{c}{i}'] = 'hips' if i == 0 else f'c{f}{c}{i - 1}'
    return P, par


def load(path):
    j, b, s = read_glb(path); p = j['meshes'][0]['primitives'][0]; at = p['attributes']
    v, uv, n = (accessor(j, b, s, at[k]).astype(float) for k in ('POSITION', 'TEXCOORD_0', 'NORMAL')); t = accessor(j, b, s, p['indices']).astype(int).reshape(-1, 3)
    im = np.asarray(base_texture(j, b, s, p)) / 255.; h, w = im.shape[:2]
    c = im[np.clip((uv[:, 1] * h).astype(int), 0, h - 1), np.clip((uv[:, 0] * w).astype(int), 0, w - 1)]
    return dict(v=v, uv=uv, n=n, t=t, c=c, j=j, b=b, s=s, im=im)


def skin(m):
    """weights (vertices, bones), and the mesh with the bell cut along its crack and the cloth cut loose from the legs"""
    P, par = bones(); names = list(P); ix = {n: i for i, n in enumerate(names)}
    v, uv, n, t = m['v'].copy(), m['uv'], m['n'], m['t']; x, y, z = v.T; ax = abs(x); side = np.where(x > 0, 1, -1)
    c = m['c']; r, g, b = c.T; hi = c.max(1); lo = c.min(1)
    coral = (hi > .55) & (hi - lo < .33) & (r > b); r2 = np.hypot(x, z)
    bell = (y > .562) & (r2 < .225) & ~((x < -.165) & coral) & ~((ax > .19) & (y < .585) & (abs(z) < .1) & (x < 0) & coral)
    bell |= y > .64
    # the long cloth: teal, thin, at the very front or back
    teal = (g > r * 1.25) & (b > r * 1.2) & (b < g * 1.35)
    cloth = (y < .135) & (ax < .128 + .02 * (y < 0)) & (((z > .088) & (y > -.6)) | ((z < -.108) & (y > -.56))) & teal
    # a corner surrounded by cloth is cloth, whatever its color, and the other way round
    u, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); inv = inv.ravel(); T = inv[t]; E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = np.vstack([E, E[:, ::-1]])
    lab = np.zeros(len(u)); np.maximum.at(lab, inv, cloth * 1.); near = (y < .11) & (ax < .16) & ((z > .078) | (z < -.10)) & (y > -.6); zone = np.zeros(len(u), bool); zone[inv[near]] = True; deg = np.bincount(E[:, 0], minlength=len(u))
    for _ in range(6): avg = np.bincount(E[:, 0], lab[E[:, 1]], minlength=len(u)) / deg; lab = np.where(zone, np.where(avg > .55, 1, np.where(avg < .34, 0, lab)), lab)
    cloth = lab[inv] > .5
    W = np.zeros((len(v), len(names)))
    def put(who, name, w):
        W[who, ix[name]] += (w[who] if np.ndim(w) else w)
    # ---- which limb: arms hang outside a slanted line
    armline = np.where(y > .40, .195, .195 + (.40 - y) * .42); inarm = (ax > armline) & ~bell & ~((y < .16) & (ax < .33))
    leg = (y < .13) & ~inarm & ~cloth; torso = ~inarm & ~leg & ~cloth & ~bell
    kc = ss(.27, .36, y); ks = ss(.17, .25, y); put(torso, 'chest', kc); put(torso, 'spine', (1 - kc) * ks); put(torso, 'hips', (1 - kc) * (1 - ks))
    put(bell & (x >= 0), 'bellL', 1); put(bell & (x < 0), 'bellR', 1)
    A = lambda s: V(s, 1, 1)
    for s, k in (('L', 1), ('R', -1)):
        a = inarm & (side == k); m_ = A(k); q = v * m_
        d1 = J['fore'] - J['arm']; L1 = np.linalg.norm(d1); u1 = (q - J['arm']) @ d1 / L1 / L1; d2 = J['hand'] - J['fore']; L2 = np.linalg.norm(d2); u2 = (q - J['fore']) @ d2 / L2 / L2
        pauld = 1 - ss(.36, .52, u1); inn = 1 - ss(.195, .235, ax)                    # shoulder plate with its coral: one stiff piece on its own bone
        rad = np.linalg.norm(q - J['fore'] - np.clip(u2, -.35, 1)[:, None] * d2, axis=1); cuff = a & (u2 > -.45) & (u2 < .5) & (rad > .060)
        kf = np.where(cuff & (u1 > .55), 1, ss(-.09, .07, u2)); kh = ss(.90, 1.02, u2 + .10 * (coral & (u2 < 1.25)) * -1)
        put(a, 'chest', pauld * inn * .8); put(a, 'sh' + s, pauld * (1 - inn * .8)); up = 1 - pauld
        put(a, 'arm' + s, up * (1 - kf)); put(a, 'fore' + s, up * kf * (1 - kh)); H = up * kf * kh
        yy, xx, zz = q[:, 1], q[:, 0], q[:, 2]; thumb = ss(.462, .444, xx + (zz < .0) * .05) * ss(.006, -.012, yy); fA = ss(-.036, -.060, yy) * (1 - thumb); fB = ss(-.084, -.106, yy) * (1 - thumb)
        put(a, 'th' + s, H * thumb); put(a, 'fA' + s, H * fA * (1 - fB)); put(a, 'fB' + s, H * fA * fB); put(a, 'hand' + s, H * (1 - thumb) * (1 - fA))
        # ---- legs. The skirt plates follow the thigh by half
        l = leg & (side == k); plate = ss(-.02, .10, y) ; hip = plate * .85 + .15 * ss(-.14, -.04, y); kn = ss(-.335, -.425, y); knee = (y < -.27) & (y > -.505) & (z > .02); kn = np.where(knee, .14 + .56 * ss(-.27, -.47, y), kn)
        an = ss(-.765, -.835, y + .25 * np.clip(z - .02, 0, .1)); to = ss(.055, .105, z) * (y < -.8)
        put(l, 'hips', hip); put(l, 'leg' + s, (1 - hip) * (1 - kn)); put(l, 'shin' + s, (1 - hip) * kn * (1 - an)); put(l, 'foot' + s, (1 - hip) * kn * an * (1 - to)); put(l, 'toe' + s, (1 - hip) * kn * an * to)
        # the flared cuff at the elbow is narrower, so it doesn't hang open when he bends his arm
        ax_ = J['fore'] + np.clip(u2, -.6, 1)[:, None] * d2; pull = (cuff * 1.) * (.30 * (1 - ss(.05, .5, u2))); v += ((ax_ - q) * pull[:, None]) * m_
    # ---- cloth: between the two nearest strips and along them
    fc = np.clip((x - CX[0]) / (CX[-1] - CX[0]) * (COLS - 1), 0, COLS - 1); fi = np.clip((CY[0] - y) / (CY[0] - CY[-1]) * SEGS - .5, 0, SEGS - 1)
    for f, who in (('f', cloth & (z > 0)), ('b', cloth & (z < 0))):
        for q in range(COLS):
            for i in range(SEGS): put(who, f'c{f}{q}{i}', np.clip(1 - abs(fc - q), 0, 1) * np.clip(1 - abs(fi - i), 0, 1))
        top = ss(.06, .13, y); w = W[who]; W[who] = w * (1 - top[who])[:, None]; put(who, 'hips', top)
    # bigger fists
    for s, k in (('L', 1), ('R', -1)):
        H = J['hand'] * A(k); f = W[:, [ix[q + s] for q in ('hand', 'fA', 'fB', 'th')]].sum(1)[:, None]; v += (v - H) * (HAND - 1) * f * inarm[:, None]
    v[bell] = J['head'] + (v[bell] - J['head']) * V(BELL, BELL, BELL)
    W /= W.sum(1, keepdims=True)
    # ---- cut: every triangle belongs to one piece; corners from another piece are copied into it
    piece = np.where(bell, np.where(x >= 0, 1, 2), np.where(cloth, 3, 0)); cen = v[t].mean(1); vote = piece[t]; tp = np.where((vote == vote[:, :1]).all(1), vote[:, 0], -1)
    mixb = (tp < 0) & (np.isin(vote, (1, 2)).all(1)); tp[mixb] = np.where(cen[mixb, 0] >= 0, 1, 2)
    keep = np.ones(len(t), bool); mc = (tp < 0) & (vote == 3).any(1) & (cen[:, 1] < .115); keep[mc] = False; keep[(tp < 0) & np.isin(vote, (1, 2)).any(1)] = False                  # threads between cloth and leg
    t = t[keep]; tp = tp[keep]; extra = {}; src = list(range(len(v))); t = t.copy()
    for i in np.nonzero((tp == 1) | (tp == 2))[0]:
        for q in range(3):
            a = t[i, q]
            if piece[a] in (1, 2) and piece[a] != tp[i]:
                key = (a, tp[i])
                if key not in extra: extra[key] = len(src); src.append(a)
                t[i, q] = extra[key]
    src = np.array(src); W2 = W[src]
    for (a, p), k in extra.items(): W2[k] = 0; W2[k, ix['bellL' if p == 1 else 'bellR']] = 1
    print('bones', len(names), 'vertices', len(src), 'triangles', len(t), 'cloth', int(cloth.sum()), 'bell', int(bell.sum()), 'cut threads', int(mc.sum()))
    return dict(v=v[src], n=n[src], uv=uv[src], t=t, W=W2, names=names, par=par, P=P, tags=dict(coral=coral[src], bell=bell[src], cloth=cloth[src]))
