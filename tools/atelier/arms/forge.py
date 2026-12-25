"""The owner's own Meshy weapons, made ready for the game: python3 tools/atelier/arms/forge.py <folder with the raw files> [id ...]

Raw files (kept on branch `originals`, assets/models/originals/arms): riftbound.glb, amethyst_reavers.glb, voidreaper.glb.
For each one: a light copy with a clean picture layout, every detail of the heavy one baked onto it (color, metal, roughness, bumps, shade),
then `grade` turns the paint into real metal: steel reflects, leather doesn't, and only runes, eye and crystals glow.
Writes assets/models/arms/<id>.glb: 1 unit tall, standing along Y, tip up, handle in the middle, cutting edge toward +X.
The handle keeps its own thickness here. In a hero's hand js/weapons.js makes it slimmer (`thin`); the Bag shows it as it is."""
import bpy, io, json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = Path(__file__).resolve().parents[3]; OUT = ROOT / 'assets/models/arms'; S = 1024
# turn = degrees around the line toward you (counterclockwise), back = also turned around so the blade points to +X,
# axis = [x, y] a point of the handle's middle line in the raw file, half = keep only this side of the file
ARMS = {
    'riftbound': dict(raw='riftbound.glb', turn=180, axis=(0, 0), tris=12000),
    'amethystReaver': dict(raw='amethyst_reavers.glb', half=-1, turn=31, axis=(-.7379, -.5326), tris=8500),
    'voidreaper': dict(raw='voidreaper.glb', turn=0, back=True, axis=(.1745, 0), tris=12500)}
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)


def place(co, A):
    """Blender's axes (x, -z, y) -> the finished pose, still in Blender's axes"""
    x, y, z = co[:, 0] - A['axis'][0], co[:, 2] - A['axis'][1], -co[:, 1]
    a = np.radians(A['turn']); x, y = x * np.cos(a) - y * np.sin(a), x * np.sin(a) + y * np.cos(a)
    if A.get('back'): x, z = -x, -z
    k = 1 / np.ptp(y); y = y * k; y -= y.min() + .5
    return np.stack([x * k, -z * k, y], 1)


def bake(folder, name):
    A = ARMS[name]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=str(Path(folder) / A['raw']))
    hi = next(o for o in bpy.data.objects if o.type == 'MESH'); bpy.context.view_layer.objects.active = hi; hi.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    me = hi.data
    if A.get('half'):
        import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.x * A['half'] < 0], context='VERTS'); b.to_mesh(me); b.free()
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); me.vertices.foreach_set('co', place(co.reshape(-1, 3), A).astype(np.float32).ravel()); me.update()
    if me.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
    import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=2e-5); b.to_mesh(me); b.free(); me.shade_smooth()
    lo = hi.copy(); lo.data = me.copy(); bpy.context.collection.objects.link(lo); lo.data.materials.clear()
    m = lo.modifiers.new('d', 'DECIMATE'); m.ratio = A['tris'] / len(lo.data.loop_triangles or lo.data.polygons); hi.select_set(False); lo.select_set(True); bpy.context.view_layer.objects.active = lo; bpy.ops.object.modifier_apply(modifier='d')
    while lo.data.uv_layers: lo.data.uv_layers.remove(lo.data.uv_layers[0])
    lo.data.uv_layers.new(name='UV'); lo.data.set_sharp_from_angle(angle=np.radians(62))
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=np.radians(70), island_margin=.003, area_weight=.4); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
    print(name, 'triangles', len(lo.data.polygons), 'size', np.round(np.array(lo.dimensions), 3))
    # ---- baking: every channel goes through the heavy model's own material as plain light
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.render.bake.use_selected_to_active = True; sc.render.bake.cage_extrusion = .012; sc.render.bake.max_ray_distance = .03; sc.render.bake.margin = 6
    im = bpy.data.images.new('b', S, S, float_buffer=True, is_data=True); mt = bpy.data.materials.new('lo'); mt.use_nodes = True; tn = mt.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = im; mt.node_tree.nodes.active = tn; lo.data.materials.append(mt)
    N = hi.data.materials[0].node_tree; bs = next(n for n in N.nodes if n.type == 'BSDF_PRINCIPLED'); out = next(n for n in N.nodes if n.type == 'OUTPUT_MATERIAL'); em = N.nodes.new('ShaderNodeEmission'); src = {k: bs.inputs[k].links[0].from_socket for k in ('Base Color', 'Metallic', 'Roughness')}
    hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active = lo; got = {}

    def run(kind, samples): sc.cycles.samples = samples; bpy.ops.object.bake(type=kind); return np.array(im.pixels[:], np.float32).reshape(S, S, 4)[::-1, :, :3].copy()
    got['normal'] = run('NORMAL', 6); got['ao'] = None
    N.links.new(em.outputs[0], out.inputs[0])
    for k, s in src.items(): N.links.new(s, em.inputs[0]); got[k] = run('EMIT', 6)
    N.links.new(bs.outputs[0], out.inputs[0]); w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = .12; got['ao'] = run('AO', 48)[..., 0]
    # ---- the light mesh, corners welded where position, normal and picture place agree
    d = lo.data; n = len(d.loops); f = lambda src, key, k: (lambda a: (src.foreach_get(key, a), a.reshape(-1, k))[1])(np.empty(n * k, np.float32)); vi = np.empty(n, np.int32); d.loops.foreach_get('vertex_index', vi)
    v = np.empty(len(d.vertices) * 3, np.float32); d.vertices.foreach_get('co', v); v = v.reshape(-1, 3)[vi]; nr = f(d.corner_normals, 'vector', 3); uv = f(d.uv_layers[0].data, 'uv', 2)
    row = np.c_[v[:, 0], v[:, 2], -v[:, 1], nr[:, 0], nr[:, 2], -nr[:, 1], uv[:, 0], 1 - uv[:, 1]].astype(np.float32); _, first, inv = np.unique(np.round(row, 5), axis=0, return_index=True, return_inverse=True)
    np.savez_compressed(f'/tmp/w/{name}_bake.npz', row=row[first], tri=inv.ravel().reshape(-1, 3), **got)


def where(z, test):
    """the part of the picture that belongs to a part of the weapon"""
    from PIL import ImageDraw
    v, t = z['row'], z['tri']; im = Image.new('L', (S, S)); d = ImageDraw.Draw(im)
    for q in v[t[test(v[:, :3])[t].all(1)]][:, :, 6:] * S: d.polygon([tuple(p) for p in q], fill=255, outline=255)
    return ndimage.gaussian_filter(np.asarray(im) / 255., .8)


def grade(name):
    """raw paint -> color, [shade, roughness, metal], glow"""
    z = np.load(f'/tmp/w/{name}_bake.npz'); c = srgb(np.clip(z['Base Color'], 0, 1)); hi, lo = c.max(-1), c.min(-1); sat = (hi - lo) / np.maximum(hi, .04); lum = c @ [.3, .59, .11]; r, g, b = np.moveaxis(c, -1, 0)
    metal0, rough0, ao = z['Metallic'][..., 0], z['Roughness'][..., 0], z['ao']; grain = np.clip((rough0 - ndimage.gaussian_filter(rough0, 12)) * 1.2, -.12, .12)
    if name == 'riftbound':
        ember = smooth(.42, .74, sat) * smooth(.24, .60, hi); leather = (smooth(.30, .12, metal0) * smooth(.30, .20, sat * hi)) * (1 - ember)
        steel = 1 - np.maximum(ember, leather); k = np.clip(lum * 1.75 + .085, .085, .74)[..., None]
        col = steel[..., None] * k * [.94, .95, 1.05] + leather[..., None] * np.clip(c * [2.3, 1.75, 1.35] + [.03, .01, 0], 0, 1) + ember[..., None] * np.clip(c * [.9, .55, .7], 0, 1)
        glow = (ember * smooth(.30, .85, hi))[..., None] * np.clip(c, 0, 1) ** [1.1, 2.6, 1.9]; metal = steel; rough = steel * (.27 + grain + .16 * smooth(.35, .05, lum)) + leather * .92 + ember * .32
    elif name == 'amethystReaver':
        gem = smooth(.30, .55, sat) * smooth(.16, .32, hi); grip = smooth(.30, .18, lum) * (1 - gem) * where(z, lambda p: (p[:, 1] > -.285) & (p[:, 1] < -.10) & (np.abs(p[:, 0]) < .045)); black = smooth(.34, .20, lum) * (1 - gem) * (1 - grip)
        silver = np.clip(1 - gem - grip - black, 0, 1); k = np.clip(lum * .98 + .06, 0, .93)[..., None]
        col = silver[..., None] * k * [.965, .965, 1.0] + black[..., None] * (c * 1.5 + [.10, .10, .13]) + grip[..., None] * (c * .9 + [.075, .06, .10]) + gem[..., None] * np.clip(c * [.98, .92, 1.02], 0, 1)
        glow = (gem * smooth(.42, .95, hi))[..., None] * c ** 1.8 * .8; metal = silver + black * .9 + gem * .15; rough = silver * (.20 + grain * .8) + black * .34 + grip * .82 + gem * .14
    else:
        gem = smooth(.45, .72, sat) * smooth(.30, .62, hi); wrap = smooth(.30, .10, metal0) * (1 - gem); steel = np.clip(1 - gem - wrap, 0, 1); k = np.clip(lum * 1.75 + .20, .18, .85)[..., None]
        col = steel[..., None] * (k * [.90, .88, 1.05] * .8 + np.clip(c * 1.3, 0, 1) * .2) + wrap[..., None] * (c * 1.6 + .05) + gem[..., None] * np.clip(c * [1.0, .95, 1.0], 0, 1)
        glow = (gem * smooth(.45, .95, hi))[..., None] * c ** 1.6 * .9; metal = steel + gem * .25; rough = steel * (.28 + grain + .15 * smooth(.3, .05, lum)) + wrap * .7 + gem * .18
    col = np.clip(col, 0, 1) * (.55 + .45 * smooth(0, .75, ao))[..., None]
    return z, col, np.stack([ao, np.clip(rough, .10, .95), np.clip(metal, 0, 1)], -1), np.clip(glow, 0, 1)


def write(name):
    z, col, orm, glow = grade(name); row, tri = z['row'], z['tri']; data = bytearray(); D = dict(asset=dict(version='2.0', generator='Tidefall tools/atelier/arms/forge.py'), bufferViews=[], accessors=[], images=[], textures=[], extensionsUsed=['EXT_texture_webp'], extensionsRequired=['EXT_texture_webp'])

    def view(b): data.extend(bytes(-len(data) % 4)); D['bufferViews'].append(dict(buffer=0, byteOffset=len(data), byteLength=len(b))); data.extend(b); return len(D['bufferViews']) - 1

    def acc(a, kind, ct, box=False):
        x = dict(bufferView=view(a.tobytes()), count=len(a), type=kind, componentType=ct)
        if box: x.update(min=a.min(0).tolist(), max=a.max(0).tolist())
        D['accessors'].append(x); return len(D['accessors']) - 1

    def tex(a, size, q):
        b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255).round().astype(np.uint8)).resize((size, size), Image.LANCZOS).save(b, 'WEBP', quality=q, method=6)
        D['images'].append(dict(mimeType='image/webp', bufferView=view(b.getvalue()))); D['textures'].append(dict(sampler=0, extensions=dict(EXT_texture_webp=dict(source=len(D['images']) - 1)))); return dict(index=len(D['textures']) - 1)
    at = dict(POSITION=acc(row[:, :3], 'VEC3', 5126, True), NORMAL=acc(row[:, 3:6], 'VEC3', 5126), TEXCOORD_0=acc(row[:, 6:], 'VEC2', 5126)); small = len(row) < 65536
    ix = acc(tri.astype('<u2' if small else '<u4').reshape(-1, 1), 'SCALAR', 5123 if small else 5125); D['samplers'] = [dict(magFilter=9729, minFilter=9987)]
    D['materials'] = [dict(name=name, pbrMetallicRoughness=dict(baseColorTexture=tex(col, S, 88), metallicRoughnessTexture=tex(orm, S, 82)), normalTexture=tex(z['normal'], S, 88), emissiveTexture=tex(glow, 512, 82), emissiveFactor=[1, 1, 1])]; D['materials'][0]['occlusionTexture'] = dict(index=1)
    D['meshes'] = [dict(name=name, primitives=[dict(attributes=at, indices=ix, material=0)])]; D['nodes'] = [dict(name=name, mesh=0)]; D['scenes'] = [dict(nodes=[0])]; D['scene'] = 0
    data.extend(bytes(-len(data) % 4)); D['buffers'] = [dict(byteLength=len(data))]; js = json.dumps(D, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); OUT.mkdir(parents=True, exist_ok=True); p = OUT / f'{name}.glb'
    p.write_bytes(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(js) + len(data), len(js), b'JSON') + js + struct.pack('<I4s', len(data), b'BIN\0') + bytes(data)); print(p.name, p.stat().st_size, 'bytes', len(tri), 'triangles', len(row), 'points')


if __name__ == '__main__':
    a = sys.argv[1:]; again = '--paint' in a; a = [x for x in a if x != '--paint']      # --paint = only the colors again, from the last bake
    for n in a[1:] or ARMS:
        if not again: bake(a[0], n)
        write(n)
