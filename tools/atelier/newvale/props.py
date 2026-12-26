# Small things around the mill and in the meadows of the new Bellwake Vale, each its own mesh standing on y = 0 (feet go .3 to .5 m into the ground).   python3 tools/atelier/newvale/props.py   -> assets/models/blender/newvale/props.glb
#   haystack 3.4 m wide, 3 high | fence 3 m along x | cart 4 m long, its shafts toward +x | trough 2.4 m along x | woodpile 2.6 m along x | signpost 2.9 high, no words | wallRuin 5 m along x, .9 high | ruinArch 6 wide, 5 high, passage 3.4 along z | stump
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from ruin import *
def haystack(k):
    n, m = 14, 6; prof = [(1.62, -.2), (1.72, .5), (1.6, 1.25), (1.22, 2.0), (.7, 2.6), (.24, 2.95), (0, 3.05)]; P = lambda i, j: (lambda a, r, y: V(math.sin(a) * r, y, math.cos(a) * r))(i / n * math.tau + j * .16, prof[j][0] * (1 + .09 * math.sin(i * 2.7 + j * 1.3)), prof[j][1] + .07 * math.sin(i * 1.7 + j))
    for i in range(n):
        for j in range(m):
            q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; c = V(0, 1.0, 0); s = ('saffron', 'gold', 'sand', 'gold')[(i * 3 + j * 5) % 4] if (i + j) % 3 else 'sand'; nn = [(p - c).normalized() for p in q]; uv = [(t[0] * .8, t[1]) for t in ((i, prof[j][1]), (i + 1, prof[j][1]), (i + 1, prof[j + 1][1]), (i, prof[j + 1][1]))]; k.face(q if j < m - 1 else q[:3], 'gold' if (i * 3 + j) % 3 else 'saffron', PLAIN, nn if j < m - 1 else nn[:3], uv if j < m - 1 else uv[:3])
    for i in range(700):          # straw sticking out all over, lying like thatch
        a = k.rnd(0, math.tau); t = k.rnd(0, .93) * m; j = int(t); f = t - j; r = prof[j][0] + (prof[j + 1][0] - prof[j][0]) * f; y = prof[j][1] + (prof[j + 1][1] - prof[j][1]) * f; o = V(math.sin(a) * r, y, math.cos(a) * r); out = V(math.sin(a), .25 + y * .16, math.cos(a)).normalized(); side = V(math.cos(a), 0, -math.sin(a)); d = (V(0, -1, 0) + out * k.rnd(.25, .6) + side * k.rnd(-.4, .4)).normalized(); l = k.rnd(.4, .75); w = k.rnd(.05, .11); b = o + out * .05 - d * l * .3; k.face([b - side * w, b + d * l, b + side * w], ('gold', 'sand', 'gold', 'saffron', 'sand', 'cream', 'gold')[i % 7], PLAIN, [out] * 3, moss=0)
    k.rod((-.95, .6, 1.62), (.35, 3.9, .1), .045, 'woodDark', PLANKS, 5)          # a fork stuck in it
    for g in (-1, 0, 1): k.rod((-.95 + g * .02, .6, 1.62), (-1.08 + g * .17, .02, 1.86), .022, 'iron', PLAIN, 4)
def fence(k):
    for x, h, r, s in ((-1.42, 1.25, 4, 'woodDark'), (.02, 1.12, -6, 'wood'), (1.4, 1.3, 3, 'woodDark')):
        with k.at(x, 0, 0, 10 * r, r * .4, r): k.box(0, 0, .22, .2, -.45, h, s, PLANKS, inset=.02, cut=.05)
    for a, b, s in (((-1.6, .98, .14), (.2, .86, .14), 'wood'), ((-.1, .82, .13), (1.6, 1.02, .15), 'woodPale'), ((-1.55, .5, .14), (1.55, .42, .14), 'wood')): m = (V(a) + V(b)) / 2 + V(0, k.rnd(-.05, .03), .01); k.rod(a, m, .085, s, PLANKS, 5, .075); k.rod(m, b, .075, s, PLANKS, 5, .06)
    for x, y in ((-1.42, .97), (.02, .85), (1.4, .99)): k.rod((x - .13, y - .1, .2), (x + .13, y + .1, .2), .035, 'rope', PLAIN, 4)
def cart(k):
    with k.at(0, 0, 0, 0, 0, -5):          # stands on its shafts
        for i in range(5): k.box(0, -.68 + i * .34, 2.6, .32, .84 + .012 * (i % 2), .94, ('wood', 'woodPale', 'wood', 'woodDark', 'wood')[i], PLANKS, cut=.02, bottom=True)
        for g in (-1, 1):
            k.box(.6, g * .62, 3.9, .12, .7, .84, 'woodDark', PLANKS, cut=.03, bottom=True)
            for x in (-1.2, -.4, .4, 1.2): k.rod((x, .9, g * .84), (x + .02, 1.62, g * 1.08), .045, 'wood', PLANKS, 4)
            for t, s in ((.25, 'wood'), (.62, 'woodPale' if g > 0 else 'wood'), (.98, 'woodDark')): k.rod((-1.36, .9 + .7 * t, g * (.84 + .24 * t) + .03), (1.36, .9 + .7 * t, g * (.84 + .24 * t) + .03), .055, s, PLANKS, 4)
            for z in (.25, .62): k.rod((g * 1.3, .9 + .7 * z, -.9 - .2 * z), (g * 1.3, .9 + .7 * z, .9 + .2 * z), .045, 'wood', PLANKS, 4) if g < 0 else None
        # hay heaped on it
        n, m = 8, 5; H = lambda i, j: V(-1.25 + 2.45 * i / n, .95 + (.85 * math.sin(math.pi * min(1, max(0, i / n * .94 + .03))) ** .6 * math.sin(math.pi * j / m) ** .7) * (1 + .16 * math.sin(i * 2.3 + j * 1.7)), .86 - 1.72 * j / m)
        for i in range(n):
            for j in range(m): q = [H(i, j), H(i + 1, j), H(i + 1, j + 1), H(i, j + 1)]; k.face(q, ('sand', 'gold')[(i * 3 + j) % 2], PLAIN, [(p - V(0, .7, 0)).normalized() for p in q], [(p.z * 2, p.x) for p in q])
        for i in range(150): p = V(k.rnd(-1.2, 1.15), 0, k.rnd(-.8, .8)); p.y = 1.0 + .8 * max(0, 1 - (p.x / 1.35) ** 2) ** .5 * max(0, 1 - (p.z / .9) ** 2) ** .5; a = k.rnd(0, 6.28); d = V(math.cos(a), -.55, math.sin(a)) * k.rnd(.25, .5); s = V(-math.sin(a), 0, math.cos(a)) * .055; k.face([p - s, p + d, p + s][::-1], ('gold', 'saffron', 'cream')[i % 3], PLAIN, [(0, 1, 0)] * 3, moss=0); k.face([p - s, p + d, p + s], ('gold', 'saffron', 'cream')[i % 3], PLAIN, [(0, 1, 0)] * 3, moss=0) if i % 3 == 0 else None
    for g in (-1, 1): k.at(-.15, .72, g * 1.2, 0, g * 3).__enter__(); wheel(k, .74, .11, 12, 6); k.M = Matrix()
    k.rod((-.15, .72, -1.25), (-.15, .72, 1.25), .07, 'woodDark', PLANKS, 5); k.rod((-1.1, .75, .3), (-1.35, -.1, .32), .05, 'wood', PLANKS, 4)
def trough(k):
    for x in (-.85, .85): k.box(x, 0, .3, .95, -.3, .3, 'stoneDim', STONE, cut=.06)
    k.box(0, .43, 2.4, .12, .22, .8, 'wood', PLANKS, cut=.03, bottom=True); k.box(0, -.43, 2.4, .12, .22, .78, 'woodPale', PLANKS, cut=.03, bottom=True); k.box(0, 0, 2.3, .8, .22, .34, 'woodDark', PLANKS, cut=.03, bottom=True)
    for g in (-1, 1): k.box(g * 1.14, 0, .12, .8, .22, .86, 'wood', PLANKS, cut=.03, bottom=True); [k.box(g * .72, z, .09, .04, .2, .82, 'iron', PLAIN, cut=.01) for z in (-.505, .505)]
    k.quad((-1.08, .66, .37), (1.08, .66, .37), (1.08, .66, -.37), (-1.08, .66, -.37), 'sea', PLAIN, moss=0)
    for i in range(7): x, z = k.rnd(-.95, .9), k.rnd(-.25, .25); k.face([(x + math.cos(t * 1.05) * .09, .672, z - math.sin(t * 1.05) * .07) for t in range(6)], ('leaf', 'ivy')[i % 2], PLAIN, moss=0)
    with k.at(1.62, 0, .2, 20, 0, 0): k.turn(0, 0, [(.18, 0), (.24, .38), (.21, .38), (.17, .1), (0, .1)], 9, 'woodPale', PLANKS, sharp=30); k.turn(0, 0, [(.225, .24), (.245, .25), (.25, .31), (.235, .32)], 9, 'iron', PLAIN); [k.rod((math.cos(a) * .23, .38 + .0, math.sin(a) * .23), (math.cos(b) * .23, .38, math.sin(b) * .23), .015, 'iron', PLAIN, 3) for a, b in ((0, .8), (.8, 1.6), (1.6, 2.4), (2.4, 3.14))]
def woodpile(k):
    logs(k, 2.5, 5, .85, .145)
    for x, r in ((-1.36, -5), (1.36, 4)):
        for z in (-.3, .3): k.at(x, 0, z, 0, 0, r).__enter__(); k.box(0, 0, .12, .12, -.35, 1.42, 'woodDark', PLANKS, cut=.03); k.M = Matrix()
    with k.at(.1, 1.36, 0, 0, 9, 3): [k.box(-1.0 + i * .52, 0, .5, 1.25, .012 * (i % 2), .07 + .012 * (i % 2), ('wood', 'woodPale', 'shade', 'wood', 'woodDark')[i], PLANKS, cut=.02, bottom=True) for i in range(5)]
    k.turn(-.6, 1.25, [(.36, -.2), (.34, .46), (.32, .5), (0, .5)], 9, 'woodDark', PLANKS); k.rod((-.72, .5, 1.25), (-.1, 1.12, 1.42), .035, 'woodPale', PLANKS, 5); k.at(-.7, .5, 1.24, 14, 0, -42).__enter__(); k.box(0, 0, .1, .07, -.06, .3, 'iron', PLAIN, inset=0, cut=.01); k.box(-.12, 0, .2, .05, .0, .26, 'iron', PLAIN, cut=.02); k.M = Matrix()
def signpost(k):
    with k.at(0, 0, 0, 0, 2, 4):
        k.rod((0, -.5, 0), (0, 2.75, 0), .13, 'woodDark', PLANKS, 7, .1); k.turn(0, 0, [(.17, 2.7), (.17, 2.78), (0, 2.95)], 7, 'wood', PLAIN); k.turn(0, 0, [(.13, 1.42), (.17, 1.45), (.17, 1.6), (.13, 1.63)], 7, 'rope', PLAIN)
        for y, yaw, s, l in ((2.38, 14, 'woodPale', 1.25), (2.0, 196, 'wood', 1.15), (1.66, -62, 'wood', 1.0)):
            with k.at(0, y, 0, yaw, 0, -3 if yaw != 196 else 5): arrow(k, l, s); [k.boss(q, .0, .175, .05, .05, .02, 'iron', PLAIN, .01) for q in (-.06, .06)]
    for a, r, s in ((0, .34, .24), (1.4, .3, .2), (2.9, .36, .26), (4.3, .3, .2)): k.boulder(math.cos(a) * r, -.02, math.sin(a) * r, s, ('stoneDim', 'shade')[int(a) % 2])
def arrow(k, l, s):          # a board with a point, its grain along it
    L = [(-.28, -.15), (l - .22, -.16), (l + .06, .0), (l - .2, .17), (-.26, .14)]; c = [(y + .3, x) for x, y in L]; k.face([(x, y, .17) for x, y in L], s, PLANKS, uv=c); k.face([(x, y, .1) for x, y in L[::-1]], s, PLANKS, uv=c[::-1])
    for (a, b), (d, e) in zip(L, L[1:] + L[:1]): k.quad((a, b, .1), (d, e, .1), (d, e, .17), (a, b, .17), 'woodDark', PLAIN)
def wallRuin(k):
    for row, (y0, h) in enumerate(((-.3, .52), (.2, .34), (.52, .32))):
        x = -2.5 + .2 * row
        while x < 2.45:
            w = k.rnd(.5, .85); u = x + w / 2; lim = .92 - .38 * max(0, abs(u - .3) - 1.2) - (.5 if -.9 < u < -.2 else 0)
            if y0 + h * .6 < lim: k.at(u, y0, k.rnd(-.05, .05), k.rnd(-5, 5), k.rnd(-3, 3), k.rnd(-4, 4)).__enter__(); k.box(0, 0, w * .97, k.rnd(.62, .74) - row * .06, 0, h * k.rnd(.95, 1.1), ('stoneDim', 'shade', 'stone', 'stoneDim')[k.r.randrange(4)], PLAIN, cut=.1); k.M = Matrix()
            x += w
    for x, z, r in ((-.7, .75, .28), (-.2, .95, .2), (-1.1, -.7, .24), (2.7, .3, .3), (2.2, .8, .2), (-2.8, -.2, .26)): k.boulder(x, .02, z, r, ('stoneDim', 'shade')[int(abs(x) * 10) % 2])
def ruinArch(k):
    n = 9; r0, r1 = 1.7, 2.75; foot = 2.35
    for g in (-1, 1):          # two legs of big blocks
        y = -.5; hs = (.95, .7, .62, .58) if g < 0 else (.95, .66, .7, .54)
        for i, h in enumerate(hs): w = 1.55 if i == 0 else 1.12 + .07 * (i % 2); x = g * (1.7 + w / 2 - .0 * i); k.at(x, y, 0, k.rnd(-3, 3)).__enter__(); k.box(0, 0, w, 1.35 if i == 0 else 1.1 + .06 * (i % 2), 0, h, ('shade', 'stoneDim', 'stoneDim', 'shade')[(i + (g > 0)) % 4], STONE, cut=.11); k.M = Matrix(); y += h
        k.box(g * 2.3, 0, 1.45, 1.3, y, y + .22, 'stone', STONE, cut=.07)
    for i in range(n):          # wedge stones; two have fallen, the rest still holds
        a, b = math.pi * i / n, math.pi * (i + 1.0) / n
        if i in (2,): continue
        q = 1.0 + .05 * (i % 2); P = lambda t, r, z: (math.cos(t) * r, foot + math.sin(t) * r * 1.0, z); z = .5 + .04 * (i % 2); R = r1 * (q if i != 4 else 1.09) - (.35 if i == 1 else 0); s = ('stoneDim', 'shade', 'stoneDim', 'stone')[i % 4]
        k.quad(P(b, r0, z), P(a, r0, z), P(a, R, z), P(b, R, z), s, STONE); k.quad(P(a, r0, -z), P(b, r0, -z), P(b, R, -z), P(a, R, -z), s, STONE); k.quad(P(b, R, z), P(a, R, z), P(a, R, -z), P(b, R, -z), s, STONE); k.quad(P(a, r0, z), P(b, r0, z), P(b, r0, -z), P(a, r0, -z), s, STONE); k.quad(P(a, r0, -z), P(a, R, -z), P(a, R, z), P(a, r0, z), s, STONE); k.quad(P(b, r0, z), P(b, R, z), P(b, R, -z), P(b, r0, -z), s, STONE)
    k.box(-2.55, 0, .9, .8, 4.0, 4.75, 'shade', RUBBLE, inset=.08, cut=.12); k.box(-1.3, 0, 1.3, .76, 4.72, 5.1, 'stoneDim', STONE, cut=.12)
    for x, z, y, w in ((1.5, 1.7, 25, .95), (3.6, .7, 60, .8), (3.3, -1.0, 10, .55)): k.at(x + .6, -.2, z, y, 8, 14).__enter__(); k.box(0, 0, w, .8, 0, w * .75, 'stoneDim' if x < 3.5 else 'shade', STONE, cut=.13); k.M = Matrix()
    f = lambda u, y: (V(u, y, .56), V(0, 0, 1)); b = lambda u, y: (V(u, y, -.56), V(0, 0, -1)); k.ivy(f, -2.3, 4.7, 3.4, .95, 1.5, size=.27); k.ivy(b, -1.6, 4.8, 1.6, .8, 1.4, size=.27); k.ivy(b, 2.4, 2.9, 2.4, .8, 1.4, size=.27)
def stump(k):
    n = 11; prof = [(.95, -.25), (.62, .12), (.5, .42), (.52, .66)]; R = lambda i, j: prof[j][0] * (1 + (.26 if j == 0 else .13 if j == 1 else .05) * math.sin(i * math.tau / n * 4 + .6) + .04 * math.sin(i * 2.9)); P = lambda i, j: V(math.sin(i % n / n * math.tau) * R(i % n, j), prof[j][1] + (.09 * math.sin(i % n * 1.1) if j == 3 else 0), math.cos(i % n / n * math.tau) * R(i % n, j))
    for i in range(n):
        for j in range(3): q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; k.face(q, 'woodDark', PLANKS, [V(p.x, .15, p.z).normalized() for p in q], [((i + t) * .33, y) for t, y in ((0, prof[j][1]), (1, prof[j][1]), (1, prof[j + 1][1]), (0, prof[j + 1][1]))])
        a, b = P(i, 3), P(i + 1, 3); c = V(0, .62, 0); k.face([a, b, b.lerp(c, .16), a.lerp(c, .16)], 'wood', PLAIN); k.face([a.lerp(c, .16), b.lerp(c, .16), b.lerp(c, .55), a.lerp(c, .55)], 'woodPale', PLAIN); k.face([a.lerp(c, .55), b.lerp(c, .55), c], 'sand', PLAIN)
    for t in range(3): a = (.4, 2.5, 4.4)[t]; d = V(math.sin(a), 0, math.cos(a)); k.rod(d * .55 + V(0, .1, 0), d * 1.25 + V(0, -.12, 0), .16, 'woodDark', PLANKS, 6, .05)
    for a, y in ((1.2, .3), (1.55, .42), (1.0, .46)): d = V(math.sin(a), 0, math.cos(a)); k.at(*(d * .5 + V(0, y, 0)), math.degrees(a)).__enter__(); k.turn(0, 0, [(.0, -.03), (.17, .0), (.15, .04), (0, .06)], 8, 'cream', PLAIN); k.M = Matrix()
    k.rod((.12, .6, .05), (.2, .95, .1), .03, 'leaf', PLAIN, 4); [k.face([(.2, .93, .1), (.2 + math.cos(a) * .2, 1.0, .1 + math.sin(a) * .2), (.2 + math.cos(a + .7) * .14, 1.1, .1 + math.sin(a + .7) * .14)][::d], 'leaf', PLAIN, [(0, 1, 0)] * 3) for a in (0, 2, 4) for d in (1, -1)]
fresh()
for i, (f, m) in enumerate(((haystack, 0), (fence, .25), (cart, .06), (trough, .3), (woodpile, .15), (signpost, .15), (wallRuin, .42), (ruinArch, .36), (stump, .3))):
    k = Ruin(grid=2.5, seed=20 + i); f(k); k.M = Matrix(); i and k.cull([[(-9, -.02, 9), (9, -.02, 9), (9, -.02, -9), (-9, -.02, -9)]]); k.age(lambda p, n: m + .4 * noise.noise(p * .8 + V(i, 0, 0)) + .3 * max(0, n.y) * (m > .2) + .4 * max(0, .35 - p.y) * (m > 0), keep=('ivy', 'leaf', 'iron', 'rope', 'sea', 'gold', 'saffron', 'cream', 'sand', 'woodPale') if m < .4 else ('ivy', 'leaf')); k.save(f.__name__, reach=1.6, floor=0)
write('props')
