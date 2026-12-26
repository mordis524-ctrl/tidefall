# Pieces for a small fishing village, from Quaternius' CC0 packs (Medieval Village MegaKit, Fantasy Props MegaKit): three cottages put together
# from their walls and roofs, loose walls and fences, and props for the docks.
#   python3 tools/atelier/packs/village.py <folder with the unzipped packs> <raw folder>      needs bpy, numpy, Pillow. Then: node tools/atelier/packs/pack.mjs village
# The paint (light and dark only, darks a little violet) is shared by all pieces: assets/models/packs/village/*.webp. Colors are data: js/data/packVillage.js.
import bpy, bmesh, sys, glob, os, math, random, numpy as np
from mathutils import Matrix, Vector
from PIL import Image
PACKS, RAW = sys.argv[1], sys.argv[2]; os.makedirs(RAW, exist_ok=True)
VIL = glob.glob(os.path.join(PACKS, 'Medieval*/*/'))[0]; PRO = glob.glob(os.path.join(PACKS, 'Fantasy*/'))[0]
MAT = {'MI_WoodTrim': 'wood', 'MI_WoodTrim_Wear': 'painted', 'MI_Plaster': 'plaster', 'MI_RockTrim': 'stone', 'MI_UnevenBrick': 'rubble', 'MI_Brick': 'rubble', 'MI_RedBrick': 'rubble', 'MI_RoundTiles': 'tiles', 'MI_WindowGlass': 'glass', 'MI_MetalOrnaments': 'metal',
       'MI_Trim_Furniture': 'crate', 'MI_Trim_Metal': 'metal', 'MI_Trim_Cloth': 'cloth', 'MI_Banner': 'cloth'}
PAINT = {'wood': (VIL + 'Textures/T_WoodTrim_BaseColor.png', 768, .30), 'plaster': (VIL + 'Textures/T_Plaster_BaseColor.png', 512, .5), 'stone': (VIL + 'Textures/T_RockTrim_BaseColor.png', 512, .3), 'rubble': (VIL + 'Textures/T_UnevenBrick_BaseColor.png', 512, .45),
         'tiles': (VIL + 'Textures/T_RoundTiles_BaseColor.png', 512, .0), 'crate': (PRO + 'Textures/T_Trim_Furniture_BaseColor.png', 768, .3), 'metal': (PRO + 'Textures/T_Trim_Metal_BaseColor.png', 512, .2), 'cloth': (PRO + 'Textures/T_Trim_Cloth_BaseColor.png', 256, 0)}
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
def paints():
    for n, (f, size, own) in PAINT.items():
        a = lin(np.asarray(Image.open(f).convert('RGB').resize((size, size), Image.LANCZOS)).astype(float) / 255); g = a @ [.3, .55, .15]; m = np.median(g); mean = np.median(a.reshape(-1, 3), 0)
        v = np.clip(.58 * (g / m) ** (.8 if n in ('wood', 'crate') else 1.15), 0, 1)[..., None]; dark = np.array([.92, .80, 1.12]); t = np.clip((v - .06) / .45, 0, 1)
        c = v * (dark * (1 - t) + t) * (1 + own * (a / np.maximum(g[..., None], .003) / (mean / m) - 1)); Image.fromarray((np.clip(srgb(np.clip(c, 0, 1)), 0, 1) * 255 + .5).astype(np.uint8)).save(f'{RAW}/{n}.png')
CACHE = {}
def piece(name):
    if name not in CACHE:
        f = f'{VIL}glTF/{name}.gltf'; f = f if os.path.exists(f) else f'{PRO}Exports/glTF/{name}.gltf'; old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); new = [o for o in bpy.data.objects if o not in old]; me = []
        bpy.context.view_layer.update()
        for o in new:
            if o.type == 'MESH' and not o.name.startswith('Icosphere'): d = o.data.copy(); d.transform(o.matrix_world); me.append(d)
        for o in new: bpy.data.objects.remove(o, do_unlink=True)
        for d in me:
            for c in list(d.color_attributes): d.color_attributes.remove(c)
            for u in list(d.uv_layers)[1:]: d.uv_layers.remove(u)
            d.uv_layers[0].name = 'UVMap'
        CACHE[name] = me
    return CACHE[name]
def mat(n):
    k = MAT.get(n.split('.')[0], 'crate'); return bpy.data.materials.get(k) or bpy.data.materials.new(k)
# parts: [name, x, height, z, turn in degrees, scale?, tilt?] as in the game (x to the right, z towards you). A piece's front looks at +z.
def join(name, parts, bend=None, extra=None):
    objs = []
    for p in parts:
        n, x, y, z, turn = p[:5]; s = p[5] if len(p) > 5 else 1; tilt = p[6] if len(p) > 6 else 0; s = (s, s, s) if not isinstance(s, tuple) else s
        M = Matrix.Translation((x, -z, y)) @ Matrix.Rotation(math.radians(turn), 4, 'Z') @ Matrix.Rotation(math.radians(tilt), 4, 'Y') @ Matrix.Diagonal((s[0], s[2], s[1], 1))
        for d in piece(n):
            d = d.copy(); d.transform(M)
            if M.determinant() < 0: d.flip_normals()
            
            for i, m in enumerate(d.materials): d.materials[i] = mat(m.name)
            o = bpy.data.objects.new(n, d); bpy.context.collection.objects.link(o); objs.append(o)
    if extra: objs += extra()
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = o.data.name = name; m = o.data
    if bend:
        for v in m.vertices: v.co = Vector(bend(*v.co))
    a = m.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER'); m.color_attributes.active_color = a; return o
def shade(objs, ground=True):       # soft shade in corners and under eaves, dirt near the ground: into the corners' colors
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 48; sc.render.bake.target = 'VERTEX_COLORS'; w = bpy.data.worlds.get('w') or bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = 1.2
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -.02)); fl = bpy.context.active_object
    for o in objs:
        for q in objs: q.hide_render = q is not o
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
        m = o.data; at = m.color_attributes['Color']; c = np.empty(len(m.loops) * 4, np.float32); at.data.foreach_get('color', c); c = c.reshape(-1, 4); g = np.clip(c[:, 0], 0, 1) ** .7; g = .42 + .58 * g
        z = np.array([m.vertices[l.vertex_index].co.z for l in m.loops]); k = np.clip(1 - z / (.55 if m.vertices and max(v.co.z for v in m.vertices) > 2 else .2), 0, 1) * .34 if ground else 0
        c[:, 0] = g * (1 - k * .75); c[:, 1] = g * (1 - k * .62); c[:, 2] = g * (1 - k * .8) + (1 - g) * .06; c[:, 3] = 1; at.data.foreach_set('color', c.ravel())
    bpy.data.objects.remove(fl, do_unlink=True)
def write(f, objs):
    for o in bpy.data.objects: o.hide_render = False
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]
    bpy.ops.export_scene.gltf(filepath=f'{RAW}/{f}.glb', export_format='GLB', use_selection=True, export_image_format='NONE', export_vertex_color='ACTIVE', export_yup=True, export_animations=False)
    print('BUILT', f, {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs}, flush=True); [bpy.data.objects.remove(o, do_unlink=True) for o in objs]

# ---- three cottages. 4 wide, the door looks at +z ----
P, S = 'Wall_Plaster_', 'Wall_UnevenBrick_'
def side(kind, x, zs, y=0):          # walls along a long side; x > 0 = right side
    t = 90 if x > 0 else -90; return [(k, x, y, z, t) for k, z in zip(kind, zs)]
def corners(x, z, y=0, k='Corner_ExteriorWide_Wood'): return [(k, sx * x, y, sz * z, 0 if k.endswith('Wood') else {(1, 1): 0, (-1, 1): -90, (-1, -1): 180, (1, -1): 90}[(sx, sz)]) for sx in (1, -1) for sz in (1, -1)]
def win(w, x, y, z, t, sh=None, loose=0):
    out = [(w, x, y, z, t)]
    if sh: out.append((sh, x, y, z, t))
    return out
SW, WW = 'WindowShutters_Wide_Flat_Open', 'Window_Wide_Flat1'; ST, WT = 'WindowShutters_Thin_Round_Open', 'Window_Thin_Round1'
cottage_small = [(P + 'Door_Flat', -1, 0, 2, 0), ('DoorFrame_Flat_WoodDark', -1, 0, 2, 0), ('Door_1_Flat', -1.52, 0, 2, 0), (P + 'Window_Wide_Flat', 1, 0, 2, 0), *win(WW, 1, 0, 2, 0, SW),
  *side([P + 'Straight', P + 'Window_Wide_Flat'], 2, [1, -1]), *win(WW, 2, 0, -1, 90), *side([P + 'Straight', P + 'Straight'], -2, [1, -1]), (P + 'Straight', -1, 0, -2, 180), (P + 'Straight', 1, 0, -2, 180), *corners(2, 2),
  ('Roof_RoundTiles_4x4', 0, 3, 0, 0), ('Roof_Front_Brick4', 0, 3, 2, 0), ('Roof_Front_Brick4', 0, 3, -2, 180), ('Prop_Chimney2', .95, 3.5, -.9, 0, (.8, .95, .8)), ('Window_Roof_Thin', 9, 9, 9, 0)][:-1]
cottage_long = [(S + 'Straight', -1, 0, 3, 0), (S + 'Window_Thin_Round', 1, 0, 3, 0), *win(WT, 1, 0, 3, 0, ST),
  *side([S + 'Window_Thin_Round', S + 'Door_Flat', S + 'Straight'], 2, [2, 0, -2]), *win(WT, 2, 0, 2, 90), ('DoorFrame_Flat_WoodDark', 2, 0, 0, 90), ('Door_4_Flat', 2, 0, .52, 90), *side([S + 'Straight', S + 'Window_Thin_Round', S + 'Straight'], -2, [2, 0, -2]), *win(WT, -2, 0, 0, -90),
  (S + 'Straight', -1, 0, -3, 180), (S + 'Straight', 1, 0, -3, 180), *corners(2, 3), ('Roof_RoundTiles_4x6', 0, 3, 0, 0), ('Roof_Front_Brick4', 0, 3, 3, 0), ('Roof_Front_Brick4', 0, 3, -3, 180),
  ('Roof_Wooden_2x1', 2.02, 2.16, 0, 90, (1.05, .8, 1)), ('Prop_Support', 2.05, -.62, .98, 90, (.8, 1, .7)), ('Prop_Support', 2.05, -.62, -.98, 90, (.8, 1, .7)), ('Prop_Chimney', -.95, 3.35, 1.2, 0, (.85, .95, .85))]
cottage_tall = [(S + 'Straight', -1, 0, 2, 0), (S + 'Door_Flat', 1, 0, 2, 0), ('DoorFrame_Flat_WoodDark', 1, 0, 2, 0), ('Door_8_Flat', .48, 0, 2, 0), *side([S + 'Window_Thin_Round', S + 'Straight'], 2, [1, -1]), *win(WT, 2, 0, 1, 90), *side([S + 'Straight', S + 'Window_Thin_Round'], -2, [1, -1]), *win(WT, -2, 0, -1, -90), (S + 'Straight', -1, 0, -2, 180), (S + 'Straight', 1, 0, -2, 180), *corners(2, 2),
  (P + 'Door_Flat', -1, 3, 2, 0), ('DoorFrame_Flat_WoodDark', -1, 3, 2, 0), ('Door_1_Flat', -1.52, 3, 2, 0), (P + 'Window_Wide_Flat', 1, 3, 2, 0), *win(WW, 1, 3, 2, 0, SW), *side([P + 'Straight', P + 'Window_Wide_Flat'], 2, [1, -1], 3), *win(WW, 2, 3, -1, 90, SW), *side([P + 'Window_Wide_Flat', P + 'Straight'], -2, [1, -1], 3), *win(WW, -2, 3, 1, -90), (P + 'Straight', -1, 3, -2, 180), (P + 'Straight', 1, 3, -2, 180), *corners(2, 2, 3),
  ('Floor_WoodDark', -1, 3.02, 3, 0, (1, 6, 1)), ('Floor_WoodDark', 1, 3.02, 3, 0, (1, 6, 1)), ('Balcony_Cross_Corner', 1, 3.08, 3, 0), ('Balcony_Cross_Corner', -1, 3.08, 3, 0, (-1, 1, 1)), ('Prop_Support', 1.85, 0, 2.02, 0, (1, 1.02, .95)), ('Prop_Support', -1.85, 0, 2.02, 0, (1, 1.02, .95)), ('Prop_Support', 0, 0, 2.02, 0, (1, 1.02, .95)),
  ('Roof_RoundTiles_4x4', 0, 6, 0, 0), ('Roof_Front_Brick4', 0, 6, 2, 0), ('Roof_Front_Brick4', 0, 6, -2, 180), ('Prop_Chimney2', -.95, 6.4, -.7, 0, (.8, .95, .8))]
# Old houses: the ridge hangs through, and everything leans a little (x right, y away from you, z up)
def old(lean, sag, half, wall, wide=1.0):
    def f(x, y, z):
        k = max(0, (z - wall - .4) / 3.4); z2 = z - sag * k * max(0, 1 - (y / half) ** 2); s = 1 + (wide - 1) * min(1, z / wall); return (x * s + lean * z, y * s, z2 - .0)
    return f
def fish():       # a crate full of fish, the only thing made by hand
    out = []; random.seed(4)
    for i in range(9):
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=1)
        for v in bm.verts: x = v.co.x; v.co = Vector((x * .19, v.co.y * .042 * (1 - .45 * max(0, x)), v.co.z * .068 * (1 - .55 * max(0, x))))
        a = [bm.verts.new(p) for p in ((.15, 0, 0), (.27, .004, .075), (.235, 0, 0), (.27, -.004, -.07))]; bm.faces.new(a); bm.faces.new([bm.verts.new(v.co + Vector((0, .003, 0))) for v in reversed(a)])
        me = bpy.data.meshes.new('fish'); bm.to_mesh(me); bm.free(); me.uv_layers.new(name='UVMap'); uv = me.uv_layers[0].data
        for l in me.loops: c = me.vertices[l.vertex_index].co; uv[l.index].uv = (.5 + c.x * .4, .22 + c.z * 1.6)
        me.transform(Matrix.Translation((-.20 + (i % 3) * .20 + random.uniform(-.03, .03), -.10 + (i // 3) * .10, .20 + .035 * (i % 2) + .02 * (i // 3))) @ Matrix.Rotation(random.uniform(-.5, .5) + (math.pi if i % 2 else 0), 4, 'Z') @ Matrix.Rotation(1.25, 4, 'X')); [setattr(p, 'use_smooth', True) for p in me.polygons]
        me.materials.append(bpy.data.materials.get('fish') or bpy.data.materials.new('fish')); o = bpy.data.objects.new('fish', me); bpy.context.collection.objects.link(o); out.append(o)
    return out

def behind(places):       # a dark room behind doors with a barred window
    def f():
        out = []
        for x, y, z, t in places:
            me = bpy.data.meshes.new('dark'); me.from_pydata([(-.6, .14, .05), (.6, .14, .05), (.6, .14, 2.2), (-.6, .14, 2.2)], [], [(0, 1, 2, 3)]); me.uv_layers.new(name='UVMap'); me.transform(Matrix.Translation((x, -z, y)) @ Matrix.Rotation(math.radians(t), 4, 'Z')); me.materials.append(bpy.data.materials.get('dark') or bpy.data.materials.new('dark'))
            o = bpy.data.objects.new('dark', me); bpy.context.collection.objects.link(o); out.append(o)
        return out
    return f
bpy.ops.wm.read_factory_settings(use_empty=True); paints()
for n, parts, b, d in (('cottage_small', cottage_small, old(.012, .30, 2.6, 3, 1.02), None), ('cottage_long', cottage_long, old(-.014, .42, 3.7, 3, 1.02), behind([(2, 0, 0, 90)])), ('cottage_tall', cottage_tall, old(.016, .28, 2.6, 6, 1.035), behind([(1, 0, 2, 0)]))):
    o = join(n, parts, b, d); shade([o]); write(n, [o])
def row(names): return [join(a if isinstance(n, str) else n[0], [(n, 0, 0, 0, 0)] if isinstance(n, str) else n[1], None, n[2] if len(n) > 2 and not isinstance(n, str) else None) for n in names for a in [n if isinstance(n, str) else '']]
L = row([('wall_plain', [(P + 'Straight', 0, 0, 0, 0)]), ('wall_window', [(P + 'Window_Wide_Flat', 0, 0, 0, 0), *win(WW, 0, 0, 0, 0, SW)]), ('wall_door', [(P + 'Door_Flat', 0, 0, 0, 0), ('DoorFrame_Flat_WoodDark', 0, 0, 0, 0), ('Door_1_Flat', -.52, 0, 0, 0)]),
  ('wall_stone', [(S + 'Straight', 0, 0, 0, 0)]), ('wall_stone_window', [(S + 'Window_Thin_Round', 0, 0, 0, 0), *win(WT, 0, 0, 0, 0)]), ('corner_post', [('Corner_ExteriorWide_Wood', 0, 0, 0, 0)]), ('porch_roof', [('Roof_Wooden_2x1', 0, 0, 0, 0)]), ('fence_a', [('Prop_WoodenFence_Extension1', 0, 0, 0, 0)]), ('fence_b', [('Prop_WoodenFence_Extension2', 0, 0, 0, 0, 1, 1.5)]), ('stairs', [('Stairs_Exterior_Straight', 0, 0, 0, 0)])])
shade(L); write('walls', L)
L = row([('barrel', [('Barrel', 0, 0, 0, 0)]), ('barrel_rack', [('Barrel_Holder', 0, 0, 0, 0)]), ('bucket', [('Bucket_Wooden_1', 0, 0, 0, 0)]), ('crate', [('Crate_Wooden', 0, 0, 0, 0)]), ('crate_open', [('FarmCrate_Empty', 0, 0, 0, 0)]), ('crate_fish', [('FarmCrate_Empty', 0, 0, 0, 0)], fish), ('rope_coil', [('Rope_1', 0, 0, 0, 0)]), ('rope_pile', [('Rope_2', 0, 0, 0, 0)]), ('sack', [('Bag', 0, 0, 0, 0)]),
  ('stall', [('Stall_Empty', 0, 0, 0, 0)]), ('bench', [('Bench', 0, 0, 0, 0)]), ('workbench', [('Workbench', 0, 0, 0, 0)]), ('handcart', [('Prop_Wagon', 0, 0, 0, 0)]), ('chain', [('Chain_Coil', 0, 0, 0, 0)])])
shade(L); write('props', L)
