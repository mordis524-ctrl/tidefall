# The Drowned Captain's crew: mends, repaints and re-poses ChatGPT's four sculpts (branch `originals`, folder raiders).
#   python3 tools/atelier/raiders/raiders.py <folder with the four .glb> <out folder> [Cook,Hauler,...]      needs: pip install bpy
# Then shrink them: KIT=<folder with @gltf-transform> node tools/land/foePack.mjs <out>/hauler.glb assets/models/blender/crew/hauler.glb
# What it does: look.py = the new paint, worked out once (shade in the folds, light on the edges, wet hems) · head.py = the Harpooner's new face and hair · moves.py = new and mended clips
import bpy, sys, os, math, numpy as np
from collections import defaultdict, Counter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import look, head, moves

def cell(me, poly):
    uv = me.uv_layers[0].data; c = np.mean([uv[l].uv for l in poly.loop_indices], axis=0); return int((1 - c[1]) * 4) * 8 + int(c[0] * 8)
class Piece:
    """one loose part of the sculpt: its faces, its colors on the old color sheet, the bone that holds most of it, its box"""
    def __init__(s, o, faces):
        me = o.data; s.faces = faces; s.verts = sorted({v for i in faces for v in me.polygons[i].vertices}); s.co = np.array([me.vertices[v].co for v in s.verts]); s.lo, s.hi = s.co.min(0), s.co.max(0); s.mid = (s.lo + s.hi) / 2
        s.cells = Counter(cell(me, me.polygons[i]) for i in faces); s.main = s.cells.most_common(1)[0][0]
        g = o.vertex_groups; b = Counter(g[max(me.vertices[v].groups, key=lambda q: q.weight).group].name for v in s.verts if me.vertices[v].groups) if len(g) else Counter(); s.bone = b.most_common(1)[0][0] if b else None
def pieces(o):
    me = o.data; par = list(range(len(me.vertices))); seen = {}
    for v in me.vertices: k = tuple(round(x, 5) for x in v.co); par[v.index] = seen.setdefault(k, v.index)
    def f(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for e in me.edges:
        a, b = f(e.vertices[0]), f(e.vertices[1])
        if a != b: par[a] = b
    out = defaultdict(list)
    for p in me.polygons: out[f(p.vertices[0])].append(p.index)
    return [Piece(o, fs) for fs in out.values()]
def bind(o, verts, **share):          # these points hang on these bones alone
    for g in o.vertex_groups: g.remove(verts)
    for n, w in share.items(): o.vertex_groups[n.replace('_', '-')].add(verts, w, 'REPLACE')
def drop(o, gone):
    import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for p in gone for i in p.faces], context='FACES'); bm.to_mesh(o.data); bm.free()

# ---------- the mistakes ----------
def lathe(o, at, profile, c, bone, n=16):          # a round part turned around an upright axis: profile = (radius, height) from below
    v = [(at[0] + r * math.sin(math.tau * i / n), at[1] - r * math.cos(math.tau * i / n), z) for r, z in profile for i in range(n)]; f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(profile) - 1) for i in range(n)]
    m = bpy.data.meshes.new('Lathe'); m.from_pydata(v, [], f); m.update(); b = bpy.data.objects.new('Lathe', m); bpy.context.scene.collection.objects.link(b); look.oneCell(b, c); m.materials.append(o.data.materials[0]); b.vertex_groups.new(name=bone).add(range(len(v)), 1, 'REPLACE'); return b
def mendCook(o):          # his elbows: the rolled cuffs and the ends of both sleeves were pressed flat, that made the spikes. New cuffs, new sleeve ends, and a round elbow in the bent arm
    ps = pieces(o); drop(o, [p for p in ps if abs(p.mid[0]) > .2 and p.main == 13 and p.bone in ('Arm1', 'Arm-1')]); new = []
    for p in pieces(o):
        if p.main == 4 and p.bone == 'Fore1': bind(o, p.verts, Fore1=1)
        if p.main == 0 and p.bone in ('Arm1', 'Arm-1'):
            for v in p.verts: c = o.data.vertices[v].co; c.z = max(c.z, 1.05)
    for s in (1, -1):
        bone = 'Arm1' if s > 0 else 'Arm-1'; up = .012 if s > 0 else 0; at = (s * .425, .002); new.append(lathe(o, at, [(.100, .985 + up), (.124, .972 + up), (.139, .988 + up), (.142, 1.018 + up), (.137, 1.050 + up), (.122, 1.066 + up), (.100, 1.060 + up)], 13, bone)); new.append(lathe(o, (s * .412, 0), [(.100, 1.03), (.120, 1.07), (.132, 1.11), (.134, 1.15), (.118, 1.19), (.06, 1.21)], 0, bone))
    at = o.parent.data.bones['Fore1'].head_local; bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=9, radius=.094, location=(at.x, at.y, at.z + .01)); b = bpy.context.object; b.name = 'Elbow'; bpy.ops.object.transform_apply(location=True, scale=True)
    look.oneCell(b, 4); b.data.materials.clear(); b.data.materials.append(o.data.materials[0]); b.vertex_groups.new(name='Fore1').add(range(len(b.data.vertices)), 1, 'REPLACE'); look.join(o, new + [b])
def mendHarpooner(o):
    me = o.data; arms = ('Arm', 'Fore', 'Hand', 'Fing', 'Head', 'Hair', 'Lock'); g = lambda x, s: math.exp(-(x / s) ** 2)
    for p in pieces(o):          # a waist, a chest and hips under the same coat
        if p.bone and p.bone.startswith(arms): continue
        for v in p.verts:
            c = me.vertices[v].co; w = 1 - .24 * g(c.z - 1.16, .13) + .07 * g(c.z - .92, .10); c.x *= w; c.y *= 1 - .14 * g(c.z - 1.16, .13)
            if c.y < -.05: c.y -= .034 * (g(c.x - .085, .062) + g(c.x + .085, .062)) * g(c.z - 1.40, .085)
    ps = pieces(o); drop(o, [p for p in ps if p.bone in ('Head',) or p.bone == 'Hair' and p.lo[2] > 1.80]); head.build(o)

# ---------- all four ----------
WHO = { 'Hauler': None, 'Cook': mendCook, 'Harpooner': mendHarpooner, 'TableBoy': None }
def run(name, src, out):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.context.scene.render.fps = 24; bpy.ops.import_scene.gltf(filepath=os.path.join(src, name + '.glb'))
    for o in [o for o in bpy.data.objects if o.name.startswith('Icosphere')]: bpy.data.objects.remove(o)
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); body = bpy.data.objects['Body']; arm.data.pose_position = 'REST'; bpy.context.view_layer.update()
    if WHO[name]: WHO[name](body)
    look.paint(name, [o for o in bpy.data.objects if o.type == 'MESH'], pieces, os.path.join(out, name.lower() + '.png'))
    arm.data.pose_position = 'POSE'; moves.make(name, arm)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out, name.lower() + '.glb'), export_format='GLB', export_animation_mode='ACTIONS', export_animations=True, export_yup=True, export_skins=True, export_def_bones=False, export_optimize_animation_size=True, export_frame_step=2, export_image_format='AUTO')
if __name__ == '__main__':
    src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
    for n in (sys.argv[3].split(',') if len(sys.argv) > 3 else WHO): run(n, src, out); print('DONE', n)
