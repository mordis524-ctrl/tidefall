# THE HAULER'S THIRD RIG (Jan 1, 2027, the owner: "His back is only one bone now, which makes him stiff"): the same sculpt as hauler2.py with a back of three bones, a neck and a bone for the chair.
#   python3 tools/atelier/raiders/hauler3.py <Hauler_v2.glb> <assets/models/blender/crew/hauler.glb, the first body with its clips> <out.glb> <hands.json>      needs: pip install bpy
#   then tools/atelier/raiders/hauler_moves.py puts the Mutant motions and the carrying into <out.glb>, then foePack.mjs. All of it in one go: docs/RAIDERS.md "The third rig".
# Bones keep their old names (Spine = the lowest of the three), so the brain, mould.js and the fight moves of the first body go on working. hands.json = around what each finger bends.
import bpy, sys, math, json, numpy as np
from collections import defaultdict
from mathutils import Matrix, Quaternion, Vector
from mathutils.kdtree import KDTree
SRC, OLD, OUT, HANDS = sys.argv[1:5]; V = Vector; rad = math.radians; X, Y, Z = V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))
soft = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0., min(1., (x - a) / (b - a)))) if a != b else float(x > a)
BIG = 2.75 / 2.285          # how much taller than the first body
# joints in meters, his left side (+x). He looks along -y
SHO, ELB, WRI, KNU = V((.42, 0, 2.14)), V((.80, -.015, 1.79)), V((1.145, -.06, 1.475)), V((1.235, -.11, 1.335))
JOINT = { 'Root': (None, (0, 0, 1.24)), 'Hips': ('Root', (0, 0, 1.24)), 'Spine': ('Hips', (0, 0, 1.37)), 'Spine1': ('Spine', (0, 0, 1.60)), 'Spine2': ('Spine1', (0, 0, 1.84)), 'Chair': ('Spine1', (0, .28, 1.60)), 'Neck': ('Spine2', (0, .01, 2.20)), 'Head': ('Neck', (0, -.02, 2.33)) }
for s in (1, -1):
    m = lambda v: (v[0] * s, v[1], v[2])
    JOINT.update({ f'Clav{s}': ('Spine2', m((.14, 0, 2.14))), f'Arm{s}': (f'Clav{s}', m(SHO)), f'Fore{s}': (f'Arm{s}', m(ELB)), f'Hand{s}': (f'Fore{s}', m(WRI)),
        f'Thigh{s}': ('Hips', m((.23, 0, 1.24))), f'Shin{s}': (f'Thigh{s}', m((.30, -.01, .70))), f'Foot{s}': (f'Shin{s}', m((.31, 0, .15))), f'TailF{s}': ('Hips', m((.20, -.24, 1.36))), f'TailB{s}': ('Hips', m((.22, .22, 1.36))) })
# the arm brought down from the sculptor's pose: how far out it hangs, and how far the elbow bends in and forward
HANG = { 'arm': (27, 4), 'fore': (14, 14) }          # degrees out to the side, degrees forward
def aim(out, fwd, s): return (V((math.sin(rad(out)) * s, -math.sin(rad(fwd)), -math.cos(rad(out)) * math.cos(rad(fwd))))).normalized()

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = 24
bpy.ops.import_scene.gltf(filepath=OLD); old = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); clips = list(bpy.data.actions); gone = [o for o in bpy.data.objects if o is not old]
for o in gone: bpy.data.objects.remove(o)
old.name = 'First'; mine = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=SRC); parts = [o for o in bpy.data.objects if o not in mine and o.type == 'MESH']

# ---------- the loose parts of the body ----------
def loose(o):
    me = o.data; par = list(range(len(me.vertices))); seen = {}
    def f(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for v in me.vertices: par[v.index] = seen.setdefault(tuple(round(x, 4) for x in v.co), v.index)
    for e in me.edges:
        a, b = f(e.vertices[0]), f(e.vertices[1])
        if a != b: par[a] = b
    g = defaultdict(list)
    for v in me.vertices: g[f(v.index)].append(v.index)
    return list(g.values())
body = next(o for o in parts if o.name.startswith('Body')); co = np.array([v.co for v in body.data.vertices]); W = [None] * len(co); fingers = { 1: [], -1: [] }; small = []
def give(vs, fn):
    for i in vs: W[i] = fn(co[i])
def sleeve(c):
    s = 1 if c[0] > 0 else -1; p = V((abs(c[0]), c[1], c[2])); d = (WRI - SHO); t = (p - SHO).dot(d) / d.length_squared; k = soft(.37, .66, t); return { f'Arm{s}': 1 - k, f'Fore{s}': k }
def back(z):          # how much of a point as high as this goes with each bone of his back
    a, b, d = soft(1.28, 1.45, z), soft(1.50, 1.72, z), soft(1.74, 1.96, z); return { 'Hips': 1 - a, 'Spine': a * (1 - b), 'Spine1': a * b * (1 - d), 'Spine2': a * b * d }
def coat(c):
    s = c[0]; r = soft(-.05, .05, s); up = soft(1.28, 1.45, c[2]); low = 1 - soft(1.12, 1.36, c[2]); b = soft(-.12, .12, c[1]); w = defaultdict(float)
    cl = .55 * soft(.24, .42, abs(s)) * soft(1.80, 2.05, c[2]); B = back(c[2]); [w.__setitem__(n, B[n] * (1 - cl)) for n in ('Spine', 'Spine1', 'Spine2')]; w['Clav1' if s > 0 else 'Clav-1'] += up * cl; w['Hips'] = (1 - up) * (1 - low)
    for q, k in ((1, r), (-1, 1 - r)): w[f'TailF{q}'] += (1 - up) * low * k * (1 - b); w[f'TailB{q}'] += (1 - up) * low * k * b
    return w
def trunk(c): return back(c[2])
def leg(c):
    s = 1 if c[0] > 0 else -1; h = soft(1.10, 1.30, c[2]); k = soft(.60, .80, c[2]); mid = soft(0, .07, abs(c[0])); th = (1 - h) * k; return { 'Hips': h, f'Thigh{s}': th * (.5 + .5 * mid), f'Thigh{-s}': th * (.5 - .5 * mid), f'Shin{s}': (1 - h) * (1 - k) }
def boot(c): s = 1 if c[0] > 0 else -1; k = soft(.13, .27, c[2]); return { f'Shin{s}': k, f'Foot{s}': 1 - k }
for vs in loose(body):
    c = co[vs]; lo, hi = c.min(0), c.max(0); mid = (lo + hi) / 2; n = len(vs); s = 1 if mid[0] > 0 else -1; ax = abs(mid[0]); size = float(max(hi - lo))
    if ax > 1.12 and lo[2] < 1.16 and size > .2: fingers[s].append(vs)          # four fingers
    elif ax > 1.12 and 1.20 < lo[2] < 1.25 and size > .2: fingers[s].insert(0, vs)          # the thumb
    elif ax > 1.10 and size > .28 and n > 200 and lo[2] < 1.30: give(vs, lambda c, s=s: { f'Hand{s}': 1 })
    elif ax > .6 and size > .25: give(vs, sleeve)
    elif hi[2] < .70: give(vs, boot if hi[2] < .60 else (lambda c, s=s: { f'Shin{s}': 1 }))
    elif lo[2] < .56 and hi[2] > 1.3: give(vs, leg)
    elif lo[2] < .80 and hi[2] > 2.3: give(vs, coat)
    elif lo[2] > 2.27 and ax < .25 or lo[2] > 2.38 and ax < .2: give(vs, lambda c: { 'Head': 1 })          # head, hair, eyes, brows
    elif 2.1 < lo[2] < 2.2 and ax < .02 and hi[1] > .05 and hi[2] > 2.47: give(vs, lambda c: (lambda k, n: { 'Head': k, 'Neck': (1 - k) * n, 'Spine2': (1 - k) * (1 - n) })(soft(2.28, 2.42, c[2]), soft(2.14, 2.26, c[2])))          # the neck
    elif size > .3 or n > 120 and mid[2] > 1.7 and ax < .4: give(vs, trunk)
    else: small.append(vs)
print('fingers', [len(v) for v in fingers.values()], 'small parts', len(small)); assert all(len(v) == 5 for v in fingers.values())
# fingers: two joints each, found along the finger itself. The curl turns around the hand's own width
CURL, FOLD = {}, {}          # FOLD: a closing fist lays the thumb down beside the fingers
for s in (1, -1):
    fs = fingers[s]; four = sorted(fs[1:], key=lambda vs: co[vs][:, 1].mean())
    for name, vs in [('Thumb', fs[0])] + list(zip(('Index', 'Middle', 'Ring', 'Small'), four)):
        c = co[vs]; m = c.mean(0); d = np.linalg.svd(c - m)[2][0]; d = d if (d[2] < 0) else -d; t = (c - m) @ d; a, b = t.min(), t.max(); base, joint = m + d * (a + .02), m + d * (a + (b - a) * .47)
        A, B = f'{name}{s}', f'{name}Tip{s}'; JOINT[A] = (f'Hand{s}', tuple(base)); JOINT[B] = (A, tuple(joint)); L = b - a
        for i, q in zip(vs, t): k = soft(a + L * .37, a + L * .57, q); W[i] = { A: 1 - k, B: k }
        if name == 'Thumb': FOLD[s] = V(d).cross(V(((KNU - WRI).x * s, (KNU - WRI).y, (KNU - WRI).z))).normalized()
        CURL[A] = CURL[B] = (V((0, 1, 0)) - V(d) * V((0, 1, 0)).dot(V(d))).normalized() * s
done = [i for i in range(len(co)) if W[i]]; tree = KDTree(len(done)); [tree.insert(co[i], i) for i in done]; tree.balance()
def near(c): return W[tree.find(c)[1]]
for vs in small: w = near(co[vs].mean(0)); give(vs, lambda c: w)          # buttons, nails: as stiff as they are, on whatever they sit
def weigh(o, w):
    o.vertex_groups.clear(); g = {}
    for i, d in enumerate(w):
        q = sorted(((k, x) for k, x in d.items() if x > .004), key=lambda a: -a[1])[:4]; t = sum(x for _, x in q)
        for k, x in q: g.setdefault(k, o.vertex_groups.get(k) or o.vertex_groups.new(name=k)).add([i], x / t, 'REPLACE')
weigh(body, W)
for o in parts:
    if o is body: continue
    c = np.array([v.co for v in o.data.vertices]); w = [{ 'Chair': 1 }] * len(c)
    if o.name.startswith('Barnacles'):
        w = list(w)
        for vs in loose(o): q = near(c[vs].mean(0)); [w.__setitem__(i, q) for i in vs]
    if o.name.startswith('Rope'):          # round his belly it bends with him, behind him it holds the chair
        def tied(p): k = soft(.06, .27, p[1]); q = { n: x * (1 - k) for n, x in back(max(1.46, p[2])).items() }; q['Chair'] = k; return q
        w = [tied(p) for p in c]
    weigh(o, w)

# ---------- the skeleton: every bone looks straight up, so none has a turn of its own ----------
ad = bpy.data.armatures.new('Hauler'); arm = bpy.data.objects.new('Hauler', ad); sc.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
for n, (p, at) in JOINT.items(): b = ad.edit_bones.new(n); b.head = at; b.tail = V(at) + Z * (.05 if 'T' == n[0] or n[0] in 'IMRS' and n[:2] not in ('Sp', 'Sh') else .15); b.roll = 0; b.use_connect = False
for n, (p, at) in JOINT.items():
    if p: ad.edit_bones[n].parent = ad.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT')
for o in parts: o.select_set(True)
bpy.context.view_layer.objects.active = body; bpy.ops.object.join(); body.name = body.data.name = 'Body'; body.parent = arm; body.modifiers.new('Rig', 'ARMATURE').object = arm
for m in body.data.materials:          # the game paints flat colors with its own light: only the color sheet is used
    m.name = 'crew_hauler2'; p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); 
    for k in ('Normal', 'Roughness', 'Metallic'):
        for l in list(p.inputs[k].links): m.node_tree.links.remove(l)
    p.inputs['Metallic'].default_value = 0; p.inputs['Roughness'].default_value = .8

# ---------- the moves ----------
R = { b.name: b.matrix_local.to_3x3() for b in ad.bones }; RO = { b.name: b.matrix_local.to_3x3() for b in old.data.bones }; order = list(JOINT); oldB = old.pose.bones; ob = { b.name.split('.')[0]: b for b in oldB }
rest = lambda n: ad.bones[n].head_local.copy()
D = {}
for s in (1, -1):
    a = (rest(f'Fore{s}') - rest(f'Arm{s}')).normalized().rotation_difference(aim(*HANG['arm'], s)); f = (rest(f'Hand{s}') - rest(f'Fore{s}')).normalized().rotation_difference(aim(*HANG['fore'], s)); D[f'Arm{s}'] = a; D[f'Fore{s}'] = D[f'Hand{s}'] = f
def play(o, act):
    o.animation_data_create(); o.animation_data.action = act
    if act.slots and not o.animation_data.action_slot: o.animation_data.action_slot = act.slots[0]
def turned(n): return (ob[n].matrix.to_3x3() @ RO[ob[n].name].inverted()).to_quaternion()          # how the first body's bone is turned in the room
def pitch(q): v = q @ V((0, 0, -1)); return math.atan2(v.y, -v.z)
drop = lambda k: .54 * (1 - math.cos(k)) + .55 * (1 - math.cos(.75 * k))
def deep(T, h):          # THE SLAM: his fists really go down to the ground now. h = 0..1
    k = -pitch(T['Thigh1']); e = rad(26) * h
    for s in (1, -1):
        T[f'Thigh{s}'] = Quaternion(X, -e) @ T[f'Thigh{s}']; T[f'Shin{s}'] = Quaternion(X, .75 * e) @ T[f'Shin{s}']
        for n in ('Arm', 'Fore', 'Hand', 'Fingers'): T[f'{n}{s}'] = Quaternion(X, rad(22) * h) @ T[f'{n}{s}']
    T['Spine'] = Quaternion(X, rad(20) * h) @ T['Spine']; return V((0, 0, drop(k) - drop(k + e)))
def frame(name, u):
    T = { n: turned(n) for n in ob }; low = deep(T, soft(.50, .57, u) * (1 - soft(.78, 1, u))) if name == 'attack' else None; G = { n: T[n] for n in ('Root', 'Hips', 'Spine', 'Head') }
    # the first body bent at one place only. Now the bend goes up his back bit by bit, a little further at the top, and his head stays as it was
    bow = T['Hips'].inverted() @ T['Spine']; bow = bow if bow.w >= 0 else -bow; part = lambda k: T['Hips'] @ Quaternion().slerp(bow, k) if k <= 1 else T['Hips'] @ bow @ Quaternion().slerp(bow, k - 1)
    G['Spine'], G['Spine1'], G['Spine2'] = part(.45), part(.85), part(1.12); G['Chair'] = G['Spine1']; G['Neck'] = G['Spine2'].slerp(G['Head'], .5)
    for s in (1, -1):
        for n in ('Thigh', 'Shin', 'Foot'): G[f'{n}{s}'] = T[f'{n}{s}']
        for n in ('Arm', 'Fore', 'Hand'): G[f'{n}{s}'] = T[f'{n}{s}'] @ D[f'{n}{s}']
        v = (T['Spine'].inverted() @ G[f'Arm{s}']) @ (rest(f'Fore{s}') - rest(f'Arm{s}')).normalized(); G[f'Clav{s}'] = T['Spine'] @ Quaternion(Y, -s * rad(24) * soft(-.1, .9, v.z))          # a raised arm takes the shoulder along
        th = pitch(T['Hips'].inverted() @ T[f'Thigh{s}']); tl = pitch(T['Hips'].inverted() @ T[f'Tail{s}']) * .5
        G[f'TailF{s}'] = T['Hips'] @ Quaternion(X, min(0, th) * .92 + min(tl, 0)); G[f'TailB{s}'] = T['Hips'] @ Quaternion(X, max(0, th) * .8 + max(tl, 0))
        fist = min(1, (T[f'Hand{s}'].inverted() @ T[f'Fingers{s}']).angle / rad(55)); fist = min(1, fist if fist < 6 else 0)
        for n, r, k in (('Index', 14, 66), ('Middle', 17, 70), ('Ring', 20, 72), ('Small', 23, 74), ('Thumb', 6, 14)): G[f'{n}{s}'] = G[f'Hand{s}'] @ (Quaternion(FOLD[s], rad(48) * fist) if n == 'Thumb' else Quaternion()) @ Quaternion(CURL[f'{n}{s}'], rad(r + (k - r) * fist)); G[f'{n}Tip{s}'] = G[f'{n}{s}'] @ Quaternion(CURL[f'{n}{s}'], rad(r * 1.2 + ((46 if n == 'Thumb' else k * 1.2) - r * 1.2) * fist))
    P = {}
    for n in order: p = JOINT[n][0]; q = (G[p].inverted() @ G[n]) if p else G[n]; P[n] = (R[n].inverted() @ q.to_matrix() @ R[n]).to_quaternion()
    L = {}
    for n in ('Root', 'Hips'): L[n] = ob[n].location * BIG
    if low: L['Hips'] = L['Hips'] + R['Hips'].inverted() @ low
    return P, L
made = []
for act in clips:
    name = act.name.split('|')[-1].split('.')[0]; a, b = act.frame_range; play(old, act); F = []
    for i in range(int(round(b - a)) + 1): sc.frame_set(int(a) + i); bpy.context.view_layer.update(); F.append(frame(name, i / max(1, b - a)))
    new = bpy.data.actions.new(name + '_2'); new.use_fake_user = True; arm.animation_data_create(); arm.animation_data.action = new; last = {}
    for i, (P, L) in enumerate(F):
        for n, q in P.items():
            pb = arm.pose.bones[n]; pb.rotation_mode = 'QUATERNION'
            if n in last and last[n].dot(q) < 0: q.negate()
            last[n] = q; pb.rotation_quaternion = q; pb.keyframe_insert('rotation_quaternion', frame=i + 1)
            if n in L: pb.location = L[n]; pb.keyframe_insert('location', frame=i + 1)
    made.append((new, name))
bpy.data.objects.remove(old)
for c in clips: bpy.data.actions.remove(c)
for n, name in made: n.name = name
arm.animation_data.action = None
for b in arm.pose.bones: b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0)
json.dump({ 'curl': { n: list(v) for n, v in CURL.items() }, 'fold': { str(s): list(v) for s, v in FOLD.items() } }, open(HANDS, 'w'))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animation_mode='ACTIONS', export_animations=True, export_yup=True, export_skins=True, export_def_bones=False, export_optimize_animation_size=True, export_frame_step=2, export_image_format='AUTO')
print('bones', len(ad.bones), 'clips', [n for _, n in made])
