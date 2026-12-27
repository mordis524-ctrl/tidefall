# The heart of the new Drowned Keep: a round shaft 36 m wide and 85 m high. Walls in six stories, stairs, landings, the bridge, the beam wheel with its eleven ropes.
# Written flat (x = meters along the wall, y = height, z = toward the middle), bent at the end. Used by build.py.
from plan import *
STORY = [BOT, -20.4, -6.7, 7.6, 23.6, 37.4, 47.2]          # heights of the ledges
PIERS = [10.5, 40.5, 71.5, 97.5, 128.5, 154.5, 187, 219, 257, 283, 317.5, 343.6]          # flat pillars from the bottom to the top. No door comes near them
DOORS = []          # (angle, floor, width, way)
for w in WAYS:
    for q in (w['line'][0], w['line'][-1]):
        if hyp(q[0] - SX, q[1] - SZ) < R: a = math.degrees(math.atan2(q[0] - SX, SZ - q[1])) % 360; DOORS.append((a, q[2], w['w'], w))
OPEN = [s for s in LIST if s['open'] and s.get('arc')]; ZONES = (-5, 20)
zone = lambda y: 'shaft:low' if y < ZONES[0] else 'shaft:mid' if y < ZONES[1] else 'shaft:high'
crown = lambda a: 52 + 4.5 * abs(math.sin(a * DEG * 1.5 + .4)) + 2.4 * math.sin(a * DEG * 7) * math.sin(a * DEG * 3 + 1)
norm = lambda a, s: (a - (s['arc']['a'] + s['arc']['b']) / 2 + 180) % 360 - 180
def surf_at(a, y, by=1.2, r=16, but=None):          # does another floor go on here at this height?
    for s in OPEN:
        if s is but: continue
        h2 = (s['arc']['b'] - s['arc']['a']) / 2; q = norm(a, s)
        if abs(q) < h2 and s['arc']['r0'] - .01 < r < s['arc']['r1'] + .01:
            h = stair_h(s, q + (s['arc']['a'] + s['arc']['b']) / 2) if s['kind'] == 'stair' else (19 if s['id'] == 'landing' else s['y'])
            if abs(h - y) < by: return True
    return False

def wall(k):
    for i, a0 in enumerate(PIERS):
        a1 = PIERS[(i + 1) % len(PIERS)] + (360 if i == len(PIERS) - 1 else 0); x0, x1 = X(a0), X(a1); mid = (a0 + a1) / 2
        for j, (y0, y1) in enumerate(zip(STORY, STORY[1:])):
            k.part(zone(y0 + .5)); D = [d for d in DOORS if y0 - .5 < d[1] < y1 - 3 and abs((d[0] - mid + 180) % 360 - 180) < (a1 - a0) / 2]; deepness = (y0 + 28) / 75
            sl = ('deep', 'deep', 'shade', 'shade', 'shade', 'shade')[j]; mix = (('deep', 'slate', 'deep', 'shade'), ('deep', 'shade', 'deep', 'slate'), ('shade', 'deep', 'shade', 'slate'), ('shade', 'shade', 'slate', 'deep'), ('shade', 'shade', 'shade', 'slate'), ('shade', 'shade', 'slate', 'shade'))[j]
            if D:
                a, y, w, way = D[0]; c = x0 + ((a - a0) % 360) * DEG * R; hw = w / 2 + 1.35; big = w > 6; top = y1
                for u, v in ((x0, c - hw), (c + hw, x1)):
                    if v - u > .1: k.arcade(u, v, y0, y1, slots=mix, step=3.6, plain=.35, sill=1.6 if j else 1.0)
                if y > y0 + .3: k.quad((c - hw, y0, 0), (c + hw, y0, 0), (c + hw, y, 0), (c - hw, y, 0), sl, STONE); k.knobs(c - hw, c + hw, y0 + .3, y - .8, 0, 2)
                k.bay(c - hw, c + hw, y, y1, 0, (c, y, w, 5.9), .7, sl, STONE, reveal='shade', back=None, frame='stoneDim', fw=.62, fd=.34, sharp=.62, n=12, sill=False); k.backing(c - w / 2 - 1.2, c + w / 2 + 1.2, y - .8, y + 7.0, -.7, (c, y, w, 5.9), 'deep', STONE, .62, 12)          # solid from the passage too
                # a sheltering brow over the door, on two carved stones, and a fire on both sides
                k.box(c, .42, w + 2.7, 1.0, y + 7.05, y + 7.4, 'stoneDim', cut=.1, bottom=True) if y + 7.6 < y1 else None
                if y + 7.6 < y1:
                    for s in (-1, 1): k.box(c + s * (w / 2 + .85), .3, .5, .7, y + 6.3, y + 7.05, 'shade', cut=.1, bottom=True)
                    k.quad((c - w / 2 - 1.25, y + 7.4, .85), (c + w / 2 + 1.25, y + 7.4, .85), (c + w / 2 + .9, y + 7.95, 0), (c - w / 2 - .9, y + 7.95, 0), 'slate', TILES)
                for s in (-1, 1): k.cresset(c + s * (w / 2 + 1.02), y + 3.0, .05, 1.15, 1.15)
            else:
                span = a1 - a0; low = j == 0
                k.arcade(x0, x1, y0, y1, slots=mix, step=5.2 if (i + j) % 3 else 9.6, sill=1.0 if low else 1.8, head=1.3 if y1 - y0 > 9 else .9, depth=.85, plain=.12, broken=.3 + .4 * (j / 6))
        # the broken top: uneven stones against the sky
        k.part('shaft:high'); n = max(2, round((x1 - x0) / 1.35))
        for q in range(n):
            u, v = x0 + (x1 - x0) * q / n, x0 + (x1 - x0) * (q + 1) / n; a = a0 + (a1 - a0) * (q + .5) / n; t = crown(a); t = STORY[-1] + round((t - STORY[-1]) / .5) * .5 + k.rnd(-.1, .1); k.quad((u, STORY[-1], 0), (v, STORY[-1], 0), (v, t, 0), (u, t, 0), 'shade', STONE); k.box((u + v) / 2, -.75, v - u, 1.5, t - .5, t + k.rnd(.0, .35), k.pick(('stoneDim', 'shade', 'slate')), cut=.12)
            for sg, e in ((-1, u), (1, v)): b = STORY[-1] + .5; k.quad(*(lambda f: f if sg > 0 else f[::-1])([(e, b, 0), (e, b, -1.4), (e, t, -1.4), (e, t, 0)]), 'shade', STONE)
    # flat pillars and ledges. Where a stair runs along the wall they stay thin, he walks past them
    for a in PIERS:
        x = X(a)
        for j, (y0, y1) in enumerate(zip(STORY, STORY[1:])):
            k.part(zone(y0 + .5)); near_ = [d for d in DOORS if d[1] < y1 and d[1] + 6 > y0 and abs((d[0] - a + 180) % 360 - 180) * DEG * R < d[2] / 2 + 1.7]; k.pier(x, y0, y1, 1.15 if near_ else 1.5, .34, slot='shade' if j % 2 else 'deep', cap='stoneDim')
        k.part('shaft:high'); t = crown(a); k.box(x, .1, 1.4, .5, STORY[-1], t + .4, 'shade', inset=.05, cut=.12)
    for j, y in enumerate(STORY[1:]):
        k.part(zone(y - 1)); a = 0
        while a < 360:
            st = k.rnd(6, 9.5); st = min(st, 360 - a); m = a + st / 2; busy = any(abs((d[0] - m + 180) % 360 - 180) < 11 and d[1] - .9 < y < d[1] + 7.6 for d in DOORS) or any(surf_at(m + q, y + e, 1.2) for q in (-3, 0, 3) for e in (-1.4, 0, 1))
            if not busy and k.rnd() > .05: k.ledge(X(a), X(a + st), y + .1, .5, h=.5, step=2.4, gap=0); n = max(1, round(st / 2.4)); [k.box(X(a + st * (q + .5) / n), .14, .42, .46, y - .95, y - .4, 'deep', cut=.08, bottom=True) for q in range(n)]
            a += st

def slope(k, x0, x1, y0, y1, h0, h1, z0, z1, slot, skin=STONE, ends=True, under=True):          # a long block whose foot and head follow a stair: from (x0, y0) to (x1, y1), h0 to h1 above it
    a, b, c, d = (x0, y0 + h0), (x1, y1 + h0), (x1, y1 + h1), (x0, y0 + h1)
    k.quad((*a, z1), (*b, z1), (*c, z1), (*d, z1), slot, skin, grid=3); k.quad((*b, z0), (*a, z0), (*d, z0), (*c, z0), slot, skin, grid=3); k.quad((*d, z1), (*c, z1), (*c, z0), (*d, z0), slot, skin, grid=3)
    if under: k.quad((*a, z0), (*b, z0), (*b, z1), (*a, z1), slot, skin, grid=3)
    if ends: k.quad((*a, z0), (*a, z1), (*d, z1), (*d, z0), slot, skin); k.quad((*b, z1), (*b, z0), (*c, z0), (*c, z1), slot, skin)

def parapet(k, x0, x1, H, z, broken=.16, ends=True):          # a low wall on the open edge: posts, stones between them, some gone. H(x) = the floor. z = its middle
    n = max(1, round((x1 - x0) / (3.0 * (R - z) / R * 1.25))); w = (x1 - x0) / n
    for i in range(n + 1):
        x = x0 + w * i
        if i in (0, n) and not ends: continue
        y = H(clamp(x, x0 + .1, x1 - .1)); q = 1.25; k.box(x, z, .5 * q, .5, y - .35, y + .92, 'shade', cut=.06); k.box(x, z, .66 * q, .64, y + .92, y + 1.1, 'stoneDim', cut=.05, bottom=True)
        if k.rnd() < .3: k.box(x, z, .4 * q, .4, y + 1.1, y + 1.34, 'shade', inset=.07, cut=.04)
    for i in range(n):
        a, b = x0 + w * i + .3, x0 + w * (i + 1) - .3; ya, yb = H(a), H(b)
        if k.rnd() < broken:          # broken: a few stones are left
            for q in range(3): c = a + (b - a) * (q + .5) / 3; k.box(c, z, (b - a) / 3 - .05, .3, H(c) - .3, H(c) + k.rnd(.12, .42), 'shade', cut=.08)
            continue
        slope(k, a, b, ya, yb, -.3, .6, z - .14, z + .14, 'shade', under=False, ends=False); slope(k, a - .05, b + .05, ya, yb, .6, .78, z - .22, z + .22, 'stoneDim', ends=False)

def stairs(k):
    for s in OPEN:
        if s['kind'] != 'stair': continue
        a, b = s['arc']['a'], s['arc']['b']; o = SH['overlap']; last = s.get('last'); u, v = a + o, (b if last else b - o); n = round((v - u) * DEG * 16 / .5); H = lambda q: stair_h(s, q); z0, z1 = 0, 4
        for i in range(n):
            q0, q1 = u + (v - u) * i / n, u + (v - u) * (i + 1) / n; y = H((q0 + q1) / 2); yn = H((q0 + q1) / 2 + (v - u) / n) if i < n - 1 else H(v); k.part(zone(y)); xa, xb = X(q0), X(q1); sl = ('stoneDim', 'shade', 'stoneDim', 'stoneDim', 'shade')[(i * 7) % 5]
            for c, d in ((0, 2), (2, 4)): k.face([(xa, y, d), (xb, y, d), (xb, y, c), (xa, y, c)], sl, STONE)
            lo, hi = yn, y          # the riser at the lower end, and a worn nose in front of it
            if hi - lo > .02: k.quad((xb, lo, 4), (xb, lo, 0), (xb, hi, 0), (xb, hi, 4), 'deep', STONE, grid=2.1)
        # its underside, its edge, and the stones that carry it
        m = max(1, round((v - u) / 6))
        for i in range(m):
            q0, q1 = u + (v - u) * i / m, u + (v - u) * (i + 1) / m; ya, yb = H(q0), H(q1); k.part(zone(ya)); xa, xb = X(q0), X(q1); solid = last and yb - BOT < 5.4; base = lambda y: (BOT - .1 if solid else y - SLAB)
            k.quad((xa, base(ya), 4), (xb, base(yb), 4), (xb, yb + .02, 4), (xa, ya + .02, 4), 'shade', STONE, grid=2.4)
            if solid:
                if i and not (last and ya - BOT < 5.4 and H(u + (v - u) * (i - 1) / m) - BOT < 5.4 and False): pass
            else: k.quad((xa, ya - SLAB, 0), (xb, yb - SLAB, 0), (xb, yb - SLAB, 4), (xa, ya - SLAB, 4), 'deep', STONE, grid=2.1)
        if last:          # the first solid piece closes with a face toward the open space under the stair
            for i in range(m):
                q0 = u + (v - u) * i / m
                if H(u + (v - u) * (i + 1) / m) - BOT < 5.4: k.part('shaft:low'); x = X(q0); k.quad((x, BOT - .1, 0), (x, BOT - .1, 4), (x, H(q0), 4), (x, H(q0), 0), 'shade', STONE); break
        q = u + 2.2
        while q < v - 1:
            y = H(q); k.part(zone(y)); x = X(q)
            if not last or y - BOT > 6:
                if not any(abs((d[0] - q + 180) % 360 - 180) < 12 and y - 3 < d[1] + 7.6 and y - .5 > d[1] for d in DOORS): k.box(x, 1.9, .62, 3.8, y - SLAB - .34, y - SLAB + .12, 'shade', cut=.09, bottom=True); k.box(x, 1.0, .56, 2.0, y - SLAB - .85, y - SLAB - .34, 'deep', cut=.1, bottom=True); k.box(x, .45, .5, .9, y - SLAB - 1.5, y - SLAB - .85, 'deep', cut=.1, bottom=True)
                else: k.box(x, 2.0, .62, 3.9, y - SLAB - .34, y - SLAB + .12, 'shade', cut=.09, bottom=True)
            q += 7.4
        e = v - 3 if last else v; n = max(1, round((e - u) / 24))
        for i in range(n): q0, q1 = u + (e - u) * i / n, u + (e - u) * (i + 1) / n; k.part(zone(H((q0 + q1) / 2))); parapet(k, X(q0) + (.4 if not i else 0), X(q1) - (.4 if i == n - 1 else 0), lambda x: H(x / DEG / R), 3.84, ends=True)

def landings(k):
    for s in LIST:
        if s['kind'] != 'landing' or s.get('bridge'): continue
        a, b, r0 = s['arc']['a'], s['arc']['b'], s['arc']['r0']; y = s['y'] if s['id'] != 'landing' else 19; W = R - r0; k.part(zone(y)); n = max(4, round((b - a) / 5)); xa, xb = X(a), X(b); mm = 3 if W > 6 else 2
        for i in range(n):
            u, v = xa + (xb - xa) * i / n, xa + (xb - xa) * (i + 1) / n
            for j in range(mm * 2):
                c, d = W * j / (mm * 2), W * (j + 1) / (mm * 2); sl = 'stoneDim' if j == mm * 2 - 1 or (s['id'] != 'tower' and i in (0, n - 1)) else 'shade'; k.face([(u, y, d), (v, y, d), (v, y, c), (u, y, c)], sl, STONE)
            k.quad((u, y - SLAB, 0), (v, y - SLAB, 0), (v, y - SLAB, W), (u, y - SLAB, W), 'deep', STONE, grid=2.4); k.quad((u, y - SLAB, W), (v, y - SLAB, W), (v, y, W), (u, y, W), 'stoneDim', STONE)
        for e, sg in ((xa, -1), (xb, 1)): q = [(e, y - SLAB, W), (e, y - SLAB, 0), (e, y, 0), (e, y, W)]; k.quad(*(q if sg > 0 else [q[1], q[0], q[3], q[2]]), 'stoneDim', STONE)
        # three great brackets carry it
        m = 3 if s['id'] != 'tower' else 7
        for i in range(m):
            x = xa + (xb - xa) * (i + .5) / m; 
            for d, h0, h1, w in ((W * .94, .42, 0, .95), (W * .66, 1.0, .42, .9), (W * .4, 1.75, 1.0, .85), (W * .2, 2.8, 1.75, .8)): k.box(x, d / 2, w, d, y - SLAB - h0, y - SLAB - h1 + .02, 'shade' if h1 < .5 else 'deep', cut=.12, bottom=True)
        # the low wall on its open side. Where a stair or the bridge goes on it stays open
        H = lambda x: y; z = W - .16
        if s['id'] != 'landing': parapet(k, xa + .35, xb - .35, H, z, .0 if s['id'] != 'tower' else .1)
        else:
            c = (xa + xb) / 2; hw = 2.7 / r0 * R
            for u, v in ((xa + .35, c - hw), (c + hw, xb - .35)):
                if v - u > .8: parapet(k, u, v, H, z, 0)
        # the short sides, next to the stairs that end here
        for e in (a, b):
            sg = -1 if e == a else 1
            for r in ([13.4] if W < 6 else [9.6, 11.4, 13.2, 15, 16.8]):
                if surf_at(e + sg * 2.5, y, .9, r, s): continue
                k.box(X(e) - sg * .2, R - r, .4, 1.7 if W > 6 else 1.3, y - .3, y + .78, 'shade', cut=.06); k.box(X(e) - sg * .2, R - r, .56, 1.75 if W > 6 else 1.35, y + .78, y + .95, 'stoneDim', cut=.05)
        # its end next to a wall without a stair is shut to the wall
def bottom(k):          # the floor under the water: rings of stones, a drain in the middle
    k.part('ropes'); y = BOT; rr = [0.0, 1.6, 2.6, 4.6, 6.8, 9.0, 9.7, 12, 14.2, 16.2, 18]; cols = ['dark', 'stoneDim', 'shade', 'shade', 'slate', 'stoneDim', 'shade', 'shade', 'slate', 'deep']; n = 48
    for j, (r0, r1) in enumerate(zip(rr, rr[1:])):
        for i in range(n):
            a, b = i * 360 / n, (i + 1) * 360 / n; P = lambda a, r: (around(a, r)[0], y - (.0 if j else .02), around(a, r)[1]); q = [P(a, r1), P(b, r1), P(b, r0), P(a, r0)]; s = cols[j] if (i * 5 + j * 3) % 11 else ('deep', 'slate', 'shade')[i % 3]; uv = [(a * DEG * r1, r1), (b * DEG * r1, r1), (b * DEG * r1, r0), (a * DEG * r1, r0)]
            if r0: k.face(q[::-1], s, STONE, uv=uv[::-1])
            else: k.face([q[1], q[0], P(0, 0)], s, PLAIN)
    for i in range(9): a = i * 20 * DEG; k.rod((SX + math.sin(a) * 1.6, y + .03, SZ + math.cos(a) * 1.6), (SX - math.sin(a) * 1.6, y + .03, SZ - math.cos(a) * 1.6), .06, 'iron', PLAIN, 4) if i % 2 else None
    # fallen stones along the wall, out of the way
    for a, r, h in ((26, 17.2, .9), (30, 16.6, .55), (47, 17.3, .7), (62, 17.2, 1.2), (66, 16.4, .5), (112, 17.2, .8), (118, 17.4, .5), (171, 17.2, .9), (232, 17.3, 1.0), (239, 17.0, .5), (252, 17.4, .7)):
        x, z = around(a, r)
        with k.at(x, y - .15, z, a * 3, k.rnd(-12, 12), k.rnd(-12, 12)): k.box(0, 0, h * 1.5, h * 1.1, 0, h * .8, k.pick(('shade', 'deep', 'stoneDim')), cut=.12)

def bridge(k):          # the Landing: a round island in the middle of the shaft, two arched bridges to its walls
    s = next(q for q in LIST if q.get('bridge')); d = s['dir'] * DEG; y = 19; r = 5.6; W = s['bridgeW']; k.part('shaft:mid'); yaw = 180 - s['dir']
    with k.at(SX, 0, SZ, yaw):          # local z = along the bridge
        n = 36
        for j, (r0, r1) in enumerate(((0, 1.5), (1.5, 2.9), (2.9, 4.3), (4.3, 5.6))):
            for i in range(n):
                a, b = i / n * math.tau, (i + 1) / n * math.tau; P = lambda a, q: (math.sin(a) * q, y, math.cos(a) * q); sl = ('deep', 'shade', 'shade', 'stoneDim')[j]
                if r0: k.face([P(a, r1), P(b, r1), P(b, r0), P(a, r0)], sl, STONE, uv=[(a * r1, r1), (b * r1, r1), (b * r1, r0), (a * r1, r0)])
                else: k.face([P(a, r1), P(b, r1), P(0, 0)], sl, STONE)
        # hangs in the air like an upside down tower top
        k.turn(0, 0, [(0, y - 7.4), (.5, y - 7.1), (.42, y - 6.5), (1.0, y - 6.0), (1.1, y - 5.2), (1.9, y - 4.4), (2.1, y - 3.6), (3.2, y - 2.7), (3.5, y - 2.0), (4.8, y - 1.3), (5.0, y - .75), (5.75, y - .6), (5.75, y - .02), (5.6, y)], 24, 'shade', STONE, sharp=20, slots=['stoneDim', 'shade', 'deep', 'stoneDim', 'shade', 'deep', 'stoneDim', 'shade', 'deep', 'shade', 'deep', 'stoneDim', 'stoneDim'])
        far = SH['landing'][0] + .25; h = W / 2; m = 10
        for sg in (-1, 1):
            z0 = 5.0; Z = lambda t: sg * (z0 + (far - z0) * t); arch = lambda t: y - .7 - 2.1 * (abs(2 * t - 1) ** 2.2)
            for i in range(m):
                a, b = i / m, (i + 1) / m; za, zb = Z(a), Z(b); q = lambda x, yy, z: (x, yy, z)
                for u in range(4):
                    x0, x1 = -h + W * u / 4, -h + W * (u + 1) / 4; f = [q(x0, y - .004, max(za, zb)), q(x1, y - .004, max(za, zb)), q(x1, y - .004, min(za, zb)), q(x0, y - .004, min(za, zb))]; k.face(f, 'stoneDim' if u in (0, 3) else 'shade', STONE)
                lo, hi = (min(za, zb), max(za, zb)); alo, ahi = (arch(a), arch(b)) if za < zb else (arch(b), arch(a))
                k.quad((-h, alo, lo), (h, alo, lo), (h, ahi, hi), (-h, ahi, hi), 'deep', STONE)
                k.quad((h, ahi, hi), (h, alo, lo), (h, y, lo), (h, y, hi), 'shade', STONE); k.quad((-h, alo, lo), (-h, ahi, hi), (-h, y, hi), (-h, y, lo), 'shade', STONE)
            for x in (-h + .13, h - .13):          # its low walls
                for i in range(4):
                    t0, t1 = .1 + .9 * i / 4, .1 + .9 * (i + 1) / 4; za, zb = sorted((Z(t0), Z(t1))); c = (za + zb) / 2
                    if not (i == 2 and x > 0 and sg > 0): k.box(x, c, .28, zb - za - .3, y - .2, y + .6, 'shade', cut=.05); k.box(x, c, .44, zb - za - .2, y + .6, y + .78, 'stoneDim', cut=.05, bottom=True)
                    else: k.box(x, c, .3, zb - za - .5, y - .2, y + .25, 'shade', cut=.09)
                    k.box(x, Z(t0), .5, .5, y - .2, y + .95, 'shade', cut=.06); k.box(x, Z(t0), .64, .64, y + .95, y + 1.12, 'stoneDim', cut=.05, bottom=True)
        half = math.asin(h / 5.5); n = 7          # the rim of the island between the bridges
        for sg in (-1, 1):
            for i in range(n):
                a0, a1 = half + .06 + (math.pi - 2 * half - .12) * i / n, half + .06 + (math.pi - 2 * half - .12) * (i + 1) / n; a = (a0 + a1) / 2; l = 2 * math.sin((a1 - a0) / 2) * 5.45
                with k.at(math.sin(a) * 5.45 * sg, 0, math.cos(a) * 5.45, math.degrees(a) * sg): k.box(0, 0, l - .02, .3, y - .2, y + .6, 'shade', cut=.05); k.box(0, 0, l + .06, .46, y + .6, y + .78, 'stoneDim', cut=.05, bottom=True)
                with k.at(math.sin(a0) * 5.45 * sg, 0, math.cos(a0) * 5.45, math.degrees(a0) * sg): k.box(0, 0, .46, .5, y - .2, y + .95, 'shade', cut=.06)
        # the fire place: a ring of stones, logs, and three places to sit
        for i in range(11): a = i / 11 * math.tau; k.at(math.sin(a) * 1.0, y, math.cos(a) * 1.0, math.degrees(a) + k.rnd(-12, 12)).__enter__(); k.box(0, 0, .52, .36, -.1, k.rnd(.2, .34), k.pick(('stoneDim', 'shade', 'slate')), cut=.08); k.M = Matrix.Translation((SX, 0, SZ)) @ Matrix.Rotation(yaw * DEG, 4, 'Y')
        k.turn(0, 0, [(.9, y + .02), (.4, y + .1), (0, y + .12)], 9, 'dark', PLAIN)
        for i in range(6): a = i / 6 * math.tau + .2; k.rod((math.sin(a) * .72, y + .08, math.cos(a) * .72), (math.sin(a) * .06, y + .62, math.cos(a) * .06), .085, 'woodDark', PLANKS, 6)
        k.fire(0, y + .22, 0, 1.45, 3.2)
        for a, l in ((75, 2.0), (205, 1.7), (300, 1.9)): t = a * DEG; k.at(math.sin(t) * 3.1, y, math.cos(t) * 3.1, a).__enter__(); k.box(0, 0, l, .55, .3, .48, 'woodPale', PLANKS, cut=.05, bottom=True); [k.box(s * l * .34, 0, .3, .46, 0, .3, 'shade', cut=.06) for s in (-1, 1)]; k.M = Matrix.Translation((SX, 0, SZ)) @ Matrix.Rotation(yaw * DEG, 4, 'Y')

def ropes(k):          # a wheel of old beams under the open sky, and eleven ropes that hang from it all the way down
    k.part('shaft:high'); y = 45.2 + 5; C = SH['ropes']; rr = C['ring']
    for a in (32, 122):
        t = a * DEG
        for o in (-.55, .55): dx, dz = math.sin(t), -math.cos(t); k.rod((SX + dx * 18.3 - dz * o, y + .55, SZ + dz * 18.3 + dx * o), (SX - dx * 18.3 - dz * o, y + .55, SZ - dz * 18.3 + dx * o), .34, 'wood' if o > 0 else 'woodDark', PLANKS, 4)
    n = 33
    for i in range(n):
        a, b = i / n * 360, (i + 1) / n * 360; (x0, z0), (x1, z1) = around(a, rr), around(b, rr); k.rod((x0, y, z0), (x1, y, z1), .3, 'woodDark' if i % 3 else 'wood', PLANKS, 4)
        if i % 3 == 0: k.rod((x0, y, z0), (SX, y + .1, SZ), .14, 'woodDark', PLANKS, 4)
    k.turn(SX, SZ, [(0, y - .9), (.6, y - .8), (.9, y - .3), (.9, y + .5), (.5, y + 1.1), (0, y + 1.2)], 10, 'iron', PLAIN)
    dirx = 95 * DEG
    for i in range(C['count']):
        a = (i + .5) / C['count'] * 360; x, z = around(a, rr)
        over = abs((x - SX) * math.cos(dirx) + (z - SZ) * math.sin(dirx)) < 3.1; end = 20.8 if over else BOT + (5.2, 3.4, 7.5, 4.4, 9.5, 5.8, 3.8, 6.6, 4.8, 8.2, 5.4)[i]
        k.turn(x, z, [(.2, y - .5), (.34, y - .42), (.34, y - .1), (.2, y)], 7, 'iron', PLAIN); cuts = [y - .4] + [c for c in (20, -5) if c > end + 1] + [end]
        for hi, lo in zip(cuts, cuts[1:]):
            k.part(zone((hi + lo) / 2)); m = max(1, round((hi - lo) / 3.0)); rad = .085          # three strands twisted: a triangle that turns
            for q in range(m):
                h1, h0 = hi - (hi - lo) * q / m, hi - (hi - lo) * (q + 1) / m; nn = 5
                for e in range(nn):
                    b0, b1 = e / nn * math.tau, (e + 1) / nn * math.tau; Q = lambda b, h: (x + math.sin(b) * rad, h, z + math.cos(b) * rad); N_ = lambda b: (math.sin(b), 0, math.cos(b)); k.face([Q(b0, h0), Q(b1, h0), Q(b1, h1), Q(b0, h1)], 'rope', PLAIN, [N_(b0), N_(b1), N_(b1), N_(b0)], [(b0 * .16, h0), (b1 * .16, h0), (b1 * .16, h1), (b0 * .16, h1)])
        k.turn(x, z, [(0, end - .62), (.075, end - .6), (.1, end - .34), (.07, end - .2), (.15, end - .1), (.165, end + .04), (.14, end + .16), (.08, end + .2)], 7, 'rope', PLAIN)          # a big knot and a frayed end

def green(k):          # what the wet and the light let grow: ivy from the rim down, weeds near the water
    on = lambda u, y: (Vector((u, y, .06)), Vector((0, 0, 1)))
    k.part('shaft:high')
    for a, l, w in ((18, 14, 2.6), (47, 9, 1.8), (64, 17, 2.8), (110, 13, 2.2), (121, 8, 1.4), (163, 19, 3.0), (177, 10, 1.6), (202, 12, 2.0), (232, 21, 3.1), (246, 9, 1.6), (274, 11, 1.7), (296, 18, 2.7), (308, 10, 1.4), (351, 15, 2.4)): k.ivy(on, X(a), crown(a) + .2, l, w, thick=.9, size=.44)
    k.part('shaft:mid')
    for a, y, l, w in ((56, 23.8, 7, 1.4), (115, 23.7, 6, 1.2), (172, 23.8, 9, 1.6), (240, 7.8, 6, 1.2), (30, 7.7, 7, 1.5), (120, 7.6, 5, 1)): k.ivy(on, X(a), y, l, w, thick=.9, size=.42)
    k.part('shaft:low'); weeds = ('moss', 'ivy', 'moss', 'sea')
    for a, y, l in ((22, -20.3, 4), (50, -20.2, 5), (62, -20.3, 3.4), (86, -20.2, 4.6), (108, -20.3, 5.4), (122, -20.2, 3), (143, -20.3, 4.2), (168, -20.2, 5), (231, -20.3, 4), (246, -20.2, 5), (266, -20.3, 4), (333, -20.2, 5)): k.ivy(on, X(a), y, l, .7, .9, weeds, .5)

def spouts(k):          # water comes out of the wall through carved stones and falls to the bottom, where no stair is in its way
    k.part('shaft:low')
    for a, y in ((25.5, -8.6), (56, -10.2), (113, -14.2)):
        x = X(a); k.box(x, .55, 1.5, 1.3, y - .7, y - .2, 'stoneDim', cut=.14, bottom=True); k.box(x, .3, 1.9, .8, y - 1.3, y - .7, 'shade', cut=.12, bottom=True); [k.box(x + s * .6, .5, .3, 1.2, y - .2, y + .55, 'stoneDim', cut=.08) for s in (-1, 1)]; k.box(x, .2, 1.7, .6, y + .55, y + 1.0, 'shade', cut=.1, bottom=True); k.face([(x - .45, y - .2, .05), (x + .45, y - .2, .05), (x + .45, y + .55, .05), (x - .45, y + .55, .05)], 'dark', PLAIN); k.falls.append((a, y - .18, 1.25))

def build(k, gates):
    m = k.mark(); f = len(k.fires); wall(k); stairs(k); landings(k); green(k); spouts(k); k.bend_in(m, f); bottom(k); bridge(k); ropes(k); gates(k, True); age(k, .10)
