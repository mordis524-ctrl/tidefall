# Makes a sculpted house (ChatGPT's .blend, one material, one color picture of 4 x 4 squares) ready for the game.
#   python3 -I tools/atelier/packs/house.py <in.blend or .glb> <name> <out folder> [door=Object:x:y ...] [split=Object:x:Left:Right ...] [move=Object:x:y ...]
#       [square=Objects:c,r:c,r ...]   faces of these objects (name or start of it) that lie in one square of the picture move to another (column, row from the top left): gives a thing a color of its own
#       [flat=c,r:c,r ...]             copies one square of the picture over another that nothing uses
# It also writes the color picture as <name>.png.
# Then: node tools/atelier/packs/pack.mjs style shrinking, see docs/PACKS.md "A sculpted house".
# What it does: soft shading along curves (no facets on a boat roof, hard corners stay hard), doors cut apart with their turning point on the hinge,
# everything under one parent called <name>. Shapes, sizes and the color picture stay as they came.
import bpy, math, sys, os
src, name, out, *rest = sys.argv[1:]
if src.endswith('.glb'): bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.abspath(src))
else: bpy.ops.wm.open_mainfile(filepath=os.path.abspath(src), use_scripts=False)
D = bpy.data.objects
def only(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def hinge(o, x, y):                                   # the turning point, on the ground line of the door
    z = min(v.co.z for v in o.data.vertices)
    from mathutils import Matrix, Vector
    p = Vector((x, y, z)); o.data.transform(Matrix.Translation(-p)); o.location = p
for a in rest:
    k, v = a.split('='); p = v.split(':')
    if k == 'split':                                  # two doors in one object: left and right of x
        o, at = D[p[0]], float(p[1]); only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
        for f in o.data.polygons: f.select = f.center.x > at
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT')
        other = [q for q in bpy.context.selected_objects if q != o][0]; o.name, other.name = p[2], p[3]
for a in rest:
    k, v = a.split('='); p = v.split(':')
    if k == 'move': D[p[0]].location.x += float(p[1]); D[p[0]].location.y += float(p[2])
    if k == 'door': hinge(D[p[0]], float(p[1]), float(p[2]))
pair = lambda t: tuple(int(q) for q in t.split(','))
import numpy as np
pic = max((i for i in bpy.data.images if i.size[0]), key=lambda i: i.size[0]); W = pic.size[0]; px = np.array(pic.pixels[:], np.float32).reshape(W, W, 4)[::-1].copy(); S = W // 4
for a in rest:
    k, v = a.split('='); p = v.split(':')
    if k == 'flat': (c, r), (x, y) = pair(p[0]), pair(p[1]); px[y * S:(y + 1) * S, x * S:(x + 1) * S] = px[r * S:(r + 1) * S, c * S:(c + 1) * S]
    if k == 'square':
        A, B = pair(p[1]), pair(p[2]); n = 0
        for o in [q for q in D if q.type == 'MESH' and q.name.startswith(p[0])]:
            uv = o.data.uv_layers.active.data
            for f in o.data.polygons:
                m = [sum(uv[l].uv[i] for l in f.loop_indices) / f.loop_total for i in (0, 1)]
                if (int(m[0] * 4), 3 - int(m[1] * 4)) == A:
                    n += 1
                    for l in f.loop_indices: uv[l].uv.x += (B[0] - A[0]) / 4; uv[l].uv.y -= (B[1] - A[1]) / 4
        print('moved', n, 'faces of', p[0], A, '->', B)
im = bpy.data.images.new('out', W, W); im.pixels = px[::-1].ravel(); im.filepath_raw = os.path.join(os.path.abspath(out), name + '.png'); im.file_format = 'PNG'; os.makedirs(out, exist_ok=True); im.save()
top = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(top); tris = 0
for o in list(D):
    if o.type != 'MESH': continue
    o.parent = top; only(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(32))  # curves up to 32 degrees per step get soft
    o.data.calc_loop_triangles(); n = len(o.data.loop_triangles); tris += n; print(o.name, n, [round(c, 2) for c in o.location])
print('triangles', tris)
bpy.ops.export_scene.gltf(filepath=os.path.join(out, name + '.glb'), export_format='GLB', export_materials='EXPORT', export_image_format='NONE', export_tangents=False, export_apply=True)
