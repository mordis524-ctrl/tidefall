# The black flower's hill: old roots that dive in and out of the ground, and thorns that lean over its rim.
#   python3 tools/atelier/bloomland/bare.py assets/models/blender/bloomland/bare.glb
# Corners carry paint: red = how open to the sky, green = how near the tip (it glows a little there), blue = ridges of the bark. Heights are above flat ground; the game lays them on the hill.
# Inside the ring where people fight (4 to 20 m) nothing stands higher than about 0.4 m.
import bpy, math, random, sys
from mathutils import Vector, noise, bvhtree
OUT = sys.argv[1]; bpy.ops.wm.read_factory_settings(use_empty=True); R = random.Random(5)
class Pile:
    def __init__(s): s.v, s.f, s.tip, s.rib = [], [], [], []
    def tube(s, P, rad, sides=9, twist=2.2, ribs=3, ridge=.20, tip0=0., tip1=1.):
        n = len(P); base = len(s.v); T = [(P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized() for i in range(n)]; up = Vector((0, 0, 1)); N = (up - T[0] * up.dot(T[0])).normalized()
        for i in range(n):
            N = (N - T[i] * N.dot(T[i])).normalized(); B = T[i].cross(N); t = i / (n - 1)
            for j in range(sides):
                a = j / sides * math.tau; w = a + t * twist; k = 1 + ridge * math.cos(w * ribs) + .14 * noise.noise(P[i] * 1.3 + Vector((j * .7, 0, 0))); d = (N * math.cos(a) + B * math.sin(a)) * rad[i] * k; s.v.append(P[i] + d); s.tip.append(tip0 + (tip1 - tip0) * t); s.rib.append(.5 + .5 * math.cos(w * ribs))
        for i in range(n - 1):
            for j in range(sides): a, b = base + i * sides + j, base + i * sides + (j + 1) % sides; s.f.append((a, b, b + sides, a + sides))
        c = len(s.v); s.v.append(P[-1] + T[-1] * rad[-1]); s.tip.append(tip1); s.rib.append(1); s.f += [(base + (n - 1) * sides + j, base + (n - 1) * sides + (j + 1) % sides, c) for j in range(sides)]
    def make(s, name, sky=True):
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f); me.update(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
        for p in me.polygons: p.use_smooth = True
        bpy.context.view_layer.update(); T = bvhtree.BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get()); D = []
        for i in range(26): y = 1 - (i + .5) / 26; u = math.sqrt(1 - y * y); D.append(Vector((math.cos(i * 2.39996) * u, math.sin(i * 2.39996) * u, y)))
        C = me.color_attributes.new('Color', 'BYTE_COLOR', 'POINT')
        for i, v in enumerate(me.vertices):
            g = t = 0
            for d in D:
                w = v.normal.dot(d)
                if w > .05: t += w; g += w if T.ray_cast(v.co + v.normal * .03, d, 6)[0] is None else 0
            C.data[i].color_srgb = ((g / t if t else .15) * min(1, .35 + max(0, v.co.z + .05) * 2.2), s.tip[i], s.rib[i], 1)
        me.color_attributes.active_color = C; print(name, len(s.v), len(s.f)); return o
def root(pile, x, y, a, L, r0, wild, depth=0, tip0=0.):
    n = max(6, int(L / .55)); P, rad = [], []; ph = R.random() * 6; q = Vector((x, y, 0)); step = L / n; curl = R.choice((-1, 1)) * R.uniform(.02, .06)
    for i in range(n + 1):
        t = i / n; d = math.hypot(q.x, q.y); r = r0 * (1 - t) ** .85 + .035; calm = min(1, max(0, (d - 3.4) / 2)) * min(1, max(0, (21.5 - d) / 2)) if d < 21.5 else 0       # calm where people fight
        lift = (.15 - .35 * r * 0) + math.sin(ph + d * .62) * (.95 - .72 * calm) * min(1, .4 + r * 1.4) - .10; z = min(lift, .40 - r * .75) if calm > .5 else lift; P.append(Vector((q.x, q.y, z * (1 if t < .93 else .3) - (.25 * (t - .8) / .2 if t > .8 else 0)))); rad.append(r)
        a += curl + .34 * noise.noise(Vector((q.x * .16 + 9 * depth, q.y * .16, ph))) * wild; q = q + Vector((math.cos(a), math.sin(a), 0)) * step
        if depth < 2 and i in (int(n * .28), int(n * .5), int(n * .70)) and R.random() < (.95 if depth == 0 else .6): root(pile, q.x, q.y, a + R.choice((-1, 1)) * R.uniform(.45, .85), L * (1 - t) * R.uniform(.62, .95), r * .66, wild * 1.15, depth + 1, tip0 + (1 - tip0) * t * .8)
    pile.tube(P, rad, 9 if r0 > .25 else 6, 2.6 * L / 9, 3 if r0 > .2 else 2, .20, tip0, 1.)
P = Pile(); k = 11
for i in range(k): a = i / k * math.tau + R.uniform(-.16, .16); root(P, math.cos(a) * 1.1, math.sin(a) * 1.1, a + R.uniform(-.2, .2), R.uniform(17, 25), R.uniform(.52, .74), .9)
P.make('roots')
def thorn(name, h, lean, twist, kids):
    T = Pile(); n = 16; pts = []; rad = []
    for i in range(n): t = i / (n - 1); pts.append(Vector((lean * t ** 1.9 * h, twist * math.sin(t * 2.6) * h, -.6 + t * h * (1 - .22 * lean * t * t)))); rad.append(h * .078 * (1 - t) ** .8 * (1 + .5 * math.exp(-t * 7)) + .012)
    T.tube(pts, rad, 10, 5, 3, .16)
    for t0, side, l in kids:
        i = int(t0 * (n - 1)); b = pts[i]; d = Vector((.35 * side, side, .55)).normalized(); q = [b + d * l * h * s + Vector((0, 0, l * h * .42 * s * s)) for s in (0, .2, .4, .6, .8, 1)]; T.tube(q, [rad[i] * .52 * (1 - s) ** .8 + .01 for s in (0, .2, .4, .6, .8, 1)], 6, 2, 2, .1, t0, 1.)
    for j in range(5): a = j * 1.26 + 1; q = [Vector((math.cos(a) * s * h * .20, math.sin(a) * s * h * .20, .10 * h * (1 - s) ** 2 - .25 * s)) for s in (.1, .35, .6, .85, 1)]; T.tube(q, [h * .042 * (1 - s * .85) for s in (0, .25, .5, .75, 1)], 6, 2, 2, .1, 0, .3)
    T.make(name)
thorn('thornA', 6.4, .62, .05, [(.42, 1, .24), (.62, -1, .18)]); thorn('thornB', 4.6, .45, -.10, [(.35, -1, .22)]); thorn('thornC', 2.9, .75, .08, [])
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_materials='NONE', export_vertex_color='ACTIVE', export_texcoords=False, export_yup=True)
