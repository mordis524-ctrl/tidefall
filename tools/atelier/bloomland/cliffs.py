# Pieces of cliff for the Dandledown: hewn blocks in clear layers, each layer one stone, with a cushion of turf on top that hangs over the edge.
#   python3 cliffs.py assets/models/blender/bloomland/cliffs.glb
# Built looking along -y (Blender) = +z in the game. x runs along the cliff from -.5 to .5, up from 0 = foot to 1 = top edge, depth stays in meters: js/land/bloom/cliffs.js stretches each
# one between the top and the foot of the real slope. All pieces of one height share the same layers, so the layers run on from piece to piece.
# Corners: red = open to the sky, green = grass, blue = which stone (and a little dice per block), alpha = 1 on the upper edge of a block, 0 at its foot. Paint: cliffPaint in js/land/bloom/cliffs.js.
import bpy, bmesh, math, random, sys
from mathutils import Vector, noise, bvhtree
bpy.ops.wm.read_factory_settings(use_empty=True)
# from the foot up: (thickness, how far it stands out, which stone: 0 low, 1 body, 2 light, 3 band)
SMALL = [(1.5, .95, 0), (.55, .45, 2), (1.35, .80, 1), (.40, .35, 3), (1.25, .62, 1), (.55, .22, 2), (.95, .42, 0)]
TALL = [(2.2, 1.25, 0), (.7, .70, 2), (1.9, 1.10, 1), (.5, .60, 3), (2.0, .98, 0), (.8, .50, 1), (1.7, .86, 2), (.5, .40, 3), (1.9, .74, 1), (.7, .36, 0), (1.6, .60, 1), (.6, .22, 2), (1.3, .44, 0)]
STEP = [(1.0, .42, 0), (.35, .10, 2), (.85, .26, 1)]          # a broad step for slopes that are too gentle for a wall: it reaches 3 m back
def make(name, W, layers, seed, blades, far=False, back=1.3):
    r = random.Random(seed); H = sum(l[0] for l in layers); P = []; F = []; N = []; K = []; z = 0; lumps = [r.random() for _ in range(40)]
    def add(me_v, me_n, faces, cols): b = len(P); P.extend(me_v); N.extend(me_n); K.extend(cols); F.extend(tuple(i + b for i in f) for f in faces)
    for l, (h, out, stone) in enumerate(layers):
        thin = h < 1; x = -W / 2 - .35 * r.random()
        while x < W / 2:
            w = (1.1 + 2.9 * r.random() ** 1.3) * (1.5 if thin else 1.1) * (1.7 if far else 1) * (1.25 if H > 12 else 1); mid = x + w / 2; e = min(1, abs(mid) / (W / 2)); o = out + (.42 * (r.random() - .5) if not thin else .16 * (r.random() - .5)) - .35 * e ** 4
            bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); far or bmesh.ops.subdivide_edges(bm, edges=[q for q in bm.edges if abs(q.verts[0].co.y - q.verts[1].co.y) < .1 and q.verts[0].co.y < 0], cuts=1, use_grid_fill=True); taper = (r.random() - .5) * .5, (r.random() - .5) * .5; drop = .10 * h * (r.random() - .3) * (0 if thin else 1); lean = .10 * (r.random() - .5); yaw = .30 * (r.random() - .5) * (.4 if thin else 1)
            for v in bm.verts:
                sx, sy, sz = v.co.x * 2, v.co.y * 2, v.co.z * 2; px = mid + sx * w * .5 * (1.02 - .05 * r.random()); pz = z + h * .5 + sz * h * (.53 if not thin else .56) - (drop * r.random() if sz > 0 else 0); py = -o + (r.random() - .5) * .10 + sx * yaw * w * .5 + (lean + .05) * sz * -h * .5 + (.10 if sz < 0 else 0) if sy < 0 else (.55 if l > len(layers) - 3 and back < 2 else back)
                px += (taper[0] if sx < 0 else taper[1] if sx > 0 else .3 * (r.random() - .5) * w) * sz * min(.5, h * .3); wave = Vector((px * .42 + seed, l * .8, 3.3)); lump = Vector((px * .9, pz * 1.1 + seed, l * 7.7))
                if sy < 0: py += .55 * noise.noise(lump) * (1 if not thin else .5) - (.12 + .16 * r.random() if sx == 0 and sz == 0 else 0); pz += .20 * noise.noise(lump + Vector((9, 0, 0))) * h * (.6 if not thin else .3)
                v.co = Vector((px, py, pz + .34 * noise.noise(wave)))
            if not far:
                bmesh.ops.bevel(bm, geom=[q for q in bm.edges if min(v.co.y for v in q.verts) < .5 and len(q.link_faces) == 2 and q.calc_face_angle(0) > .75], offset=min(.20, h * .24), segments=1, profile=.6, affect='EDGES', clamp_overlap=True)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(v.co.y > .5 for v in f.verts)], context='FACES')
            bm.normal_update(); bm.verts.index_update(); big = {}
            for f in bm.faces:                           # hard planes with soft edges: every corner looks the way its largest plane looks
                for v in f.verts: big[v.index] = big.get(v.index, Vector()) + f.normal * f.calc_area() ** 1.6
            top, low = z + h * 1.03, z; tone = (stone + .15 + .7 * r.random()) / 4
            if far:                                      # no shared corners, so every plane stays flat
                for f in bm.faces: add([v.co.copy() for v in f.verts], [f.normal.copy()] * len(f.verts), [tuple(range(len(f.verts)))], [[1, 0, tone, .35 + .6 * min(1, max(0, (v.co.z - low) / h))] for v in f.verts])
            else: add([v.co.copy() for v in bm.verts], [big[v.index].normalized() for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces], [[1, 0, tone, min(1, max(0, (v.co.z - low) / h)) ** 1.5] for v in bm.verts])
            bm.free(); x += w * (.94 if not thin else .98)
        z += h
    # the turf: one soft roll along the top, hanging over in tongues, thinner toward both ends of the piece so that neighbors run into each other
    n = 9 if far else 26; hang = lambda x: .30 + .42 * max(0, noise.noise(Vector((x * .8, seed * 1.7, 0))) + .30) + .34 * max(0, noise.noise(Vector((x * 2.7, seed + 3, 0)))); fr = lambda x: layers[-1][1] + .16 + .10 * noise.noise(Vector((x * 1.3, seed, 5)))
    prof = [(.75, -.40), (.35, .04), (-.35, .15), (-.80, .04), (-1.0, -.22), (-.98, -1.0), (-.72, -1.04)] if not far else [(.75, -.35), (-.5, .14), (-1.0, -.15), (-.98, -1)];
    if back > 2: prof = [(back, -.30), (1.6, .05)] + prof[1:]
    b = len(P); V = []
    for i in range(n + 1):
        x = (i / n - .5) * (W + .5); d = hang(x); f = fr(x)
        for q, (y, zz) in enumerate(prof): V.append(Vector((x + (.05 * noise.noise(Vector((x * 5, q, seed))) if q > 2 else 0), y * f if y < 0 else y, H + (zz if zz > -.5 else zz * d) + .05 * noise.noise(Vector((x * 1.1, y, seed))))))
    m = len(prof); T = [(i * m + q, i * m + q + 1, (i + 1) * m + q + 1, (i + 1) * m + q) for i in range(n) for q in range(m - 1)]; tm = bpy.data.meshes.new('t'); tm.from_pydata(V, [], T); tm.update(); nn = [v.normal.copy() for v in tm.vertices]
    if nn[m + 1].z < 0: T = [t[::-1] for t in T]; nn = [-q for q in nn]
    add(V, nn, T, [[1, 1, .5, 1 if q < 4 else .55 if q == 4 else .1] for i in range(n + 1) for q in range(m)])
    # soft shade: how much of the sky each corner sees, from in front of the cliff
    tree = bvhtree.BVHTree.FromPolygons(P, F); D = []
    for i in range(48): y = 1 - (i + .5) / 48 * 1.15; u = math.sqrt(max(0, 1 - y * y)); D.append(Vector((math.cos(i * 2.39996) * u, math.sin(i * 2.39996) * u, y)))
    for i, (p, q) in enumerate(zip(P, N)):
        got = tot = 0
        for d in D:
            w = q.dot(d)
            if d.y > .15 or w < .05: continue
            tot += w; got += w if tree.ray_cast(p + q * .04 + d * .02, d, 2.6)[0] is None else 0
        K[i][0] = min(1, .12 + .95 * (got / tot if tot else .15))
    # blades: single triangles that stand on the edge and fall over it, lit from above, seen from both sides
    for _ in range(blades):
        i = r.randrange(n); q = r.choice([1, 2, 2, 3, 3, 3, 4, 4]) + (1 if back > 2 else 0); a, c = V[i * m + q], V[(i + 1) * m + min(q + 1, m - 1)]; at = a.lerp(c, r.random()); h = .24 + .36 * r.random(); g = (r.random() - .5) * 1.4; s = Vector((math.cos(g), math.sin(g) * .6, 0)); tip = at + Vector(((r.random() - .5) * .14, -.55 * h if q > 1 else -.1 * h, (.9 if q < 3 else -.65) * h))
        k = [at - s * .05, at + s * .05, tip]; up = Vector((0, -.15, 1)).normalized(); add(k + k, [up] * 6, [(0, 1, 2), (4, 3, 5)], [[.9, 1, .5, .6], [.9, 1, .5, .6], [1, 1, .5, 1]] * 2)
    nm = bpy.data.meshes.new(name); nm.from_pydata([Vector((q.x / W, q.y, q.z / H)) for q in P], [], F); nm.polygons.foreach_set('use_smooth', [True] * len(nm.polygons)); C = nm.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(K): C.data[i].color = c
    nm.normals_split_custom_set_from_vertices(N); nm.color_attributes.active_color = C; o = bpy.data.objects.new(name, nm); bpy.context.collection.objects.link(o); print(name, round(H, 1), len(nm.vertices), sum(len(p.vertices) - 2 for p in nm.polygons), flush=True)
for f in (False, True):
    for n, s in (('cliffA', 3), ('cliffB', 8), ('cliffC', 15)): make(n + ('far' if f else ''), 6, SMALL, s, 0 if f else 120, f)
    for n, s in (('tallA', 21), ('tallB', 27)): make(n + ('far' if f else ''), 7, TALL, s, 0 if f else 60, f)
    for n, s in (('stepA', 33), ('stepB', 41)): make(n + ('far' if f else ''), 6, STEP, s, 0 if f else 40, f, 3.0)
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=sys.argv[1], export_format='GLB', use_selection=True, export_materials='NONE', export_vertex_color='ACTIVE', export_texcoords=False, export_yup=True)
