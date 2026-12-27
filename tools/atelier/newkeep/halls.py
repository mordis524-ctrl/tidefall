# The halls and passages of the new Drowned Keep, each with a face of its own, all in the stone of the shaft. Used by build.py.
#   In a hall the mason stands in its middle on the floor: x = to the side (clockwise around the shaft), z = toward the shaft, y = up. k.hall(id) does that.
#   Whatever a hero can't walk through goes into k.solid (part, x, z, r, height): the game reads it from things.json.
from plan import *
class Hall(Keep):
    def __init__(self, seed): super().__init__(seed); self.solid = []; self.pools = []; self.panes = []
    def hall(self, id): s = BY[id]; self.part(id); self.s = s; self.name = id; self.home = self.at(s['c'][0], s['y'], s['c'][1], -(s.get('turn') or 0)); self.home.m0 = Matrix.Translation((s['c'][0], s['y'], s['c'][1])) @ Matrix.Rotation(math.radians(-(s.get('turn') or 0)), 4, 'Y'); return self.home
    def block(self, x, z, r, tall=2.0): p = self.M @ Vector((x, 0, z)); self.solid.append([self.name, round(p.x, 2), round(p.z, 2), r, round(p.y, 2), tall])
    def pane(self, x, y, z, yaw, w, h, tone):          # a window with light behind it: (middle, the way it shines, size, color name in bake.py)
        n = self.M.to_3x3() @ Vector((math.sin(yaw * DEG), 0, math.cos(yaw * DEG))); self.panes.append((self.M @ Vector((x, y, z)), n, self.M.to_3x3() @ Vector((math.cos(yaw * DEG), 0, -math.sin(yaw * DEG))), w, h, tone))
    def pool(self, x0, x1, z0, z1, y=-.05): self.pools.append([self.name, [[round(v, 2) for v in ((self.M @ Vector((x, y, z))).x, (self.M @ Vector((x, y, z))).z)] for x, z in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))], round((self.M @ Vector((0, y, 0))).y, 2)])

    # a wide low arch from wall to wall that carries the ceiling, along x at z
    def span(self, half, spring, crown, top, z, wide=1.1, slot='shade', n=14, foot=0, trim='stoneDim'):
        h = wide / 2; Q = lambda t: (-math.cos(t) * half, spring + math.sin(t) ** .8 * (crown - spring)); P = [Q(i / n * math.pi) for i in range(n + 1)]
        for i in range(n):
            (x0, y0), (x1, y1) = P[i], P[i + 1]; sl = trim if i in (0, n // 2 - 1, n // 2, n - 1) else slot if i % 2 else 'slate' if slot == 'shade' else 'deep'
            self.quad((x0, y0, z - h), (x1, y1, z - h), (x1, y1, z + h), (x0, y0, z + h), sl, STONE, grid=9); up = lambda x, y: (x * (1 - .0), min(top, y + .75))
            for s in (1, -1):
                a, b, c, d = (x0, y0, z + s * h), (x1, y1, z + s * h), (*up(x1, y1), z + s * h), (*up(x0, y0), z + s * h); self.quad(*((a, b, c, d) if s > 0 else (b, a, d, c)), sl, STONE, grid=9)
                if top - y0 > .8 or top - y1 > .8: a, b = d, c; c, d = (x1, top, z + s * (h - .12)), (x0, top, z + s * (h - .12)); a = (a[0], a[1], z + s * (h - .12)); b = (b[0], b[1], z + s * (h - .12)); self.quad(*((a, b, c, d) if s > 0 else (b, a, d, c)), slot, STONE)
        for s in (-1, 1):          # its pillars on the walls
            self.box(s * (half - .3), z, .9, wide, foot, spring, slot, cut=.1); self.box(s * (half - .32), z, 1.2, wide + .3, foot, foot + .7, 'deep', cut=.12); self.box(s * (half - .4), z, 1.3, wide + .36, spring - .35, spring + .05, trim, cut=.09, bottom=True)
    def beams(self, half, y, z0, z1, step=2.4, r=.26, slot='wood'):          # wooden beams under a ceiling, along x
        n = round((z1 - z0) / step)
        for i in range(n + 1): z = z0 + (z1 - z0) * i / n; self.box(0, z, half * 2, r * 1.7, y - r * 2, y, slot if i % 2 else 'woodDark', PLANKS, cut=.05, bottom=True)
    def banner(self, x, y, z, w, h, slot, yaw=0, torn=.3, stripe=None):          # an old cloth on a pole, both sides, in waves
        with self.at(x, y, z, yaw):
            self.rod((-w / 2 - .2, .03, 0), (w / 2 + .2, .03, 0), .06, 'woodDark', PLAIN, 5); nu, nv = 5, 5; end = [1 - torn * self.rnd() for _ in range(nu + 1)]; ph = self.rnd(0, 6); P = lambda i, j: Vector(((i / nu - .5) * w, -h * j / nv * (end[i] if j == nv else 1), .10 * math.sin(i * 1.7 + ph) * (j / nv + .2)))
            for i in range(nu):
                for j in range(nv): s = stripe if stripe and i in (0, nu - 1) else slot; q = [P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)]; self.face(q, s, PLAIN); self.face(q[::-1], s, PLAIN)
    def chain(self, a, b, r=.07, slot='iron', sag=0):          # a heavy chain from point to point
        a, b = V(a), V(b); l = (b - a).length; n = max(2, round(l / (r * 5.5))); at = lambda t: a.lerp(b, t) - Vector((0, math.sin(t * math.pi) * sag, 0))
        for i in range(n):
            p, q = at(i / n), at((i + 1) / n); m = (p + q) / 2; d = (q - p).normalized(); s = d.cross(Vector((0, 1, 0)) if abs(d.y) < .9 else Vector((1, 0, 0))).normalized(); s = s if i % 2 else d.cross(s); e = r * 1.3; self.rod(p + s * e - d * r, q + s * e + d * r, r * .55, slot, PLAIN, 4); self.rod(p - s * e - d * r, q - s * e + d * r, r * .55, slot, PLAIN, 4)
    def walls(self, id, fn, y1=None, slot='shade', skip=()):
        s = BY[id]
        for i, e in enumerate(s['edges']):
            if i not in skip: self.room_wall(s, e, fn, y1, slot)
    def crate(self, x, z, s=.9, yaw=0, y=0, slot='wood'):
        with self.at(x, y, z, yaw):
            self.box(0, 0, s, s, 0, s, slot, PLANKS, cut=.03)
            for a in (-1, 1): self.box(a * s * .44, s * .5, .12, .05, 0, s, 'woodDark', PLAIN, cut=.01); self.box(a * s * .44, -s * .5, .12, .05, 0, s, 'woodDark', PLAIN, cut=.01)
            self.box(0, 0, s * 1.04, s * 1.04, s * .82, s * .92, 'woodDark', PLAIN, cut=.02, bottom=True)
    def rubble(self, x, z, r, n=7, slots=('shade', 'deep', 'stoneDim', 'slate')):
        for i in range(n):
            a = i * 2.4; d = r * math.sqrt(i / n); s = self.rnd(.35, .95) * (1.15 - .5 * d / r)
            with self.at(x + math.sin(a) * d, -.1, z + math.cos(a) * d, self.rnd(0, 90), self.rnd(-16, 16), self.rnd(-16, 16)): self.box(0, 0, s * 1.4, s, 0, s * .8, self.pick(slots), cut=.1)

def tiers(k, low=.56, slots=('shade', 'deep', 'shade', 'slate'), step=4.6, upper=True, broken=.3, plain=.15):          # the usual wall of a hall: tall blind arches, a ledge, small windows above
    def fn(k_, x0, x1, y0, y1):
        m = y0 + (y1 - y0) * low; k.arcade(x0, x1, y0, m, slots=slots, step=step, sill=.9, head=.8, depth=.6, broken=broken, plain=plain)
        if upper: k.arcade(x0, x1, m, y1, slots=slots[1:] + slots[:1], step=step / 2 if x1 - x0 > 3 else step, sill=.9, head=.9, depth=.5, broken=.6, plain=.35)
        else: k.quad((x0, m, 0), (x1, m, 0), (x1, y1, 0), (x0, y1, 0), slots[0], STONE); k.knobs(x0, x1, m + .4, y1 - .4, 0, round((x1 - x0) / 2.5))
        if x1 - x0 > .8: k.ledge(x0, x1, m + .12, .34, h=.42); k.box((x0 + x1) / 2, .12, x1 - x0, .34, y0, y0 + .5, 'deep', cut=.08)
    return fn
def plainwall(k, slot='shade', skin=RUBBLE, moss=None):
    def fn(k_, x0, x1, y0, y1): k.quad((x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0), slot, skin); k.knobs(x0, x1, y0 + .3, y1 - .3, 0, round((x1 - x0) * (y1 - y0) / 9)); k.box((x0 + x1) / 2, .1, x1 - x0, .3, y0, y0 + .4, 'deep', RUBBLE, cut=.08) if x1 - x0 > .4 else None
    return fn
def paving(slot='shade', other='slate', every=9, border='stoneDim', n=None): return lambda i, j: other if (i * 7 + j * 5) % every == 0 else slot
def shell(k, id, fn, roof='deep', roofskin=STONE, floor=None, y1=None, floorskin=STONE, step=2.5, slot='shade'):
    s = BY[id]; k.part(id); k.name = id; k.walls(id, fn, y1, slot); k.floor(s['poly'], s['y'], 'shade', floorskin, step, alt=floor or (lambda i, j: 'shade')); 
    if roof: k.roof(s['poly'], y1 or s['y'] + s['roof'], roof, roofskin)
def border(k, hx, hz, w=.9, slot='stoneDim', y=.012):          # a band of pale stone set into the floor
    for x0, x1, z0, z1 in ((-hx, hx, -hz, -hz + w), (-hx, hx, hz - w, hz), (-hx, -hx + w, -hz + w, hz - w), (hx - w, hx, -hz + w, hz - w)): k.quad((x0, y, z1), (x1, y, z1), (x1, y, z0), (x0, y, z0), slot, STONE, grid=2.6)

def toll(k):
    shell(k, 'toll', tiers(k)); 
    with k.hall('toll'):
        border(k, 12.6, 10.2)
        for z in (-6.6, .0, 6.6): k.span(15, 5.4, 9.2, 10, z)
        # the barrier: two gate posts with pointed caps, a painted beam that stands open, its counterweight
        for x in (-6, 6): k.box(x, -3, 1.3, 1.3, 0, 3.4, 'shade', cut=.12); k.box(x, -3, 1.6, 1.6, 0, .6, 'deep', cut=.12); k.box(x, -3, 1.66, 1.66, 3.1, 3.5, 'stoneDim', cut=.09, bottom=True); k.turn(x, -3, [(1.0, 3.5), (.62, 4.0), (0, 4.9)], 4, 'slate', TILES, a0=45, a1=405, sharp=10); k.cresset(x, 2.5, -2.34, 1.0, .9)
        with k.at(-5.6, 2.35, -3, 0, 0, 58):
            for i in range(9): k.box(.7 + i * 1.12, 0, 1.1, .26, -.15, .15, 'rose' if i % 2 else 'cream', PLANKS, cut=.03, bottom=True)
            k.box(-.9, 0, 1.4, .8, -.5, .5, 'iron', PLAIN, cut=.1, bottom=True); k.box(0, 0, .5, .5, -.3, .3, 'iron', PLAIN, cut=.08, bottom=True)
        # the toll house: a small stone booth with a counter, its shutter, a tiled roof and the sign with the coin
        with k.at(11.6, 0, -3.2, -90):
            k.box(0, -3.1, 5.2, 1.0, 0, 3.36, 'shade', cut=.1); k.box(0, -3.1, 5.5, 1.0, 0, .7, 'deep', cut=.12); k.box(0, -3.2, 5.6, .8, 3.3, 3.6, 'stoneDim', cut=.07, bottom=True)          # built right up to the wall: nobody gets behind it (the owner, Dec 26)
            k.box(0, -.9, 5.2, 3.6, 0, 3.5, 'shade', cut=.1); k.box(0, -.9, 5.5, 3.9, 0, .7, 'deep', cut=.12); k.bay(-2.4, 2.4, .75, 3.45, .93, (-.2, 1.25, 2.5, 1.55), .5, 'shade', reveal='slate', frame='stoneDim', fw=.24, fd=.12, sharp=.55); k.box(-.2, 1.25, 3.3, .8, 1.0, 1.2, 'woodPale', PLANKS, cut=.05, bottom=True)
            for s in (-1, 1): k.box(-.2 + s * 1.3, 1.1, .16, .6, .75, 1.0, 'woodDark', PLAIN, cut=.02, bottom=True)
            for i in range(5): k.box(-1.2 + i * .62, .62, .09, .09, 1.2, 2.5, 'iron', PLAIN, cut=.01)
            for i, (x, n) in enumerate(((-1.1, 4), (-.86, 2), (.5, 3), (.74, 6))): k.turn(x, 1.3, [(.10, 1.2), (.10, 1.2 + n * .05), (0, 1.2 + n * .05)], 8, 'gold', PLAIN)
            for s in (-1, 1):
                q = [(-3.0, 3.3, 1.5 * s - .9 + .75 * s), (3.0, 3.3, 1.5 * s - .9 + .75 * s), (3.0, 5.1, -.9), (-3.0, 5.1, -.9)]; k.quad(*(q if s > 0 else [q[1], q[0], q[3], q[2]]), 'slate', TILES, uv=[(-3, 0), (3, 0), (3, 2.6), (-3, 2.6)]); q = [(v[0], v[1] - .14, v[2]) for v in q]; k.quad(*(q if s < 0 else [q[1], q[0], q[3], q[2]]), 'woodDark', PLANKS)
                e = 3.0 * s; q = [(2.6 * s, 3.4, .9), (2.6 * s, 3.4, -2.7), (2.6 * s, 4.95, -.9)]; k.face(q if s > 0 else q[::-1], 'shade', STONE)
            k.rod((-3.1, 5.12, -.9), (3.1, 5.12, -.9), .13, 'stoneDim', STONE, 6)
            k.rod((2.7, 3.0, .7), (2.7, 3.0, 2.1), .06, 'iron', PLAIN, 5); k.chain((2.7, 2.95, 1.7), (2.7, 2.6, 1.7), .035)
            with k.at(2.7, 2.1, 1.7, 90, 90): k.turn(0, 0, [(0, -.06), (.5, -.06), (.52, 0), (.5, .06), (0, .06)], 14, 'gold', PLAIN); k.turn(0, 0, [(.2, .062), (.2, .08), (.32, .08), (.32, .062)], 12, 'woodDark', PLAIN)
        for x, z in ((12.2, -1.2), (12.2, -5.2), (10.2, -1.4), (10.2, -3.2), (10.2, -5.0), (13, -3.2)): k.block(x, z, 1.05, 4.5)
        for i in range(8): k.block(14.35, -6.0 + i * .8, .85, 4.5)
        k.crate(-13.4, 9.6, 1.1, 12); k.crate(-13.5, 8.1, .8, -8); k.crate(-13.3, 9.5, .7, 40, 1.1); k.block(-13.4, 9.2, 1.2, 1.6)
        with k.at(-13.2, 0, -8.6): barrel(k); k.block(0, 0, .6)
        with k.at(-13.7, 0, -7.4): barrel(k, .36, 1.0, 'woodDark'); k.block(0, 0, .5)
        k.rubble(13.2, 10.6, 1.2)
        for x, y, z, yaw in ((-14.2, 8.2, 3.3, 90), (-14.2, 8.2, -3.3, 90)): k.banner(x, y, z, 1.9, 4.2, 'teal', yaw, .35, 'saffron')
        for x in (-14.4, 14.4): 
            for z in (.95,): k.at(x, 0, 6.6 + z, -90 if x > 0 else 90).__enter__(); k.cresset(0, 3.2, 0, 1.0, 1.0); k.M = k.home.m0

def coat(k, x, z, slot, trim, long=1.9, hat=False, yaw=90):          # a wet coat on the line: body, open front, sleeves, collar. Everything of it may swing
    with k.at(x, 3.1, z, yaw + k.rnd(-9, 9)):
        w = .52; L = long; prof = [(0, .13, .10), (-.12, .46, .13), (-.6, .42, .16), (-1.05, .46, .19), (-L, .62, .25)]
        for (y0, w0, d0), (y1, w1, d1) in zip(prof, prof[1:]):
            n = 8; R0 = [(math.sin(i / n * math.tau + .35) * w0, y0, math.cos(i / n * math.tau + .35) * d0) for i in range(n)]; R1 = [(math.sin(i / n * math.tau + .35) * w1, y1 + (.10 * math.sin(i * 2.1 + x) if y1 == -L else 0), math.cos(i / n * math.tau + .35) * d1) for i in range(n)]
            for i in range(n): j = (i + 1) % n; q = [R1[i], R1[j], R0[j], R0[i]]; k.face(q, trim if i == 7 else slot, PLAIN, [(p[0] * 2, .1, p[2] * 5) for p in q]); (k.face(q[::-1], 'dark', PLAIN) if y1 == -L else None)
        for s in (-1, 1): k.rod((s * .40, -.17, 0), (s * .60, -.62, .03), .13, slot, PLAIN, 6, .115); k.rod((s * .60, -.6, .03), (s * .57, -1.12, .08), .115, slot, PLAIN, 6, .10); k.rod((s * .57, -1.1, .08), (s * .57, -1.2, .08), .125, trim, PLAIN, 6)
        k.rod((-.34, .0, 0), (.34, .0, 0), .035, 'woodPale', PLAIN, 4); k.rod((0, 0, 0), (0, .14, 0), .025, 'iron', PLAIN, 4)
        for y in (-.5, -.85): k.box(.07, .19, .07, .04, y, y + .07, 'gold', PLAIN, cut=.01)
        if hat: k.turn(0, 0, [(0, .02), (.38, .05), (.36, .1), (.19, .12), (.17, .34), (0, .37)], 9, 'woodDark', PLAIN)
def drying(k):
    shell(k, 'drying', tiers(k, slots=('shade', 'slate', 'shade', 'deep'), upper=True), roof='woodDark', roofskin=PLANKS)
    with k.hall('drying'):
        k.beams(15, 10, -11, 11, 2.75, .3)
        for z in (-8.2, 0, 8.2): k.span(15, 6.0, 9.2, 9.5, z, .9)
        border(k, 12.6, 10.2)
        for x in (-7, 0, 7):
            e = 12 if x else 6.6
            for z in (-12, e): k.box(x, z * 1.01, .5, .5, 0, 3.5, 'wood', PLANKS, cut=.05); k.box(x, z, 1.6, .24, 3.1, 3.32, 'woodDark', PLANKS, cut=.04, bottom=True); k.block(x, z, .45, 3.4)
            for o in (0,): n = 10; pts = [Vector((x, 3.24 - .16 * math.sin(i / n * math.pi), -12 + (12 + e) * i / n)) for i in range(n + 1)]; [k.rod(a, b, .035, 'rope', PLAIN, 5) for a, b in zip(pts, pts[1:])]
        k.part('drying:coats'); C = [('teal', 'gold'), ('rose', 'cream'), ('wood', 'saffron'), ('slate', 'cream'), ('sea', 'woodDark'), ('coral', 'gold'), ('cream', 'teal')]; i = 0
        for x in (-7, 0, 7):
            for q in range(-4, 5):
                if (q * 7 + x + 30) % 5 == 0 or not x and q > 2: continue
                a, b = C[(i * 3 + 1) % 7]; coat(k, x, q * 2.5 + k.rnd(-.2, .2), a, b, k.rnd(1.55, 2.0), i % 5 == 2); i += 1
        k.part('drying')
        for x, z in ((-13.6, 10.6), (13.6, 10.6), (13.6, -10.6), (-13.6, -10.6)): k.brazier(x, z, 0, .95, 1.5); k.block(x, z, .7, 1.4)
        for x, z, a in ((-13.9, 2, 90), (13.9, -3, -90)):          # benches with rows of boots under them
            with k.at(x, 0, z, a):
                k.box(0, 0, 3.4, .7, .46, .6, 'woodPale', PLANKS, cut=.04, bottom=True); [k.box(s * 1.45, 0, .16, .6, 0, .46, 'woodDark', PLANKS, cut=.03) for s in (-1, 1)]
                for i in range(7): bx = -1.35 + i * .4; k.box(bx, .1, .15, .22, 0, .42, ('woodDark', 'iron', 'wood')[i % 3], PLAIN, cut=.04); k.box(bx, .26, .16, .3, 0, .13, ('woodDark', 'iron', 'wood')[i % 3], PLAIN, cut=.04)
                [k.block(o, 0, .55, .8) for o in (-1.1, 0, 1.1)]
        for x, z in ((-13.4, -5.2), (13.4, 4.6)): k.turn(x, z, [(.42, 0), (.6, .55), (.64, .6), (.58, .6), (.5, .4), (0, .38)], 10, 'woodPale', PLANKS); [k.boulder(x + math.sin(a) * .25, .5, z + math.cos(a) * .25, .3, s, PLAIN, .6) for a, s in ((0, 'cream'), (2, 'teal'), (4, 'rose'))]; k.block(x, z, .7, .8)

def lock(k):
    shell(k, 'lock', tiers(k, slots=('shade', 'deep', 'slate', 'deep')))
    with k.hall('lock'):
        border(k, 12.6, 10.2)
        for z in (-4.6, 2.0, 8.2): k.span(15, 5.6, 9.3, 10, z)
        # the great wheel on its axle, stands across the hall in front of the back wall (out 7.5)
        z = -7.5; Rw = 3.6; y = Rw + .5; n = 24
        with k.at(0, y, z):
            for zz in (-.42, .42):
                for i in range(n):
                    a, b = i / n * math.tau, (i + 1) / n * math.tau; P = lambda r, t, d: (math.cos(t) * r, math.sin(t) * r, d); o, q = Rw, Rw - .55; d0, d1 = zz - .13, zz + .13; s = 'wood' if i % 3 else 'woodPale'
                    k.quad(P(o, a, d1), P(o, b, d1), P(q, b, d1), P(q, a, d1), s, PLANKS); k.quad(P(o, b, d0), P(o, a, d0), P(q, a, d0), P(q, b, d0), s, PLANKS); k.quad(P(o, a, d0), P(o, b, d0), P(o, b, d1), P(o, a, d1), 'iron', PLAIN); k.quad(P(q, b, d0), P(q, a, d0), P(q, a, d1), P(q, b, d1), 'woodDark', PLAIN)
                for i in range(8): a = i / 8 * math.tau + .2; k.rod((math.cos(a) * .3, math.sin(a) * .3, zz), (math.cos(a) * (Rw - .5), math.sin(a) * (Rw - .5), zz), .15, 'wood', PLANKS, 4)
            for i in range(16): a = i / 16 * math.tau; k.rod((math.cos(a) * (Rw - .1), math.sin(a) * (Rw - .1), -.72), (math.cos(a) * (Rw - .1), math.sin(a) * (Rw - .1), .72), .12, 'woodDark', PLANKS, 5)          # handles right through
            with k.at(0, 0, 0, 0, 90): k.turn(0, 0, [(0, -1.7), (.34, -1.7), (.34, -.9), (.62, -.8), (.62, .8), (.34, .9), (.34, 1.7), (0, 1.7)], 12, 'iron', PLAIN)
        for zz in (-1.35, 1.35):
            k.box(0, z + zz, 1.5, .7, 0, 2.2, 'shade', cut=.12, inset=.1); k.box(0, z + zz, 1.1, .6, 2.2, y - .35, 'shade', cut=.1); k.box(0, z + zz, 1.5, .84, y - .6, y - .2, 'stoneDim', cut=.09, bottom=True); k.box(0, z + zz, .9, .66, y - .2, y + .55, 'iron', PLAIN, cut=.12)
        # two shut water doors in the back wall, chains from them over the wheel, and the channels in the floor
        for s in (-1, 1):
            x = s * 8.6; k.box(x, -12.1, 4.4, .9, 0, .5, 'deep', cut=.12)
            for e in (-1, 1): k.box(x + e * 1.95, -11.95, .8, 1.2, 0, 5.6, 'shade', cut=.12); k.box(x + e * 1.95, -11.9, 1.0, 1.4, 5.3, 5.8, 'stoneDim', cut=.09, bottom=True)
            k.box(x, -11.95, 4.9, 1.1, 5.8, 6.5, 'shade', cut=.12, bottom=True)
            for i in range(4): k.box(x, -11.8, 3.2, .34, .5 + i * 1.1, 1.56 + i * 1.1, 'wood' if i % 2 else 'woodDark', PLANKS, cut=.05)
            for e in (-1.05, 0, 1.05): k.box(x + e, -11.6, .2, .1, .5, 4.9, 'iron', PLAIN, cut=.02)
            k.chain((x, 6.4, -11.4), (s * 3.2, 7.6, -7.5), .085, sag=.7); k.chain((x, 4.9, -11.55), (x, 6.0, -11.5), .085)
            for r_ in (-.72, .72): k.box(x + r_, -1.2, .3, 20.2, -.03, .05, 'stoneDim', cut=.02)
            k.quad((x - .6, -.32, 8.9), (x + .6, -.32, 8.9), (x + .6, -.32, -11.3), (x - .6, -.32, -11.3), 'moss', STONE, grid=3); k.pool(x - .58, x + .58, -11.4, 8.9, .02)
            for i in range(9): k.box(x, -9.6 + i * 2.2, 1.5, .16, .01, .06, 'iron', PLAIN, cut=.01)
            k.block(x - 1.6, -11.9, 1.0, 6); k.block(x + 1.6, -11.9, 1.0, 6); k.block(x, -11.9, 1.0, 6)
        for x in (-14.4, 14.4):
            for z in (-1.3, 5.1): k.at(x, 0, z, -90 if x > 0 else 90).__enter__(); k.cresset(0, 3.2, 0, 1.0, 1.05); k.M = k.home.m0
        # a gear train on the side wall
        for (y, z, r, s) in ((4.2, 2.0, 1.5, 0), (6.1, 3.6, .95, .2)):
            with k.at(-14.75, y, z, 90):
                m = 14 if r > 1 else 9
                for i in range(m): a = i / m * math.tau + s; k.at(math.cos(a) * r, math.sin(a) * r, .28, 0, 0, math.degrees(a)).__enter__(); k.box(0, 0, .34, .3, -.12, .12, 'iron', PLAIN, cut=.03, bottom=True); k.M = k.home.m0 @ Matrix.Translation((-14.75, y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
                with k.at(0, 0, .28, 0, 90): k.turn(0, 0, [(0, -.16), (r * .98, -.16), (r * .98, .16), (r * .72, .16), (r * .68, .08), (.3, .08), (.28, .3), (0, .3)], 20, 'iron', PLAIN, sharp=20)
        k.rubble(13, 10.4, 1.3)
        with k.at(13.3, 0, -1.6): barrel(k); k.block(0, 0, .6)

def table(k):
    s = BY['table']; y0 = s['y']; sp = 12.9; k.part('table')
    def wallfn(k_, x0, x1, a, b):
        m = a + 6.9; k.arcade(x0, x1, a, m, slots=('shade', 'deep', 'shade', 'slate'), step=5.2, sill=1.0, head=.9, depth=.7, plain=.15); k.arcade(x0, x1, m, b, slots=('shade', 'slate', 'shade', 'deep'), step=5.2, sill=1.1, head=1.2, depth=.7, plain=.3, broken=.45)
        if x1 - x0 > .8: k.ledge(x0, x1, m + .14, .42, h=.5); k.box((x0 + x1) / 2, .12, x1 - x0, .4, a, a + .6, 'deep', cut=.1)
    k.name = 'table'; k.walls('table', wallfn, y0 + 16)
    k.floor(s['poly'], y0, 'shade', STONE, 2.5, )
    with k.hall('table'):
        # a roof like the inside of a ship, upside down: ribs, planks, a keel
        H = 17.5; n = 10; Q = lambda t: (-math.cos(t) * H, sp + math.sin(t) ** .75 * (16.0 - sp))
        for i in range(n):
            (x0, a), (x1, b) = Q(i / n * math.pi), Q((i + 1) / n * math.pi)
            for j in range(9): z0, z1 = -17.6 + 35.2 * j / 9, -17.6 + 35.2 * (j + 1) / 9; k.quad((x0, a, z0), (x1, b, z0), (x1, b, z1), (x0, a, z1), 'wood' if (i + j) % 3 else 'woodDark', PLANKS, uv=[(z0, i * 3.6), (z0, i * 3.6 + 3.6), (z1, i * 3.6 + 3.6), (z1, i * 3.6)], grid=4)
        for j in range(8):
            z = -14 + 4 * j
            for i in range(n): (x0, a), (x1, b) = Q(i / n * math.pi), Q((i + 1) / n * math.pi); k.rod((x0 * .985, a - .3, z), (x1 * .985, b - .3, z), .34, 'woodDark', PLANKS, 4)
            if abs(z) > 7: k.rod((-17.2, sp - 3.2, z), (-13.6, sp + 1.1, z), .24, 'wood', PLANKS, 4)
            k.rod((17.2, sp - 3.2, z), (13.6, sp + 1.1, z), .24, 'wood', PLANKS, 4); k.box(17.2, z, .7, .8, sp - 3.9, sp - 3.1, 'stoneDim', cut=.1, bottom=True)
            if abs(z) > 7: k.box(-17.2, z, .7, .8, sp - 3.9, sp - 3.1, 'stoneDim', cut=.1, bottom=True)
        k.box(0, 0, 1.0, 35, 15.0, 15.8, 'woodDark', PLANKS, cut=.1, bottom=True)
        border(k, 15.2, 15.2, 1.1); r0 = 8.4; m = 40          # a compass in the floor, under the feet of whoever fights here
        for i in range(m):
            a, b = i / m * math.tau, (i + 1) / m * math.tau; P = lambda r, t: (math.sin(t) * r, .012, math.cos(t) * r - 2.8); k.face([P(r0, a), P(r0, b), P(r0 - .7, b), P(r0 - .7, a)], 'stoneDim', STONE)
        for i in range(8):
            t = i / 8 * math.tau; l = 6.6 if i % 2 == 0 else 3.8; P = lambda r, u: (math.sin(t + u) * r, .014, math.cos(t + u) * r - 2.8); tip, c = P(l, 0), (0, .014, -2.8); q = 1.15 if i % 2 == 0 else .9; k.face([P(q, -.39), tip, c], 'slate' if i % 2 else 'stoneDim', STONE); k.face([c, tip, P(q, .39)], 'deep', STONE)
        # the great pillars, four of them, far out
        for x, z in ((-14.6, 11.6), (14.6, 11.6), (-6, 14.8), (6, 14.8)): k.box(x, z, 2.3, 2.3, 0, .8, 'deep', cut=.16); k.turn(x, z, [(1.05, .8), (1.0, 1.1), (.84, 1.3), (.8, 6), (.78, 10.9), (.95, 11.2), (1.2, 11.7)], 12, 'shade', STONE, sharp=30); k.box(x, z, 2.5, 2.5, 11.7, 12.3, 'stoneDim', cut=.12, bottom=True); k.box(x, z, 1.7, 1.7, 12.3, 15.6, 'woodDark', PLANKS, cut=.08)
        # his table: one long low board on thick feet, laid for thirty who never got up
        X, Z, W, D = 0, 8, 13.0, 3.6
        for i in range(4): k.box(X, Z - D / 2 + D * (i + .5) / 4, W + (.12 if i % 2 else 0), D / 4 - .03, .52, .75, ('wood', 'woodPale', 'wood', 'woodPale')[i], PLANKS, cut=.05, bottom=True)
        for x in (-5.6, -1.9, 1.9, 5.6): k.box(x, Z, .8, 3.0, 0, .52, 'woodDark', PLANKS, cut=.08)
        for i in range(12):
            for sg in (-1, 1): 
                x = -5.9 + i * 1.07; z = Z + sg * 1.45
                if (i * 5 + sg) % 7 == 0: continue
                k.turn(x, z, [(.2, .75), (.25, .79), (.22, .8), (.12, .775), (0, .775)], 10, 'cream' if i % 3 else 'iron', PLAIN)
                if i % 2 == 0: k.turn(x + .36, z - sg * .16, [(.07, .75), (.09, .8), (.08, .97), (.06, .97), (.05, .82), (0, .82)], 7, 'gold' if i % 4 == 0 else 'iron', PLAIN)
        # stools pushed back, some over, along the walls so nobody trips in the fight
        for x, z, a, down in ((-15.6, -9.5, 0, 0), (-15.3, -11.2, 0, 1), (15.7, -8.6, 0, 0), (15.6, -13.6, 30, 1), (13.8, -15.8, 10, 0), (-11.6, 16.2, 0, 0), (0, 16.3, 0, 1), (11.0, 16.2, 0, 0)):
            with k.at(x, .32 if down else 0, z, a, 90 if down else 0): k.turn(0, 0, [(.34, .5), (.36, .56), (.34, .62), (0, .62)], 9, 'woodPale', PLANKS); k.turn(0, 0, [(0, .5), (.34, .5)], 9, 'woodDark', PLANKS); [k.rod((math.sin(q) * .28, 0, math.cos(q) * .28), (math.sin(q) * .2, .52, math.cos(q) * .2), .05, 'wood', PLAIN, 4) for q in (0, 2.1, 4.2)]
        for x, z, yaw in ((-17.0, 15.2, 90), (17.0, 5.6, -90), (17.0, -5.4, -90), (17.0, 14.8, -90)): k.at(x, 0, z, yaw).__enter__(); k.cresset(0, 3.4, .3, 1.15, 1.2); k.M = k.home.m0
        for x, z in ((-9.6, 17.1), (9.6, 17.1), (0, 17.1)): k.banner(x, 6.4, z, 2.2, 4.4, 'teal' if x else 'rose', 180, .4, 'gold')
        # the wide window to the sea: a heavy sill, and what is left of its stone bars. Everything stands on something (loose stones used to hang in the opening)
        h = s['hole']; z0, z1 = h['z']; b0, b1 = h['y'][0] - y0, h['y'][1] - y0
        with k.at(-17.3, 0, (z0 + z1) / 2, 90):          # x runs along the wall now, z into the room
            W = z1 - z0; k.ledge(-W / 2 - .5, W / 2 + .5, b0 + .06, .62, -.25, .5, 'stoneDim', 0, 1.9); k.box(0, .16, W + 1.6, .5, 0, .8, 'deep', cut=.12)
            for x, tall in ((-4.1, 2.3), (-1.35, .75), (1.45, 1.15), (4.2, 3.1)):          # broken off at different heights
                k.box(x, -.62, .95, .8, b0, b0 + .5, 'stoneDim', cut=.09); k.turn(x, -.62, [(.3, b0 + .5), (.24, b0 + .62), (.23, b0 + tall), (.12, b0 + tall + .16), (0, b0 + tall + .1)], 8, 'shade', STONE, sharp=30)
            for sg in (-1, 1): k.box(sg * (W / 2 - .28), -.62, .5, .9, b0, b0 + 5.4, 'shade', cut=.1); k.box(sg * (W / 2 - .32), -.62, .7, 1.05, b0 + 5.3, b0 + 5.75, 'stoneDim', cut=.08, bottom=True)
        for z in (-5.7, -4.6, 4.4, 5.6): k.rubble(-16.5, z, .45, 3)
        # his chair at the head of the table: ship's timber with an old wheel as its back. A part of its own, it falls over when he gets up (js/runs/deep/captainSeat.js)
        k.part('table:chair')
        with k.at(8.1, 0, 8, -90):          # looks along the table to the sea. Low, his legs are short
            for sg in (-1, 1):
                k.box(sg * 1.3, .0, .3, 2.0, 0, 1.02, 'woodDark', PLANKS, cut=.06, inset=.05); k.box(sg * 1.3, .1, .5, 2.5, 0, .26, 'wood', PLANKS, cut=.06); k.box(sg * 1.33, .15, .5, 2.2, 1.02, 1.22, 'wood', PLANKS, cut=.06, bottom=True); k.turn(sg * 1.33, 1.3, [(0, .9), (.2, .94), (.27, 1.11), (.2, 1.28), (0, 1.32)], 8, 'gold', PLAIN)
                k.box(sg * 1.2, -.95, .32, .32, .9, 2.3, 'woodDark', PLANKS, cut=.05); k.turn(sg * 1.2, -.95, [(.2, 2.3), (.24, 2.42), (.12, 2.58), (0, 2.62)], 8, 'gold', PLAIN)
            k.box(0, .05, 2.5, 1.95, .24, .42, 'wood', PLANKS, cut=.05, bottom=True); k.box(0, .1, 2.2, 1.6, .42, .54, 'rose', PLAIN, cut=.06)
            with k.at(0, 1.5, -.95, 0, 90): k.turn(0, 0, [(.72, -.1), (.90, -.1), (.92, 0), (.90, .1), (.72, .1), (.70, 0), (.72, -.1)], 16, 'wood', PLAIN); k.turn(0, 0, [(0, -.16), (.2, -.14), (.22, .14), (0, .18)], 10, 'gold', PLAIN)
            for i in range(8): a = i / 8 * math.tau + .2; k.rod((math.sin(a) * .15, 1.5 + math.cos(a) * .15, -.95), (math.sin(a) * 1.14, 1.5 + math.cos(a) * 1.14, -.95), .055, 'woodPale', PLAIN, 6)
        k.part('table')

def lookout(k):
    s = BY['lookout']; k.part('lookout'); k.name = 'lookout'; r = s['r']
    with k.hall('lookout'):
        n = 9
        for i in range(n):
            x0, x1 = -r[0] + 2 * r[0] * i / n, -r[0] + 2 * r[0] * (i + 1) / n
            for z0, z1 in ((-r[1], 0), (0, r[1])): k.quad((x0, 0, z1), (x1, 0, z1), (x1, 0, z0), (x0, 0, z0), 'shade' if i % 4 else 'slate', STONE)
        k.quad((-r[0], -SLAB, -r[1]), (r[0], -SLAB, -r[1]), (r[0], -SLAB, r[1]), (-r[0], -SLAB, r[1]), 'deep', STONE); k.quad((-r[0], -SLAB, r[1]), (r[0], -SLAB, r[1]), (r[0], 0, r[1]), (-r[0], 0, r[1]), 'stoneDim', STONE)
        for sg in (-1, 1): q = [(sg * r[0], -SLAB, r[1]), (sg * r[0], -SLAB, -r[1]), (sg * r[0], 0, -r[1]), (sg * r[0], 0, r[1])]; k.quad(*(q if sg > 0 else [q[1], q[0], q[3], q[2]]), 'stoneDim', STONE)
        for i in range(6):
            x = -r[0] + .8 + (2 * r[0] - 1.6) * i / 5
            for d, a, b in ((4.3, .4, 0), (3.1, 1.0, .4), (2.0, 1.8, 1.0), (1.1, 2.8, 1.8)): k.box(x, -r[1] + d / 2, .7, d, -SLAB - a, -SLAB - b + .02, 'shade' if a < .5 else 'deep', cut=.1, bottom=True)
        for i in range(9): x = -r[0] + .25 + (2 * r[0] - .5) * i / 8; k.box(x, r[1] - .2, .5, .46, -.2, .95, 'shade', cut=.06); k.box(x, r[1] - .2, .64, .6, .95, 1.12, 'stoneDim', cut=.05, bottom=True)
        for i in range(8):
            a = -r[0] + .25 + (2 * r[0] - .5) * (i + .5) / 8
            if i == 5: k.box(a, r[1] - .2, 1.2, .28, -.1, .28, 'shade', cut=.1); continue
            k.box(a, r[1] - .2, 1.78, .26, -.1, .62, 'shade', cut=.05); k.box(a, r[1] - .2, 1.8, .42, .62, .78, 'stoneDim', cut=.05, bottom=True)
        for sg in (-1, 1): k.box(sg * (r[0] - .16), 0, .26, 3.8, -.1, .62, 'shade', cut=.05); k.box(sg * (r[0] - .16), 0, .42, 3.8, .62, .78, 'stoneDim', cut=.05, bottom=True)

def chapel(k):
    T = tiers(k, .62, ('shade', 'slate', 'deep', 'slate'), 4.8, True, .15, .1); shell(k, 'chapel', T)
    with k.hall('chapel'):
        for z in (-6.4, .4, 7.2): k.span(15, 5.0, 9.4, 10, z, 1.0)
        k.quad((-1.5, .012, 12), (1.5, .012, 12), (1.5, .012, -11), (-1.5, .012, -11), 'stoneDim', STONE)          # the aisle
        for x in (-5.4, 5.4):          # benches, where the game has them
            for i, o in enumerate((-6, -3, 0, 3)):
                z = -o; tilt = (0, 0, 7, 0)[(i + (x > 0)) % 4]
                with k.at(x, 0, z, tilt * .5):
                    k.box(0, 0, 5.4, .62, .46, .58, 'wood', PLANKS, cut=.04, bottom=True); k.box(0, .38, 5.4, .1, .72, 1.42, 'wood', PLANKS, cut=.03, bottom=True); k.box(0, .38, 5.5, .2, 1.4, 1.52, 'woodDark', PLANKS, cut=.03, bottom=True)
                    for s in (-1, 0, 1): k.box(s * 2.55, .1, .2, .9, 0, 1.0 if s else .46, 'woodDark', PLANKS, cut=.05); (k.box(s * 2.55, .4, .2, .3, 1.0, 1.62, 'woodDark', PLANKS, cut=.05) if s else None)
        # tall windows on both sides with the green light of the deep behind old glass
        for x, yaw in ((-14.97, 90), (14.97, -90)):
            for z in (-3, 3.8):
                with k.at(x, 0, z, yaw):
                    k.bay(-1.75, 1.75, .6, 8.9, .12, (0, 1.6, 2.5, 6.6), .02, 'shade', back=None, frame='stoneDim', fw=.36, fd=.3); A, t = k.head(0, 8.2 - 2.165, 2.5, 1.0, 10); k.fill([(1.25, 1.6)] + A + [(-1.25, 1.6)], .1, 'glass', PLAIN); k.lattice(0, 1.6, 2.5, 6.6, .22, 'stoneDim', 0, 1)
                    k.pane(0, 5, .5, 0, 2.2, 5.6, 'deep')
                    for y in (3, 4.4, 5.6): k.rod((-1.25, y, .2), (1.25, y, .2), .05, 'iron', PLAIN, 4)
        # the round window over the door to the cells
        with k.at(0, 8.1, -12.42):
            n = 20; P = lambda r, a, z=.1: (math.sin(a) * r, math.cos(a) * r, z)
            for i in range(n):
                a, b = i / n * math.tau, (i + 1) / n * math.tau; k.face([P(1.2, b), P(1.2, a), (0, 0, .1)], 'glass', PLAIN); k.quad(P(1.2, b, .3), P(1.2, a, .3), P(1.55, a, .3), P(1.55, b, .3), 'stoneDim', STONE); k.quad(P(1.55, b, .3), P(1.55, a, .3), P(1.6, a, 0), P(1.6, b, 0), 'stoneDim', STONE); k.quad(P(1.2, a, .3), P(1.2, b, .3), P(1.2, b, .08), P(1.2, a, .08), 'stoneDim', STONE)
            k.pane(0, 0, .5, 0, 1.8, 1.8, 'deep')
            for i in range(8): a = i / 8 * math.tau; k.rod((0, 0, .2), P(1.2, a, .2), .06, 'stoneDim', STONE, 4)
        # the altar's place: two steps, candles that burn low, a drowned statue in its niche
        ax, az = 9.6, -8.6; k.box(ax - .2, az - .2, 6.6, 3.6, -.1, .02, 'stoneDim', cut=.04)
        import statue; statue.lightkeeper(k, ax, -11.35); [k.block(ax + o, -11.35, 1.15, 9) for o in (-.8, 0, .8)]
        for x, z, h in ((ax - 2.9, az - 1.9, .9), (ax - 2.45, az - 2.4, .6), (ax + 2.9, az - 1.9, .8), (ax + 2.5, az - 2.5, .55)): k.turn(x, z, [(.13, 0), (.12, h), (0, h)], 7, 'cream', PLAIN); k.fire(x, h, z, .24, .35)
        for x, z in ((-13.7, 10.9), (13.7, 10.9)): k.brazier(x, z, 0, 1.0, 1.1); k.block(x, z, .7, 1.4)
        k.rubble(-12.8, -10.6, 1.4); k.block(-12.8, -10.6, 1.2, 1)
        k.part('chapel:slab')          # the altar itself: it slides aside
        with k.at(ax, 0, -8.6): k.box(0, 0, 4.2, 1.3, 0, .95, 'shade', cut=.1); k.box(0, 0, 4.6, 1.6, .95, 1.3, 'stoneDim', cut=.09, bottom=True); [k.bay(a - .62, a + .62, .1, .9, .66, (a, .16, .8, .62), .08, 'shade', back='deep', backskin=STONE) for a in (-1.35, 0, 1.35)]; k.box(0, .2, .9, .6, 1.3, 1.36, 'cream', PLAIN, cut=.02)

def cells(k):
    shell(k, 'cells', plainwall(k, 'deep', STONE), roof='deep')
    with k.hall('cells'):
        for z in (-3, 3): k.span(6, 4.4, 6.1, 6.4, z, .7, 'deep', 10)
        for x in (-2.6, 2.6):          # the bars, with one door on each side
            for i in range(17): z = -4.75 + i * .59; k.rod((x, 0, z), (x, 3.6, z), .055, 'iron', PLAIN, 6)
            for y in (.35, 1.9, 3.5): k.box(x, 0, .14, 10.2, y, y + .14, 'iron', PLAIN, cut=.02, bottom=True)
            for z in (-5.4, 5.4): k.box(x, z, .7, .9, 0, 4.4, 'shade', cut=.09)
            k.box(x, 0, .24, .5, 1.5, 2.1, 'iron', PLAIN, cut=.04, bottom=True); k.box(x, 0, .5, 11, 3.9, 4.6, 'shade', cut=.09, bottom=True); k.box(x + (.1 if x < 0 else -.1), 1.2, .1, .3, 1.6, 1.95, 'gold', PLAIN, cut=.03, bottom=True)
        for x, z in ((-4.9, 3.8), (4.9, -3.6)): k.box(x, z, 1.5, 2.6, .34, .5, 'woodDark', PLANKS, cut=.04, bottom=True); [k.box(x + a * .6, z + b * 1.1, .14, .14, 0, .34, 'woodDark', PLAIN, cut=.02) for a in (-1, 1) for b in (-1, 1)]; k.box(x, z, 1.4, 2.4, .5, .66, 'sand', PLAIN, cut=.07); k.box(x, z + .85, 1.0, .5, .66, .82, 'cream', PLAIN, cut=.07)
        for x, z in ((-5.85, -2), (5.85, 1.2)): s = 1 if x < 0 else -1; k.chain((x + s * .05, 2.3, z), (x + s * .5, .2, z + .3), .05); k.chain((x + s * .05, 2.3, z + .8), (x + s * .35, 1.1, z + .8), .05)
        with k.at(-5.2, 0, -4.8): barrel(k, .3, .6)
        k.turn(4.9, 3.9, [(.3, 0), (.34, .3), (.3, .3), (.28, .06), (0, .06)], 9, 'iron', PLAIN); k.at(0, 0, -5.95, 0).__enter__(); k.cresset(0, 3.0, 0, 1.0, 1.0); k.M = k.home.m0

def end(k):
    s = BY['end']; k.part('end'); k.name = 'end'; y0 = s['y']
    def fn(k_, x0, x1, a, b):
        k.arcade(x0, x1, a, a + 8.8, slots=('deep', 'shade', 'deep', 'slate'), step=6.6, sill=1.2, head=1.0, depth=.9, plain=.05, broken=.5); k.arcade(x0, x1, a + 8.8, b, slots=('deep', 'deep', 'shade', 'deep'), step=6.6, sill=1.6, head=1.6, depth=.8, plain=.3, broken=.6)
        if x1 - x0 > .8: k.ledge(x0, x1, a + 9.0, .55, h=.6, step=2.8); k.box((x0 + x1) / 2, .15, x1 - x0, .6, a, a + .8, 'deep', cut=.12)
    k.walls('end', fn, None, 'deep'); k.floor(s['poly'], y0, 'shade', STONE, 2.6, ); k.roof(s['poly'], y0 + 17, 'deep')
    with k.hall('end'):
        for z in (-13.2, -4.4, 4.4, 13.2): k.span(20, 8.2, 15.4, 17, z, 1.7, 'deep', 18)
        for r_, w in ((15.6, .9), (9.4, .7)):          # rings in the floor
            for i in range(48): a, b = i / 48 * math.tau, (i + 1) / 48 * math.tau; P = lambda r, t: (math.sin(t) * r, .012, math.cos(t) * r); k.face([P(r_, a), P(r_, b), P(r_ - w, b), P(r_ - w, a)], 'stoneDim' if i % 6 else 'slate', STONE)
        # behind him: the wall where every toll was kept, hundreds of pigeonholes, and the great scales
        with k.at(0, 0, 19.9, 180):
            k.box(0, .7, 15.6, 1.4, 0, 1.6, 'shade', cut=.16); k.box(0, .75, 16, 1.6, 1.6, 1.95, 'stoneDim', cut=.1, bottom=True); W = 14.4
            k.quad((-W / 2, 1.95, .3), (W / 2, 1.95, .3), (W / 2, 7.4, .3), (-W / 2, 7.4, .3), 'dark', PLAIN)
            for i in range(17): k.box(-W / 2 + W * i / 16, .62, .12, .7, 1.95, 7.4, 'wood' if i % 4 else 'woodDark', PLANKS, cut=.02)
            for j in range(7): k.box(0, .62, W, .7, 1.95 + j * .89, 2.06 + j * .89, 'woodDark' if j % 3 == 0 else 'wood', PLANKS, cut=.02, bottom=True)
            k.box(0, .7, W + .8, 1.0, 7.35, 7.8, 'woodDark', PLANKS, cut=.08, bottom=True)
            for i in range(16):
                for j in range(6):
                    q = k.rnd(); x = -W / 2 + W * (i + .5) / 16; y = 2.06 + j * .89
                    if q < .34: h = k.rnd(.12, .4); k.turn(x, .7, [(.2, y), (.21, y + h * .6), (.12, y + h), (0, y + h + .03)], 6, 'gold', PLAIN)
                    elif q < .55: k.box(x + k.rnd(-.12, .12), .68, .34, .4, y, y + k.rnd(.2, .55), k.pick(('cream', 'rose', 'teal', 'woodPale')), PLAIN, cut=.02)
        for x, z, tilt in ((-17.4, 9, 12), (17.4, -8, -14), (-17.2, -11, 8)):          # boats that never paid, broken against the walls
            with k.at(x, .2, z, 90 if x < 0 else -90, tilt * .4, 62 if x < 0 else -62):
                m = 8; B = lambda t: 1.25 * math.sin(max(.04, min(.96, t)) * math.pi) ** .55
                for i in range(m):
                    a, b = i / m, (i + 1) / m; za, zb = -3.4 + 6.8 * a, -3.4 + 6.8 * b
                    if i == 5: continue
                    for sg in (-1, 1):
                        q = [(0, 0, za), (0, 0, zb), (sg * B(b) * .75, .35, zb), (sg * B(a) * .75, .35, za)]; w = [(sg * B(a) * .75, .35, za), (sg * B(b) * .75, .35, zb), (sg * B(b), 1.0, zb), (sg * B(a), 1.0, za)]
                        for f, sl in ((q, 'wood'), (w, 'woodPale' if i % 2 else 'wood')): k.face(f, sl, PLANKS); k.face(f[::-1], 'woodDark', PLANKS)
                    if i % 2: k.rod((-B(a) * .97, .8, za), (B(a) * .97, .8, za), .07, 'woodDark', PLANKS, 4)
            [k.block(x, z + o, 1.5, 2.4) for o in (-1.8, 0, 1.8)]
        for x, z in ((-16.8, 16.6), (16.8, 16.6), (-16.8, -16.6), (16.8, -16.6)): k.box(x, z, 2.2, 2.2, 0, 1.5, 'shade', cut=.16); k.box(x, z, 2.5, 2.5, 1.5, 1.8, 'stoneDim', cut=.1, bottom=True); k.brazier(x, z, 1.8, 1.7, 3.0); k.block(x, z, 1.6, 4)
        for x, z, l in ((-9, -9, 6), (9.5, -7, 7.5), (-8, 8.5, 5.5), (10, 9, 6.5), (0, -12.5, 5)): k.chain((x, 16.9, z), (x, 16.9 - l, z), .11); k.turn(x, z, [(0, 16.2 - l), (.16, 16.3 - l), (.2, 16.7 - l), (.1, 16.95 - l)], 7, 'iron', PLAIN)
        # the wreck of a mooring post row along the entrance
        for x, h in ((-14.5, 2.6), (-12.2, 1.8), (12.6, 2.2), (15, 2.9)): k.turn(x, -17.6, [(.42, 0), (.4, h), (.3, h + .1), (0, h + .12)], 8, 'woodDark', PLANKS); k.turn(x, -17.6, [(.47, h * .6), (.52, h * .66), (.47, h * .74)], 8, 'rope', PLAIN); k.block(x, -17.6, .7, h)

def seagate(k):
    s = BY['seaGate']; k.part('seaGate'); k.name = 'seaGate'; west = min(range(len(s['edges'])), key=lambda i: s['edges'][i][0][0] + s['edges'][i][1][0]); shell_ = tiers(k, .6, ('shade', 'deep', 'shade', 'slate'), 4.4)
    def gatewall(k_, x0, x1, y0, y1):
        w, h = 6.6, 8.2; k.bay(x0, x1, y0, y1, 0, (0, y0, w, h), 1.1, 'shade', back=None, frame='stoneDim', fw=.7, fd=.4, sharp=.75, n=14, sill=False); A, t = k.head(0, 0, w, .75, 14); sp = y0 + h - t; line = [(w / 2, y0)] + [(x, y + sp) for x, y in A] + [(-w / 2, y0)]; peak = max(q[1] for q in line)
        # two leaves, each a part of its own: they swing out to the sea when the Tollkeeper has fallen (js/runs/deep/seaGate.js). Hinges at x = -3.3 and 3.3
        for sg, half in ((1, [q for q in line if q[0] > .02] + [(0, peak), (0, y0)]), (-1, [(0, y0), (0, peak)] + [q for q in line if q[0] < -.02])):
            k.part('seaGate:' + ('right' if sg > 0 else 'left')); k.fill(half, -1.05, 'wood', PLANKS); k.box(sg * .1, -1.02, .19, .34, y0 + .06, peak - .3, 'woodDark', PLANKS, cut=.04, bottom=True)
            for i in range(1, 7):          # thick boards, iron bands, a beam across
                x = sg * (i * .5 - .25); near_ = [q[1] for q in line if abs(q[0] - x) < .6 and q[1] > y0 + .1]; tall = min(near_) - y0 - .15 if near_ else h - 1; k.boss(x, y0 + tall / 2, -1.05, .47, tall, .09 + .04 * (i % 2), ('wood', 'woodDark', 'wood')[i % 3], PLANKS, .05)
            for y in (1.0, 3.2, 5.4): k.boss(sg * 1.6, y0 + y, -.95, 2.9, .42, .14, 'iron', PLAIN, .07); [k.boss(sg * (.5 + i * .72), y0 + y, -.82, .18, .18, .1, 'iron', PLAIN, .05) for i in range(4)]
            k.box(sg * 1.56, -.62, 3.1, .36, y0 + 2.0, y0 + 2.5, 'woodDark', PLANKS, cut=.06, bottom=True); k.boss(sg * .27, y0 + 3.2, -.84, .5, 1.4, .22, 'iron', PLAIN, .1)
        k.part('seaGate:crack'); k.face([(-.05, y0 + .1, -.80), (.05, y0 + .1, -.80), (.05, y0 + 7.6, -.80), (-.05, y0 + 7.6, -.80)], 'glass', PLAIN); k.face([(-3.2, y0 + .0, -.8), (3.2, y0 + .0, -.8), (3.2, y0 + .09, -.8), (-3.2, y0 + .09, -.8)], 'glass', PLAIN)
        k.part('seaGate'); [k.box(0, -2.1 - i * 1.25, 7.4 + i * .8, 1.9, y0 - 1.6 - i * .4, y0 - .02 - i * .42, 'stoneDim' if i % 2 == 0 else 'shade', cut=.1) for i in range(4)]          # broad steps down into the sea
        k.pane(0, y0 + 3, -.3, 0, 2.5, 5, 'day')          # daylight in the cracks
        for sg in (-1, 1): k.box(sg * 3.0, -.55, .5, .7, y0 + 1.7, y0 + 2.8, 'iron', PLAIN, cut=.08, bottom=True)
    for i, e in enumerate(s['edges']): k.room_wall(s, e, gatewall if i == west else shell_)
    k.floor(s['poly'], s['y'], 'shade', STONE, 2.5); k.roof(s['poly'], s['y'] + s['roof'], 'deep')
    with k.hall('seaGate'):
        k.beams(8.5, 11, -7.5, 7.5, 2.5, .3); k.quad((-8.3, .012, 2), (7.8, .012, 2), (7.8, .012, -2), (-8.3, .012, -2), 'stoneDim', STONE)
        for sg in (-1, 1): k.at(-8.4, 0, sg * 5.0, 90).__enter__(); k.cresset(0, 3.4, 0, 1.25, 1.4); k.M = k.home.m0
        for x, z, yaw in ((2, 7.8, 180), (2, -7.8, 0)): k.banner(x, 6.0, z, 2.0, 4.0, 'teal', yaw, .4, 'gold')
        with k.at(-5.6, 0, 6.4):          # the winch for the gate
            for sg in (-1, 1): k.box(sg * .95, 0, .3, .9, 0, 1.5, 'woodDark', PLANKS, cut=.05)
            k.rod((-1.2, 1.15, 0), (1.2, 1.15, 0), .3, 'wood', PLANKS, 10); [k.rod((1.25, 1.15, 0), (1.25, 1.15 + math.cos(a) * .85, math.sin(a) * .85), .05, 'iron', PLAIN, 5) for a in (0, math.pi / 2, math.pi, -math.pi / 2)]
            k.chain((0, 1.4, 0), (-2.4, 8.4, -2.0), .07); k.block(0, 0, 1.2, 1.6)
        k.crate(6.9, 6.6, 1.1, 10); k.crate(5.6, 6.9, .8, -20); k.block(6.4, 6.7, 1.3, 1.5); k.rubble(6.8, -6.6, 1.1); k.block(6.8, -6.6, 1.0, 1)

def rough(k):
    for id, slot in (('cellar', 'deep'), ('nook', 'shade'), ('behind', 'deep'), ('crypt', 'deep')):
        s = BY[id]; k.part(id); k.name = id; k.walls(id, plainwall(k, slot), None, slot) if id == 'cellar' else k.round_wall(s, plainwall(k, slot), slot); k.floor(s['poly'], s['y'], 'shade', RUBBLE, 2.0); k.roof(s['poly'], s['y'] + s['roof'], 'deep', RUBBLE)
    with k.hall('cellar'):
        k.span(7.5, 4.6, 6.1, 6.4, 3.3, .8, 'deep', 10)          # its pillars clear of both doors: one stood in the way down to the chapel
        for i, (x, z) in enumerate(((-6.3, -4.6), (-6.4, -3.4), (-5.2, -5.2), (6.3, 4.6), (6.2, 3.3))):
            with k.at(x, 0, z, i * 40): barrel(k, .5, 1.3, ('wood', 'woodDark')[i % 2]); k.block(0, 0, .65, 1.3)
        for i in range(3):          # great casks along the wall
            with k.at(-3.6 + i * 2.5, 1.1, 5.5, 0, 90): k.turn(0, 0, [(0, -.8), (.8, -.8), (1.0, -.3), (1.02, 0), (1.0, .3), (.8, .8), (.74, .8), (.74, .72), (0, .72)], 14, 'wood', PLANKS, sharp=50); [k.turn(0, 0, [(q, y - .06), (q + .04, y), (q, y + .06)], 14, 'iron', PLAIN) for q, y in ((.93, -.5), (.93, .5))]
            k.box(-3.6 + i * 2.5, 5.5, 1.6, .9, 0, .35, 'woodDark', PLANKS, cut=.05); k.block(-3.6 + i * 2.5, 5.5, 1.15, 2.2)
        k.brazier(6.2, -4.8, .55, .8, 1.2); k.block(6.2, -4.8, .6, 1.4)
    with k.hall('nook'): k.rubble(3.2, 2.2, .8, 5); k.at(-3.9, 0, 1.6, 112).__enter__(); k.cresset(0, 2.2, 0, .9, .8); k.M = k.home.m0; k.box(-1.8, 0, 2.2, 2.2, -.05, .14, 'stoneDim', cut=.06); k.banner(1.4, 3.4, -4.2, 1.3, 2.2, 'rose', 18, .4)
    with k.hall('behind'): k.rubble(-3.0, 2.2, .8, 5); k.at(3.9, 0, 1.4, -110).__enter__(); k.cresset(0, 2.2, 0, .9, .8); k.M = k.home.m0; k.box(0, -1.8, 2.2, 2.2, -.05, .14, 'stoneDim', cut=.06)
    with k.hall('crypt'):
        for i in range(8):          # the ones who were laid here in time: stone coffins along the wall
            a = i / 8 * math.tau + .39; x, z = math.sin(a) * 6.5, math.cos(a) * 6.5; p = k.M @ Vector((x * .9, 0, z * .9))
            if any(inside(w, p.x, p.z) > -1.5 and abs(height(w, p.x, p.z) - BY['crypt']['y']) < 4 for w in WAYS): continue
            with k.at(x, 0, z, math.degrees(a)): k.box(0, 0, 1.3, 2.3, 0, .9, 'shade', cut=.1); k.box(k.rnd(-.12, .12), 0, 1.5, 2.5, .9, 1.12, 'stoneDim', cut=.07, bottom=True); k.box(0, .2, .16, 1.3, 1.12, 1.18, 'slate', cut=.03); k.box(0, .45, .7, .16, 1.12, 1.18, 'slate', cut=.03); k.block(0, 0, 1.15, 1.2)
        k.turn(0, 0, [(2.4, .0), (2.4, .07), (2.1, .1), (0, .1)], 20, 'stoneDim', STONE)
        for a in (0, 90, 180, 270): t = (a + 20) * DEG; k.turn(math.sin(t) * 7.3, math.cos(t) * 7.3, [(.4, 0), (.36, .3), (.3, .4), (.28, 4.4), (.4, 4.7), (.5, 5.2)], 8, 'shade', STONE)
        for a in (58, 238): t = a * DEG; k.brazier(math.sin(t) * 6.9, math.cos(t) * 6.9, 0, .75, 1.3)

def passages(k):
    for s in WAYS:
        k.part(s['id']); r = s['w'] < 3.9; L, D, run, spots = k.passage(s, r, 4.4 if not r else 5.6, 'shade' if not s['id'] in ('final', 'wet1', 'wet2', 'altar') else 'deep')
        # a fire every few ribs, left and right in turns
        gap = {'Toll': 0, 'Dry': 0, 'Lock': 0, 'Chap': 0, 'Table': 0, 'cellDoor': 0}.get(s['id'], 11 if not r else 15); last = -gap * .55; sg = 1
        for q in range(4, len(L) - 4):
            if not gap or run[q] - last < gap or any(abs(run[q] - run[e]) < .9 for e in spots): continue
            w = s['w'] / 2; ok = all(not (lo < L[q][2] + 3.2 < hi) for z in (-1, 0, 1) for lo, hi in others(L[q][0] - D[q][1] * sg * (w + .05) + D[q][0] * z, L[q][1] + D[q][0] * sg * (w + .05) + D[q][1] * z, s, -.2)) and hyp(L[q][0] - SX, L[q][1] - SZ) > R + 3
            if not ok: continue
            yaw = math.degrees(math.atan2(D[q][1] * sg, -D[q][0] * sg))
            with k.at(L[q][0] - D[q][1] * sg * w, L[q][2], L[q][1] + D[q][0] * sg * w, yaw): k.cresset(0, 3.35, -.12, .8, .95)
            last = run[q]; sg = -sg

def hoods(k):          # where a secret way leaves another one, plain stone above and below, so no slit between the two vaults shows the sky
    for id, x, z, y in (('look1', -23, -29, 16.4), ('wet1', 109.5, -.5, 5.0)):
        k.part(id); q = [(x + math.sin(i / 10 * math.tau) * 5.5, z + math.cos(i / 10 * math.tau) * 5.5) for i in range(10)]; k.floor(q, y - .45, 'deep', RUBBLE, 3); k.roof(q, y + 6.02, 'deep', RUBBLE)
        for i in range(56):          # and round it, wherever no way runs
            a, b = i / 56 * math.tau, (i + 1) / 56 * math.tau; P = lambda t, h, r=5.3: (x + math.sin(t) * r, y + h, z + math.cos(t) * r); m = P((a + b) / 2, 0, 5.25)
            for j in range(13):
                h0, h1 = -.45 + j * .5, .05 + j * .5
                if not any(lo - .05 < y + (h0 + h1) / 2 < hi + .05 for lo, hi in others(m[0], m[2], None, -.12)): k.quad(P(b, h0), P(a, h0), P(a, h1), P(b, h1), 'deep', RUBBLE); k.quad(P(a, h0), P(b, h0), P(b, h1), P(a, h1), 'deep', RUBBLE)
def gates(k, stairs=False):          # two stone posts beside every gate; the bars and the light in them belong to the game (js/runs/runLooks.js)
    for g in S['gates']:
        if g['id'] == 'final' or bool(BY[g['id']].get('stair')) != stairs: continue          # those on the stairs belong to the shaft
        k.part(next(('shaft:low' if g['y'] < -5 else 'shaft:mid' if g['y'] < 20 else 'shaft:high') if q.get('stair') else q['id'] for q in LIST if q['id'] == g['id'])); y = g['y']
        with k.at(g['x'], y, g['z'], math.degrees(math.atan2(-g['nz'], g['nx']))):
            for sg in (-1, 1):
                x = sg * (g['w'] / 2 + .72); w = min(1.3, g['w'] * .5); k.box(x, 0, w, 1.1, -.9, 3.0, 'shade', cut=.1); k.box(x, 0, w + .24, 1.34, -.9, .55, 'deep', cut=.1); k.box(x, 0, w + .26, 1.36, 2.95, 3.3, 'stoneDim', cut=.08, bottom=True); k.box(x, 0, w * .8, .85, 3.3, 3.5, 'shade', cut=.06); k.turn(x, 0, [(w * .5, 3.5), (w * .3, 3.95), (0, 4.5)], 4, 'slate', TILES, a0=45, a1=405, sharp=10)
def build(k):
    for f in (toll, drying, lock, table, lookout, chapel, cells, end, seagate, rough, passages, hoods, gates):
        a = sum(len(q) - 2 for q in k.F); f(k); print('  ', f.__name__, sum(len(q) - 2 for q in k.F) - a, flush=True)
    age(k, .06)
