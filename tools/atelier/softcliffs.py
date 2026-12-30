# SOFTCLIFFS: the pieces of cliff of Halfstorm, Hoist and the Dandledown again, with real shape in them: crooked columns that end at different heights, the low ones in front, with deep clefts between them and turf on their heads.
#   python3 tools/atelier/softcliffs.py newvale raw.glb  /  bloomland raw.glb       then: node tools/atelier/newvale/pack.mjs raw.glb assets/models/blender/<land>/cliffsSoft.glb
# Same names, sizes and corners as the old ones (tools/atelier/newvale/cliffs.py, read the notes there), so they stand in the same places. After a change: node tools/land/bakeRockShapes.mjs soft
import bpy, math, random, sys
LAND, OUT = sys.argv[1], sys.argv[2]; PALE = LAND == 'bloomland'
from mathutils import Vector, noise, bvhtree
bpy.ops.wm.read_factory_settings(use_empty=True)
# from the foot up: (thickness, how far it stands out). Every second one is a thin soft layer that lies further in
SMALL = [(2.0, 1.15), (.5, .55), (2.3, .85), (.45, .36), (1.9, .50)]
TALL = [(2.9, 1.75), (.6, 1.05), (3.6, 1.45), (.6, .85), (3.1, 1.10), (.6, .45), (2.4, .62)]
HUGE = [(3.6, 2.3), (.7, 1.55), (4.6, 1.95), (.7, 1.30), (4.8, 1.60), (.7, .95), (3.6, 1.10), (.6, .42), (2.7, .60)]
STEP = [(1.05, .46), (.30, .16), (.85, .30)]          # a broad step for slopes that are too gentle for a wall: it reaches 3 m back
def make(name, W, layers, seed, blades, far=False, back=1.0):
    r = random.Random(seed); H = sum(l[0] for l in layers); P = []; F = []; N = []; K = []; n3 = lambda x, y, z: noise.noise(Vector((x, y, z)))
    def add(v, n, f, k): b = len(P); P.extend(v); N.extend(n); K.extend(k); F.extend(tuple(i + b for i in q) for q in f)
    # columns of rock that stand on the ground and end at different heights, the low ones in front of the high ones, leaning a little, their faces turned, a corner broken off. Never blocks in rows: rows look like masonry.
    # One = where, half its width, how high, how far it leans, how proud it stands, which way its face is turned, how much its head slopes, how wide its broken edge is
    soft = back <= 2; CH = []; rnd = r.random
    if soft:
        n_ = round(W * (1.0 if H > 18 else 1.12 if H > 9 else 1.05)); lvl = [(i + .5) / n_ for i in range(n_)]; r.shuffle(lvl)
        for i in range(n_):
            t = .10 + .84 * lvl[i]; hw = W * (.055 + (.115 if H > 18 else .092) * rnd() ** 1.3) * (1.25 - .45 * abs(t - .5)); x_ = ((i + .5 + .7 * (rnd() - .5)) / n_ - .5) * (W - hw)
            CH.append((x_, hw, H * t, (rnd() - .5) * .16, (1.22 if H > 18 else 1) * min(1, H / 9) ** .5 * (1.35 * (1 - t) ** .9 + .42 + .35 * rnd()), (rnd() - .5) * 1.1, (rnd() - .5) * .9, .20 + .22 * rnd(), rnd() * 9))
    def block(x, z):
        best = 0
        for x_, hw, top_, lean_, pr, face, slope, ed, ph in CH:
            u = x - x_ - lean_ * (z - top_) - .13 * math.sin(z * .9 + ph) - .06 * math.sin(z * 2.3 + ph * 2); w_ = hw * (1 + .22 * (1 - z / max(.1, top_)))
            d = min((w_ - abs(u)) / ed, (top_ + slope * u - z) / (ed * .8))
            if d <= 0: continue
            d = min(1, d); best = max(best, (1 - (1 - d) ** 2.0) * (pr + face * u * .55 + .16 * math.sin(z * .75 + ph) + .10 * (1 if math.sin(z * 1.15 + ph * 3) > .55 else 0)))
        return best
    big = [((q + .5) / 3 - .5 + (r.random() - .5) * .10, .55 + .75 * r.random(), .10 + .05 * r.random()) for q in range(3)]; groove = [((q + 1) / 3 - .5 + (r.random() - .5) * .10, .35 + .45 * r.random(), .028 + .02 * r.random()) for q in range(2)]; lean = [r.uniform(-.09, .09) for _ in layers]
    def out(x, z, l, f):
        t = x / W; e = max(0, 1 - (abs(t) / .5) ** 12); s = min(1, H / 6)
        a = sum(k * math.exp(-((t - c - lean[l] - .035 * math.sin(z * .4 + seed)) / w) ** 2) for c, k, w in big) * s - (0 if far else sum(k * math.exp(-((t - c - lean[l] - .03 * math.sin(z * .9 + c * 9)) / w) ** 2) for c, k, w in groove) * s)
        if soft:
            k = min(1, H / 6) * (.80 if PALE else 1); h = max(0, min(1, z / H)); lay = .30 + (layers[0][1] - .30) * .62 * (1 - h) ** 1.1
            return (lay + block(x, z) * k + .22 * n3(x * .45, z * .33, seed) + .11 * n3(x * 1.5, z * 1.2, seed + 4)) * e + (lay + .02 if far else lay - .05) * (1 - e)
        q = layers[l]; thin = q[0] < .7; swell = .16 * math.sin(math.pi * min(1, max(0, f))) if not thin else 0
        chunk = (noise.cell(Vector((x * .42 + l * 5.3 + seed, l * 3.1, 0))) - .5) * (.42 if not thin else .12) * s * (.0 if far else 1)
        return (q[1] + swell + chunk + a * (.6 + .4 * (1 - z / H)) + .34 * n3(x * .8, z * .8, seed) + .30 * n3(x * .45, z * .9, seed + 7)) * e + (q[1] - (.20 if far else .34)) * (1 - e)
    NF = lambda h: max(1, round(h / .40)); FF = lambda h: max(1, round(h / .95)); rows = []; z = 0
    for l, (h, _) in enumerate(layers):
        for f in (((.1, .9) if not soft else tuple((i + .5) / FF(h) for i in range(FF(h)))) if far else ((.08, .5, .92) if h < .7 else (.05, .30, .62, .86, .97)) if not soft else tuple((i + .5) / NF(h) for i in range(NF(h)))): rows.append((z + h * f, l, f))
        z += h
    if soft: rows.append((H - .04, len(layers) - 1, 1))
    rows = [(-.9, 0, 0)] + rows; nx = (15 if soft else 6) if far else (30 if soft else 24); G = []
    for zz, l, f in rows:
        for i in range(nx + 1):
            x = (i / nx - .5) * W; wave = (0 if soft else .30) * n3(x * .42, l * .9, seed) * (1 - abs(2 * i / nx - 1) ** 8); G.append(Vector((x, -out(x, zz, l, f), zz + wave * min(1, H / 6) + (.10 * n3(x * 1.7, l * 2.2, seed) if f > .8 and not soft else 0))))
    m = nx + 1; T = [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(len(rows) - 1) for i in range(nx)]
    me = bpy.data.meshes.new('t'); me.from_pydata(G, [], T); me.update(); nn = [v.normal.copy() for v in me.vertices]
    if sum(v.y for v in nn) > 0: T = [t[::-1] for t in T]; nn = [-v for v in nn]
    # alpha: .5 = even, more = an edge that stands out, less = a hollow. The paint lights the edges and darkens the hollows (js/land/softCliffs.js)
    def bend(j, i):
        y0 = G[j * m + i].y; t_ = w_ = 0
        for a in (-2, -1, 0, 1, 2):
            for b_ in (-2, -1, 0, 1, 2):
                q = (min(len(rows) - 1, max(0, j + a)), min(m - 1, max(0, i + b_)))
                if a or b_: k = 1 / (abs(a) + abs(b_)) ** 1.6; t_ += (G[q[0] * m + q[1]].y - y0) * k; w_ += k
        return min(1, max(0, .5 + (1.15 if far else 1.5) * t_ / w_))
    add(G, nn, T, [[1, 0, (l + f) / 16, bend(j, i) if soft else .5] for j, (zz, l, f) in enumerate(rows) for i in range(m)])
    # its two sides, from the front edge back into the hill (the owner, Dec 27: "you can see through the cliff"). A piece was only a front: where two of them stand at different depths, or a row ends, one looked in behind it.
    # A little uneven like the front, so it reads as the rock going round the corner. Neighbors overlap, there nobody sees them
    SIDES = []
    if back <= 2:
        deep = (0, 3.6) if far else (0, .45, .95, 1.5, 2.1, 2.9, 3.9)
        for sg, i0 in ((-1, 0), (1, nx)):
            S = []
            for j, (zz, l, f) in enumerate(rows):
                g0 = G[j * m + i0]
                for q, d in enumerate(deep):
                    inn = 0 if not q or far else -(.12 + .10 * d) + .34 * n3(d * 1.3, zz * .42, seed + sg * 11) + .16 * n3(d * 3.1, zz * 1.1, seed + sg * 7) - (.22 if math.sin(d * 2.9 + zz * .35 + seed) > .55 else 0)          # it draws in toward the back, so it never pokes through the wall of a neighbor who stands further in
                    S.append(Vector((g0.x + sg * inn * min(1, H / 6), g0.y + d, g0.z)))
            d_ = len(deep); TS = [(j * d_ + q, j * d_ + q + 1, (j + 1) * d_ + q + 1, (j + 1) * d_ + q) for j in range(len(rows) - 1) for q in range(d_ - 1)]
            me = bpy.data.meshes.new('t'); me.from_pydata(S, [], TS); me.update(); ns = [v.normal.copy() for v in me.vertices]
            if sum(v.x for v in ns) * sg < 0: TS = [t[::-1] for t in TS]; ns = [-v for v in ns]
            SIDES.append((len(P), len(S))); add(S, [(v + Vector((0, -1.1, 0))).normalized() for v in ns], TS, [[1, 0, (l + f) / 16, .5 if far else min(1, max(0, .5 + 1.1 * n3(d * 3.1, zz * 1.1, seed + sg * 7) - (.35 if math.sin(d * 2.9 + zz * .35 + seed) > .55 else 0)))] for zz, l, f in rows for d in deep])          # the light half from the front: a corner, not a black slit
    # the turf: one soft roll along the top, hanging over in tongues, thinner toward both ends of the piece so that neighbors run into each other
    n = 5 if far else 26; hang = lambda x: .34 + .55 * max(0, n3(x * .8, seed * 1.7, 0) + .30) + .45 * max(0, n3(x * 2.7, seed + 3, 0)); top = len(layers) - 1; fr = lambda x: max(.18, out(x, H - .1, top, .9)) + .13 + .30 * n3(x * 1.3, seed, 5) + .22 * n3(x * 3.7, seed, 9)
    prof = [(.75, -.22), (.30, -.02), (-.35, .03), (-.80, -.05), (-1.0, -.24), (-.98, -1.0), (-.72, -1.04)] if not far else [(.75, -.35), (-.5, .12), (-1.0, -.15), (-.98, -1)]
    if back > 2: prof = [(back, -.30), (1.6, .05)] + prof[1:]
    b = len(P); V = []
    for i in range(n + 1):
        x = (i / n - .5) * (W + .3); d = hang(x); f = fr(x)
        for q, (y, zz) in enumerate(prof): V.append(Vector((x + (.05 * n3(x * 5, q, seed) if q > 2 else 0), y * f if y < 0 else y, H + (zz if zz > -.5 else zz * d) + .05 * n3(x * 1.1, y, seed))))
    m = len(prof); T = [(i * m + q, i * m + q + 1, (i + 1) * m + q + 1, (i + 1) * m + q) for i in range(n) for q in range(m - 1)]; me = bpy.data.meshes.new('t'); me.from_pydata(V, [], T); me.update(); nn = [v.normal.copy() for v in me.vertices]
    if nn[m + 1].z < 0: T = [t[::-1] for t in T]; nn = [-q for q in nn]
    add(V, nn, T, [[1, 1, .9, .5] for _ in V])
    # tufts of turf on some of the ledges. The far shape has the same ones at the same places, only simpler: before, they seemed to grow out of the rock when one came near
    if True:
        z = 0; TUFTS = []
        heads = [(q[2] + .04, q[0], q[1]) for q in CH if H * .08 < q[2] < H - 1.2] if soft else []; heads = [q for q in sorted(heads) if r.random() < .5]
        for l, (h, _) in (enumerate([(q[0], q) for q in heads]) if soft else enumerate(layers[:-1])):
            z = h if soft else z + h
            if not soft and (h < .8 or r.random() < .35): continue
            for _ in range(1 if soft else r.choice([1, 2, 2])):
                c = (r.random() - .5) * W * .6; w = 1.0 + 1.3 * r.random(); k = 7; Q = []
                if soft: c = heads[l][1]; w = heads[l][2] * (.95 + .25 * r.random()); l = 0
                for i in range(k + 1):
                    u = i / k * 2 - 1; x = c + u * w; e = max(0, 1 - u * u) ** .5; o0 = out(max(-W / 2, min(W / 2, x)), z - .1, l, .95); o1 = out(max(-W / 2, min(W / 2, x)), z + .3, l + 1, .5)
                    for y, zz in ((-(o1 - .25), .30 * e + .02), (-(o0 * .6 + o1 * .4), .30 * e), (-(o0 + .10 * e), .06 * e), (-(o0 + .16 * e), -(.25 + .5 * r.random()) * e)): Q.append(Vector((x, y, z + zz)))
                if not far:          # the owner, Dec 27: flat green cut-outs stuck on the wall. Now a soft roll with rounded tongues, and blades along its edge like the turf on top. Dice of its own, so the rest of the piece stays as it was
                    r2 = random.Random(seed * 97 + l * 13 + _); ph = r2.random() * 9; k = 16; Q = []
                    for i in range(k + 1):
                        u = i / k * 2 - 1; x = c + u * w; e = max(0, 1 - u * u) ** .5; o0 = out(max(-W / 2, min(W / 2, x)), z - .1, l, .95); o1 = out(max(-W / 2, min(W / 2, x)), z + .3, l + 1, .5); drop = (.16 + .30 * abs(math.sin(x * 2.9 + ph)) ** .7 + .14 * n3(x * 2.1, seed, 2)) * e
                        for y, zz in ((-(o1 - .25), .34 * e + .02), (-(o0 * .5 + o1 * .5), .36 * e), (-(o0 + .16 * e), .20 * e), (-(o0 + .27 * e), -.02 * e), (-(o0 + .22 * e), -drop)): Q.append(Vector((x, y, z + zz)))
                    TUFTS.append((Q, 5, k, r2))
                if soft and not PALE: TUFTS.clear(); continue          # the owner, Dec 29: they stood out of the wall like flat green slabs. Bare rock, the turf stays on top. The dice above are thrown all the same, so every column stays as it was
                if far: Q = [Q[i * 4 + q] for i in (0, 2, 5, 7) for q in (0, 2, 3)]          # the dice above are thrown all the same, so near and far stay alike
                rw, k = (3, 3) if far else (5, k)
                b0 = [(i * rw + q, i * rw + q + 1, (i + 1) * rw + q + 1, (i + 1) * rw + q) for i in range(k) for q in range(rw - 1)]; me = bpy.data.meshes.new('t'); me.from_pydata(Q, [], b0); me.update(); nn = [v.normal.copy() for v in me.vertices]
                if sum(v.z for v in nn) < 0: b0 = [q[::-1] for q in b0]; nn = [-v for v in nn]
                add(Q, nn, b0, [[1, 1, .9, .5] for _ in Q])
    # soft shade: how much of the sky each corner sees, from in front of the cliff
    tree = bvhtree.BVHTree.FromPolygons(P, F); D = []
    for i in range(48): y = 1 - (i + .5) / 48 * 1.15; u = math.sqrt(max(0, 1 - y * y)); D.append(Vector((math.cos(i * 2.39996) * u, math.sin(i * 2.39996) * u, y)))
    for i, (p, q) in enumerate(zip(P, N)):
        got = tot = 0
        for d in D:
            w = q.dot(d)
            if d.y > .15 or w < .05: continue
            tot += w; got += w if tree.ray_cast(p + q * .05 + d * .02, d, 4.5)[0] is None else 0
        K[i][0] = min(1, .04 + 1.0 * (got / tot if tot else .15) ** 1.25)
    for b0, k in SIDES:
        for i in range(b0, b0 + k): K[i][0] = max(.62, K[i][0])
    # blades: single triangles that stand on the edge and fall over it, lit from above, seen from both sides
    for _ in range(blades):
        i = r.randrange(n); q = r.choice([1, 2, 2, 3, 3, 3, 4, 4]) + (1 if back > 2 else 0); a, c = V[i * m + q], V[(i + 1) * m + min(q + 1, m - 1)]; at = a.lerp(c, r.random()); h = .26 + .46 * r.random(); g = (r.random() - .5) * 1.4; s = Vector((math.cos(g), math.sin(g) * .6, 0)); tip = at + Vector(((r.random() - .5) * .18, -.60 * h if q > 1 else -.1 * h, (.62 if q < 3 else -.65) * h))
        k = [at - s * .05, at + s * .05, tip]; up = Vector((0, -.15, 1)).normalized(); add(k + k, [up] * 6, [(0, 1, 2), (4, 3, 5)], [[.9, 1, .9, .5], [.9, 1, .9, .5], [1, 1, .9, .5]] * 2)
    for Q, rw, k, r2 in ([] if far else TUFTS):
        for _ in range(15):
            i = r2.randrange(1, k - 1); q = r2.choice([1, 2, 2, 3, 3, 4]); at = Q[i * rw + q].lerp(Q[(i + 1) * rw + q], r2.random()); h = .20 + .34 * r2.random(); g = (r2.random() - .5) * 1.4; s = Vector((math.cos(g), math.sin(g) * .6, 0)); tip = at + Vector(((r2.random() - .5) * .16, -.55 * h if q > 1 else -.1 * h, (.75 if q < 3 else -.75) * h))
            k3 = [at - s * .05, at + s * .05, tip]; up = Vector((0, -.15, 1)).normalized(); add(k3 + k3, [up] * 6, [(0, 1, 2), (4, 3, 5)], [[.85, 1, .9, .5], [.85, 1, .9, .5], [1, 1, .9, .5]] * 2)
    nm = bpy.data.meshes.new(name); nm.from_pydata([Vector((q.x / W, q.y, q.z / H)) for q in P], [], F); nm.polygons.foreach_set('use_smooth', [True] * len(nm.polygons)); C = nm.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(K): C.data[i].color = c
    nm.normals_split_custom_set_from_vertices(N); nm.color_attributes.active_color = C; o = bpy.data.objects.new(name, nm); bpy.context.collection.objects.link(o); print(name, round(H, 1), len(nm.vertices), sum(len(p.vertices) - 2 for p in nm.polygons), flush=True)
BS = [(1.5, 1.05), (.45, .62), (1.45, .86), (.35, .46), (1.35, .66), (.45, .30), (.95, .46)]; BT = [(2.3, 1.75), (.6, 1.25), (2.6, 1.42), (.5, .95), (3.0, 1.16), (.6, .74), (2.7, .90), (.6, .46), (2.0, .62), (.5, .30), (1.3, .46)]
for f in (False, True):
    for n, s in (('cliffA', 3), ('cliffB', 8), ('cliffC', 15)): make(n + ('far' if f else ''), 6, BS if PALE else SMALL, s, 0 if f else 190, f)
    for n, s in (('tallA', 21), ('tallB', 27)) + (() if PALE else (('tallC', 52),)): make(n + ('far' if f else ''), 7 if PALE else 8.6, BT if PALE else TALL, s, 0 if f else 150, f)
    for n, s in () if PALE else (('hugeA', 5), ('hugeB', 12), ('hugeC', 63)): make(n + ('far' if f else ''), 8.6, HUGE, s, 0 if f else 150, f)
    for n, s in (('stepA', 33), ('stepB', 41)): make(n + ('far' if f else ''), 6, STEP, s, 0 if f else 40, f, 3.0)
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_materials='NONE', export_vertex_color='ACTIVE', export_texcoords=False, export_yup=True)
