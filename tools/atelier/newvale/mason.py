# What the mason builds again and again on the castle and the village gate: windows, bent roofs, dormers, corbels, single stones, cloth, ivy. On top of kit.py, which stays as it is.
# FAR.on = the same thing with few triangles for the far model: flat windows, fewer sides, no small parts.
from kit import *
import json, subprocess
_Kit = Kit
class Kit(_Kit):
    def rod(self, a, b, r, slot, skin=PLAIN, n=6, r1=None):          # as in kit.py, but its faces look outward (there they look inward, and a square rod comes out dark)
        a, b = V(a), V(b)
        if (b - a).length < 1e-5: return
        d = (b - a).normalized(); s = d.cross(Vector((0, 1, 0)) if abs(d.y) < .95 else Vector((1, 0, 0))).normalized(); t = d.cross(s); r1 = r if r1 is None else r1; off = math.pi / 4 if n == 4 else 0; q = [math.cos(i / n * math.tau + off) * s + math.sin(i / n * math.tau + off) * t for i in range(n + 1)]; L = (b - a).length
        for i in range(n): u0, u1 = i / n * math.tau * r, (i + 1) / n * math.tau * r; self.quad(a + q[i] * r, a + q[i + 1] * r, b + q[i + 1] * r1, b + q[i] * r1, slot, skin, None if n == 4 else [q[i], q[i + 1], q[i + 1], q[i]], [(u0, 0), (u1, 0), (u1, L), (u0, L)])
        self.face([a + q[i] * r for i in range(n)][::-1], slot, skin); self.face([b + q[i] * r1 for i in range(n)], slot, skin)
class FAR: on = False; fine = 15.5
def numbers(*names):          # the buildings' own numbers, straight from the game's data
    f = os.path.abspath(os.path.join(HERE, '../../../js/data/land/newvale/buildings.js')); js = f"import('file://{f}').then(m=>console.log(JSON.stringify([{','.join('m.' + n for n in names)}])))"
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js]))
# ---- everything drawn inside is bent afterwards: fn(point) -> point, in the frame that holds outside
class warp:
    def __init__(s, K, fn): s.K, s.fn = K, fn
    def __enter__(s): s.a = len(s.K.P); s.m = s.K.M.copy()
    def __exit__(s, *e):
        i = s.m.inverted()
        for k in range(s.a, len(s.K.P)): s.K.P[k] = s.m @ Vector(s.fn(i @ s.K.P[k]))
# ---- everything drawn inside looks like one single stone of the wall picture, no joints across it
WINDOWS = [(.33, 1.08, 3.57, 3.93), (1.46, 2.50, 3.07, 3.43), (.96, 1.62, 2.58, 2.92), (1.92, 2.68, 1.57, 1.93), (2.44, 3.12, 1.07, 1.43)]
class single:
    def __init__(s, K, pick=None): s.K, s.pick = K, pick
    def __enter__(s): s.a = len(s.K.P); s.m = s.K.M.copy()
    def __exit__(s, *e):
        K = s.K; i = s.m.inverted(); R = i.to_3x3(); Q = [i @ K.P[k] for k in range(s.a, len(K.P))]
        if not Q: return
        lo = [min(q[j] for q in Q) for j in range(3)]; hi = [max(q[j] for q in Q) for j in range(3)]; u0, u1, v0, v1 = WINDOWS[(K.r.randrange(5)) if s.pick is None else s.pick % 5]; f = lambda q, j: (q[j] - lo[j]) / max(1e-6, hi[j] - lo[j])
        for k, q in enumerate(Q):
            n = R @ K.N[s.a + k]; a, b = (0, 2) if abs(n.y) > max(abs(n.x), abs(n.z)) else (2, 1) if abs(n.x) > abs(n.z) else (0, 1); K.UV[s.a + k] = (lerp(u0, u1, f(q, a)), lerp(v0, v1, f(q, b)))
def stone(K, x, z, w, d, y0, y1, slot, inset=0, cut=.06, skin=STONE, top=None, bottom=False):
    high = (K.M @ Vector((x, y1, z))).y > FAR.fine          # up there nobody sees that the edges are round
    with single(K): K.box(x, z, w, d, y0, y1, slot, skin, top=top, inset=inset, cut=0 if FAR.on or high else cut, bottom=bottom and not FAR.on)
def brick(K, x, z, w, d, y0, y1, slot, skin=STONE, inset=0, bottom=False): K.box(x, z, w, d, y0, y1, slot, skin, inset=inset, cut=0, bottom=bottom)
def block(K, q, z0, z1, slot, cut=.07, skin=STONE):          # one cut stone with a free outline (four or more corners against the clock), standing out from z0 to z1
    q = [Vector((*p, 0)) for p in q]; m = sum(q, Vector((0, 0, 0))) / len(q); f = [p + (m - p).normalized() * cut * 1.4 for p in q]; at = lambda p, z: (p.x, p.y, z)
    with single(K):
        K.face([at(p, z1) for p in f], slot, skin)
        for i in range(len(q)): j = (i + 1) % len(q); K.face([at(q[i], z0), at(q[j], z0), at(q[j], z1 - cut), at(q[i], z1 - cut)], slot, skin); K.face([at(q[i], z1 - cut), at(q[j], z1 - cut), at(f[j], z1), at(f[i], z1)], slot, skin)
def archstones(K, w, h, wide, z0, z1, slots, x=0, y=0, tall=1.0, n=9, jamb=1.0, rag=.18):          # the frame of a door from single stones: two posts, then a ring with a keystone
    r = w / 2; up = r * tall; P = lambda t, o: (x + math.cos(t) * (r + o), y + h - up + (1 - abs(math.cos(t)) ** 1.5 if tall > 1 else math.sin(t)) * (up + o)); m = max(1, round((h - up) / jamb)); k = 0
    for i in range(m):
        for s in (-1, 1):
            o = wide + (rag if (i + (s > 0)) % 2 else -rag * .4); a, b = y + (h - up) * i / m, y + (h - up) * (i + 1) / m; q = [(x + s * r, a), (x + s * (r + o), a), (x + s * (r + o), b), (x + s * r, b)]; block(K, q if s > 0 else q[::-1], z0, z1 + K.r.uniform(-.04, .05), slots[k % len(slots)]); k += 1
    for i in range(n):
        a, b = math.pi * i / n, math.pi * (i + 1) / n; key = i == n // 2; o = wide * (1.35 if key else 1) + (rag * .5 if i % 2 else 0); block(K, [P(a, 0), P(a, o), P(b, o), P(b, 0)], z0, z1 + (.16 if key else K.r.uniform(-.04, .05)), slots[(k + i) % len(slots)])
# ---- a window on a wall that looks along +z (wall at z = 0): kind = open, shut, half, board, glass
def window(K, x, y, w, h, kind='open', tall=1.4, frame='stoneDim', sill=True, leaf='teal', deep=.30, hood=None, wide=.24, n=6):
    r = K.r; high = (K.M @ Vector((x, y, 0))).y; n = min(n, 4) if high > FAR.fine and w < 1.6 else n
    if FAR.on: K.face([(p[0], p[1], .012) for p in K.arch(w + wide * 2, h + wide * 2.6, x, y - .3, tall, 3)], frame, PLAIN); o = K.arch(w + wide * .3, h, x, y, tall, 3); K.face([(p[0], p[1], .05) for p in o], leaf if kind in ('shut', 'half') else 'glass' if kind == 'glass' else 'dark', PLANKS if kind in ('shut', 'half') else PLAIN); return
    K.plate(K.arch(w + wide * 2, h + wide * 1.5, x, y - .02, tall, n), -.3, deep, frame, STONE, holes=[K.arch(w, h, x, y + .02, tall, n)], rim=frame)
    inn = lambda z, s, k=PLAIN: K.face([(p[0], p[1], z) for p in K.arch(w, h, x, y + .02, tall, n)], s, k)
    if sill: stone(K, x, deep * .5 + .06, w + wide * 2 + .34, deep + .42, y - .28, y, 'stone', bottom=True)
    if kind == 'glass': inn(.03, 'glass')
    else: inn(.03, 'dark')
    if kind in ('open', 'glass') and w > .55:
        brick(K, x, .08, .10, .09, y, y + h - .05, 'woodDark', PLAIN)
        for t in ((.36, .68) if h > 2.2 else (.5,)): brick(K, x, .08, w, .08, y + h * t - .05, y + h * t + .05, 'woodDark', PLAIN)
    if kind in ('shut', 'half'):
        for s in (-1, 1):
            q = [p for p in K.arch(w, h, 0, 0, tall, n) if p[0] * s >= -1e-6]; q = [(0, 0)] + q + [(0, h)]; q = sorted(set((round(a, 4), round(b, 4)) for a, b in q), key=lambda p: math.atan2(p[1] - h * .4, p[0] - s * w * .22)); q = [((a * .95 + s * .02), b * .985 + .02) for a, b in q]
            loose = kind == 'half' and s > 0
            with K.at(x + (w * .5 if loose else 0), y, .13, yaw=0): 
                with K.at(0, 0, 0, yaw=100 if loose else r.uniform(-2, 2), roll=-5 if loose else 0):
                    K.plate([(a - (w * .5 if loose else 0), b) for a, b in q], -.05, .05, leaf, PLANKS, back=loose)
                    for t in (.2, .68) if high < 24 else (): brick(K, s * w * .25 - (w * .5 if loose else 0), .06, w * .40, .06, h * t, h * t + .13, 'iron', PLAIN)
    if kind == 'board':
        for i, t in enumerate((.18, .45, .70)[:3 if h > 2 else 2]):
            with K.at(x + r.uniform(-.06, .06), y + h * t + .12, deep + .05, roll=r.uniform(-13, 13)): brick(K, 0, 0, w + wide * 2 + r.uniform(-.1, .3), .09, -.15, .15, 'woodPale' if i % 2 else 'wood', PLAIN)
    if hood:
        with K.at(x, y + h + wide, 0): gable(K, w + .9, .9, .1, .1 + w * .8, hood, over=.12, end=.1, wall=None, z=.35, m=2, thick=.1)
# ---- roof with its ridge along z, hollow like a tent; gives back its surface for patches: surf(side, z, t), t = 0 at the eaves, 1 at the ridge
def gable(K, w, d, y0, y1, slot, over=.8, end=.6, sag=0, p=.80, wall='stone', wallskin=STONE, z=0, m=5, thick=.22, crest=None, holes=(), rim=None, ends=(1, 1), edge='woodDark'):
    if FAR.on: m = 2 if m > 2 else 1; crest = None
    X = w / 2 + over; H = (y1 - y0) / (w / 2 / X) ** p; D = d / 2 + end; sink = lambda zz, x: sag * math.sin(max(0, min(1, (zz + D) / (2 * D))) * math.pi) * (1 - x / X); Y = lambda x: y1 - H * (x / X) ** p
    xs = [X * (1 - i / m) for i in range(m)]; xs = xs + [0]; run = [0]
    for a, b in zip(xs, xs[1:]): run.append(run[-1] + math.hypot(a - b, Y(b) - Y(a)))
    def surf(s, zz, t): x = X * (1 - t); e = 1e-3; g = (Y(max(0, x - e)) - Y(x + e)) / (x + e - max(0, x - e)); n = Vector((s * g, 1, 0)).normalized(); return Vector((s * x, Y(x) - sink(zz, x), z + zz)), n
    nz = max(1, math.ceil(2 * D / (9 if FAR.on else 3.2)))
    for s in (-1, 1):
        for i in range(m):
            a, b = xs[i], xs[i + 1]; na, nb = (Vector((s * (Y(b) - Y(a)), a - b, 0)).normalized(),) * 2
            if m > 2: g = lambda x: Vector((s * H * p / X * (max(x, X * .06) / X) ** (p - 1), 1, 0)).normalized(); na, nb = g(a), g(b)
            for j in range(nz):
                z0, z1 = -D + 2 * D * j / nz, -D + 2 * D * (j + 1) / nz; q = [(s * a, Y(a) - sink(z1, a), z + z1), (s * a, Y(a) - sink(z0, a), z + z0), (s * b, Y(b) - sink(z0, b), z + z0), (s * b, Y(b) - sink(z1, b), z + z1)]; uv = [(-z1 * s, run[i]), (-z0 * s, run[i]), (-z0 * s, run[i + 1]), (-z1 * s, run[i + 1])]; N = [na, na, nb, nb]
                if s < 0: q, uv, N = [q[1], q[0], q[3], q[2]], [uv[1], uv[0], uv[3], uv[2]], [N[1], N[0], N[3], N[2]]
                K.quad(*q, slot, TILES, N, uv, grid=99)
                if i == 0: e = [(s * a, Y(a) - thick, z + z1), (s * a, Y(a) - thick, z + z0), (s * a, Y(a), z + z0), (s * a, Y(a), z + z1)]; K.quad(*(e if s > 0 else [e[1], e[0], e[3], e[2]]), slot, PLAIN, grid=99)
        w2 = w / 2 - .05; e = [(s * w2, Y(w / 2) - thick, z + D), (s * w2, Y(w / 2) - thick, z - D), (s * X, Y(X) - thick, z - D), (s * X, Y(X) - thick, z + D)]; K.quad(*(e if s > 0 else [e[1], e[0], e[3], e[2]]), 'woodDark', PLANKS)
        for f in (-1, 1):          # the board along the gable, and the shaded strip under it
            for i in range(m):
                a, b = xs[i], xs[i + 1]; o = thick * 1.5; q = [(s * a, Y(a) - o, z + f * D), (s * a, Y(a), z + f * D), (s * b, Y(b), z + f * D), (s * b, Y(b) - o * 1.25, z + f * D)]; K.quad(*(q if s * f < 0 else q[::-1]), edge, PLAIN, grid=99)
                if end > .15 and not FAR.on: q = [(s * a, Y(a) - o, z + f * D), (s * b, Y(b) - o * 1.25, z + f * D), (s * b, Y(b) - o * 1.25, z + f * (D - end - .1)), (s * a, Y(a) - o, z + f * (D - end - .1))]; K.quad(*(q if s * f < 0 else q[::-1]), 'woodDark', PLANKS, grid=99)
    if wall:
        k = [x for x in xs if x < w / 2]; o = [(-w / 2, y0 - .3), (w / 2, y0 - .3), (w / 2, Y(w / 2) - .02)] + [(x, Y(x) - .02) for x in k] + [(-x, Y(x) - .02) for x in k[::-1][1:]] + [(-w / 2, Y(w / 2) - .02)]
        if ends[1]: K.plate(o, z + d / 2 - .4, z + d / 2, wall, wallskin, holes=holes, rim=rim)
        if ends[0]:
            with K.at(0, 0, z - d / 2 + .0, yaw=180): K.plate(o, -.4, 0, wall, wallskin)
    if crest:
        for j in range(nz): z0, z1 = -D + 2 * D * j / nz, -D + 2 * D * (j + 1) / nz; K.rod((0, y1 - sink(z0, 0) + .02, z + z0), (0, y1 - sink(z1, 0) + .02, z + z1), .17, crest, PLAIN, 5)
    return surf
# ---- a patch on any surface: surf(u, v) -> (point, normal), ragged outline. A hole = dark with battens, or other tiles
def patch(K, surf, u, v, ru, rv, slot, skin=PLAIN, lift=.05, n=11, step=True):
    if FAR.on: return
    r = K.r; q = []
    for i in range(n): t = i / n * math.tau; k = r.uniform(.72, 1.1); q.append((math.cos(t) * k, math.sin(t) * k))
    put = lambda a, b, o=0: (lambda s: s[0] + s[1] * (lift + o))(surf(u + a * ru, v + b * rv)); c = put(0, 0); nn = surf(u, v)[1]; e = [put(a, b) for a, b in q]; tx = Vector((0, 1, 0)).cross(nn).normalized(); ty = nn.cross(tx); uv = lambda p: (p.dot(tx), p.dot(ty))
    for i in range(n):
        a, b = e[i], e[(i + 1) % n]; t = [c, a, b]
        if (a - c).cross(b - c).dot(nn) < 0: t = [c, b, a]
        K.face(t, slot, skin, [nn] * 3, [uv(p) for p in t], moss=0)
    return put
def hole(K, surf, u, v, ru, rv, along=0):          # tiles gone: dark, a few battens, one or two tiles hanging on
    if FAR.on: return
    put = patch(K, surf, u, v, ru, rv, 'dark', lift=.045); nn = surf(u, v)[1]
    for b in (-.45, .05, .5): a = .92 * math.sqrt(1 - b * b * .9); K.rod(put(-a, b, .05), put(a, b + K.r.uniform(-.1, .1), .05), .055, 'woodPale', PLAIN, 4)
    K.rod(put(K.r.uniform(-.3, .3), -.85, .03), put(K.r.uniform(-.3, .3), .85, .03), .07, 'woodDark', PLAIN, 4)
def crack(K, surf, line, wide=.22):          # line = [(u, v), ...] from bottom to top
    if FAR.on: return
    o = []; 
    for i, (u, v) in enumerate(line): p, n = surf(u, v); s = n.cross(Vector((0, 1, 0))).normalized(); w = wide * (math.sin((i + .35) / (len(line) - .3) * math.pi) ** .6); o.append((p + n * .05 - s * w, p + n * .05 + s * w * K.r.uniform(.5, 1), n))
    for (a, b, n), (c, d, m) in zip(o, o[1:]):
        t = [a, b, d, c]; t = t if (b - a).cross(d - a).dot(n) > 0 else t[::-1]; K.face(t, 'dark', PLAIN, moss=0)
# ---- ivy: a cloud of leaves on a surface. grow(u, v) = 0 to 1, how thick it stands there
def ivy(K, surf, us, vs, count, grow, size=(.34, .62), pick=('ivy', 'ivy', 'ivy', 'leaf', 'moss'), mats=.2):
    if FAR.on: count = int(count * .3); mats = 1.1
    size = (size[0] * .5, size[1] * .55); count = int(count * 1.6)          # many small leaves: big ones look like folded paper from close by
    r = K.r; made = tries = 0; thick = lambda u, v: (lambda g: g * g * (3 - 2 * g))(max(0, min(1, (grow(u, v) - .22) / .34)))
    for i in range(int(count * mats) * 6):          # the dark tangle under the leaves
        if i >= int(count * mats) and made >= int(count * mats): break
        u, v = r.uniform(*us), r.uniform(*vs)
        if thick(u, v) < .55 + .4 * r.random(): continue
        made += 1; p, n = surf(u, v); side = n.cross(Vector((0, 1, 0))).normalized(); up = side.cross(n) * -1; up = up if up.y > 0 else -up; k = 6; e = [p + n * (.2 if FAR.on else .06) + (side * math.cos(t / k * math.tau) + up * math.sin(t / k * math.tau) * 1.15) * r.uniform(.30, .62) * (1.4 if FAR.on else 1) for t in range(k)]
        if (e[1] - e[0]).cross(e[2] - e[0]).dot(n) < 0: e = e[::-1]
        K.face(e, r.choice(('moss', 'ivy', 'ivy', 'leaf')) if FAR.on else 'moss' if r.random() < .6 else 'ivy', PLAIN, [n] * k, moss=0)
    made = 0
    if FAR.on: return
    while made < count and tries < count * 60:
        tries += 1; u, v = r.uniform(*us), r.uniform(*vs); g = thick(u, v)
        if r.random() > g: continue
        made += 1; p, n = surf(u, v); s = r.uniform(*size) * (.6 + .5 * g); t = r.uniform(-.75, .75); side = n.cross(Vector((0, 1, 0))).normalized(); dn = Vector((0, -1, 0)); a = (dn * math.cos(t) + side * math.sin(t)); b = n.cross(a); out = n * r.uniform(.10, .34); p = p + n * r.uniform(.08, .30)
        q = [p, p + a * s * .30 + b * s * .56 + out * .5, p + a * s * 1.15 + out * 1.0, p + a * s * .30 - b * s * .56 + out * .5]; m = (n + Vector((0, r.uniform(.1, 1.1), 0)) + side * r.uniform(-.45, .45)).normalized()
        if (q[1] - q[0]).cross(q[3] - q[0]).dot(n) < 0: q = q[::-1]
        sl = pick[min(len(pick) - 1, int(r.random() * len(pick)))]; K.face([q[0], q[1], q[2]], sl, PLAIN, [(m + side * .35).normalized()] * 3, moss=0); K.face([q[0], q[2], q[3]], sl, PLAIN, [(m - side * .35).normalized()] * 3, moss=0)
def stems(K, surf, lines, slot='woodDark', r0=.13):
    if FAR.on: return
    for L in lines:
        q = [surf(u, v)[0] + surf(u, v)[1] * .06 for u, v in L]
        for i, (a, b) in enumerate(zip(q, q[1:])): K.rod(a, b, r0 * (1 - i / len(q)), slot, PLAIN, 5, r0 * (1 - (i + 1) / len(q)) + .015)
# ---- hanging cloth, faded and torn at the foot, on a wall at z = 0
def cloth(K, x, y, w, h, slot, both=False, torn=.35, z=.25, nu=4, nv=6, stripe=None):
    r = K.r; ph = r.uniform(0, 6)
    if FAR.on: nu, nv = 1, 1
    end = [1 - torn * r.random() for _ in range(nu + 1)]
    def P(i, j): u = i / nu; t = j / nv * end[i]; return Vector((x + (u - .5) * w * (1 - .10 * t) + .10 * math.sin(t * 5 + ph), y - t * h, z + .16 * math.sin(u * 9 + ph) * t + .10 * math.sin(t * 7 + ph)))
    for i in range(nu):
        for j in range(nv):
            q = [P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)]; s = stripe if stripe and not FAR.on and (i == 0 or i == nu - 1) else slot; uv = [(a.x, a.y) for a in q]; K.face([q[0], q[1], q[2]], s, PLAIN, uv=uv[:3], moss=0); K.face([q[0], q[2], q[3]], s, PLAIN, uv=[uv[0], uv[2], uv[3]], moss=0)
            if both: K.face([q[2], q[1], q[0]], s, PLAIN, moss=0); K.face([q[3], q[2], q[0]], s, PLAIN, moss=0)
    if not FAR.on: K.rod((x - w / 2 - .25, y + .04, z), (x + w / 2 + .25, y + .04, z), .08, 'woodDark', PLAIN, 6)
# ---- moss and age by place: fn(point, normal) -> 0 to 1, only where nothing was said before
def overgrow(K, fn):
    for i, p in enumerate(K.P):
        if K.C[i][3] == 0: K.C[i][3] = max(0, min(1, fn(p, K.N[i])))
def shrink(K, by):          # the far model lies this deep inside the near one: every corner moves in along all faces that meet there
    at = {}; key = lambda p: (round(p.x, 2), round(p.y, 2), round(p.z, 2))
    for p, n in zip(K.P, K.N):
        L = at.setdefault(key(p), [])
        if all(n.dot(m) < .9 for m in L): L.append(n)
    for i, p in enumerate(K.P): s = sum(at[key(p)], Vector((0, 0, 0))); K.P[i] = p - s * (by * min(1, 1.6 / max(s.length, 1e-6)))
# ---- throw away what nobody can ever see: faces inside other shapes, and faces that no eye of the list has in view
def cull(K, eyes, small=.0):
    P, F = K.P, K.F; tree = bvhtree.BVHTree.FromPolygons(P, F); eyes = [Vector(e) for e in eyes]; keep = []; last = 0
    for f in F:
        q = [P[i] for i in f]; m = sum(q, Vector((0, 0, 0))) / len(q); n = Vector((0, 0, 0))
        for i in range(1, len(q) - 1): n += (q[i] - q[0]).cross(q[i + 1] - q[0])
        size = n.length / 2; n.normalize(); spots = [m] + [m.lerp(p, .86) for p in q] + [m.lerp((q[i] + q[(i + 1) % len(q)]) / 2, .6) for i in range(len(q))]; seen = False
        if size > 2.5:          # big faces: look at many points, a little of one may show through a gap
            k = min(9, int(math.sqrt(size) / .7) + 2)
            for j in range(1, len(q) - 1): spots += [q[0] + (q[j] - q[0]) * (u / k) + (q[j + 1] - q[0]) * (v / k) for u in range(k) for v in range(k - u) if u + v]
        order = [eyes[last]] + eyes if eyes else []
        for k, e in enumerate(order):
            if (e - m).dot(n) <= 0: continue
            for s in spots:
                a = s + n * .015; d = e - a; l = d.length
                if tree.ray_cast(a, d / l, l)[0] is None: seen = True; last = max(0, k - 1) if k else last; break
            if seen: break
        if seen: keep.append(f)
    used = {}; new = []
    for f in keep: new.append(tuple(used.setdefault(i, len(used)) for i in f))
    o = sorted(used, key=used.get); before = sum(len(f) - 2 for f in F); K.P, K.N, K.UV, K.C = ([L[i] for i in o] for L in (K.P, K.N, K.UV, K.C)); K.F = new; print('cull', before, '->', sum(len(f) - 2 for f in new), flush=True)
def ring(r, y, n, cx=0, cz=0, a0=0, a1=360): return [(cx + math.sin(math.radians(lerp(a0, a1, i / n))) * r, y, cz + math.cos(math.radians(lerp(a0, a1, i / n))) * r) for i in range(n)]
