"""Nolan's catch of day one: the owner's free Meshy fish ("Rainbow Trout", branch `originals`, startisland/fish/) into the game.
  python3 tools/atelier/northland/day_fish.py <trout.glb> <folder for the work>        needs bpy, pillow, scipy
Out: assets/models/blender/northland/dayfish.glb: Fish (raw, whole), HalfA (the front half, roasted, on a stick), HalfB (the tail half). Mouth along +z, 1 long, the middle at 0. Two small pictures in one: left raw, right roasted.
Our colors instead of the photo's: a blue back, a warm stripe, a cream belly, orange fins, a few big spots."""
import bpy, bmesh, sys, os, math
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
SRC, TMP = sys.argv[-2:]; REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); os.makedirs(TMP, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC)
o = max((x for x in bpy.data.objects if x.type == 'MESH' and len(x.data.vertices) > 1000), key=lambda x: len(x.data.vertices))
pic = next(n.image for n in o.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE' and any(l.to_socket.name == 'Base Color' for l in n.outputs[0].links))
w, h = pic.size; im = (np.array(pic.pixels[:]).reshape(h, w, 4)[::-1, :, :3] * 255).astype(np.uint8); im = Image.fromarray(im).resize((1024, 1024), Image.LANCZOS)
# ---- the picture, painted again
a = np.asarray(im).astype(float) / 255; big = np.stack([nd.median_filter(a[..., i], 17) for i in range(3)], -1); big = np.stack([nd.gaussian_filter(big[..., i], 2) for i in range(3)], -1)
lum = a @ [.3, .55, .15]; blum = big @ [.3, .55, .15]; r, g, b = big[..., 0], big[..., 1], big[..., 2]; mx, mn = big.max(-1), big.min(-1); sat = (mx - mn) / np.maximum(mx, .05)
hexs = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)]); step = lambda e0, e1, x: np.clip((x - e0) / (e1 - e0), 0, 1) ** 2 * (3 - 2 * np.clip((x - e0) / (e1 - e0), 0, 1))
pink = step(.06, .17, r - np.maximum(g, b * .96)) * step(.45, .6, r); light = step(.60, .80, blum) * (1 - pink); fin = step(.10, .22, r - b) * (1 - pink) * step(.28, .42, r) * (1 - light)
c = hexs('#2c6f9e') * (.72 + .85 * step(.12, .62, blum))[..., None]; c = c * (1 - light[..., None]) + hexs('#fdeecb') * light[..., None]; c = c * (1 - .85 * fin[..., None]) + .85 * fin[..., None] * hexs('#ef8a4c'); c = c * (1 - .9 * pink[..., None]) + .9 * pink[..., None] * hexs('#f4835f')
# the spots: only the big dark ones, and the dark lines (eye, mouth, gills)
d = np.clip(blum - lum, 0, 1); m = nd.binary_opening(d > .16, iterations=2); lab, n = nd.label(m); size = nd.sum(m, lab, range(1, n + 1)) if n else []; keep = np.isin(lab, 1 + np.flatnonzero(np.array(size) > 45)); s = np.clip(nd.gaussian_filter(keep.astype(float), 1.2) * 1.3, 0, 1)[..., None]; c = c * (1 - .78 * s) + .78 * s * hexs('#1c3f63')
c = np.clip(c * (1 + .22 * (nd.gaussian_filter(lum, 3) - nd.gaussian_filter(lum, 30)))[..., None], 0, 1)
# roasted: golden brown, darker on the back, with the marks of the fire
L = (c @ [.3, .55, .15]); q = step(.18, .85, L)[..., None]; k = hexs('#6a4630') * (1 - q) + hexs('#b08a62') * q; rs = np.random.RandomState(4); spot = nd.gaussian_filter(rs.rand(1024, 1024), 9); spot = (spot - spot.min()) / np.ptp(spot); k = k * (1 - .26 * step(.55, .85, spot))[..., None]; k = k * (1 - .35 * s)
both = np.concatenate([c, k], 1); Image.fromarray((np.clip(both, 0, 1) * 255).astype(np.uint8)).resize((1024, 512), Image.LANCZOS).save(f'{TMP}/fish.png')
# ---- the shape
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
for q in list(o.modifiers): o.modifiers.remove(q)
mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.vertex_groups.clear()
for x in list(bpy.data.objects):
    if x != o: bpy.data.objects.remove(x)
v = np.array([p.co[:] for p in o.data.vertices]); lo, hi = v.min(0), v.max(0); size = (hi - lo)[1]; mid = (lo + hi) / 2; hz = np.median(v[:, 2])
for p in o.data.vertices: p.co = [(p.co[0] - mid[0]) / size, (p.co[1] - mid[1]) / size, (p.co[2] - hz) / size]
M = o.modifiers.new('d', 'DECIMATE'); M.ratio = 5200 / max(1, len(o.data.polygons)); bpy.ops.object.modifier_apply(modifier='d'); o.data.materials.clear()
mat = bpy.data.materials.new('fish'); mat.use_nodes = True; t = mat.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{TMP}/fish.png'); mat.node_tree.links.new(t.outputs[0], mat.node_tree.nodes['Principled BSDF'].inputs['Base Color']); o.data.materials.append(mat); o.name = o.data.name = 'Fish'
def half(name, front):
    n = o.copy(); n.data = o.data.copy(); n.name = n.data.name = name; bpy.context.scene.collection.objects.link(n); B = bmesh.new(); B.from_mesh(n.data); uv = B.loops.layers.uv.active
    for f in B.faces:
        for l in f.loops: l[uv].uv.x = .5 + l[uv].uv.x * .5
    r = bmesh.ops.bisect_plane(B, geom=B.verts[:] + B.edges[:] + B.faces[:], plane_co=(0, .08, 0), plane_no=(0, 1, 0), clear_outer=front, clear_inner=not front); B.verts.ensure_lookup_table(); cap = []
    # the cut is closed with a fan around its middle; what hangs on nothing goes
    E = [e for e in B.edges if e.is_boundary and all(abs(q.co.y - .08) < 1e-4 for q in e.verts)]; near = [e for e in E if all(abs(q.co.z) < .16 for q in e.verts)]; m0 = sum((q.co for e in near for q in e.verts), B.verts[0].co * 0) / (2 * len(near)); c0 = B.verts.new(m0); flip = -1 if front else 1
    for e in near:
        p0, p1 = e.verts; n0 = (p0.co - m0).cross(p1.co - m0); cap.append(B.faces.new((p0, p1, c0) if (n0.y > 0) == front else (p1, p0, c0)))
    seen, parts = set(), []
    for v0 in B.verts:
        if v0 in seen: continue
        todo, g0 = [v0], []
        while todo:
            x = todo.pop()
            if x in seen: continue
            seen.add(x); g0.append(x); todo += [e.other_vert(x) for e in x.link_edges]
        parts.append(g0)
    drop = [x for g0 in parts if len(g0) < 40 for x in g0]; cap = [f for f in cap if f.is_valid]; bmesh.ops.delete(B, geom=drop, context='VERTS'); cap = [f for f in cap if f.is_valid]
    # where it was cut one sees the cooked meat: the lightest spot of the picture
    br = np.asarray(Image.open(f'{TMP}/fish.png').convert('L')).astype(float)[:, 512:]; br = nd.uniform_filter(br, 21); y, x = np.unravel_index(br.argmax(), br.shape)
    for f in cap:
        for l in f.loops: l[uv].uv = ((512 + x + .5) / 1024, 1 - (y + .5) / 512)
        f.smooth = False
    B.to_mesh(n.data); B.free(); return n
A, Z = half('HalfA', True), half('HalfB', False); uvl = o.data.uv_layers.active.data
for l in uvl: l.uv.x *= .5
for x in (o, A, Z): print(x.name, len(x.data.polygons), [round(q, 3) for q in x.dimensions])
yy = np.array([p.co[:] for p in o.data.vertices])
for a0 in np.arange(-.5, .5, .05): q = yy[(yy[:, 1] >= a0) & (yy[:, 1] < a0 + .05)]; print('z', round(-a0 - .025, 3), 'wide', round(np.ptp(q[:, 0]), 3), 'x', round(q[:, 0].mean(), 3), 'y', round(q[:, 2].min(), 3), round(q[:, 2].max(), 3)) if len(q) else None
bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=f'{REPO}/assets/models/blender/northland/dayfish.glb', export_image_format='WEBP', export_image_quality=88, export_yup=True)
bpy.ops.wm.save_as_mainfile(filepath=f'{TMP}/fish.blend')
