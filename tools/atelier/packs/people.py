# Six background people for the towns, dressed from Quaternius' CC0 packs (Modular Character Outfits - Fantasy, Universal Base Characters).
#   python3 tools/atelier/packs/people.py <folder with the unzipped packs> <raw folder> [id,id]      needs bpy, Pillow, scipy
# Out: <raw>/<id>.glb (one mesh, one skeleton, one paint) and <raw>/<id>.png (light and dark only, no colors) and
# <raw>/<id>_parts.png (which part of the clothes a spot belongs to: 0 skin, 1 eyes, ... the colors are data, js/data/packPeople.js). Then: node tools/atelier/packs/pack.mjs
import bpy, bmesh, sys, glob, os, math, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy import ndimage as nd
from PIL import Image
PACKS, RAW = sys.argv[1], sys.argv[2]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
g1 = lambda p: glob.escape(glob.glob(os.path.join(PACKS, p))[0]) + ('/' if p.endswith('/') else '')
OUT = g1('Modular*/*/Exports/glTF (Godot-Unreal)/Modular Parts/'); BODY = g1('Universal_Base*/*/Base Characters/Godot - UE/'); HAIR = g1('Universal_Base*/*/Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)/')
R = dict(skin=0, eyes=1, hair=2, shirt=3, vest=4, trousers=5, leather=6, dark=7, metal=8, cap=9, skirt=10, apron=11, brow=12, sleeves=13)
CLU = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cloth_parts.npz'))     # which paint belongs to which part, from the pack's own three color sets
PART = {'Peasant': ['trousers', 'vest', 'dark', 'leather', 'shirt', 'shirt', 'shirt', 'leather', 'dark'], 'Ranger': ['trousers', 'dark', 'vest', 'shirt', 'shirt', 'metal', 'shirt', 'leather', 'trousers']}

# size = the pack's own "Size" shape (0 slim, 1 broad) · tall = height in meters · head, hands = a little bigger, like everybody in Tidefall
FOLK = {
 'oldman':     dict(s='Male', parts=['Peasant_Body', 'Peasant_Arms', 'Peasant_Legs', 'Peasant_Feet'], hair=['Hair_Beard'], brows='Eyebrows_Regular', size=.55, tall=1.70, head=1.16, hands=1.14, cap=True, old=1, longbeard=.05),
 'oldwoman':   dict(s='Female', parts=['Ranger_Head_Hood', 'Peasant_Body', 'Peasant_Arms', 'Peasant_Legs', 'Peasant_Feet'], hair=['Hair_BuzzedFemale'], brows='Eyebrows_Female', size=.9, tall=1.56, head=1.17, hands=1.08, skirt=.17, old=1),
 'youngwoman': dict(s='Female', parts=['Peasant_Body', 'Peasant_Arms', 'Peasant_Legs', 'Peasant_Feet'], hair=['Hair_Long'], brows='Eyebrows_Female', size=.15, tall=1.68, head=1.13, hands=1.06, skirt=.52),
 'youngman':   dict(s='Male', parts=['Peasant_Body', 'Peasant_Arms', 'Peasant_Legs', 'Peasant_Feet'], hair=['Hair_SimpleParted'], brows='Eyebrows_Regular', size=0, tall=1.72, head=1.17, hands=1.08, slim=.86, stripes=True),
 'woman':      dict(s='Female', parts=['Ranger_Body', 'Ranger_Arms', 'Peasant_Legs', 'Peasant_Feet'], hair=['Hair_Buns'], brows='Eyebrows_Female', size=1, tall=1.70, head=1.13, hands=1.1, skirt=.24, apron=True),
 'man':        dict(s='Male', parts=['Ranger_Body', 'Ranger_Arms', 'Ranger_Body_Belts', 'Ranger_Legs', 'Peasant_Feet'], hair=['Hair_Buzzed', 'Hair_Beard'], brows='Eyebrows_Regular', size=1, tall=1.84, head=1.1, hands=1.14),
}
lin = lambda c: np.where(c <= .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
IMGS = {}
def pix(img, n=1024):
    k = (img.name, n)
    if k not in IMGS:
        w, h = img.size; a = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(a); a = a.reshape(h, w, 4)[..., :3]; f = max(1, w // n)
        IMGS[k] = a[:h // f * f, :w // f * f].reshape(h // f, f, w // f, f, 3).mean((1, 3)) if f > 1 else a
    return IMGS[k]
def uvs(m): a = np.zeros(len(m.loops) * 2, np.float32); m.uv_layers[0].data.foreach_get('uv', a); return a.reshape(-1, 2)
def bring(f):
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); new = [o for o in bpy.data.objects if o not in old]
    return [o for o in new if o.type == 'MESH' and not o.name.startswith('Icosphere')], next((o for o in new if o.type == 'ARMATURE'), None)
def freeze(o, size):      # shape keys and object transform into the mesh
    if o.data.shape_keys:
        for k in o.data.shape_keys.key_blocks[1:]: k.value = size
        dg = bpy.context.evaluated_depsgraph_get(); mods = [(m, m.show_viewport) for m in o.modifiers]
        for m, _ in mods: m.show_viewport = False
        dg.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        for m, v in mods: m.show_viewport = v
        o.shape_key_clear() if hasattr(o, 'shape_key_clear') else None; o.data = me
    mw = o.matrix_world.copy(); o.data.transform(mw); o.parent = None; o.matrix_world.identity()
def tag(o, regions):      # region of every face
    a = o.data.attributes.new('region', 'INT', 'FACE'); a.data.foreach_set('value', np.asarray(regions, np.int32))
def image_of(o):
    for n in o.data.materials[0].node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image and any(k in n.image.name for k in ('BaseColor', 'Dark', 'Brown')) and 'Normal' not in n.image.name: return n.image
    return next((n.image for n in o.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE'), None)

KIND = {'Peasant': 100, 'Ranger': 110}      # 100, 110: clothes, sorted spot by spot in parts(); +1 = a hood (its cloth is the cap's color), +2 = Ranger sleeves
def parts(kind, more, C):       # C = the three color sets of the pack at a spot (n x 9, 0 to 255)
    X = C / (C.reshape(-1, 3, 3).sum(2).repeat(3, 1).reshape(-1, 9) + 60) * 200 + C * .35; P = np.array([R[PART[kind][i]] for i in ((X[:, None] - CLU[kind][None]) ** 2).sum(2).argmin(1)])
    if more == 1: P[P == R['shirt']] = R['cap']
    if more == 2: P[P == R['trousers']] = R['sleeves']
    return P

def new_mesh(name, V, F, region, weights):     # weights: {bone: [w per vertex]}
    m = bpy.data.meshes.new(name); m.from_pydata([tuple(v) for v in V], [], F); m.update(); o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o)
    m.uv_layers.new(name='UVMap'); tag(o, [region] * len(m.polygons)); [setattr(p, 'use_smooth', True) for p in m.polygons]
    for b, w in weights.items():
        g = o.vertex_groups.new(name=b); [g.add([i], float(x), 'REPLACE') for i, x in enumerate(w) if x > .003]
    return o
def ring_fit(objs, z, w=.03):                  # how wide and deep somebody is at a height
    P = np.array([v.co[:] for o in objs for v in o.data.vertices if abs(v.co.z - z) < w]); return P
def skirt(o_all, hem, apron=False, front=1):
    rows, seg, V, W = (7 if apron else 9), 36, [], []; top = 1.03; lift = .016 if apron else 0; end = hem
    P = ring_fit([o for o in o_all if 'Legs' in o.name or 'Body' in o.name], .93, .05); hx, y0, y1 = np.abs(P[:, 0]).max() + .012, P[:, 1].min() - .012, P[:, 1].max() + .012; cy, hy = (y0 + y1) / 2, (y1 - y0) / 2
    T = ring_fit([o for o in o_all if 'Body' in o.name], top, .02); tx, ty0, ty1 = np.abs(T[:, 0]).max() + .010, T[:, 1].min() - .010, T[:, 1].max() + .010; tcy, thy = (ty0 + ty1) / 2, (ty1 - ty0) / 2
    A = np.arange(-6, 7) * 2 * np.pi / seg if apron else np.linspace(0, 2 * np.pi, seg, endpoint=False)
    for r in range(rows):
        t = r / 8; z = top + (end - top) * t; k = min(1, (top - z) / .13); fl = max(0, (.90 - z)) * (.27 if hem > .4 else .30)
        for a in A:
            wave = 1 + (.012 + .05 * max(0, .95 - z)) * math.sin(a * 9 + 1.3 * math.sin(a * 2)) * k
            rx = (tx + (hx - tx) * k ** .7 + fl) * wave + lift; ry = (thy + (hy - thy) * k ** .7 + fl * 1.05) * wave + lift; c = tcy + (cy - tcy) * k
            V.append((rx * math.sin(a), c - front * ry * math.cos(a), z + .012 * math.sin(a * 5) * t))
    C = np.array([v.co[:] for o in o_all if 'Body' in o.name or 'Legs' in o.name for v in o.data.vertices]); Ca = np.arctan2(C[:, 0], front * (cy - C[:, 1])); Cr = np.hypot(C[:, 0], C[:, 1] - cy)
    n = len(A); V = np.array(V); Va = np.arctan2(V[:, 0], front * (cy - V[:, 1])); Vr = np.hypot(V[:, 0], V[:, 1] - cy); need = Vr.copy()
    for i in range(len(V)):                        # nothing underneath may look through
        near = (np.abs(C[:, 2] - V[i, 2]) < .05) & (np.abs((Ca - Va[i] + np.pi) % (2 * np.pi) - np.pi) < .28); need[i] = max(Vr[i], (Cr[near].max() if near.any() else 0) + .014 + lift)
    G = need.reshape(rows, n)
    for _ in range(4): G = np.maximum(G, nd.gaussian_filter(G, (.7, 1), mode=('nearest', 'nearest' if apron else 'wrap')))
    if not apron: G[0] = G[0] - .030                # the waist is tucked in
    V[:, 0] = np.sin(Va) * G.ravel(); V[:, 1] = cy - front * np.cos(Va) * G.ravel()
    F = []
    for r in range(rows - 1):
        for i in range(n - (1 if apron else 0)):
            j = (i + 1) % n; q = (r * n + i, (r + 1) * n + i, (r + 1) * n + j, r * n + j); F.append(q if front > 0 else q[::-1])
    z = V[:, 2]; k = np.clip((.98 - z) / .55, 0, 1); back = np.clip(front * (V[:, 1] - cy) / .1, 0, 1); side = 1 / (1 + np.exp(-V[:, 0] / .045)); low = np.clip((.56 - z) / .36, 0, 1) * (.55 + .4 * back)
    up = np.clip((z - .93) / .08, 0, 1); leg = k * .86
    return new_mesh('apron' if apron else 'skirt', V, F, R['apron' if apron else 'skirt'], {'pelvis': (1 - leg) * (1 - up), 'spine_01': (1 - leg) * up, 'thigh_l': leg * side * (1 - low), 'thigh_r': leg * (1 - side) * (1 - low), 'calf_l': leg * side * low, 'calf_r': leg * (1 - side) * low})

def build(id, d):
    bpy.ops.wm.read_factory_settings(use_empty=True); IMGS.clear(); S = d['s']; objs = []
    arm = None; hidden = []
    for p in d['parts']:
        f = glob.glob(OUT + f'{S}_{p}.gltf') or glob.glob(OUT + f'*{p}.gltf'); ms, a = bring(f[0])
        for o in ms: o.name = p; freeze(o, d['size']); tag(o, [KIND[p.split('_')[0]] + (1 if p.endswith('Hood') else 2 if p == 'Ranger_Arms' else 0)] * len(o.data.polygons)); objs.append(o)
        if arm is None: arm = a
        elif a: hidden.append(a)
    clothes = list(objs)
    ms, a = bring(glob.glob(BODY + f'Superhero_{S}_FullBody.gltf')[0]); hidden.append(a)
    for o in ms:
        freeze(o, 0); nm = o.data.materials[0].name; tag(o, [R['eyes'] if 'Eye' in nm else R['brow'] if 'Hair' in nm else R['skin']] * len(o.data.polygons)); o.name = 'eyes' if 'Eye' in nm else 'brows' if 'Hair' in nm else 'skin'; objs.append(o)
    skin = next(o for o in objs if o.name == 'skin')
    headz = (arm.matrix_world @ arm.data.bones['Head'].head_local); front = 1 if np.mean([v.co.y for v in next(o for o in objs if o.name == 'eyes').data.vertices]) < headz.y else -1
    # Of the body only the head, the neck with a bit of chest, and bare forearms are needed (this body is broader than the clothes: the chest is pulled in under them)
    BO = {b.name: arm.matrix_world @ b.head_local for b in arm.data.bones}; neck = BO['neck_01'].z; bare = S == 'Male' and 'Peasant_Arms' in d['parts']
    elbow, wrist = abs(BO['lowerarm_l'].x), abs(BO['hand_l'].x); cuff = max(abs(v.co.x) for o in clothes if o.name == 'Peasant_Arms' for v in o.data.vertices) if bare else 9
    bm = bmesh.new(); bm.from_mesh(skin.data); bm.normal_update()
    for v in bm.verts: v.co -= v.normal * .016 * min(1, max(0, (neck + .02 - v.co.z) / .04)) if abs(v.co.x) < .3 else Vector()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces for c in [f.calc_center_median()] if not (c.z > neck - .14 and abs(c.x) < .085 + max(0, c.z - neck - .01) * 1.3 or bare and abs(c.x) > cuff - .05)], context='FACES')
    bvh = [BVHTree.FromPolygons([v.co[:] for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons]) for o in clothes if not o.name.endswith(('Hood', 'Feet', 'Legs'))]
    for v in bm.verts:             # skin never lies over the cloth
        if v.co.z > neck + .05 or abs(v.co.x) > .3: continue
        for w in (v.normal, Vector((0, -front, 0))):
            for t in bvh:
                h = t.ray_cast(v.co + w * .001, -w, .055)
                if h[0] is not None: v.co = h[0] - w * .010
    if bare:                       # the wrist goes into the cuff
        for v in bm.verts:
            if abs(v.co.x) > cuff - .06:
                k = .80 + .20 * min(1, max(0, (abs(v.co.x) - cuff) / .10)); ax = BO['lowerarm_l'].lerp(BO['hand_l'], min(1, max(0, (abs(v.co.x) - elbow) / (wrist - elbow)))); v.co.y = ax.y + (v.co.y - ax.y) * k; v.co.z = ax.z + (v.co.z - ax.z) * k
    bm.to_mesh(skin.data); bm.free()
    for h in d['hair']:
        ms, a = bring(glob.glob(HAIR + h + '.gltf')[0]); hidden.append(a)
        for o in ms: freeze(o, 0); tag(o, [R['hair']] * len(o.data.polygons)); o.name = h; objs.append(o)
    for o in objs:                 # the hood comes a little further over the forehead
        if o.name.endswith('Hood'):
            for v in o.data.vertices: k = min(1, max(0, (v.co.z - neck) / .1)); v.co.y -= front * .034 * k; v.co.z += .010 * k
            hb = BO['Head']; h = next(x for x in objs if x.name == d['hair'][0]); bm = bmesh.new(); bm.from_mesh(h.data)         # and under it only the hair at the forehead is left
            bmesh.ops.delete(bm, geom=[f for f in bm.faces for c in [f.calc_center_median()] if -front * (c.y - hb.y) < .055 or c.z > hb.z + .178], context='FACES'); bm.to_mesh(h.data); bm.free()
            bm = bmesh.new(); bm.from_mesh(skin.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces for c in [f.calc_center_median()] if c.z > hb.z + .165 or c.z > hb.z + .06 and -front * (c.y - hb.y) < .02], context='FACES'); bm.to_mesh(skin.data); bm.free()
    if d.get('longbeard'):
        o = next(o for o in objs if o.name == 'Hair_Beard'); zs = [v.co.z for v in o.data.vertices]; lo, hi = min(zs), max(zs)
        for v in o.data.vertices: k = max(0, 1 - (v.co.z - lo) / (.45 * (hi - lo))); v.co.z -= d['longbeard'] * k * 1.3; v.co.y -= front * .012 * k
    if d.get('cap'):
        ms, a = bring(glob.glob(HAIR + 'Hair_Buzzed.gltf')[0]); hidden.append(a); o = ms[0]; freeze(o, 0); o.name = 'cap'; ez = np.mean([v.co.z for v in next(x for x in objs if x.name == 'eyes').data.vertices]); brim = ez + .052
        bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update()
        for v in bm.verts: v.co += v.normal * .014; k = max(0, v.co.z - brim - .06); v.co.z += k * .28; v.co.y += front * k * .22
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < brim - .012 - front * (v.co.y - headz.y) * .28 * (1 if (v.co.y - headz.y) * front > 0 else .2)], context='VERTS'); bm.to_mesh(o.data); bm.free(); tag(o, [R['cap']] * len(o.data.polygons)); objs.append(o)
        P = np.array([v.co[:] for v in o.data.vertices if v.co.z < brim + .02]); cx, cy, rx, ry = 0, (P[:, 1].min() + P[:, 1].max()) / 2, np.abs(P[:, 0]).max(), (P[:, 1].max() - P[:, 1].min()) / 2; n, m = 30, 7; V = []; F = []
        for i in range(n):
            a = i / n * 2 * math.pi; y = cy + (ry + .002) * math.sin(a); tilt = -(y - cy) * front * .16
            for j in range(m):
                b = j / m * 2 * math.pi; k = .017 * (1 + .10 * math.sin(a * 15)); V.append(((rx + .001 + k * .8 * math.cos(b)) * math.cos(a), cy + (ry + .001 + k * .8 * math.cos(b)) * math.sin(a), brim + tilt + .004 + k * 1.25 * math.sin(b)))
                F.append((i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m))
        objs.append(new_mesh('brim', V, F, R['cap'], {'Head': [1] * len(V)}))
    if 'skirt' in d: objs.append(skirt(clothes, d['skirt'], False, front))
    if d.get('apron'): objs.append(skirt(clothes, d['skirt'], True, front))
    if 'skirt' in d:       # legs nobody sees under the skirt
        for o in objs:
            if 'Legs' in o.name or 'Peasant_Feet' == o.name:
                bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if d['skirt'] + .08 < f.calc_center_median().z < 1.0], context='FACES'); bm.to_mesh(o.data); bm.free()

    # paint of every face: its own picture, divided by the mean of its part, so only light and dark (and lips, cheeks) stay
    U = {}
    for o in objs:
        m = o.data; r = np.zeros(len(m.polygons), np.int32); m.attributes['region'].data.foreach_get('value', r); img = image_of(o) if m.materials else None; o['img'] = img.name if img else ''
        if not img: continue
        px = lin(pix(img)); uv = uvs(m); h, w = px.shape[:2]
        for p in m.polygons:
            c = uv[list(p.loop_indices)].mean(0) % 1; k = (img.name, int(r[p.index]), round(0)); U.setdefault(k, []).append((px[min(int(c[1] * h), h - 1), min(int(c[0] * w), w - 1)], p.area))
    MEAN = {k: np.average([x[0] for x in v], axis=0, weights=[x[1] + 1e-9 for x in v]) for k, v in U.items()}
    for o in objs:
        m = o.data; r = np.zeros(len(m.polygons), np.int32); m.attributes['region'].data.foreach_get('value', r); n = np.ones((len(r), 4), np.float32)
        for i in np.unique(r):
            k = (o['img'], int(i), 0); n[r == i, :3] = 1 if i == R['eyes'] or i >= 100 else .62 / np.maximum(MEAN[k], .004) if k in MEAN else .62
        a = m.attributes.new('norm', 'FLOAT_COLOR', 'FACE'); a.data.foreach_set('color', n.ravel())
        for u in list(m.uv_layers)[1:]: m.uv_layers.remove(u)
        m.uv_layers[0].name = 'old'; m.uv_layers.new(name='UVMap')
        for c in list(m.color_attributes):
            if c.name != 'norm': m.color_attributes.remove(c)
        mat = bpy.data.materials.new(o.name); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new
        out, em, at, mul, uvn = N('ShaderNodeOutputMaterial'), N('ShaderNodeEmission'), N('ShaderNodeAttribute'), N('ShaderNodeVectorMath'), N('ShaderNodeUVMap'); at.attribute_name = 'norm'; uvn.uv_map = 'old'; mul.operation = 'MULTIPLY'
        if o['img']: t = N('ShaderNodeTexImage'); t.image = bpy.data.images[o['img']]; L(uvn.outputs[0], t.inputs[0]); L(t.outputs[0], mul.inputs[0])
        else: mul.inputs[0].default_value = (1, 1, 1)
        L(at.outputs['Color'], mul.inputs[1]); L(mul.outputs[0], em.inputs[0]); L(em.outputs[0], out.inputs[0]); m.materials.clear(); m.materials.append(mat); em.name = 'EM'
        for x in list(o.modifiers): o.modifiers.remove(x)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = o.data.name = id
    bmesh_clean(o)

    # shape: a bigger head and hands, slimmer shoulders for the young man, then the right height
    B = {b.name: arm.matrix_world @ b.head_local for b in arm.data.bones}; gi = {g.index: g.name for g in o.vertex_groups}; hz = B['Head']
    def scale_part(names, c, s):
        for v in o.data.vertices:
            w = sum(g.weight for g in v.groups if gi[g.group] in names)
            if w > .02: v.co = v.co + (v.co - c) * (s - 1) * min(1, w)
    scale_part({'Head'}, Vector((0, hz.y, hz.z - .01)), d['head'])
    for sd in 'lr': scale_part({f'hand_{sd}'} | {n for n in B if n.endswith('_' + sd) and n.split('_')[0] in ('thumb', 'index', 'middle', 'ring', 'pinky')}, B[f'hand_{sd}'], d['hands'])
    if d.get('slim'):
        for v in o.data.vertices:
            w = sum(g.weight for g in v.groups if gi[g.group].split('_')[0] in ('spine', 'pelvis')); v.co.x *= 1 + (d['slim'] - 1) * min(1, w) * .5; v.co.y *= 1 + (d['slim'] - 1) * min(1, w) * .5

    # new picture space, light and dark baked into it
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); o.data.uv_layers.active = o.data.uv_layers['UVMap']
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0, area_weight=.4); bpy.ops.object.mode_set(mode='OBJECT')
    # faces and hands get more of the picture than boots
    m = o.data; bigger(o, hz.z)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.003, scale=True, rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
    N = 1024; sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1; sc.render.bake.margin = 6
    def bake(kind, samples=1):
        im = bpy.data.images.new('b' + kind, N, N, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'
        for mt in o.data.materials: n = mt.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; mt.node_tree.nodes.active = n
        sc.cycles.samples = samples; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type=kind); a = np.empty(N * N * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(N, N, 4)[..., :3]
    col = bake('EMIT'); ao = bake('AO', 24)[..., 0]
    for mt in o.data.materials:
        nt = mt.node_tree; geo = nt.nodes.new('ShaderNodeNewGeometry'); ad = nt.nodes.new('ShaderNodeVectorMath'); ad.inputs[1].default_value = (2, 2, 2); nt.links.new(geo.outputs['Position'], ad.inputs[0]); nt.links.new(ad.outputs[0], nt.nodes['EM'].inputs[0])
    pos = bake('EMIT') - 2
    for mt in o.data.materials:
        nt = mt.node_tree; at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'region'; nt.links.new(at.outputs['Fac'], nt.nodes['EM'].inputs[0])
    reg = np.round(bake('EMIT')[..., 0]).astype(int)
    sets = []
    for v in ('', '_2', '_3'):
        for mt in o.data.materials:
            nt = mt.node_tree; t = next((n for n in nt.nodes if n.type == 'TEX_IMAGE' and n.image and 'BaseColor' in n.image.name and n.outputs[0].links), None); kind = 'Peasant' if mt.name.startswith('Peasant') else 'Ranger' if mt.name.startswith('Ranger') else None
            if kind and t: f = glob.glob(os.path.join(PACKS, 'Modular*/*/Textures/'))[0] + f'{kind}/T_{kind}{v}_BaseColor.png'; t.image = bpy.data.images.load(f, check_existing=True); nt.links.new(t.outputs[0], nt.nodes['EM'].inputs[0])
        sets.append(srgb(np.clip(bake('EMIT'), 0, 1)) * 255)
    paint(id, d, col, ao, pos, reg, B, front, np.concatenate(sets, -1))
    # ready to go out
    k = d['tall'] / (max(v.co.z for v in m.vertices)); m.uv_layers.remove(m.uv_layers['old'])
    m.attributes.remove(m.attributes['region']); m.attributes.remove(m.attributes['norm'])
    m.materials.clear(); mt = bpy.data.materials.new('cloth'); m.materials.append(mt)
    for p in m.polygons: p.material_index = 0
    for h in hidden: bpy.data.objects.remove(h, do_unlink=True)
    arm.name = 'rig'; o.parent = arm; mod = o.modifiers.new('rig', 'ARMATURE'); mod.object = arm
    for x in list(bpy.data.objects):
        if x not in (o, arm): bpy.data.objects.remove(x, do_unlink=True)
    bpy.ops.object.select_all(action='SELECT'); arm['tall'] = k
    bpy.ops.export_scene.gltf(filepath=f'{RAW}/{id}.glb', export_format='GLB', export_animations=False, export_image_format='NONE', export_yup=True, export_extras=True, export_morph=False, use_selection=True)
    print('BUILT', id, 'tris', sum(len(p.vertices) - 2 for p in m.polygons), 'grow', round(k, 3), 'front', front, flush=True)

def bmesh_clean(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(o.data); bm.free()
def bigger(o, hz):
    m = o.data; r = np.zeros(len(m.polygons), np.int32); m.attributes['region'].data.foreach_get('value', r); uv = m.uv_layers['UVMap'].data
    a = np.zeros(len(uv) * 2, np.float32); uv.foreach_get('uv', a); a = a.reshape(-1, 2)
    par = list(range(len(m.polygons))); key = {}
    def find(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    for p in m.polygons:
        for l in p.loop_indices:
            k = (m.loops[l].vertex_index, round(float(a[l, 0]), 5), round(float(a[l, 1]), 5)); q = key.setdefault(k, p.index); par[find(p.index)] = find(q)
    isl = {}
    for p in m.polygons: isl.setdefault(find(p.index), []).append(p)
    for ps in isl.values():
        s = {R['skin']: 1.75, R['eyes']: 2.2, R['brow']: .8, R['hair']: .8, R['dark']: .8, R['skirt']: .8}.get(int(r[ps[0].index]), 1); c = np.mean([m.vertices[ps[0].vertices[0]].co.z])
        if int(r[ps[0].index]) == R['skin'] and c < hz - .05: s = 1
        L = [l for p in ps for l in p.loop_indices]; a[L] *= s
    uv.foreach_set('uv', a.ravel())

def paint(id, d, col, ao, pos, reg, B, front, C9):
    full = col.sum(2) > 0; idx = nd.distance_transform_edt(~full, return_distances=False, return_indices=True); col, ao, pos, reg, C9 = (x[idx[0], idx[1]] for x in (col, ao, pos, reg, C9))
    ok = np.isin(reg, list(R.values()) + [k + m for k in KIND.values() for m in (0, 1, 2)]) & (np.abs(reg - nd.median_filter(reg, 3)) == 0); i2 = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); reg = reg[i2[0], i2[1]]     # mixed spots at the edges
    face = reg.copy()
    for kind, k in KIND.items():
        for more in (0, 1, 2):
            t = face == k + more
            if t.any(): reg[t] = parts(kind, more, C9[t])
    cl = face >= 100; vote = np.stack([nd.uniform_filter(((reg == i) & cl).astype(np.float32), 7) for i in range(14)]); reg = np.where(cl, vote.argmax(0), reg)      # no specks
    for i in np.unique(reg[cl]): t = cl & (reg == i) & full; m = col[t].mean(0) if t.any() else 1; t = cl & (reg == i); col[t] = col[t] / np.maximum(m, .004) * .62
    parts_img = reg.copy()
    soft = np.stack([nd.gaussian_filter(col[..., i], 1.0) for i in range(3)], -1); cloth_ = ~np.isin(reg, [R['skin'], R['eyes']]); col = np.where(cloth_[..., None], soft, col)
    g = col.mean(2, keepdims=True); lum = np.clip(g / .62, .02, 4); fac = np.where(np.isin(reg, [R['skin'], R['eyes']])[..., None], 1, lum ** .25)       # folds a little clearer
    col = np.where(np.isin(reg, [R['skin'], R['eyes']])[..., None], col, g * fac)                # clothes and hair: light and dark only
    x, y, z = pos[..., 0], pos[..., 1] * -front, pos[..., 2]; H = B['Head']; hx, hy, hz = x, y - H.y * -front, z - H.z; s = d['head']; hx, hy, hz = hx / s, hy / s, hz / s
    sk = reg == R['skin']; head = sk & (z > H.z - .02)
    if id == 'oldwoman': t = reg == R['hair']; col[t] *= (1 - .30 * (.5 + .5 * np.sin(hx[t] * 420 + 9 * np.sin(hz[t] * 30))) ** 2)[:, None]
    if d.get('stripes'): t = reg == R['shirt']; col[t] *= np.where(((z[t] / .062) % 1) < .42, .42, 1.12)[:, None]
    if d.get('old') and head.any():
        L = np.ones_like(x); ax = np.abs(hx)
        for zz in (.158, .172, .186): L -= .26 * np.exp(-((hz - zz - .004 * np.cos(hx * 60)) / .0022) ** 2) * (ax < .042) * (hy > .05)          # forehead
        for k in (-.5, 0, .5): u = ax - .050; L -= .3 * np.exp(-((hz - .118 - k * u * 1.3) / .0018) ** 2) * np.clip(u / .006, 0, 1) * np.clip((.075 - ax) / .01, 0, 1)      # corners of the eyes
        L -= .34 * np.exp(-((ax - (.017 + (.088 - hz) * .42)) / .0030) ** 2) * ((hz > .034) & (hz < .088)) * (hy > .05)                             # nose to mouth
        L -= .22 * np.exp(-((hz - .099 + ax * .1) / .0035) ** 2) * ((ax > .017) & (ax < .043)) * (hy > .05)                                        # bags under the eyes
        col = np.where(head[..., None], col * nd.gaussian_filter(np.clip(L, .4, 1), .7)[..., None], col)
    if id == 'man': b = head & (hz < .075) & (hy > .0); col[b] *= np.array([.86, .88, .92])
    boots = (z < .42); dirt = np.clip(1 - z / .16, 0, 1) * .22; col *= (1 - dirt * ~np.isin(reg, [R['eyes']]))[..., None]                                 # nobody has clean boots
    if 'skirt' in d: t = np.isin(reg, [R['skirt'], R['apron']]); hem = np.clip((d['skirt'] + .10 - z) / .10, 0, 1); a = np.arctan2(x, y); fold = np.sin(a * 9 + 1.3 * np.sin(a * 2)); col[t] *= (1 + (.05 + .17 * np.clip((1.0 - z[t]) / .5, 0, 1)) * np.sign(fold[t]) * np.abs(fold[t]) ** .6)[:, None]; col = np.where(t[..., None], col * (1 - .30 * hem[..., None]), col)
    A = np.clip(ao / np.percentile(ao, 88), 0, 1) ** .8; A = np.where(reg == R['eyes'], .55 + .45 * A, .34 + .66 * A); A = np.where(sk, .5 + .5 * A, A); col = col * A[..., None]
    img = (np.clip(srgb(np.clip(col, 0, 1)), 0, 1) * 255 + .5).astype(np.uint8)[::-1]; Image.fromarray(img).save(f'{RAW}/{id}.png'); Image.fromarray(parts_img.astype(np.uint8)[::-1]).save(f'{RAW}/{id}_parts.png')

for id, d in FOLK.items():
    if not ONLY or id in ONLY: build(id, d)
