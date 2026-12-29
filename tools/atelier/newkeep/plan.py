# The mason's kit for the INSIDE of the new Drowned Keep. Same stones, colors and paint as its outside (tools/atelier/newvale/: kit.py, ruin.py, keep.py).
#   Keep = Ruin + walls with doors in them, vaulted passages, the round shaft. The shape comes from the game itself (shape.mjs), so what one sees is what one walks on.
#   Every hall or passage is one part (k.part('toll')), so the game can leave out what nobody sees. Light is worked out afterwards (bake.py).
import sys, os, json, math, subprocess
KEEPDIR = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(KEEPDIR, '../newvale'))
from ruin import *
S = json.loads(subprocess.check_output(['node', os.path.join(KEEPDIR, 'shape.mjs')])); SH = S['shaft']; SX, SZ = SH['at']; R = SH['r']; BOT = SH['bottom']; DEG = math.pi / 180; SLAB = S['slab']
LIST = S['list']; BY = {}
for s in LIST: BY.setdefault(s['id'], s)
clamp = lambda v, a, b: max(a, min(b, v)); hyp = math.hypot
def around(a, r): return SX + math.sin(a * DEG) * r, SZ - math.cos(a * DEG) * r
# ---- the same questions as js/runs/deep/floors.js: how far inside of a surface, how high is it there
def near(line, x, z):
    d = 1e9; h = 0
    for (ax, az, ah), (bx, bz, bh) in zip(line, line[1:]):
        dx, dz = bx - ax, bz - az; t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz or 1e-9), 0, 1); q = hyp(x - ax - dx * t, z - az - dz * t)
        if q < d: d = q; h = ah + (bh - ah) * t
    return d, h
def edges(poly):
    mx = sum(p[0] for p in poly) / len(poly); mz = sum(p[1] for p in poly) / len(poly); E = []
    for p, q in zip(poly, poly[1:] + poly[:1]):
        l = hyp(q[0] - p[0], q[1] - p[1]) or 1; n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]
        if (mx - p[0]) * n[0] + (mz - p[1]) * n[1] < 0: n = [-n[0], -n[1]]
        E.append((p, q, n, l))
    return E          # n looks into the room
for s in LIST:
    if s.get('poly'): s['edges'] = edges(s['poly'])
def inside(s, x, z):
    b = s['box']
    if x < b[0] - 3 or z < b[1] - 3 or x > b[2] + 3 or z > b[3] + 3: return -9
    if s['kind'] == 'way': return s['w'] / 2 - near(s['line'], x, z)[0]
    if s['id'] == 'ropes': return R - hyp(x - SX, z - SZ)
    return min((x - p[0]) * n[0] + (z - p[1]) * n[1] for p, q, n, l in s['edges'])
def height(s, x, z): return near(s['line'], x, z)[1] if s['kind'] == 'way' else s['y']
CLOSED = [s for s in LIST if not s['open'] and s['id'] != 'ropes']; WAYS = [s for s in CLOSED if s['kind'] == 'way']
def others(x, z, own, by=0.0, floor=False):          # what is open at (x, z) besides `own`: [(from, to) in height]
    out = [(BOT, 99)] if hyp(x - SX, z - SZ) < R - by else []
    for s in CLOSED:
        if s is own or floor and s['kind'] == 'way' and WAYS.index(s) > WAYS.index(own): continue          # floor: where two ways meet, the first one lays it
        if inside(s, x, z) > by: h = height(s, x, z); out.append((h - .02, h + s['roof']))
    return sorted(out)
def stair_h(s, q):          # height of a stair in the shaft at angle q
    a, b = s['arc']['a'], s['arc']['b']; f = 0 if s.get('last') else SH['overlap']; t = clamp((q - a - SH['overlap']) / (b - a - SH['overlap'] - f), 0, 1); return s['stair']['top'] + (s['stair']['bottom'] - s['stair']['top']) * t

class Keep(Ruin):
    def __init__(self, seed=5, grid=2.6): super().__init__(grid, seed); self.parts = []; self.fires = []; self.falls = []; self.name = None
    def part(self, name): self.parts.append((len(self.F), name))          # everything from here on belongs to this part
    def box(self, *a, bottom=True, **o): super().box(*a, bottom=bottom, **o)          # inside a building one looks up at things: no stone without an underside (what nobody can see is thrown away in bake.py)
    def pick(self, L): return L[self.r.randrange(len(L))]
    # a fire basket on a wall that looks along +z: iron arm and bowl. Its place and strength are remembered (light, flames)
    def cresset(self, x, y, z=0, size=1.0, power=1.0):
        s = size; self.box(x, z + .06, .34 * s, .14, y - .75 * s, y + .1 * s, 'iron', PLAIN, cut=.03); self.rod((x, y - .5 * s, z + .1), (x, y - .1 * s, z + .52 * s), .05 * s, 'iron', PLAIN, 5); self.rod((x, y - .06 * s, z + .1), (x, y - .06 * s, z + .52 * s), .05 * s, 'iron', PLAIN, 5)
        self.turn(x, z + .56 * s, [(.07 * s, y - .16 * s), (.24 * s, y - .02 * s), (.31 * s, y + .22 * s), (.27 * s, y + .22 * s), (.2 * s, y + .06 * s), (0, y + .06 * s)], 8, 'iron', PLAIN)
        for i in range(6): a = i / 6 * math.tau; self.rod((x + math.sin(a) * .28 * s, y + .2 * s, z + .56 * s + math.cos(a) * .28 * s), (x + math.sin(a) * .36 * s, y + .44 * s, z + .56 * s + math.cos(a) * .36 * s), .025 * s, 'iron', PLAIN, 4)
        self.fire(x, y + .2 * s, z + .56 * s, .62 * s, power)
    def brazier(self, x, z, y=0, size=1.0, power=1.4):          # a fire bowl on three legs
        s = size; self.turn(x, z, [(.12 * s, y + .62 * s), (.46 * s, y + .8 * s), (.58 * s, y + 1.05 * s), (.5 * s, y + 1.05 * s), (.36 * s, y + .86 * s), (0, y + .84 * s)], 10, 'iron', PLAIN)
        for i in range(3): a = i / 3 * math.tau + .3; self.rod((x + math.sin(a) * .56 * s, y, z + math.cos(a) * .56 * s), (x + math.sin(a) * .3 * s, y + .82 * s, z + math.cos(a) * .3 * s), .05 * s, 'iron', PLAIN, 5)
        self.fire(x, y + 1.0 * s, z, 1.0 * s, power)
    def fire(self, x, y, z, size, power): self.fires.append((len(self.P), self.M @ Vector((x, y, z)), size, power))
    # ---- a wall from corner to corner that looks into a room, with the ways that go through it. fn(k, x0, x1, y0, y1) builds each free stretch between the doors
    def room_wall(self, s, edge, fn, y1=None, slot='shade', frame='stoneDim', door=None, tall=None):
        p, q, n, l = edge; y0 = s['y']; y1 = y1 or y0 + s['roof']; yaw = math.degrees(math.atan2(n[0], n[1])); mx, mz = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2; tx, tz = math.cos(yaw * DEG), -math.sin(yaw * DEG); open_ = []; N = max(2, round(l / .1))
        for w in WAYS:
            hit = []
            for i in range(N + 1):
                x = -l / 2 + l * i / N; X, Z = mx + tx * x, mz + tz * x
                if inside(w, X, Z) > .04:
                    if not hit or x - hit[-1][-1][0] > .25 or abs(height(w, X, Z) - hit[-1][-1][1]) > 1.2: hit.append([])          # the same way may pass a wall twice, once on its way out and once far below: that is two doors, not a wide one
                    hit[-1].append((x, height(w, X, Z)))
            for hit in hit:
                h = sum(v for _, v in hit) / len(hit)
                if h + w['roof'] > y0 + .3 and h < y1 - .3: open_.append((hit[0][0], hit[-1][0], h, h + w['roof'], w))
        if s.get('hole') and abs(mx - s['hole']['x']) < .4: h = s['hole']; a, b = sorted(((h['z'][0] - mz) * tz, (h['z'][1] - mz) * tz)); open_.append((a, b, h['y'][0], h['y'][1], None))
        self.wall_ = (-l / 2, l / 2)
        with self.at(mx, 0, mz, yaw):
            cols = []; open_.sort(); x = -l / 2
            for a, b, lo, hi, w in open_:
                f = .75; a2, b2 = max(-l / 2, a - f), min(l / 2, b + f)
                if cols and a2 < cols[-1][1]: cols[-1][1] = max(b2, cols[-1][1]); cols[-1][2].append((a, b, lo, hi, w))
                else: cols.append([a2, b2, [(a, b, lo, hi, w)]])
            for a, b, D in cols:
                if a - x > .05: fn(self, x, a, y0, y1)
                self.doors(a, b, y0, y1, sorted(D, key=lambda d: d[2]), slot, frame, door); x = b
            if l / 2 - x > .05: fn(self, x, l / 2, y0, y1)
        return open_
    def backing(self, x0, x1, y0, y1, zb, hole, slot='shade', skin=STONE, sharp=1.0, n=8):          # the other side of a wall with a door in it, for whoever comes out of the passage. The same arch as in bay()
        cx, s, w, h = hole; r = w / 2; n = min(n, 6) if w < 2.3 else n; _, top = self.head(cx, 0, w, sharp, n); sp = s + h - top; A, _ = self.head(cx, sp, w, sharp, n)
        Q = lambda a, b, c, d: self.quad((b[0], b[1], zb), (a[0], a[1], zb), (d[0], d[1], zb), (c[0], c[1], zb), slot, skin, grid=1.2) if abs(b[0] - a[0]) > 1e-3 and abs(d[1] - a[1]) + abs(c[1] - b[1]) > 1e-3 else None
        if s > y0: Q((x0, y0), (x1, y0), (x1, s), (x0, s))
        for a, b in ((x0, cx - r), (cx + r, x1)): Q((a, s), (b, s), (b, sp), (a, sp)); Q((a, sp), (b, sp), (b, y1), (a, y1))
        for a, b in zip(A, A[1:]): Q((b[0], b[1]), (a[0], a[1]), (a[0], y1), (b[0], y1))
    def doors(self, x0, x1, y0, y1, D, slot, frame, door=None):          # a strip of wall with one or more doors above each other
        y = y0
        for i, (a, b, lo, hi, w) in enumerate(D):
            top = y1 if i == len(D) - 1 else (hi + D[i + 1][2]) / 2; s = max(y, lo); 
            if w is None: self.window_hole(x0, x1, y, top, a, b, lo, hi, slot, frame); y = top; continue
            rough = w['secret'] or w['w'] < 3.9; self.bay(x0, x1, y, top, 0, ((a + b) / 2, s, b - a + .02, hi - s - .15), .55, slot, RUBBLE if rough else STONE, reveal='shade', back=None, frame=None if rough and w['secret'] else frame, fw=.42 if not rough else .3, fd=.24, sharp=.62, n=10, sill=False); self.backing(max(a - 1.4, min(a, self.wall_[0])), min(b + 1.4, max(b, self.wall_[1])), s - .8, hi + .5, -.55, ((a + b) / 2, s, b - a + .02, hi - s - .15), slot if rough else 'deep', RUBBLE if rough else STONE, .62, 10)
            for sg, e in ((-1, self.wall_[0]), (1, self.wall_[1])):          # a way that slips past the corner of the room: the end of the wall is stone too
                if (a - 1.4 < e if sg < 0 else b + 1.4 > e): q = [(e, s - .8, .02), (e, s - .8, -.56), (e, hi + .5, -.56), (e, hi + .5, .02)]; self.quad(*(q if sg > 0 else [q[1], q[0], q[3], q[2]]), slot, RUBBLE if rough else STONE, grid=1.2)
            y = top
    # ---- a round room: its wall is many short pieces, and a door cut into each of them came out as two or three thin arches side by side. So every way in gets one thick piece of wall of its own,
    # a portal that stands across the way: solid in front, behind and at its sides, with one arch through it. fn builds the free pieces of the wall as in room_wall
    def round_wall(self, s, fn, slot='shade'):
        y0 = s['y']; y1 = y0 + s['roof']; doors = []
        for w in WAYS:
            L = w['line']
            for i in range(len(L) - 1):
                a, b = L[i], L[i + 1]; u, v = inside(s, a[0], a[1]), inside(s, b[0], b[1])
                if (u > 0) == (v > 0) or abs(a[2] - y0) > 2.5: continue
                t = u / (u - v); dx, dz = (b[0] - a[0], b[1] - a[1]) if u > 0 else (a[0] - b[0], a[1] - b[1]); l = hyp(dx, dz); doors.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, dx / l, dz / l, w, a[2] + (b[2] - a[2]) * t))          # dx, dz leads out of the room
        for p, q, n, l in s['edges']:
            yaw = math.degrees(math.atan2(n[0], n[1])); mx, mz = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2; tx, tz = math.cos(yaw * DEG), -math.sin(yaw * DEG); N = max(4, round(l / .08)); free = []
            for i in range(N):
                x = -l / 2 + l * (i + .5) / N; X_, Z_ = mx + tx * x, mz + tz * x; shut = any(abs((X_ - cx) * -dz + (Z_ - cz) * dx) < w['w'] / 2 + .2 and hyp(X_ - cx, Z_ - cz) < w['w'] for cx, cz, dx, dz, w, _ in doors)
                if not shut:
                    if free and abs(free[-1][1] - (x - l / N / 2)) < 1e-6: free[-1][1] = x + l / N / 2
                    else: free.append([x - l / N / 2, x + l / N / 2])
            with self.at(mx, 0, mz, yaw):
                for a, b in free: fn(self, a, b, y0, y1)
        for cx, cz, dx, dz, w, h in doors:
            H = w['w'] / 2 + .62; r = min(s['r']); front = r - math.sqrt(max(.1, r * r - H * H)) + .12; back = .62; tall = min(w['roof'], 3.95) - .1; hole = (0, h, w['w'] - .24, tall)
            with self.at(cx - dx * front, 0, cz - dz * front, math.degrees(math.atan2(-dx, -dz))):          # z looks into the room
                self.bay(-H, H, y0 - .3, y1, 0, hole, front + back, slot, RUBBLE, reveal='shade', back=None, frame='stoneDim', fw=.34, fd=.2, sharp=.62, n=10, sill=False); self.backing(-H - .9, H + .9, y0 - .8, h + 5.2, -(front + back), hole, slot, RUBBLE, .62, 10)
                for sg in (-1, 1): q = [(sg * H, y0 - .3, 0), (sg * H, y0 - .3, -front - back), (sg * H, y1, -front - back), (sg * H, y1, 0)]; self.quad(*(q if sg > 0 else [q[1], q[0], q[3], q[2]]), 'shade', RUBBLE, grid=1.4)
                self.quad((-w['w'] / 2, h + .004, 0), (w['w'] / 2, h + .004, 0), (w['w'] / 2, h + .004, -front - back), (-w['w'] / 2, h + .004, -front - back), 'stoneDim', RUBBLE, grid=1.4)          # its threshold
    def window_hole(self, x0, x1, y, top, a, b, lo, hi, slot, frame): self.bay(x0, x1, y, top, 0, ((a + b) / 2, lo, b - a, hi - lo), 1.2, slot, STONE, back=None, frame=frame, fw=.6, fd=.35, sharp=.8, n=12)
    # ---- blind arches side by side between x0 and x1, each a niche with a window's stone lattice, some walled up, some plain
    def arcade(self, x0, x1, y0, y1, z=0, step=4.4, slots=('shade', 'deep', 'shade', 'slate'), sill=1.2, head=1.2, depth=.7, frame='stoneDim', broken=.35, base=True, plain=.2, skin=STONE):
        L = x1 - x0
        if L < 1.9: self.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z), slots[0], skin); return
        n = max(1, round(L / step)); w = L / n
        for i in range(n):
            a, b = x0 + w * i, x0 + w * (i + 1); c = (a + b) / 2; hw = min(w * .6, 3.4); hh = y1 - y0 - sill - head; sl = slots[self.r.randrange(len(slots))]
            if self.rnd() < plain or hh < 2 or w < 2: self.quad((a, y0, z), (b, y0, z), (b, y1, z), (a, y1, z), sl, skin); self.knobs(a + .3, b - .3, y0 + .4, y1 - .4, z, max(2, round(w * hh / 9)))
            else:
                self.bay(a, b, y0, y1, z, (c, y0 + sill, hw, hh), depth, sl, skin, reveal='deep', back='dark' if self.rnd() < .55 else 'deep', backskin=STONE, frame=frame, fw=.26, fd=.18, sharp=1.0, n=8); t = self.rnd()
                if t < .62: self.lattice(c, y0 + sill, hw, hh, z - depth * .55, 'stoneDim', broken)
                elif t < .8: self.walled(c, y0 + sill, hw, hh * .55, z - .25, 'shade')
                self.window(c, y0 + sill, hw, hh, z - depth + .04, t)          # KEEPDRESS
                self.knobs(a + .2, b - .2, y0 + .3, y0 + sill - .3, z, 1)
    glassy = None          # KEEPDRESS (dress.py sets it): a function that says whether this blind arch is a window, and what light stands behind it
    def window(self, c, y, w, h, z, t):
        tone = self.glassy and self.glassy(self, c, y, w, h, z, t)
        if not tone: return
        A, top = self.head(c, y + h - w * .866, w, 1.0, 8); n = 4; self.fill([(c + w / 2, y)] + A + [(c - w / 2, y)], z, 'glass', PLAIN); m = .045
        for i in range(1, n): x = c - w / 2 + w * i / n; self.box(x, z + .03, m, .05, y, y + h * (.80 if i != 2 else .97), 'iron', PLAIN, cut=0)
        for j in range(1, 1 + int(h / .55)): yy = y + j * .55; ww = w if yy < y + h - w * .866 else w * max(0, 1 - (yy - (y + h - w * .866)) / (w * .95)); self.box(c, z + .03, ww, .05, yy - m / 2, yy + m / 2, 'iron', PLAIN, cut=0) if ww > .2 else None
        self.pane(c, y + h * .45, z + .12, 0, w * .85, h * .8, tone)
    def knobs(self, x0, x1, y0, y1, z, n, slots=('shade', 'deep', 'slate', 'stoneDim')):          # single stones that stand out a little, on the joints of the picture
        for _ in range(n):
            if x1 - x0 > 1 and y1 - y0 > .4: self.boss(self.rnd(x0 + .4, x1 - .4), round(self.rnd(y0, y1) * 2) / 2 + .25, z, self.rnd(.6, 1.15), .47, self.rnd(.05, .16), self.pick(slots))
    def pier(self, x, y0, y1, w=1.2, out=.4, z=0, slot='shade', cap='stoneDim', foot=True, head=True):          # a flat pillar on a wall
        self.box(x, z + out / 2 - .1, w, out + .2, y0, y1, slot, cut=.09)
        if foot: self.box(x, z + out / 2 - .06, w + .3, out + .4, y0, y0 + .55, 'deep', cut=.1); self.box(x, z + out / 2 - .08, w + .16, out + .26, y0 + .55, y0 + .8, cap, cut=.07)
        if head: self.box(x, z + out / 2 - .06, w + .2, out + .3, y1 - .75, y1 - .45, cap, cut=.06); self.box(x, z + out / 2 - .04, w + .4, out + .5, y1 - .45, y1, slot, cut=.08, bottom=True)
    def ledge(self, x0, x1, y, out=.4, z=0, h=.45, slot='stoneDim', gap=.08, step=2.2):          # a row of long stones along a wall
        x = x0
        while x < x1 - .05:
            w = min(self.rnd(.75, 1.25) * step, x1 - x); w = x1 - x if x1 - x - w < .5 else w
            if self.rnd() > gap: self.box(x + w / 2, z + out / 2 - .1, w - .03, out + .2 + self.rnd(-.05, .05), y - h, y, slot if self.rnd() < .7 else 'shade', cut=.07, bottom=True)
            x += w
    def floor(self, poly, y, slot='shade', skin=STONE, step=2.6, holes=(), alt=None, moss=None):          # a floor of any convex outline, cut into squares so the light on it can change
        b = [min(p[0] for p in poly), min(p[1] for p in poly), max(p[0] for p in poly), max(p[1] for p in poly)]; E = edges(poly); nx, nz = max(1, round((b[2] - b[0]) / step)), max(1, round((b[3] - b[1]) / step))
        def clip(P, p, n):
            out = []
            for a, c in zip(P, P[1:] + P[:1]):
                da, dc = (a[0] - p[0]) * n[0] + (a[1] - p[1]) * n[1], (c[0] - p[0]) * n[0] + (c[1] - p[1]) * n[1]
                if da >= 0: out.append(a)
                if da * dc < 0: t = da / (da - dc); out.append((a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t))
            return out
        for i in range(nx):
            for j in range(nz):
                x0, x1, z0, z1 = b[0] + (b[2] - b[0]) * i / nx, b[0] + (b[2] - b[0]) * (i + 1) / nx, b[1] + (b[3] - b[1]) * j / nz, b[1] + (b[3] - b[1]) * (j + 1) / nz; P = [(x0, z1), (x1, z1), (x1, z0), (x0, z0)]
                for p, q, n, l in E: P = clip(P, p, n) if P else P
                if len(P) > 2: self.face([(x, y, z) for x, z in P], alt(i, j) if alt else slot, skin, moss=moss)
    def roof(self, poly, y, slot='deep', skin=STONE, step=3.2):
        m = len(self.F); a = len(self.P); self.floor(poly, y, slot, skin, step)
        for i in range(m, len(self.F)): self.F[i] = self.F[i][::-1]
        for i in range(a, len(self.P)): self.N[i] = -self.N[i]

    # ---- a walled passage with steps, a low vault and ribs. rough = the old side ways: rubble instead of cut stone
    def passage(self, s, rough=False, ribs=4.6, slot='shade'):
        N = s['line']; w = s['w'] / 2; flat_ = s['roof'] < 5; crown = s['roof'] - .05; spring = crown - (.9 if flat_ else 1.75); skin = RUBBLE if rough else STONE; m = 6
        L = []          # finer line, a point every quarter meter
        for a, b in zip(N, N[1:]):
            for t in (0, .5): L.append([a[i] + (b[i] - a[i]) * t for i in range(3)])
        L.append(N[-1]); D = []
        for i, q in enumerate(L): a, b = L[max(0, i - 1)], L[min(len(L) - 1, i + 1)]; dx, dz = b[0] - a[0], b[1] - a[1]; l = hyp(dx, dz) or 1; D.append((dx / l, dz / l))
        run = [0]
        for a, b in zip(L, L[1:]): run.append(run[-1] + hyp(b[0] - a[0], b[1] - a[1]))
        prof = [(-w, spring)] + [(-math.cos(i / m * math.pi) * w, spring + math.sin(i / m * math.pi) * (crown - spring)) for i in range(1, m)] + [(w, spring)]; arc = [0]
        for a, b in zip(prof, prof[1:]): arc.append(arc[-1] + hyp(b[0] - a[0], b[1] - a[1]))
        P = lambda i, k, y: Vector((L[i][0] - D[i][1] * k, y, L[i][1] + D[i][0] * k)); free = lambda x, z, y, by=0.0: not any(lo < y < hi for lo, hi in others(x, z, s, by))
        # floor: one step for each half meter where it climbs, big flat stones where it is level
        steps = []; i = 0
        while i < len(L) - 1:
            j = min(i + 2, len(L) - 1); steps.append((i, j, (L[i][2] + L[j][2]) / 2 - .012)); i = j
        was = None
        for n, (i, j, y) in enumerate(steps):
            climbs = abs(L[i][2] - L[j][2]) > .04; sl = ('stoneDim' if n % 2 else slot) if climbs else (slot, 'slate', slot, 'deep')[(n // 5) % 4]
            for a, b in ((-w, 0), (0, w)):          # k = to the right hand when walking along the line
                c = P((i + j) // 2, (a + b) / 2, 0)
                if not any(lo < y + .05 < hi for lo, hi in others(c.x, c.z, s, .35, True)): q = [P(i, a, y), P(i, b, y), P(j, b, y), P(j, a, y)]; self.quad(*q, sl, skin, uv=[(a, run[i]), (b, run[i]), (b, run[j]), (a, run[j])], grid=9)
            if was is not None and abs(was - y) > .01:
                lo, hi = min(was, y), max(was, y); c = P(i, 0, 0)
                if free(c.x, c.z, hi - .02, .35): q = [P(i, -w, lo), P(i, w, lo), P(i, w, hi), P(i, -w, hi)]; self.quad(*(q if y > was else [q[1], q[0], q[3], q[2]]), 'deep', skin, grid=9)
            was = y
        # walls and vault: pieces of about a meter, shorter next to a door
        i = 0
        while i < len(L) - 1:
            j = i + 1; mixed = lambda e: any(inside(o, *P(e, k, 0).xz) > -1.6 for o in CLOSED if o is not s for k in (-w, w)) or hyp(L[e][0] - SX, L[e][1] - SZ) < R + 1.6
            if not mixed(i):
                turn = lambda e: abs(D[i][0] * D[e][1] - D[i][1] * D[e][0])
                while j < len(L) - 1 and run[j] - run[i] < 1.3 and turn(j) < .1 and not mixed(j): j += 1
            both = mixed(i) or mixed(j); c = (i + j) // 2 if j - i > 1 else i; mid = lambda k: (P(i, k, 0) + P(j, k, 0)) / 2; H = (L[i][2] + L[j][2]) / 2; ya, yb = L[i][2], L[j][2]
            for sg in (-1, 1):
                q = mid(sg * (w + .02)); cuts = [(lo, hi) for lo, hi in others(q.x, q.z, s) if hi > H - .3 and lo < H + spring]; y = H - .7
                for lo, hi in cuts + [(H + spring, 99)]:
                    if lo > y + .02:
                        e = lo >= H + spring - .01; b0 = y == H - .7; f = lambda yy, top: yy + (0 if not (top and e or not top and b0) else 1) * 0
                        A, B = P(i, sg * w, 0), P(j, sg * w, 0); a0, a1 = (ya - .7 if b0 else y), (yb - .7 if b0 else y); t0, t1 = (ya + spring if e else lo), (yb + spring if e else lo)
                        q4 = [(A.x, a0, A.z), (B.x, a1, B.z), (B.x, t1, B.z), (A.x, t0, A.z)]; uv = [(run[i], a0), (run[j], a1), (run[j], t1), (run[i], t0)]
                        if sg < 0: self.quad(*q4, slot if (int(run[i] / 6) % 3) else 'deep', skin, uv=uv)
                        if both: k_ = sg > 0; self.quad(*(q4 if k_ else [q4[1], q4[0], q4[3], q4[2]]), 'deep', skin, uv=uv if k_ else [uv[1], uv[0], uv[3], uv[2]])          # beside a door or a fork one may see it from behind
                        if sg > 0: self.quad(q4[1], q4[0], q4[3], q4[2], slot if (int(run[i] / 6) % 3) else 'deep', skin, uv=[uv[1], uv[0], uv[3], uv[2]])
                    y = max(y, hi)
            for n in range(m):
                (k0, h0), (k1, h1) = prof[n], prof[n + 1]; q = mid((k0 + k1) / 2)
                if not free(q.x, q.z, H + (h0 + h1) / 2 - .03): continue
                a, b, c4, d = P(i, k0, ya + h0), P(j, k0, yb + h0), P(j, k1, yb + h1), P(i, k1, ya + h1); nn = [Vector((-(L[e][0] and 0), 0, 0)) for e in (i, j)]
                def nrm(e, k, h): v = Vector((D[e][1] * k, -(h - spring) * 1.6 - .25, -D[e][0] * k)); return v.normalized()
                self.quad(a, b, c4, d, 'deep', skin, [nrm(i, k0, h0), nrm(j, k0, h0), nrm(j, k1, h1), nrm(i, k1, h1)], [(run[i], arc[n] + spring), (run[j], arc[n] + spring), (run[j], arc[n + 1] + spring), (run[i], arc[n + 1] + spring)], grid=9)
                if both: self.quad(b, a, d, c4, 'deep', skin, grid=9)
            i = j
        # ribs: a thick arch across the way, standing on two flat pillars
        total = run[-1]; cnt = int(total / ribs); spots = []
        for r_ in range(1, cnt + 1):
            at = total * (r_ - .5) / cnt; i = min(range(len(L)), key=lambda e: abs(run[e] - at)); ok = all(free(*P(i, k * 1.02, 0).xz, L[i][2] + h, -.9) for k in (-w, w) for h in (1.5, spring + .4)) and hyp(L[i][0] - SX, L[i][1] - SZ) > R + 1.0
            if ok: self.rib(L[i], D[i], w, spring, crown, .42 if not rough else .36, .26, rough); spots.append(i)
        return L, D, run, spots
    def rib(self, q, d, w, spring, crown, wide, out, rough=False):
        yaw = math.degrees(math.atan2(d[0], d[1])); y = q[2]
        with self.at(q[0], y, q[1], yaw):          # local z runs along the way, x across
            for s in (-1, 1): self.box(s * (w - out / 2 + .06), 0, out + .12, wide + .14, -.4, .7, 'deep', cut=.07); self.box(s * (w - out / 2 + .08), 0, out + .1, wide, .7, spring - .12, 'shade', cut=.06); self.box(s * (w - out / 2 - .02), 0, out + .24, wide + .2, spring - .2, spring + .06, 'stoneDim', cut=.06, bottom=True)
            n = 9
            for i in range(n):
                a, b = i / n * math.pi, (i + 1) / n * math.pi; Q = lambda t, o: (-math.cos(t) * (w - o), spring + math.sin(t) * (crown - spring - o * .9) + .05); sl = 'stoneDim' if i in (4,) else 'shade' if i % 2 else 'slate'; h = wide / 2
                (x0, y0), (x1, y1), (x2, y2), (x3, y3) = Q(a, out), Q(b, out), Q(b, -.1), Q(a, -.1)
                self.quad((x0, y0, -h), (x1, y1, -h), (x1, y1, h), (x0, y0, h), sl, STONE, grid=9)          # under
                self.quad((x1, y1, h), (x2, y2, h), (x3, y3, h), (x0, y0, h), sl, STONE, grid=9); self.quad((x0, y0, -h), (x3, y3, -h), (x2, y2, -h), (x1, y1, -h), sl, STONE, grid=9)

    # ---- the round shaft, written flat: x = meters along its wall (angle * r), y = height, z = from the wall toward the middle. Bent at the end
    def bend_in(self, m, fires=0):
        def go(p): a = p.x / R; r = R - p.z; return Vector((SX + math.sin(a) * r, p.y, SZ - math.cos(a) * r)), a
        for i in range(m, len(self.P)): q, a = go(self.P[i]); n = self.N[i]; s, c = math.sin(a), math.cos(a); self.P[i] = q; self.N[i] = Vector((n.x * c - n.z * s, n.y, n.x * s + n.z * c)).normalized()
        self.fires[fires:] = [(i, go(p)[0], s, w) for i, p, s, w in self.fires[fires:]]
X = lambda a: a * DEG * R          # angle in the shaft -> meters along its wall
WATER = [(s['box'] if s['id'] != 'ropes' else [SX - R, SZ - R, SX + R, SZ + R], s['y'] + s['water']) for s in LIST if s.get('water')]
def age(k, base):          # moss and damp: more on what faces up, much more along the water line
    def f(p, n):
        v = base - .07 + noise.noise(p * .16) * .42 + noise.noise(p * .5) * .28 + .16 * max(0, n.y)
        for b, y in WATER:
            if b[0] - 6 < p.x < b[2] + 6 and b[1] - 6 < p.z < b[3] + 6 and y - 1 < p.y < y + 3: v += .5 * (1 - max(0, p.y - y) / 3) * (.4 if n.y > .7 else 1)
        return v
    k.age(f, ('ivy', 'leaf', 'dark', 'iron', 'saffron', 'glass', 'rose', 'teal', 'cream', 'gold', 'rope', 'sea', 'sand', 'coral'))
