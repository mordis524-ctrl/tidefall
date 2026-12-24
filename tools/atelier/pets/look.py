"""python3 look.py x.glb out.png: a quick look from three sides (Cycles, small), to judge a sculpture without the game."""
import bpy, sys, math
from mathutils import Vector
src, out = sys.argv[1:3]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=src); obs = [o for o in sc.objects if o.type == 'MESH']
for m in bpy.data.materials:
    m.use_nodes = True; t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); a = t.nodes.new('ShaderNodeVertexColor'); a.layer_name = obs[0].data.color_attributes[0].name; t.links.new(a.outputs[0], b.inputs['Base Color']); t.links.new(a.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .35; b.inputs['Roughness'].default_value = .7
    if m.name.startswith('wing'): b.inputs['Alpha'].default_value = .6
for name in {o.data.materials[0].name for o in obs}: pass
L = float(sys.argv[3]) if len(sys.argv) > 3 else 0
for o in obs:
    if o.name.startswith('lid'): o.rotation_mode = 'XYZ'; o.rotation_euler.x += L
roots = [o for o in sc.objects if not o.parent]; piv = bpy.data.objects.new('p', None); sc.collection.objects.link(piv)
for o in roots: o.parent = piv
sc.render.engine = 'CYCLES'; sc.cycles.samples = 10; sc.cycles.use_denoising = True; sc.render.resolution_x = sc.render.resolution_y = 480; sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .3, .5, 1)
l = bpy.data.lights.new('s', 'SUN'); l.energy = 2.2; lo = bpy.data.objects.new('s', l); lo.rotation_euler = (.8, .3, .4); sc.collection.objects.link(lo)
c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); sc.camera = co; c.lens = 60; import os
P = []
for i, (yaw, pit) in enumerate([(28, 8), (90, 6), (155, 22)]):
    a, e, d = math.radians(yaw), math.radians(pit), 3.1; co.location = (math.sin(a) * math.cos(e) * d, -math.cos(a) * math.cos(e) * d, .55 + math.sin(e) * d); co.rotation_euler = (Vector((0, 0, .5)) - co.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = f'/tmp/look{i}.png'; bpy.ops.render.render(write_still=True); P.append(sc.render.filepath)
from PIL import Image
s = Image.new('RGB', (1440, 480)); [s.paste(Image.open(p).convert('RGB'), (i * 480, 0)) for i, p in enumerate(P)]; s.save(out)
