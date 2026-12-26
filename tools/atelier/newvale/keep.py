# The Drowned Keep of the new Bellwake Vale: a whole cliff that is one ruined castle. Local meters: y = 0 the shelf on top, y = -47 the sea, +z looks out to sea, x runs along the cliff.
#   python3 tools/atelier/newvale/keep.py          -> assets/models/blender/newvale/keep.glb: meshes `keep` and `keepFar` (same outline, a little inside, for far away and for the shadow)
# Numbers that somebody can bump into: KEEP in js/data/land/newvale/buildings.js. Colors: TINTS there; `coral` and `sand` are the natural rock in the gaps (KEEP.tints).
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from ruin import *
DEG = math.pi / 180; SEA, FOOT = -47, -48.5
def ease(a, b, t): t = max(0, min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t)

def section(k, s, z1, z2, z3):          # the wall between the round tower and the end tower, s = -1 left, 1 right. Three stories
    X = lambda x: s * x; lo = lambda a, b: (min(X(a), X(b)), max(X(a), X(b)))
    # beside the lowest hall: standing in the water
    a, b = lo(13.2, 19.2); k.bay(a, b, FOOT, -33, z1, (X(16.3), -48.2, 3.4, 10.6), 1.2, 'deep', frame='shade', fw=.45, reveal='deep'); k.lattice(X(16.3), -48.2, 3.4, 10.6, z1 - .7, 'shade', .5)
    m = k.mark(); k.box(X(16.2), z1 + .5, 6.2, 1.2, FOOT, -45.2, 'deep', cut=.2); k.scale_skin(m, .6)
    if s < 0:
        # first story: two tall blind arches with windows in them
        for i, c in enumerate((-15.9, -10.1)):
            k.bay(c - 2.9, c + 2.9, -33, -20, z1, (c, -31.6, 4.5, 10.9), 1.0, 'shade' if i else 'deep', back=None, frame='shade', fw=.42, fd=.3, reveal='slate')
            k.bay(c - 2.3, c + 2.3, -31.6, -20.4, z1 - 1.0, (c, -29.8, 2.7, 7.8), .9, 'deep', frame='stoneDim', fw=.22, fd=.14); k.lattice(c, -29.8, 2.7, 7.8, z1 - 1.35, 'stoneDim', .35 + .3 * i)
            if i: k.walled(c, -29.8, 2.7, 4.2, z1 - 1.5, 'shade')
        # second story: a gallery with a balcony
        n = 4; w = 11.6 / n
        for i in range(n):
            c = -18.8 + w * (i + .5); k.bay(c - w / 2, c + w / 2, -20, -8.5, z2, (c, -19.2, 1.9, 7.6), 1.3, ('shade', 'deep', 'shade', 'slate')[i], frame='stoneDim', fw=.26, fd=.2, sharp=1.15)
            if i == 1: k.walled(c, -19.2, 1.9, 5, z2 - .5, 'shade')
            elif i != 2: k.lattice(c, -19.2, 1.9, 7.6, z2 - .5, 'stoneDim', .4)
        k.box(-13.3, z2 + 1.2, 10.4, 2.6, -20.5, -20, 'shade', cut=.12)
        for i in range(8 if not k.far else 0): x = -18 + i * 1.35; k.box(x, z1 + .55, .5, 1.3, -21.6, -20.5, 'deep', cut=.1); k.box(x, z1 + .3, .5, .7, -22.4, -21.6, 'deep', cut=.1)
        if not k.far:
            for i in range(17):
                x = -18.2 + i * .62
                if i in (5, 6, 7, 12): continue
                k.turn(x, z2 + 2.2, [(.17, -20), (.1, -19.8), (.18, -19.45), (.09, -19.1), (.16, -18.95)], 6, 'stoneDim', PLAIN)
            for a, b in ((-18.5, -15.2), (-13.6, -11), (-10.2, -8.1)): k.box((a + b) / 2, z2 + 2.2, b - a, .42, -18.95, -18.7, 'stoneDim', cut=.07)
    else:
        # the collapsed bay: a hole through two stories, natural rock behind it, broken floors sticking out
        hole = [(9.0, -27.5), (10.6, -28.4), (12.2, -27.9), (13.6, -28.8), (15.4, -27.3), (17.0, -26.4), (17.3, -24), (16.5, -22.6), (17.5, -20.4), (17.0, -18), (17.7, -16.1), (16.6, -14.4), (15.2, -13.9), (14.4, -12.2), (12.8, -11.4), (11.6, -12.6), (10.2, -12.9), (9.4, -14.8), (8.6, -16.3), (9.3, -18.8), (8.4, -20.8), (9.1, -23.2), (8.3, -25.4)]
        z = z1 - (.1 if k.far else 0); k.plate([(6.8, -33), (19.2, -33), (19.2, -8.5), (6.8, -8.5)], z - 1.7, z, 'shade', STONE, [hole], rim='slate', rimskin=RUBBLE)
        k.rock(6.8, 19, -31, -9, 4.0, .75, 1.35, seed=5)
        if not k.far:
            for i, (x, y) in enumerate(hole):          # stones that still hold on round the edge
                for _ in range(2): k.boss(x + k.rnd(-.5, .5), y + k.rnd(-.5, .5), z, k.rnd(.6, 1.1), k.rnd(.4, .6), k.rnd(.12, .4), ('shade', 'slate', 'deep')[i % 3])
            for i in range(26): x, y = 12.8 + k.rnd(-6, 6), k.rnd(-32.5, -9); k.boss(x, y, z, k.rnd(.7, 1.2), .48, k.rnd(.06, .2), ('shade', 'deep', 'slate', 'stoneDim')[i % 4]) if not (8 < x < 17.8 and -29 < y < -11) else None
        for y, a, b in ((-20.2, 8.6, 12.4), (-20.0, 15.6, 17.6), (-15.2, 14.9, 17.2)):          # what is left of the floors
            k.box((a + b) / 2, 5.5, b - a, 3.4, y - .5, y, 'slate', cut=.12)
            for i in range(int((b - a) / .9)): x = a + .4 + i * .9; k.rod((x, y - .72, 4), (x + k.rnd(-.15, .15), y - .75 - k.rnd(0, .35), 7.2 + k.rnd(-.7, .9)), .17, 'woodDark', PLANKS, 4)
        k.at(13, -24.6, 6.4, 0, 28, -24).__enter__(); k.box(0, 0, .5, .45, -3.2, 3.4, 'wood', PLANKS); k.M = Matrix()
        for i in range(16 if not k.far else 5): x = 9.4 + (i * 1.7) % 7.6; k.boulder(x, -27.7 + k.rnd(0, .9), 5.4 + k.rnd(-.5, .9), k.rnd(.5, 1.15), ('coral', 'shade', 'slate')[i % 3])
        for x in (9.4, 11.4, 14.4): k.bay(x - .8, x + .8, -32.6, -29.2, z1 + .46, (x, -32.2, 1.0, 2.5), .42, 'deep', frame='shade', fw=.2, fd=.14)
    # third story: small windows under a broken cornice
    n = 6; w = 11.6 / n
    for i in range(n):
        c = X(7.2 + w * (i + .5)); k.bay(c - w / 2, c + w / 2, -8.5, .2, z3, (c, -6.6, 1.05, 3.5), .9, ('shade', 'slate', 'shade', 'deep')[(i + (s > 0)) % 4], frame='shade' if i % 3 else 'stoneDim', fw=.2, fd=.16)
        if i in (1, 4): k.walled(c, -6.6, 1.05, 3.0, z3 - .4, 'stoneDim' if i == 1 else 'shade')
        for dx in (-.5, .5) if not k.far else (): k.box(c + dx * w * .98, z3 + .3, .42, .75, -2.4, -1.4, 'deep', cut=.1)
    for a, b in ((7, 10.2), (10.4, 13.4), (14.6, 19)): a, b = lo(a, b); k.box((a + b) / 2, z3 + .42, b - a, 1.0, -1.4, -.75, 'shade', cut=.13)
    for y, z, o in ((-33, z1, .5), (-20, z2, .75), (-8.5, z3, .65)):          # ledges between the stories, some of it has fallen
        if s < 0 or y != -20:
            x = 7
            while x < 19:
                w = min(k.rnd(1.8, 3.4), 19.2 - x)
                if k.rnd() > .16 or k.far: a, b = lo(x, x + w - .04); k.box((a + b) / 2, z + o / 2 - .2, b - a, o + .9, y - .3, y + .28, ('shade', 'stoneDim', 'shade')[int(x) % 3], cut=.12)
                x += w
    # buttresses
    k.buttress(X(18.9), 4.4, FOOT, [(-34.5, 2.4, 5.2), (-20.6, 2.0, 3.9), (-9.5, 1.6, 2.5)], 'shade', 'slate', 'stoneDim')
    if s < 0: k.buttress(X(13), 4.4, -33.2, [(-21.2, 1.7, 3.7), (-9.2, 1.3, 2.6)], 'shade', 'slate', 'stoneDim')
    else: k.buttress(X(13), 4.4, -33.2, [(-30.4, 1.7, 3.7)], 'shade', 'slate'); k.box(X(13), z3 + .5, 1.3, 1.4, -10.6, -2.6, 'shade', inset=.05); k.box(X(13), z3 + .3, 1.0, .9, -11.4, -10.6, 'deep')

def end(k, s):          # the end tower, the wall behind it, and the broken steps into the rock
    a, b = (-28.2, -18.8) if s < 0 else (18.8, 28.2); top = -12 if s < 0 else -7; c = (a + b) / 2
    k.bay(a, b, FOOT, -14, 4.5, None, slot='deep')
    for i in range(3): x = a + (b - a) * (i + .5) / 3; k.bay(x - (b - a) / 6, x + (b - a) / 6, -14, .2, 4.5, (x, -9.6 if s > 0 else -11, 1.5, 6.6), 1.0, ('shade', 'deep', 'slate')[i], frame='shade', fw=.28, fd=.2)
    k.box(c, 4.8, b - a + .3, 1.2, -1.3, -.6, 'shade', cut=.13); k.box(c, 4.7, b - a + .2, .9, -14.4, -13.9, 'shade', cut=.12)
    # round tower
    X, Z, r, n = s * 23, 6, 4.3, 16; w = math.tau * r / n; m = k.mark(); k.arc = r; R = lambda y: r + .38 * ease(-34, -48, y) + .1 * (y < -34)
    for i in range(n):
        x = (i + .5 - n / 2) * w; front = abs(x) < math.pi * r * .62; q = i % 4 == (1 if s < 0 else 2)
        if not front: continue
        for y0, y1, hole in ((FOOT, -41, None), (-41, -34, (x, -39.8, .95, 4.2) if q else None), (-34, -24, (x, -31.6, .95, 5.4) if i % 4 == 0 else None), (-24, top - 1.4, (x, (-24 + top) / 2 - 2.4, .95, 4.4) if q else None)):
            k.bay(x - w / 2, x + w / 2, y0, y1, 0, hole, .7, ('deep', 'shade', 'deep', 'slate')[(i * 3 + int(-y0)) % 4] if y0 > -34 else 'deep', frame='shade', fw=.18, fd=.14, n=6)
        # crown, one side of it broken away
        t = i / n; h = top + .6 + 1.6 * math.sin(i * 1.9 + s) if s < 0 else top + .2
        k.bay(x - w / 2, x + w / 2, top - 1.4, h, .45, None, slot='shade'); k.quad((x - w / 2, h, .45), (x + w / 2, h, .45), (x + w / 2, h, -.75), (x - w / 2, h, -.75), 'slate', STONE)
        k.quad((x + w / 2, top - 2.5, -.75), (x - w / 2, top - 2.5, -.75), (x - w / 2, h, -.75), (x + w / 2, h, -.75), 'deep', STONE)
        for sg in (-1, 1): e = x + sg * w / 2; q4 = [(e, top - 1.4, .45), (e, top - 1.4, -.75), (e, h, -.75), (e, h, .45)]; k.quad(*(q4 if sg > 0 else q4[::-1]), 'slate', STONE)
        k.far or k.box(x, .2, .42, .8, top - 2.2, top - 1.4, 'deep', cut=.09)
    k.bend(m, R, X, Z)
    for y, o in ((-34, .5), (-24, .34)): k.turn(X, Z, [(r, y - .5), (r + o, y - .2), (r + o, y + .15), (r, y + .45)], n, 'shade' if y > -30 else 'stoneDim', a0=-112, a1=112)
    k.turn(X, Z, [(r + .1, top - 2.45), (r - .8, top - 2.4), (0, top - 2.0)], n, 'moss', RUBBLE)
    if s > 0:          # what is left of a pointed slate roof: half the cone, and its beams
        k.turn(X, Z, [(r + 1.0, top - .1), (r * .74, top + 2.6), (.05, top + 7.6)], 14, 'slate', TILES, a0=28, a1=268, sharp=60, moss=.3); k.turn(X, Z, [(r + .2, top - .1), (r + 1.0, top - .1)], 14, 'deep', PLAIN, a0=28, a1=268)
        for a in (-80, -52, -25, 4, 28, 268): t = a * DEG; k.rod((X + math.sin(t) * (r + .3), top + .1, Z + math.cos(t) * (r + .3)), (X + math.sin(t) * .15, top + (7.1 if a % 3 else 5.6), Z + math.cos(t) * .15), .13, 'woodDark', PLANKS, 4)
    # the wall runs out into the rock in broken steps
    for x, w2, y, z in ((28.9, 2.6, -9.5, 4.3), (30.6, 2.4, -17, 4.7), (32.2, 2.2, -26.5, 4.4), (33.7, 2.4, -35, 4.8), (35.4, 2.2, -42, 4.5)): k.box(s * x, z - 2.6, w2 + .3, 5.2, FOOT, y, ('deep', 'shade', 'slate')[int(x) % 3], RUBBLE, top='moss', cut=.25); k.crumble(s * x - w2 / 2, s * x + w2 / 2, z - 1, 1.7, y, 'shade', 1.5, 1.0)

def bulge(k):          # the round tower where it stands out of the cliff, with the great broken window
    Z = -5; k.arc = 13.5; R = lambda y: 13.5 + .5 * ease(-22, -34, y); m = k.mark()
    k.bay(-5.2, 5.2, -34, -9, 0, (0, -29.6, 7.4, 18.6), 1.0, 'shade', back=None, frame='stoneDim', fw=.6, fd=.42, n=12, reveal='slate', sharp=.95)
    k.bay(-3.9, 3.9, -29.6, -10.8, -1.0, (0, -28.8, 6.0, 16.6), 3.5, 'deep', back=None, frame='shade', fw=.4, fd=.26, n=12, reveal='deep', sharp=.95)
    A, t = k.head(0, 0, 6, .95, 12); sp = -12.2 - t; k.fill([(3, -28.8)] + [(x, y + sp) for x, y in A] + [(-3, -28.8)], -4.4, 'dark')
    # the lattice of the great window: four posts, arches, a big ring. Half of it has fallen out
    if not k.far:
        z = -2.1; S = 'stoneDim'; hold = {-1.8: 1, -.6: .42, .6: 1, 1.8: .3}
        for x, u in hold.items(): k.rod((x, -28.8, z), (x, -28.8 + (sp + 28.8) * u, z), .2, S, STONE, 4); k.box(x, z, .62, .62, -28.8, -28.2, S, cut=.08); u == 1 and k.box(x, z, .56, .56, sp - .4, sp, S, cut=.08)
        k.rod((1.8, sp, z), (1.8, sp - 3.2, z), .2, S, STONE, 4)
        for c, w, on in ((-2.4, 1.2, 1), (-1.2, 1.2, 1), (0, 1.2, 0), (1.2, 1.2, 1), (2.4, 1.2, 1)):
            if on: q, _ = k.head(c, sp, w, 1, 6); [k.rod((*a, z), (*b, z), .15, S, STONE, 4) for a, b in zip(q, q[1:])]
        for i in range(14):
            if i in (9, 10, 11): continue
            a, b = i / 14 * math.tau, (i + 1) / 14 * math.tau; o = (0, sp + 2.55); k.rod((o[0] + math.cos(a) * 1.35, o[1] + math.sin(a) * 1.35, z), (o[0] + math.cos(b) * 1.35, o[1] + math.sin(b) * 1.35, z), .19, S, STONE, 4)
        for a in (20, 75, 130, 170, 320): k.rod((0, sp + 2.55, z), (math.cos(a * DEG) * 1.35, sp + 2.55 + math.sin(a * DEG) * 1.35, z), .11, S, STONE, 4)
        for i in range(9): k.boulder(-2.8 + i * .7, -28.6, -1.6 + k.rnd(-.3, .4), k.rnd(.3, .62), ('shade', 'stoneDim', 'slate')[i % 3])
    for s in (-1, 1):
        for y0, y1, sill, h in ((-34, -20.4, -31.4, 9), (-20.4, -9, -18.8, 8)): k.bay(*sorted((s * 5.2, s * 8.8)), y0, y1, 0, (s * 7.1, sill, 1.8, h), 1.0, ('deep', 'shade')[(y0 > -30) ^ (s > 0)], frame='stoneDim' if y0 < -30 else 'shade', fw=.26, fd=.2, sharp=1.15)
        k.lattice(s * 7.1, -31.4, 1.8, 9, -.5, 'shade', .3); k.walled(s * 7.1, -18.8, 1.8, 5.4 if s < 0 else 2.6, -.4, 'shade')
        k.bay(*sorted((s * 8.8, s * 12.4)), -34, -9, 0, None, slot='slate')
        for x, w, d in ((5.35, 1.0, 1.3), (8.85, .7, .9)): k.box(s * x, d / 2 - .2, w, d, -34, -12.4, 'shade', cut=.12); k.box(s * x, d / 2 - .1, w + .3, d + .3, -20.9, -20.2, 'stoneDim', cut=.1); k.box(s * x, d * .3, w * .9, d * .8, -12.4, -10.2, 'slate', inset=.28, cut=.03)
        if not k.far: [k.boss(s * k.rnd(9.2, 12), k.rnd(-33, -10), 0, k.rnd(.7, 1.2), .48, k.rnd(.07, .2), ('shade', 'deep', 'slate')[i % 3]) for i in range(14)]
    # gallery under the top edge
    n = 11; w = 24.8 / n
    for i in range(n):
        x = -12.4 + w * (i + .5); k.bay(x - w / 2, x + w / 2, -9, -.8, 0, (x, -7.6, 1.35, 4.7), 1.2, 'shade' if i % 2 else 'slate', frame='stoneDim' if i % 5 else 'shade', fw=.2, fd=.18, n=6)
        if i in (3, 8): k.walled(x, -7.6, 1.35, 3.8, -.5, 'shade')
        for e in (-.5, 0) if not k.far else (): k.box(x + e * w, .34, .46, .95, -2.6, -1.5, 'deep', cut=.1); k.box(x + e * w, .2, .4, .6, -3.2, -2.6, 'deep', cut=.1)
    k.crumble(-12.6, -3.4, .1, 1.1, .3, 'shade', 1.9, 1.5, gap=.08); k.crumble(3.8, 12.6, .1, 1.1, .3, 'shade', 1.6, 1.5, gap=.18)
    k.bend(m, R, 0, Z); L = dict(a0=-54, a1=54)
    for y, o, c in ((-34, .75, 'stoneDim'), (-9, .55, 'stoneDim')): k.turn(0, Z, [(R(y) - .1, y - .55), (R(y) + o, y - .25), (R(y) + o, y + .2), (R(y) - .1, y + .55)], 18, c, **L)
    k.turn(0, Z, [(13.4, -1.5), (14.3, -1.35), (14.3, -.7), (14.0, -.4), (13.9, .05), (9.8, .1)], 20, 'shade', **L, slots=['deep', 'shade', 'shade', 'shade', 'moss'])

def hall(k):          # the lowest hall, half in the water: three great arches, a terrace on top, flying buttresses
    z = 14.8; m = k.mark()
    k.bay(-5, 5, FOOT, -33, z, (0, FOOT + .02, 7.4, 13.2), 1.5, 'deep', back=None, frame='stoneDim', fw=.75, fd=.4, n=12, sill=False, reveal='slate', sharp=.9)
    for s in (-1, 1):
        a, b = sorted((s * 5, s * 13.5)); y1 = -33 if s < 0 else -35.6
        k.bay(a, b, FOOT, y1, z, (s * 9.1, FOOT + .02, 5.3, 11.2), 1.5, 'deep', back=None, frame='shade', fw=.6, fd=.34, n=10, sill=False, reveal='slate', sharp=.95)
        with k.at(s * 13.5, 0, 10.6, s * 90): k.bay(-4.2, 4.2, FOOT, y1, 0, (0, -48.4, 3.4, 9.6), .5, 'deep', frame='shade', fw=.4, fd=.28, sill=False)
        with k.at(s * 12.9, 0, 11.8, -s * 90): k.bay(-2.4, 2.4, FOOT, y1 - .9, 0, None, slot='slate')          # the inner face of the side wall
    # inside: a second row of arches, then darkness
    for c, w, h in ((0, 5.4, 11), (-9.1, 3.9, 9.2), (9.1, 3.9, 9.2)): k.bay(c - 4.6 - (abs(c) > 1) * .1, c + 4.6 + (abs(c) > 1) * .1, FOOT, -34, z - 4.6, (c, FOOT + .02, w, h), 1.6, 'slate', back='dark', reveal='deep', sill=False, frame='deep', fw=.4, fd=.25)
    k.bay(5, 13.6, FOOT, -32.9, 6.5, slot='deep'); k.bay(-13.6, -5, FOOT, -34, 6.5, slot='deep')
    for c, w, h in () if k.far else ((0, 5.4, 11), (-9.1, 3.9, 9.2), (9.1, 3.9, 9.2)):          # rusty bars in the inner arches: shut, and bent where the sea came in
        n = int(w / .62); r = w / 2
        for i in range(1, n):
            x = c - r + w * i / n; _, t = k.head(0, 0, w); q = abs(x - c) / r; top = FOOT + h - t + t * math.sqrt(max(0, 1 - q ** 1.6)) - .1; bent = c == 0 and i in (3, 4, 5); mid = (x + (k.rnd(-.5, .5) if bent else 0), -43 + k.rnd(-.4, .8), z - 5.3 - (k.rnd(.2, .9) if bent else 0)); k.rod((x, top, z - 5.3), mid, .085, 'iron', PLAIN, 4); bent and i == 4 or k.rod(mid, (x, FOOT, z - 5.3), .085, 'iron', PLAIN, 4)
        for y in (-45.6, -43.4, -41.2, -39.4): half = r if y < FOOT + h - t else math.sqrt(max(0, w * w - (y - FOOT - h + t) ** 2)) - r; half < .5 or (y == -43.4 and c == 0) or k.box(c, z - 5.3, half * 2 - .05, .14, y - .11, y + .11, 'iron', PLAIN, cut=.03)
        for i in range(5): k.boulder(c - r + w * (i + .5) / 5, -47.4, z - 5.0 + k.rnd(-.5, .6), k.rnd(.5, 1.0), ('deep', 'slate', 'shade')[i % 3])
    for x in (-5, 5): k.box(x, z - 3, 1.5, 2.8, FOOT, -34, 'deep')
    k.box(-4.2, 10.6, 19, 8.6, -33.9, -33, 'shade', top='slate', topskin=RUBBLE, bottom=True, cut=.14); k.box(8.4, 8.6, 6.4, 4.4, -33.9, -33.05, 'shade', top='slate', topskin=RUBBLE, bottom=True, cut=.14)
    with k.at(9.6, -34.1, 12.0, 8, 12, -5): k.box(0, 0, 5.6, 4.2, -.4, .3, 'slate', RUBBLE, cut=.15)          # the fallen piece of the roof
    k.crumble(-13.6, -5.8, z - .5, 1.1, -33, 'shade', 1.5, 1.6); k.crumble(-4.2, 4.2, z - .5, 1.1, -33, 'shade', 1.1, 1.6, gap=.1); k.crumble(5.8, 13.4, z - .6, 1.2, -35.5, 'shade', 1.7, 1.2, gap=.1)
    k.box(0, z + .25, 9.4, .9, -34.6, -34, 'stoneDim', cut=.12); k.box(-9.2, z + .2, 7.4, .8, -34.6, -34, 'shade', cut=.12)
    for x, top in ((-13, 1), (-5, 1), (5, 1), (13, 0)):
        for y0, y1, w, d in ((FOOT, -44.6, 2.5, 2.6), (-44.6, -39, 2.0, 2.1), (-39, -33.4 if top else -36.4, 1.7, 1.7)): k.box(x, z - .3 + .02 * w, w, d, y0, y1, 'shade' if y0 > -44 else 'deep', cut=.16)
        k.box(x, z - .3, 2.15, 2.25, -39.3, -38.8, 'stoneDim', cut=.1)
        if top:          # a pointed stone cap on the pier
            tall = -26.2 if x != -13 else -28.6; k.box(x, z - .4, 1.5, 1.5, -33.4, tall - 3, 'shade', cut=.13); k.box(x, z - .4, 1.95, 1.95, tall - 3.2, tall - 2.7, 'stoneDim', cut=.1)
            if x != -13: k.box(x, z - .4, 1.5, 1.5, tall - 2.7, tall, 'slate', inset=.68, cut=.03); k.turn(x, z - .4, [(.05, tall - .3), (.3, tall), (.22, tall + .3), (0, tall + .5)], 6, 'stoneDim', PLAIN)
        wall = -5 + math.sqrt(13.7 ** 2 - 25) if abs(x) == 5 else 6.2
        with k.at(x, 0, 0, -90):          # the flying arch: in here x = out to sea
            o, i0 = z - .9, wall - .3; n = 10; under = [(o + (i0 - o) * math.sin(t / n * math.pi / 2), -33 + 9.6 * (1 - math.cos(t / n * math.pi / 2)) ** .8) for t in range(n + 1)]; over = lambda q: -29.6 + (o - q) / (o - i0) * 8.2
            parts = [(0, n)] if x not in (13, -13) else [(6, n)] if x == 13 else [(0, 3), (7, n)]
            for a, b in parts: seg = under[a:b + 1]; k.plate([*seg, (seg[-1][0], over(seg[-1][0]) - (.5 if b < n else 0)), (seg[0][0], over(seg[0][0]) - (.7 if a else 0))], -.55, .55, 'shade', back=True); p, q = seg[0][0], seg[-1][0]; k.at(0, 0, 0).__enter__(); k.rod((p, over(p) + .05, 0), (q, over(q) + .05, 0), .62, 'stoneDim', STONE, 4)
        k.M = Matrix()

def shaft(k, cx, cz, r, n, tall, thick, open_at, low, high, seed, tiers):          # a round tower above the shelf, torn open on one side
    k.arc = r; R = lambda y: r + .35 * ease(3, 0, y) - .012 * y; w = math.tau * r / n; m = k.mark(); rn = random.Random(seed); H = []
    for i in range(n):
        a = (i + .5) / n * 360; d = abs((a - open_at + 180) % 360 - 180) / 180; H.append(low + (high - low) * ease(.10, .60, d) + (rn.random() - .5) * 2.2 * (d < .62))
    k.H = H; crown = high - 4.4
    for i in range(n):
        x = (i + .5) * w; h = H[i]; y = -.8
        for j, (y1, win) in enumerate(tiers):
            top = min(y1, h - .9); hole = None
            if win and (i + win[4]) % win[5] == 0 and win[0] + win[2] + .5 < top: hole = (x, win[0], win[1], win[2])
            if top > y + .05:
                thru = hole and win[3]; slot = ('deep', 'shade', 'shade', 'slate', 'shade')[(i * 7 + j * 3) % 5] if j else 'deep'
                k.bay(x - w / 2, x + w / 2, y, top, 0, hole, thick if thru else .8, slot, back=None if thru else 'dark', frame='stoneDim' if j != 2 else 'shade', fw=.26, fd=.2)
                if k.far: thru = None
                with k.at(0, 0, 0, 180): k.bay(-x - w / 2, -x + w / 2, max(y, low - 4), max(top, low - 3.9), thick, (-hole[0], *hole[1:]) if thru else None, 0, 'slate', back=None)
                if hole and not thru and i % 4 == 0: k.lattice(x, *win[:3][0:1], win[1], win[2], -.4, 'shade', .5)
            y = max(y, top)
        # the torn top: three uneven stones wide
        s = 1 if k.far else 3
        for q in range(s):
            xa, xb = x - w / 2 + w * q / s, x - w / 2 + w * (q + 1) / s; e = h - .9 + (rn.random() * 1.5 if h < high - 1 else (1.2 if (i + q // 2) % 2 else .1))
            P = lambda x, y, z: (x, y, z); sl = 'shade' if q % 2 else 'slate'; o = .0 if h < crown + 1 else .55
            if o and q == 0: k.bay(x - w / 2, x + w / 2, crown, h - .9, o, None, slot='shade'); k.far or (k.box(x, .3, .6, .95, crown - .9, crown, 'deep', cut=.1), k.box(x + w / 2, .3, .6, .95, crown - .9, crown, 'deep', cut=.1)); k.box(x, .3, w + .05, .7, crown - .02, crown + .3, 'stoneDim', cut=.1)
            y0 = h - .9; k.quad((xa, y0, o), (xb, y0, o), (xb, e, o), (xa, e, o), sl, STONE); k.quad((xb, y0, -thick), (xa, y0, -thick), (xa, e, -thick), (xb, e, -thick), 'slate', STONE); k.quad((xa, e, o), (xb, e, o), (xb, e, -thick), (xa, e, -thick), sl, STONE)
            for g, X in ((1, xb), (-1, xa)):
                other = min(H[(i + g) % n], h) - .9 - .3 if q in (0, s - 1) and (g > 0) == (q == s - 1) else y0; q4 = [(X, other, o), (X, other, -thick), (X, e, -thick), (X, e, o)]; k.quad(*(q4 if g > 0 else q4[::-1]), 'slate', RUBBLE)
    if not k.far:
        for _ in range(int(n * tall * .22)): x = k.rnd(0, w * n); y = k.rnd(1, high - 5); i = int(x / w) % n; f = (x / w) % 1; (y < H[i] - 1.5 and (f < .16 or f > .84)) and k.boss(x, y, 0, k.rnd(.6, 1), .48, k.rnd(.07, .22), ('shade', 'deep', 'slate', 'stoneDim')[_ % 4])
    k.bend(m, R, cx, cz); return R

def tower(k):
    T = [(2.6, None), (9.4, (4.2, 1.0, 3.4, False, 1, 4)), (17.6, (10.9, 1.45, 5.4, True, 0, 3)), (22.6, (18.7, 1.1, 2.9, True, 1, 2)), (30, None)]
    R = shaft(k, 0, -5, 10, 24, 27, 1.5, 82, 8.5, 27, 3, T)
    # rings, broken where the wall is gone
    for y, o, c in ((2.6, .42, 'shade'), (9.5, .34, 'stoneDim'), (17.9, .3, 'shade')):
        for i in range(24):
            if (not k.far or y != 17.9) and k.H[i] > y + 1.4 and (i * 5 + int(y)) % 11: k.turn(0, -5, [(R(y) - .05, y - .4), (R(y) + o, y - .18), (R(y) + o, y + .16), (R(y) - .05, y + .4)], 1 if k.far else 2, c, a0=i * 15, a1=i * 15 + 15.2) if not k.far else k.turn(0, -5, [(R(y) - .05, y - .4), (R(y) + o, y), (R(y) - .05, y + .4)], 5, c, a0=i * 15, a1=i * 15 + 15.2)
    # inside: rubble, what is left of two floors, and the broken stair that winds up the wall
    k.turn(0, -5, [(8.7, 6.2), (5, 7.4), (0, 7.0)], 14, 'slate', RUBBLE, moss=.6)
    for y, a, b, r0 in ((9.6, 190, 322, 5.2), (18.0, 205, 318, 5.9)):
        n = 5 if k.far else 12
        for i in range(n):
            t0, t1 = (a + (b - a) * i / n), (a + (b - a) * (i + 1) / n); r1 = r0 + k.rnd(-.9, 1.3); p = lambda t, r, h: (math.sin(t * DEG) * r, h, -5 + math.cos(t * DEG) * r); q = [p(t0, 8.6, y), p(t0, r1, y), p(t1, r1, y), p(t1, 8.6, y)]
            k.quad(*q, 'wood', PLANKS); k.quad(*[(u[0], y - .3, u[2]) for u in q[::-1]], 'woodDark', PLANKS); k.quad(p(t1, r1, y), p(t0, r1, y), p(t0, r1, y - .3), p(t1, r1, y - .3), 'woodDark', PLANKS)
            if i % 2 == 0: k.rod(p(t0 + 3, 8.8, y - .5), p(t0 + 3, r1 - k.rnd(-.4, 1.5), y - .55), .2, 'woodDark', PLANKS, 4)
    for i in range(46):
        a = 120 + i * 7.2; y = 6.6 + i * .37
        if k.far or i in (17, 18, 19, 33) or not (a % 360 > 125 and a % 360 < 335) and y > 8: continue
        with k.at(0, 0, -5, a): k.box(0, 7.75, 1.25 if not k.far else 2.2, 1.9, y - .55, y, 'stoneDim', cut=.07, bottom=True)
    k.rod((-7.4, 14.6, -9.5), (3.4, 9.5, -1.4), .3, 'woodDark', PLANKS, 4); k.rod((-8, 22.4, -7), (-1.2, 22.0, -4.5), .24, 'woodDark', PLANKS, 4)
    R2 = shaft(k, -17.5, -3, 5, 14, 9, 1.1, 150, 3.4, 9, 8, [(2.2, None), (8, (3.2, .9, 2.8, True, 0, 3)), (12, None)]); k.turn(-17.5, -3, [(4.2, 1.6), (0, 2.4)], 10, 'moss', RUBBLE)
    k.turn(-17.5, -3, [(R2(2.4) - .05, 2), (R2(2.4) + .35, 2.2), (R2(2.4) + .35, 2.5), (R2(2.4) - .05, 2.8)], 14, 'shade')

def foot(k):          # stones that fell off the tower, close to its wall
    for i, (a, r, w) in enumerate(((70, 10.5, 1.5), (84, 10.7, 1.1), (99, 10.4, 1.7), (112, 10.7, .9), (62, 10.8, .8), (150, 10.6, .8), (212, 10.6, 1.0), (246, 10.5, .8))):
        with k.at(math.sin(a * DEG) * r, -.35, -5 + math.cos(a * DEG) * r, a + 20 * (i % 3), (i * 7) % 15 - 7, (i * 11) % 19 - 9): k.box(0, 0, w, .9, 0, .9 if w > 1.4 else .75, ('shade', 'stoneDim', 'slate')[i % 3], cut=.16)
def parapet(k):          # what sticks out over the shelf: a low broken wall
    for a, b in ((-27, -13.4), (12.6, 27)):
        x = a
        while x < b - .2:
            w = min(k.rnd(1.5, 2.6), b - x); i = int(x * 7) % 5; h = 2.2 if i in (0, 2) else 1.2 if i == 1 else .5 if i == 3 else 1.7; k.box(x + w / 2, 4.05, w + .03, 1.9, -1.2, h, ('shade', 'slate', 'shade', 'deep')[i % 4], cut=.14); x += w
        k.box((a + b) / 2, 3.95, b - a, 2.5, -1.2, .35, 'deep', cut=.15)

def porch(k):          # the one door, on the land side: big, old, shut
    with k.at(0, 0, -13.3, 180):
        for s in (-1, 1):
            k.box(s * 3.1, 2.0, 1.3, 4.3, -.8, 5.6, 'shade', cut=.14); k.box(s * 3.12, 4.0, 1.5, 1.2, -.8, 1.5, 'deep', cut=.16); k.box(s * 3.12, 3.98, 1.3, .9, 1.5, 4.6, 'shade', cut=.12); k.box(s * 3.12, 3.8, 1.2, .8, 4.6, 5.8, 'slate', inset=.3, cut=.04); k.box(s * 3.12, 4.0, 1.62, 1.3, 1.4, 1.75, 'stoneDim', cut=.09)
        k.bay(-2.7, 2.7, -.3, 6.6, 4.0, (0, -.1, 4.0, 5.9), 1.35, 'shade', back=None, frame='stoneDim', fw=.42, fd=.3, n=12, sharp=.85, sill=False, reveal='slate')
        # gable, its tip broken
        k.plate([(-3.75, 5.5), (-2.6, 5.5), (-2.6, 6.6), (2.6, 6.6), (2.6, 5.5), (3.75, 5.5), (1.35, 8.1), (.9, 8.0), (.75, 8.6), (.1, 8.45), (-.2, 9.0), (-.75, 8.75)], 3.0, 4.0, 'shade', back=True)
        for s in (-1, 1): p = [(s * 4.15, 5.25), (s * .75, 9.05 if s < 0 else 8.6)]; k.quad(*([(p[0][0], p[0][1], 4.35), (p[0][0], p[0][1], -.6), (p[1][0], p[1][1], -.6), (p[1][0], p[1][1], 4.35)][::1 if s > 0 else -1]), 'slate', TILES, moss=.35); k.rod((p[0][0], p[0][1] - .1, 4.25), (p[1][0], p[1][1] - .1, 4.25), .24, 'stoneDim', STONE, 4)
        k.rod((-.75, 8.95, -.6), (-.75, 8.95, 3.9), .22, 'slate', PLAIN, 6)
        k.boss(0, 5.95, 4.3, .75, 1.0, .28, 'coral', PLAIN, .13)
        # the door: two leaves of old planks, iron bands, studs, a ring, a beam across that nobody lifts from here
        A, t = k.head(0, 0, 4.1, .85, 12); sp = 5.85 - t; line = [(2.05, -.1)] + [(x, y + sp) for x, y in A] + [(-2.05, -.1)]; k.fill(line, 2.72, 'wood', PLANKS, moss=.12)
        if k.far: return
        for i in range(-4, 5):
            if i: x = i * .45; h = min((q[1] for q in line if abs(q[0] - x) < .36), default=5) - .1; k.boss(x, h / 2 - .05, 2.72, .42, h, .07 + .03 * (i % 2), ('wood', 'woodDark', 'wood', 'woodPale' if i == -2 else 'wood')[i % 4], PLANKS, .05, moss=.1)
        k.box(0, 2.8, .1, .16, -.1, 5.7, 'dark', PLAIN)
        for y in (.75, 2.5, 4.1):
            for s in (-1, 1):
                k.boss(s * .98, y, 2.78, 1.78, .34, .13, 'iron', PLAIN, .06)
                for i in range(4): k.boss(s * (.3 + i * .46), y, 2.9, .15, .15, .08, 'iron', PLAIN, .05)
        k.boss(.52, 2.95, 2.8, .72, 1.1, .16, 'iron', PLAIN, .1); k.boss(.52, 2.8, 2.95, .14, .34, .03, 'dark', PLAIN, .02)
        for s in (-1, 1): q = [(s * .55 + math.cos(i / 10 * math.tau) * .24, 1.95 + math.sin(i / 10 * math.tau) * .27, 2.98) for i in range(11)]; [k.rod(a, b, .045, 'iron', PLAIN, 5) for a, b in zip(q, q[1:])]
        k.box(0, 4.5, 5.0, 1.0, -.6, .1, 'stoneDim', RUBBLE, cut=.1); k.box(0, 2.9, 4.0, 2.4, -.6, .06, 'shade', STONE)

def court(k):          # broken pillars in the shallow water, and what fell down
    for i, (x, z, r, top) in enumerate([[-19, 19, 1.5, -40], [-11, 23, 1.4, -43], [12, 21, 1.5, -39], [20, 17, 1.6, -41.5], [4, 25.5, 1.2, -44.6]]):
        lean = [0, 4, 11, 0, 6][i]; c = r / 1.35; k.at(x, FOOT, z, i * 70, lean * .6, lean).__enter__(); h = top - FOOT
        k.box(0, 0, c * 2.1, c * 2.1, 0, 1.7, 'deep', cut=.2); k.turn(0, 0, [(c * 1.05, 1.7), (c * .98, 2.1), (c * .82, 2.4)], 12, 'stoneDim'); y = 2.4; j = 0
        while y < h - .3: y1 = min(y + (9 if k.far else 1.5), h); o = k.rnd(-.07, .07) * r; k.turn(o, o * .6, [(c * .76, y), (c * .8, y + .08), (c * .8, y1 - .1), (c * .74, y1)], 12, ('shade', 'slate', 'shade', 'deep')[(i + j) % 4], cap=True); y = y1; j += 1
        k.at(0, h, 0, 40, 16, 8).__enter__(); k.box(.1, 0, c * 1.1, c * .8, -.3, .5, 'shade', cut=.15); k.M = Matrix()
    for i, (x, z, yaw, r, l) in enumerate(((-14.6, 20.2, 30, .8, 3.4), (8.4, 24.2, -50, .82, 2.6), (15.2, 23.4, 80, .8, 2.2))):          # toppled drums
        with k.at(x, -47.15, z, yaw, 90, 6): k.turn(0, 0, [(r * .95, -l / 2), (r, -l / 2 + .1), (r, l / 2 - .1), (r * .95, l / 2)], 12, 'shade', cap=True); k.turn(0, 0, [(0, -l / 2), (r * .95, -l / 2)], 12, 'slate')
    for i, (x, z, w, d, h, y) in enumerate(((16.6, 13.6, 2.6, 2, 1.8, 20), (18.4, 11.2, 2, 2.2, 2.6, 50), (15.2, 16.6, 1.5, 1.8, 1.1, 75), (-16.8, 12, 2.2, 1.8, 1.7, 33), (-15.6, 14.6, 1.4, 1.3, 1, 60), (-20.8, 12.8, 1.7, 1.6, 1.2, 10), (28.4, 8.4, 2.4, 2, 2, 28), (-28.6, 8.2, 2.2, 2.4, 1.7, 64), (30.8, 7, 1.7, 1.5, 1.3, 50), (-31.4, 7, 1.8, 1.4, 1.5, 15))):
        with k.at(x, -47.9, z, y, (i * 7) % 13 - 6, (i * 11) % 17 - 8): k.box(0, 0, w, d, 0, h, ('deep', 'shade', 'slate')[i % 3], cut=.2)
    for i in range(22 if not k.far else 0): s = -1 if i % 2 else 1; k.boulder(s * k.rnd(14, 33), -47.6, k.rnd(7.6, 12.5), k.rnd(.6, 1.5), ('coral', 'deep', 'coral', 'slate')[i % 4])

def green(k):          # what grows on it: ivy and roots over the top edge, weeds and shells up to the old water line
    B = lambda y: 13.5 + .5 * ease(-22, -34, y); cu = curved(B, 0, -5, 13.5)
    def fall(u, y): z = 5.05 if y > -8.6 else 5.8 if y > -20 else 6.5; return Vector((u, y, z)), Vector((0, 0, 1))
    def endw(u, y): return Vector((u, y, 4.55)), Vector((0, 0, 1))
    for u, y, l, w in ((-17.4, .9, 14, 2.8), (-15.4, 1.6, 6, 1.6), (-9.6, .6, 9, 1.6), (8.4, .9, 7.5, 1.9), (16.6, 1.2, 10.6, 2.9), (14.6, .9, 4.6, 1.3)): k.ivy(fall, u, y, l, w)
    for u, y, l, w in ((-26.4, .8, 12, 2.4), (-20.4, .6, 7, 1.3), (20.8, .8, 6.5, 1.8), (26.4, .6, 14, 2.6), (24.6, .5, 4, 1)): k.ivy(endw, u, y, l, w)
    over = lambda u, y: (lambda p, n: (p + n * (.75 if y > -1.6 else .15), n))(*cu(u, y))
    for u, l, w in ((-10.4, 13, 2.4), (-8.4, 6, 1.4), (-3.6, 4.6, 1.6), (2.4, 3.6, .9), (6.2, 8, 1.5), (9.8, 16, 2.7)): k.ivy(over, u, .5, l, w)
    hz = lambda u, y: (Vector((u, y, 15.0)), Vector((0, 0, 1)))
    for u, y, l, w in ((-11.6, -32.4, 6.5, 1.3), (-6.4, -32.2, 4.5, 1), (3.9, -32.4, 5.2, 1.1), (11.8, -34.6, 6, 1.4)): k.ivy(hz, u, y, l, w)
    for s, (cx, cz, r, us) in ((0, (0, -5, 10.2, ((1.2, 9.4, 7, 1.3), (33.4, 26.6, 14, 2.6), (45, 26, 10, 2.2), (50.5, 17, 8, 1.4), (26.8, 9.5, 8, 1.2), (37, 10, 9, 1.6)))), (1, (-17.5, -3, 5.2, ((6, 7, 5, 1.1), (17, 8.6, 7, 1.3), (22, 8.4, 5, 1.2))))):
        for u, y, l, w in us: k.ivy(curved(r + (.1 if s == 0 else .1), cx, cz), u, y, l, w)
    dz = lambda u, y: (Vector((u, y, -17.75)), Vector((0, 0, -1))); k.ivy(dz, 3.3, 5.6, 4.6, 1.0, 1.5, size=.3); k.ivy(dz, -3.5, 5.4, 2.6, .8, 1.5, size=.3)
    for s, X in ((-1, -23), (1, 23)):          # end towers
        c = curved(4.7, X, 6)
        for u, y, l, w in ((-2.2, -12.2 if s < 0 else -8.4, 9, 1.4), (3.2, -12.6 if s < 0 else -8.6, 5.5, 1.1)): k.ivy(c, u, y, l, w)
    # weeds, hanging in strings from ledges under the old water line
    weeds = ('moss', 'ivy', 'moss', 'sea'); W = [(hz, x, -35 - (i % 3), 3 + i % 4) for i, x in enumerate((-12, -8, -4.2, -3, 4.4, 6.6, 9.3, 12.2))] + [(curved(4.72, s * 23, 6), u, -34.6 - abs(u) % 2, 4 + abs(u)) for s in (-1, 1) for u in (-4.6, -2.7, -.8, 1.1, 2.6, 4.4)] + [(flat(6.6), s * x, -33.6, 4 + x % 3) for s in (-1, 1) for x in (14, 15, 17.6)]
    for on, u, y, l in W: k.ivy(on, u, y, l, .5, 1.1, weeds, .42)
    if k.far: return
    for pts, r in (([(-14.4, .6, 5.4), (-14.2, -1.6, 6.4), (-14.7, -4, 5.7), (-14.0, -6.6, 6.0), (-14.3, -9, 6.6), (-13.8, -12.5, 6.4)], .24), ([(-14.2, -1.6, 6.4), (-15.3, -3.6, 5.8), (-15.5, -6.5, 5.6), (-16.3, -9.2, 6.6)], .15), ([(9.6, .8, 5.6), (10.0, -1.5, 6.5), (9.4, -4.5, 5.6), (10.2, -8, 6), (9.9, -11.6, 7), (10.6, -15.5, 6.2), (10.3, -18.5, 6.0)], .27), ([(9.4, -4.5, 5.6), (8.2, -7.5, 5.8), (8.4, -10.5, 6.8), (7.7, -14, 6.9)], .16), ([(25.4, .6, 5), (25, -1.6, 5.8), (25.6, -4.6, 5), (24.9, -8, 5.2)], .2), ([(-25, .6, 5), (-25.4, -2, 5.8), (-24.8, -5.5, 5), (-25.6, -9.5, 5.2)], .2)): k.root(pts, r)
    # shells: small cut cones in heaps
    for on, u0, u1, n in ((flat(14.8), -13, 13, 90), (curved(4.65, -23, 6), -5, 5, 40), (curved(4.65, 23, 6), -5, 5, 40), (flat(6.4), 13.8, 18, 22), (flat(6.4), -18, -13.8, 22)):
        for _ in range(n // 5):
            cu0, cy = k.rnd(u0, u1), -47 + 9.5 * k.rnd() ** 1.7
            if n == 90 and (abs(cu0) < 4.4 or 6 < abs(cu0) < 12): cu0 = (4.7 + k.rnd(0, 1.2)) * (1 if cu0 > 0 else -1)
            for _ in range(6): p, nn = on(cu0 + k.r.gauss(0, .5), cy + k.r.gauss(0, .5)); s = k.rnd(.16, .42); k.at(*p, math.degrees(math.atan2(nn.x, nn.z)), 0, k.rnd(0, 90)).__enter__(); k.boss(0, 0, 0, s, s, s * .5, ('cream', 'stoneDim', 'stoneDim', 'sand')[k.r.randrange(3)], PLAIN, s * .3); k.M = Matrix()
    # damp stripes under sills and ledges
    for u in (-17.4, -14.2, -11.6, -8.8): k.stain(flat(6.4), u, -20.6, k.rnd(4, 9), k.rnd(.4, .9), 'shade')
    for u in (-9.8, -6.9, 7.2, 10, -4.4, 4.3): k.stain(cu, u, k.rnd(-21.5, -19), k.rnd(5, 10), k.rnd(.4, .8), 'shade')

def moss(k):
    def f(p, n):
        q = noise.noise(p * .16) * .5 + noise.noise(p * .5) * .35; up = max(0, n.y); v = .16 + q * .5 + .42 * up
        v += .30 * ease(-31, -37, p.y) + .12 * ease(-41, -46, p.y); v += .16 * ease(-6, 0, p.y) * (p.z > 3) + .15 * ease(4, 0, p.y) * (p.y > -1); return v
    k.age(f)

def build(far):
    k = Ruin(grid=3.2, seed=11, far=far); parts = [('left', lambda: section(k, -1, 6.4, 5.7, 5.0)), ('right', lambda: section(k, 1, 6.4, 5.7, 5.0)), ('ends', lambda: (end(k, -1), end(k, 1))), ('bulge', lambda: bulge(k)), ('hall', lambda: hall(k)), ('tower', lambda: tower(k)), ('parapet', lambda: parapet(k)), ('porch', lambda: porch(k)), ('foot', lambda: k.far or foot(k)), ('court', lambda: court(k)), ('green', lambda: green(k))]
    last = 0
    for n, p in parts: p(); k.M = Matrix(); t = sum(len(f) - 2 for f in k.F); print('  ', n, t - last); last = t
    rock = [[(-36, -60, 1.2), (36, -60, 1.2), (36, -.4, 1.2), (-36, -.4, 1.2)], [(-27, -.4, 3.2), (27, -.4, 3.2), (27, -.4, -14.5), (-27, -.4, -14.5)], [(-13, -47.7, 14), (13, -47.7, 14), (13, -47.7, 1), (-13, -47.7, 1)]]
    k.cull(rock); moss(k); k.save('keepFar' if far else 'keep', reach=5.0, rays=24 if far else 36)
fresh(); build(False); build(True); write('keep')
