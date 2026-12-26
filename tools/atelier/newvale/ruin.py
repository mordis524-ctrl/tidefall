# More tools for the mason's kit (kit.py): old and broken walls. Used by keep.py, mill.py, bridges.py, props.py.
#   R = Ruin(seed=3)         everything of the Kit, and: pointed arches with frames, walls bent round a tower, crumbling tops, ivy, seaweed, moss by height
#   R = Ruin(far=True)       the same calls give a plain cheap shape that stays a little inside the near one: for far away and for the shadow
from kit import *
class Ruin(Kit):
    def __init__(self, grid=3.0, seed=1, far=False): super().__init__(9 if far else grid, seed); self.far = far; self.big = 1
    def rnd(self, a=0, b=1): return a + (b - a) * self.r.random()
    # ---- the kit's own shapes, cheap when far
    def box(self, x, z, w, d, y0, y1, slot, skin=STONE, top=None, topskin=None, inset=0, cut=.06, bottom=False, moss=None):
        if not self.far: return super().box(x, z, w, d, y0, y1, slot, skin, top, topskin, inset, cut, bottom, moss)
        s = min(.07, w * .2, d * .2); X, Z, k = w / 2 - s, d / 2 - s, inset; y1 -= .05; lo = [(-X, Z), (X, Z), (X, -Z), (-X, -Z)]; hi = [(-X + k, Z - k), (X - k, Z - k), (X - k, -Z + k), (-X + k, -Z + k)]
        for i in range(4): j = (i + 1) % 4; self.quad((x + lo[i][0], y0, z + lo[i][1]), (x + lo[j][0], y0, z + lo[j][1]), (x + hi[j][0], y1, z + hi[j][1]), (x + hi[i][0], y1, z + hi[i][1]), slot, skin, moss=moss)
        self.quad(*[(x + q[0], y1, z + q[1]) for q in hi], top or slot, skin if topskin is None else topskin, moss=moss)
    def rod(self, a, b, r, slot, skin=PLAIN, n=6, r1=None):          # like the kit's, with its faces turned outward (there they look inward)
        if self.far: r *= .85; n = 3 if n > 4 else n; r1 = None if r1 is None else r1 * .85
        a, b = V(a), V(b); d = (b - a).normalized(); s = d.cross(Vector((0, 1, 0)) if abs(d.y) < .95 else Vector((1, 0, 0))).normalized(); t = d.cross(s); r1 = r if r1 is None else r1; off = math.pi / 4 if n == 4 else 0; q = [math.cos(i / n * math.tau + off) * s + math.sin(i / n * math.tau + off) * t for i in range(n + 1)]; L = (b - a).length
        for i in range(n): u0, u1 = i / n * math.tau * r, (i + 1) / n * math.tau * r; self.quad(a + q[i] * r, a + q[i + 1] * r, b + q[i + 1] * r1, b + q[i] * r1, slot, skin, None if n == 4 else [q[i], q[i + 1], q[i + 1], q[i]], [(u0, 0), (u1, 0), (u1, L), (u0, L)])
        self.face([a + q[i] * r for i in range(n)][::-1], slot, skin); self.face([b + q[i] * r1 for i in range(n)], slot, skin)
    def turn(self, x, z, line, n, slot, skin=STONE, **o):
        if self.far: n = max(5, round(n * .62)); c = 1 / math.cos(math.pi / n * abs(o.get('a1', 360) - o.get('a0', 0)) / 360); line = [(max(0, p[0] * (1 + (c - 1) * .4) - .08), p[1]) for p in line]
        super().turn(x, z, line, n, slot, skin, **o)
    # ---- a stone that sticks out of a wall that looks along +z: a cut pillow, 10 triangles
    def boss(self, x, y, z, w, h, out, slot, skin=STONE, cut=.09, moss=None):
        if self.far: return
        c = min(cut, w * .3, h * .3); A = [(x - w / 2, y - h / 2, z), (x + w / 2, y - h / 2, z), (x + w / 2, y + h / 2, z), (x - w / 2, y + h / 2, z)]; B = [(x - w / 2 + c, y - h / 2 + c, z + out), (x + w / 2 - c, y - h / 2 + c, z + out), (x + w / 2 - c, y + h / 2 - c, z + out), (x - w / 2 + c, y + h / 2 - c, z + out)]
        self.face(B, slot, skin, moss=moss)
        for i in range(4): j = (i + 1) % 4; self.face([A[i], A[j], B[j], B[i]], slot, skin, moss=moss)
    # ---- bend: everything since the mark (k.mark()) was written flat (x = along the wall, z = outward), now it goes round a tower. R = number or function of the height
    def mark(self): return len(self.P)
    def bend(self, m, R, x=0, z=0, a=0):
        f = R if callable(R) else (lambda y: R); mid = f(0) if not callable(R) else None
        for i in range(m, len(self.P)):
            p, n = self.P[i], self.N[i]; t = p.x / (mid or self.arc) + a; r = f(p.y) + p.z; s, c = math.sin(t), math.cos(t); self.P[i] = Vector((x + s * r, p.y, z + c * r)); self.N[i] = Vector((n.x * c + n.z * s, n.y, -n.x * s + n.z * c))
    def scale_skin(self, m, k):          # bigger stones: k < 1
        for i in range(m, len(self.UV)): self.UV[i] = (self.UV[i][0] * k, self.UV[i][1] * k)
    # ---- a pointed arch: points from the right foot over the tip to the left foot. sharp .5 = round, 1 = pointed, 1.4 = very pointed
    @staticmethod
    def head(cx, spring, w, sharp=1.0, n=8):
        r, q = w / 2, w * sharp; top = math.sqrt(max(0, q * q - (q - r) ** 2)); a1 = math.atan2(top, q - r) if q > r + 1e-6 else math.pi / 2; m = max(1, n // 2); right = [(cx + r - q + math.cos(a1 * i / m) * q, spring + math.sin(a1 * i / m) * q) for i in range(m + 1)]; right[-1] = (cx, spring + top)
        return right + [(2 * cx - x, y) for x, y in right[-2::-1]], top
    # ---- a piece of wall that looks along +z, with an arch in it. hole = (middle, sill, width, height). Behind it a niche `depth` deep, closed by `back` (None = open)
    def bay(self, x0, x1, y0, y1, z, hole=None, depth=.8, slot='shade', skin=STONE, reveal='deep', back='dark', backskin=PLAIN, frame=None, fw=.35, fd=.22, sharp=1.0, n=8, sill=True, moss=None, z1=None):
        if self.far: z -= .1; n = 4; frame = None
        elif hole and hole[2] < 2.3: n = min(n, 6)
        Q = lambda a, b, c, d, s=slot, k=skin: self.quad(a, b, c, d, s, k, moss=moss) if abs(b[0] - a[0]) + abs(b[2] - a[2]) + abs(b[1] - a[1]) > 1e-4 and abs(d[1] - a[1]) + abs(d[2] - a[2]) + abs(d[0] - a[0]) > 1e-4 else None
        if not hole: return Q((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z))
        cx, s, w, h = hole; r = w / 2; _, top = self.head(cx, 0, w, sharp, n); sp = s + h - top; A, _ = self.head(cx, sp, w, sharp, n)
        if s > y0: Q((x0, y0, z), (x1, y0, z), (x1, s, z), (x0, s, z))
        for a, b in ((x0, cx - r), (cx + r, x1)):
            if b - a > .01: Q((a, s, z), (b, s, z), (b, sp, z), (a, sp, z)); Q((a, sp, z), (b, sp, z), (b, y1, z), (a, y1, z))
        for a, b in zip(A, A[1:]): self.quad((b[0], b[1], z), (a[0], a[1], z), (a[0], y1, z), (b[0], y1, z), slot, skin, moss=moss)
        line = [(cx + r, s)] + A + [(cx - r, s)]; zb = z - depth
        if depth:
            for a, b in zip(line, line[1:]): self.quad((a[0], a[1], z), (b[0], b[1], z), (b[0], b[1], zb), (a[0], a[1], zb), reveal, skin, moss=moss)
            self.quad((cx - r, s, z), (cx + r, s, z), (cx + r, s, zb), (cx - r, s, zb), reveal, skin, moss=moss)
        if back: self.fill(line, zb, back, backskin)
        if frame:
            f = z + fd; out = [(cx + r + fw, s)] + [(cx + (p[0] - cx) * (1 + fw / r), sp + (p[1] - sp) * (1 + fw / top)) for p in A] + [(cx - r - fw, s)]; c = fw * .28
            for a, b, p, q in zip(line, line[1:], out, out[1:]):
                mix = lambda u, v, t: (u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t); a2, b2 = mix(a, p, .3), mix(b, q, .3)
                self.quad((b[0], b[1], z - .02), (a[0], a[1], z - .02), (a2[0], a2[1], f), (b2[0], b2[1], f), frame, skin, moss=moss); self.quad((b2[0], b2[1], f), (a2[0], a2[1], f), (p[0], p[1], f - .06), (q[0], q[1], f - .06), frame, skin, moss=moss); self.quad((q[0], q[1], f - .06), (p[0], p[1], f - .06), (p[0], p[1], z), (q[0], q[1], z), frame, skin, moss=moss)
            if sill: self.box(cx, z + fd * .6, w + fw * 2.6, fd * 2.4, s - .32, s, frame, skin, cut=.07, moss=moss)
        return sp, zb
    def fill(self, line, z, slot, skin=PLAIN, moss=0):          # closes an arch outline (right foot ... left foot) with a flat face
        n = len(line)
        for i in range((n - 1) // 2):
            a, b, c, d = line[i], line[i + 1], line[n - 2 - i], line[n - 1 - i]; p = [(d[0], d[1], z), (a[0], a[1], z), (b[0], b[1], z)] + ([(c[0], c[1], z)] if i + 1 != n - 2 - i else []); self.face(p, slot, skin, moss=moss)
    # ---- stone lattice in a tall window: posts, two small arches, a ring on top. broken 0..1 = how much is missing
    def lattice(self, cx, s, w, h, z, slot='stoneDim', broken=.3, posts=1, sharp=1.0, t=.13):
        if self.far: return
        _, top = self.head(cx, 0, w, sharp); sp = s + h - top; step = w / (posts + 1)
        for i in range(posts):
            x = cx - w / 2 + step * (i + 1); cut = self.rnd(.2, .8) if self.rnd() < broken else 1; self.rod((x, s, z), (x, s + (sp - s) * cut, z), t, slot, STONE, 4)
            if cut < 1 and self.rnd() < .6: self.rod((x, sp, z), (x, sp - (sp - s) * self.rnd(.05, .25), z), t, slot, STONE, 4)
        for i in range(posts + 1):
            if self.rnd() < broken * .8: continue
            A, _ = self.head(cx - w / 2 + step * (i + .5), sp, step, sharp, 4)
            for a, b in zip(A, A[1:]): self.rod((*a, z), (*b, z), t * .9, slot, STONE, 4)
        R = w * .2; y = sp + top * .50; m = 8
        for i in range(m):
            if self.rnd() < broken * .9: continue
            a, b = i / m * math.tau, (i + 1) / m * math.tau; self.rod((cx + math.cos(a) * R, y + math.sin(a) * R, z), (cx + math.cos(b) * R, y + math.sin(b) * R, z), t * .9, slot, STONE, 4)
    # ---- a window half walled up with rubble
    def walled(self, cx, s, w, h, z, slot='stoneDim'):
        y = s; n = 3
        for i in range(n): x = cx - w / 2 + w * (i + .5) / n; self.box(x, z - .2, w / n, .5, s, s + h * self.rnd(.75, 1.1), slot, RUBBLE, cut=.12)
    # ---- a crumbled top: a row of uneven stones along x from x0 to x1
    def crumble(self, x0, x1, z, d, y, slot, amp=1.2, step=1.3, skin=STONE, gap=.15, moss=None):
        x = x0; step *= 1.9 if self.far else 1
        while x < x1 - .3:
            w = min(self.rnd(.7, 1.3) * step, x1 - x)
            if self.rnd() > gap: self.box(x + w / 2, z + self.rnd(-.06, .06), w + .02, d * self.rnd(.82, 1.02), y - .4, y + amp * self.rnd(.1, 1), slot, skin, cut=.11, moss=moss)
            x += w
    # ---- a buttress in stages: stages = [(top, width, depth), ...] from the foot up; its back stays at zb
    def buttress(self, x, zb, y0, stages, slot='shade', cap=None, trim=None):
        for i, (y, w, d) in enumerate(stages):
            nw, nd = (stages[i + 1][1:] if i + 1 < len(stages) else (w * .5, d * .3)); self.box(x, zb + d / 2, w, d, y0, y, slot, cut=.12)
            if trim and i + 1 < len(stages): self.box(x, zb + d / 2 + .02, w + .24, d + .24, y - .1, y + .2, trim, cut=.08)
            h = max(.5, (d - nd) * 1.3); X, x1 = w / 2, nw / 2; y2 = y + (.2 if trim else 0); f, b = zb + d, zb + nd; p = [(x - X, y2, f), (x + X, y2, f), (x + x1, y2 + h, b), (x - x1, y2 + h, b)]          # sloped shoulder
            self.quad(*p, cap or slot, STONE); self.quad((x + X, y2, f), (x + X, y2, zb), (x + x1, y2 + h, zb), (x + x1, y2 + h, b), slot, STONE); self.quad((x - X, y2, zb), (x - X, y2, f), (x - x1, y2 + h, b), (x - x1, y2 + h, zb), slot, STONE); y0 = y2
    # ---- a sheet of natural rock behind a hole, looks along +z
    def rock(self, x0, x1, y0, y1, z, out=1.6, step=1.5, slot='coral', seed=0):
        if self.far: step = 4
        nx, ny = max(2, round((x1 - x0) / step)), max(2, round((y1 - y0) / step)); g = {}
        for i in range(nx + 1):
            for j in range(ny + 1):
                x, y = x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny; e = 0 < i < nx and 0 < j < ny; q = noise.noise(Vector((x * .33 + seed, y * .42, 3.1))); q2 = noise.noise(Vector((x * .9, y * 1.1 + seed, 7.7))); g[i, j] = Vector((x + (q2 * .7 if e else 0), y + (q * .8 if e else 0), z + (abs(q) * 1.5 + q2 * .45) * out))
        for i in range(nx):
            for j in range(ny):
                a, b, c, d = g[i, j], g[i + 1, j], g[i + 1, j + 1], g[i, j + 1]; s = slot if (y0 + (y1 - y0) * (j + .5) / ny + .12 * i) % 6.5 > 1.4 else 'sand'
                for t in (((a, b, c), (a, c, d)) if (i + j) % 2 else ((a, b, d), (b, c, d))): self.face(list(t), s, PLAIN)
    def boulder(self, x, y, z, r, slot='coral', skin=PLAIN, flat=.7, seed=None):          # a lump of rock
        s = self.rnd(0, 99) if seed is None else seed; n, m = (5, 2) if self.far else (7, 3); P = lambda i, j: (lambda a, b: (lambda v: V(x, y, z) + v * r * (1 + .45 * noise.noise(v * 1.3 + Vector((s, 0, 0)))) * (.9 if self.far else 1))(Vector((math.sin(a) * math.sin(b), math.cos(b) * flat, math.cos(a) * math.sin(b)))))(i / n * math.tau, .15 + j / m * 1.9)
        top = [P(i, 0) for i in range(n)]; self.face(top, slot, skin)
        for i in range(n):
            for j in range(m): a, b, c, d = P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j); self.face([a, b, c], slot, skin); self.face([a, c, d], slot, skin)
    # ---- ivy: leaves over a body of moss, hanging down a wall. on(u, y) gives a point of the wall and its normal
    def ivy(self, on, u, y, long, wide=1.0, thick=1.0, slots=('ivy', 'ivy', 'moss', 'leaf'), size=.4):
        steps = max(3, round(long / (2.4 if self.far else .8))); mid = []; drift = 0
        for i in range(steps + 1): drift += self.rnd(-.25, .25); t = i / steps; mid.append((u + drift, y - long * t, wide * (1 - t) ** .6 * (.75 + .25 * math.sin(i * 1.9)) + .06))
        for (u0, v0, w0), (u1, v1, w1) in zip(mid, mid[1:]):
            K = .42 if self.far else .25; q = [on(u1 - w1 * K, v1), on(u1 + w1 * K, v1), on(u0 + w0 * K, v0), on(u0 - w0 * K, v0)]; self.quad(*[p + n * .07 for p, n in q], 'moss', PLAIN, moss=0)
            if self.far: continue
            for _ in range(max(1, round((v0 - v1) * (w0 + .3) * 8 * thick))):
                uu, vv, s = u0 + (u1 - u0) * .5 + self.rnd(-.54, .54) * (w0 + .1), self.rnd(v1, v0), size * self.rnd(.65, 1.25); p, n = on(uu, vv); side = Vector((0, 1, 0)).cross(n).normalized(); up = n.cross(side); a = self.rnd(-.7, .7); d = (up * -math.cos(a) + side * math.sin(a)); e = n.cross(d); o = p + n * self.rnd(.12, .26); tip = o + d * s + n * self.rnd(.02, .3) * s; rib = o + d * s * .4 + n * .14 * s; slot = slots[self.r.randrange(len(slots))]
                self.face([o, tip, rib + e * s * .44 - n * .10 * s], slot, PLAIN, [n + up * .5 + e * .5] * 3, moss=0); self.face([o, rib - e * s * .44 - n * .10 * s, tip], slot, PLAIN, [n + up * .5 - e * .5] * 3, moss=0)
    def root(self, pts, r, slot='woodDark'):          # a root: a bent rod that gets thinner
        for i, (a, b) in enumerate(zip(pts, pts[1:])): n = len(pts) - 1; self.rod(a, b, r * (1 - .8 * i / n), slot, PLAIN, 5, r * (1 - .8 * (i + 1) / n))
    # ---- a stripe of damp and moss running down a wall under a sill, soft at its edges. Same stone behind, so only the green shows
    def stain(self, on, u, y, long, wide, slot, lift=.015, k=1.0, skin=STONE):
        if self.far: return
        for (a, b, m) in ((0, .35, (.55, .95)), (.35, 1, (.95, 0))):
            for s in (-1, 1):
                W = lambda t: wide * (1 - .55 * t); pts = [(u, a), (u + s * W(a), a), (u + s * W(b), b), (u, b)]; mo = [m[0] * k, 0, 0, m[1] * k]; pts, mo = (pts, mo) if s < 0 else (pts[::-1], mo[::-1]); q = [on(p, y - long * t) for p, t in pts]; self.face([p + n * lift for p, n in q], slot, skin, [n for _, n in q], [(p, y - long * t) for p, t in pts], mo)
    # ---- throw away every face that nobody can ever see (backs of stones inside a wall). block = extra faces that hide things: the rock behind, the ground
    def cull(self, block=(), rays=130):
        P, F = list(self.P), list(self.F)
        for q in block: b = len(P); P += [V(p) for p in q]; F.append(tuple(range(b, b + len(q))))
        tree = bvhtree.BVHTree.FromPolygons(P, F); dirs = []
        for i in range(rays): y = 1 - (i + .5) / rays * 2; u = math.sqrt(1 - y * y); dirs.append(Vector((math.cos(i * 2.39996) * u, y, math.sin(i * 2.39996) * u)))
        def seen(f):
            pts = [self.P[i] for i in f]; c = sum(pts, Vector()) / len(pts); n = (pts[1] - pts[0]).cross(pts[2] - pts[0])
            if n.length < 1e-9: return False
            n.normalize(); D = [d for d in dirs if d.dot(n) > .05]
            q = [c] + [p.lerp(c, .12) for p in pts]
            for i in range(1, len(pts) - 1):          # big faces: a net of points, half a meter apart
                a, b, e = pts[0], pts[i], pts[i + 1]; m = min(14, int(max((b - a).length, (e - a).length, (e - b).length) / .55))
                q += [a + (b - a) * ((u + .33) / m) + (e - a) * ((v + .33) / m) for u in range(m) for v in range(m - u)] if m > 1 else []
            return any(tree.ray_cast(p + n * .012, d, 200)[0] is None for p in q for d in D)
        keep = [f for f in self.F if seen(f)]; print('   hidden:', len(self.F) - len(keep), 'of', len(self.F)); new = {}; idx = []
        for f in keep:
            for i in f:
                if i not in new: new[i] = len(idx); idx.append(i)
        self.F = [tuple(new[i] for i in f) for f in keep]; self.P, self.N, self.UV, self.C = [[L[i] for i in idx] for L in (self.P, self.N, self.UV, self.C)]
    # ---- moss and age at the end: f(point, normal) -> 0..1; leaves, dark holes and iron stay as they are
    def age(self, f, keep=('ivy', 'leaf', 'dark', 'iron', 'saffron', 'glass')):
        no = {SLOTS.index(s) for s in keep}
        for p, n, c in zip(self.P, self.N, self.C):
            if int(c[1] * 255 / 8) not in no: c[3] = max(0, min(1, max(c[3], f(p, n))))
def flat(z): return lambda u, y: (Vector((u, y, z)), Vector((0, 0, 1)))
def curved(R, x=0, z=0, arc=None): return lambda u, y: (lambda t, r: (Vector((x + math.sin(t) * r, y, z + math.cos(t) * r)), Vector((math.sin(t), 0, math.cos(t)))))(u / (arc or (R(y) if callable(R) else R)), R(y) if callable(R) else R)
# ---- things that stand around: each at the origin of the place K.at(...) puts it, on y = 0
def barrel(k, r=.42, h=1.15, slot='wood', n=10):
    k.turn(0, 0, [(r * .82, 0), (r * .97, h * .25), (r, h * .5), (r * .97, h * .75), (r * .82, h)], n, slot, PLANKS, sharp=60); k.turn(0, 0, [(r * .82, h), (r * .74, h), (r * .74, h - .06), (0, h - .06)], n, 'woodDark', PLANKS)
    for y in (.2, .78): q = r * (.95 if y < .5 else .955); k.turn(0, 0, [(q, h * y - .045), (q + .035, h * y - .04), (q + .035, h * y + .04), (q, h * y + .045)], n, 'iron', PLAIN)
def sack(k, r=.36, h=.85, slot='cream', n=8, lean=0):          # a full sack with its tied ears
    with k.at(0, 0, 0, 0, 0, lean): k.turn(0, 0, [(r * .7, 0), (r * 1.05, h * .14), (r, h * .5), (r * .72, h * .78), (r * .28, h * .9), (r * .42, h * 1.02), (r * .1, h * 1.0)], n, slot, PLAIN, sharp=70); k.turn(0, 0, [(r * .30, h * .86), (r * .38, h * .9), (r * .30, h * .94)], n, 'rope', PLAIN)
def logs(k, w, rows, l=.7, r=.13, slot=('wood', 'woodDark', 'woodPale')):          # firewood: round ends look along +z
    for j in range(rows):
        n = int(w / (r * 2.05)) - j % 2
        for i in range(n):
            if j == rows - 1 and k.rnd() < .4: continue
            x = -w / 2 + r + (i + .5 * (j % 2)) * r * 2.05; y = r + j * r * 1.75; q = r * k.rnd(.82, 1.05); z = k.rnd(-.06, .08); s = slot[k.r.randrange(3)]
            for m in range(5 if not k.far else 3): c = 5 if not k.far else 3; a, b = [(t / c) * math.tau + i for t in (m, m + 1)]; P = lambda t, zz: (x + math.cos(t) * q, y + math.sin(t) * q, zz); k.face([P(a, l / 2 + z), P(b, l / 2 + z), P(b, -l / 2), P(a, -l / 2)][::-1], s, PLANKS, [(math.cos(t), math.sin(t), 0) for t in (a, b, b, a)][::-1])
            c = 5 if not k.far else 3; k.face([(x + math.cos(t / c * math.tau + i) * q, y + math.sin(t / c * math.tau + i) * q, l / 2 + z) for t in range(c)], 'woodPale', PLAIN)
def wheel(k, R=.8, t=.1, n=12, spokes=6):          # stands upright, its axle along z
    r = R - .13
    for i in range(n):
        a, b = i / n * math.tau, (i + 1) / n * math.tau; P = lambda q, u, z: (math.cos(u) * q, math.sin(u) * q, z); k.face([P(R, a, t / 2), P(R, b, t / 2), P(r, b, t / 2), P(r, a, t / 2)], 'wood', PLANKS); k.face([P(R, a, -t / 2), P(r, a, -t / 2), P(r, b, -t / 2), P(R, b, -t / 2)], 'wood', PLANKS); k.face([P(R, a, -t / 2), P(R, b, -t / 2), P(R, b, t / 2), P(R, a, t / 2)], 'iron', PLAIN); k.face([P(r, a, t / 2), P(r, b, t / 2), P(r, b, -t / 2), P(r, a, -t / 2)], 'woodDark', PLAIN)
    for i in range(spokes): a = i / spokes * math.tau + .2; k.rod((0, 0, 0), (math.cos(a) * r, math.sin(a) * r, 0), .045, 'woodPale', PLANKS, 4)
    with k.at(0, 0, 0, 0, 90): k.turn(0, 0, [(0, -t * 1.1), (.13, -t * 1.1), (.15, 0), (.13, t * 1.1), (0, t * 1.1)], 6, 'woodDark', PLANKS)
