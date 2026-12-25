# Pieces of cliff for the Dandledown: a stack of broken ledges with a cushion of turf on top that hangs over the edge. python3 cliffs.py assets/models/blender/bloomland/cliffs.glb
# Built looking along -y (Blender) = +z in the game. x runs along the cliff from -.5 to .5, up from 0 = foot to 1 = top edge, depth stays in meters: js/land/bloom/cliffs.js stretches each
# one between the top and the foot of the real slope. Corners: red = open to the sky, green = grass. The colors of the layers come from js/land/bloom/rock.js.
import bpy, math, random, sys
from mathutils import Vector, noise, bvhtree
bpy.ops.wm.read_factory_settings(use_empty=True)
def make(name, W, H, seed, tris, layers, blades):
    r = random.Random(seed); bpy.ops.object.select_all(action='DESELECT'); obs = []
    def block(x, y, z, sx, sy, sz, turn, tilt):
        bpy.ops.mesh.primitive_cube_add(size=2, location=(x, y, z), rotation=(tilt, tilt * .5, turn)); o = bpy.context.object; o.scale = (sx, sy, sz); m = o.modifiers.new('b', 'BEVEL'); m.width = min(sx, sz) * .30; m.segments = 2; bpy.ops.object.modifier_apply(modifier='b'); obs.append(o)
    z = -.4; big = [r.random() for _ in range(9)]
    hs = [(.6 + 1.1 * r.random()) for _ in range(layers)]; f = (H - .1) / sum(hs)
    for l, h in enumerate(hs):
        h *= f; x = -W / 2 - .2; t = (z + h * .5) / H; back = .55 * (l % 2) + .35 * r.random()          # every second layer is soft stone and lies further in
        while x < W / 2 + .1:
            w = (.9 + 1.6 * r.random()) * (1 if l % 2 else 1.25); mid = x + w / 2; e = abs(mid) / (W / 2); out = 1.05 - back - .7 * e ** 3 + .45 * (big[int((mid / W + .5) * 6) % 9] - .4) + .25 * (r.random() - .5) + .35 * (1 - t) * (1 - t)
            block(mid, 1.0 - out - .1, z + h / 2, w / 2 * 1.06, 1.1, h / 2 * 1.10, (r.random() - .5) * .34, (r.random() - .5) * .10); x += w * .93
        z += h
    for i in range(3): x = (r.random() - .5) * W * .8; s = .45 + .5 * r.random(); block(x, -.55 - .3 * r.random(), s * .4 - .2, s, s * .8, s * .7, r.random() * 3, .2)          # fallen blocks at the foot
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .075 * H / 7 if H < 9 else .12; bpy.ops.object.modifier_apply(modifier='r'); me = o.data; no = [v.normal.copy() for v in me.vertices]
    for v, n in zip(me.vertices, no):
        p = v.co.copy(); side = max(0, 1 - abs(n.z) * 1.2); c = noise.cell(Vector((p.x * 1.1 + seed, p.y * .4, p.z * .9))) - .5; crack = noise.voronoi(Vector((p.x * .75, p.y * .75 + seed, p.z * .55)))[0]; edge = max(0, 1 - (crack[1] - crack[0]) * 5)
        v.co = p + n * (c * .10 * side - edge * .16 * side + noise.noise(p * 1.3 + Vector((0, seed, 0))) * .16 + noise.noise(p * 3.7) * .05)
    # the turf: a swelling cushion along the top that hangs over in tongues
    me.update(); no = [v.normal.copy() for v in me.vertices]; hang = lambda x: H - .35 - .75 * max(0, noise.noise(Vector((x * .9, seed, 0))) + .25) - .35 * max(0, noise.noise(Vector((x * 2.6, seed + 3, 0))))
    G = [1 if (v.co.z > hang(v.co.x) + .12 * noise.noise(v.co * 3) and (n.y < .4)) or (v.co.z > H - .5 and n.z > .3) else 0 for v, n in zip(me.vertices, no)]
    for v, n, g in zip(me.vertices, no, G):
        if g: v.co += Vector((n.x * .10, n.y * .22, .10 + n.z * .12 + .05 * noise.noise(v.co * 2.1)))
    L = me.color_attributes.new('Color', 'BYTE_COLOR', 'POINT')
    for v, g in zip(me.vertices, G): L.data[v.index].color_srgb = (1, g, 0, 1)
    # what lies inside the hill is cut away
    import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.delete(b, geom=[f for f in b.faces if f.calc_center_median().y > 1.25 or f.calc_center_median().z < -.45], context='FACES'); b.to_mesh(me); b.free()
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, tris / max(1, sum(len(p.vertices) - 2 for p in me.polygons))); bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.object.shade_smooth(); me = o.data; me.update()
    T = bvhtree.BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get()); C = me.color_attributes['Color']; D = []
    for i in range(40): y = 1 - (i + .5) / 40 * 1.1; u = math.sqrt(max(0, 1 - y * y)); D.append(Vector((math.cos(i * 2.39996) * u, math.sin(i * 2.39996) * u, y)))
    vs = [v.co.copy() for v in me.vertices]; ns = [v.normal.copy() for v in me.vertices]; cols = []
    for v in me.vertices:
        got = tot = 0
        for q in D:
            if q.y > .2: continue                                    # behind it is the hill
            w = v.normal.dot(q)
            if w > .05: tot += w; got += w if T.ray_cast(v.co + v.normal * .03, q, 3.5)[0] is None else 0
        a = got / tot if tot else .15; cols.append((min(1, .10 + a * 1.0), C.data[v.index].color_srgb[1], 0, 1))
    fs = [tuple(p.vertices) for p in me.polygons]; n0 = len(vs); V = []; Fa = []; N2 = []; K2 = []
    top = [p for p in me.polygons if all(cols[i][1] > .5 for i in p.vertices) and p.center.y < .5]
    for _ in range(blades if top else 0):                            # blades that stand on the edge and fall over it
        p = r.choices(top, [q.area for q in top])[0]; a, bb, c = [vs[i] for i in p.vertices[:3]]; u, w = r.random(), r.random()
        if u + w > 1: u, w = 1 - u, 1 - w
        at = a + (bb - a) * u + (c - a) * w; n = p.normal; h = .22 + .30 * r.random(); g = (r.random() - .5) * 1.6; s = Vector((math.cos(g), math.sin(g) * .6, 0)); tip = at + n * h * .55 + Vector((0, -.35 * h, (.75 if n.z > .5 else -.45) * h)) + Vector((r.random() - .5, 0, 0)) * .12
        k = len(V); three = [at - s * .055, at + s * .055, tip]; V += three + three; Fa += [(k, k + 1, k + 2), (k + 4, k + 3, k + 5)]; nn = (n * .25 + Vector((0, 0, 1))).normalized(); N2 += [nn] * 6; K2 += [(.80, 1, 0, 1), (.80, 1, 0, 1), (1, 1, 0, 1)] * 2
    nm = bpy.data.meshes.new(name); P = [Vector((q.x / W, q.y, q.z / H)) for q in vs + V]; nm.from_pydata(P, [], fs + [tuple(i + n0 for i in f) for f in Fa]); nm.polygons.foreach_set('use_smooth', [True] * len(nm.polygons)); C = nm.color_attributes.new('Color', 'BYTE_COLOR', 'POINT')
    for i, c in enumerate(cols + K2): C.data[i].color_srgb = c
    nm.normals_split_custom_set_from_vertices(ns + N2); nm.color_attributes.active_color = C; o.data = nm; o.name = name; nm.name = name; print(name, len(nm.vertices), len(nm.polygons), flush=True)
# the same pieces for far away: no blades, a quarter of the corners
def far(name, tris):
    a = bpy.data.objects[name]; bpy.ops.object.select_all(action='DESELECT'); me = a.data.copy(); o = bpy.data.objects.new(name + 'far', me); bpy.context.collection.objects.link(o); import bmesh; b = bmesh.new(); b.from_mesh(me); loose = [v for v in b.verts if len(v.link_faces) == 1 and all(len(q.verts) == 3 and all(len(w.link_faces) == 1 for w in q.verts) for q in v.link_faces)]; bmesh.ops.delete(b, geom=loose, context='VERTS'); b.to_mesh(me); b.free()
    bpy.context.view_layer.objects.active = o; o.select_set(True); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, tris / max(1, len(me.polygons))); bpy.ops.object.modifier_apply(modifier='d'); me = o.data; me.name = name + 'far'; bpy.ops.mesh.customdata_custom_splitnormals_clear(); bpy.ops.object.shade_smooth(); print(o.name, len(me.vertices), len(me.polygons), flush=True)
make('cliffA', 6, 6.5, 3, 760, 5, 46)
make('cliffB', 6, 6.5, 8, 760, 4, 46)
make('cliffC', 6, 6.5, 15, 760, 6, 46)
make('tallA', 7, 19, 21, 1300, 11, 50)
make('tallB', 7, 19, 27, 1300, 9, 50)
for n in ('cliffA', 'cliffB', 'cliffC'): far(n, 170)
for n in ('tallA', 'tallB'): far(n, 330)
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=sys.argv[1], export_format='GLB', use_selection=True, export_materials='NONE', export_vertex_color='ACTIVE', export_texcoords=False, export_yup=True)
