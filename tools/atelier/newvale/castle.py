# The castle of the new Bellwake Vale: pale cream stone, a crowd of slender towers under steep bent roofs, one big hall, a shut gatehouse. Old, looked after by nobody, its lord has locked himself in.
#   python3 tools/atelier/newvale/castle.py [far|near]      -> assets/models/blender/newvale/castle.glb with two meshes: castle (near) and castleFar (few triangles, lies inside the near one, also throws the shadow)
# Places and heights come from CASTLE in js/data/land/newvale/buildings.js. Front = +z. One unit here is 1.35 m in the game.
from mason import *
C, = numbers('CASTLE'); W = C['wall']; far = lambda a, b: b if FAR.on else a
sin, cos, pi, tau = math.sin, math.cos, math.pi, math.tau

# ---- roof of a tower: steep, hollow line, its tip leans a little. Gives back surf(angle, t)
def spire(K, x, z, R, y0, y1, slot, n, bend=(0, 0), gold=False, over=1.30, turn0=0, turn1=360):
    H = y1 - y0; line = [(0, over), (.05, 1.13), (.13, .95), (.27, .74), (.45, .50), (.65, .29), (.84, .12), (1, .035)]; line = far(line, [line[i] for i in (0, 2, 4, 7)]); L = [(R * r, y0 + H * t) for t, r in line]; off = lambda y: max(0, (y - y0) / H) ** 2
    bow = lambda p: (p.x + bend[0] * off(p.y), p.y, p.z + bend[1] * off(p.y))
    with warp(K, bow):
        if not FAR.on: K.turn(x, z, [(R * .90, y0 - .10), (R * over, y0 - .24)], n, 'woodDark', PLANKS, turn0, turn1); K.turn(x, z, [(R * over, y0 - .24), (R * over, y0)], n, slot, PLAIN, turn0, turn1)
        else: K.turn(x, z, [(R * .8, y0 - .1), (R * over, y0)], n, 'woodDark', PLAIN)
        K.turn(x, z, L, n, slot, TILES, turn0, turn1, sharp=50)
        r = L[-1][0]
        if gold and not FAR.on: K.turn(x, z, [(.10, y1 - .1), (.12, y1 + .5), (.42, y1 + .8), (.50, y1 + 1.15), (.34, y1 + 1.5), (.10, y1 + 1.7), (.06, y1 + 2.6), (0, y1 + 3.4)], 7, 'gold', PLAIN)
        elif gold: K.turn(x, z, [(.12, y1), (.5, y1 + 1), (0, y1 + 3)], 4, 'gold', PLAIN)
        elif not FAR.on: K.turn(x, z, [(r * 1.5, y1 - .35), (r * 1.7, y1), (.16, y1 + .35), (.24, y1 + .62), (0, y1 + 1.3)], 6, 'iron', PLAIN)
    def surf(a, t):
        for (y, r), (yy, rr) in zip([(q[1], q[0]) for q in L], [(q[1], q[0]) for q in L[1:]]):
            if y0 + H * t <= yy + 1e-6: k = (y0 + H * t - y) / (yy - y); q = lerp(r, rr, k); g = (r - rr) / (yy - y); break
        A = math.radians(a); seg = 2 * pi / n; m = cos(seg / 2) / cos((A % seg) - seg / 2); p = Vector((x + sin(A) * q * m, y0 + H * t, z + cos(A) * q * m)); return Vector(bow(p)), Vector((sin(A), g, cos(A))).normalized()
    return surf
def dormers(K, surf, angles, t, w, h, roof, kind='shut'):          # little houses on a roof; surf as above
    for i, a in enumerate(angles):
        p, n = surf(a, t); q, _ = surf(a, min(.98, t + .28)); back = math.hypot(p.x - q.x, p.z - q.z) + .7
        with K.at(p.x, p.y - .1, p.z, yaw=a):
            K.quad((w / 2, -.9, .3), (w / 2, -.9, -back), (w / 2, h, -back), (w / 2, h, .3), 'stone', STONE); K.quad((-w / 2, -.9, -back), (-w / 2, -.9, .3), (-w / 2, h, .3), (-w / 2, h, -back), 'stone', STONE)
            gable(K, w, back + .3, h, h + w * 1.05, roof, over=.26, end=.22, z=(.3 - back) / 2, m=far(3, 1), ends=(0, 1), thick=.14); K.quad((-w / 2, -1, .3), (w / 2, -1, .3), (w / 2, h, .3), (-w / 2, h, .3), 'stone')
            with K.at(0, .1, .3): window(K, 0, .1, w * .46, h * .95, kind if isinstance(kind, str) else kind[i % len(kind)], wide=.12, deep=.16, n=4)
# ---- small stones that carry a wider ring or ledge
def corbels(K, x, z, r, R, y0, y1, n, slot='stoneDim'):
    if FAR.on: return
    for i in range(n):
        a = 360 * (i + .5) / n; w = 2 * pi * r / n * .52; d = R - r + .06
        with K.at(x, 0, z, yaw=a):
            with single(K):
                h = y1 - y0; p = [(r - .1, y0), (r + d * .35, y0 + h * .28), (r + d * .45, y0 + h * .55), (r + d * .95, y0 + h * .72), (r + d, y1)]
                for (a0, b0), (a1, b1) in zip(p, p[1:]): K.quad((-w / 2, b0, a0), (w / 2, b0, a0), (w / 2, b1, a1), (-w / 2, b1, a1), slot, STONE, grid=99)
                for s in (-1, 1): q = [(s * w / 2, b, a) for a, b in p] + [(s * w / 2, y1, r - .1)]; K.face(q[::-1] if s > 0 else q, slot, STONE)
def merlons(K, x, z, r, y, n, h=1.25, slot='stone', seed=0):          # teeth round a tower, some have lost their cap
    for i in range(n):
        w = 2 * pi * r / n * .56; low = (i * 7 + seed * 3) % 11 == 0
        with K.at(x, 0, z, yaw=360 * (i + .5) / n):
            if FAR.on: brick(K, 0, r - .25, w, .5, y, y + h, slot); continue
            stone(K, 0, r - .28, w, .56, y, y + h * (.55 if low else 1), slot, cut=.08)
            if not low: stone(K, 0, r - .28, w + .22, .78, y + h, y + h + .30, 'stoneDim', inset=.18, cut=.05)
def course(K, x, z, r, y, n, out=.28, h=.55, slot='stoneDim'):
    if not FAR.on: K.turn(x, z, [(r - .05, y - .12), (r + out, y + h * .25), (r + out, y + h * .7), (r - .05, y + h)], n, slot, STONE)

# ---- a tower. style = drum (wider head with windows), crown (teeth round a slimmer head), loggia (open pillars under the roof); start = None: from the ground, a number: hangs on a wall from that height
def tower(K, x, z, r, top, tip, roof, gold=None, style='drum', start=None, lean=(0, 0), bend=(0, 0), seed=1, wins=(), rings=(), dorm=(), n=None, head=None, kinds=('shut', 'open', 'half'), dormroof=None, band=None, fire=()):
    n = far(n or (16 if r > 4 else 14 if r > 3 else 12 if r > 2 else 10), 10 if r > 3 else 8 if r > 2 else 6); head = head or max(3.4, r * 1.15); y = top - head; R = r * 1.17; r0 = r * .95; r1 = r * .86; S = 3.2 if start is None else start; face = cos(pi / n)
    sway = lambda p: (p.x + lean[0] * sin(min(1, max(0, p.y) / top) * pi * .9), p.y, p.z + lean[1] * sin(min(1, max(0, p.y) / top) * pi * .9)); rad = lambda yy: lerp(r0, r1, (yy - S) / max(1, y - S)); snap = lambda a, rr=n: (math.floor(a / 360 * rr) + .5) * 360 / rr
    with warp(K, sway):
        if start is None:
            K.turn(x, z, [(r * 1.06 + .22, -2), (r * 1.05 + .18, .5), (r * .985, S)], n, 'shade', RUBBLE); course(K, x, z, r0, S, n, .22, .5)
        else: K.turn(x, z, [(.05, start - r * 2.3), (r * .30, start - r * 2.1), (r * .5, start - r * 1.25), (r * .92, start - r * .55), (r0, start)], n, 'stoneDim', STONE, sharp=60); course(K, x, z, r0, start, n, .15, .4)
        K.turn(x, z, [(r0, S), (r1, y - 1.1)] if not FAR.on else [(r0, S), (r1, y - .9), (R, y)], n, 'stone', STONE, slots=['stone', 'deep'])
        for k in rings: course(K, x, z, rad(k), k, n)
        if band and not FAR.on:
            for k in band: K.turn(x, z, [(rad(k), k), (rad(k) + .09, k), (rad(k) + .09, k + .38), (rad(k), k + .38)], n, 'iron', PLAIN)
        c = max(8, round(2 * pi * R / 1.48)); corbels(K, x, z, r1, R, y - 1.35, y, c)
        if not FAR.on: K.turn(x, z, [(r1, y - 1.1), (r1, y)], n, 'shade', STONE); K.turn(x, z, [(r1, y), (R + .14, y), (R + .14, y + .42), (R, y + .5)], n, 'stoneDim', STONE)
        m = max(6, n // 2) if r > 2 else 5; hs = head * .56; kk = lambda i: 'glass' if i in fire else kinds[(i * 5 + seed) % len(kinds)]
        if style == 'drum':
            K.turn(x, z, [(R, y + far(.5, 0)), (R, top)], n, 'cream', STONE)
            for i in range(0, n, far(2, 3)):
                a = (i + .5) * 360 / n
                with K.at(x, 0, z, yaw=a):
                    with K.at(0, 0, R * face): window(K, 0, y + head * .24, min(1.25, R * .30), hs, kk(i // 2), deep=.22, leaf='teal' if roof != 'teal' else 'rose')
            RR, yr = R, top
        elif style == 'crown':
            K.turn(x, z, [(R, y + far(.5, 0)), (R, y + 1.5), (R - .5, y + 1.5), (R - .5, y + .4), (r * .7, y + .4)] if not FAR.on else [(R, y), (R, y + 1.4), (r * .7, y + 1.4)], n, 'stone', STONE); merlons(K, x, z, R, y + 1.5, max(8, n) if not FAR.on else n, seed=seed)
            RR = r * .84; K.turn(x, z, [(RR, y + .3), (RR, top)], n, 'cream', STONE); yr = top; course(K, x, z, RR, top - .75, n, .2, .5)
            for i in range(0, n, far(2, 3)):
                with K.at(x, 0, z, yaw=(i + .5) * 360 / n):
                    with K.at(0, 0, RR * face): window(K, 0, y + 2.6 - (head < 5) * .5, min(1.3, RR * .32), max(1.6, top - y - 4.2), kk(i // 2), deep=.22, leaf='teal' if roof != 'teal' else 'rose')
        else:
            K.turn(x, z, [(R, y + far(.5, 0)), (R, y + 1.3), (R - .4, y + 1.3), (R - .4, y + .4), (r * .55, y + .4)] if not FAR.on else [(R, y), (R, y + 1.3), (r * .55, y + 1.3)], n, 'stone', STONE); K.turn(x, z, [(r * .55, y + .4), (r * .55, top)], n, 'shade', STONE); RR, yr = R, top; k = max(6, n // 2)
            for i in range(k):
                a = 2 * pi * (i + .5) / k; px, pz = x + sin(a) * (R - .22), z + cos(a) * (R - .22); K.rod((px, y + 1.2, pz), (px, top, pz), .20, 'stoneDim', STONE, far(6, 3))
                if not FAR.on: stone(K, px, pz, .62, .62, y + 1.25, y + 1.55, 'stone', .06); stone(K, px, pz, .66, .66, top - .55, top - .1, 'stone', -.05)
            K.turn(x, z, [(R - .5, top - .5), (R + .05, top - .5), (R + .05, top)], n, 'woodDark', PLAIN)
        surf = spire(K, x, z, RR, yr, tip, roof, n, bend, gold)
        if dorm: dormers(K, surf, *dorm[:2], RR * .40, RR * .34, dormroof or roof, 'shut')
    def wall(a, yy):          # the shaft as a surface (degrees, height)
        A = math.radians(a); seg = tau / n; q = rad(yy) * (cos(seg / 2) / cos((A % seg) - seg / 2)); return Vector(sway(Vector((x + sin(A) * q, yy, z + cos(A) * q)))), Vector((sin(A), 0, cos(A)))
    for a, yy, w, h, kind in wins:
        p, _ = wall(snap(a), yy + h / 2)
        with K.at(p.x, 0, p.z, yaw=snap(a)): window(K, 0, yy, w, h, kind, deep=.24, leaf='teal' if roof != 'teal' else 'sea')
    return surf, wall

# ---- the ring wall, seen from outside: its face at z = 0 looks along +z, x from -l/2 to l/2
def curtain(K, l, top, seed, wins=(), butts=(), gaps=()):
    r = K.r; h = l / 2; y = top - 1.5; o = .55
    K.quad((-h, -2, .55), (h, -2, .55), (h, .5, .5), (-h, .5, .5), 'shade', RUBBLE); K.quad((-h, .5, .5), (h, .5, .5), (h, 3.1, .02), (-h, 3.1, .02), 'shade', RUBBLE); K.quad((-h, 3.1, 0), (h, 3.1, 0), (h, y, 0), (-h, y, 0), 'stone', STONE)
    if not FAR.on: brick(K, 0, .1, l, .36, 3.0, 3.42, 'stoneDim'); 
    n = max(2, round(l / 1.45))
    if not FAR.on:
        for i in range(n):          # little carrying stones, two steps each
            x = -h + (i + .5) * l / n; stone(K, x, .24, .52, .56, y - .55, y, 'stoneDim', cut=0, bottom=True); brick(K, x, .12, .44, .30, y - 1.0, y - .55, 'shade', bottom=True)
        brick(K, 0, o / 2 + .03, l, o + .14, y, y + .36, 'stoneDim', bottom=True)
    else: K.quad((-h, y - .8, .03), (h, y - .8, .03), (h, y, .03), (-h, y, .03), 'deep', STONE); K.quad((-h, y, 0), (h, y, 0), (h, y, o), (-h, y, o), 'shade', STONE)
    K.quad((-h, y + far(.36, 0), o), (h, y + far(.36, 0), o), (h, top, o), (-h, top, o), 'stone', STONE); K.quad((-h, top, o), (h, top, o), (h, top, -.35), (-h, top, -.35), 'stoneDim', STONE); K.quad((h, y, -.35), (-h, y, -.35), (-h, top, -.35), (h, top, -.35), 'shade', STONE); K.quad((-h, y, -.3), (h, y, -.3), (h, y, -3), (-h, y, -3), 'stoneDim', STONE)
    m = max(2, round(l / 2.5))
    for i in range(m):
        x = -h + (i + .5) * l / m; w = l / m * .60; k = (i * 5 + seed) % 9
        if any(a < x < b for a, b in gaps): continue
        if FAR.on: brick(K, x, .1, w, .9, top, top + 1.3, 'stone'); continue
        if k == 4: stone(K, x + .15, .1, w * .8, .9, top, top + .6, 'stoneDim', cut=.14, inset=.1); continue
        with K.at(x, top, .1, yaw=r.uniform(-1.5, 1.5), roll=r.uniform(-1.5, 1.5)): stone(K, 0, 0, w, .9, -.05, 1.2, 'stone', cut=.09); stone(K, 0, 0, w + .26, 1.14, 1.2, 1.55, 'stoneDim', inset=.26, cut=.05)
    for x, w, hh in butts:          # buttress in two steps with sloping heads
        if FAR.on: brick(K, x, .5, w, 1.4, -2, hh, 'stone', inset=.1); continue
        K.box(x, .7, w + .36, 1.9, -2, 3.0, 'shade', RUBBLE, inset=.14, cut=.12); K.box(x, .55, w, 1.5, 3.0, hh - 1.6, 'stone', STONE, cut=.1); stone(K, x, .60, w + .22, 1.62, hh - 1.6, hh - 1.2, 'stoneDim', inset=.05); stone(K, x, .40, w - .1, 1.1, hh - 1.25, hh, 'stone', inset=.3, cut=.08)
    for w in wins: window(K, *w[:5], **(w[5] if len(w) > 5 else {}))
    if not FAR.on:          # a few stones that stand out of the old wall
        for _ in range(int(l * .7)): x, yy = r.uniform(-h + .6, h - .6), 3.5 + round(r.uniform(0, y - 5.2) * 2) / 2; a = r.uniform(.6, 1.1); stone(K, x, .02, a, .16 + .14 * r.random(), yy + .04, yy + .47, r.choice(['stone', 'stone', 'stoneDim', 'sand']), cut=.05)
def quoins(K, x, z, y0, y1, slot='stoneDim', sx=1, sz=1, h=.95):          # strong corner stones, long and short in turn; the corner lies at (x, z) and looks to (sx, sz)
    if FAR.on: return
    n = round((y1 - y0) / h)
    for i in range(n): a, b = (1.15, .62) if i % 2 else (.62, 1.15); stone(K, x - sx * (a / 2 - .10), z - sz * (b / 2 - .10), a, b, y0 + (y1 - y0) * i / n + .02, y0 + (y1 - y0) * (i + 1) / n - .02, slot if i % 5 else 'stone', cut=.07)
def chimney(K, x, z, y0, y1, w=1.3, d=1.0, pots=2, roll=0):
    with K.at(x, y0, z, roll=roll):
        h = y1 - y0; K.box(0, 0, w, d, 0, h, 'stone', STONE, cut=far(.07, 0), inset=.04)
        if FAR.on: return
        stone(K, 0, 0, w + .35, d + .35, h - .25, h + .1, 'stoneDim', bottom=True); 
        for i in range(pots): px = (i - (pots - 1) / 2) * w / pots; K.turn(px, 0, [(.20, h), (.24, h + .15), (.17, h + .7), (.23, h + .8), (.12, h + .82), (.1, h + .3)], 6, 'coral', PLAIN)
# ---- a walkway in the air from tower to tower; broken = the middle has fallen, planks lie across
def walk(K, a, b, y, w=2.6, rise=4.6, broken=False, roof=None):
    dx, dz = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dz); x0, x1 = a[2] * .80, l - b[2] * .80; m = x1 - x0; h = w / 2
    with K.at(a[0], 0, a[1], yaw=math.degrees(math.atan2(-dz, dx))):
        N = far(12, 4); under = [(x0 + m * i / N, y - rise - .5 + sin(i / N * pi) ** .62 * (rise - .4)) for i in range(N + 1)]; parts = [(0, N)] if not broken or FAR.on else [(0, 4), (8, N)]
        for i0, i1 in parts:
            u = under[i0:i1 + 1]; A, B = u[0][0], u[-1][0]; line = u + [(B, y), (A, y)]
            if broken and not FAR.on:
                if i0 == 0: line = u + [(B + .5, u[-1][1] + .5), (B + .1, y - .5), (B + .4, y), (A, y)]
                else: line = u + [(B, y), (A + .3, y), (A - .2, y - .45), (A - .7, y - .7)]
            K.plate(line, -h, h, 'stone', STONE, back=True, rim='shade')
            for s in (-1, 1):
                if FAR.on: brick(K, (A + B) / 2, s * (h - .05), B - A, .4, y - .1, y + 1.2, 'stone'); continue
                brick(K, (A + B) / 2, s * (h + .04), B - A, .40, y - .16, y + .16, 'stoneDim', bottom=True); brick(K, (A + B) / 2, s * (h - .1), B - A, .32, y + .16, y + 1.0, 'stone'); k = max(1, round((B - A) / 1.7))
                for i in range(k): stone(K, A + (i + .5) * (B - A) / k, s * (h - .1), (B - A) / k * .58, .46, y + .98, y + 1.62, 'stoneDim', cut=.06)
                for i in range(i0, i1):          # the ring of cut stones along the arch
                    p, q = Vector((*under[i], 0)), Vector((*under[i + 1], 0)); t = Vector((-(q - p).y, (q - p).x, 0)).normalized() * .42; o = [p, q, q + t, p + t]; o = [(v.x, v.y) for v in o]
                    with K.at(0, 0, 0, yaw=0 if s > 0 else 180): block(K, o if s > 0 else [(-a_, b_) for a_, b_ in o][::-1], h - .1, h + .14, ('stoneDim', 'shade')[i % 2], cut=.05)
        if broken and not FAR.on:
            A, B = under[4][0], under[8][0]
            for z, r in ((-.75, 3), (-.2, -2), (.4, 2.5)):
                with K.at((A + B) / 2, y + .12, z, yaw=r, roll=r): brick(K, 0, 0, B - A + 1.8, .46, -.06, .06, 'wood' if r > 0 else 'woodPale', PLANKS, bottom=True)
            for s in (-1, 1):
                for i in range(6):
                    f = lambda t: (lerp(A - .3, B + .3, t), y + 1.1 - sin(t * pi) * .55, s * (h - .1)); K.rod(f(i / 6), f((i + 1) / 6), .06, 'rope', PLAIN, 4)
        if roof:
            for i in range(far(5, 0)):
                for s in (-1, 1): K.rod((lerp(x0 + .8, x1 - .8, i / 4), y + 1, s * (h - .1)), (lerp(x0 + .8, x1 - .8, i / 4), y + 3.1, s * (h - .1)), .13, 'woodDark', PLAIN, 4)
            with K.at((x0 + x1) / 2, 0, 0, yaw=90): gable(K, w, m - .4, y + 3.0, y + 5.4, roof, over=.45, end=.1, wall=None, m=3, sag=.25)
# ---- a wooden gallery that hangs on the wall head, and a bay window on corbels; wall at z = 0
def gallery(K, x, l, y, roof='teal'):
    h, o = 3.0, 1.75
    with K.at(x, y, 0):
        K.box(0, o / 2 - .1, l, o + .2, 0, h, 'wood', PLANKS, cut=far(.05, 0), bottom=True)
        with K.at(0, 0, o / 2 - .1, yaw=90): gable(K, o + .2, l, h, h + 2.5, roof, over=.5, end=.5, m=far(3, 1), wall='wood', wallskin=PLANKS, sag=.22, thick=.14)
        if FAR.on: return
        n = round(l / 1.9)
        for i in range(n + 1): px = -l / 2 + l * i / n; brick(K, px, o + .02, .26, .2, -.2, h, 'woodDark', PLAIN, bottom=True); K.rod((px, -1.7, -.05), (px, -.05, o - .1), .12, 'woodDark', PLAIN, 4)
        for yy in (.0, 1.15, h - .25): brick(K, 0, o + .03, l + .2, .16, yy, yy + .22, 'woodDark', PLAIN, bottom=True)
        for i in range(n):
            px = -l / 2 + l * (i + .5) / n; K.quad((px - .45, 1.45, o + .02), (px + .45, 1.45, o + .02), (px + .45, 2.6, o + .02), (px - .45, 2.6, o + .02), 'dark')
            if i % 3 != 1:
                with K.at(px, 2.62, o + .06, pitch=-38 if i % 2 else -4): brick(K, 0, 0, 1.0, .07, -1.2, 0, ('woodPale', 'sea')[i % 2], PLANKS, bottom=True)
def bay(K, x, y, w, h, roof, kind='shut', o=1.15):
    with K.at(x, y, 0):
        K.box(0, o / 2, w, o, 0, h, 'stone', STONE, cut=far(.07, 0), bottom=True)
        if not FAR.on:
            stone(K, 0, o / 2, w + .24, o + .12, -.02, .34, 'stoneDim', bottom=True); stone(K, 0, o / 2, w + .24, o + .12, h - .3, h, 'stoneDim', bottom=True)
            for i in range(3):
                for k, (q, a, b) in enumerate(((o, -.55, 0), (o * .62, -1.05, -.55), (o * .3, -1.5, -1.05))): stone(K, (i - 1) * (w / 2 - .25), q / 2, .42, q, a, b, ('stoneDim', 'shade')[k % 2], bottom=True, cut=.04)
        with K.at(0, 0, o): window(K, 0, .75, w * .42, h - 1.5, kind)
        with K.at(0, 0, 0): gable(K, w, o, h, h + w * .85, roof, over=.35, end=.3, z=o / 2, m=far(3, 1), thick=.14)
# ---- the leaf of the big door and all its iron
def bigdoor(K, w, h):
    n = far(10, 4); K.plate(K.arch(w, h, 0, -.1, 1, n), -.4, 0, far('woodPale', 'wood'), PLANKS)
    if FAR.on: return
    r = w / 2; top = lambda x: h - .1 - r + math.sqrt(max(0, r * r - x * x))
    brick(K, 0, .06, .34, .2, 0, h - .15, 'woodDark', PLANKS)
    for s in (-1, 1):
        for x in (.62, 1.0): brick(K, s * r * x * .97, .05, .26, .14, 0, top(r * x * .97) - (.3 if x == 1 else .1), 'woodDark', PLANKS)
        for y in (.9, 3.3, 5.6):          # iron straps that end in a leaf
            x0, x1 = r - .1, .55; K.rod((s * x0, y, .10), (s * x1, y, .10), .16, 'iron', PLAIN, 4)
            for a in (-1, 0, 1): K.rod((s * (x1 + .3), y, .1), (s * (x1 - .15 + abs(a) * .1), y + a * .42, .1), .10, 'iron', PLAIN, 4, .03)
            for i in range(5): px = s * lerp(x0 - .2, x1 + .5, i / 4); K.box(px, .24, .16, .12, y - .08, y + .08, 'gold' if i == 4 else 'iron', PLAIN, cut=.03, bottom=True)
        for i in range(14):          # ring to pull
            a, b = tau * i / 14, tau * (i + 1) / 14; c = (s * .78, 4.35); f = lambda t: (c[0] + sin(t) * .42, c[1] - .42 + cos(t) * .42, .22 + .05 * (1 - cos(t))); K.rod(f(a), f(b), .055, 'iron', PLAIN, 5)
        K.box(s * .78, .2, .3, .2, 4.25, 4.5, 'iron', PLAIN, cut=.05, bottom=True)
    K.box(0, .2, .95, .22, 3.95, 4.95, 'iron', PLAIN, cut=.06, bottom=True); K.box(0, .33, .16, .06, 4.25, 4.6, 'dark', PLAIN, cut=0)          # one big lock over both leaves
    for x0, x1, y0, y1 in ((-2.45, -1.35, .3, 2.75),):          # the little door inside the big one, and its barred hatch
        for a, b, e, f in ((x0, x0 + .12, y0, y1), (x1 - .12, x1, y0, y1), (x0, x1, y1 - .12, y1)): brick(K, (a + b) / 2, .06, b - a, .12, e, f, 'iron', PLAIN, bottom=True)
        K.quad((x0 + .3, 1.95, .05), (x1 - .3, 1.95, .05), (x1 - .3, 2.4, .05), (x0 + .3, 2.4, .05), 'dark'); [brick(K, x0 + .3 + .17 * i, .06, .05, .06, 1.95, 2.4, 'iron', PLAIN) for i in (1, 2)]
    for x, y, l, a, s in ((1.75, 1.75, 1.7, 5, 'wood'), (1.7, 2.3, 1.9, -4, 'woodDark'), (-1.5, 7.0, 1.6, 3, 'wood')):          # mended with odd boards
        with K.at(x, y, .1, roll=a): brick(K, 0, 0, l, .1, -.2, .2, s, PLAIN, bottom=True)

def gatehouse(K):
    g = C['gate']; w, d, top = g['w'], g['d'], g['top']; dw, dh = g['door']; h = w / 2; K.moss = 0
    with K.at(0, 0, g['z']):
        o = [(-h, -2), (h, -2), (h, top), (-h, top)]; hole_ = K.arch(dw + 1.5, dh + .75, 0, -1.9 + .0, 1, far(12, 5)); hole_ = [(x, y + 1.9 if y > -1 else y) for x, y in hole_]
        K.plate(o, -2.0, 0, 'cream', STONE, holes=[hole_], rim='shade'); brick(K, 0, -2 - (d - 2) / 2, w, d - 2, -2, top, 'stone')
        # three rings of stones, each a step deeper
        if not FAR.on:
            with K.at(0, 0, 0): archstones(K, dw + 1.5, dh + .75, 1.0, -.1, .62, ('stoneDim', 'stone', 'stone', 'sand'), n=13, jamb=1.05)
            archstones(K, dw + .5, dh + .25, .62, -.9, -.42, ('shade', 'shade', 'stoneDim'), n=11, jamb=1.4, rag=0)
            archstones(K, dw, dh, .45, -1.5, -1.0, ('stoneDim', 'stone'), n=11, jamb=1.2, rag=0)
            for s in (-1, 1): K.box(s * (dw / 2 + 1.25), .32, 1.5, 1.15, -1, 1.15, 'shade', RUBBLE, cut=.12, inset=.05); stone(K, s * (dw / 2 + 1.25), .32, 1.62, 1.25, 1.15, 1.45, 'stoneDim', inset=.06)
            K.box(0, .0, dw + 1.4, 1.7, -1, .10, 'stoneDim', STONE, cut=.06)
        with K.at(0, 0, -1.45): bigdoor(K, dw + .1, dh)
        for s in (-1, 1): quoins(K, s * h, 0, 3, top - 1.2, sx=s)
        if not FAR.on: brick(K, 0, .08, w, .36, 10.62, 11.0, 'stoneDim', bottom=True)
        # the balcony over the door on six stones: a guard could look straight down on a visitor
        y = 12.1; K.box(0, .55, 9.2, 1.5, y, y + .4, 'stoneDim', STONE, cut=far(.06, 0), bottom=True)
        for x in ((-4.2, -2.55, -.85, .85, 2.55, 4.2) if not FAR.on else ()):
            for q, a, b, s in ((1.15, y - .55, y, 'stone'), (.8, y - 1.05, y - .55, 'stoneDim'), (.42, y - 1.5, y - 1.05, 'shade')): stone(K, x, q / 2, .55, q, a, b, s, bottom=True, cut=.05)
        brick(K, 0, 1.1, 9.2, .36, y + .4, y + 1.35, 'stone')
        for i in range(5): stone(K, -3.7 + i * 1.85, 1.1, 1.1, .5, y + 1.35, y + (2.3 if i != 3 else 1.75), 'stone', cut=.08); (i != 3 and not FAR.on) and stone(K, -3.7 + i * 1.85, 1.1, 1.3, .7, y + 2.3, y + 2.6, 'stoneDim', inset=.2)
        window(K, 0, y + .4, 2.0, 3.6, 'board', wide=.4, leaf='sea'); window(K, -3.1, y + 1.2, .9, 2.2, 'shut', leaf='sea'); window(K, 3.1, y + 1.2, .9, 2.2, 'half', leaf='sea')
    with K.at(0, 0, g['z'] - d / 2):
        gw = w - 3; f = gable(K, gw, d - .6, top, g['ridge'], 'teal', over=.7, end=.1, sag=.35, crest='teal', m=far(6, 2), wall='cream', rim='shade')
        if not FAR.on:
            z = d / 2 - .3
            with K.at(0, 0, z):
                window(K, 0, 18.0, 1.5, 3.3, 'shut', leaf='sea', wide=.3); brick(K, 0, .1, w, .5, top - .45, top, 'stoneDim', bottom=True)
                K.plate(K.disc(.95, 0, 23.0, 12), -.1, .3, 'stoneDim', STONE, holes=[K.disc(.6, 0, 23.0, 12)]); K.face([(p[0], p[1], .05) for p in K.disc(.62, 0, 23, 12)], 'dark')
                for s in (-1, 1): coping(K, lambda t: f(s, 0, t)[0], 9, .1)
                stone(K, 0, -.05, .8, .9, 25.6, 26.9, 'stoneDim'); K.turn(0, -.05, [(.34, 26.9), (.5, 27.2), (.5, 27.5), (.25, 27.8), (0, 29)], 6, 'gold', PLAIN)
            for zz, t, a, b in ((-1, .45, 1.0, .10), (2.2, .2, .8, .08)): hole(K, lambda u, v: f(1, u, v), zz, t, a, b)
            patch(K, lambda u, v: f(-1, u, v), .5, .4, 1.5, .16, 'sea', TILES)
def coping(K, at, n, z, slot='stoneDim', w=.5, d=.75):          # stones laid up along the edge of a gable
    for i in range(n):
        a, b = at(i / n), at((i + 1) / n); m = (a + b) / 2; l = (b - a).length
        with K.at(m.x, m.y, z, roll=math.degrees(math.atan2(b.y - a.y, b.x - a.x))): stone(K, 0, 0, l - .03, d, -.18, w * .6, slot if i % 3 else 'stone', cut=.06, bottom=True)

def hall(K):
    H = C['hall']; w, d, top, ridge = H['w'], H['d'], H['top'], H['ridge']; fz = d / 2
    with K.at(H['x'], 0, H['z']):
        brick(K, 0, 0, w, d, 5, top, 'stone')
        if not FAR.on: brick(K, 0, 0, w + .7, d + .7, top - 1.5, top - 1.0, 'stoneDim', bottom=True); brick(K, 0, 0, w + .5, d + .5, 12.4, 12.8, 'stoneDim', bottom=True)
        f = gable(K, w, d - .2, top, ridge, 'teal', over=1.3, end=.15, sag=1.0, crest='teal', m=far(8, 3), wall='cream')
        with K.at(0, 0, fz):
            for x in (-5.6, 0, 5.6): window(K, x, 14, 2.7, 11 if x else 13.6, 'open' if x else 'board', tall=1.9, wide=.45, deep=.5, n=8)
            rose(K, 0, 34.0, 3.0)
            if not FAR.on:
                window(K, 0, 39.6, .8, 2.0, 'open')
                for s in (-1, 1): coping(K, lambda t: f(s, 0, t)[0], 15, -.05, w=.7, d=1.0)
                stone(K, 0, -.1, 1.1, 1.1, ridge - .3, ridge + 1.2, 'stoneDim'); K.turn(0, -.1, [(.4, ridge + 1.2), (.62, ridge + 1.6), (.62, ridge + 2), (.3, ridge + 2.4), (0, ridge + 4.4)], 6, 'gold', PLAIN)
            else: K.turn(0, -.4, [(.6, ridge), (0, ridge + 4)], 4, 'gold', PLAIN)
        with K.at(0, 0, -fz, yaw=180):          # the back of the hall
            for x, k in ((-5.4, 'open'), (0, 'shut'), (5.4, 'board')): window(K, x, 15.5, 2.2, 9.4, k, tall=1.9, wide=.4, deep=.4, leaf='sea', n=8)
            rose(K, 0, 33.5, 2.2); window(K, 0, 38.6, .8, 2.0, 'open')
        if not FAR.on:
            with K.at(0, 0, -fz + .05):
                for s in (-1, 1): coping(K, lambda t: f(s, 0, t)[0], 13, 0, w=.6, d=.9)
                stone(K, 0, 0, 1.1, 1.1, ridge - .3, ridge + 1.4, 'stoneDim', inset=.2)
        for s in (-1, 1):
            for i in range(5):          # buttresses with a sloping head, windows between them
                z = fz - 1.7 - i * 5.4; x = s * (w / 2 + .75)
                if FAR.on: brick(K, x, z, 1.7, 1.5, 9, 23.5, 'stoneDim', inset=.15); continue
                K.box(x, z, 1.9, 1.5, 9, 18.5, 'stone', STONE, cut=.09); stone(K, x, z, 2.1, 1.7, 18.5, 18.9, 'stoneDim', inset=.08); K.box(x - s * .25, z, 1.3, 1.25, 18.9, 23.2, 'stone', STONE, cut=.08); stone(K, x - s * .3, z, 1.4, 1.4, 23.2, 24.9, 'stoneDim', inset=.45)
                if i < 4:
                    with K.at(s * w / 2, 0, z - 2.7, yaw=s * 90): window(K, 0, 15.5, 1.7, 7.6, ('open', 'board', 'shut', 'open')[(i + (s > 0)) % 4], tall=1.8, wide=.3, leaf='sea')
            for i, zz in enumerate((7.0, .4, -6.6)):          # dormers along the big roof
                p, n = f(s, zz, .30)
                with K.at(p.x, 0, p.z, yaw=s * 90): dorm(K, p.y, 2.3, 2.5, 4.2, ('rose', 'sea', 'rose')[i], ('shut', 'half', 'open')[(i + (s > 0)) % 3])
            for zz, t, a, b in (((3.6, .52, 1.5, .09), (-9.5, .2, 1.3, .07)) if s < 0 else ((9.6, .5, 1.2, .08), (-3.2, .62, 1.6, .07), (3.6, .13, 1.0, .05))): hole(K, lambda u, v: f(s, u, v), zz, t, a, b)
            patch(K, lambda u, v: f(s, u, v), -3.5 * s, .72, 2.2, .10, 'sea', TILES, n=13); patch(K, lambda u, v: f(s, u, v), 10 * s, .22, 1.6, .08, 'sea', TILES, n=13)
        chimney(K, 5.2, -8, 34, 45.6, 1.7, 1.2, 3, roll=-3); chimney(K, -5.6, 3.2, 33, 43.4, 1.5, 1.1, 2, roll=4)
        for s in (-1, 1): tower(K, s * w / 2, fz - .2, 1.6, 32, 41.5, 'sea', start=22, head=4.2, seed=3 + s, bend=(s * .5, 0), n=10, kinds=('open', 'shut'))
def dorm(K, y, w, h, back, roof, kind):          # one dormer that looks along +z, its foot at height y
    with K.at(0, y - .2, .25):
        for s in (-1, 1): q = [(s * w / 2, -1.6, 0), (s * w / 2, -1.6, -back), (s * w / 2, h, -back), (s * w / 2, h, 0)]; K.quad(*(q if s > 0 else q[::-1]), 'stone', STONE, grid=99)
        K.quad((-w / 2, -1.6, 0), (w / 2, -1.6, 0), (w / 2, h, 0), (-w / 2, h, 0), 'stone', STONE, grid=99); gable(K, w, back, h, h + w * 1.1, roof, over=.35, end=.3, z=-back / 2, m=far(4, 1), ends=(0, 1), thick=.16); window(K, 0, .35, w * .45, h * .85, kind, wide=.17)
def rose(K, x, y, r):          # the round window: colored glass without a light behind it
    if FAR.on:
        K.face([(p[0], p[1], .03) for p in K.disc(r + .7, x, y, 10)], 'stoneDim'); K.face([(p[0], p[1], .06) for p in K.disc(r, x, y, 10)], 'deep')
        for i in range(6): a, b = tau * i / 6, tau * (i + .8) / 6; K.face([(x + sin(t) * k * r, y + cos(t) * k * r, .09) for t, k in ((b, .4), (b, .9), (a, .9), (a, .4))], ('sea', 'rose', 'slate')[i % 3])
        return
    K.plate(K.disc(r + .75, x, y, 24), -.2, .55, 'stoneDim', STONE, holes=[K.disc(r, x, y, 24)], rim='shade'); K.face([(p[0], p[1], .02) for p in K.disc(r + .05, x, y, 24)], 'deep')
    for i in range(12):
        a, b = tau * (i + .10) / 12, tau * (i + .90) / 12; q = [(x + sin(t) * k, y + cos(t) * k, .06) for t, k in ((a, r * .42), (a, r * .80), ((a + b) / 2, r * .94), (b, r * .80), (b, r * .42))]; K.face(q[::-1], ('sea', 'rose', 'slate', 'saffron')[i % 4 if i % 4 < 3 or i == 3 else 2], PLAIN); K.rod((x + sin(b + .05) * r * .3, y + cos(b + .05) * r * .3, .16), (x + sin(b + .05) * r, y + cos(b + .05) * r, .16), .10, 'stone', PLAIN, 4)
    K.plate(K.disc(r * .40, x, y, 12), -.1, .34, 'stone', STONE, holes=[K.disc(r * .27, x, y, 12)]); K.face([(p[0], p[1], .1) for p in K.disc(r * .28, x, y, 12)], 'rose')

def wings(K):
    for i, (x, z, w, d, top, ridge) in enumerate(C['wings']):
        roof = 'sea' if i else 'teal'; brick(K, x, z, w, d, 7, top, 'stone')
        with K.at(x, 0, z, yaw=90):          # in here z runs east, and the front slope is side -1
            f = gable(K, d, w - .4, top, ridge, roof, over=.9, end=.4, sag=.7, crest=roof, m=far(6, 2))
            for s in (-1, 1):
                for k, zz in enumerate((-w * .30, w * .02, w * .33)):
                    p, _ = f(s, zz, .26)
                    if i == 0 and s < 0 and k == 1: continue
                    with K.at(p.x, 0, p.z, yaw=s * 90): dorm(K, p.y, 1.9, 1.9, 3.0, ('rose', 'sea', 'teal')[(k + i) % 3], ('shut', 'open', 'half')[(k + (s > 0)) % 3])
                hole(K, lambda u, v: f(s, u, v), w * (.17 if i else -.13) * s, .55, 1.4, .13); patch(K, lambda u, v: f(s, u, v), -w * .18 * s, .5, 1.8, .16, 'teal' if i else 'sea', TILES, n=12)
        for cx, cy in ((-w * .36, 3.0), (w * .22, 2.6)): chimney(K, x + cx, z + .4, ridge - 3.4, ridge + cy, 1.5, 1.05, 2, roll=3 if cx > 0 else -4)
    # two houses squeezed in between wall and hall, one with a timber gable
    for x, z, w, d, top, ridge, roof, wood in ((-25, 11.5, 9.4, 9, 15.2, 25.5, 'rose', True), (28.4, 10.5, 8.4, 9, 14.2, 22.6, 'teal', False)):
        brick(K, x, z, w, d, 7, top, 'plaster' if wood else 'stone', PLAIN if wood else STONE)
        with K.at(x, 0, z):
            f = gable(K, w, d, top, ridge, roof, over=.9, end=.9, sag=.5, crest=roof, m=far(6, 2), wall='plaster' if wood else 'stone', wallskin=PLAIN if wood else STONE)
            for s in (-1, 1): p, _ = f(s, .5, .3); 
            for s in (-1, 1): 
                p, _ = f(s, .5, .3)
                with K.at(p.x, 0, p.z, yaw=s * 90): dorm(K, p.y, 1.7, 1.7, 2.6, 'sea', 'shut')
            hole(K, lambda u, v: f(1, u, v), 2.6, .55, .9, .10); hole(K, lambda u, v: f(-1, u, v), 2.4, .3, 1.0, .09); patch(K, lambda u, v: f(-1, u, v), -2.0, .55, 1.3, .13, 'coral' if wood else 'sea', TILES)
            with K.at(0, 0, d / 2):
                window(K, 0, top + 1.2, 1.5, 2.5, 'shut', leaf='teal'); 
                if wood and not FAR.on:
                    b = lambda p, q, r=.17: K.rod((*p, .05), (*q, .05), r, 'woodDark', PLAIN, 4)
                    b((-w / 2, top), (w / 2, top), .2); b((-w / 2 + .5, top + .3), (-1.3, top + 3.6)); b((w / 2 - .5, top + .3), (1.3, top + 3.6)); b((-2.7, top + 4.0), (2.7, top + 4.0), .17); b((0, top + 4.0), (0, ridge - 1)); b((-1.2, top + .1), (-1.2, top + 4)); b((1.2, top + .1), (1.2, top + 4)); b((-1.1, top + 4.1), (0, top + 6.6), .13); b((1.1, top + 4.1), (0, top + 6.6), .13)
        chimney(K, x + w * .24, z - 2, ridge - 4, ridge + 1.8, 1.2, 1.0, 1, roll=-3)

# ---- the corner tower that lost half its roof and the top of its wall
def ruin(K, x, z, r, top, tip, roof):
    n = far(16, 10); y = top - 5.2; r0, r1 = r * .95, r * .88
    K.turn(x, z, [(r * 1.06 + .22, -2), (r * 1.05 + .18, .5), (r * .985, 3.2)], n, 'shade', RUBBLE); course(K, x, z, r0, 3.2, n, .22, .5); K.turn(x, z, [(r0, 3.2), (r1, y)], n, 'stone', STONE)
    course(K, x, z, r1, y - .3, n, .26, .55); up = lambda i: y + (5.6 if 200 < (i % n + .5) * 360 / n < 340 else 2.0 + [1.9, .2, 1.2, .6, 2.6, 0, .9, 1.7][i % 8]); R = r1 + .1; q = lambda i, rr, yy: (x + sin(tau * i / n) * rr, yy, z + cos(tau * i / n) * rr)
    for i in range(n):
        h = up(i); k = up(i - 1); m = up(i + 1); K.quad(q(i, R, y), q(i + 1, R, y), q(i + 1, R, h), q(i, R, h), 'stone', STONE); K.quad(q(i + 1, R - .9, y), q(i, R - .9, y), q(i, R - .9, h), q(i + 1, R - .9, h), 'shade', STONE); K.quad(q(i, R, h), q(i + 1, R, h), q(i + 1, R - .9, h), q(i, R - .9, h), 'stoneDim', RUBBLE, grid=99)
        if k < h: K.quad(q(i, R - .9, k), q(i, R, k), q(i, R, h), q(i, R - .9, h), 'shade', RUBBLE, grid=99)
        if m < h: K.quad(q(i + 1, R, m), q(i + 1, R - .9, m), q(i + 1, R - .9, h), q(i + 1, R, h), 'shade', RUBBLE, grid=99)
        if not FAR.on and i % 3 == 0 and h < y + 5:
            with K.at(*q(i + .5, R - .45, h), yaw=360 * (i + .5) / n + 14): stone(K, 0, 0, .9, .75, -.05, .45, 'stoneDim', cut=.09)
    K.turn(x, z, [(R - .8, y + .4), (0, y + .6)], n, 'dark', PLAIN)
    with warp(K, lambda p: (p.x - .9 * max(0, (p.y - top) / (tip - top)) ** 2, p.y, p.z)):
        a0, a1 = 195, 345; m = far(7, 4); L = [(r * 1.22, y + 5.5), (r * 1.0, y + 6.5), (r * .74, y + 8.6), (r * .45, y + 11.4), (r * .2, y + 14), (.15, tip)]; L = far(L, [L[0], L[2], L[5]]); K.turn(x, z, L, m, roof, TILES, a0, a1, sharp=50); inn = [(max(.05, a - .3), b - .35) for a, b in L][::-1]; K.turn(x, z, inn, m, 'woodDark', PLANKS, a0, a1)
        K.turn(x, z, [(r * 1.15, y + 5.2), (r * 1.22, y + 5.5)], m, roof, PLAIN, a0, a1); at = lambda a, t: (lambda j, k: (x + sin(math.radians(a)) * lerp(L[j][0], L[j + 1][0], k), lerp(L[j][1], L[j + 1][1], k) - .15, z + cos(math.radians(a)) * lerp(L[j][0], L[j + 1][0], k)))(min(len(L) - 2, int(t * (len(L) - 1))), t * (len(L) - 1) - min(len(L) - 2, int(t * (len(L) - 1))))
        for a, t0, t1 in ((a1, 0, 1), (a0, 0, 1), (372, 0, 1), (398, .3, 1), (424, 0, .62), (450, .12, 1), (476, 0, 1), (505, .45, 1), (530, 0, 1)):          # bare rafters, some broken
            m = far(6, 2)
            for i in range(m): u, v = lerp(t0, t1, i / m), lerp(t0, t1, (i + 1) / m); K.rod(at(a, u), at(a, v), far(.17, .32), 'woodDark' if a % 4 else 'wood', PLAIN, far(4, 3))
        if not FAR.on:
            for t, b0, b1 in ((.12, 345, 430), (.30, 345, 400), (.30, 448, 555), (.48, 345, 555), (.66, 396, 555), (.82, 345, 480)):
                k = round((b1 - b0) / 26)
                for i in range(k): K.rod(at(lerp(b0, b1, i / k), t), at(lerp(b0, b1, (i + 1) / k), t), .09, 'woodPale', PLAIN, 4)
    wall = lambda a, yy: (Vector((x + sin(math.radians(a)) * lerp(r0, r1, (yy - 3.2) / (y - 3.2)) * .985, yy, z + cos(math.radians(a)) * lerp(r0, r1, (yy - 3.2) / (y - 3.2)) * .985)), Vector((sin(math.radians(a)), 0, cos(math.radians(a)))))
    return wall

# ---- where everything stands
def build(K):
    T, B = C['towers'], C['corners']; w12 = lambda *a: [(x, y, w, h, k) for x, y, w, h, k in a]; X, Z, top = W['x'], W['z'], W['top']
    brick(K, 0, 0, X * 2 - 5, Z * 2 - 5, -1, 8, 'shade', RUBBLE)
    gatehouse(K); hall(K); wings(K)
    # the ring wall: front left with the wooden gallery, front right, both sides, back
    with K.at(-22.2, 0, Z): curtain(K, 23, top, 1, wins=[(-7.6, 5.6, .9, 2.4, 'shut'), (1.0, 5.2, 1.1, 2.9, 'open'), (7.4, 5.6, .9, 2.4, 'shut')], butts=((-3.4, 1.7, 9.2), (4.6, 1.7, 9.2)), gaps=((-7.2, 5.4),)); gallery(K, -.9, 11.4, 10.4)
    with K.at(22.2, 0, Z):
        curtain(K, 23, top, 4, wins=[(-7.0, 5.6, .9, 2.4, 'open'), (0, 5.2, 1.1, 2.9, 'board'), (7.0, 5.6, .9, 2.4, 'shut')], butts=((-3.6, 1.7, 9.2), (3.8, 1.7, 9.2)))
    with K.at(-X, 0, 0, yaw=-90): curtain(K, 34, top, 2, wins=[(-12.4, 5.4, 1.0, 2.6, 'shut'), (-7.2, 5.4, 1.0, 2.6, 'half'), (8.0, 5.0, 1.1, 2.9, 'open'), (13.2, 5.4, 1.0, 2.6, 'shut')], butts=((-10, 1.7, 9), (10.6, 1.7, 9)), gaps=((3.4, 9.2),)); bay(K, 6.2, 8.8, 3.8, 5.0, 'rose', 'half')
    with K.at(X, 0, 0, yaw=90): curtain(K, 34, top, 5, wins=[(-12.6, 5.4, 1.0, 2.6, 'board'), (-5.6, 5.0, 1.1, 2.9, 'shut'), (6.6, 5.4, 1.0, 2.6, 'open'), (12.6, 5.4, 1.0, 2.6, 'shut')], butts=((-9.2, 1.7, 9), (9.6, 1.7, 9))); gallery(K, -9.2, 8, 10.2, 'rose')
    with K.at(0, 0, -Z, yaw=180):
        curtain(K, 66, top, 3, wins=[(x, 5.2, 1.0, 2.7, k) for x, k in ((-28, 'shut'), (-15, 'open'), (-9.5, 'shut'), (3.2, 'board'), (9.2, 'shut'), (24.5, 'open'), (29, 'half'))], butts=tuple((x, 1.8, 9.4) for x in (-31, -25, -12.2, 6.2, 12, 21.6, 27)), gaps=((-9.6, -3.2),)); bay(K, -6.4, 8.6, 4.4, 5.6, 'teal', 'shut')
        archstones(K, 2.6, 4.0, .5, -.1, .55, ('stoneDim', 'stone', 'shade'), x=0, n=7, jamb=.8) if not FAR.on else None; K.plate(K.arch(2.6, 4.0, 0, 0), -.1, .22, 'wood', PLANKS)
        for i, yy in enumerate((.9, 1.9, 2.9) if not FAR.on else ()):
            with K.at(0, yy, .6, roll=(7, -9, 4)[i]): brick(K, 0, 0, 3.2, .12, -.17, .17, 'woodPale' if i % 2 else 'wood', PLAIN, bottom=True)          # the way out for the cook, nailed shut
    spin = lambda y0, y1, step, a0, turn, kinds, w=.85, h=2.3: [((a0 + i * turn), y0 + i * step, w, h, kinds[i % len(kinds)]) for i in range(max(0, int((y1 - y0) / step)))]
    a = T[0]; _, main = tower(K, *a, style='crown', head=10, lean=(.5, .2), bend=(1.7, .5), seed=1, rings=(17.5, 29.5), dorm=((11, 101, 191, 281), .22), dormroof='rose', wins=spin(14, 38, 5.2, -45, 45, ('open', 'shut', 'open', 'half', 'board'), 1.0, 2.6) + spin(16, 38, 6, 160, 50, ('shut', 'open')), fire=(0, 1, 7))
    a = T[1]; _, t1 = tower(K, *a, style='drum', head=6, lean=(-.6, .2), bend=(-1.2, .4), seed=2, rings=(16, 27.6), dorm=((26, 206), .20), dormroof='rose', wins=spin(13, 33, 4.6, -20, 51, ('shut', 'open', 'half')) + spin(14, 33, 5, 150, 51, ('open', 'shut')))
    a = T[2]; _, t2 = tower(K, *a, style='loggia', head=6.4, lean=(-.5, .3), bend=(-1.3, .3), seed=3, rings=(20, 33.0 - 1.2), wins=spin(15, 30, 4.3, 0, 51, ('open', 'shut')) + spin(16, 30, 4.6, 170, 51, ('shut', 'open')))
    a = T[3]; _, t3 = tower(K, *a, style='crown', head=7.2, lean=(.3, 0), bend=(.9, .3), seed=4, rings=(21.5,), wins=spin(14, 23, 4.2, 10, 60, ('shut', 'open')) + spin(14, 23, 4.2, 190, 60, ('open', 'shut')))
    a = T[4]; tower(K, *a, style='loggia', head=6, lean=(0, .4), bend=(.9, -.7), seed=5, rings=(18, 31), wins=spin(15, 40, 4.8, 140, 51, ('open', 'shut', 'open')) + spin(30, 41, 4.8, 0, 40, ('shut', 'open'), .7, 2))
    a = T[5]; tower(K, *a, style='drum', head=4.6, lean=(-.4, 0), bend=(-.8, .3), seed=6, rings=(17.5,), wins=spin(13, 23, 4.2, -30, 60, ('open', 'shut'), .75, 2))
    a = T[6]; tower(K, *a, style='crown', head=6, lean=(.3, .2), bend=(.9, .3), seed=7, wins=spin(10.4, 17, 4.2, 15, 45, ('shut', 'open'), .75, 2))
    # little ones that hang on the big towers
    tower(K, -4.0, -6.2, 1.7, 44.5, 55.5, 'sea', start=36.5, head=4.4, bend=(.8, .3), seed=2, n=10); tower(K, -14.0, -12.4, 1.5, 36, 45.5, 'rose', start=29, head=4, bend=(-.7, 0), seed=5, n=10); tower(K, 20.2, -8.4, 1.5, 34, 43, 'rose', start=27, head=4, bend=(.7, .2), seed=4, n=10)
    a = B[0]; _, c0 = tower(K, *a, style='crown', head=6.6, bend=(-1.0, .5), seed=8, rings=(8.6,), dorm=((56, 326), .2), dormroof='sea', wins=[(0, 5.0, .9, 2.4, 'open'), (-67, 5.6, .9, 2.4, 'shut'), (45, 6.6, .9, 2.0, 'shut')])
    a = B[1]; c1 = ruin(K, *a)
    a = B[2]; _, c2 = tower(K, *a, style='drum', head=5.4, bend=(-.8, -.8), seed=9, rings=(9,), dorm=((213, 303), .2), dormroof='rose', wins=[(180, 6, .9, 2.4, 'shut'), (270, 6, .9, 2.4, 'open'), (225, 10.4, .9, 2.4, 'open')])
    a = B[3]; _, c3 = tower(K, *a, style='crown', head=6.4, lean=(.5, -.3), bend=(1.3, -.6), seed=10, rings=(8.4,), band=(5.2, 7.4, 10.6), wins=[(90, 5.6, .9, 2.4, 'board'), (190, 5.6, .9, 2.4, 'shut')])
    crack(K, c3, [(118, 3.4), (123, 4.6), (116, 5.6), (124, 7.2), (119, 8.2), (127, 9.8), (121, 11), (128, 12.2)], .20); crack(K, c3, [(124, 7.2), (131, 8.4), (129, 9.4), (137, 10.4)], .10)
    crack(K, c1, [(8, 11.2), (3, 9.8), (10, 8.7), (5, 7.2), (12, 5.8), (9, 4.6)][::-1], .22); crack(K, c1, [(10, 8.7), (18, 7.8), (21, 6.6)], .10); K.moss = 0
    g = C['gate']['towers']; _, g0 = tower(K, *g[0], style='drum', head=5.4, bend=(-1.0, .5), seed=1, rings=(9.6,), dorm=((11,), .2), dormroof='rose', wins=[(12, 4.8, .8, 2.4, 'shut'), (-30, 11.0, .9, 2.4, 'open'), (12, 11.6, .9, 2.4, 'shut')]); _, g1 = tower(K, *g[1], style='crown', head=7, bend=(.9, .5), seed=2, rings=(9.6,), dorm=((-11,), .2), dormroof='rose', wins=[(-12, 4.8, .8, 2.4, 'open'), (30, 5.6, .9, 2.4, 'board'), (30, 10.4, .8, 2.2, 'shut')])
    for i, a in enumerate(C['turrets']): tower(K, *a, style=('drum', 'crown', 'loggia', 'drum')[i], head=(4.4, 5.4, 5, 4.2)[i], bend=((-.9, 0), (.8, 0), (-.3, -1), (.4, -.8))[i], seed=11 + i, rings=(12.4,), wins=[((-90, 90, 180, 180)[i] + k * 45, 5 + 3.0 * k, .75, 2, ('shut', 'open', 'half')[(k + i) % 3]) for k in ((0, 1, 2, 3) if i in (0, 2) else (0, 1, 2))])
    for i, (p, q, y) in enumerate(C['bridges']): walk(K, T[p], T[q], y, broken=i == 1)
    walk(K, T[0], T[4], 41, w=2.0, rise=3.4, roof='rose'); walk(K, T[2], C['turrets'][0], 19.6, w=1.8, rise=3.0)
    # torn cloth on both gate towers and one on the wall: faded, no sign on it
    for (x, z, r, *_), s, slot in ((g[0], -1, 'coral'), (g[1], 1, 'coral')):
        with K.at(x + s * .2, 0, z, yaw=s * 11): cloth(K, 0, 15.2, 2.5, 7.4, slot, z=r * 1.0 + .25, stripe='saffron', torn=.34)
    if not FAR.on: rest(K, T, B, C['gate']['z'], X, Z, c0, c2, g0, g1)
    else: greens(K, c0, c2, X, Z)
def rest(K, T, B, gz, X, Z, c0, c2, g0, g1):
    with K.at(29.0, 0, Z): cloth(K, 0, 9.6, 1.9, 4.6, 'saffron', z=.35, torn=.5)
    for (x, z, r, tp, tip, *_), b, s in ((T[1], (-1.2, .4), 'coral'), (T[3], (.9, .3), 'saffron'), (B[0], (-1, .5), 'coral')):          # rags of flags in the wind
        with K.at(x + b[0], tip + 2.4, z + b[1], yaw=-28): K.rod((0, -2.4, 0), (0, 1.6, 0), .06, 'woodDark', PLAIN, 4); flag(K, 3.0, 1.3, s)
    greens(K, c0, c2, X, Z, g0, g1, gz)
def greens(K, c0, c2, X, Z, g0=None, g1=None, gz=0):
    # ivy: the front left corner and its wall, a little at the gate, the back right corner
    n2 = lambda a, b, k: noise.noise(Vector((a * k, b * k, 3.7))) * .5 + .5
    left = lambda u, v: (Vector((-22.2 + u, v, Z + (.5 - .16 * max(0, v - .5) if v < 3.1 else .05))), Vector((0, .15 if v < 3.1 else 0, 1)))
    ivy(K, c0, (-70, 95), (.2, 14), 520, lambda a, y: max(0, 1.15 - y / (5.5 + 12 * max(0, cos(math.radians(a - 25))) * n2(a, 0, .06)) * 1.0) * (.35 + n2(a * .15, y, .5)) if y > 0 else 0, size=(.36, .62))
    ivy(K, left, (-10.4, 3), (.1, 10.6), 430, lambda u, y: max(0, 1.1 - y / (1.8 + 9 * max(0, -.15 - u / 10.4) + 2.2 * n2(u, 0, .7))), size=(.36, .60))
    stems(K, c0, [[(20, 0), (26, 2.6), (18, 5), (28, 7.6), (22, 10)], [(48, 0), (42, 2.4), (52, 4.6), (47, 7)], [(-20, 0), (-14, 2), (-24, 4.4), (-18, 6.4)]])
    if g0: ivy(K, g1, (-40, 60), (.2, 8), 200, lambda a, y: max(0, 1.1 - y / (1.5 + 6 * n2(a, 0, .05))), size=(.36, .64)); ivy(K, g0, (-70, 30), (.2, 4), 110, lambda a, y: max(0, 1.1 - y / (1.2 + 3 * n2(a, 0, .05))), size=(.36, .6))
    door = lambda u, v: (Vector((u, v, gz - 1.4)), Vector((0, 0, 1))); gz and ivy(K, door, (1.2, 3.6), (0, 4), 90, lambda u, y: max(0, 1 - y / (.4 + 1.5 * (u - 1.2))), size=(.32, .55))
    right = lambda u, v: (Vector((22.2 + u, v, Z + (.5 - .16 * max(0, v - .5) if v < 3.1 else .05))), Vector((0, .15 if v < 3.1 else 0, 1))); ivy(K, right, (-10, 10), (.1, 4), 170, lambda u, y: max(0, 1 - y / (.5 + 3.4 * n2(u, 0, .45) ** 2)), size=(.36, .62))
    back = lambda u, v: (Vector((-u, v, -Z - (.5 - .16 * max(0, v - .5) if v < 3.1 else .05))), Vector((0, .1 if v < 3.1 else 0, -1))); ivy(K, back, (-32, 32), (.1, 11), 290, lambda u, y: 0 if abs(u) < 2.6 else max(0, 1.1 - y / (.6 + 14 * max(0, n2(u, 2, .16) - .42) * 1.7)), size=(.42, .78)); ivy(K, c2, (120, 330), (.2, 11), 170, lambda a, y: max(0, 1.1 - y / (1 + 9 * n2(a, 4, .02))), size=(.42, .78))
    west = lambda u, v: (Vector((-X - (.5 - .16 * max(0, v - .5) if v < 3.1 else .05), v, u)), Vector((-1, .1 if v < 3.1 else 0, 0))); ivy(K, west, (-14, 14), (.1, 9), 190, lambda u, y: max(0, 1.1 - y / (.6 + 8 * max(0, n2(u, 6, .2) - .4) * 1.7)), size=(.42, .74))
def flag(K, l, h, slot):
    f = lambda i, s: (.05 + l * i / 5, 1.2 + s * h / 2 * (1 - .16 * i) - .12 * i, sin(i * 1.3) * .28)
    for i in range(5):
        if i == 4: q = [[f(4, 1), f(4, .1), f(5, .9)], [f(4, -.2), f(4, -1), f(5, -.7)]]
        else: q = [[f(i, 1), f(i, -1), f(i + 1, -1)], [f(i, 1), f(i + 1, -1), f(i + 1, 1)]]
        for t in q: K.face(t, slot, PLAIN, moss=0); K.face(t[::-1], slot, PLAIN, moss=0)
def age(p, n):          # moss creeps up from the ground, most in the back and on the left corner, and sits on ledges
    k = noise.noise(Vector((p.x * .13, p.y * .2, p.z * .13))) * .5 + .5; side = .35 * (p.z < -15) + .3 * max(0, 1 - math.hypot(p.x + 37, p.z - 19) / 16); high = 2.2 + 3.5 * k + 4 * side; low = max(0, 1 - max(0, p.y) / high) * (.55 + .5 * k); ledge = .5 * max(0, n.y - .75) * 4 * max(0, k - .42) * 2; return max(low, min(.6, ledge + side * .5 * k * (p.y < 22)))

EYES = ring(50, 3, 40) + ring(75, 3, 24) + ring(150, 3, 20) + ring(150, 45, 16) + ring(260, -20, 10) + ring(48, 9, 14) + [(x, 1.8, z) for x in (-9, -4, 0, 4, 9) for z in (27, 33)] + [(x, 2.5, z) for x in (-45, 45) for z in (-20, 0, 20)] + [(x, 2.5, z) for z in (-28, 30) for x in (-30, -15, -5, 5, 15, 30)]
if __name__ == '__main__':
    fresh(); what = sys.argv[1:] or ['near', 'far']
    for far_ in (False, True):
        if ('far' if far_ else 'near') not in what: continue
        FAR.on = far_; K = Kit(grid=15 if far_ else 4.2, seed=11); build(K); overgrow(K, age)
        if far_: shrink(K, .13)
        if '-n' in what: print(sum(len(f) - 2 for f in K.F))
        cull(K, EYES + (ring(150, 130, 16) + ring(80, 170, 8) if far_ else []))          # the far one throws the shadow, so the sun counts as an eye too
        K.save('castleFar' if far_ else 'castle', reach=6, floor=0)
    write('castle')
