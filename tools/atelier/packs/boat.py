# Makes the hero's own boat (ChatGPT's PlayerBoat.blend, Dec 26: one hull and two sets of loose pieces, one picture of 16 colors) ready for the game.
#   python3 -I tools/atelier/packs/boat.py <PlayerBoat.blend> <out folder>       then: node tools/atelier/packs/pack.mjs boat <out folder> <folder that holds node_modules>
# Every piece is one object around its own turning point. Where it sits on the boat says js/data/playerBoat.js. The picture loses its colors and keeps its grain, js/packs/playerBoat.js colors each square.
# Changed on his file: the iron belt of set 2 isn't black any more at its ends, the pelican is rounder and has real feathers instead of flat paddles.
import bpy, bmesh, sys, os, math
import numpy as np
from mathutils import Vector
src, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]); os.makedirs(out, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=src, use_scripts=False); D = bpy.data
NAMES = {'Base_Front': 'hullFront', 'Base_Middle': 'hullMiddle', 'Base_Back': 'hullBack', 'Boat_Mast': 'mast', 'Boat_Flag': 'flag', 'Boat_Plank': 'plank', 'Boat_Rudder': 'rudder'}
PART = {'Front': 'figure', 'Sail': 'sail', 'SailRolled': 'rolled', 'RailFront': 'railFront', 'RailMiddle': 'railMiddle', 'RailBack': 'railBack', 'RailGate': 'gate', 'Cabin': 'cabin', 'CabinDoor': 'door', 'Wheel': 'wheelFoot', 'WheelTurn': 'wheel', 'IronFront': 'ironFront', 'IronMiddle': 'ironMiddle', 'IronBack': 'ironBack'}
WHITE, GOLD, CORAL, IRON = (2, 3), (2, 1), (3, 3), (0, 1)          # squares of the picture: column, row from the top
mid = lambda sq, s=0, t=0: (sq[0] / 4 + .125 + s, 1 - (sq[1] / 4 + .125) + t)
cell = lambda f, uv: (int(sum(l[uv].uv[0] for l in f.loops) / len(f.loops) * 4), 3 - int(sum(l[uv].uv[1] for l in f.loops) / len(f.loops) * 4))

def islands(bm):
    left = set(bm.faces)
    while left:
        st = [left.pop()]; c = list(st)
        while st:
            for e in st.pop().edges:
                for g in e.link_faces:
                    if g in left: left.discard(g); st.append(g); c.append(g)
        yield c

def feather(bm, uv, side, root, tip, wide, sq):          # a leaf that swings out, back and up. Its cut is a flat lens
    N, R = 9, 8; rings = []; root = np.array(root, float); tip = np.array(tip, float); ax = tip - root; long = np.linalg.norm(ax)
    for i in range(N + 1):
        t = i / N; c = root + ax * t; c[0] += side * .20 * math.sin(math.pi * t); c[2] += .22 * t * t - .12 * math.sin(math.pi * t)
        w = wide * (.62 + .75 * math.sin(math.pi * min(1, t * .9 + .05)) ** .8) * (1 - t ** 5) ** .6 + .015; k = .075 * (1 - .75 * t) + .008
        flat = np.array([ax[0], ax[1], 0]); flat /= np.linalg.norm(flat); off = np.array([-flat[1], flat[0], 0])
        lean = off * .35 * -side + np.array([0, 0, .94]); rings.append([bm.verts.new(c + lean * w * math.cos(a) + off * k * math.sin(a)) for a in [q / R * 2 * math.pi for q in range(R)]])
    def face(vs, at):
        f = bm.faces.new(vs); f.smooth = True
        for l, (s, t) in zip(f.loops, at): l[uv].uv = mid(sq, (s - .5) * .19, (t - .5) * .10)
    for i in range(N):
        for q in range(R):
            p = (q + 1) % R; h = lambda n: abs(n / R * 2 - 1); face([rings[i][q], rings[i][p], rings[i + 1][p], rings[i + 1][q]], [(i / N, h(q)), (i / N, h(q + 1)), ((i + 1) / N, h(q + 1)), ((i + 1) / N, h(q))])
    face(rings[0][::-1], [(0, .5)] * R); face(rings[-1], [(1, .5)] * R)

def pelican(o):
    bm = bmesh.new(); bm.from_mesh(o.data); uv = bm.loops.layers.uv.active; dead = []; soft = []
    for c in islands(bm):
        P = [v.co for f in c for v in f.verts]; reach = max(abs(p.x) for p in P); sq = cell(c[0], uv)
        if reach > 1.5 and len(c) == 23: dead += c
        elif sq in (WHITE, CORAL) and len(c) > 20: soft.append(c)
    # body, neck, head and beak: twice as fine, and round
    keep = D.meshes.new('soft'); b2 = bmesh.new(); u2 = b2.loops.layers.uv.new('UVMap')
    for c in soft:
        m = {}; ctr = sum((v.co for v in {v for f in c for v in f.verts}), Vector()) / len({v for f in c for v in f.verts})
        for v in {v for f in c for v in f.verts}: m[v] = b2.verts.new(ctr + (v.co - ctr) * 1.07)
        for f in c:
            g = b2.faces.new([m[v] for v in f.verts]); g.smooth = True
            for a, b in zip(g.loops, f.loops): a[u2].uv = b[uv].uv
    b2.to_mesh(keep); b2.free(); t = D.objects.new('soft', keep); bpy.context.scene.collection.objects.link(t); s = t.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1
    bpy.context.view_layer.update(); fine = D.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); fine.uv_layers[0].name = uv.name
    bmesh.ops.delete(bm, geom=dead + [f for c in soft for f in c], context='FACES'); bm.from_mesh(fine); D.objects.remove(t); uv = bm.loops.layers.uv[uv.name]
    for side in (-1, 1):
        for root, tip, wide, sq in (((.30, -.30, .62), (1.55, .98, .42), .17, WHITE), ((.33, -.32, .88), (1.95, 1.25, .92), .19, GOLD), ((.34, -.34, 1.12), (2.18, 1.42, 1.42), .23, WHITE)):
            feather(bm, uv, side, (side * root[0], *root[1:]), (side * tip[0], *tip[1:]), wide, sq)
        for root, tip, wide, sq in (((.36, -.42, 1.16), (1.15, .50, 1.22), .20, WHITE), ((.36, -.40, .86), (1.0, .42, .74), .17, WHITE)):          # short ones over their roots
            feather(bm, uv, side, (side * (root[0] + .15), *root[1:]), (side * (tip[0] + .17), *tip[1:]), wide, sq)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()

def shut(o):          # the ends of the belt at the stern came out black, like a hole: their normals point the wrong way. They get faces and corners of their own
    bm = bmesh.new(); bm.from_mesh(o.data); uv = bm.loops.layers.uv.active; n = 0
    for old in [f for f in bm.faces if all(v.co.y > 6.98 for v in f.verts)]:
        c = old.calc_center_median(); f = bm.faces.new([bm.verts.new(v.co) for v in old.verts]); f.normal_update(); f.smooth = False
        if f.normal.y < 0: f.normal_flip()
        for l in f.loops: l[uv].uv = mid(IRON, (l.vert.co.x - c.x) * .1, (l.vert.co.z - c.z) * .1)
        bmesh.ops.delete(bm, geom=[old], context='FACES_ONLY'); n += 1
    print('SHUT', n); bm.to_mesh(o.data); bm.free()
    if o.data.has_custom_normals: o.data.free_normals_split() if hasattr(o.data, 'free_normals_split') else o.data.attributes.remove(o.data.attributes['custom_normal'])

pic = D.images['Harbor.png']; W = pic.size[0]; px = np.array(pic.pixels[:], np.float32).reshape(W, W, 4)[::-1, :, :3].copy()      # row 0 = top
lin = np.where(px <= .04045, px / 12.92, ((px + .055) / 1.055) ** 2.4); S = W // 4; gray = lin.copy()
for r in range(4):
    for c in range(4): a = lin[r * S:(r + 1) * S, c * S:(c + 1) * S]; e = S // 12; m = a[e:-e, e:-e].reshape(-1, 3).mean(0); gray[r * S:(r + 1) * S, c * S:(c + 1) * S] = a / np.maximum(m, 1e-4) * .6
gray = np.clip(gray, 0, 1); s = np.where(gray <= .0031308, gray * 12.92, 1.055 * gray ** (1 / 2.4) - .055)
im = D.images.new('grain', W, W); im.pixels = np.dstack([s, np.ones((W, W))])[::-1].astype(np.float32).ravel(); im.filepath_raw = os.path.join(out, 'player_boat.png'); im.file_format = 'PNG'; im.save()

atlas = D.materials.new('atlas'); at = {}
for o in list(D.objects):
    n = NAMES.get(o.name)
    if o.type == 'MESH' and not n and o.name.startswith('Set') and '_Port' not in o.name: n = PART[o.name[5:]] + o.name[3]
    if not n: D.objects.remove(o); continue
    if n == 'figure2': pelican(o)
    if n == 'ironBack2': shut(o)
    at[n] = [round(o.location.x, 3), round(o.location.z, 3), round(-o.location.y, 3)]; o.location = (0, 0, 0); o.hide_render = False; o.hide_set(False)
    o.data.materials.clear(); o.data.materials.append(atlas); o.data.polygons.foreach_set('material_index', [0] * len(o.data.polygons)); o.name = n; o.data.calc_loop_triangles(); print('PIECE', n, len(o.data.loop_triangles), at[n])
bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'player_boat.glb'), export_format='GLB', export_materials='EXPORT', export_image_format='NONE', export_tangents=False, export_apply=True)
