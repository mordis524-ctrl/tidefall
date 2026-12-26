# The finer Drowned Captain (ChatGPT's sculpt, Dec 26, 2026): two repairs and the export for the game.
# The lamp at the front of his ship hung in the air: it gets a copy of the post that holds the lamp at the back.
# The new parts (hair, hands, railings, rope) take their color from 16 stripes across the whole picture, 32 pixels thin. Drawn smaller, the
# stripes ran into each other and all of it came out gray in the game. `blocks` cuts them into 16 thick fields with a margin: same colors.
#   python3 drowned_captain_near.py <ChatGPT's Captain.blend> <out.blend> <out.glb>
import bpy, bmesh, sys, os
import numpy as np
from mathutils import Vector
src, out_blend, out_glb = sys.argv[-3:]
bpy.ops.wm.open_mainfile(filepath=src, use_scripts=False)
DEEP = {11: 1.3, 12: 1.7, 14: 1.7, 15: 1.75}      # his hair, beard and hands: the game's light is brighter than Blender's and washed the teal out. 13 = the white tips, as they are
def blocks(name):
    me = bpy.data.objects[name].data; im = bpy.data.images[name + '_atlas']; W, H = im.size; B = 32; assert (W, H) == (2048, 2048)
    px = np.empty(W * H * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(H, W, 4); old = px[:16 * B].copy()
    layer = me.uv_layers[0].data; uv = np.empty(len(layer) * 2, np.float32); layer.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    fw, fh, mx, my, a, b = W // 4, 4 * B, 32, 32, 1.5, B - 1.5      # a field, its margins, the part of a stripe that is used
    cols = np.interp(np.arange(fw), [mx, fw - mx], [0, W - 1]); rows = np.interp(np.arange(fh), [my, fh - my], [a, b])
    for k in range(16):
        s = old[k * B:(k + 1) * B][:, np.round(cols).astype(int)]; r = np.clip(rows - .5, 0, B - 1); lo = np.floor(r).astype(int); hi = np.minimum(lo + 1, B - 1); t = (r - lo)[:, None, None]
        y, x = (k % 4) * fh, (k // 4) * fw; f = s[lo] * (1 - t) + s[hi] * t; f[..., :3] **= DEEP.get(k, 1); px[y:y + fh, x:x + fw] = f
    n = 0
    for p in me.polygons:
        L = list(p.loop_indices)
        if p.material_index or uv[L, 1].max() * H > 16 * B: continue
        k = int(uv[L, 1].mean() * H // B); n += 1
        uv[L, 1] = ((k % 4) * fh + np.interp(uv[L, 1] * H - k * B, [a, b], [my, fh - my])) / H
        uv[L, 0] = ((k // 4) * fw + mx + np.clip(uv[L, 0], 0, 1) * (fw - 2 * mx)) / W
    layer.foreach_set('uv', uv.ravel()); im.pixels.foreach_set(px.ravel()); im.update(); im.pack(); print('BLOCKS', name, n)
for n in ('drowned_captain', 'drowned_captain_anchor', 'drowned_captain_lantern'): blocks(n)
o = bpy.data.objects['drowned_captain']; me = o.data
nrm = [c.vector.copy() for c in me.corner_normals]
loops = [(p.loop_start, p.loop_total) for p in me.polygons]
bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
n0 = len(bm.faces)
inside = lambda v: abs(v.co.x) < .03 and 1.2 < v.co.y < 1.3 and 4.12 < v.co.z < 4.44
post = [f for f in bm.faces if f.material_index == 0 and all(inside(v) for v in f.verts)]
assert 10 < len(post) < 40, len(post)
new = bmesh.ops.duplicate(bm, geom=list({v for f in post for v in f.verts}) + list({e for f in post for e in f.edges}) + post)
for v in [g for g in new['geom'] if isinstance(g, bmesh.types.BMVert)]:
    v.co += Vector((0, -1.975, .20 if v.co.z > 4.3 else .12))     # the foot goes a little deeper, into the bow
bm.to_mesh(me); bm.free()
# to_mesh keeps the old faces first: they keep their own normals, the new ones get the normal of the face
flat = []
for i, p in enumerate(me.polygons):
    if i < n0: s, t = loops[i]; flat += nrm[s:s + t]
    else: flat += [p.normal.copy()] * p.loop_total
me.normals_split_custom_set(flat)
print('POST', len(post), 'faces', len(me.polygons))
bpy.ops.wm.save_as_mainfile(filepath=out_blend, compress=True, copy=True)
bpy.ops.object.select_all(action='DESELECT')
for n in ('Rig', 'drowned_captain'): bpy.data.objects[n].select_set(True)
bpy.context.view_layer.objects.active = bpy.data.objects['Rig']
bpy.ops.export_scene.gltf(filepath=out_glb, use_selection=True, export_animation_mode='ACTIONS', export_image_format='WEBP', export_image_quality=80, export_force_sampling=True, export_optimize_animation_size=True, export_optimize_animation_keep_anim_armature=False, export_yup=True)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scene import squeeze     # small numbers and only the keys that are needed, like every boss here
squeeze(out_glb, None)
# his anchor and lantern as they came; the lantern's picture at 1024, it is only 1 m tall
for n, px in (('anchor', 2048), ('lantern', 1024)):
    ob = bpy.data.objects['drowned_captain_' + n]; ob.location = (0, 0, 0)
    im = bpy.data.images['drowned_captain_' + n + '_atlas']
    if im.size[0] != px: im.scale(px, px)
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    f = out_glb.replace('_near', '_' + n + '_near'); bpy.ops.export_scene.gltf(filepath=f, use_selection=True, export_animations=False, export_image_format='WEBP', export_image_quality=80, export_yup=True); squeeze(f, None)
