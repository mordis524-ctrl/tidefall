# The old stone bridge and the landing pier of the new Bellwake Vale.   python3 tools/atelier/newvale/bridges.py   -> assets/models/blender/newvale/bridges.glb: `bridge`, `pier`
# Both: x runs along the way, y = 0 is where one walks (flat), z across. bridge 19.3 long, 7 wide, stands on three brooks; pier 36 long, 7 wide, land at -18, sea end at +18 (BRIDGES, PIER in js/data/land/newvale/buildings.js).
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from ruin import *
def bridge(k):
    L, W = 19.3 / 2, 3.5; span, foot, n = 5.1, -3.1, 14; bow = [(math.cos(i / n * math.pi) * span, foot + math.sin(i / n * math.pi) * 2.45) for i in range(n + 1)]
    # the way: worn slabs, flat; two ruts of darker stone
    for x0, x1 in ((-L, -L / 3), (-L / 3, L / 3), (L / 3, L)):
        for z0, z1, s in ((-3.05, -1.0, 'stoneDim'), (-1.0, 1.0, 'stone'), (1.0, 3.05, 'stoneDim')): k.quad((x0, 0, z1), (x1, 0, z1), (x1, 0, z0), (x0, 0, z0), s, RUBBLE, moss=.22 if s == 'stoneDim' else .05, grid=2.2)
    for g in (1, -1):
        with k.at(0, 0, 0, 0 if g > 0 else 180):
            # side wall round the arch
            z = W - .12
            for (x, y), (u, v) in zip(bow, bow[1:]): k.quad((u, v, z), (x, y, z), (x, .02, z), (u, .02, z), 'stoneDim', STONE, grid=2.5)
            for a, b in ((-L, -span), (span, L)): k.quad((a, -4.4, z), (b, -4.4, z), (b, .02, z), (a, .02, z), 'stoneDim', STONE, grid=2.5)
            # the ring of wedge stones, every second one a little prouder
            for i, ((x, y), (u, v)) in enumerate(zip(bow, bow[1:])):
                o = lambda p, r: (p[0] * (1 + r / span), foot + (p[1] - foot) * (1 + r / 2.45)); r = .62 + .1 * (i % 2); f = z + .16 + .07 * (i % 2); m = lambda p, q, t: (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t); a, b = m((x, y), (u, v), .03), m((x, y), (u, v), .97); s = ('stone', 'stoneDim', 'shade')[(i * 5) % 3] if i != n // 2 else 'stone'
                A, B = o(a, r), o(b, r); q = [(*b, f), (*a, f), (*A, f), (*B, f)]; k.quad(*q, s, PLAIN, grid=9); k.quad((*B, f), (*A, f), (*A, z), (*B, z), s, PLAIN, grid=9); k.quad((*a, f), (*b, f), (*b, z - .5), (*a, z - .5), s, PLAIN, grid=9)
                for p, P, d in ((a, A, 1), (b, B, -1)): w = [(*p, f), (*p, z), (*P, z), (*P, f)]; k.quad(*w[::d], s, PLAIN, grid=9)
            # parapet: thick stones with a cap, one is missing, one has sunk
            x = -L; i = 0; cuts = [1.75, 1.5, 1.9, 1.6, 1.8, 1.55, 1.75, 1.65, 1.8, 1.6, 1.4]
            while x < L - .05:
                w = min(cuts[i % 11], L - x); w = L - x if L - x - w < .6 else w; gone = g > 0 and i == 6; low = .12 if (g, i) in ((-1, 4), (1, 7)) else 0; ends = x < -L + .1 or x + w > L - .1
                if gone: k.box(x + w / 2, W - .22, w, .5, -.2, .16, 'shade', RUBBLE, cut=.1, moss=.5)
                else:
                    top = .95 if ends else .75 - low; k.box(x + w / 2, W - .22, w - .03, .54 if ends else .42, -.25, top - .2, 'stoneDim', STONE, cut=.05); k.box(x + w / 2, W - .22, w - .02, .66 if ends else .54, top - .2, top, ('stone', 'stoneDim', 'shade')[(i * 7 + g) % 3], PLAIN, cut=.08)
                x += w; i += 1
            k.box(0, W - .02, 2 * L, .3, -.42, -.16, 'shade', STONE, cut=.07)          # ledge under the parapet
            for x in (-6.2, 6.2): k.box(x, W + .18, 1.5, .9, -4.4, -1.3, 'shade', STONE, cut=.1); k.box(x, W + .1, 1.5, .8, -1.3, -.42, 'stoneDim', STONE, inset=.3, cut=.03)
            for _ in range(9): x = k.rnd(5.6, 9.2) * (1 if _ % 2 else -1); k.boss(x, k.rnd(-2.6, -.8), z, k.rnd(.5, .9), .45, k.rnd(.05, .14), ('stoneDim', 'shade', 'stone')[_ % 3], STONE)
    for (x, y), (u, v) in zip(bow, bow[1:]): k.quad((x, y, W - .5), (u, v, W - .5), (u, v, -W + .5), (x, y, -W + .5), 'shade', STONE, grid=3.4)          # under the arch
    on = lambda g: lambda u, y: (V(u, y, g * (W + .02)), V(0, 0, g)); [k.ivy(on(g), u, y, l, w, .8, size=.3) for g, u, y, l, w in ((1, 3.4, .2, 1.7, .9), (1, -7.8, .55, 2.2, 1.3), (-1, 5.2, .3, 2.0, 1.1), (-1, -4.0, .1, 1.5, .8))]
    k.boulder(2.9, -3.2, W + .5, .6, 'stoneDim', RUBBLE)          # the lost stone lies in the brook
    k.cull(); k.age(lambda p, n: (.12 + .3 * noise.noise(p * .5) + .5 * max(0, -.6 - p.y) / 2.4 + .3 * max(0, n.y) * (abs(p.z) > 3.0) + .10), keep=('ivy', 'leaf')); k.save('bridge', reach=2.5)
def pier(k):
    L, W = 18, 3.5; x = -L; i = 0; r = k.r
    while x < L - .02:          # planks across the way, all with their top exactly at 0, some new and pale, some gray, some longer
        w = min(r.uniform(.42, .62), L - x); w = L - x if L - x - w < .25 else w; a, b = r.uniform(-.05, .17), r.uniform(-.05, .17); s = r.choice(('wood', 'wood', 'wood', 'wood', 'woodDark', 'woodDark', 'shade', 'shade')) if i % 13 not in (4, 5, 6) else 'woodPale'; g = .02
        A, B, C, D = V(x + g, 0, W + a), V(x + w - g, 0, W + a), V(x + w - g, 0, -W - b), V(x + g, 0, -W - b); long = [(A.z, x), (B.z, x + w), (C.z, x + w), (D.z, x)]; UVt = [(x * 1.0 + i * .37, A.z), (x + w + i * .37, A.z), (x + w + i * .37, C.z), (x + i * .37, C.z)]; mo = r.uniform(0, .25)
        k.quad(A, B, C, D, s, PLANKS, None, [(u * .5, v) for u, v in UVt], mo, grid=2.6); d = V(0, -.13, 0); k.quad(A + d, B + d, B, A, s, PLANKS, grid=9); k.quad(C + d, D + d, D, C, s, PLANKS, grid=9); k.quad(B + d, C + d, C, B, 'woodDark', PLANKS, uv=[(0, 0), (7, 0), (7, .1), (0, .1)], grid=9) if x + w > L - .1 or x < -L + .1 else None
        if i % 2 == 0:
            for z in (-2.95, 2.95): k.face([(x + w / 2 - .035, .004, z + .035), (x + w / 2 + .035, .004, z + .035), (x + w / 2 + .035, .004, z - .035), (x + w / 2 - .035, .004, z - .035)], 'iron', PLAIN)          # nails
        x += w; i += 1
    for z in (-2.9, 0, 2.9): k.box(0, z, 2 * L - .2, .34, -.55, -.13, 'woodDark', PLANKS, cut=.05, bottom=True)
    posts = [-17.4, -11.6, -5.8, 0, 5.8, 11.6]
    for i, px in enumerate(posts):
        k.at(px, 0, 0, 90).__enter__(); k.box(0, 0, 7.6, .3, -.95, -.55, 'wood', PLANKS, cut=.05, bottom=True); k.M = Matrix()
        for g in (-1, 1):
            z = g * (W + .02); t = (.62, .9, .5, .78, .95, .7)[(i * 2 + (g > 0)) % 6]; tilt = r.uniform(-.12, .12); k.rod((px + tilt, -5.2, z + g * .25), (px, t, z), .25, 'wood' if (i + g) % 3 else 'shade', PLANKS, 9, .22); k.turn(px, z, [(.24, t - .02), (.17, t + .07), (0, t + .09)], 9, 'woodPale', PLAIN)
            if i % 2 == 0: k.turn(px + .01, z, [(.25, t - .42), (.31, t - .38), (.31, t - .16), (.25, t - .12)], 9, 'rope', PLAIN)
        if i < 5 and i % 2: k.rod((px, -.9, W - .1), (px, -4.6, -W + .2), .11, 'woodDark', PLANKS, 4); k.rod((px + .2, -.9, -W + .1), (px + .2, -4.6, W - .2), .11, 'woodDark', PLANKS, 4)
    # the two mooring posts at the sea end
    for g in (-1, 1):
        z = g * (W - .1); X = L - .05; k.rod((X + .15, -5.4, z + g * .2), (X, 2.15, z), .40, 'woodDark', PLANKS, 11, .34); k.turn(X, z, [(.36, 2.1), (.42, 2.16), (.40, 2.34), (.2, 2.46), (0, 2.48)], 11, 'woodPale', PLAIN)
        for y in (1.18, 1.36, 1.54, 1.71): k.turn(X, z, [(.36, y - .10), (.46, y - .05), (.47, y + .03), (.37, y + .09)], 11, 'rope', PLAIN, moss=.0)
        p = V(X - .3, 1.3, z); q = V(posts[-1], .72, g * (W + .02)); n = 10; pts = [p.lerp(q, t / n) - V(0, math.sin(t / n * math.pi) * .5, -g * .12 * math.sin(t / n * math.pi)) for t in range(n + 1)]; [k.rod(a, b, .07, 'rope', PLAIN, 5) for a, b in zip(pts, pts[1:])]          # thick rope along the side
        e = V(X + .1, 1.2, z + g * .42); [k.rod(a, b, .07, 'rope', PLAIN, 5) for a, b in zip([e, e + V(.05, -.7, g * .08), e + V(.0, -1.5, g * .02), e + V(.08, -2.3, g * .05)], [e + V(.05, -.7, g * .08), e + V(.0, -1.5, g * .02), e + V(.08, -2.3, g * .05), e + V(.0, -3.4, 0)])]
    for a, b in ((0, 1), (2, 3)):          # ropes between posts on the east side, one hangs low
        p, q = V(posts[a], .5, -W - .02), V(posts[b], .5, -W - .02); n = 9; low = .35 if a else .95; pts = [p.lerp(q, t / n) - V(0, math.sin(t / n * math.pi) * low, .25 * math.sin(t / n * math.pi)) for t in range(n + 1)]; [k.rod(u, v, .055, 'rope', PLAIN, 5) for u, v in zip(pts, pts[1:])]
    # a coil of rope and a heap of net, right at the edge
    for y, R in ((.05, .30), (.14, .28), (.22, .25)): k.turn(13.6, W - .16, [(R - .1, y - .05), (R - .02, y - .06), (R + .04, y), (R - .02, y + .06), (R - .1, y + .05)], 11, 'rope', PLAIN, sharp=80)
    n = 9; H = {}
    for i in range(n + 1):
        for j in range(5): u, v = i / n, j / 4; H[i, j] = V(-9.4 + u * 2.6 + .12 * math.sin(j * 2 + i), .04 + .26 * math.sin(u * math.pi) * math.sin(min(1, v * 1.5) * math.pi) * (1 + .4 * math.sin(i * 2.1 + j)) - max(0, v - .6) * 3.4 * (.7 + .3 * math.sin(i * 1.4)), -W + .42 - v * .75)
    for i in range(n):
        for j in range(4): q = [H[i, j], H[i, j + 1], H[i + 1, j + 1], H[i + 1, j]]; k.face(q[::-1], 'teal' if (i + j) % 2 else 'sea', RUBBLE, uv=[(p.x * 3, p.z * 3 + p.y * 3) for p in q[::-1]]); (k.rod(H[i, 4], H[i + 1, 4], .035, 'rope', PLAIN, 4) if j == 3 else None)
    for i in (1, 4, 7): p = H[i, 4]; k.boulder(p.x, p.y - .02, p.z - .03, .11, 'coral', PLAIN, 1.0)          # floats
    k.age(lambda p, n: .02 + .85 * max(0, min(1, (-1.4 - p.y) / 1.2)) + .25 * noise.noise(p * .4) + .22 * (abs(p.z) > 2.9 and p.y > -.2), keep=('ivy', 'leaf', 'iron', 'rope', 'coral', 'teal', 'sea', 'woodPale')); k.cull(); k.save('pier', reach=2.0)
fresh(); bridge(Ruin(grid=2.5, seed=6)); pier(Ruin(grid=3, seed=9)); write('bridges')
