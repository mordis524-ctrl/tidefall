# ChatGPT's fire island pieces (branch `originals`, fireisland/) into one light file for the game: joined, without their pictures (all share IslandPaint), the red crowns of the trees taken off (drawn as leaves in the game).
#   python3 pack.py <folder with the originals> <out folder>      then: node pack.mjs <out folder>
import bpy, sys, os, glob, json, mathutils, bmesh
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
WANT = ['GreatWave','Curl8','Curl14','Curl22','ArchA','ArchB','Crown2','Crown4','Crown6','Rock1','Rock3','Rock6','StepsA','StepsB','StepsC','Bridge','BrokenEnd','Plate3','Plate4','Tree5','Tree8','Tree13','ShipInGlass','Bathhouse','FurnaceHall','Gate','Stall','Bellows','FlameBud','Float','Handcart','PipeRack','QuenchPitcher','SandBarrel','StopperedUrn','BreakerLedge']
img = Image.open(SRC + '/Reference/IslandPaint.png').convert('RGB'); W, H = img.size
bpy.ops.wm.read_factory_settings(use_empty=True); mats = {}
def mat(n):
    if n not in mats: mats[n] = bpy.data.materials.new(n)
    return mats[n]
info = {}; keep = []
for n in WANT:
    f = [p for p in glob.glob(SRC + '/**/' + n + '.glb', recursive=True) if '/New/' not in p][0]; before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f); new = [o for o in bpy.data.objects if o not in before]; M = [o for o in new if o.type == 'MESH']
    for o in M:
        o.data = o.data.copy(); o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = mathutils.Matrix()
        for s in o.material_slots: s.material = mat('glow' if s.material and 'olten' in s.material.name else 'glass' if (o.name.startswith('Glass') or n in ('GreatWave','Curl8','Curl14','Curl22','ArchA','ArchB','Crown2','Crown4','Crown6','Gate')) else 'paint')
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in M]; bpy.context.view_layer.objects.active = M[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = n; o.data.name = n
    bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); uv = bm.loops.layers.uv.active
    if n.startswith('Tree'):
        red = set()
        for fc in bm.faces:
            u = sum((l[uv].uv for l in fc.loops), mathutils.Vector((0, 0))) / len(fc.loops); c = img.getpixel((min(W - 1, int(u.x % 1 * W)), min(H - 1, int((1 - u.y % 1) * H))))
            if c[0] > c[1] * 1.7: red.add(fc)
        # the crown as a cloud of spots, one in every small box: there the game hangs its leaves
        cell, box = {'Tree5': .42, 'Tree8': .52, 'Tree13': .78}[n], {}
        for a in red:
            c = a.calc_center_median(); box.setdefault(tuple(int(v // (cell if i < 2 else cell * .7)) for i, v in enumerate(c)), []).append(c)
        pads = [[round(v, 2) for v in (sum(c[0] for c in L) / len(L), sum(c[2] for c in L) / len(L), -sum(c[1] for c in L) / len(L))] for L in box.values()]
        info[n] = pads; bmesh.ops.delete(bm, geom=list(red), context='FACES')
    if n.startswith(('Curl', 'Arch', 'Crown', 'Gate', 'Rock')):          # their thin hot seams break when the piece gets lighter: gone
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if o.data.materials[f.material_index].name == 'glow'], context='FACES')
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0005); bm.to_mesh(o.data); bm.free(); keep.append(o)
    if o.data.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
    keepk = {'GreatWave': 1, 'ShipInGlass': .7, 'FlameBud': .5}.get(n, .55 if len(o.data.polygons) > 2400 else .8)
    if all(q.name != 'paint' for q in o.data.materials):
        while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = keepk; bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.shade_smooth() if o.data.materials[0].name == 'glass' and n != 'FurnaceHall' else bpy.ops.object.shade_smooth_by_angle(angle=.7)
    for x in new:
        try:
            if x != o: bpy.data.objects.remove(x)
        except ReferenceError: pass
for i, o in enumerate(keep): o.location = (0, 0, 0)
bpy.ops.export_scene.gltf(filepath=OUT + '/raw.glb', export_format='GLB', export_materials='EXPORT', export_image_format='NONE', export_yup=True, export_tangents=False)
json.dump(info, open(OUT + '/pads.json', 'w')); img.resize((1024, 1024)).save(OUT + '/paint.webp', quality=88)
for o in keep: print('##', o.name, len(o.data.polygons), [round(v, 1) for v in o.dimensions], [m.name for m in o.data.materials])
