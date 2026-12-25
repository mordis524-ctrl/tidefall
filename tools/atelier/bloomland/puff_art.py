# The dandelion clocks of the Dandledown as four pictures in one: 0 a full clock, 1 another, 2 half blown away, 3 one single seed.
#   python3 tools/atelier/bloomland/puff_art.py assets/models/blender/bloomland/puff.webp [cell]
# Every seed is worked out in space (spoke, parachute of fine hairs, small brown fruit) and drawn from the back to the front, so the ball has real depth.
# The picture carries no colors, only what the shader (js/land/bloom/puffs.js) needs to light it with any sun and any palette:
#   red = how bright a hair is, green = how much of the golden heart (heart, spokes, fruits), blue = how near the front, alpha = how much is there
import cairocffi as cairo, numpy as np, math, sys, random
from PIL import Image
OUT = sys.argv[1]; CELL = int(sys.argv[2]) if len(sys.argv) > 2 else 768; S = CELL * 2
FIB = math.pi * (3 - math.sqrt(5))
def frame(n):
    a = np.array([0, 1, 0]) if abs(n[1]) < .9 else np.array([1, 0, 0]); u = np.cross(n, a); u /= np.linalg.norm(u); return u, np.cross(n, u)
def clock(seed, blown):
    r = random.Random(seed); surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, S, S); g = cairo.Context(surf); g.translate(S / 2, S / 2); K = S / 2 * .965; g.scale(K, -K); g.set_line_cap(cairo.LINE_CAP_ROUND); g.set_line_join(cairo.LINE_JOIN_ROUND)
    N = 150; seeds = []
    for i in range(N):
        y = 1 - (i + .5) / N * 2; q = i * FIB + seed; u = math.sqrt(1 - y * y); n = np.array([u * math.cos(q), y, u * math.sin(q)]) + np.array([r.gauss(0, .035) for _ in range(3)]); n /= np.linalg.norm(n)
        if blown and n[0] * .75 + n[1] * .35 + n[2] * .3 + .18 * math.sin(q * 3) > .22 and r.random() < .95: continue
        seeds.append((n, r.uniform(.955, 1.0) * (.93 if blown else 1), r.random()))
    items = []                                        # (depth, draw)
    def line(p, w, red, green, a):
        z = float(np.mean([q[2] for q in p])); items.append((z, 0, p, w, red, green, a))
    for n, R, rnd in seeds:
        u, v = frame(n); hub = n * R * .70; bend = u * r.gauss(0, .02) + v * r.gauss(0, .02)
        line([n * .15, n * .42 + bend, hub], .0050, .62, .55, .85)                         # the spoke
        line([n * .135, n * .20], .0125, .30, .95, 1)                                       # the fruit at its foot
        k = 26; turn = r.random() * 6.28; spread = .315 * (1 + .1 * r.gauss(0, 1))
        for i in range(k):                                                                  # the parachute: hairs that rise and bow outward
            a = turn + (i + r.uniform(-.28, .28)) / k * 2 * math.pi; l = spread * r.uniform(.84, 1.08); d = u * math.cos(a) + v * math.sin(a); rise = (R - .70 * R) * r.uniform(.86, 1.06)
            p0 = hub; p1 = hub + d * l * .30 + n * rise * .55; p2 = hub + d * l * .68 + n * rise * .92; p3 = hub + d * l + n * rise * (1.0 - .55 * l)
            line([p0, p1, p2, p3], .0040, .93 + r.uniform(-.13, .07), .10, .80)
            for t in (.45, .62, .78, .92):                                                  # finer hairs on every hair
                c = p1 * (1 - t) ** 2 + 2 * p2 * t * (1 - t) + p3 * t * t; w = d * .030 + n * .012; s = np.cross(n, d) * .026
                for e in (-1, 1): line([c, c + w + s * e], .0020, 1.0, 0, .55)
        items.append((float(hub[2]), 1, hub, .015, .95, .85, 1))
    items.append((0, 2, None, 0, 0, 0, 0)); items.sort(key=lambda o: o[0])
    for z, kind, p, w, red, green, a in items:
        near = min(1, max(0, z * .5 + .5)); dim = .50 + .50 * near ** .8
        if kind == 2:                                                                       # the heart, a pitted ball
            f = cairo.RadialGradient(-.045, .055, .01, 0, 0, .165)
            f.add_color_stop_rgba(0, .55, .92, 1, 1); f.add_color_stop_rgba(.75, .55, .60, .5, 1); f.add_color_stop_rgba(1, .55, .34, .2, 1); g.set_source(f); g.arc(0, 0, .16, 0, 7); g.fill()
            for i in range(90):
                yy = 1 - (i + .5) / 90 * 2; q = i * FIB; uu = math.sqrt(1 - yy * yy); x, zz = uu * math.cos(q), uu * math.sin(q)
                if zz > 0: g.set_source_rgba(.45, .28 + .2 * zz, .1, .8); g.arc(x * .155, yy * .155, .009, 0, 7); g.fill()
            continue
        g.set_source_rgba(red * dim, green, near, a * (.50 + .50 * near))
        if kind == 1: g.arc(p[0], p[1], w, 0, 7); g.fill(); continue
        g.set_line_width(w * (.75 + .95 * near ** 2)); g.move_to(p[0][0], p[0][1])
        if len(p) == 2: g.line_to(p[1][0], p[1][1])
        elif len(p) == 3: g.curve_to(p[1][0], p[1][1], p[1][0], p[1][1], p[2][0], p[2][1])
        else: g.curve_to(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1])
        g.stroke()
    return surf
def single():
    r = random.Random(4); surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, S, S); g = cairo.Context(surf); g.translate(S / 2, S / 2); g.scale(S / 2, -S / 2); g.set_line_cap(cairo.LINE_CAP_ROUND)
    hub = (0, .10)
    g.set_source_rgba(.7, .55, .7, 1); g.set_line_width(.022); g.move_to(*hub); g.curve_to(.03, -.2, -.02, -.4, .02, -.62); g.stroke()
    g.set_source_rgba(.34, 1, .8, 1); g.move_to(.02, -.58); g.curve_to(.085, -.66, .075, -.84, .03, -.95); g.curve_to(-.045, -.84, -.045, -.66, .02, -.58); g.fill()
    for i in range(46):
        a = (i / 45 - .5) * 2.75 + r.uniform(-.03, .03); l = .80 * (1 - .10 * abs(a) ** 1.5 * .4) * r.uniform(.9, 1.03); x, y = math.sin(a), math.cos(a); front = i % 2
        g.set_source_rgba(1 if front else .82, .05, front, .95); g.set_line_width(.012); tx, ty = hub[0] + x * l, hub[1] + y * l * .92 - .05 * abs(x); g.move_to(*hub); g.curve_to(hub[0] + x * l * .3, hub[1] + y * l * .45, hub[0] + x * l * .7, hub[1] + y * l * .85, tx, ty); g.stroke()
        for t in (.42, .5, .58, .66, .74, .82, .9, .97):
            for e in (-1, 1): g.set_line_width(.0045); px, py = hub[0] + x * l * t, hub[1] + y * l * .92 * t; g.move_to(px, py); g.line_to(px + x * .035 + y * e * .022, py + y * .035 - x * e * .022); g.stroke()
    g.set_source_rgba(1, .8, 1, 1); g.arc(hub[0], hub[1], .035, 0, 7); g.fill(); return surf
def pixels(s):                                       # cairo hands out premultiplied BGRA; keep the colors whole, also where there is only a little
    a = np.frombuffer(s.get_data(), np.uint8).reshape(S, S, 4).astype(np.float32); a = a.reshape(CELL, 2, CELL, 2, 4).mean((1, 3)); al = a[..., 3:4]; rgb = a[..., [2, 1, 0]] / np.maximum(al, 1) * 255; return np.concatenate([np.clip(rgb, 0, 255), al], 2)
cells = [clock(1, 0), clock(8, 0), clock(3, 1), single()]; P = [pixels(c) for c in cells]
full = np.vstack([np.hstack(P[:2]), np.hstack(P[2:])]).astype(np.uint8); Image.fromarray(full, 'RGBA').save(OUT, quality=88, method=6, exact=True, alpha_quality=92); print(full.shape)
if len(sys.argv) > 3:                                # a look at it on green, lit from the upper left
    f = full.astype(np.float32) / 255; a = f[..., 3:4]; bg = np.array([.25, .5, .25]); c = (f[..., 0:1] * np.array([1, .98, .92])) * (1 - f[..., 1:2]) + f[..., 1:2] * np.array([1, .72, .25]); Image.fromarray(((c * a + bg * (1 - a)) * 255).astype(np.uint8)).save(sys.argv[3])
