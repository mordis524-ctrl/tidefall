# Saffron Mill of the new Bellwake Vale: a crooked old windmill with its storehouse. Local meters: y = 0 the ground, the front looks along +z.
#   python3 tools/atelier/newvale/mill.py          -> assets/models/blender/newvale/mill.glb: `mill`, `millFar`, and `sails` (turning round its own middle, hung at MILL.hub)
# Numbers that somebody can bump into: MILL in js/data/land/newvale/buildings.js.
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from ruin import *
R0 = lambda y: 5.0 - 1.62 * (max(0, min(1, y / 15)) ** .8) + .16 * max(0, 1 - y / 1.4)          # a waist, not a straight cone
bow = lambda y: .34 * math.sin(max(0, min(1, y / 15.6)) * math.pi)          # the whole tower leans out and comes back

def tower(k):
    n = 16; k.arc = 5; w = math.tau * 5 / n; m = k.mark(); FRONT = 0
    def cell(i, y0, y1, hole=None, **o): x = i * w; k.bay(x - w / 2, x + w / 2, y0, y1, 0, hole and (x, *hole), **o)
    wins = {(2, 1): (5.0, 1.0, 2.0), (0, 2): (10.2, 1.0, 1.9), (13, 2): (9.8, .9, 1.7), (5, 2): (10.6, .9, 1.7), (8, 1): (6, 1, 2.0), (11, 1): (5.4, .9, 1.8), (14, 1): (6.3, .8, 1.5)}
    for i in range(n):
        cell(i, -.8, .7, None, slot='shade', skin=RUBBLE); cell(i, .7, 3.0, None, slot='stoneDim', skin=RUBBLE); k.box(i * w, 0, w + .02, .3, .55, .78, 'stoneDim', RUBBLE, cut=.1)
        for j, (y0, y1) in enumerate(((3.0, 9.0), (9.0, 14.6))):
            q = wins.get((i, j + 1)); cell(i, y0, y1, q, slot='plaster', skin=PLAIN, reveal='woodDark', depth=.42, frame='wood', fw=.2, fd=.16, sharp=.62, n=6)
            if q and not k.far:
                x = i * w; s, ww, h = q; k.box(x, -.28, .07, .07, s, s + h, 'woodPale', PLANKS, cut=.01); k.box(x, -.28, ww, .07, s + h * .5, s + h * .5 + .07, 'woodPale', PLANKS, cut=.01)
                for g in (-1, 1):          # shutters, one hangs crooked
                    if (i, g) == (11, 1): continue
                    with k.at(x + g * (ww / 2 + .24), s - .05, .1, g * 14, 0, -13 * g if (i, g) in ((2, 1), (13, -1)) else 0): k.box(g * .24, 0, .54, .07, 0, h * .86, 'sea', PLANKS, cut=.03); [k.box(g * .24, .05, .5, .05, yy, yy + .12, 'teal', PLANKS, cut=.02) for yy in (.18, h * .62)]
                k.box(x, .16, ww + .55, .34, s - .2, s - .02, 'woodPale', PLANKS, cut=.04)
    # plaster that fell off: old rubble shows
    for c, y, a, b in ((1.1, 4.1, 1.3, .9), (3.2, 8.1, .9, 1.2), (14.2, 3.9, 1.4, .8), (15, 12.6, .8, .9), (4.2, 3.8, 1.2, .7), (6.6, 6.5, 1.2, 1.5), (9.6, 4.4, 1.5, 1.2), (12.2, 11.6, .9, 1.1), (10.2, 11, 1.1, .8), (1.5, 13.4, .8, .6)):
        x = c * w; N = 11; line = [(math.cos(i / N * math.tau) * a * k.rnd(.72, 1.15), math.sin(i / N * math.tau) * b * k.rnd(.72, 1.15)) for i in range(N)]
        for i in range(N): p, q = line[i], line[(i + 1) % N]; k.face([(x, y, .03), (x + p[0], y + p[1], .03), (x + q[0], y + q[1], .03)], 'shade', RUBBLE)
        if not k.far:
            for _ in range(int(9 * a * b) + 3): u, r = k.rnd(0, math.tau), k.rnd(0, .85); k.boss(x + math.cos(u) * r * a, y + math.sin(u) * r * b, .03, k.rnd(.26, .5), k.rnd(.18, .3), k.rnd(.04, .10), ('stoneDim', 'shade', 'stoneDim')[_ % 3], PLAIN, .07)
    # timber: a ring, posts, braces
    for i in range(n):
        x = i * w; k.box(x, .06, w + .02, .32, 8.8, 9.2, 'woodDark', PLANKS, cut=.05); k.box(x, .06, w + .02, .3, 2.86, 3.2, 'wood', PLANKS, cut=.05)
        if i % 2: k.box(x + w / 2, .02, .3, .28, 3.2, 8.8, 'wood', PLANKS, cut=.04); k.box(x + w / 2, .02, .3, .28, 9.2, 14.5, 'wood', PLANKS, cut=.04)
    if not k.far:
        for i, g in ((3, 1), (7, -1), (9, 1), (12, -1), (15, 1)): x = i * w + w / 2 * (1 if i % 2 else -1); k.rod((x + (0 if i % 2 else 0), 3.3, .06), (x + g * w * .92, 7.2, .06), .13, 'woodDark', PLANKS, 4)
        for i in range(26): x = i * .77; k.boss(x * 1.55, k.rnd(.2, 2.6), 0, k.rnd(.5, .9), k.rnd(.35, .5), k.rnd(.06, .2), ('stoneDim', 'shade', 'stoneDim', 'stoneDim')[i % 4], PLAIN, .11)
        for i, y, l, ww in ((2, 4.8, 1.7, .5), (0, 10, 1.1, .5), (13, 9.6, 2, .4), (14, 6.1, 2.4, .4), (5, 10.4, 2.2, .4), (8, 5.8, 2.2, .5), (11, 5.2, 2, .5), (1, 14.4, 3.4, .5), (6, 14.4, 2.6, .6), (10, 8.8, 2.4, .6), (15, 14.4, 4, .5), (4, 8.8, 3, .5), (12, 14.4, 2.2, .7)): k.stain(flat(.02), i * w + k.rnd(-.2, .2), y, l, ww, 'plaster', k=.9, skin=PLAIN)
        for x0, y, g in ((.7, 7.9, 1), (2.6, 12.9, -1), (14.6, 11.2, 1), (15.4, 8.6, -1), (9.3, 7.2, 1), (6.2, 12.6, 1)):          # cracks in the plaster
            x = x0 * w; q = (x, y)
            for t in range(5): p = (q[0] + g * k.rnd(-.12, .34), q[1] - k.rnd(.25, .5)); a = .035 * (1 - t / 6); k.face([(q[0] - a, q[1], .012), (p[0] - a * .7, p[1], .012), (p[0] + a * .7, p[1], .012), (q[0] + a, q[1], .012)], 'stoneDim', PLAIN); q = p
    k.bend(m, R0, 0, 0)
    # the door, its little roof, the steps
    with k.at(0, 0, 5.12):
        k.bay(-1.5, 1.5, -.5, 3.6, .42, (0, 0, 1.9, 2.9), .5, 'stoneDim', RUBBLE, back=None, reveal='stoneDim', frame='stone', fw=.3, fd=.12, sharp=.55, sill=False, n=8); A, t = k.head(0, 0, 1.9, .55, 8); k.fill([(.95, 0)] + [(x, y + 2.9 - t) for x, y in A] + [(-.95, 0)], .1, 'wood', PLANKS)
        for g in (-1, 1): k.quad(*[(g * 1.5, y, z) for y, z in ((-.5, .42), (-.5, -.8), (3.6, -1.2), (3.6, .42))][::g], 'stoneDim', RUBBLE)
        if not k.far:
            for i in range(5): k.boss(-.76 + i * .38, 1.25, .1, .34, 2.4, .05, ('wood', 'woodDark')[i % 2], PLANKS, .03)
            for y in (.35, 1.3, 1.75): k.boss(0, y, .14, 1.8, .16, .07, 'woodDark', PLANKS, .03)
            k.boss(.62, 1.05, .16, .12, .3, .07, 'iron', PLAIN, .03)
        with k.at(0, 3.55, .1, 0, 24): k.box(0, .62, 3.9, 2.2, 0, .16, 'rose', TILES, cut=.05, bottom=True, moss=.3)
        for g in (-1, 1): k.rod((g * 1.55, 2.3, .4), (g * 1.55, 3.4, 1.55), .09, 'woodDark', PLANKS, 4)
        k.box(0, .95, 2.6, 1.1, -.4, .12, 'stoneDim', STONE, cut=.09); k.box(.1, 1.7, 3.2, .8, -.4, .03, 'shade', STONE, cut=.05)
    # lean everything so far
    for i in range(len(k.P)): k.P[i].x += bow(k.P[i].y)
    # the cap: a rose roof with a soft skirt, a crooked tip, the hood over the axle
    m = k.mark(); k.turn(0, 0, [(3.3, 14.0), (4.15, 14.45), (4.3, 14.62)], 16, 'woodDark', PLANKS); k.turn(0, 0, [(4.62, 14.5), (4.3, 14.75), (3.5, 15.7), (2.35, 17.6), (1.15, 19.2), (.42, 20.0), (0, 20.35)], 16, 'rose', TILES, sharp=60, moss=.2)
    if not k.far:
        for i in range(16): a = (i + .5) / 16 * 360; k.at(0, 0, 0, a).__enter__(); k.rod((0, 13.3, 3.45), (0, 14.4, 4.25), .1, 'wood', PLANKS, 4); k.M = Matrix()
        for a, r, y in ((40, 3.62, 15.62), (52, 3.0, 16.6), (200, 3.3, 16.1), (300, 3.7, 15.4), (150, 2.2, 17.9)):          # tiles that slipped, a mended spot
            with k.at(math.sin(math.radians(a)) * r, y, math.cos(math.radians(a)) * r, a, -52, 8): k.box(0, 0, .7, .9, .0, .1, ('coral', 'woodPale')[a == 40], TILES if a != 40 else PLANKS, cut=.03)
    for i in range(m, len(k.P)): y = k.P[i].y; q = max(0, y - 16) / 4.4; k.P[i].x += .75 * q * q; k.P[i].z -= .3 * q * q
    k.plate([(-1.35, 14.5), (1.35, 14.5), (1.35, 16.1), (0, 17.45), (-1.35, 16.1)], 1.5, 4.35, 'wood', PLANKS)
    for g in (-1, 1): p = [(0, 17.6), (g * 1.75, 15.85)]; a = [(p[0][0], p[0][1], 4.75), (p[1][0], p[1][1], 4.75), (p[1][0], p[1][1], 1.6), (p[0][0], p[0][1], 1.6)]; k.quad(*a[::-g], 'rose', TILES, moss=.25); k.quad(*[(x, y - .16, z) for x, y, z in a][::g], 'woodDark', PLANKS); k.rod((0, 17.5, 4.7), (g * 1.78, 15.72, 4.7), .13, 'woodPale', PLANKS, 4)
    k.box(0, 4.5, 1.0, .5, 15.1, 16.1, 'woodDark', PLANKS, cut=.08); k.rod((0, 15.6, 2), (0, 15.6, 5.0), .32, 'woodDark', PLANKS, 8)
    # the mended beam: a new pale strut with ropes, and an old millstone against the wall
    k.rod((-5.6, 0, 2.9), (-3.15, 9.4, 2.5), .2, 'woodPale', PLANKS, 4)
    if not k.far:
        for t in (.42, .47, .52): p = V(-5.6, 0, 2.9).lerp(V(-3.15, 9.4, 2.5), t); d = (V(-3.15, 9.4, 2.5) - V(-5.6, 0, 2.9)).normalized() * .14; k.rod(p - d, p + d, .3, 'rope', PLAIN, 7)
    with k.at(4.15, .86, 3.72, 48, 72, 0): k.turn(0, 0, [(.28, -.14), (.86, -.14), (.92, -.08), (.92, .1), (.86, .16), (.28, .16), (.26, .02)], 14, 'stoneDim', PLAIN, moss=.25)

def store(k):
    X, Z, W, D, T, G = -8.6, -.6, 9, 7, 3.4, 6.6; x0, x1, zf, zb = X - W / 2, X + W / 2, Z + D / 2, Z - D / 2; s = (G - T) / (D / 2)
    k.box(X, Z, W + .1, D + .1, -.8, .95, 'stoneDim', RUBBLE, cut=.1)
    # front with a wide door, back, two gables
    dx = -9.9; f = zf - .12; k.bay(x0 + .1, x1 - .1, .95, T + .1, f, None, slot='plaster', skin=PLAIN); k.quad((x1, .95, zb + .12), (x0, .95, zb + .12), (x0, T, zb + .12), (x1, T, zb + .12), 'plaster', PLAIN)
    k.box(dx, zf + .02, 3.5, .3, -.5, 3.15, 'woodDark', PLANKS, cut=.05)
    for g in (-1, 1): k.box(dx + g * .78, zf + .16, 1.5, .16, .05, 2.95, 'wood', PLANKS, cut=.04); [k.box(dx + g * .78, zf + .26, 1.44, .08, y, y + .2, 'woodPale' if (g, y) == (1, 2.2) else 'woodDark', PLANKS, cut=.03) for y in (.4, 2.2)]; k.far or k.rod((dx + g * .2, .62, zf + .26), (dx + g * 1.38, 2.2, zf + .26), .08, 'woodDark', PLANKS, 4)
    for x, g in ((x0 + .1, -1), (x1 - .1, 1)):
        if g > 0: continue          # that one stands inside the tower's wall
        p = [(x, .95, zb + .12), (x, .95, f), (x, T, f), (x, G - .1, Z), (x, T, zb + .12)]; k.face([p[0], p[1], p[2], p[4]], 'plaster', PLAIN); k.face([p[4], p[2], p[3]], 'plaster', PLAIN)
        with k.at(x, 0, Z, -90):
            k.box(0, .06, 1.7, .2, 3.3, 5.1, 'woodDark', PLANKS, cut=.04); k.box(0, .16, 1.4, .12, 3.42, 4.95, 'sea', PLANKS, cut=.03); k.rod((0, 5.75, -.2), (0, 5.75, 1.0), .13, 'woodDark', PLANKS, 4)
            if not k.far: k.rod((0, 5.7, .85), (0, 4.3, .85), .035, 'rope', PLAIN, 4); k.turn(0, .85, [(.0, 4.0), (.14, 4.1), (.14, 4.26), (0, 4.34)], 6, 'iron', PLAIN); k.bay(1.6, 2.6, 1.3, 2.7, .06, (2.1, 1.5, .7, 1.0), .3, 'plaster', PLAIN, frame='wood', fw=.14, fd=.1, sharp=.55)
            for q in (-3.3, 0, 3.3): k.box(q, .03, .28, .22, .95, T if q else 3.3, 'wood', PLANKS, cut=.04)
            k.box(0, .04, 7, .24, 3.12, 3.4, 'wood', PLANKS, cut=.04)
    for x in (x0 + .2, -7.4, -4.6): k.box(x, zf - .04, .3, .26, .95, T, 'wood', PLANKS, cut=.04)
    k.box(X, zf - .02, W, .3, T - .28, T, 'wood', PLANKS, cut=.05); k.far or k.rod((-7.2, 1.05, zf - .02), (-4.9, 3.1, zf - .02), .12, 'woodDark', PLANKS, 4)
    # the roof sags in the middle; one spot is mended with boards
    n, mm = (4, 2) if k.far else (12, 4); e = .75; sag = lambda x, t: -.42 * math.sin((x - x0) / W * math.pi) * (1 - t * .55) + (0 if k.far else .05 * math.sin(x * 3.1 + t * 5))
    for g in (1, -1):
        P = lambda i, j, dy=0: (lambda x, t: V(x, G + .25 - t * (D / 2 + e) * s + sag(x, t) + .16 * (t > .8) * (t - .8) * 5 + dy, Z + g * t * (D / 2 + e)))(x0 - .55 + (W + .7) * i / n, j / mm); L = math.hypot(D / 2 + e, (D / 2 + e) * s)
        for i in range(n):
            for j in range(mm):
                q = [P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)]; uv = [(q[0].x, L * (1 - (j + 1) / mm)), (q[1].x, L * (1 - (j + 1) / mm)), (q[2].x, L * (1 - j / mm)), (q[3].x, L * (1 - j / mm))]; nn = [V(0, 1, g * s).normalized()] * 4; o = 1 if g > 0 else -1; hole = g > 0 and i in (7, 8) and j == 1
                k.quad(*q[::o], 'teal', TILES, nn, uv[::o], .35 if j == mm - 1 else .15, 9)
                if j == mm - 1: a, b = P(i, mm), P(i + 1, mm); d = V(0, .2, 0); k.quad(*[a - d, b - d, b, a][::o], 'woodDark', PLANKS, grid=9)
            if i % 2 == 0 and not k.far: x = P(i, 0).x + .3; k.rod((x, T - .02, Z + g * (D / 2 - .3)), (x, T - .72, Z + g * (D / 2 + .5)), .08, 'wood', PLANKS, 4)
        for x in (x0 - .5, ):          # the edge board of the roof at the open gable
            k.rod((x, G + .16, Z), (x, T - .46, Z + g * (D / 2 + e)), .13, 'woodPale', PLANKS, 4)
    if not k.far:
        for i in range(4): a = -8.2 + i * .30; k.rod((a, 5.62 - .12 * (i % 2), .72 + .13 * (i % 2)), (a + .04 * (i - 1), 4.0 + .1 * (i % 3), 2.5 - .1 * (i % 3)), .15, ('woodPale', 'wood')[i % 2], PLANKS, 4)
        for i in range(11): x = x0 - .3 + i * .86; k.turn_x(x, x + .92, G + .24 + sag(x, 0), G + .24 + sag(x + .92, 0), Z, .24, 'coral' if i % 4 == 2 else 'teal')
    k.box(-6.0, -2.4, .8, .8, 3.8, 7.3, 'stoneDim', RUBBLE, cut=.08); k.box(-6.0, -2.4, 1.0, 1.0, 7.1, 7.35, 'shade', STONE, cut=.05)

def things(k):          # what leans on the walls: MILL.things in the data shuts these places
    for x, z, r, h, s in ((4.9, 3.0, .45, 1.2, 'wood'), (5.55, 2.2, .42, 1.1, 'woodPale')): k.at(x, 0, z, 30 * x).__enter__(); barrel(k, r, h, s); k.M = Matrix()
    for i, (x, z, y, a, l) in enumerate(((-5.2, 3.75, 0, 0, 5), (-6.0, 3.6, 0, 60, -6), (-5.65, 4.35, 0, 130, 4), (-5.62, 3.8, .62, 200, 14), (-7.0, 3.55, 0, 20, -12))): k.at(x, y, z, a).__enter__(); sack(k, .38, .88, 'cream' if i % 3 else 'sand', 8 if not k.far else 6, l); k.M = Matrix()
    with k.at(-13.55, 0, -1.4, -90): logs(k, 3.4, 5, .8, .15 if not k.far else .3); [k.box(q, 0, .12, .6, 0, 1.6, 'woodDark', PLANKS, cut=.02) for q in (-1.78, 1.78)]
    # flour, spilled at the doors
    if not k.far:
        for x, z, r in ((-9.4, 3.9, .8), (-8.4, 4.3, .4), (.4, 7.0, .55), (-6.2, 4.7, .5)): N = 9; q = [(x + math.cos(i / N * math.tau) * r * k.rnd(.6, 1.2), .05, z - math.sin(i / N * math.tau) * r * k.rnd(.5, 1.0)) for i in range(N)]; [k.face([(x, .07, z), q[i], q[(i + 1) % N]], 'cream', PLAIN) for i in range(N)]
    x, z, w = 9.6, -1, 8          # the fence beside the mill
    for i in range(5): u = x - w / 2 + w * i / 4; k.at(u, 0, z, 0, 0, (4, -5, 2, 7, -3)[i]).__enter__(); k.box(0, 0, .26, .26, -.5, 1.32 - .1 * (i % 2), 'woodDark' if i != 3 else 'woodPale', PLANKS, cut=.05); k.M = Matrix()
    for i in range(4):
        a = x - w / 2 + w * i / 4
        for y in (.48, .98): (i, y) == (1, .98) or k.rod((a - .15, y + k.rnd(-.07, .07), z + .14), (a + w / 4 + .15, y + k.rnd(-.07, .07), z + .14), .085, ('wood', 'woodPale', 'wood')[i % 3], PLANKS, 4)
    with k.at(6.95, 0, -.78, 0, 0, -38): k.box(0, 0, .15, .1, 0, 1.6, 'wood', PLANKS, cut=.02)

def turn_x(self, a, b, ya, yb, z, r, slot):          # a round ridge tile along x
    n = 4
    for i in range(n): u, v = math.pi * i / n, math.pi * (i + 1) / n; P = lambda t, x, q: (x, (ya if x == a else yb) - .08 + math.sin(t) * q, z + math.cos(t) * q * 1.3); self.face([P(u, a, r), P(u, b, r * .86), P(v, b, r * .86), P(v, a, r)], slot, PLAIN, [(0, math.sin(t), math.cos(t)) for t in (u, u, v, v)], moss=.2)
Ruin.turn_x = turn_x

def sails(k):          # round the hub, looking along +z
    L = 10; k.at(0, 0, 0, 0, 90).__enter__(); k.turn(0, 0, [(0, -1.0), (.5, -1.0), (.62, -.5), (.62, .32), (.34, .62), (0, .72)], 9, 'woodDark', PLANKS); k.turn(0, 0, [(.63, -.02), (.68, .0), (.68, .22), (.63, .24)], 9, 'iron', PLAIN); k.M = Matrix()
    for i in range(4):
        with k.at(0, 0, 0, 0, 0, i * 90 + (0, 1.5, -1, .8)[i]):
            k.box(0, .02, .34, .3, .3, L * .62, 'woodDark', PLANKS, cut=.05, bottom=True); k.box(0, 0, .24, .22, L * .6, L, 'wood', PLANKS, cut=.04, bottom=True); k.box(0, .02, .42, .4, L * .56, L * .6, 'rope', PLAIN, cut=.04, bottom=True)
            for j in range(8): y = 2.2 + j * 1.03; w = 1.95 + .06 * j; j == 5 and i == 2 or k.rod((-.62, y, -.1), (w + .12, y + k.rnd(-.05, .05), -.1), .055, 'wood' if (i + j) % 4 else 'woodPale', PLANKS, 4)
            for x, y0, y1 in ((-.5, 2.1, 9.5), (1.0, 2.1, 9.6), (2.05, 2.1, 9.6)): k.rod((x, y0, -.13), (x + (.33 if x > 2 else .1 if x > 0 else -.05), y1, -.13), .06, 'wood', PLANKS, 4)
            # cloth, blown full, torn at one arm
            nu, nv = 4, 8; end = (8, 8, 5, 8)[i]; P = lambda u, v: V(.12 + (1.95 + .42 * v / nv) * u / nu, 2.05 + 7.6 * v / nv - (.35 * (u % 2) + .2 * u if v == end and end < 8 else 0), .06 + .34 * math.sin(math.pi * u / nu) * math.sin(math.pi * min(1, v / end) * .92 + .1) + .04 * math.sin(v * 2.2 + u))
            def N(u, v): a = P(u + .2, v) - P(u - .2, v); b = P(u, v + .2) - P(u, v - .2); n = a.cross(b); return n.normalized() if n.z > 0 else -n.normalized()
            def cloth(pts, s, lift=0): p = [P(*t) + N(*t) * lift for t in pts]; n = [N(*t) for t in pts]; k.quad(*p, s, PLAIN, n, [(a.x, a.y) for a in p], grid=9); lift or k.quad(*[a - V(0, 0, .03) for a in p[::-1]], s, PLAIN, [-a for a in n[::-1]], [(a.x, a.y) for a in p[::-1]], grid=9)
            for u in range(nu):
                for v in range(end):
                    if (i, u, v) not in ((1, 3, 6), (3, 3, 1)): cloth([(u, v), (u + 1, v), (u + 1, v + 1), (u, v + 1)], 'saffron')
            for u in (1.3, 2.7): [cloth([(u - .05, v), (u + .05, v), (u + .05, v + 1), (u - .05, v + 1)], 'gold', .012) for v in range(end - (end < 8)) if (i, int(u), v) != (3, 3, 1)]          # seams
            for q, u, v, a, h, w in ((0, 1.9, 2.6, .3, .62, .8), (1, 1.2, 5.6, -.2, .7, .62), (3, .9, 4.6, .15, .8, .9), (2, 2.4, 1.8, -.4, .5, .75), (3, 2.7, 6.4, .5, .4, .5)):          # patches, sewn on by hand
                if q != i: continue
                c = [(-w, -h), (w, -h), (w * .9, h), (-w * .95, h * .9)]; pts = [(u + x * math.cos(a) - y * math.sin(a), v + x * math.sin(a) + y * math.cos(a)) for x, y in c]; B = lambda s, t: tuple((pts[0][j] * (1 - s) + pts[1][j] * s) * (1 - t) + (pts[3][j] * (1 - s) + pts[2][j] * s) * t for j in (0, 1)); [cloth([B(x / 3, y / 3), B((x + 1) / 3, y / 3), B((x + 1) / 3, (y + 1) / 3), B(x / 3, (y + 1) / 3)], 'coral' if i == 1 else 'sand', .045) for x in range(3) for y in range(3)]; [cloth([(g[0] - .09, g[1] - .03), (g[0] + .09, g[1] - .03), (g[0] + .09, g[1] + .03), (g[0] - .09, g[1] + .03)], 'rope', .07) for e, d in zip(pts, pts[1:] + pts[:1]) for g in [(e[0] + (d[0] - e[0]) * t, e[1] + (d[1] - e[1]) * t) for t in (.2, .5, .8)]]
            for x, y in ((-.05, 2.3), (-.05, 4.6), (-.05, 6.9), (-.05, 9.2)): k.rod((x - .12, y, .2), (x + .3, y + .05, .2), .045, 'rope', PLAIN, 4)
            Q = [(-.12, 2.3), (-.12, 9.3), (-.62, 8.9), (-.6, 2.6)]; k.quad(*[(x, y, .0) for x, y in Q], 'cream' if i % 2 else 'saffron', PLAIN) if i != 2 else None; k.quad(*[(x, y, -.03) for x, y in Q[::-1]], 'cream' if i % 2 else 'saffron', PLAIN) if i != 2 else None

def green(k):
    on = lambda u, y: (lambda p: (p[0] + V(bow(y), 0, 0) + p[1] * .06, p[1]))(curved(R0, 0, 0, 5.0)(u, y))
    for u, y, l, w in ((19.5, 9.4, 8.6, 2.2), (17.4, 5.4, 5, 1.6), (22.2, 5.8, 5.4, 1.4), (7.4, 3.6, 3.4, 1.0), (24.8, 3.2, 3, 1.6), (-3.1, 3.2, 3.2, .9)): k.ivy(on, u, y, l, w, 1.5, size=.32)
    box = lambda u, y: (V(u, y, 0), V(0, 0, 1))
    for a, y in ((22.5 * 2, 4.86), (0, 10.0)):          # flowers in two window boxes
        with k.at(bow(y) + math.sin(math.radians(a)) * (R0(y) + .3), y - .32, math.cos(math.radians(a)) * (R0(y) + .3), a):
            k.box(0, 0, 1.3, .36, 0, .3, 'woodPale', PLANKS, cut=.04, bottom=True)
            if not k.far:
                for i in range(46): p = V(k.rnd(-.62, .62), k.rnd(.28, .62), k.rnd(-.16, .24)); c = ('ivy', 'leaf', 'rose', 'coral', 'cream')[i % 5]; t = k.rnd(0, 6.28); d = V(math.cos(t), .4, math.sin(t)) * .17; e = V(-math.sin(t), .3, math.cos(t)) * .13; q = [p - d, p - e, p + d, p + e]; nn = V(0, .7, .7); k.face(q, c, PLAIN, [nn] * 4, moss=0); k.face(q[::-1], c, PLAIN, [nn] * 4, moss=0)
    f = lambda u, y: (V(u, y, 2.95), V(0, 0, 1)); k.ivy(f, -12.6, 3.3, 3.1, 1.0, 1.1, size=.32); b = lambda u, y: (V(u, y, -4.05), V(0, 0, -1)); k.ivy(b, -9, 3.3, 3.2, 2.4, .8, size=.34)

def build(far):
    k = Ruin(grid=2.6, seed=5, far=far); last = 0
    for p in (tower, store, things, green): p(k); k.M = Matrix(); t = sum(len(f) - 2 for f in k.F); print('  ', p.__name__, t - last); last = t
    k.cull([[(-13, .0, 2.8), (3.5, 0, 2.8), (3.5, 0, -3.4), (-13, 0, -3.4)]]); k.age(lambda p, n: .10 + .45 * noise.noise(p * .35) + .40 * max(0, n.y) * (.4 < p.y < 13) + .42 * max(0, 1 - p.y / 1.3) * (n.y < .6) + (.18 if n.z < -.3 else 0), keep=('ivy', 'leaf', 'dark', 'iron', 'saffron', 'glass', 'cream', 'rope', 'woodPale')); k.save('millFar' if far else 'mill', reach=3.0, floor=0)
fresh(); build(False); build(True); k = Ruin(grid=3, seed=4); sails(k); k.save('sails', reach=1.5); write('mill')
