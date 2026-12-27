# Makes the village homes kit (ChatGPT's VillageHouses.blend: 3 houses in loose pieces, one gray and colored picture) ready for the game.
#   python3 -I tools/atelier/packs/homes.py <VillageHouses.blend> <out folder>       then: node tools/atelier/packs/pack.mjs homes <out folder> <folder that holds node_modules>
# What it does: every piece becomes one object with one material (ground1-3, upper, roof1-3, door, porch, balcony, shed). Which color a face has is said only by the square of the
# picture it lies in, so js/packs/homes.js can color each square. The picture loses its colors and keeps its grain. The balcony gets the glass door it lacked. Shapes and sizes stay.
import bpy, bmesh, sys, os, json
import numpy as np
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); src = os.path.abspath(src)
bpy.ops.wm.open_mainfile(filepath=src, use_scripts=False); D = bpy.data
# squares of the picture, [column, row] from the top left
TRIM, DOOR, PLASTER, WOODPALE, WOODDARK, IRON, PLANKS, GLASS, BRASS = (0, 0), (1, 0), (0, 1), (1, 2), (2, 2), (3, 2), (0, 3), (1, 3), (2, 3)
TAKE = {'House1_Ground': 'ground1', 'House2_Ground': 'ground2', 'House3_Ground': 'ground3', 'House2_Upper': 'upper', 'House1_Roof': 'roof1', 'House2_Roof': 'roof2', 'House3_Roof': 'roof3', 'House1_Door': 'door', 'House1_Extra': 'porch', 'House2_Extra': 'balcony', 'House3_Extra': 'shed'}
cell = lambda uv: (int(uv[0] * 4), 3 - int(uv[1] * 4))
atlas = D.materials.new('atlas'); tints = {}
pic = D.images['Harbour.png']; W = pic.size[0]; px = np.array(pic.pixels[:], np.float32).reshape(W, W, 4)[::-1, :, :3].copy()      # row 0 = top
lin = np.where(px <= .04045, px / 12.92, ((px + .055) / 1.055) ** 2.4)
def move(l, uv, to):
    c = cell(uv.data[l].uv); uv.data[l].uv.x += (to[0] - c[0]) / 4; uv.data[l].uv.y -= (to[1] - c[1]) / 4

def box(bm, uv, lo, hi, sq, bevel=.012):          # a box whose long side runs along the grain
    r = bmesh.ops.create_cube(bm, size=1); vs = r['verts']
    for v in vs: v.co = [lo[i] + (v.co[i] + .5) * (hi[i] - lo[i]) for i in range(3)]
    fs = list({f for v in vs for f in v.link_faces})
    if bevel: g = bmesh.ops.bevel(bm, geom=list({e for v in vs for e in v.link_edges}), offset=bevel, segments=1, affect='EDGES'); fs = list({f for v in g['verts'] for f in v.link_faces} | {f for f in fs if f.is_valid})
    for f in fs:
        n = max(range(3), key=lambda i: abs(f.normal[i])) if f.normal.length else 0; f.normal_update(); n = max(range(3), key=lambda i: abs(f.normal[i])); ax = [i for i in range(3) if i != n]
        size = [hi[i] - lo[i] for i in ax]; ax = ax if size[0] >= size[1] or sq == GLASS else ax[::-1]; a, b = (hi[i] - lo[i] for i in ax); k = [.2, .2] if sq == GLASS else [min(.2, a * .12), min(.2, b * .12)]
        for l in f.loops: s, t = ((l.vert.co[i] - lo[i]) / max(1e-6, hi[i] - lo[i]) for i in ax); l[uv].uv = (sq[0] / 4 + .125 + (s - .5) * k[0], 1 - (sq[1] / 4 + .125 + (.5 - t) * k[1]))

def balcony_door(o):          # two glass leaves in a frame, in front of the window of the floor behind it. Without the balcony the window is back
    bm = bmesh.new(); bm.from_mesh(o.data); uv = bm.loops.layers.uv.active; B = lambda x0, x1, y0, y1, z0, z1, sq, bev=.012: box(bm, uv, (x0, -y1, z0), (x1, -y0, z1), sq, bev)
    B(-.92, .92, 2.5, 2.845, .15, 2.27, WOODDARK, 0)
    for s in (-1, 1): B(*sorted((s * .82, s * .96)), 2.5, 2.93, .15, 2.27, TRIM)
    B(-1.02, 1.02, 2.5, 2.96, 2.2, 2.36, TRIM); B(-1.08, 1.08, 2.5, 3.01, 2.35, 2.42, WOODPALE); B(-.9, .9, 2.8, 2.95, .16, .23, WOODPALE)
    for s in (-1, 1):
        a, b = sorted((s * .015, s * .815)); B(a, b, 2.83, 2.862, .24, 2.19, DOOR, 0)
        B(a + .09, b - .09, 2.84, 2.868, .92, 2.07, GLASS, 0)
        for x in (a + .045, b - .045): B(x - .045, x + .045, 2.84, 2.898, .24, 2.19, DOOR)
        for z, h in ((.24, .12), (.8, .11), (2.08, .11)): B(a + .09, b - .09, 2.84, 2.894, z, z + h, DOOR)
        B((a + b) / 2 - .02, (a + b) / 2 + .02, 2.86, 2.884, .92, 2.07, DOOR, 0); B(a + .09, b - .09, 2.86, 2.884, 1.48, 1.52, DOOR, 0)
    B(.05, .1, 2.89, 2.96, 1.08, 1.24, BRASS)
    bm.normal_update(); bm.to_mesh(o.data); bm.free()

report = {}
for o in list(D.objects):
    if o.type != 'MESH': continue
    new = TAKE.get(o.name)
    me = o.data; uv = me.uv_layers.active; names = [m.name.split('.')[0] for m in me.materials]
    for f in me.polygons:
        n = names[f.material_index]; mid = [sum(uv.data[l].uv[i] for l in f.loop_indices) / f.loop_total for i in (0, 1)]; c = cell(mid)
        t = next(x for x in D.materials if x.name == me.materials[f.material_index].name); col = [1, 1, 1]
        for q in t.node_tree.nodes:          # the tint a material laid over the gray squares
            if q.type in ('MIX', 'MIX_RGB'):
                for i in q.inputs:
                    if i.type == 'RGBA' and not i.is_linked and min(i.default_value[:3]) < .999: col = list(i.default_value[:3])
        to = c
        if n.startswith('Wall') and c != PLASTER: to = PLANKS          # the plank walls of the net maker lay in the squares of beams and doors
        elif n == 'Wood' and c == PLANKS: to = IRON                    # the dark hole behind a door
        tints.setdefault(o.name[:6], {}).setdefault(n, col)
        if to != c:
            for l in f.loop_indices: move(l, uv, to)
    me.materials.clear(); me.materials.append(atlas); me.polygons.foreach_set('material_index', [0] * len(me.polygons))
    if not new: D.objects.remove(o); continue
    o.name = new; o.parent = None; o.location = (0, 0, 0)
    if new == 'balcony': balcony_door(o)
    me.calc_loop_triangles(); P = np.array([v.co[:] for v in me.vertices]); report[new] = [len(me.loop_triangles), P.min(0).round(2).tolist(), P.max(0).round(2).tolist()]
# the picture: only grain. .6 = the middle of a square, js/packs/homes.js divides by it
S = W // 4; mids = {}; gray = lin.copy()
for r in range(4):
    for c in range(4):
        a = lin[r * S:(r + 1) * S, c * S:(c + 1) * S]; e = S // 12; m = a[e:-e, e:-e].reshape(-1, 3).mean(0); mids[f'{c},{r}'] = m.tolist(); gray[r * S:(r + 1) * S, c * S:(c + 1) * S] = a / np.maximum(m, 1e-4) * .6
gray[3 * S:, :S] = gray[:S, :S]          # planks get the grain of the beams
gray = np.clip(gray, 0, 1); s = np.where(gray <= .0031308, gray * 12.92, 1.055 * gray ** (1 / 2.4) - .055)
im = D.images.new('grain', W, W); im.pixels = np.dstack([s, np.ones((W, W))])[::-1].astype(np.float32).ravel(); im.filepath_raw = os.path.join(os.path.abspath(out), 'homes.png'); im.file_format = 'PNG'; im.save()
for k, v in report.items(): print('PIECE', k, *v)
hexof = lambda l: '#' + ''.join('%02x' % round(255 * (x * 12.92 if x <= .0031308 else 1.055 * min(1, x) ** (1 / 2.4) - .055)) for x in l)
print('MIDS', {k: hexof(v) for k, v in mids.items()})
SQ = {'Wall': '0,1', 'Trim': '0,0', 'Door': '1,0', 'Roof': '2,0'}
print('TINTS', {h: {n: hexof([a * b for a, b in zip(t, mids[SQ[n[:4]]])]) for n, t in v.items() if n[:4] in SQ} for h, v in tints.items()})
bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'homes.glb'), export_format='GLB', export_materials='EXPORT', export_image_format='NONE', export_tangents=False, export_apply=True)
