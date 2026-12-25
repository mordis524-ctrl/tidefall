# Paint for the windmill: python3 bake.py [size]. Reads mill_raw.blend, gives every part room on one of two pictures, bakes color x brush x shade
# (shade is plum, never gray) and writes mill_full.glb. The sun is NOT baked in: the game's own sun and shadow do that.
import bpy, sys, os, math, time
OUT = os.environ.get('MILL_OUT', '/home/claude/work/mill'); SIZE = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
bpy.ops.wm.open_mainfile(filepath=OUT+'/mill_raw.blend'); D = bpy.data.objects; sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 20; sc.render.bake.margin = 2; sc.cycles.use_denoising = False
def mat(name, img):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N = t.nodes.new; L = t.links.new
    col = N('ShaderNodeVertexColor'); col.layer_name = 'Col'; geo = N('ShaderNodeNewGeometry')
    def noise(scale, stretch, detail=2):
        mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; L(geo.outputs['Position'], mp.inputs['Vector']); n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; L(mp.outputs[0], n.inputs['Vector']); return n.outputs[0]
    def rng(x, a, b, c, d): r = N('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = a, b, c, d; L(x, r.inputs[0]); return r.outputs[0]
    def mul(a, b): m_ = N('ShaderNodeMath'); m_.operation = 'MULTIPLY'; L(a, m_.inputs[0]); L(b, m_.inputs[1]); return m_.outputs[0]
    vo = N('ShaderNodeTexVoronoi'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.6, 2.6, 5.5); L(geo.outputs['Position'], mp.inputs['Vector']); vo.inputs['Scale'].default_value = 1.4; L(mp.outputs[0], vo.inputs['Vector'])      # dabs of a broad brush
    dab = N('ShaderNodeSeparateColor'); L(vo.outputs['Color'], dab.inputs[0]); brush = mul(mul(rng(noise(1.3, (1, 1, .55)), .3, .7, .84, 1.16), rng(noise(7, (1, 1, 3.2), 3), .3, .7, .88, 1.11)), rng(dab.outputs[0], 0, 1, .93, 1.08))
    ao = N('ShaderNodeAmbientOcclusion'); ao.samples = 1; ao.inputs['Distance'].default_value = 1.6; pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 1.1; L(ao.outputs['AO'], pw.inputs[0])
    sh = N('ShaderNodeMix'); sh.data_type = 'RGBA'; sh.inputs[6].default_value = (.42, .17, .33, 1); sh.inputs[7].default_value = (1.10, 1.08, 1.04, 1); L(pw.outputs[0], sh.inputs[0])
    v1 = N('ShaderNodeVectorMath'); v1.operation = 'MULTIPLY'; L(col.outputs[0], v1.inputs[0]); L(sh.outputs[2], v1.inputs[1]); v2 = N('ShaderNodeVectorMath'); v2.operation = 'SCALE'; L(v1.outputs[0], v2.inputs[0]); L(brush, v2.inputs['Scale'])
    e = N('ShaderNodeEmission'); L(v2.outputs[0], e.inputs[0]); o = N('ShaderNodeOutputMaterial'); L(e.outputs[0], o.inputs[0]); ti = N('ShaderNodeTexImage'); ti.image = img; t.nodes.active = ti; return m
def pick(names):
    bpy.ops.object.select_all(action='DESELECT')
    for n in names: D[n].select_set(True)
    bpy.context.view_layer.objects.active = D[names[0]]
GREEN = ('Vines', 'VinesStem', 'Coils', 'CoilsStem', 'Panes')
SETS = {'millA': ['Base', 'Props', 'Lever'], 'millC': ['Floor', 'Goods', 'Spur', 'Runner'], 'millB': ['Tower', 'Hub', 'Frame', 'Sail', 'LidL', 'LidR', 'Vane']}
for n in ('Hub', 'Frame', 'Sail', 'LidL', 'LidR', 'Vane', 'Lever', 'Floor', 'Goods', 'Spur', 'Runner'): D[n].location = {'Hub': (60, 0, 5), 'Frame': (90, 0, 5), 'Sail': (120, 0, 5), 'LidL': (150, 0, 5), 'LidR': (160, 0, 5), 'Vane': (170, 0, 5), 'Lever': (180, 0, 5), 'Floor': (200, 0, 5), 'Goods': (200, 0, 5), 'Spur': (220, 0, 5), 'Runner': (230, 0, 5)}[n]
for n in GREEN: D[n].hide_render = True
for name, parts in SETS.items():
    t = time.time(); full = SIZE; size = full*2//3 if name == 'millC' else full; img = bpy.data.images.new(name, size, size); m = mat(name, img)
    for n in parts: o = D[n]; o.data.uv_layers.new(name='UVMap'); o.data.materials.clear(); o.data.materials.append(m)
    pick(parts); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(58), island_margin=0, area_weight=.4, scale_to_bounds=False)
    # the ground floor stands next to the hero, the wheel and the tower are seen from further away
    bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=5/size, rotate=True, margin_method='FRACTION'); bpy.ops.object.mode_set(mode='OBJECT'); print(name, 'uv', time.time()-t, flush=True)
    for n in parts:
        pick([n]); sc.render.bake.use_clear = n == parts[0]; bpy.ops.object.bake(type='EMIT', use_clear=n == parts[0], margin=2)
    img.filepath_raw = f'{OUT}/{name}.png'; img.file_format = 'PNG'; img.save(); print(name, 'baked', time.time()-t, flush=True)
    f = bpy.data.materials.new(name+'_'); f.use_nodes = True; nt = f.node_tree; ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = img; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1; nt.links.new(ti.outputs[0], b.inputs['Base Color'])
    for n in parts: D[n].data.materials.clear(); D[n].data.materials.append(f)
    for n in parts: c = D[n].data.color_attributes; c.remove(c['Col'])
for n in ('Hub', 'Frame', 'Sail', 'LidL', 'LidR', 'Vane', 'Lever', 'Floor', 'Goods', 'Spur', 'Runner'): D[n].location = (0, 0, 0)
for n in GREEN:
    m = bpy.data.materials.new(n); m.use_nodes = True; D[n].data.materials.clear(); D[n].data.materials.append(m); D[n].hide_render = False
    if n != 'Panes': a = m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; m.node_tree.links.new(a.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
bpy.ops.wm.save_as_mainfile(filepath=OUT+'/mill_baked.blend')
bpy.ops.export_scene.gltf(filepath=OUT+'/mill_full.glb', export_format='GLB', export_attributes=True, export_yup=True, export_image_format='WEBP', export_image_quality=88, export_animations=False, export_vertex_color='MATERIAL')
print('glb', os.path.getsize(OUT+'/mill_full.glb')//1024, 'KB')
