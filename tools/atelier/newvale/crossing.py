# The closed way of the new Bellwake Vale: an old round platform at the edge, three leaning stones, a heavy chain between two of them. Behind it only sky.
#   python3 tools/atelier/newvale/crossing.py      -> assets/models/blender/newvale/crossing.glb (mesh crossing). Numbers: CROSSING in js/data/land/newvale/buildings.js
from mason import *
C, = numbers('CROSSING'); sin, cos, pi, tau = math.sin, math.cos, math.pi, math.tau
def platform(K):
    r, top = C['r'], C['top']; R = K.r
    K.turn(0, 0, [(r + .1, -1.6), (r + .04, top - .1), (r - .25, top - .07)], 24, 'shade', RUBBLE); K.turn(0, 0, [(r - .3, top - .07), (.02, top - .05)], 24, 'shade', RUBBLE)
    for r0, r1, n, t, gone in ((r - 1.05, r + .02, 17, .0, (4, 11)), (r - 2.5, r - 1.15, 11, .02, (7,)), (1.5, r - 2.62, 7, .01, ())):          # three rings of slabs, sunk and tilted, two are gone
        for i in range(n):
            if i in gone: continue
            a, b = tau * (i + .03) / n, tau * (i + .97) / n; y = top + t + R.uniform(-.05, .03); m = (a + b) / 2; P = lambda t_, q: (sin(t_) * q, cos(t_) * q); k = 2 if r1 > 4 else 1; q = [P(lerp(a, b, j / k), r1) for j in range(k + 1)] + [P(b, r0), P(a, r0)]; tilt = lambda p: Vector((p.x, p.y + (p.x * sin(m) + p.z * cos(m) - (r0 + r1) / 2) * R.uniform(-.0, .0) + tl * (p.x * cos(m) - p.z * sin(m)), p.z)); tl = R.uniform(-.045, .045)
            with warp(K, tilt):
                with K.at(0, y - .2, 0, pitch=-90): block(K, [(x, -z) for x, z in q], 0, .2, R.choice(['stoneDim', 'stoneDim', 'shade', 'stone']), cut=.09)
    K.turn(0, 0, [(1.42, top - .1), (1.42, top + .05), (1.3, top + .10), (.02, top + .12)], 9, 'stoneDim', PLAIN, sharp=20)
def monolith(K, s, i):          # one tall stone: worn corners, a slanted broken head, a slow lean
    x, z, w, d, h, yaw = s; lean = ((.10, -.05), (-.07, .10), (.12, .08))[i]; n = 6; prof = [(1.16, -1.4), (1.14, .15), (1.0, h * .16), (1.05, h * .32), (.93, h * .46), (.99, h * .60), (.90, h * .74), (.80, h * .88), (.50, h)]
    out = [(-.52, .10), (-.27, .50), (.20, .47), (.51, .12), (.40, -.40), (-.06, -.52), (-.45, -.32)][::-1]; seg = len(out)
    def shape(p): k = max(0, p.y) / h; g = noise.noise(p * .55 + Vector((i * 7, 0, 0))) * .34 * (k + .25); g -= .30 * math.exp(-((k - .5 - .1 * i) * 7) ** 2) * (1 if p.x > 0 else 0) * (i != 1); return Vector((p.x + lean[0] * p.y + g, p.y + (p.x / w * .55 - p.z / d * .3) * max(0, k - .62) * 1.6 + 0, p.z + lean[1] * p.y + noise.noise(p * .6 + Vector((0, 9, i))) * .24))
    with K.at(x, 0, z, yaw=math.degrees(yaw)):
        with warp(K, shape):
            for (a, y0), (b, y1) in zip(prof, prof[1:]):
                for j in range(seg):
                    p, q = out[j], out[(j + 1) % seg]; t = lambda c_, y: y + (0 if y in (prof[0][1], prof[-1][1]) else .30 * noise.noise(Vector((c_[0] * 2.3 + i * 5, y, c_[1] * 2.3))) * 1.6); e = Vector((q[1] - p[1], 0, p[0] - q[0])); e = e if e.x * (p[0] + q[0]) + e.z * (p[1] + q[1]) > 0 else -e; e.normalize(); A = [(p[0] * w * a, t(p, y0), p[1] * d * a), (q[0] * w * a, t(q, y0), q[1] * d * a), (q[0] * w * b, t(q, y1), q[1] * d * b), (p[0] * w * b, t(p, y1), p[1] * d * b)]
                    if (Vector(A[1]) - Vector(A[0])).cross(Vector(A[3]) - Vector(A[0])).dot(e) < 0: A = [A[1], A[0], A[3], A[2]]
                    k = [z[1] for z in prof].index(y0) + j; u0, u1, v0, v1 = WINDOWS[k % 5]; g = .16; u0, u1, v0, v1 = lerp(u0, u1, g), lerp(u1, u0, g), lerp(v0, v1, g), lerp(v1, v0, g); K.quad(*A, 'shade', STONE, uv=[(u0, v0), (u1, v0), (u1, v1), (u0, v1)], grid=9)
            a, y = prof[-1]; T = [(p[0] * w * a, y, p[1] * d * a) for p in out]; T = T if (Vector(T[1]) - Vector(T[0])).cross(Vector(T[2]) - Vector(T[1])).y > 0 else T[::-1]; K.face(T, 'moss', PLAIN)
            if i < 2: K.box(0, 0, w * 1.0 + .10, d * 1.0 + .10, h * .66 - .22, h * .66 + .22, 'iron', PLAIN, cut=.05, bottom=True)          # collar that holds the chain
        m = shape(Vector((0, h * .66, 0))); return K.M @ Vector((m.x, m.y, m.z))
def packing(K, s):          # small stones wedged in around the foot
    x, z, w, d, h, yaw = s; R = K.r
    with K.at(x, C['top'] - .1, z, yaw=math.degrees(yaw)):
        for i in range(6): a = tau * i / 6 + R.uniform(-.3, .3); q = R.uniform(.35, .65); K.at(0, 0, 0); stone(K, sin(a) * (w * .62 + .1), cos(a) * (d * .62 + .1), q * 1.2, q, -.2, q * .6, R.choice(['shade', 'stoneDim', 'deep']), inset=.1, cut=.1)
def chain(K, p, q, sag=1.5, n=12):
    d = (q - p); side = Vector((d.z, 0, -d.x)).normalized(); f = lambda t: p + d * t - Vector((0, math.sin(t * pi) * sag, 0))
    for i in range(n):
        a, b = f((i - .22) / n), f((i + 1.22) / n); ax = (b - a).normalized(); up = side.cross(ax).normalized(); v = (up if i % 2 else side) * .20; c = [a + v * .5, a + v + ax * .16, b + v - ax * .16, b + v * .5, b - v * .5, b - v - ax * .16, a - v + ax * .16, a - v * .5]
        for j in range(8): K.rod(c[j], c[(j + 1) % 8], .07, 'iron', PLAIN, 4)
def build(K):
    platform(K); tips = [monolith(K, s, i) for i, s in enumerate(C['stones'])]
    for s in C['stones']: packing(K, s)
    ends = []
    for c, s, j in ((tips[0], C['stones'][0], 1), (tips[1], C['stones'][1], 0)):
        o = tips[j] - c; o.y = 0; o.normalize(); ends.append(c + o * (min(s[2], s[3]) * .5 + .16))
    chain(K, *ends)
    surf = lambda u, v: (Vector((sin(u) * (C['r'] + .06), v, cos(u) * (C['r'] + .06))), Vector((sin(u), .3, cos(u))).normalized())
    x, z, w, d, h, yaw = C['stones'][1]; c, s = cos(yaw), sin(yaw); face = lambda u, v: (Vector((x + (u + .1 * -v * .7) * c + (d * .56) * s, v, z - (u - .07 * v) * s + (d * .56 + .10 * v) * c)), Vector((s, .1, c))); ivy(K, face, (-.8, .5), (.1, 3.4), 70, lambda u, y: max(0, 1.1 - y / (1.4 + 2.2 * max(0, .3 - u))), size=(.2, .34))
def age(p, n): k = min(1, max(0, noise.noise(p * .7) * 1.1 + .5)); q = math.hypot(p.x, p.z); return min(1, max(0, n.y - .5) * (1.7 * k + .55 * max(0, q - 3.5) / 2.5 - .25) + max(0, 1 - max(0, p.y) / (1.2 + 2.6 * k)) * 1.0 * (n.y < .6) + .35 * k * (p.y > 2.5) * (n.z < 0))
if __name__ == '__main__': fresh(); K = Kit(grid=3, seed=3); FAR.fine = 99; build(K); overgrow(K, age); cull(K, ring(9, 2, 24) + ring(18, 4, 20) + ring(60, 10, 12)); K.save('crossing', reach=2.5, floor=0); write('crossing')
