# The far world round the Dandledown: a stone arch as big as a mountain, islands that hang in the sky, a leaning horn of rock. Scenery only, nobody gets there.
#   python3 tools/atelier/bloomland/farworld.py assets/models/blender/bloomland/farworld.glb
# Built from balls, melted together, cut into ledges and roughened. Paint in the corners: red = how open to the sky (soft shade), green = grass. The rock's layers are
# drawn by the shader (js/land/bloom/farWorld.js), the same colors as the cliffs of the land. Blender's z is up here, the file has y up.
import bpy, math, random, sys
from mathutils import Vector, noise, bvhtree
OUT = sys.argv[1]; bpy.ops.wm.read_factory_settings(use_empty=True)
def n3(p, s): return noise.noise(p * s)
def balls_arch(r):                               # two legs of different thickness and a heavy, uneven back; the inside is a tall leaf-shaped window
    B = []; N = 90
    for i in range(N + 1):
        t = i / N; a = math.pi * (1.02 - 1.04 * t); x = -math.cos(math.pi * t) * 78; z = math.sin(a) ** .72 * 112 if 0 < math.sin(a) else 0
        q = 17 + 11 * abs(t * 2 - 1) ** 2.2 + (6 if t < .4 else 0) * (1 - t / .4 if t < .4 else 0) + 5 * math.sin(t * 9)
        B.append((x, 3 * math.sin(t * 7), z - 8, q)); 
        if 0 < t < 1 and i % 3 == 0: B.append((x + r.gauss(0, 4), r.gauss(0, 7), z - 8 + q * .45, q * .62))
    for x, w in ((-84, 30), (82, 24)):
        for k in range(12): B.append((x + r.gauss(0, 6), r.gauss(0, 6), -14 - k * 7, w + k * .8))
    for x in range(-40, 60, 9): B.append((x, r.gauss(0, 3), 111 + 7 * math.sin(x * .1), 13))
    return B
def balls_isle(r, wide, deep, tall, lean=0):
    B = []
    for i in range(150):
        a = r.random() * 6.283; k = math.sqrt(r.random()); x, y = math.cos(a) * k * wide, math.sin(a) * k * wide * .62; B.append((x, y, -4 + tall * max(0, 1 - k * 1.7), 5 + 2 * r.random()))
    for i in range(210):
        t = r.random() ** .7; k = (1 - t) ** .75 * (.96 + .16 * math.sin(t * 17)); a = r.random() * 6.283; q = math.sqrt(r.random()) * k; B.append((math.cos(a) * q * wide + lean * t, math.sin(a) * q * wide * .62, -6 - t * deep, 3.0 + 4.6 * (1 - t)))
    for i in range(7): a = i * .9 + r.random(); k = .45 + .4 * r.random(); [B.append((math.cos(a) * k * wide + lean * .2, math.sin(a) * k * wide * .6, -6 - deep * (1 - k) * .8 - q * 3.0, max(1.0, 4.2 - q * .55))) for q in range(7)]
    return B
def balls_horn(r):                               # leans out over nothing like a wave that turned to stone
    B = []
    for i in range(70): t = i / 69; a = t * 1.9; B.append((46 * (1 - math.cos(a)) * .9 - 10, 4 * math.sin(t * 6), -60 + 150 * math.sin(a * .82), 26 * (1 - t) ** .7 + 6.5 + 2 * math.sin(t * 15)))
    for i in range(10): B.append((-10 + r.gauss(0, 5), r.gauss(0, 5), -70 - i * 6, 27))
    for i in range(12): t = .55 + i / 11 * .35; a = t * 1.9; B.append((46 * (1 - math.cos(a)) * .9 - 10, 4 * math.sin(t * 6), -52 + 150 * math.sin(a * .82), 13 * (1 - t) + 9))
    return B
R = random.Random(11)
PIECES = [('arch', balls_arch(R), 2.0, 9000, 7.5, 2.6), ('isleA', balls_isle(R, 34, 46, 6), 1.05, 5200, 4.6, 1.3), ('isleB', balls_isle(R, 20, 40, 10, 7), .8, 3800, 4.0, 1.0), ('isleC', balls_isle(R, 13, 16, 3, -3), .55, 2400, 2.8, .7), ('horn', balls_horn(R), 1.6, 6000, 7.0, 2.2)]
objs = []
for name, B, vox, tris, ledge, rough in PIECES:
    mb = bpy.data.metaballs.new(name + 'm'); mb.resolution = vox * 1.6; mb.threshold = .32; mo = bpy.data.objects.new(name + 'm', mb); bpy.context.collection.objects.link(mo)
    for x, y, z, q in B: e = mb.elements.new(); e.co = (x, y, z); e.radius = q * 1.30; e.stiffness = 2
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(mo.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(mo); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    for kind, val in (('REMESH', vox),):
        m = o.modifiers.new('a', kind); m.mode = 'VOXEL'; m.voxel_size = val; bpy.ops.object.modifier_apply(modifier='a')
    nor = [v.normal.copy() for v in me.vertices]
    for v, n in zip(me.vertices, nor):
        p = v.co.copy(); side = max(0, 1 - abs(n.z) * 1.25); y = p.z + 2.2 * rough * n3(p, .012 / rough * 3) ; f = (y / ledge + .35 * math.sin(y * .21)) % 1
        out = (.55 * (1 - (1 - f) ** 3) - .25) * ledge * .42                                 # every layer leans out toward its top edge, the next one starts further in
        block = noise.cell(Vector((p.x * .09, p.y * .09, math.floor(y / ledge)))) - .5
        v.co = p + Vector((n.x, n.y, 0)) * side * (out + block * rough * 1.5) + n * (n3(p, .035) * 2.4 + n3(p, .11) * 1.0) * rough * (.35 + .65 * side)
    me.update(); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, tris / max(1, sum(len(p.vertices) - 2 for p in me.polygons))); bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.object.shade_smooth(); me.update()
    T = bvhtree.BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get()); size = max(o.dimensions); dirs = []
    for i in range(40): y = 1 - (i + .5) / 40 * 1.25; u = math.sqrt(max(0, 1 - y * y)); dirs.append(Vector((math.cos(i * 2.39996) * u, math.sin(i * 2.39996) * u, y)))
    C = me.color_attributes.new('Color', 'BYTE_COLOR', 'POINT')
    for v in me.vertices:
        got = tot = 0
        for d_ in dirs:
            w = v.normal.dot(d_)
            if w > .05: tot += w; got += w if T.ray_cast(v.co + v.normal * size * .004 + d_ * .02, d_, size * .45)[0] is None else 0
        open_ = got / tot if tot else 0; g = min(1, max(0, (v.normal.z - .52 + .22 * n3(v.co, .13)) / .2)) * (1 if open_ > .35 else .3); C.data[v.index].color_srgb = (open_, g, 0, 1)
    me.color_attributes.active_color = C; objs.append(o); o.select_set(False); print(name, len(me.vertices), len(me.polygons), [round(q) for q in o.dimensions], flush=True)
for o in objs: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_materials='NONE', export_vertex_color='ACTIVE', export_texcoords=False, export_yup=True)
