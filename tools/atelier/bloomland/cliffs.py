# Pieces of cliff for the Dandledown: a few big swelling forms per wall, cut by soft layers, with a cushion of turf on top that hangs over the edge.
#   python3 cliffs.py assets/models/blender/bloomland/cliffs.glb
# Built looking along -y (Blender) = +z in the game. x runs along the cliff from -.5 to .5, up from 0 = foot to 1 = top edge, depth stays in meters: js/land/bloom/cliffs.js stretches each
# one between the top and the foot of the real slope. Every piece is one closed skin and all of one height share the same layers, so walls run on without gaps or loose slabs.
# Corners: red = open to the sky, green = grass, blue = which layer and where in it ((layer + 0..1) / 16), alpha = 1. The colors and the small cracks are the shader's: rockPaint (cut) in js/land/bloom/rocks.js.
import bpy, math, random, sys
from mathutils import Vector, noise, bvhtree
bpy.ops.wm.read_factory_settings(use_empty=True)
# from the foot up: (thickness, how far it stands out). Every second one is a thin soft layer that lies further in
SMALL = [(1.5, 1.05), (.45, .62), (1.45, .86), (.35, .46), (1.35, .66), (.45, .30), (.95, .46)]
TALL = [(2.3, 1.75), (.6, 1.25), (2.1, 1.50), (.5, 1.00), (2.1, 1.24), (.6, .84), (1.8, 1.04), (.5, .66), (1.9, .84), (.6, .48), (1.6, .64), (.5, .30), (1.3, .46)]
STEP = [(1.05, .46), (.30, .16), (.85, .30)]          # a broad step for slopes that are too gentle for a wall: it reaches 3 m back
def make(name, W, layers, seed, blades, far=False, back=1.0):
    r = random.Random(seed); H = sum(l[0] for l in layers); P = []; F = []; N = []; K = []; n3 = lambda x, y, z: noise.noise(Vector((x, y, z)))
    def add(v, n, f, k): b = len(P); P.extend(v); N.extend(n); K.extend(k); F.extend(tuple(i + b for i in q) for q in f)
    big = [((r.random() - .5) * .42, .32 + .38 * r.random(), .17 + .12 * r.random()) for _ in range(2)]; groove = [((r.random() - .5) * .66, .32 + .3 * r.random(), .030 + .02 * r.random()) for _ in range(2)]
    def out(x, z, l, f):
        t = x / W; e = max(0, 1 - (abs(t) / .5) ** 6); s = min(1, H / 6)
        a = sum(k * math.exp(-((t - c - .05 * math.sin(z * .5 + seed)) / w) ** 2) for c, k, w in big) * s - (0 if far else sum(k * math.exp(-((t - c - .03 * math.sin(z * .9 + c * 9)) / w) ** 2) for c, k, w in groove) * s)
        q = layers[l]; thin = q[0] < .7; swell = .16 * math.sin(math.pi * min(1, max(0, f))) if not thin else 0
        chunk = (noise.cell(Vector((x * .55 + l * 5.3 + seed, l * 3.1, 0))) - .5) * (.30 if not thin else .12) * s * (.0 if far else 1)
        return (q[1] + swell + chunk + a * (.6 + .4 * (1 - z / H)) + .22 * n3(x * .8, z * .8, seed)) * e + (q[1] - (.20 if far else .34)) * (1 - e)
    rows = []; z = 0
    for l, (h, _) in enumerate(layers):
        for f in ((.1, .9) if far else (.08, .5, .92) if h < .7 else (.05, .30, .62, .86, .97)): rows.append((z + h * f, l, f))
        z += h
    rows = [(-.9, 0, 0)] + rows; nx = 8 if far else 20; G = []
    for zz, l, f in rows:
        for i in range(nx + 1):
            x = (i / nx - .5) * W; wave = .30 * n3(x * .42, l * .9, seed) * (1 - abs(2 * i / nx - 1) ** 4); G.append(Vector((x, -out(x, zz, l, f), zz + wave * min(1, H / 6) + (.10 * n3(x * 1.7, l * 2.2, seed) if f > .8 else 0))))
    m = nx + 1; T = [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(len(rows) - 1) for i in range(nx)]
    me = bpy.data.meshes.new('t'); me.from_pydata(G, [], T); me.update(); nn = [v.normal.copy() for v in me.vertices]
    if sum(v.y for v in nn) > 0: T = [t[::-1] for t in T]; nn = [-v for v in nn]
    add(G, nn, T, [[1, 0, (l + f) / 16, 1] for zz, l, f in rows for i in range(m)])
    # the turf: one soft roll along the top, hanging over in tongues, thinner toward both ends of the piece so that neighbors run into each other
    n = 9 if far else 26; hang = lambda x: .34 + .55 * max(0, n3(x * .8, seed * 1.7, 0) + .30) + .45 * max(0, n3(x * 2.7, seed + 3, 0)); top = len(layers) - 1; fr = lambda x: max(.18, out(x, H - .1, top, .9)) + .13 + .30 * n3(x * 1.3, seed, 5) + .22 * n3(x * 3.7, seed, 9)
    prof = [(.75, -.22), (.30, -.02), (-.35, .03), (-.80, -.05), (-1.0, -.24), (-.98, -1.0), (-.72, -1.04)] if not far else [(.75, -.35), (-.5, .12), (-1.0, -.15), (-.98, -1)]
    if back > 2: prof = [(back, -.30), (1.6, .05)] + prof[1:]
    b = len(P); V = []
    for i in range(n + 1):
        x = (i / n - .5) * (W + .3); d = hang(x); f = fr(x)
        for q, (y, zz) in enumerate(prof): V.append(Vector((x + (.05 * n3(x * 5, q, seed) if q > 2 else 0), y * f if y < 0 else y, H + (zz if zz > -.5 else zz * d) + .05 * n3(x * 1.1, y, seed))))
    m = len(prof); T = [(i * m + q, i * m + q + 1, (i + 1) * m + q + 1, (i + 1) * m + q) for i in range(n) for q in range(m - 1)]; me = bpy.data.meshes.new('t'); me.from_pydata(V, [], T); me.update(); nn = [v.normal.copy() for v in me.vertices]
    if nn[m + 1].z < 0: T = [t[::-1] for t in T]; nn = [-q for q in nn]
    add(V, nn, T, [[1, 1, .9, 1] for _ in V])
    # soft shade: how much of the sky each corner sees, from in front of the cliff
    tree = bvhtree.BVHTree.FromPolygons(P, F); D = []
    for i in range(48): y = 1 - (i + .5) / 48 * 1.15; u = math.sqrt(max(0, 1 - y * y)); D.append(Vector((math.cos(i * 2.39996) * u, math.sin(i * 2.39996) * u, y)))
    for i, (p, q) in enumerate(zip(P, N)):
        got = tot = 0
        for d in D:
            w = q.dot(d)
            if d.y > .15 or w < .05: continue
            tot += w; got += w if tree.ray_cast(p + q * .05 + d * .02, d, 2.6)[0] is None else 0
        K[i][0] = min(1, .10 + 1.0 * (got / tot if tot else .15))
    # blades: single triangles that stand on the edge and fall over it, lit from above, seen from both sides
    for _ in range(blades):
        i = r.randrange(n); q = r.choice([1, 2, 2, 3, 3, 3, 4, 4]) + (1 if back > 2 else 0); a, c = V[i * m + q], V[(i + 1) * m + min(q + 1, m - 1)]; at = a.lerp(c, r.random()); h = .26 + .46 * r.random(); g = (r.random() - .5) * 1.4; s = Vector((math.cos(g), math.sin(g) * .6, 0)); tip = at + Vector(((r.random() - .5) * .18, -.60 * h if q > 1 else -.1 * h, (.62 if q < 3 else -.65) * h))
        k = [at - s * .05, at + s * .05, tip]; up = Vector((0, -.15, 1)).normalized(); add(k + k, [up] * 6, [(0, 1, 2), (4, 3, 5)], [[.9, 1, .9, 1], [.9, 1, .9, 1], [1, 1, .9, 1]] * 2)
    nm = bpy.data.meshes.new(name); nm.from_pydata([Vector((q.x / W, q.y, q.z / H)) for q in P], [], F); nm.polygons.foreach_set('use_smooth', [True] * len(nm.polygons)); C = nm.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(K): C.data[i].color = c
    nm.normals_split_custom_set_from_vertices(N); nm.color_attributes.active_color = C; o = bpy.data.objects.new(name, nm); bpy.context.collection.objects.link(o); print(name, round(H, 1), len(nm.vertices), sum(len(p.vertices) - 2 for p in nm.polygons), flush=True)
for f in (False, True):
    for n, s in (('cliffA', 3), ('cliffB', 8), ('cliffC', 15)): make(n + ('far' if f else ''), 6, SMALL, s, 0 if f else 190, f)
    for n, s in (('tallA', 21), ('tallB', 27)): make(n + ('far' if f else ''), 7, TALL, s, 0 if f else 110, f)
    for n, s in (('stepA', 33), ('stepB', 41)): make(n + ('far' if f else ''), 6, STEP, s, 0 if f else 40, f, 3.0)
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=sys.argv[1], export_format='GLB', use_selection=True, export_materials='NONE', export_vertex_color='ACTIVE', export_texcoords=False, export_yup=True)
