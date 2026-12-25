# Rocks for the Dandledown: a boulder, a stack of slabs, a leaning tooth, a low flat one, each about 1 m in radius. python3 rocks.py assets/models/blender/bloomland/rocks.glb
# Corners: red = open to the sky, green = grass on top. The layers of color come from the shader (js/land/bloom/rock.js).
import bpy, math, random, sys
from mathutils import Vector, noise, bvhtree
bpy.ops.wm.read_factory_settings(use_empty=True)
def make(name, balls, seed, tris=620, ledge=.34, rough=.10, blades=70):
    r = random.Random(seed); bpy.ops.object.select_all(action='DESELECT'); obs = []
    for x, y, z, sx, sy, sz, tilt in balls:
        bpy.ops.mesh.primitive_cube_add(size=2, location=(x, y, z), rotation=(tilt, tilt * .6, r.random() * 3)); o = bpy.context.object; o.scale = (sx, sy, sz); m = o.modifiers.new('b', 'BEVEL'); m.width = min(sx, sy, sz) * .42; m.segments = 3; bpy.ops.object.modifier_apply(modifier='b'); obs.append(o)
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .055; bpy.ops.object.modifier_apply(modifier='r'); me = o.data; no = [v.normal.copy() for v in me.vertices]
    for v, n in zip(me.vertices, no):
        p = v.co.copy(); side = max(0, 1 - abs(n.z) * 1.3); f = (p.z / ledge + .3 * noise.noise(p * .9 + Vector((seed, 0, 0)))) % 1; v.co = p + Vector((n.x, n.y, 0)) * side * (f ** 2 - .4) * ledge * .34 + n * (noise.noise(p * 1.5 + Vector((0, seed, 0))) * 1.5 + noise.noise(p * 4) * .5) * rough
    m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = 3; bpy.ops.object.modifier_apply(modifier='s')          # weathered, no sharp lids
    me.update(); no = [v.normal.copy() for v in me.vertices]
    for v, n in zip(me.vertices, no):          # a cushion of turf swells over every flat top
        k = min(1, max(0, (n.z - .55) / .3)) * (1 if v.co.z > .2 else 0); v.co += Vector((n.x * .05, n.y * .05, .07 + .05 * noise.noise(v.co * 3.1))) * k
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / max(1, sum(len(p.vertices) - 2 for p in me.polygons)); bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.object.shade_smooth(); me.update()
    T = bvhtree.BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get()); C = me.color_attributes.new('Color', 'BYTE_COLOR', 'POINT'); D = []
    for i in range(30): y = 1 - (i + .5) / 30; u = math.sqrt(1 - y * y); D.append(Vector((math.cos(i * 2.39996) * u, math.sin(i * 2.39996) * u, y)))
    for v in me.vertices:
        g = t = 0
        for q in D:
            w = v.normal.dot(q)
            if w > .05: t += w; g += w if T.ray_cast(v.co + v.normal * .02, q, 3)[0] is None else 0
        a = (g / t if t else .1) * min(1, .45 + max(0, v.co.z) * 1.4); C.data[v.index].color_srgb = (a, min(1, max(0, (v.normal.z - .60 + .30 * noise.noise(v.co * 2.3)) / .16)) * (1 if v.co.z > .25 else 0), 0, 1)
    # blades of grass standing on the turf and hanging over its edge: single triangles, seen from both sides, lit from above
    top = [p for p in me.polygons if all(C.data[i].color_srgb[1] > .35 for i in p.vertices)]; W = [p.area for p in top]; V = []; Fa = []
    for _ in range(blades if top else 0):
        p = r.choices(top, W)[0]; a, b, c = [me.vertices[i].co for i in p.vertices[:3]]; u, w = r.random(), r.random()
        if u + w > 1: u, w = 1 - u, 1 - w
        at = a + (b - a) * u + (c - a) * w; out = Vector((at.x, at.y, 0)); far = min(1, out.length); out = out.normalized() if far > .01 else out; g = r.random() * 6.28; s = Vector((math.cos(g), math.sin(g), 0)); h = .13 + .15 * r.random(); tip = at + Vector((0, 0, h * (1.1 - .5 * far))) + out * h * (.2 + .7 * far) + Vector((r.random() - .5, r.random() - .5, 0)) * .08
        k = len(V); three = [at - s * .034 - Vector((0, 0, .02)), at + s * .034 - Vector((0, 0, .02)), tip]; V += three + three; Fa += [(k, k + 1, k + 2), (k + 4, k + 3, k + 5)]
    cols = [tuple(d.color_srgb) for d in C.data]; vs = [v.co.copy() for v in me.vertices]; ns = [v.normal.copy() for v in me.vertices]; fs = [tuple(p.vertices) for p in me.polygons]; n0 = len(vs)
    nm = bpy.data.meshes.new(name); nm.from_pydata(vs + V, [], fs + [tuple(i + n0 for i in f) for f in Fa]); nm.polygons.foreach_set('use_smooth', [True] * len(nm.polygons)); C = nm.color_attributes.new('Color', 'BYTE_COLOR', 'POINT')
    for i, c in enumerate(cols): C.data[i].color_srgb = c
    for i in range(len(V)): C.data[n0 + i].color_srgb = (1 if i % 3 == 2 else .84, 1, 0, 1)
    nm.normals_split_custom_set_from_vertices(ns + [Vector((0, .15, 1)).normalized()] * len(V)); o.data = nm; me = nm
    me.color_attributes.active_color = C; o.name = name; me.name = name; print(name, len(me.vertices), len(me.polygons), [round(x, 2) for x in o.dimensions], flush=True)
make('rockA', [(0, 0, .30, .80, .70, .62, .12), (.35, .25, .1, .6, .55, .42, -.2), (-.45, -.1, .1, .5, .5, .38, .25)], 3)
make('rockB', [(0, 0, .15, .95, .75, .24, .05), (.08, .05, .55, .72, .60, .22, -.10), (-.10, -.04, .93, .50, .42, .20, .12), (.5, -.4, .08, .35, .35, .24, .3)], 5)
make('rockC', [(0, 0, .55, .46, .42, .95, .20), (.40, .10, .2, .42, .38, .5, -.25), (-.38, .15, .12, .4, .36, .35, .3), (.1, -.45, .05, .3, .3, .28, .2)], 9)
make('rockD', [(0, 0, .08, 1.0, .85, .26, .06), (.3, .3, .22, .5, .45, .22, -.15)], 12, 460)
make('screeA', [(0, 0, .30, .80, .70, .62, .12), (.35, .25, .1, .6, .55, .42, -.2), (-.45, -.1, .1, .5, .5, .38, .25)], 23, 190, blades=40)
make('screeB', [(0, 0, .15, .95, .75, .24, .05), (.08, .05, .55, .72, .60, .22, -.10), (-.10, -.04, .93, .50, .42, .20, .12), (.5, -.4, .08, .35, .35, .24, .3)], 25, 200, blades=40)
make('screeC', [(0, 0, .08, 1.0, .85, .30, .06), (.3, .3, .24, .5, .45, .26, -.15)], 32, 150, blades=36)
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=sys.argv[1], export_format='GLB', use_selection=True, export_materials='NONE', export_vertex_color='ACTIVE', export_texcoords=False, export_yup=True)
