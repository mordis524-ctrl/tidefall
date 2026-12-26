"""The Warrior for the camera behind the hero (the owner's Meshy model, Dec 25: "Solar Vanguard", branch originals, heroes/warrior_solar.glb).
Meshy made him in 32 loose pieces: hair, head, shoulder plates, knee and shin plates, front skirt panels. That is why his armor can stay
stiff while he bends. Everything that was changed on the raw model is here: shape() his skirt, back_sun() the sun on his back,
paint() the clean steel of his back plate, skin() his weights. Raw model units: 1 tall, soles at -.5, +Z forward."""
import numpy as np
import scipy.ndimage as nd
from scipy.spatial import cKDTree

smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
SKIRT_IN = .36                     # how much of the skirt's flare is taken away (0 = as Meshy made it, a wide bell)
SUN = dict(at=(0, .2035), size=1.0, lift=.0052, bevel=.0036)      # the sun on his back: place, size, how far it stands out


def shape(m):
    """pull the skirt in, before anything is measured on it. Panels keep their thickness and their folds."""
    from cloth import find
    cloth, panels, zc, ang = find('solar', m); m['cloth'] = cloth; u = m['u']; y = u[:, 1]; top = .047
    # the flare = how much farther out the cloth is than right under the belt, in the same direction
    r = np.hypot(u[:, 0], u[:, 2] - zc); band = cloth & (y > .036); a = np.arctan2(u[:, 0], u[:, 2] - zc); o = np.argsort(a[band]); A = a[band][o]; R = nd.uniform_filter1d(r[band][o], 25, mode='wrap')
    at_belt = np.interp(a, np.r_[A - 2 * np.pi, A, A + 2 * np.pi], np.r_[R, R, R]); extra = np.maximum(0, r - at_belt); k = np.where(cloth, 1 - SKIRT_IN * extra / np.maximum(r, 1e-6) * smooth(top, .0, y), 1.)
    for key, kk in (('u', k), ('v', k[m['inv']])): m[key] = m[key].copy(); m[key][:, 0] *= kk; m[key][:, 2] = (m[key][:, 2] - zc) * kk + zc
    # the trousers under it get slimmer where nobody sees them, so a thigh never shows through the cloth
    leg = ~cloth & (np.abs(u[:, 0]) < .135) & (np.hypot(np.abs(u[:, 0]) - .06, u[:, 2] - .006) < .075) & (y < .042) & (y > -.125); s = .16 * leg * smooth(.042, .018, y) * smooth(-.122, -.085, y); mid = np.sign(u[:, 0]) * .055
    for key, i in (('u', slice(None)), ('v', m['inv'])): q = m[key]; q[:, 0] += (mid[i] - q[:, 0]) * s[i]; q[:, 2] += (.006 - q[:, 2]) * s[i]
    print('solar: skirt hem was', np.abs(u[cloth, 0]).max().round(3), 'wide, now', np.abs(m['u'][cloth, 0]).max().round(3))


def outline_of_sun(n=9):
    """half a disc and nine rays, as closed outlines in the front sun's own measures (x, y), center of the disc at (0, 0)"""
    a = np.linspace(0, np.pi, 25); disc = np.c_[np.cos(a) * .0465, np.sin(a) * .0375]; rays = []
    for i, w in enumerate(np.linspace(0, np.pi, n)):
        L = (.081, .071, .083, .074, .083)[min(i, n - 1 - i)]; d = np.array([np.cos(w), np.sin(w)]); s = np.array([-d[1], d[0]]); b = d * [.0415, .0335]; e = .0072
        if i in (0, n - 1): rays.append([b + s * (e * 1.3 if i == 0 else 0), d * L * .98 + [0, .0012], b - s * (0 if i == 0 else e * 1.3)])
        else: rays.append([b + s * e, d * L, b - s * e])
    return disc, [np.array(r) for r in rays]


def back_sun(m):
    """a raised gold sun on the back plate, bent to its curve; its color comes from the sun on his chest"""
    u, T = m['u'], m['T']; back = lambda P: 0; n = np.cross(u[T[:, 1]] - u[T[:, 0]], u[T[:, 2]] - u[T[:, 0]]); c = u[T].mean(1)
    plate = (n[:, 2] < 0) & (np.abs(c[:, 0]) < .12) & (c[:, 1] > .13) & (c[:, 1] < .32) & (c[:, 2] < -.03) & (np.abs(c[:, 0]) < .115); tri = u[T[plate]]

    def depth(p):                       # outermost surface behind him at (x, y)
        a, b, q = tri[:, 0, :2], tri[:, 1, :2], tri[:, 2, :2]; d = (b[:, 1] - q[:, 1]) * (a[:, 0] - q[:, 0]) + (q[:, 0] - b[:, 0]) * (a[:, 1] - q[:, 1]); d = np.where(np.abs(d) < 1e-12, 1e-12, d)
        w0 = ((b[:, 1] - q[:, 1]) * (p[0] - q[:, 0]) + (q[:, 0] - b[:, 0]) * (p[1] - q[:, 1])) / d; w1 = ((q[:, 1] - a[:, 1]) * (p[0] - q[:, 0]) + (a[:, 0] - q[:, 0]) * (p[1] - q[:, 1])) / d; w2 = 1 - w0 - w1; i = (w0 > -1e-4) & (w1 > -1e-4) & (w2 > -1e-4)
        return (w0 * tri[:, 0, 2] + w1 * tri[:, 1, 2] + w2 * tri[:, 2, 2])[i].min() if i.any() else np.nan
    zs = lambda P: np.array([depth(p) for p in P])
    S = SUN; V, F, G = [], [], []        # G = how bright the gold is there: 1 top, 0 side

    def add(rings, tops, fan):
        """rings = outlines from the plate up to the top; closed; the last one is filled from its middle"""
        base = len(V)
        for ring, (lift, g) in zip(rings, tops):
            z = zs(ring); z = np.where(np.isfinite(z), z, np.nanmean(z)); V.extend(np.c_[ring, z - lift]); G.extend([g] * len(ring))
        N = len(rings[0])
        for r in range(len(rings) - 1):
            for i in range(N): j = (i + 1) % N; a, b, c_, d_ = base + r * N + i, base + r * N + j, base + (r + 1) * N + j, base + (r + 1) * N + i; F.extend([[a, b, c_], [a, c_, d_]])
        p = rings[-1].mean(0) if fan is None else np.array(fan); z = depth(p); V.append([*p, z - tops[-1][0] * 1.12]); G.append(1.); k = len(V) - 1
        for i in range(N): F.append([base + (len(rings) - 1) * N + i, base + (len(rings) - 1) * N + (i + 1) % N, k])
    at = np.array(S['at']); disc, rays = outline_of_sun(); L, B = S['lift'], S['bevel']
    shrink = lambda q, d: (lambda mid: mid + (q - mid) * np.maximum(.12, 1 - d / np.maximum(1e-6, np.abs(np.linalg.norm(q - mid, axis=1, keepdims=True)) * .55)))(q.mean(0))
    for r in rays:
        r = np.array([r[0], r[0] * .5 + r[1] * .5, r[1], r[1] * .5 + r[2] * .5, r[2]]) * S['size']; add([r + at, r + at, shrink(r, B * .55) + at], [(-.002, 0), (L * .55, .25), (L * .95, 1)], None)
    d = disc * S['size'] * [1, 1]; inner = lambda k, up=0: d * k + [0, .0022 * (1 - k) * 10 * up]
    add([d * 1.09 + at - [0, .0016], d * 1.09 + at - [0, .0016], d * 1.0 + at, d * .90 + at + [0, .0022], d * .84 + at + [0, .0030], d * .5 + at + [0, .008]], [(-.002, 0), (L * 1.15, .3), (L * 1.6, 1), (L * 1.5, .9), (L * 1.05, .1), (L * 1.9, .8)], at + np.array([0, .012]))
    V, F, G = np.array(V), np.array(F), np.array(G)
    q = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); fc = V[F].mean(1); out = np.c_[fc[:, :2] - at - [0, .02], np.full(len(F), -.03)]; wrong = (q * out).sum(1) < 0; F[wrong] = F[wrong][:, ::-1]
    # flat faces with their own corners, so every edge stays crisp under the game's light
    v = V[F].reshape(-1, 3); q = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); nn = q / (np.linalg.norm(q, axis=1, keepdims=True) + 1e-12); f = np.arange(len(v)).reshape(-1, 3)
    vn = np.zeros_like(V); np.add.at(vn, F.ravel(), np.repeat(q, 3, 0)); vn /= np.linalg.norm(vn, axis=1, keepdims=True) + 1e-12; nv = .45 * vn[F].reshape(-1, 3) + .55 * np.repeat(nn, 3, 0); nv /= np.linalg.norm(nv, axis=1, keepdims=True)
    uv = gold_spots(m, G[F].reshape(-1), nv)
    a, b = len(m['v']), len(m['u']); uu, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); inv = inv.ravel(); m['v'] = np.vstack([m['v'], v]); m['n'] = np.vstack([m['n'], nv]); m['uv'] = np.vstack([m['uv'], uv]); m['color'] = np.vstack([m['color'], np.repeat([[.85, .65, .3]], len(v), 0)])
    m['u'] = np.vstack([m['u'], uu]); m['inv'] = np.r_[m['inv'], b + inv]; m['t'] = np.vstack([m['t'], a + f]); m['T'] = np.vstack([m['T'], b + inv[f]]); m['cloth'] = np.r_[m['cloth'], np.zeros(len(uu), bool)]; m['sun'] = np.arange(len(m['u'])) >= b
    print('solar: the sun on his back has', len(F), 'triangles')


def gold_spots(m, g, n):
    """texture places inside big plain gold areas: a light, a middle and a dark one, picked by how the corner lies"""
    im = np.asarray(m['tex'])[..., :3].astype(float); s = im.shape[0]; step = s // 512; q = im[::step, ::step]; r, gg, b = np.moveaxis(q, -1, 0); L = q @ [.3, .59, .11]
    gold = (r > b * 1.75) & (r > gg * 1.12) & (r < gg * 1.6) & (L > 100); calm = nd.binary_erosion(gold, iterations=2) & (nd.generic_filter(L, np.ptp, 5) < 26); ys, xs = np.where(calm); l = L[ys, xs]; print('solar: calm gold spots', len(l), 'from', l.min().round(), 'to', l.max().round())
    pick = lambda v: (lambda i: [(xs[i] + .5) / 512, (ys[i] + .5) / 512])(np.argmin(np.abs(l - v))); lo, mid, hi = np.percentile(l, [10, 70, 98]); spot = np.array([pick(lo), pick((lo + mid) / 2), pick(mid), pick((mid + hi) / 2), pick(hi)])
    want = np.clip(.24 + .62 * g + .34 * n[:, 1] - .0 * n[:, 0], 0, .999).reshape(-1, 3).mean(1); return np.repeat(spot[(want * 5).astype(int)], 3, 0)


def where(m, S, tri=None):
    """place on the body (raw units) and direction of every texel, and which are used"""
    out = np.zeros((S, S, 3), np.float32); nor = np.zeros((S, S, 3), np.float32); used = np.zeros((S, S), bool); v, n, uv, idx = m['v'], m['n'], m['uv'] * S, m['t'] if tri is None else m['t'][tri]
    for t in idx:
        p = uv[t]; x0, y0 = np.maximum(np.floor(p.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(p.max(0)).astype(int) + 1, S - 1); xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); (ax, ay), (bx, by), (cx, cy) = p; d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(d) < 1e-9: continue
        w0 = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / d; w1 = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / d; w2 = 1 - w0 - w1; e = -1.5 / max(1, abs(d) ** .5); i = (w0 >= e) & (w1 >= e) & (w2 >= e)
        for a, src in ((out, v), (nor, n)): a[y0:y1 + 1, x0:x1 + 1][i] = (w0[..., None] * src[t[0]] + w1[..., None] * src[t[1]] + w2[..., None] * src[t[2]])[i]
        used[y0:y1 + 1, x0:x1 + 1] |= i
    return out, nor, used


def paint(m, S=2048):
    """on the texture, by where a texel sits on him: the dents off his back plate"""
    from PIL import Image
    from heroes import pieces
    im = np.asarray(m['tex'].convert('RGB').resize((S, S), Image.LANCZOS)).astype(np.float32); lab = pieces(m); size = np.bincount(lab[m['T'][:, 0]], minlength=lab.max() + 1); order = np.argsort(-size); side = lab[m['T'][:, 0]]
    # ---- the back plate: smooth steel, lit from above, darker toward its edges
    P, N, used = where(m, S, side == order[0]); x, y, z = np.moveaxis(P, -1, 0); r, g, b = np.moveaxis(im, -1, 0); hi, lo = im.max(2), im.min(2); grey = (hi - lo) < 46
    plate = used & (z < -.03) & (N[..., 2] < -.2) & (np.abs(x) < .098) & (y > .178) & (y < .292); inside = smooth(.098, .086, np.abs(x)) * smooth(.176, .190, y) * smooth(.291, .282, y - .30 * np.maximum(0, np.abs(x) - .02)) * plate
    k = nd.gaussian_filter((inside * grey).astype(np.float32), 1.2) * plate; steel = 196 + 34 * smooth(.19, .27, y) - 22 * smooth(.03, .095, np.abs(x)) + 9 * np.exp(-((x + .035) / .012) ** 2) + 9 * np.exp(-((x - .035) / .012) ** 2)
    # a painted shadow under the edge of the raised sun, so gold and steel stay apart in bright light
    import cv2
    disc, rays = outline_of_sun(); at = np.array(SUN['at']); G = 900; big = np.zeros((G, G), np.uint8); to = lambda q: np.round(((q * SUN['size'] + at) - [-.12, .14]) / .24 * G).astype(np.int32)
    for q in [disc * 1.09, *rays]: cv2.fillPoly(big, [to(q)], 255)
    far = cv2.distanceTransform(255 - big, cv2.DIST_L2, 5) / G * .24; fx = np.clip(((x + .12) / .24 * G), 0, G - 1).astype(int); fy = np.clip(((y - .14) / .24 * G), 0, G - 1).astype(int); near = np.where(plate, far[fy, fx], 1.); steel = steel * (1 - .46 * np.exp(-(near / .0042) ** 2) - .10 * np.exp(-(near / .012) ** 2))
    im = im * (1 - k[..., None]) + k[..., None] * steel[..., None] * np.array([.955, .975, 1.03])
    # his hair stays exactly as Meshy painted it (the owner, Dec 25: blue at the back looked splotchy)
    P, N, used = where(m, S, side == order[1]); r, g, b = np.moveaxis(im, -1, 0); blue = used & (b > r * 1.35); lum = im @ [.3, .59, .11]; mid = np.median(lum[blue]); k = nd.gaussian_filter(blue * 1., .8)[..., None]      # the lock in front: the same blue, its strands a little clearer
    im = im * (1 - k) + k * im * (1.22 * np.clip(lum / mid, .5, 2) ** .7)[..., None]
    # his face: brows, eyes and mouth a little clearer, a soft shadow under brow, nose and chin and a hint of warmth on the cheeks, or the game's bright light wipes it blank
    P, N, used = where(m, S, side == order[2]); x, y, z = np.moveaxis(P, -1, 0); face = nd.gaussian_filter((used & (z > .012) & (np.abs(x) < .052) & (y > .325) & (y < .425)) * 1., 2)[..., None]; soft_ = np.stack([nd.gaussian_filter(im[..., i], 7) for i in range(3)], -1); sharp = im + .75 * (im - soft_)
    dark = .13 * smooth(-.10, -.55, N[..., 1]) + .10 * smooth(.030, .050, np.abs(x)) + .10 * np.exp(-((y - .398) / .006) ** 2) * (np.abs(x) > .010); cheek = np.exp(-((np.abs(x) - .026) / .010) ** 2 - ((y - .368) / .009) ** 2) * .10
    sharp = sharp * (1 - dark[..., None] * np.array([.75, 1.0, 1.05])) * (1 + cheek[..., None] * np.array([.10, -.55, -.45])); im = im * (1 - face) + sharp.clip(0, 255) * face
    # a border around every used island, so no wrong color bleeds in when the game makes it small
    return Image.fromarray(im.clip(0, 255).astype(np.uint8))


def skin(m, W, names, lab):
    from heroes import color, ring, ride
    u = m['u']; x, y, z = u.T; ax = np.abs(x); c = color(m); I = names.index; E = np.eye(len(names)); A = ring(m); left = x > 0; size = np.bincount(lab); order = np.argsort(-size); main = lab == order[0]
    hi, lo = c.max(1), c.min(1); L = c @ [.3, .59, .11]; silver = (hi - lo < .17) & (L > .40); gold = (c[:, 0] > c[:, 2] * 1.45) & (L > .36) & (c[:, 0] - c[:, 1] < .32); brown = (c[:, 0] > c[:, 2] * 1.15) & (L < .36) & (c[:, 2] < c[:, 0]); blue = c[:, 2] > c[:, 0] * 1.35; metal = (silver | gold) & ~blue
    arm0, el, wr = np.array([.106, .250]), np.array([.198, .149]), np.array([.2875, .0705]); d = (wr - el) / np.linalg.norm(wr - el); along = (np.c_[ax, y] - el) @ d
    P = {}
    P['chest'] = main & metal & (y > .130) & (y < .325) & (ax < np.where(y > .235, .098, .112)); P['belt'] = main & (y > .046) & (y < .112) & (ax < .115)
    P['lame'] = main & metal & (ax > .112) & (ax < .205) & (y > .150) & ~P['chest'] & (along < -.004); P['strap'] = main & brown & (ax > .105) & (ax < .19) & (y > .15) & (y < .215)
    P['fore'] = main & (metal | brown) & (ax > .185) & (along > -.016) & (y > .048) & ~((y < .06) & (ax > .30)); P['shin'] = main & (metal | brown) & (ax < .16) & (y < -.225) & (y > -.415); P['boot'] = main & (y < -.445)
    for k in P:
        for _ in range(2): w = A @ P[k].astype(float); P[k] = (P[k] & (w > .15)) | (w > .62)
    m['parts'] = P

    def stiff(who, **k): W[who] = sum(v * E[I(n)] for n, v in k.items())
    stiff(P['chest'], Spine2=.90, Spine1=.10); stiff(P['belt'], Hips=.62, Spine=.38)
    for s, on in (('Left', left), ('Right', ~left)):
        S = lambda **k: {s + n: v for n, v in k.items()}
        stiff((P['lame'] | P['strap']) & on, **S(Arm=1.)); stiff(P['fore'] & on, **S(ForeArm=1.)); stiff(P['shin'] & on, **S(Leg=1.))
        w = smooth(-.445, -.470, y) * smooth(.030, .052, z); b = P['boot'] & on; W[b] = E[I(s + 'Foot')] * (1 - w[b, None]) + E[I(s + 'ToeBase')] * w[b, None]
    hard = np.any([P[k] for k in P], axis=0)
    for _ in range(3): W2 = A @ W; soft = main & ~hard & ~((ax > .27) & (y < .06)); W[soft] = .5 * W[soft] + .5 * W2[soft]
    # the hidden hips and the top of the trousers: a thigh never drags the belt or the crotch far
    top = main & (ax < .13) & (y > -.045) & (y < .06); legs = [I('LeftUpLeg'), I('RightUpLeg')]; k = smooth(-.045, .03, y)[:, None]; part = W[:, legs] * np.where(top[:, None], 1 - .75 * k, 1); W[:, I('Hips')] += (W[:, legs] - part).sum(1); W[:, legs] = part
    # ---- the loose pieces
    for i, k in enumerate(order[1:]):
        who = lab == k; q = u[who]; mid = q.mean(0); s = 'Left' if mid[0] > 0 else 'Right'; S = lambda **a: {s + n: v for n, v in a.items()}
        if who[m.get('sun', np.zeros(len(u), bool))].size and m['sun'][who].all(): stiff(who, Spine2=.90, Spine1=.10); continue
        if i == 0: stiff(who, Head=1.); continue                                                     # hair
        if q[:, 1].min() < .30 and q[:, 1].max() > .42:                                              # head and neck in one: the face never bends
            t = smooth(.312, .350, y[who])[:, None]; n = smooth(.278, .318, y[who])[:, None]; W[who] = (E[I('Spine2')] * (1 - n) + E[I('Neck')] * n) * (1 - t) + E[I('Head')] * t; continue
        if mid[1] > .33: stiff(who, Head=1.)                                                         # eyes
        elif mid[1] > .20 and abs(mid[0]) > .09: stiff(who, Spine2=.30, **S(Shoulder=.42, Arm=.28))  # shoulder plates: half shoulder, half arm
        elif mid[1] > .25: stiff(who, Spine2=1.)                                                     # the clasps of the breastplate
        elif mid[1] > .02 and abs(mid[0]) < .03 and mid[2] > .08: stiff(who, Hips=.62, Spine=.38)    # belt buckle
        elif mid[1] > .02 and abs(mid[0]) > .28: stiff(who, **S(Hand=1.))                            # plate on the hand
        elif mid[1] > .09 and abs(mid[0]) > .18: stiff(who, **S(ForeArm=1.))                         # buckles on the arm
        elif mid[1] > .02 and abs(mid[0]) > .18: stiff(who, **S(ForeArm=1.))
        elif -.29 < mid[1] < -.19 and mid[2] > .035: stiff(who, **S(UpLeg=.46, Leg=.54))              # knee cap
        elif mid[1] < -.19: stiff(who, **S(Leg=1.))                                                  # shin plates, leg buckles
        else: ride(W, u, np.where(who)[0], np.where(main)[0])                                        # front skirt panels: the cloth takes them over
    W /= W.sum(1, keepdims=True)


def hair_bones(m, W, names, rest, H):
    """four small bones in the hair (front, back, left, right): they carry a part of the outer clumps only"""
    u = m['u']; from heroes import pieces
    lab = pieces(m); hair = lab == np.argsort(-np.bincount(lab))[1]; top = np.array([0, .425, -.004]); q = u - top; r = np.linalg.norm(q, axis=1); far = smooth(.052, .100, r) * hair; bones = {'x_hair0': (0, .455, .050), 'x_hair1': (0, .425, -.060), 'x_hair2': (.055, .430, -.005), 'x_hair3': (-.055, .430, -.005)}
    d = np.stack([(q / np.maximum(r, 1e-6)[:, None]) @ (np.array(p) - top) / np.linalg.norm(np.array(p) - top) for p in bones.values()], 1); w = np.maximum(0, d) ** 2.5; w /= np.maximum(w.sum(1, keepdims=True), 1e-6); w = w * (.85 * far)[:, None]
    out = np.c_[W * (1 - w.sum(1, keepdims=True)), w]; new, par = {}, {}
    for n, p in bones.items():
        a = (np.array(top) + (np.array(p) - top) * .55 + [0, .5, 0]) * H; f = np.array(p) - top; f /= np.linalg.norm(f); s = np.array([1., 0, 0]) if abs(f[0]) < .7 else np.array([0, 0, 1.]); s = s - (s @ f) * f; s /= np.linalg.norm(s); M = np.eye(4); M[:3, :3] = np.stack([s, f, np.cross(s, f)], 1); M[:3, 3] = a; new[n] = M; par[n] = 'Head'
    return out, list(bones), par, new
