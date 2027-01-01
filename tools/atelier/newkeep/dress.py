# KEEPDRESS: what a hundred years under the sea left in the halls of the new Drowned Keep, on top of halls.py. One big thing per hall nobody forgets, and along the walls everything the tide carried in.
#   python3 tools/atelier/newkeep/build.py dress       -> hallsDress.glb and thingsDress.json, with light and shade of their own. halls.glb stays as it was. Switch: keepDress
# Rules: the floor one fights on stays free (only flat things there), nothing stands in a doorway (free() asks the ways themselves), whatever is higher than a knee is solid (k.block).
from halls import *
def free(k, x, z, pad=1.0):
    p = k.M @ Vector((x, 0, z))
    for w in WAYS:
        d, h = near(w['line'], p.x, p.z)
        if d < w['w'] / 2 + pad and abs(h - p.y) < 4.5: return False
    return True
def walled(k, x, y, z, half):          # is there really wall up here, all along, or a door, the Captain's window, the big gate?
    s = BY[k.name]; ax = 1 if abs(k.M_w[0]) > .5 else 0
    for i in range(7):
        t = -half - .3 + (2 * half + .6) * i / 6; p = k.M @ Vector((x + t * k.M_w[0], y, z + t * k.M_w[1]))
        for w in WAYS:
            d, h = near(w['line'], p.x, p.z)
            if d < w['w'] / 2 + .75 and h - .5 < p.y < h + w['roof'] + 1.0: return False
        if s.get('hole') and p.x < s['hole']['x'] + 1.5 and s['hole']['z'][0] - 1 < p.z < s['hole']['z'][1] + 1: return False
        if k.name == 'seaGate' and p.x < s['box'][0] + 1.5 and abs(p.z - s['c'][1]) < 4.8: return False
    return True
# ---------- the small things ----------
def weed(k, x, y, z, long, wide=.16, yaw=0, slot='ivy', lean=.0):          # one blade of kelp that hangs down a wall (looks along +z)
    n = max(3, round(long / .45)); ph = k.rnd(0, 6)
    with k.at(x, y, z, yaw):
        P = lambda i, s: Vector((s * wide * (1 - .75 * (i / n) ** 2) * (.8 + .35 * math.sin(i * 2.2 + ph)) + .13 * math.sin(i * .9 + ph) + lean * i / n, -long * i / n, .07 + .07 * math.sin(i * 1.3 + ph) + .05 * abs(s)))
        for i in range(n):
            for s in (-1, 1): q = [P(i + 1, 0), P(i + 1, 1), P(i, 1), P(i, 0)] if s > 0 else [P(i + 1, -1), P(i + 1, 0), P(i, 0), P(i, -1)]; no = [(s * .45, .2, 1)] * 4; k.face(q, slot, PLAIN, no, moss=0); k.face(q[::-1], slot, PLAIN, [(-s * .3, .2, .8)] * 4, moss=0)
def curtain(k, x, y, z, w, long, yaw=0, slots=('ivy', 'moss', 'teal', 'leaf'), n=None):          # a whole beard of it from a ledge
    with k.at(x, y, z, yaw):
        n = n or round(w / .26)
        for i in range(n): u = -w / 2 + w * (i + .5 * k.rnd()) / n; e = 1 - (2 * u / w) ** 2; weed(k, u, .04, .04 + .10 * k.rnd(), long * (.25 + .75 * k.rnd()) * (.45 + .55 * max(0, e)), k.rnd(.09, .17), k.rnd(-14, 14), k.pick(slots))
        for i in range(max(2, n // 3)): k.boulder(-w / 2 + w * (i + .5) / max(2, n // 3), .05, .05, k.rnd(.16, .3), 'moss', PLAIN, .55)
def coral(k, x, z, s=1.0, slot='coral', y=0, kind=None):
    kind = kind if kind is not None else k.r.randrange(3)
    with k.at(x, y, z, k.rnd(0, 360)):
        if kind == 0:          # a bush of round arms
            for i in range(6):
                a = i * 2.4; l = s * k.rnd(.45, .8); t = .35 + .1 * (i % 3); b = V(math.sin(a) * t * l, l * .62, math.cos(a) * t * l); k.rod((math.sin(a) * .08 * s, -.05, math.cos(a) * .08 * s), b, .085 * s, slot, PLAIN, 5, .06 * s)
                for e in (-1, 1): c = b + V(math.sin(a + e * .9) * .24 * s, .30 * s * k.rnd(.7, 1.2), math.cos(a + e * .9) * .24 * s); k.rod(b, c, .06 * s, slot, PLAIN, 5, .045 * s); k.boulder(c.x, c.y, c.z, .068 * s, 'cream', PLAIN, 1, 1)
        elif kind == 1:          # a fan
            for i in range(9): a = (i / 8 - .5) * 2.1; l = s * (1.0 - .22 * abs(a)) * k.rnd(.85, 1.05); m = V(math.sin(a) * l * .5, math.cos(a) * l * .52, .05 * s); k.rod((0, -.04, 0), m, .05 * s, slot, PLAIN, 4, .035 * s); k.rod(m, (math.sin(a * 1.12) * l, math.cos(a * 1.12) * l, .0), .035 * s, slot, PLAIN, 4, .018 * s)
            for r_ in (.45, .7, .9):
                for i in range(8): a, b = [(q / 8 - .5) * 2.0 for q in (i, i + 1)]; k.rod((math.sin(a) * r_ * s, math.cos(a) * r_ * s * .98, .02), (math.sin(b) * r_ * s, math.cos(b) * r_ * s * .98, .02), .018 * s, slot, PLAIN, 3)
        else:          # tubes
            for i in range(6): a = i * 2.4; d = .26 * s * math.sqrt(i / 6); h = s * k.rnd(.35, .85); r_ = s * k.rnd(.09, .14); k.turn(math.sin(a) * d, math.cos(a) * d, [(r_ * .7, -.05), (r_ * .8, h * .5), (r_ * 1.12, h), (r_ * .8, h + .02), (r_ * .6, h * .8), (0, h * .8)], 7, slot, PLAIN)
def shell(k, x, z, s=.3, slot='cream', y=0):          # a big fan shell, half open to the sky
    with k.at(x, y + .02, z, k.rnd(0, 360), -28):
        n = 9; P = lambda i, r_: V(math.sin((i / n - .5) * 2.7) * r_ * s, .16 * s * math.sin(r_ * 2.6) + (.05 * s if i % 2 else 0), math.cos((i / n - .5) * 2.7) * r_ * s - .4 * s)
        for i in range(n):
            for a, b in ((.12, .6), (.6, 1.1)): q = [P(i, a), P(i, b), P(i + 1, b), P(i + 1, a)]; sl = slot if i % 2 else 'rose'; k.face(q, sl, PLAIN); k.face(q[::-1], sl, PLAIN)
def star(k, x, z, s=.22, slot='coral', y=.0):
    with k.at(x, y, z, k.rnd(0, 72)):
        for i in range(5): a = i / 5 * math.tau; P = lambda t, r_, h: (math.sin(t) * r_ * s, h * s, math.cos(t) * r_ * s); k.face([P(a, 1, .04), (0, .30 * s, 0), P(a - .63, .42, .04)], slot, PLAIN); k.face([P(a, 1, .04), P(a + .63, .42, .04), (0, .30 * s, 0)], slot, PLAIN)
def sand(k, x, z, rx, rz, h=.32, yaw=0):          # silt the sea has left: a flat drift, thickest in the middle
    with k.at(x, 0, z, yaw):
        n = 16; ph = k.rnd(0, 6); R_ = lambda a: 1 + .16 * math.sin(a * 3 + ph) + .09 * math.sin(a * 5 + ph * 2); P = lambda a, t: V(math.sin(a) * rx * t * R_(a), .014 + h * (1 - t * t) ** 1.4 * (1 + .12 * math.sin(a * 4 + ph)), math.cos(a) * rz * t * R_(a)); T = (0, .35, .65, .85, 1)
        for i in range(n):
            a, b = i / n * math.tau, (i + 1) / n * math.tau
            for t0, t1 in zip(T, T[1:]):
                q = [P(a, t1), P(b, t1), P(b, t0), P(a, t0)] if t0 else [P(a, t1), P(b, t1), P(0, 0)]; no = [(v.x / rx * h * 1.1, 1, v.z / rz * h * 1.1) for v in q]; k.face(q, 'sand', PLAIN, no, [(v.x, v.z) for v in q], moss=0)
def anchor(k, h=3.4, slot='iron'):          # stands on its arms, looks along +z
    k.rod((0, .1, 0), (0, h, 0), .15 * h / 3.4, slot, PLAIN, 6); a = h * .42; pts = [V(math.sin(t) * a, a * .98 - math.cos(t) * a * .98 + .05, 0) for t in [(-1.25 + 2.5 * i / 10) for i in range(11)]]; [k.rod(p, q, .16 * h / 3.4, slot, PLAIN, 6) for p, q in zip(pts, pts[1:])]
    for s in (-1, 1): p = pts[0] if s < 0 else pts[-1]; k.face([p + V(0, .42, .24), p + V(-s * .34, -.05, 0) * 1.2, p + V(0, .42, -.24)][::s], slot, PLAIN); k.face([p + V(0, .42, .24), p + V(-s * .34, -.05, 0) * 1.2, p + V(0, .42, -.24)][::-s], slot, PLAIN)
    k.box(0, 0, h * .56, .22, h * .82, h * .82 + .22, 'woodDark', PLANKS, cut=.05); n = 10; [k.rod((math.sin(i / n * math.tau) * .26, h + .22 + math.cos(i / n * math.tau) * .26, 0), (math.sin((i + 1) / n * math.tau) * .26, h + .22 + math.cos((i + 1) / n * math.tau) * .26, 0), .06, slot, PLAIN, 5) for i in range(n)]
def coil(k, x, z, r=.45, rows=3, y=0):
    for j in range(rows):
        q = r * (1 - .08 * j); n = 14; [k.rod((x + math.sin(i / n * math.tau) * q, y + .07 + j * .12, z + math.cos(i / n * math.tau) * q), (x + math.sin((i + 1) / n * math.tau) * q, y + .07 + j * .12, z + math.cos((i + 1) / n * math.tau) * q), .065, 'rope', PLAIN, 5) for i in range(n)]
def pillar(k, x, z, h=2.2, r=.55, yaw=0, fallen=2):          # a broken pillar: its stump, and drums that rolled off
    k.box(x, z, r * 2.6, r * 2.6, 0, .4, 'deep', cut=.1); k.turn(x, z, [(r * 1.15, .4), (r * 1.1, .55), (r, .7), (r * .98, h - .2), (r * .9, h), (r * .4, h + .16), (0, h + .05)], 10, 'shade', STONE, sharp=30); k.block(x, z, r + .35, h)
    for i in range(fallen):
        a = yaw * DEG + i * .5; d = 1.25 + i * 1.15; px, pz = x + math.sin(a) * d, z + math.cos(a) * d
        if not free(k, px, pz): continue
        with k.at(px, r * .92, pz, yaw + k.rnd(-25, 25), 0, 90): k.turn(0, 0, [(0, -.42), (r * .94, -.42), (r * .98, -.3), (r * .98, .3), (r * .94, .42), (0, .42)], 10, k.pick(('shade', 'stoneDim', 'slate')), STONE, sharp=30)
        k.block(px, pz, r, r * 1.8)
def net(k, w, h, z=.12, slot='rope', holes=.1):          # hangs in a bow between two points at the height 0, looks along +z
    nu, nv = max(4, round(w / .42)), max(3, round(h / .42)); P = lambda i, j: V((i / nu - .5) * w, -.55 * math.sin(i / nu * math.pi) - h * j / nv * (.75 + .25 * math.sin(i * 1.7)), z + .10 * math.sin(i * 1.1 + j * .8))
    for i in range(nu + 1):
        for j in range(nv + 1):
            if i < nu and k.rnd() > holes: k.rod(P(i, j), P(i + 1, j), .045 if j == 0 else .018, slot, PLAIN, 3)
            if j < nv and k.rnd() > holes: k.rod(P(i, j), P(i, j + 1), .018, slot, PLAIN, 3)
    for i in range(0, nu + 1, 2): p = P(i, 0); k.boulder(p.x, p.y, p.z + .05, .13, k.pick(('rose', 'saffron', 'cream')), PLAIN, 1, 1)
def coins(k, x, z, r=.6, h=.35, y=0):
    k.turn(x, z, [(r, y), (r * .8, y + h * .35), (r * .5, y + h * .75), (r * .2, y + h), (0, y + h * 1.03)], 11, 'gold', PLAIN, sharp=80, wobble=.03)
    for i in range(round(r * 22)): a = k.rnd(0, 6.28); d = r * k.rnd(.75, 1.45); k.at(x + math.sin(a) * d, y + .02, z + math.cos(a) * d, k.rnd(0, 90), k.rnd(-14, 14)).__enter__(); k.turn(0, 0, [(.09, -.01), (.09, .025), (0, .025)], 7, 'gold', PLAIN); k.M = k.home.m0
def chestbox(k, x, z, yaw=0, s=1.0, open_=True):
    with k.at(x, 0, z, yaw, 0, 0, s):
        k.box(0, 0, 1.3, .8, 0, .62, 'wood', PLANKS, cut=.05); [k.box(e * .45, 0, .13, .86, 0, .65, 'iron', PLAIN, cut=.03) for e in (-1, 1)]
        with k.at(0, .62, -.4, 0, -68 if open_ else 0):
            n = 6; P = lambda i: (.36 * math.sin(i / n * math.pi), .42 - .42 * math.cos(i / n * math.pi)); [k.quad(*[(u, a[0], a[1]) for u, a in ((-.65, P(i)), (.65, P(i)), (.65, P(i + 1)), (-.65, P(i + 1)))][::-1], 'wood' if i % 2 else 'woodPale', PLANKS) or k.quad(*[(u, a[0] - .05, a[1]) for u, a in ((-.65, P(i)), (.65, P(i)), (.65, P(i + 1)), (-.65, P(i + 1)))], 'woodDark', PLANKS) for i in range(n)]
        if open_: k.turn(0, 0, [(.5, .5), (.3, .74), (0, .8)], 9, 'gold', PLAIN, sharp=80)
    k.block(x, z, .75 * s, 1.0)
def foot(k, hx, hz, seed=0, colors=('coral', 'rose', 'saffron'), dry=False):          # along all four walls: drifts of sand, stones, and life in the corners of it. hx, hz = where the walls stand
    for sx, sz, l in ((-1, 0, hz), (1, 0, hz), (0, -1, hx), (0, 1, hx)):
        t = -l + 1.6
        while t < l - 1.2:
            x, z = (sx * (hx - .7), t) if sx else (t, sz * (hz - .7)); step = k.rnd(1.7, 3.4); q = k.rnd()
            if free(k, x, z, 1.1):
                if q < .34: sand(k, x, z, k.rnd(1.0, 1.7) if not sx else k.rnd(.6, .9), k.rnd(.6, .9) if not sx else k.rnd(1.0, 1.7), k.rnd(.14, .30))
                if q < .16 and not dry: coral(k, x, z, k.rnd(.6, 1.05), k.pick(colors), .1)
                elif q < .30: shell(k, x, z, k.rnd(.25, .42), k.pick(('cream', 'saffron')), .22); star(k, x + .5 * (0 if sx else 1), z + .5 * (1 if sx else 0), k.rnd(.16, .26), k.pick(('coral', 'saffron')), .06)
                elif .34 <= q < .56: k.rubble(x, z, k.rnd(.5, .9), 5)
                elif .56 <= q < .66 and not dry: coral(k, x, z, k.rnd(.5, .8), k.pick(colors))
            t += step
def beards(k, hx, hz, y, share=.45, long=(1.0, 2.6), slots=('ivy', 'moss', 'teal', 'leaf'), z=.36):          # kelp from the ledge that runs round a hall
    for sx, sz, l, yaw in ((-1, 0, hz, 90), (1, 0, hz, -90), (0, -1, hx, 0), (0, 1, hx, 180)):
        t = -l + 1.5
        while t < l - 1.2:
            w = k.rnd(.9, 2.6)
            px, pz = (sx * (hx - z), t) if sx else (t, sz * (hz - z)); k.M_w = (0, 1) if sx else (1, 0)
            if k.rnd() < share and walled(k, px, y, pz, w / 2): curtain(k, px, y, pz, w, k.rnd(*long), yaw, slots)
            t += w + k.rnd(.6, 2.2)
def puddle(k, x, z, rx, rz, yaw=0):          # still water on the floor: the game draws it (js/kit/deep/life.js), with the fires of the hall in it
    p = k.M @ Vector((x, 0, z)); a = math.radians(yaw) + math.atan2(-(k.M.to_3x3() @ Vector((1, 0, 0))).z, (k.M.to_3x3() @ Vector((1, 0, 0))).x); k.puddles = getattr(k, 'puddles', []) + [[k.name, round(p.x, 2), round(p.y, 2), round(p.z, 2), rx, rz, round(a, 2), round(k.rnd(0, 6.28), 2)]]
# which blind arches are windows after all, and what stands behind them: the evening above the sea, green deep water below. Never in a wall toward the shaft
LIT = dict(toll=(.34, .62, 'dusk'), drying=(.40, .62, 'dusk'), lock=(.30, .55, 'dusk'), table=(.34, .45, 'dusk'), end=(.42, .50, 'abyss'), chapel=(0, .40, 'abyss'), seaGate=(.4, .5, 'dusk'))
WR = random.Random(77)
def glassy(k, c, y, w, h, z, t):
    if k.name not in LIT or .62 <= t < .8: return None          # .62 to .8: that one is walled up
    low, high, tone = LIT[k.name]; p = k.M @ Vector((c, y, z)); n = k.M.to_3x3() @ Vector((0, 0, 1)); s = BY[k.name]
    if (SX - p.x) * -n.x + (SZ - p.z) * -n.z > 0 and hyp(SX - p.x, SZ - p.z) < R + 12: return None
    return tone if WR.random() < (high if y - s['y'] > s['roof'] * .45 else low) else None
Keep.glassy = staticmethod(glassy)
# ---------- hall by hall ----------
def toll(k):          # the great anchor that broke in through nothing and was never paid for
    k.part('toll')
    with k.hall('toll'):
        foot(k, 15, 12.5); beards(k, 15, 12.5, 5.72, .4)
        with k.at(-12.6, .15, -1.2, 64, 0, 16): anchor(k, 5.2)
        for o in (-1.4, 0, 1.4): k.block(-12.8, -1.2 + o, .9, 3)
        k.chain((-11.6, 5.0, -1.6), (-14.6, 9.0, 1.4), .13, sag=.8); k.chain((-12.4, .14, 1.4), (-9.8, .14, 4.4), .13); coil(k, -12.9, 3.4, .6, 4); k.block(-12.9, 3.4, .6, .5)
        # what travelers had to leave behind, a heap as tall as a man
        with k.at(12.6, 0, 6.6): 
            k.crate(0, 0, 1.2, 14); k.crate(-1.2, .6, .9, -22); k.crate(.1, .1, .8, 48, 1.2); k.crate(.4, 1.3, 1.0, 5)
        k.block(12.6, 6.9, 1.4, 1.8); k.block(11.4, 7.2, .8, .9)
        for x, z, a in ((11.0, 8.8, 0), (13.6, 8.9, 0)): k.at(x, 0, z).__enter__(); sack(k, .4, .9, k.pick(('cream', 'sand'))); k.M = k.home.m0; k.block(x, z, .5, .8)
        chestbox(k, 10.4, -9.9, 20); coins(k, 9.2, -9.4, .5, .28)
        pillar(k, 12.9, -11.2, 1.8, .55, -60, 1)
        for x, z, a, b in ((-1.6, 1.4, 3.2, 1.9), (-9.6, 7.0, 2.0, 1.5), (7.8, 3.6, 1.7, 2.2), (2.6, -7.6, 2.4, 1.3), (-10.4, -7.4, 1.6, 2.2)): puddle(k, x, z, a, b)
def drying(k):          # a fishing boat, hung up to dry under the beams and forgotten there
    k.part('drying')
    with k.hall('drying'):
        foot(k, 15, 12.5, colors=('saffron', 'coral', 'cream'), dry=False); beards(k, 15, 12.5, 5.72, .3, slots=('moss', 'ivy', 'teal'))
        with k.at(3.4, 6.3, 5.4, 78, 4, 9):
            m = 10; L = 7.6; B = lambda t: 1.35 * math.sin(max(.03, min(.97, t)) * math.pi) ** .55; Yk = lambda t: .55 * abs(t * 2 - 1) ** 2.4
            for i in range(m):
                a, b = i / m, (i + 1) / m; za, zb = L * (a - .5), L * (b - .5)
                for sg in (-1, 1):
                    R0 = [V(0, Yk(a), za), V(sg * B(a) * .55, Yk(a) + .22, za), V(sg * B(a) * .92, Yk(a) + .62, za), V(sg * B(a), Yk(a) + 1.15, za)]; R1 = [V(0, Yk(b), zb), V(sg * B(b) * .55, Yk(b) + .22, zb), V(sg * B(b) * .92, Yk(b) + .62, zb), V(sg * B(b), Yk(b) + 1.15, zb)]
                    for j in range(3): q = [R0[j], R1[j], R1[j + 1], R0[j + 1]]; sl = ('teal', 'cream', 'teal')[j] if i not in (0, m - 1) else 'teal'; q = q if sg > 0 else q[::-1]; k.face(q[::-1], sl, PLANKS); k.face(q, 'wood', PLANKS)
                    k.rod(R0[3], R1[3], .08, 'woodDark', PLANKS, 5)
                if i % 3 == 1: k.box(0, za, B(a) * 1.85, .4, Yk(a) + .72, Yk(a) + .82, 'woodPale', PLANKS, cut=.03)
            k.rod((0, -.05, -L * .42), (0, -.05, L * .42), .10, 'woodDark', PLANKS, 5)
            for zz in (-2.6, 2.6): [k.rod((sg * B(zz / L + .5), 1.3, zz), (sg * .25, 3.6, zz), .05, 'rope', PLAIN, 5) for sg in (-1, 1)]; n = 9; [k.rod((math.cos(math.pi * (1 + i / n)) * 1.42, .55 + math.sin(math.pi * (1 + i / n)) * .72, zz), (math.cos(math.pi * (1 + (i + 1) / n)) * 1.42, .55 + math.sin(math.pi * (1 + (i + 1) / n)) * .72, zz), .05, 'rope', PLAIN, 5) for i in range(n)]
            for x in (-.35, .3): k.rod((x, .95, -3.0), (x * 1.6, 1.25, 3.4), .05, 'woodPale', PLANKS, 5)
            curtain(k, 0, -.02, 0, 3.6, 1.1, 90, ('ivy', 'moss'), 9)
        for x, yaw, z in ((-14.5, 90, 7.6), (14.5, -90, -7.2)):
            with k.at(x, 5.2, z, yaw): net(k, 4.6, 2.4)
        with k.at(-10.6, 5.1, -12.1, 0): net(k, 4.2, 2.6)
        for x, z, yaw, r_ in ((-9.6, -11.9, 0, 11), (-8.9, -11.95, 0, 8)): k.at(x, 0, z, yaw, -7, r_).__enter__(); k.rod((0, 0, 0), (0, 3.4, 0), .06, 'woodPale', PLANKS, 5); k.box(0, 0, .34, .07, 3.2, 4.3, 'teal', PLANKS, cut=.03); k.M = k.home.m0          # oars
        for i, (x, z) in enumerate(((12.9, 7.8), (13.4, 6.6), (12.6, 9.0))):          # fish traps
            with k.at(x, .42 if i < 2 else .42, z, 30 + i * 40, 0, 90 if i % 2 else 0):
                for a in range(8): t = a / 8 * math.tau; k.rod((math.sin(t) * .38, -.42, math.cos(t) * .38), (math.sin(t) * .30, .55, math.cos(t) * .30), .025, 'woodPale', PLAIN, 3)
                for h in (-.4, 0, .5): n = 9; [k.rod((math.sin(j / n * math.tau) * .37, h, math.cos(j / n * math.tau) * .37), (math.sin((j + 1) / n * math.tau) * .37, h, math.cos((j + 1) / n * math.tau) * .37), .03, 'rope', PLAIN, 3) for j in range(n)]
            k.block(x, z, .5, .8)
        for x, z, a, b in ((-3.6, 4.4, 2.6, 1.6), (3.6, -3.4, 2.1, 1.5), (-10.2, 1.6, 1.7, 2.6), (10.4, 2.8, 1.5, 2.2), (.6, 9.8, 2.2, 1.0)): puddle(k, x, z, a, b)
def lock(k):          # the wheel's little brother broke off and leans on the wall, bearded with weed
    k.part('lock')
    with k.hall('lock'):
        foot(k, 15, 12.5, colors=('coral', 'rose', 'teal')); beards(k, 15, 12.5, 5.72, .6, (1.2, 3.2))
        with k.at(13.9, 2.25, 8.9, -90, 13):
            for i in range(18):
                a, b = i / 18 * math.tau, (i + 1) / 18 * math.tau; P = lambda r, t, d: (math.cos(t) * r, math.sin(t) * r, d)
                if i in (3, 4): continue
                k.quad(P(2.3, a, .16), P(2.3, b, .16), P(1.8, b, .16), P(1.8, a, .16), 'iron', PLAIN); k.quad(P(2.3, b, -.16), P(2.3, a, -.16), P(1.8, a, -.16), P(1.8, b, -.16), 'iron', PLAIN); k.quad(P(2.3, a, -.16), P(2.3, b, -.16), P(2.3, b, .16), P(2.3, a, .16), 'iron', PLAIN); k.quad(P(1.8, b, -.16), P(1.8, a, -.16), P(1.8, a, .16), P(1.8, b, .16), 'iron', PLAIN)
                if i % 2: k.at(*P(2.4, a, 0), 0, 0, math.degrees(a)).__enter__(); k.box(0, 0, .36, .3, -.16, .16, 'iron', PLAIN, cut=.04); k.M = k.home.m0 @ Matrix.Translation((13.9, 2.25, 8.9)) @ Matrix.Rotation(-math.pi / 2, 4, 'Y') @ Matrix.Rotation(13 * DEG, 4, 'X')
            for i in range(5): a = i / 5 * math.tau + .3; k.rod((0, 0, 0), (math.cos(a) * 1.9, math.sin(a) * 1.9, 0), .13, 'iron', PLAIN, 5)
            k.at(0, 0, 0, 0, 90).__enter__(); k.turn(0, 0, [(0, -.3), (.42, -.3), (.42, .3), (0, .3)], 10, 'iron', PLAIN)
        k.M = k.home.m0; [k.block(13.6, 8.9 + o, .8, 4) for o in (-1.6, -.5, .6, 1.7)]; curtain(k, 13.3, 3.7, 8.9, 2.6, 2.4, -90)
        for s in (-1, 1): curtain(k, s * 8.6, 5.8, -11.3, 3.6, 2.2, 0)          # over the water doors
        for a in (.5, 1.1, 1.9, 2.5): x, y = math.cos(a) * 3.5, 4.1 + math.sin(a) * 3.5; curtain(k, x, y, -6.95, .8, 1.5, 0, ('moss', 'ivy'), 4)
        k.crate(-13.2, 9.9, 1.0, 8); k.crate(-12.2, 10.6, .8, 30); k.crate(-13.1, 10.0, .7, -20, 1.0); k.block(-12.9, 10.2, 1.1, 1.6); coil(k, -13.4, -8.0, .5); chestbox(k, 13.2, -9.6, -110, .95, False)
        for x, z, a, b in ((0, -1.6, 3.6, 1.8), (-5.0, 5.8, 2.2, 1.6), (5.4, 3.0, 1.6, 2.6), (12.0, 2.6, 1.3, 2.4), (-12.4, -1.0, 1.4, 2.8)): puddle(k, x, z, a, b)
def table(k):          # over the Captain's table hangs what is left of his ship: her wheel with a hundred candles, and her torn sails under the ribs of the roof
    k.part('table'); k.name = 'table'
    with k.hall('table'):
        foot(k, 17.3, 17.3, colors=('coral', 'rose', 'saffron')); beards(k, 17.3, 17.3, 7.0, .45, (1.2, 3.4), z=.46)
        y = 9.6
        with k.at(0, y, -2.8):
            n = 28
            for i in range(n):
                a, b = i / n * math.tau, (i + 1) / n * math.tau; P = lambda r, t, h: (math.sin(t) * r, h, math.cos(t) * r); s = 'wood' if i % 4 else 'woodPale'
                k.quad(P(2.9, a, .16), P(2.9, b, .16), P(2.35, b, .16), P(2.35, a, .16), s, PLANKS); k.quad(P(2.35, a, -.16), P(2.35, b, -.16), P(2.9, b, -.16), P(2.9, a, -.16), 'woodDark', PLANKS); k.quad(P(2.9, a, -.16), P(2.9, b, -.16), P(2.9, b, .16), P(2.9, a, .16), 'gold' if i % 4 == 0 else s, PLANKS); k.quad(P(2.35, b, -.16), P(2.35, a, -.16), P(2.35, a, .16), P(2.35, b, .16), 'woodDark', PLANKS)
            for i in range(8): a = i / 8 * math.tau; k.rod((math.sin(a) * .4, 0, math.cos(a) * .4), (math.sin(a) * 3.7, 0, math.cos(a) * 3.7), .10, 'wood', PLANKS, 6); k.turn(math.sin(a) * 2.62, math.cos(a) * 2.62, [(.17, .16), (.2, .24), (.11, .25), (.10, .25 + .3 + .1 * (i % 3)), (0, .27 + .3 + .1 * (i % 3))], 7, 'cream', PLAIN); k.chain((math.sin(a) * 2.6, .2, math.cos(a) * 2.6), (0, 4.8, 0), .055) if i % 2 == 0 else None
            k.turn(0, 0, [(0, -.5), (.3, -.4), (.5, -.1), (.5, .2), (.3, .4), (0, .5)], 10, 'gold', PLAIN); k.chain((0, 4.8, 0), (0, 6.0, 0), .09)
            for i in (0, 3, 5): a = i / 8 * math.tau; k.fire(math.sin(a) * 2.62, .62, math.cos(a) * 2.62, .30, .55)
            for i in range(5): a = i * 1.3; curtain(k, math.sin(a) * 2.6, -.12, math.cos(a) * 2.6, .7, 1.2, math.degrees(a), ('ivy', 'moss'), 3)
        for x, z, w, yaw in ((9.5, -11.5, 6.0, 0), (10.0, 3.6, 5.2, 0)):          # sails
            with k.at(x, 12.6, z, yaw): 
                nu, nv = 8, 6; end = [k.rnd(.55, 1.0) for _ in range(nu + 1)]; P = lambda i, j: V((i / nu - .5) * w, -4.2 * j / nv * end[i] - .5 * math.sin(i / nu * math.pi), .55 * math.sin(j / nv * 2.2) * math.sin(i / nu * math.pi) + .12 * math.sin(i * 2.1 + j)); k.rod((-w / 2 - .4, .05, 0), (w / 2 + .4, .05, 0), .11, 'woodDark', PLANKS, 6)
                for i in range(nu):
                    for j in range(nv):
                        if (i * 7 + j * 5) % 23 == 0 and j: continue
                        q = [P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)]; sl = 'cream' if (i // 2) % 2 else 'rose'; k.face(q, sl, PLAIN); k.face(q[::-1], sl, PLAIN)
                for sg in (-1, 1): k.rod((sg * w * .42, .05, 0), (sg * w * .42, 2.2, 0), .04, 'rope', PLAIN, 4)
        for x, z, yaw in ((-15.0, -15.2, 40), (15.4, 14.9, -140), (15.2, -15.6, -40)): chestbox(k, x, z, yaw, 1.15); coins(k, x + (1.3 if x < 0 else -1.3), z, .7, .4)
        for i in range(4): x = -13.6 + i * 1.02; k.at(x, 0, -16.2).__enter__(); barrel(k, .46, 1.2, 'wood' if i % 2 else 'woodDark'); k.M = k.home.m0; k.block(x, -16.2, .6, 1.1)
        with k.at(-3.5, 6.9, -16.75, 0): net(k, 5.4, 2.2)
        for x, z, a, b in ((-12.8, 0, 2.2, 4.2), (-11.0, -12.0, 2.6, 1.7), (12.2, -9.2, 1.8, 2.8), (11.8, 4.4, 1.6, 1.9), (3.4, -13.2, 2.8, 1.2)): puddle(k, x, z, a, b)
def chapel(k):
    k.part('chapel'); k.name = 'chapel'
    with k.hall('chapel'):
        foot(k, 15, 12.5, colors=('coral', 'rose', 'saffron', 'teal')); beards(k, 15, 12.5, 5.72, .6, (1.2, 3.4))
        for i in range(16):          # candles that people still bring, on the floor along both side walls
            sg = -1 if i % 2 else 1; x, z = sg * (13.6 + k.rnd(-.3, .5)), -8.6 + (i // 2) * .42 * (1 + .2 * k.rnd())
            if free(k, x, z): h = k.rnd(.55, 1.0); k.turn(x, z, [(.13, 0), (.10, .1), (.09, h), (0, h + .02)], 7, 'cream', PLAIN)
        for sg, cx, cz in ((-1, 13.5, -4.5), (1, 13.5, -6.3)):          # the two fires stood on candles that `free` refuses there (too close to the stairs): they get thick ones of their own, at the pillar's foot
            for a, b, r, h, lit in ((0, 0, .17, .92, 1), (.34, .20, .14, .58, 1), (-.10, .36, .15, .34, 0)):
                x, z = sg * (cx + a), cz + b; k.turn(x, z, [(r + .05, 0), (r, .10), (r * .94, h), (0, h + .02)], 9, 'cream', PLAIN)
                if lit: k.fire(x, h, z, .26 if h > .8 else .2, .42 if h > .8 else .2)
        for x, z in ((-12.6, 10.4), (12.4, 10.2)): coral(k, x, z, 1.5, 'coral', 0, 1); coral(k, x + .8, z - .5, 1.1, 'rose', 0, 0); k.block(x, z, .8, 1)
def end(k):          # the great scales of the last toll: on one side everybody's gold, on the other one small boot
    k.part('end'); k.name = 'end'
    with k.hall('end'):
        foot(k, 20, 20, colors=('coral', 'rose', 'saffron')); beards(k, 20, 20, 8.7, .55, (1.6, 4.2), z=.6)
        with k.at(0, 11.4, 11.0, 10, 0, 8):
            k.rod((-6.2, 0, 0), (0, .35, 0), .20, 'coral', PLAIN, 8, .34); k.rod((0, .35, 0), (6.2, 0, 0), .34, 'coral', PLAIN, 8, .20); k.at(0, .3, 0, 0, 90).__enter__(); k.turn(0, 0, [(0, -.4), (.5, -.34), (.62, 0), (.5, .34), (0, .4)], 12, 'iron', PLAIN); k.M = k.home.m0 @ Matrix.Translation((0, 11.4, 11.0)) @ Matrix.Rotation(10 * DEG, 4, 'Y') @ Matrix.Rotation(8 * DEG, 4, 'Z')
            for sg in (-1, 1): k.boulder(sg * 6.2, 0, 0, .32, 'cream', PLAIN, 1, 1)
        k.chain((0, 11.8, 11.0), (0, 16.9, 11.0), .15); c, s_ = math.cos(10 * DEG), math.sin(10 * DEG); lift = 6.2 * math.sin(8 * DEG)
        for sg in (-1, 1):
            x, z, ty = sg * 6.12 * c, 11.0 - sg * 6.12 * s_, 11.4 + sg * lift; py = ty - 4.0
            for i in range(3): a = i / 3 * math.tau + .5; k.chain((x + math.sin(a) * 1.55, py, z + math.cos(a) * 1.55), (x, ty - .1, z), .06)
            k.turn(x, z, [(0, py - .5), (.8, py - .42), (1.5, py - .1), (1.7, py + .04), (1.62, py + .08), (1.4, py - .04), (.7, py - .3), (0, py - .36)], 18, 'coral', PLAIN, sharp=50)
            if sg < 0: k.turn(x, z, [(1.4, py - .02), (1.1, py + .42), (.6, py + .85), (.2, py + 1.0), (0, py + 1.02)], 14, 'gold', PLAIN, sharp=80); [k.rod((x + math.sin(q * 2.4) * .9, py + .5, z + math.cos(q * 2.4) * .9), (x + math.sin(q * 2.4) * 1.1, py + .62, z + math.cos(q * 2.4) * 1.1), .16, 'saffron', PLAIN, 7) for q in range(6)]
            else: k.box(x, z, .26, .34, py - .33, py + .28, 'woodDark', PLAIN, cut=.06); k.box(x, z + .2, .28, .56, py - .33, py - .12, 'woodDark', PLAIN, cut=.06)
            for i in range(3): a = i * 2.1; curtain(k, x + math.sin(a) * 1.55, py, z + math.cos(a) * 1.55, .6, 1.5, math.degrees(a), ('ivy', 'moss'), 3)
        for sg in (-1, 1): k.fire(sg * 6.0, 11.4 + sg * lift - 3.9, 11.0 - sg * 1.1, .34, .9)          # a flame in each pan, so one sees them from the door
        for x, z, r_ in ((-6.4, 17.6, 1.1), (6.6, 17.5, 1.3), (-3.2, 17.9, .7), (3.4, 18.0, .8)): coins(k, x, z, r_, .62 * r_ + .35); k.block(x, z, r_ * .8, 1)
        chestbox(k, -8.6, 17.2, 160, 1.3); chestbox(k, 9.0, 17.0, 200, 1.2)
        for x, z, yw in ((-14.4, 13.2, 30), (14.2, -14.0, 200)): pillar(k, x, z, k.rnd(2.2, 3.2), .8, yw, 2)
def small(k):          # the small places
    for id, hx, hz, y in (('seaGate', 8.5, 8, 6.6), ('cellar', 7.5, 6.5, 4.6), ('crypt', 8, 8, 4.0), ('cells', 6, 6, 4.6)):
        k.part(id); k.name = id
        with k.hall(id):
            foot(k, hx, hz)
            if id != 'cells': beards(k, hx, hz, y, .4, (.8, 2.0), z=.30)
# ---------- the passages: kelp under the vault, and at the foot of the walls what the water left. The middle stays free ----------
def ways(k):
    for s in WAYS:
        L = s['line']; w = s['w'] / 2; big = w > 2.2; k.part(s['id']); run = 0; due = {-1: k.rnd(1.5, 3), 1: k.rnd(2.5, 4.5)}; wet = 3.0; dress = s['id'] in ('wet1', 'wet2', 'Chap', 'altar', 'seaStair', 'final', 'behindWay')
        for a, b in zip(L, L[1:]):
            l = hyp(b[0] - a[0], b[1] - a[1])
            if l < .05: continue
            dx, dz = (b[0] - a[0]) / l, (b[1] - a[1]) / l; q = 0; rise = abs(b[2] - a[2]) / l
            while q < l:
                x, z, y = a[0] + dx * q, a[1] + dz * q, a[2] + (b[2] - a[2]) * q / l; here = run + q; q += .5
                if hyp(x - SX, z - SZ) < R + 1.2: continue
                room = lambda px, pz, py: any(lo - .4 < py < hi + .4 for lo, hi in others(px, pz, s, 0))          # another way or a hall opens there: nothing may hang in it
                if any(room(x + dx * t - dz * u, z + dz * t + dx * u, y + 1.5) for t in (-1.3, 0, 1.3) for u in (-w - .3, w + .3)): continue
                for sg in (-1, 1):
                    if here < due[sg]: continue
                    due[sg] = here + k.rnd(2.4, 5.2) * (.75 if dress else 1); px, pz = x - dz * sg * w, z + dx * sg * w; yaw = math.degrees(math.atan2(dz * sg, -dx * sg)); g = k.rnd()
                    if all(hyp(f[1].x - px, f[1].z - pz) > 1.7 for f in k.fires) and g < .72: curtain(k, px + dz * sg * .06, y + (3.5 if big else 2.95), pz - dx * sg * .06, k.rnd(.7, 1.5), k.rnd(.6, 1.7 if dress else 1.2), yaw, ('ivy', 'moss', 'teal', 'leaf') if dress else ('ivy', 'moss', 'leaf'))
                    fx, fz = px + dz * sg * .34, pz - dx * sg * .34
                    if g > .30 and rise < .5: coral(k, fx, fz, k.rnd(.34, .56), k.pick(('coral', 'rose', 'saffron', 'teal')), y) if g > .52 else shell(k, fx, fz, k.rnd(.2, .3), k.pick(('cream', 'saffron')), y + .04)
                    if g < .34 and rise < .1: star(k, fx, fz, k.rnd(.14, .2), k.pick(('coral', 'saffron')), y + .01)
                if rise < .01 and here > wet and l > 2.2 and 1.1 < q < l - 1.1:          # still water, only where the floor is level
                    wet = here + k.rnd(7, 11); puddle(k, x, z, .62 * w, 1.2, math.degrees(math.atan2(dx, dz))); k.puddles[-1][0] = s['id']; k.puddles[-1][2] = round(y, 2)
            run += l
# ---------- the shaft ----------
def clear(a, y0, y1, half=3):          # neither a stair nor a door anywhere between these heights, that far to both sides
    from shaft import surf_at, DOORS
    y = y0
    while y <= y1:
        if any(surf_at(a + q, y, 1.1) for q in (-half, 0, half)): return False
        y += 1.0
    return not any(abs((d[0] - a + 180) % 360 - 180) * DEG * R < d[2] / 2 + 2.6 + half * DEG * R * .5 and y0 < d[1] + 8 and y1 > d[1] - 1.2 for d in DOORS)
SHIP = (196, 20.4)          # where she came through the wall: angle, height. Between two of the eleven ropes. Her bowsprit ends above the fire on the Landing, five meters up
def ship(k):          # the flood drove a ship straight through the wall. Her bow still hangs over the shaft, and somebody keeps her lantern lit
    a, y = SHIP; x, z = around(a, R); k.part('shaft:mid')
    with k.at(x, y, z, -a, 8, 7, 1.15):          # +z = out into the shaft, a little nose down, leaning to one side
        L, m, rows = 7.4, 9, 5; T = lambda i: i / m; half = lambda t: 3.05 * (1 - max(0, t) ** 2.3) ** .72; keel = lambda t: -3.0 + 2.7 * t ** 2.6; deck = lambda t: 2.0 + 1.15 * t ** 1.7; Z = lambda t: -1.6 + (L + 1.6) * t
        def P(t, v): u = v ** .62; return V(half(t) * u * (1 - .12 * (1 - v)), keel(t) + (deck(t) - keel(t)) * v, Z(t) + .55 * t * v)
        for i in range(m):
            for j in range(rows):
                gone = (i, j) in ((3, 2), (4, 2), (5, 3)); slot = ('woodDark', 'wood', 'woodDark', 'teal', 'cream')[j]
                for sg in (-1, 1):
                    if gone and sg > 0: continue          # planks are missing on one side: one looks into her
                    q = [P(T(i), j / rows), P(T(i + 1), j / rows), P(T(i + 1), (j + 1) / rows), P(T(i), (j + 1) / rows)]; q = [V(p.x * sg, p.y, p.z) for p in q]; q = q if sg > 0 else q[::-1]; k.face(q[::-1], slot, PLANKS); k.face(q, 'woodDark', PLANKS)
            for sg in (-1, 1):
                for v, r_, sl in ((1, .15, 'wood'), (3 / rows, .10, 'woodPale')): p, q = P(T(i), v), P(T(i + 1), v); k.rod((p.x * sg, p.y, p.z), (q.x * sg, q.y, q.z), r_, sl, PLANKS, 5)
                if i % 2 and i < 8: p = P(T(i), 1); k.rod((p.x * sg, p.y, p.z), (p.x * sg, p.y + .85, p.z), .08, 'woodPale', PLANKS, 5); q = P(T(min(m, i + 2)), 1); (i < 6) and k.rod((p.x * sg, p.y + .85, p.z), (q.x * sg, q.y + .85, q.z), .07, 'wood', PLANKS, 5)
                for v in (.18, .4, .62): p = P(T(i), v); (i % 2 == 0) and k.rod((p.x * sg * .95, p.y, p.z), (P(T(i), v + .2).x * sg * .95, P(T(i), v + .2).y, p.z), .10, 'woodDark', PLANKS, 4)          # her ribs, seen through the hole
            p, q = P(T(i), 0), P(T(i + 1), 0); k.rod((0, p.y - .08, p.z), (0, q.y - .08, q.z), .17, 'woodDark', PLANKS, 6)
            if i < m - 1: d0, d1 = deck(T(i)) - .22, deck(T(i + 1)) - .22; h0, h1 = half(T(i)) * .97, half(T(i + 1)) * .97; k.quad((-h0, d0, Z(T(i))), (h0, d0, Z(T(i))), (h1, d1, Z(T(i + 1))), (-h1, d1, Z(T(i + 1))), 'woodPale', PLANKS); k.quad((-h1, d1, Z(T(i + 1))), (h1, d1, Z(T(i + 1))), (h0, d0, Z(T(i))), (-h0, d0, Z(T(i))), 'woodDark', PLANKS)
        tip = P(1, 1); stem = P(1, 0); k.rod((0, stem.y - .1, stem.z), (0, tip.y + .5, tip.z + .1), .2, 'wood', PLANKS, 6)
        end_ = V(0, tip.y + 2.3, tip.z + 4.2); k.rod((0, tip.y - .1, tip.z - 2.2), end_, .2, 'wood', PLANKS, 7, .09); mast = V(0, deck(.45) + 4.6, Z(.42)); k.rod((0, deck(.42) - .3, Z(.42)), mast, .24, 'wood', PLANKS, 8, .19); [k.box(math.sin(q * 2.1) * .12, Z(.42) + math.cos(q * 2.1) * .12, .16, .16, mast.y - .1, mast.y + .25 + .3 * (q % 2), 'woodPale', PLANKS, cut=.03) for q in range(3)]          # the mast broke off
        k.rod(mast, end_, .035, 'rope', PLAIN, 4); k.rod(mast, (2.2, deck(.2), Z(.12)), .03, 'rope', PLAIN, 4); k.rod(mast, (-2.2, deck(.2), Z(.12)), .03, 'rope', PLAIN, 4)
        n = 7; S_ = lambda u, v: mast + (end_ - mast) * (.10 + .80 * u) + V(.34 * math.sin(u * 5 + v * 2) * v, -v * (2.5 - 1.5 * abs(u - .35)) * (1 + .22 * math.sin(u * 23)), 0)          # what is left of her foresail
        for i in range(n):
            for j in range(4):
                if (i, j) in ((2, 3), (5, 3), (4, 2), (6, 2), (0, 3)): continue
                q = [S_(i / n, (j + 1) / 4), S_((i + 1) / n, (j + 1) / 4), S_((i + 1) / n, j / 4), S_(i / n, j / 4)]; sl = 'cream' if j % 2 else 'sand'; k.face(q, sl, PLAIN); k.face(q[::-1], sl, PLAIN)
        c = V(0, tip.y - .5, tip.z + 1.0); k.rod((0, tip.y + .75, tip.z + 1.4), c + V(0, .5, .4), .04, 'iron', PLAIN, 4)          # the lantern under the bowsprit
        with k.at(c.x, c.y - .5, c.z + .4): [k.box(math.cos(q * math.pi / 2 + .78) * .26, math.sin(q * math.pi / 2 + .78) * .26, .07, .07, .02, .72, 'iron', PLAIN, cut=.01) for q in range(4)]; k.box(0, 0, .6, .6, -.06, .06, 'iron', PLAIN, cut=.03); k.turn(0, 0, [(.42, .7), (.2, .95), (.05, 1.1), (0, 1.12)], 8, 'iron', PLAIN); k.fire(0, .22, 0, .42, 2.4)
        for sg, t in ((1, .74), (-1, .5)): p = P(t, .86); k.boulder(p.x * sg, p.y, p.z, .22, 'iron', PLAIN, 1, 1)
        p = P(.74, .86); Hall.chain(k, (p.x, p.y, p.z), (p.x + .6, p.y - 4.4, p.z + .1), .10)          # her anchor never reached the ground
        with k.at(p.x + .6, p.y - 7.0, p.z + .1, 24, 0, 6): anchor(k, 2.5)
        for t, v, sg, w_, l_ in ((.12, 1, -1, 1.3, 2.6), (.34, 1, -1, 1.5, 3.2), (.58, 1, -1, 1.0, 2.2), (.2, 1, 1, 1.4, 2.4), (.62, 1, 1, .9, 1.8)): p = P(t, v); curtain(k, (p.x + .1) * sg, p.y + .06, p.z, w_, l_, 90 * sg)
        for t in (.1, .32, .55, .76): p = P(t, 0); curtain(k, 0, p.y - .1, p.z, .5, k.rnd(1.6, 3.4), 90 if t > .3 else 0, n=5)
        for t, s_ in ((.16, 1.0), (.3, .7)): coral(k, (-1.5 if t < .2 else 1.7), Z(t), s_, 'coral' if t < .2 else 'rose', deck(t) - .2, 0 if t < .2 else 1)
    r_ = random.Random(4)          # the stones she pushed out: a rough ring where she came through
    for i in range(26):
        t = i / 26 * math.tau; ex, ey = math.cos(t) * 4.0, math.sin(t) * 3.5 - .5; q = a + ex / R / DEG; bx, bz = around(q, R - .35)
        with k.at(bx, y + ey, bz, -q + r_.uniform(-16, 16), r_.uniform(-14, 14), r_.uniform(-24, 24)): h = r_.uniform(.5, .95); k.box(0, 0, h * 1.5, r_.uniform(.9, 1.7), -h / 2, h / 2, r_.choice(('shade', 'deep', 'stoneDim', 'slate')), cut=.12, bottom=True)
def shaft(k):
    from shaft import STORY, DOORS
    m = k.mark(); f = len(k.fires); zone = lambda y: 'shaft:low' if y < -5 else 'shaft:mid' if y < 20 else 'shaft:high'; full = lambda a, y: abs((a - SHIP[0] + 180) % 360 - 180) < 15 and 9 < y < 29
    for j, (y, share, long, col) in enumerate(((STORY[1], .72, (1.6, 4.4), 1), (STORY[2], .62, (1.4, 4.6), 1), (STORY[3], .46, (1.0, 3.6), .4), (STORY[4], .30, (.9, 2.4), 0))):          # kelp from every ledge, thickest near the water
        a = 0
        while a < 360:
            w = k.rnd(1.2, 3.4); st = w / R / DEG
            if k.rnd() < share and clear(a + st / 2, y - long[1] - .8, y + 1.6, st / 2 + 1.5) and not full(a, y): k.part(zone(y - 1)); curtain(k, X(a + st / 2), y + .02, .52, w, k.rnd(*long), 0, ('ivy', 'moss', 'teal', 'leaf') if j < 2 else ('ivy', 'moss', 'leaf'))
            elif col and k.rnd() < .55 * col and clear(a + st / 2, y - .5, y + 2.0, st / 2 + 1): k.part(zone(y + 1)); coral(k, X(a + st / 2), .30, k.rnd(.7, 1.25), k.pick(('coral', 'rose', 'saffron')), y + .1)
            a += st + k.rnd(2, 7)
    for a, y, w, h in ((112, 21.5, 6.2, 3.6), (246, 20.6, 5.6, 4.2), (120, 1.8, 5.4, 3.2), (57, -13.5, 5.2, 3.0), (232, -8.0, 6.0, 4.4), (320, -10.4, 5.4, 3.6)):          # nets that were washed against the wall and stayed
        if clear(a, y - h - 1, y + 1, 9): 
            k.part(zone(y - 1))
            with k.at(X(a), y, .55): net(k, w, h)
    k.bend_in(m, f); ship(k)
def build(k):
    for f in (toll, drying, lock, table, chapel, end, small, ways): a = sum(len(q) - 2 for q in k.F); f(k); print('   dress', f.__name__, sum(len(q) - 2 for q in k.F) - a, flush=True)
