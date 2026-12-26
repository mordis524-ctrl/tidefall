# Makes a sculpted house (ChatGPT's .blend, one material, one color picture of 4 x 4 squares) ready for the game.
#   python3 -I tools/atelier/packs/house.py <in.blend> <name> <out folder> [door=Object:x:y ...] [split=Object:x:Left:Right ...] [move=Object:x:y ...]
# Then: node tools/atelier/packs/pack.mjs style shrinking, see docs/PACKS.md "A sculpted house".
# What it does: soft shading along curves (no facets on a boat roof, hard corners stay hard), doors cut apart with their turning point on the hinge,
# everything under one parent called <name>. Shapes, sizes and the color picture stay as they came.
import bpy, math, sys, os
src, name, out, *rest = sys.argv[1:]
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(src), use_scripts=False)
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
top = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(top); tris = 0
for o in list(D):
    if o.type != 'MESH': continue
    o.parent = top; only(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(32))  # curves up to 32 degrees per step get soft
    o.data.calc_loop_triangles(); n = len(o.data.loop_triangles); tris += n; print(o.name, n, [round(c, 2) for c in o.location])
print('triangles', tris)
bpy.ops.export_scene.gltf(filepath=os.path.join(out, name + '.glb'), export_format='GLB', export_materials='EXPORT', export_image_format='NONE', export_tangents=False, export_apply=True)
