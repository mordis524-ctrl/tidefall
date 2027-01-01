"""The smashed front of a ship on the big beach of the home island, and the loose boards around it (day one, docs/NORTHLAND.md).
It is the front half of the old start island's wreck (assets/models/blender/isle/ship.glb): every board broken off at its own place, without star, lantern, leaves and sail, in dark old wood.
  python3 day_wreck.py <ship.glb without compression> <out.glb> [folder for pictures]        needs bpy, numpy, scipy
Colors: WOOD, RAIL, BAND (sRGB, dark to light). Front = +z in the game, turning point on the ground under the middle."""
import bpy, bmesh, sys, colorsys, math, random
import numpy as np
from mathutils import Vector, Matrix, Euler
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
SRC, OUT = sys.argv[1:3]; PICS = sys.argv[3] if len(sys.argv) > 3 else None
WOOD = ('#211713', '#85664c'); RAIL = ('#3f2f24', '#a58a68'); BAND = ('#33414a', '#8d9c9c'); BREAK = '#c9a06c'          # fresh, light wood where it broke
random.seed(7); dice = np.random.default_rng(7)
lin = lambda h: np.array([((c / 255 + .055) / 1.055) ** 2.4 if c > 10 else c / 255 / 12.92 for c in bytes.fromhex(h[1:])])
def ramp(pair, v): return lin(pair[0]) * (1 - v)[:, None] + lin(pair[1]) * v[:, None]

bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC)
o = [x for x in bpy.data.objects if x.type == 'MESH'][0]; bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
me = o.data; n = len(me.vertices); V = np.array([v.co[:] for v in me.vertices]); E = np.array([e.vertices[:] for e in me.edges]); F = [tuple(p.vertices) for p in me.polygons]
ca = me.color_attributes[0]; C = np.array([d.color[:3] for d in ca.data]); lv = np.array([l.vertex_index for l in me.loops]); c = np.zeros((n, 3)); k = np.zeros(n); np.add.at(c, lv, C); np.add.at(k, lv, 1); C = c / np.maximum(k, 1)[:, None]
_, lab = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(n, n))); faces = {}
for f in F: faces.setdefault(lab[f[0]], []).append(f)
bm = bmesh.new(); col = bm.verts.layers.float_color.new('Color'); kept = gone = 0
for i, fs in faces.items():
    ids = np.flatnonzero(lab == i); a, b = V[ids].min(0), V[ids].max(0); mid, size = (a + b) / 2, b - a; h, s, v = colorsys.rgb_to_hsv(*C[ids].mean(0)); big = size.max()
    cut = -17.0 + 2.1 * dice.random()          # every board breaks at its own place
    if b[0] < -15.9 or b[0] < cut + .35: gone += 1; continue
    leaf = .17 < h < .56 and big < 1.6 and not (h > .46 and s > .8 and big > .9)
    lamp = mid[0] > -12.1 and big < 2.2 and mid[2] < 4.1 and not (s > .5 and .9 < big and h < .06); knob = mid[0] > -10.9 and big < 1
    cloth = s < .36 and v > .5 and big > .9; rope = s < .36 and big > 1.5; star = .04 < h < .2 and big < 1.5 and v > .55 and mid[0] > -16 and mid[2] < 3.3 and big < 3 * size.min() + .9 and not (b[2] > 3.4)
    loose = big < .32 or big < 1.1 and b[2] > 3 and mid[0] < -14.9          # nails and knobs, and a post that lost its rail
    if loose or leaf or lamp or knob or cloth or rope or star: gone += 1; continue
    kept += 1; x = C[ids]; val = np.clip((x.max(1) - .12) / .75, 0, 1) ** .8; kind = BAND if .5 < h < .68 else RAIL if .05 < h < .17 and v > .55 else WOOD
    r = ramp(kind, val) * (.82 + .36 * dice.random()); m = {}
    if kind is BAND: wear = (np.sin(V[ids] @ np.array([3.1, 2.3, 9.7])) * np.sin(V[ids] @ np.array([1.7, 5.1, 4.3])) > .45)[:, None]; r = np.where(wear, ramp(WOOD, val) * 1.2, r)
    for j, q in zip(ids, r): w = bm.verts.new(V[j]); w[col] = (*q, 1); m[j] = w
    new = []
    for f in fs:
        try: new.append(bm.faces.new([m[j] for j in f]))
        except ValueError: pass
    if a[0] < cut - .05 and big > 1.4:          # broken off: two slanted cuts make a splintered end
        for turn in (-.9, .8):
            p = Vector((cut, mid[1], mid[2])); nrm = Vector((-1, turn * dice.random(), turn)).normalized();
            vs = {w for f in new if f.is_valid for w in f.verts}; es = {e for f in new if f.is_valid for e in f.edges}; fv = [f for f in new if f.is_valid]
            g = bmesh.ops.bisect_plane(bm, geom=list(vs) + list(es) + fv, plane_co=p, plane_no=nrm, clear_outer=True, clear_inner=False); rim = [e for e in g['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
            new = [f for f in {f for w in vs if w.is_valid for f in w.link_faces} | {f for e in rim for f in e.link_faces}]
            try: cap = bmesh.ops.contextual_create(bm, geom=rim)['faces']
            except Exception: cap = []
            new += cap
print('kept', kept, 'left out', gone)
# where the ship lay, its middle and how it lies now: on its side, its nose up, its broken end in the sand
bm.verts.ensure_lookup_table(); P = np.array([w.co[:] for w in bm.verts]); print('front', P.min(0).round(2), P.max(0).round(2))
bmesh.ops.translate(bm, verts=bm.verts, vec=Vector((14.2, 12.6, 1.6))); bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(-30.6), 3, 'Z'))          # its keel ran slanted across the old beach
bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=(Euler((math.radians(41), math.radians(-9), 0)).to_matrix()))
P = np.array([w.co[:] for w in bm.verts]); bmesh.ops.translate(bm, verts=bm.verts, vec=Vector((-(P[:, 0].min() + P[:, 0].max()) / 2, -(P[:, 1].min() + P[:, 1].max()) / 2, -P[:, 2].min() - 1.0)))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
def obj(bm, name):
    d = bpy.data.meshes.new(name); bm.to_mesh(d); x = bpy.data.objects.new(name, d); bpy.context.scene.collection.objects.link(x); d.materials.append(mat); d.color_attributes.active_color_index = 0; d.color_attributes.render_color_index = 0; return x
bpy.data.objects.remove(o); mat = bpy.data.materials.new('wreck'); mat.use_nodes = True; nt = mat.node_tree; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Color'; B = nt.nodes['Principled BSDF']; nt.links.new(vc.outputs[0], B.inputs['Base Color']); B.inputs['Roughness'].default_value = .95; mat.use_backface_culling = False
things = [obj(bm, 'Wreck')]
# five loose boards, thick, with splintered ends: long side along x, lying
for i, (l, w, t) in enumerate([(2.6, .34, .11), (1.9, .30, .10), (1.3, .36, .11), (3.3, .28, .12), (.85, .30, .10)]):
    b = bmesh.new(); lay = b.verts.layers.float_color.new('Color'); N = 6; base = ramp(WOOD if i != 2 else BAND, np.array([.55 + .12 * (i % 3)]))[0]; top, low = [], []
    ends = [[l / 2 * s + s * (dice.random() * .34 - .17) for _ in range(N)] for s in (-1, 1)]; grid = []
    for z in (0, t): grid.append([[b.verts.new((e[j], w * (j / (N - 1) - .5), z + .012 * math.sin(j * 2.1 + i))) for j in range(N)] for e in (ends[0], [v + .22 for v in ends[0]], [v - .22 for v in ends[1]], ends[1])])
    for z in (0, 1):
        for a in range(4):
            for j in range(N): q = base * (.78 + .4 * ((j * 7 + i * 3) % 5) / 5) * (1.0 if z else .7); q = lin(BREAK) * .8 if a in (0, 3) else q; grid[z][a][j][lay] = (*q, 1)
    for a in range(3):
        for j in range(N - 1): b.faces.new([grid[1][a][j], grid[1][a + 1][j], grid[1][a + 1][j + 1], grid[1][a][j + 1]]); b.faces.new([grid[0][a][j + 1], grid[0][a + 1][j + 1], grid[0][a + 1][j], grid[0][a][j]])
        for j, d in ((0, 1), (N - 1, -1)): f = [grid[0][a][j], grid[0][a + 1][j], grid[1][a + 1][j], grid[1][a][j]]; b.faces.new(f[::d])
    for a, d in ((0, -1), (3, 1)):
        for j in range(N - 1): f = [grid[0][a][j], grid[0][a][j + 1], grid[1][a][j + 1], grid[1][a][j]]; b.faces.new(f[::d])
    bmesh.ops.recalc_face_normals(b, faces=b.faces); things.append(obj(b, f'Board_{i + 1}'))
for x in things:
    for p in x.data.polygons: p.use_smooth = False
    print(x.name, len(x.data.polygons), [round(v, 2) for v in x.dimensions])
bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in things]
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_normals=True, export_texcoords=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_yup=True)
if PICS:
    for i, x in enumerate(things[1:]): x.location = (-4 + i * 1.9, -4.6 - (i % 2) * .8, 0); x.rotation_euler = (0, 0, i)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 16; s.render.resolution_x, s.render.resolution_y = 900, 560; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.6, .75, .85, 1)
    l = bpy.data.lights.new('s', 'SUN'); l.energy = 3.5; lo = bpy.data.objects.new('s', l); lo.rotation_euler = (.7, .3, .5); s.collection.objects.link(lo); bpy.ops.mesh.primitive_plane_add(size=60); pm = bpy.data.materials.new('sand'); pm.use_nodes = True; pm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.75, .6, .4, 1); bpy.context.object.data.materials.append(pm)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.data.lens = 38
    for i, p in enumerate([(8, -12, 2.2), (-11, -9, 2.6), (3, 13, 3.2)]): cam.location = p; cam.rotation_euler = (Vector((0, 0, 1.6)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = f'{PICS}/wreck{i}.png'; bpy.ops.render.render(write_still=True)
