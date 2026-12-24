"""THE HUSH's skeleton and skin. Model space: Y up, she looks along +Z, +X is her left, feet at y = -.965.
Black ice is stiff: antlers and mask follow the head, the fur collar the chest. The feathers at her hips have eight bones of their own
(two links each), and the mask is cut along its crack into two halves that can open (js/fx/hushSkin.js)."""
import sys
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]; sys.path[:0] = [str(ROOT / 'tools'), str(HERE.parent / 'boss')]
from dyemap import read_glb, accessor, base_texture

ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
V = lambda *a: np.array(a, float)
FLOOR = -.965
RAW = ('hush_body_30k', 'hush_glaive_6k')            # the raw models (../boss/view.py)
HAND, HEAD, FUR, LIMB = 1.30, 1.24, 1.10, 1.16      # bigger fists, a bigger head with its antlers, a wider collar, stronger arms and legs: she is seen from far above
CLUB, HOLD, BALL = 2.02, -.060, .33                 # the glaive: length, where the right fist holds it, the middle of the blade (both on a glaive of length 1)
COLS, SEGS, CX, CY, CZ = 0, 0, [0, 0], [0, 0], {}   # no cloth

# joints. Left side; the right one is the mirror image
J = dict(hips=V(0, .06, .035), spine=V(0, .17, .058), chest=V(0, .27, .045), head=V(0, .515, .022), bellL=V(.050, .59, .045), bellR=V(-.050, .59, .045),
         sh=V(.115, .415, -.005), arm=V(.158, .378, .002), fore=V(.220, .165, .006), hand=V(.311, -.004, .060), fA=V(.340, -.090, .085), fB=V(.344, -.124, .092), th=V(.310, -.036, .108),
         leg=V(.082, .035, .032), shin=V(.106, -.350, .036), foot=V(.154, -.800, -.010), toe=V(.165, -.925, .070))
PARENT = dict(hips=None, spine='hips', chest='spine', head='chest', bellL='head', bellR='head')
CURL = (50, 70)                  # how far the two finger joints close around a shaft (degrees)
GRIP = V(.314, -.088, .085)      # where a shaft runs through the closed fist, along z
PAN = np.radians([24, 66, 112, 156])                # the feathers: four panels on each side, counted from the front
PY = (.085, -.050, -.230)                           # where a panel begins, bends and ends
def around(a, y): r = .060 + .115 * ss(.10, -.10, y) + .010; return V(np.sin(a) * r * .98, y, .022 + np.cos(a) * r * .92)


def bones():
    P, par = {}, dict(PARENT)
    for n in PARENT: P[n] = J[n].copy()
    for s, k in (('L', 1), ('R', -1)):
        m = V(k, 1, 1); H = J['hand'] * m
        for n, up in (('sh', 'chest'), ('arm', 'chest'), ('fore', 'arm'), ('hand', 'fore'), ('fA', 'hand'), ('fB', 'fA'), ('th', 'hand'), ('leg', 'hips'), ('shin', 'leg'), ('foot', 'shin'), ('toe', 'foot')):
            p = J[n] * m
            if n in ('fA', 'fB', 'th'): p = H + (p - H) * HAND
            P[n + s] = p; par[n + s] = up if up in PARENT else up + s
        for i, a in enumerate(PAN):
            for j in range(2): P[f'q{i}{j}{s}'] = around(a, PY[j]) * m; par[f'q{i}{j}{s}'] = 'hips' if j == 0 else f'q{i}0{s}'
    P['weapon'] = J['hand'] * V(-1, 1, 1) + (GRIP - J['hand']) * V(-1, 1, 1) * HAND; par['weapon'] = 'handR'
    return P, par


def load(path):
    m = read(path); return blade(m) if 'glaive' in str(path) else m
def blade(m):
    """length 1, middle at 0; a wider and thicker blade, so it can be read from above"""
    v = m['v']; k = 1 / np.ptp(v[:, 1]); v = (v - V(0, (v[:, 1].max() + v[:, 1].min()) / 2, 0)) * k; w = ss(.215, .245, v[:, 1]); f = ss(.13, .16, v[:, 1]) * (1 - w); c = -.005
    v[:, 0] = c + (v[:, 0] - c) * (1 + .42 * w + .35 * f); v[:, 2] *= 1 + 1.0 * w + .35 * f; s = 1 - w - f; v[:, 0] = np.where(s > .5, v[:, 0] * 1.18, v[:, 0]); v[:, 2] = np.where(s > .5, v[:, 2] * 1.18, v[:, 2]); # the shaft runs through x = 0, or it floats beside her fist
    v[:, 0] -= (v[abs(v[:, 1] + .06) < .03][:, 0].max() + v[abs(v[:, 1] + .06) < .03][:, 0].min()) / 2; m['v'] = v; return m
def read(path):
    j, b, s = read_glb(path); p = j['meshes'][0]['primitives'][0]; at = p['attributes']
    v, uv, n = (accessor(j, b, s, at[k]).astype(float) for k in ('POSITION', 'TEXCOORD_0', 'NORMAL')); t = accessor(j, b, s, p['indices']).astype(int).reshape(-1, 3)
    im = np.asarray(base_texture(j, b, s, p)) / 255.; h, w = im.shape[:2]
    c = im[np.clip((uv[:, 1] * h).astype(int), 0, h - 1), np.clip((uv[:, 0] * w).astype(int), 0, w - 1)]
    return dict(v=v, uv=uv, n=n, t=t, c=c, j=j, b=b, s=s, im=im)


def parts(v, c=None):
    """which part of her a corner belongs to (raw model space). paint.py asks the same question for every spot of the picture"""
    x, y, z = v.T; ax = abs(x)
    arm = ax > np.where(y > .34, .150, .108 + .30 * np.clip(.34 - y, 0, .2) + .38 * np.clip(.14 - y, 0, 1)); arm &= (y < .375) & (y > -.19) & ~((y < .135) & (ax < np.where(y > .06, .192, .230))) & ~((y < -.02) & (ax < .27))
    head = (y > .487 + .30 * np.clip(-z - .0, 0, .2)) & (ax < .30) & ~((y < .60) & (z < -.040) & (y < .545 + .3 * (z + .04))) & ~((y < .56) & (ax > .062))
    cx, cz = .082 + .030 * ss(.0, -.35, y), .034; r = np.hypot(ax - cx, z - cz); rl = .083 - .024 * ss(.02, -.20, y)
    feather = (y < .105) & (y > -.262) & ~arm & (r > rl) & ~((ax < .055) & (z > .0) & (y > -.045)) & ~((y > .0) & (z > .098) & (ax < .055))
    leg = (y < .07) & ~arm & ~feather
    mask = head & (y < .700) & (z > .052) & (ax < .075)
    return dict(arm=arm, head=head, feather=feather, leg=leg, mask=mask)


def skin(m):
    """weights (corners, bones), and the mesh with the mask cut along its crack and the feathers cut loose from the legs"""
    P, par = bones(); names = list(P); ix = {n: i for i, n in enumerate(names)}
    v, uv, n, t = m['v'].copy(), m['uv'], m['n'], m['t']; x, y, z = v.T; ax = abs(x); side = np.where(x >= 0, 1, -1); c = m['c']; hi, lo = c.max(1), c.min(1)
    q = parts(v); inarm, head, feather, leg, mask = (q[k].copy() for k in ('arm', 'head', 'feather', 'leg', 'mask'))
    # a corner surrounded by feathers is a feather, and the other way round
    u, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); inv = inv.ravel(); T = inv[t]; E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = np.vstack([E, E[:, ::-1]]); deg = np.bincount(E[:, 0], minlength=len(u))
    lab = np.zeros(len(u)); np.maximum.at(lab, inv, feather * 1.); zone = np.zeros(len(u), bool); zone[inv[(y < .08) & (y > -.27) & ~inarm]] = True
    for _ in range(8): avg = np.bincount(E[:, 0], lab[E[:, 1]], minlength=len(u)) / deg; lab = np.where(zone, np.where(avg > .58, 1, np.where(avg < .36, 0, lab)), lab)
    feather = lab[inv] > .5; leg = (y < .07) & ~inarm & ~feather
    fur = (hi > .60) & (hi - lo < .16) & (y > .29) & (y < .56); torso = ~inarm & ~head & ~feather & ~leg
    W = np.zeros((len(v), len(names)))
    def put(who, name, w): W[who, ix[name]] += (w[who] if np.ndim(w) else w)
    A = lambda k: V(k, 1, 1)
    # ---- body
    kc = ss(.20, .30, y); ks = ss(.10, .19, y); put(torso, 'chest', kc); put(torso, 'spine', (1 - kc) * ks); put(torso, 'hips', (1 - kc) * (1 - ks))
    neck = ss(.480, .535, y + .15 * np.clip(z, 0, .1)); hw = np.where(z > .02, np.maximum(neck, ss(.045, .075, z)), neck); op = ss(.045, .068, z) * mask
    put(head, 'chest', 1 - hw); put(head, 'head', hw * (1 - op)); put(head & (x >= 0), 'bellL', hw * op); put(head & (x < 0), 'bellR', hw * op)
    for s, k in (('L', 1), ('R', -1)):
        a = inarm & (side == k); p = v * A(k)
        d1 = J['fore'] - J['arm']; L1 = np.linalg.norm(d1); u1 = (p - J['arm']) @ d1 / L1 / L1; d2 = J['hand'] - J['fore']; L2 = np.linalg.norm(d2); u2 = (p - J['fore']) @ d2 / L2 / L2
        cap = torso & (side == k) & (ax > .125) & (y > .355) & ~fur; W[cap] *= .25; put(cap, 'sh' + s, .75)       # the pointed plate on her shoulder
        inn = 1 - ss(-.02, .30, u1); kf = ss(-.16, .10, u2); kh = ss(.93, 1.05, u2)
        put(a, 'sh' + s, inn * .6); put(a, 'arm' + s, (1 - inn * .6) * (1 - kf)); put(a, 'fore' + s, (1 - inn * .6) * kf * (1 - kh)); H = (1 - inn * .6) * kf * kh
        yy, xx, zz = p[:, 1], p[:, 0], p[:, 2]; thumb = ss(.100, .112, zz) * ss(-.020, -.040, yy) * ss(.330, .316, xx) * ss(-.114, -.106, yy); fA = ss(-.082, -.098, yy) * (1 - thumb); fB = ss(-.114, -.130, yy) * (1 - thumb)      # three fingers and a thumb: only what stands forward AND inward is thumb
        put(a, 'th' + s, H * thumb); put(a, 'fA' + s, H * fA * (1 - fB)); put(a, 'fB' + s, H * fA * fB); put(a, 'hand' + s, H * (1 - thumb) * (1 - fA))
        # ---- legs
        l = leg & (side == k); hip = ss(-.035, .055, y - .20 * np.clip(ax - .03, 0, .1)); kn = ss(-.300, -.400, y); an = ss(-.770, -.835, y); to = ss(.030, .072, z) * (y < -.84)
        put(l, 'hips', hip); put(l, 'leg' + s, (1 - hip) * (1 - kn)); put(l, 'shin' + s, (1 - hip) * kn * (1 - an)); put(l, 'foot' + s, (1 - hip) * kn * an * (1 - to)); put(l, 'toe' + s, (1 - hip) * kn * an * to)
        # ---- feathers: between the two nearest panels, and along them
        f = feather & (side == k); ang = np.arctan2(abs(x), z - .022); fi = np.interp(ang, PAN, np.arange(4)); top = ss(.055, .105, y); low = ss(.0, -.095, y)
        for i in range(4):
            wi = np.clip(1 - abs(fi - i), 0, 1); put(f, f'q{i}0{s}', wi * (1 - top) * (1 - low)); put(f, f'q{i}1{s}', wi * (1 - top) * low)
        put(f, 'hips', top)
        # ---- shape: stronger arms and legs (away from the middle of the bone), bigger fists
        for who, i, j in ((a, 'arm', 'fore'), (a, 'fore', 'hand'), (l, 'leg', 'shin'), (l, 'shin', 'foot')):
            d = J[j] - J[i]; uu = np.clip((p - J[i]) @ d / (d @ d), 0, 1)[:, None]; near = W[:, ix[i + s]] * who; v += ((p - J[i] - uu * d) * A(k)) * ((LIMB - 1) * near)[:, None]
        Hj = J['hand'] * A(k); g = W[:, [ix[b + s] for b in ('hand', 'fA', 'fB', 'th')]].sum(1)[:, None]; v += (m['v'] - Hj) * (HAND - 1) * g * inarm[:, None]
    hv = W[:, [ix['head'], ix['bellL'], ix['bellR']]].sum(1)[:, None]; v += (m['v'] - J['head']) * (HEAD - 1) * hv
    for b in ('bellL', 'bellR'): pass
    fw = (fur * ss(.29, .36, y))[:, None]; v += (m['v'] - V(0, .40, .0)) * V(FUR - 1, (FUR - 1) * .6, FUR - 1) * fw
    W /= W.sum(1, keepdims=True) + 1e-12
    # ---- cut: the mask falls into two halves along x = 0 (every triangle belongs to one; the corners on the line are doubled). Threads between feathers and legs go
    cen = v[t].mean(1); fm = feather[t]; mm = mask[t]; keep = ~(fm.any(1) & ~fm.all(1) & (m['v'][t].mean(1)[:, 1] < .035)); t = t[keep].copy(); cen, mm = cen[keep], mm[keep]; extra, src = {}, list(range(len(v)))
    for i in np.nonzero(mm.any(1))[0]:
        k = 1 if cen[i, 0] >= 0 else -1
        for e in range(3):
            a = t[i, e]
            if mask[a] and (1 if x[a] >= 0 else -1) != k:
                if (a, k) not in extra: extra[a, k] = len(src); src.append(a)
                t[i, e] = extra[a, k]
    src = np.array(src); W2 = W[src]; L, R = ix['bellL'], ix['bellR']
    for (a, k), i in extra.items(): w = W2[i, L] + W2[i, R]; W2[i, L], W2[i, R] = (w, 0) if k > 0 else (0, w)
    v, n, uv = v[src], n[src], uv[src]; tags = {k: q_[src] for k, q_ in dict(feather=feather, fur=fur, head=head, mask=mask).items()}
    # ---- the light behind the mask: a small lens inside the head. Its picture is one bright spot (paint.py), its corners carry uv -> LENS
    la, lo_ = np.meshgrid(np.linspace(-1, 1, 7) * np.pi / 2, np.linspace(0, 2 * np.pi, 11)[:-1], indexing='ij'); S = np.stack([np.cos(la) * np.sin(lo_), np.sin(la), np.cos(la) * np.cos(lo_)], -1).reshape(-1, 3); c0 = J['head'] + (V(0, .590, .058) - J['head']) * HEAD
    lv = c0 + S * V(.046, .094, .030) * HEAD; lt = [];
    for i in range(6):
        for j in range(10): a, b, c_, d = i * 10 + j, i * 10 + (j + 1) % 10, (i + 1) * 10 + j, (i + 1) * 10 + (j + 1) % 10; lt += [[a, b, c_], [b, d, c_]]
    lw = np.zeros((len(lv), len(names))); lw[:, ix['head']] = 1; t = np.vstack([t, np.array(lt) + len(v)]); v = np.vstack([v, lv]); n = np.vstack([n, S]); uv = np.vstack([uv, np.repeat([LENS], len(lv), 0)]); W2 = np.vstack([W2, lw]); tags = {k: np.r_[a, np.zeros(len(lv), bool)] for k, a in tags.items()}
    # the hinges of the mask grow with the head
    print('bones', len(names), 'corners', len(v), 'triangles', len(t), 'feather', int(feather.sum()), 'mask', int(mask.sum()), 'cut threads', int((~keep).sum()), 'loose', int((W2.sum(1) < .99).sum()))
    return dict(v=v, n=n, uv=uv, t=t, W=W2, names=names, par=par, P=P, tags=tags)
LENS = (.0015, .0015)      # an unused corner of the picture


def drape(frames, wind, loop, fan=None):
    """the feathers at her hips: springy, they trail behind her turns, lift with `fan` (degrees) and never go into her thighs"""
    P, _ = bones(); from clips import arc, about; out = [f'q{i}0{s}' for i in range(4) for s in 'LR']; n = len(frames); order = [0] * 20 + list(range(n)) * (3 if loop else 1); H0 = P['hips']; L = {}; state = {}; rec = {}
    tip = {b: around(PAN[int(b[1])], PY[2]) * V(1 if b[3] == 'L' else -1, 1, 1) for b in out}; mid = {b: P[b[:2] + '1' + b[3]] for b in out}
    for st, i in enumerate(order):
        R, X = frames[i]; Rh, Xh = R['hips'], X['hips']; g = fan[i] if fan is not None else 0
        for b in out:
            root = Xh + Rh @ (P[b] - H0); a = PAN[int(b[1])] * (1 if b[3] == 'L' else -1); ax = Rh @ V(np.cos(a), 0, -np.sin(a)); F = about(ax, -g) if abs(g) > .1 else np.eye(3); goal = [root + F @ Rh @ (mid[b] - P[b]), root + F @ (Rh @ (mid[b] - P[b])) + F @ F @ Rh @ (tip[b] - mid[b])]
            if b not in state: state[b] = [[p.copy(), p.copy()] for p in goal]
            last = root
            for j in range(2):
                p, o = state[b][j]; vel = (p - o) * .80; o[:] = p; p += vel + (goal[j] - p) * (.30, .20)[j] + wind[i] * (.0012, .0030)[j]
                for s in 'LR':
                    A_, B_ = X['leg' + s], X['shin' + s]; ab = B_ - A_; u = np.clip((p - A_) @ ab / (ab @ ab), 0, 1); q = A_ + ab * u; d = p - q; l = np.linalg.norm(d); r = .098
                    if l < r: outw = nrm_(goal[j] - Xh - Rh @ V(0, goal[j][1] - Xh[1], 0)); p[:] = q + nrm_(d + outw * .05) * r
                ln = np.linalg.norm((mid[b] - P[b]) if j == 0 else (tip[b] - mid[b])); p[:] = last + nrm_(p - last) * ln; last = p.copy()
        rec[i] = {b: (state[b][0][0].copy(), state[b][1][0].copy()) for b in out}
    for i in range(n):
        R, X = frames[i]
        for b in out:
            k = b[:2] + '1' + b[3]; root = X['hips'] + R['hips'] @ (P[b] - H0); m_, t_ = rec[i][b]; R[b] = arc(R['hips'] @ (mid[b] - P[b]), m_ - root) @ R['hips']; X[b] = root; R[k] = arc(R[b] @ (tip[b] - mid[b]), t_ - m_) @ R[b]; X[k] = m_
nrm_ = lambda a: a / (np.linalg.norm(a) + 1e-9)
