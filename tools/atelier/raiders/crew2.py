# SECOND BODIES FOR THE TABLE BOY, THE COOK AND THE HARPOONER (ChatGPT's sculpts of Dec 30, branch `originals`, raiders/<Name>_v2.glb): mended, painted for the game, a new skeleton, all moves of the first bodies carried over.
#   python3 tools/atelier/raiders/crew2.py <TableBoy|Cook|Harpooner> <Name_v2.glb> <assets/models/blender/crew/<name>.glb, the first body with its clips> <out.glb>      needs: pip install bpy
#   then: KIT=<folder with @gltf-transform> LESS=... ERROR=... node tools/land/foePack.mjs <out.glb> assets/models/blender/crew/<name>2.glb          (numbers: docs/RAIDERS.md)
# Same idea as hauler2.py: every move is read as "how is this bone turned in the room". D brings the sculptor's spread arm to where the first body's arm rested, first of all.
# A hand that holds something is closed for good in the mesh and has no finger bones. A free hand has ten.
import bpy, bmesh, sys, math, os, numpy as np
from mathutils import Matrix, Quaternion, Vector
from mathutils.bvhtree import BVHTree
WHO, SRC, OLD, OUT = sys.argv[1:5]; V = Vector; rad = math.radians; X, Y, Z = V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1)); BOY, COOK, HARP = (WHO == n for n in ('TableBoy', 'Cook', 'Harpooner'))
soft = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0., min(1., (x - a) / (b - a)))); mix = lambda a, b, k: a + (b - a) * k; bell = lambda x, s: math.exp(-(x / s) ** 2)
# joints in meters, his left side (+x). He looks along -y.   hips, chest, head, shoulder, wrist, thigh, knee, foot · out = how far a free arm hangs from the body (degrees)
C = { 'TableBoy': dict(hips=.86, spine=.95, head=(0, -.02, 1.52), clav=(.06, 0, 1.35), sho=(.160, 0, 1.345), wri=(.500, 0, .985), thigh=(.078, 0, .86), shin=(.085, -.01, .47), foot=(.105, 0, .09), grip=(1,), out=13),
      'Cook': dict(hips=.76, spine=.92, head=(0, -.05, 1.56), clav=(.16, 0, 1.40), sho=(.315, 0, 1.385), wri=(.690, 0, .965), thigh=(.17, 0, .76), shin=(.185, -.01, .43), foot=(.20, 0, .09), grip=(1, -1), out=27),
      'Harpooner': dict(hips=1.03, spine=1.14, head=(0, -.02, 1.81), clav=(.07, 0, 1.65), sho=(.185, 0, 1.635), wri=(.612, 0, 1.225), thigh=(.10, 0, 1.03), shin=(.115, -.01, .56), foot=(.12, 0, .10), grip=(1,), out=19) }[WHO]
SHO, WRI = V(C['sho']), V(C['wri']); ELB = SHO.lerp(WRI, .5); AX = (WRI - SHO).normalized(); LEN = (WRI - SHO).length
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = 24

# ---------- the first body: its skeleton, its clips, how it held its things ----------
bpy.ops.import_scene.gltf(filepath=OLD); old = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); clips = list(bpy.data.actions); old.data.pose_position = 'REST'; bpy.context.view_layer.update()
def heldLike(name, bone):          # the way a thing lay in the hand: along the handle, and to which side its blade stands
    o = bpy.data.objects[name]; q = np.array([list(o.matrix_world @ v.co) for v in o.data.vertices]); m = q.mean(0); A = np.linalg.svd(q - m)[2]; p = V(A[0]); h = old.data.bones[bone].head_local; far = q[np.argmax([(V(c) - h).length for c in q])]
    if (V(far) - h).dot(p) < 0: p = -p
    t = (q - m) @ np.array(p); tip = q[t > t.max() * .35]; e = V(tip.mean(0)) - h; e = e - p * e.dot(p); e = V(A[1]) if name == 'Fork' or e.length < .02 else e.normalized(); return p, e
HELD = heldLike('Fork', 'Hand1') if BOY else heldLike('Cleaver', 'Hand-1') if COOK else (Z.copy(), V((0, -1, 0))); print('held', [[round(x, 2) for x in v] for v in HELD])
for o in [o for o in bpy.data.objects if o is not old]: bpy.data.objects.remove(o)
old.data.pose_position = 'POSE'; old.name = 'First'; OB = { b.name.split('.')[0]: b.head_local.copy() for b in old.data.bones }

# ---------- the sculpt, taken apart ----------
mine = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=SRC); got = [o for o in bpy.data.objects if o not in mine and o.type == 'MESH']; PROPS = ('CarvingFork', 'Cleaver', 'Sack', 'Harpoon', 'RopeCoil'); props = {}
def pick(*os_):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in os_]; bpy.context.view_layer.objects.active = os_[0]
def weld(o):
    pick(o)
    if o.data.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
class Part:          # one loose piece
    def __init__(s, o, of): s.o, s.of = o, of; s.see()
    def see(s): s.co = np.array([v.co for v in s.o.data.vertices]); s.lo, s.hi = s.co.min(0), s.co.max(0); s.mid = (s.lo + s.hi) / 2; s.size = float((s.hi - s.lo).max()); s.s = 1 if s.mid[0] > 0 else -1; s.ax = abs(s.mid[0]); s.n = len(s.co)
    def move(s, fn):
        for v in s.o.data.vertices: v.co = fn(v.co.copy())
        s.see()
    def smooth(s, level=1): pick(s.o); m = s.o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = level; bpy.ops.object.modifier_apply(modifier='s'); s.see()
P = []
for o in got:
    of = o.name.split('.')[0]
    if of in PROPS: weld(o); o.location = (0, 0, 0); props[of] = o; continue
    weld(o); pick(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT'); P += [Part(q, of) for q in bpy.context.selected_objects]
flip = lambda c, s: V((c.x * s, c.y, c.z))
def along(c): p = V((abs(c[0]), c[1], c[2])); return (p - SHO).dot(AX)
hand0 = [p for p in P if p.of == 'Body' and p.ax > WRI.x - .03 and p.size < .2 and p.hi[2] < WRI.z + .06]; HANDS = {}
for s in (1, -1): q = sorted((p for p in hand0 if p.s == s), key=lambda p: -p.o.data.vertices.__len__()); palm = max(q, key=lambda p: float(np.prod(p.hi - p.lo))); f = [p for p in q if p is not palm]; HANDS[s] = (palm, f); assert len(f) == 5, len(f)
inHand = { id(p) for a, f in HANDS.values() for p in [a, *f] }
nearly = ELB.lerp(WRI, .62); fore = { s: min((p for p in P if p.of == 'Body' and p.s == s and id(p) not in inHand and p.ax > .3 and p.n < 200), key=lambda p: (V((abs(p.mid[0]), p.mid[1], p.mid[2])) - nearly).length) for s in (1, -1) }
head = lambda p: p.lo[2] > C['head'][2] - (.07 if COOK else .06) and p.ax < .2 and p.of in ('Body', 'Hair') or p.of == 'Hair'

# ---------- mending ----------
if BOY:          # he starved: thin arms and legs, a narrow chest, hollow cheeks. The sculpt was a healthy young man
    S0, W0 = V((.18, 0, 1.345)), V((.525, 0, .97)); A0 = (W0 - S0).normalized()
    def thin(p):
        def f(c):
            s = 1 if c.x > 0 else -1; q = V((abs(c.x), c.y, c.z)); t = (q - S0).dot(A0); arm = p.of in ('Body', 'Barnacles') and p.ax > .2 and p.size < .6 and p.mid[2] > .7
            if arm: foot = S0 + A0 * t; k = 1 - .20 * soft(.02, .16, t); k = mix(k, .97, soft(.40, .47, t)); q = foot + (q - foot) * k; q.x -= .022; return V((q.x * s, q.y, q.z))
            z = c.z; body = soft(.80, .95, z) * (1 - soft(1.44, 1.50, z)); wide = p.of == 'Cape'; c.x *= 1 - (.08 if wide else .14) * body; c.y *= 1 - (.0 if wide else .10) * body
            if p.of == 'Body' and p.hi[2] < 1. and z < .95: mx = .088 * s; k = .17 * soft(.33, .42, z) * (1 - soft(.84, .95, z)); c.x = mx + (c.x - mx) * (1 - k); c.y *= 1 - k
            if p.of == 'Body' and p.lo[2] < 1. and p.hi[2] > 1.5: k = .20 * soft(1.36, 1.46, z); c.x *= 1 - k; c.y = -.02 + (c.y + .02) * (1 - k)          # the neck
            return c
        return f
    for p in P: p.move(thin(p))
    skull = max((p for p in P if head(p) and p.of == 'Body'), key=lambda p: p.n)
    def starve(c): a = abs(c.x); h = bell(c.z - 1.555, .026) * bell(a - .062, .028) * (c.y < .02); c.x *= 1 - .20 * h - .09 * bell(c.z - 1.50, .035); c.y += .016 * h; e = bell(c.z - 1.604, .014) * bell(a - .040, .024) * (c.y < -.06); c.y += .006 * e; return c
    skull.move(starve)
if COOK:          # his sleeves stood up like pillows
    for p in P:
        if p.of == 'Body' and p.ax > .3 and p.size > .4 and p.n > 100:
            p.smooth(); 
            def f(c, s=p.s): q = V((abs(c.x), c.y, c.z)); t = (q - SHO).dot(AX); foot = SHO + AX * t; d = q - foot; k = 1 - .15 * bell(t - .04, .13); q = foot + d * k; up = max(0, q.z - 1.30); q.z -= .22 * up * soft(.24, .40, q.x); return V((q.x * s, q.y, q.z))
            p.move(f)
        elif p.of == 'Barnacles': p.move(lambda c: V((c.x * (1 - .04), c.y * .93, c.z - .018)))
        elif p.of == 'Body' and p.size > .9: p.smooth()
        elif p.of == 'Hair' and p.n > 200: p.move(lambda c: V((c.x * .965, c.y * .97 + .000, c.z - .006)))          # the ring of hair sat on him like a helmet
if COOK:          # hands of a big man
    for s in (1, -1):
        for p in (HANDS[s][0], *HANDS[s][1]): p.move(lambda c: flip(WRI, s) + (c - flip(WRI, s)) * 1.24)
if HARP:          # the skirt of her coat began with a step: now it grows out of the waist
    trunk = max((p for p in P if p.of == 'Coat' and p.lo[2] > .9 and p.ax < .05), key=lambda p: p.size); T = BVHTree.FromObject(trunk.o, bpy.context.evaluated_depsgraph_get())
    for p in P:
        if p.of == 'Coat' and p.hi[2] < 1.12:
            def f(c):
                k = soft(.90, 1.075, c.z)
                if k <= 0: return c
                d = V((c.x, c.y, 0)); r = d.length; d.normalize(); at = max(1.03, c.z); hit = T.ray_cast(V((0, 0, at)) + d * .6, -d)
                if hit[0] is None: return c
                want = V((hit[0].x, hit[0].y, 0)).length + mix(.010, -.004, soft(1.04, 1.085, c.z)); r2 = mix(r, min(r, want), k); return V((d.x * r2, d.y * r2, c.z))
            p.move(f)
        if p.of == 'Coat' and p.size > .5 and p.n > 100: p.smooth()
for s in (1, -1):          # THE WRISTS: the arm ended in a cuff of skin like a doll's. Now it grows narrower and dives into the hand
    palm = HANDS[s][0]; T = BVHTree.FromObject(palm.o, bpy.context.evaluated_depsgraph_get()); a0 = min(along(c) for c in palm.co); p = fore[s]; end = max(along(c) for c in p.co); top = min(along(c) for c in p.co); p.smooth(); c0 = V(palm.co[[along(c) < a0 + .03 for c in palm.co]].mean(0)); c0 = V((abs(c0.x), c0.y, c0.z)); a1 = min(end, a0 + .055); a2 = a0 - (.055 if not COOK else .13); base = [((V((abs(c[0]), c[1], c[2])) - SHO - AX * along(c)).length) for c in p.co if a2 - .03 < along(c) < a2 + .02]; rb = float(np.median(base)) if len(base) else .04
    def f(c):
        q = V((abs(c.x), c.y, c.z)); t = (q - SHO).dot(AX); k = soft(a2, a1, t)
        if k <= 0: return c
        foot = SHO + AX * t; d = q - foot
        if d.length < 1e-4: return c
        d.normalize(); at = V((c0.x, c0.y, c0.z)) + AX * max(.018, t - a0); hit = T.ray_cast(flip(at, s), flip(d, s), .2); rh = hit[3] if hit[0] is not None else rb * .8; off = at - (SHO + AX * (at - SHO).dot(AX)); r = min((q - foot).length, mix(rb, rh, k) * (1 - .06 * soft(.72, 1, k))) if t > a2 + .004 else (q - foot).length; return flip(foot + off * k + d * r, s)
    p.move(f)

# ---------- lighter: every part has a budget of its own, so eyes and mouth stay and nobody pays for round buttons ----------
def lighten(o, want):
    n = sum(len(q.vertices) - 2 for q in o.data.polygons)
    if n <= want + 4: return
    pick(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = want / n; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
CLOTH = { 'TableBoy': .46, 'Cook': .33, 'Harpooner': .32 }[WHO]
for p in P:
    n = sum(len(q.vertices) - 2 for q in p.o.data.polygons)
    if id(p) in inHand: want = n
    elif p.of == 'Body' and head(p): want = 900 if p.n > 500 else max(26, n * .24) if n > 250 else max(24, n * .45)
    elif p.of == 'Hair': want = max(34, n * (.62 if BOY else .46))
    elif p.of == 'Barnacles': want = max(16, n * .45)
    elif p.size < .07: want = 18
    elif n > 1100: want = n * CLOTH * .62
    else: want = max(24, n * CLOTH)
    lighten(p.o, want); p.see()
for n_, o in props.items(): lighten(o, sum(len(q.vertices) - 2 for q in o.data.polygons) * { 'CarvingFork': .45, 'Cleaver': .40, 'Sack': .36, 'Harpoon': .36, 'RopeCoil': .36 }[n_])

# ---------- hands ----------
JOINT = { 'Root': (None, (0, 0, C['hips'])), 'Hips': ('Root', (0, 0, C['hips'])), 'Spine': ('Hips', (0, 0, C['spine'])), 'Head': ('Spine', C['head']) }
for s in (1, -1):
    m = lambda v: (v[0] * s, v[1], v[2]); JOINT.update({ f'Clav{s}': ('Spine', m(C['clav'])), f'Arm{s}': (f'Clav{s}', m(SHO)), f'Fore{s}': (f'Arm{s}', m(ELB)), f'Hand{s}': (f'Fore{s}', m(WRI)), f'Thigh{s}': ('Hips', m(C['thigh'])), f'Shin{s}': (f'Thigh{s}', m(C['shin'])), f'Foot{s}': (f'Shin{s}', m(C['foot'])) })
CURL, FOLD, GRIP, WF = {}, {}, {}, {}; NAMES = ('Index', 'Middle', 'Ring', 'Small')
for s in (1, -1):
    palm, fs = HANDS[s]; thumb = max(fs, key=lambda p: p.co[:, 2].mean()); four = sorted((p for p in fs if p is not thumb), key=lambda p: p.co[:, 1].mean()); kn = V(np.mean([p.co[np.argsort(-p.co[:, 2])[:8]].mean(0) for p in four], axis=0)); wr = flip(WRI, s); chain = []
    for name, p in [('Thumb', thumb)] + list(zip(NAMES, four)):
        c = p.co; m = c.mean(0); d = np.linalg.svd(c - m)[2][0]; d = d if d[2] < 0 else -d; t = (c - m) @ d; a, b = t.min(), t.max(); base, joint = V(m + d * (a + .008)), V(m + d * (a + (b - a) * .47)); L = b - a; curl = (Y - V(d) * Y.dot(V(d))).normalized() * s
        fold = V(d).cross(V(kn) - wr).normalized() if name == 'Thumb' else None; chain.append((name, p, base, joint, [soft(a + L * .37, a + L * .57, q) for q in t], curl, fold))
    if s in C['grip']:          # closed around a handle, for good
        R0 = .017 if not COOK else .020
        for name, p, base, joint, k, curl, fold in chain:
            a1, a2 = (30, 38) if name == 'Thumb' else (64, 92); q1 = Quaternion(curl, rad(a1)); q1 = Quaternion(fold, rad(46)) @ q1 if fold else q1; q2 = q1 @ Quaternion(curl, rad(a2)); j2 = base + q1 @ (joint - base)
            for v, w in zip(p.o.data.vertices, k): A = base + q1 @ (v.co - base); B = j2 + q2 @ (v.co - joint); v.co = A.lerp(B, w)
            p.see()
        tips = V(np.mean([p.co[[w > .5 for w in k]].mean(0) for n, p, _, _, k, _, _ in chain[1:]], axis=0)); roots = V(np.mean([p.co[[w < .3 for w in k]].mean(0) for n, p, _, _, k, _, _ in chain[1:]], axis=0)); pc = V(palm.mid); axis = (V(four[0].co.mean(0)) - V(four[3].co.mean(0))).normalized(); GRIP[s] = dict(at=(tips + roots + pc) / 3, axis=axis, dir=(kn - wr).normalized())
    else:
        for name, p, base, joint, k, curl, fold in chain:
            A, B = f'{name}{s}', f'{name}Tip{s}'; JOINT[A] = (f'Hand{s}', tuple(base)); JOINT[B] = (A, tuple(joint)); CURL[A] = CURL[B] = curl; WF[id(p)] = [{ A: 1 - w, B: w } for w in k]
            if fold: FOLD[s] = fold
FREE = [s for s in (1, -1) if s not in C['grip']]

# ---------- where the arms rest, and what is in the hands ----------
def frameOf(a, b): a = a.normalized(); b = (b - a * b.dot(a)).normalized(); return Matrix((a, b, a.cross(b))).transposed()
D = {}
for s in (1, -1):
    a, f = (OB[f'Fore{s}'] - OB[f'Arm{s}']).normalized(), (OB[f'Hand{s}'] - OB[f'Fore{s}']).normalized(); ax = flip(AX, s)
    if s in FREE or a.z < -.8: out = rad(C['out']); a = V((math.sin(out) * s, a.y, -math.cos(out))).normalized()
    if s in FREE or f.z < -.8: out = rad(C['out'] * .55); f = V((math.sin(out) * s, f.y, -math.cos(out))).normalized()
    D[f'Arm{s}'] = ax.rotation_difference(a); q = ax.rotation_difference(f); D[f'Fore{s}'] = D[f'Hand{s}'] = q
    if s in GRIP:
        g = GRIP[s]; p = HELD[0] if not (COOK and s == 1) else V((.25, .55, .80)).normalized(); h = (frameOf(p, f) @ frameOf(g['axis'], g['dir']).transposed()).to_quaternion(); D[f'Hand{s}'] = h; r = q.inverted() @ h; tw = Quaternion((r.w, *(ax * V((r.x, r.y, r.z)).dot(ax)))).normalized(); D[f'Fore{s}'] = q @ Quaternion().slerp(tw, .75); print('hand', s, 'wrist turns', round(math.degrees(tw.angle)), 'bends', round(math.degrees((D[f'Fore{s}'].inverted() @ h).angle)))
for s in (1, -1):          # and his legs as far apart as the first body's
    for a, b in (('Thigh', 'Shin'), ('Shin', 'Foot')): D[f'{a}{s}'] = (V(JOINT[f'{b}{s}'][1]) - V(JOINT[f'{a}{s}'][1])).normalized().rotation_difference((OB[f'{b}{s}'] - OB[f'{a}{s}']).normalized())
def put(o, s, up, side, shift=0):          # handle in the fist. up, side = the thing's own directions along the handle and toward its blade
    h = D[f'Hand{s}'].inverted(); M = frameOf(h @ HELD[0], h @ HELD[1]) @ frameOf(up, side).transposed(); at = GRIP[s]['at']
    for v in o.data.vertices: v.co = at + M @ (v.co - up * shift)
W = {}          # object -> weights
if BOY: put(props['CarvingFork'], 1, Z, X, -.02); W[props['CarvingFork'].name] = lambda c: { 'Hand1': 1 }
if COOK:
    put(props['Cleaver'], -1, Z, -X, -.01); W[props['Cleaver'].name] = lambda c: { 'Hand-1': 1 }
    sk = props['Sack']; at = V((.31, .345, 1.20)); M = Matrix.Rotation(rad(5), 3, 'X') @ Matrix.Rotation(rad(7), 3, 'Y') @ Matrix.Rotation(rad(160), 3, 'Z')
    for v in sk.data.vertices: v.co = at + M @ (v.co * .86)
    JOINT['Sway'] = ('Spine', (.27, .24, 1.42)); W[sk.name] = lambda c: { 'Sway': 1 }
if HARP:
    JOINT['Shaft'] = ('Hand1', tuple(GRIP[1]['at'])); JOINT['Coil'] = ('Hand1', tuple(GRIP[1]['at'])); hp, coil = props['Harpoon'], props['RopeCoil']; at = GRIP[1]['at']
    for v in hp.data.vertices: v.co = at + v.co
    for v in coil.data.vertices: q = v.co * .92; v.co = at + V((q.x * .9 , q.y, q.z + .035))
    W[hp.name] = lambda c: { 'Shaft': 1 }; W[coil.name] = lambda c: { 'Coil': 1 }

if COOK:          # the neck of the sack, pulled over his shoulder into his fist. Drawn as he stands, then brought back to the sculptor's pose: on the shoulder it goes with the chest, in the fist with the hand
    s = 1; el = flip(SHO, s) + D['Arm1'] @ (ELB - SHO); wr = el + D['Fore1'] @ (WRI - ELB); RH = D['Hand1'].to_matrix(); TH = wr - RH @ WRI; fist = RH @ GRIP[1]['at'] + TH; line = [V((.30, .31, 1.22)), V((.30, .25, 1.40)), V((.285, .10, 1.525)), V((.27, -.07, 1.50)), V((fist.x, fist.y + .07, fist.z + .10)), fist.copy(), fist + (HELD[0] * 0 + D['Hand1'] @ GRIP[1]['axis']) * -.075]; print('fist', [round(x, 2) for x in fist])
    def cat(t):          # a smooth line through the points
        i = min(int(t), len(line) - 2); u = t - i; a, b, c, d = (line[max(0, min(len(line) - 1, i + j))] for j in (-1, 0, 1, 2)); return .5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)
    n, m = 19, 9; vs, fs, ws = [], [], []; top = len(line) - 1
    for i in range(n):
        t = i / (n - 1) * top; at = cat(t); d = (cat(min(top, t + .05)) - cat(max(0, t - .05))).normalized(); e = d.cross(X).normalized(); f = d.cross(e); w = soft(3.0, 4.7, t); r1 = mix(.058, .024, soft(.6, 4.6, t)) + .020 * soft(5.3, 6, t)
        for j in range(m): a = math.tau * j / m; x = at + (e * math.cos(a) * .62 + f * math.sin(a)) * r1 * (1 + .13 * math.cos(3 * a + t * 1.1)); A = Matrix.Identity(3) * (1 - w) + RH * w; vs.append(A.inverted() @ (x - TH * w)); ws.append({ 'Spine': (1 - w), 'Hand1': w })
    fs = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n - 1) for j in range(m)] + [tuple(range(m))[::-1], tuple((n - 1) * m + j for j in range(m))]
    me = bpy.data.meshes.new('Neck'); me.from_pydata(vs, [], fs); neck = bpy.data.objects.new('Neck', me); sc.collection.objects.link(neck); me.materials.append(sk.data.materials[0]); uv = me.uv_layers.new(name=sk.data.uv_layers[0].name); big = max(sk.data.polygons, key=lambda q: q.area); q = np.mean([sk.data.uv_layers[0].data[l].uv for l in big.loop_indices], axis=0)
    for l in me.loops: i, j = divmod(l.vertex_index, m); uv.data[l.index].uv = (q[0] + (j / m - .5) * .015, q[1] + (i / n - .5) * .03)
    props['Neck'] = neck; NW = ws

# ---------- cloth, hair ----------
hz = C['hips']
if BOY: JOINT.update({ 'Cape': ('Spine', (0, .10, 1.36)), 'Fold': ('Cape', (0, .20, 1.02)), 'Edge': ('Fold', (0, .23, .66)) })
if COOK:
    for s in (1, -1): JOINT.update({ f'TailF{s}': ('Hips', (.17 * s, -.27, .92)), f'TailB{s}': ('Hips', (.17 * s, .16, .90)) })
if HARP:
    for s in (1, -1): JOINT.update({ f'TailF{s}': ('Hips', (.12 * s, -.12, 1.03)), f'TailB{s}': ('Hips', (.12 * s, .10, 1.03)), f'HemF{s}': (f'TailF{s}', (.17 * s, -.16, .68)), f'HemB{s}': (f'TailB{s}', (.17 * s, .16, .68)), f'Lock{s}': ('Head', (.10 * s, -.05, 1.84)) })
    JOINT.update({ 'Hair': ('Head', (0, .08, 1.90)), 'Locks': ('Hair', (0, .13, 1.60)) })

# ---------- which bone holds what ----------
sideof = lambda c: 1 if c[0] > 0 else -1
def arm(c): s = sideof(c); t = along(c) / LEN; k = soft(.36, .64, t); h = soft(.93, 1.06, t); cl = .5 * (1 - soft(-.02, .16, t)); return { f'Clav{s}': (1 - k) * cl, f'Arm{s}': (1 - k) * (1 - cl), f'Fore{s}': k * (1 - h), f'Hand{s}': k * h }
def leg(c):
    s = sideof(c); z = c[2]; h = soft(hz - .10, hz + .07, z); kz = C['shin'][2]; k = soft(kz - .09, kz + .09, z); mid = soft(0, .05, abs(c[0])); fz = C['foot'][2]; ft = 1 - soft(fz - .02, fz + .11, z); th = (1 - h) * k; sh = (1 - h) * (1 - k); return { 'Hips': h, f'Thigh{s}': th * (.5 + .5 * mid), f'Thigh{-s}': th * (.5 - .5 * mid), f'Shin{s}': sh * (1 - ft), f'Foot{s}': sh * ft }
def trunk_(c):
    s = sideof(c); z = c[2]; up = soft(hz - .01, C['spine'] + .12, z); hd = soft(C['head'][2] - .07, C['head'][2] + .03, z) * (abs(c[0]) < .14); cx, cz = C['clav'][0], C['clav'][2]; cl = .55 * soft(cx, C['sho'][0] + .03, abs(c[0])) * soft(cz - .22, cz - .04, z); w = { 'Hips': (1 - up), 'Spine': up * (1 - cl) * (1 - hd), f'Clav{s}': up * cl * (1 - hd), 'Head': up * hd }
    return w
def skirt(c, top, low, deep=None):          # cloth that hangs from the hips: front and back, left and right
    s = c[0]; r = soft(-.07, .07, s); b = soft(-.10, .10, c[1]); up = soft(low, top, c[2]); w = trunk_(c); w = { k: x * up for k, x in w.items() }; e = 0 if deep is None else 1 - soft(deep - .16, deep + .14, c[2])
    for q, k in ((1, r), (-1, 1 - r)):
        for n, m, j in (('TailF', 'HemF', 1 - b), ('TailB', 'HemB', b)):
            w[f'{n}{q}'] = (1 - up) * k * j * (1 - e)
            if e: w[f'{m}{q}'] = (1 - up) * k * j * e
    return w
def cape(c):
    z = c[2]; front = 1 - soft(-.02, .08, c[1]); s = sideof(c); hang = (1 - soft(1.14, 1.32, z)); a = soft(.86, 1.12, z); e = soft(.50, .76, z); cl = .5 * soft(.10, .24, abs(c[0])) * (1 - hang); up = (1 - hang); return { 'Spine': up * (1 - cl), f'Clav{s}': up * cl, 'Cape': hang * a, 'Fold': hang * (1 - a) * e, 'Edge': hang * (1 - a) * (1 - e) }
def rigid(fn, p): w = fn(p.mid); return lambda c: w
def holds(p):
    if id(p) in WF: return None
    for s in (1, -1):
        if id(p) in inHand and p.s == s: return lambda c: { f'Hand{s}': 1 }
    if p.of == 'Barnacles': return rigid(arm if along(p.mid) > .03 and p.ax > SHO.x else trunk_, p)
    if p.of == 'Cape': return cape
    if p.of == 'Apron': return (lambda c: skirt(c, .95, .82)) if p.lo[2] < .85 else trunk_
    if p.of == 'Hair' and HARP:
        if p.lo[2] > 1.78: return lambda c: { 'Head': 1 }
        if p.mid[1] < .02 and p.lo[1] < -.04: return lambda c, s=p.s: (lambda k: { 'Head': k, f'Lock{s}': 1 - k })(soft(1.76, 1.92, c[2]))
        return lambda c: (lambda k, e: { 'Head': k, 'Hair': (1 - k) * e, 'Locks': (1 - k) * (1 - e) })(soft(1.82, 1.96, c[2]), soft(1.45, 1.72, c[2]))
    if head(p): return lambda c: { 'Head': 1 }
    if p.ax > SHO.x * .9 and p.mid[2] > hz + .05 and along(p.mid) > .08 or p.of == 'Coat' and p.ax > .3: return arm if p.size > .1 else rigid(arm, p)
    if p.hi[2] < C['shin'][2] + .12 and p.ax > .03: return leg if p.size > .06 else rigid(leg, p)
    if p.lo[2] < C['shin'][2] and p.hi[2] > hz - .2 and p.ax > .03 and p.of == 'Body': return leg
    if HARP and p.of == 'Coat' and p.hi[2] < 1.12 and p.lo[2] < .95: return (lambda c: skirt(c, 1.09, .90, .68)) if p.size > .2 else rigid(lambda c: skirt(c, 1.09, .90, .68), p)
    if COOK and p.size > .9: return lambda c: skirt(c, 1.0, .82)
    return trunk_ if p.size > .07 else rigid(trunk_, p)
def weigh(o, ws):
    o.vertex_groups.clear(); g = {}
    for i, d in enumerate(ws):
        q = sorted(((k, x) for k, x in d.items() if x > .004), key=lambda a: -a[1])[:4]; t = sum(x for _, x in q)
        for k, x in q: g.setdefault(k, o.vertex_groups.get(k) or o.vertex_groups.new(name=k)).add([i], x / t, 'REPLACE')
for p in P: fn = holds(p); p.see(); weigh(p.o, WF[id(p)] if id(p) in WF else [fn(c) for c in p.co])
for n, o in props.items(): weigh(o, NW if n == 'Neck' else [W[o.name](c) for c in [v.co for v in o.data.vertices]])

for p in P:          # his face gets more room on the color sheet than his boots
    if head(p) and p.of == 'Body' and p.n > 500: q = p.o.data.attributes.new('boost', 'FLOAT', 'FACE'); q.data.foreach_set('value', [1.7] * len(p.o.data.polygons))

# ---------- one body, the things with it. Objects of their own: her harpoon (it flies), his sack and its neck (he drops it when he leaves, js/land/newvale/raid/index.js) ----------
OWN = { 'Harpoon': 'Shaft', 'Sack': 'Sway', 'Neck': None }          # the stiff ones hang on one bone
body = [p.o for p in P] + [o for n, o in props.items() if n not in OWN]; big = max((p for p in P if p.ax < .05), key=lambda p: p.size).o; body.remove(big); pick(big, *body); bpy.ops.object.join(); big.name = big.data.name = 'Body'; objs = [big] + [props[n] for n in OWN if n in props]
for n in OWN:
    if n in props: props[n].name = props[n].data.name = n
for o in objs:
    pick(o); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); bpy.ops.object.shade_smooth_by_angle(angle=rad(58))
print('triangles', sum(len(q.vertices) - 2 for o in objs for q in o.data.polygons))

# ---------- THE PAINT: the game uses flat colors and its own light, so folds, shade and worn edges are painted in once (his own colors stay) ----------
if os.environ.get('PAINT') != '0':
    for o in objs:
        me = o.data; me.uv_layers[0].name = 'was'; me.uv_layers.active = me.uv_layers.new(name='paint')
        at = me.color_attributes.new('tone', 'FLOAT_COLOR', 'POINT'); z = np.array([v.co.z for v in me.vertices]); tone = np.zeros((len(z), 4), np.float32); hx, hy, hzz = C['head']
        gi = { g.index: g.name for g in o.vertex_groups }
        for i, v in enumerate(me.vertices):
            isHead = any(gi[g.group] == 'Head' and g.weight > .6 for g in v.groups); c = v.co; tone[i, 0] = 1 - soft(.05, C['hips'] * .62, c.z) if not isHead and o.name == 'Body' and abs(c.x) < SHO.x + .2 else 0
            if isHead and BOY and c.y < .01: a = abs(c.x); tone[i, 1] = max(1.0 * bell(c.z - 1.558, .026) * bell(a - .064, .024), 1.0 * bell(c.z - 1.602, .015) * bell(a - .040, .026))
        at.data.foreach_set('color', tone.ravel())
    # THE COLOR SHEET: the sculptor's own pieces, laid out again. Every piece gets room by its real size in meters, the back of a cloth (it shared the front's place) a place of its own, his face more than his boots
    isles = []
    for o in objs:
        me = o.data; was = me.uv_layers['was'].data; par = {}; keys = []; b_ = me.attributes.get('boost')
        def f(k):
            while par[k] != k: par[k] = par[par[k]]; k = par[k]
            return k
        for q in me.polygons:
            c = [was[l].uv for l in q.loop_indices]; turn = sum(c[i - 1].cross(c[i]) for i in range(len(c))) < -1e-12; ks = [(v, round(u.x, 5), round(u.y, 5), turn) for v, u in zip(q.vertices, c)]; keys.append(ks[0])
            for k in ks: par.setdefault(k, k)
            for k in ks[1:]:
                x, y = f(ks[0]), f(k)
                if x != y: par[x] = y
        g = {}
        for q, k in zip(me.polygons, keys): g.setdefault(f(k), []).append(q)
        for qs in g.values():
            uv = np.array([was[l].uv for q in qs for l in q.loop_indices]); lo, span = uv.min(0), np.ptp(uv, axis=0); A, y = [], []
            for q in qs:
                ls = list(q.loop_indices)
                for i in range(len(ls)): d = np.array(was[ls[i]].uv - was[ls[i - 1]].uv); A.append(d * d); y.append((me.vertices[q.vertices[i]].co - me.vertices[q.vertices[i - 1]].co).length_squared)
            A, y = np.array(A), np.array(y); both = np.linalg.lstsq(A, y, rcond=None)[0]; alone = [(A[:, j] * y).sum() / max(1e-12, (A[:, j] ** 2).sum()) for j in (0, 1)]; sc2 = [np.sqrt(both[j] if min(both) > 0 else max(0, alone[j])) if span[j] > 1e-5 else 0 for j in (0, 1)]; co = np.array([me.vertices[v].co for q in qs for v in q.vertices]); big3 = float(np.linalg.norm(np.ptp(co, axis=0))) * 3.2
            k = max((b_.data[q.index].value for q in qs), default=0) if b_ else 0; size = [max(.006, min(big3, sc2[j] * span[j])) * (k if k > .01 else 1) for j in (0, 1)]; isles.append((o, qs, lo, span, size))
    PX, PAD = 2048, 5
    def shelf(m):          # m = dots per meter. Rows from high to low
        x = y = row = PAD; out = {}
        for i in sorted(range(len(isles)), key=lambda i: -min(isles[i][4])): w, h = (v * m for v in isles[i][4]); turn = h > w; w, h = (h, w) if turn else (w, h); w = min(w, PX - 2 * PAD); x, y, row = (PAD, y + row + PAD, 0) if x + w + PAD > PX else (x, y, row if x > PAD else 0); out[i] = (x, y, w, h, turn); x += w + PAD; row = max(row, h)
        return out if y + row + PAD < PX else None
    a, b = 50, 6000
    for _ in range(24): m = (a + b) / 2; a, b = (m, b) if shelf(m) else (a, m)
    for i, (x, y, w, h, turn) in shelf(a).items():
        o, qs, lo, span, size = isles[i]; uv, was = o.data.uv_layers['paint'].data, o.data.uv_layers['was'].data
        for q in qs:
            for l in q.loop_indices: t = [(was[l].uv[j] - lo[j]) / span[j] if span[j] > 1e-5 else .5 for j in (0, 1)]; t = t[::-1] if turn else t; uv[l].uv = ((x + t[0] * w) / PX, (y + t[1] * h) / PX)
    print('color sheet:', len(isles), 'pieces,', round(a), 'dots a meter')
    mat = big.data.materials[0]; tex = {}
    for l in mat.node_tree.links:
        if l.from_node.type == 'TEX_IMAGE': tex['color' if l.to_socket.name in ('Base Color', 'A', 'Color') and l.to_node.type != 'NORMAL_MAP' and l.to_node.type != 'SEPARATE_COLOR' else 'normal' if l.to_node.type == 'NORMAL_MAP' else 'rough'] = l.from_node.image
    print(tex.keys()); assert 'color' in tex and 'normal' in tex
    img = bpy.data.images.new('crew2', 2048, 2048); m = bpy.data.materials.new('paint'); N, L = m.node_tree.nodes, m.node_tree.links; N.clear()
    def nd(t, **k): n = N.new(t); [setattr(n, a, b) for a, b in k.items()]; return n
    def ma(op, *v):
        n = nd('ShaderNodeMath', operation=op)
        for i, x in enumerate(v): (L.new(x, n.inputs[i]) if hasattr(x, 'links') else setattr(n.inputs[i], 'default_value', x))
        return n.outputs[0]
    def ramp(x, a, b): n = nd('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); L.new(x, n.inputs[0]); n.inputs[1].default_value = a; n.inputs[2].default_value = b; return n.outputs[0]
    def mul(f, a, b):
        n = nd('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY', clamp_result=False); L.new(f, n.inputs[0]); L.new(a, n.inputs[6]); n.inputs[7].default_value = (*b, 1); return n.outputs[2]
    uvw = nd('ShaderNodeUVMap', uv_map='was'); tc = nd('ShaderNodeTexImage', image=tex['color']); tn = nd('ShaderNodeTexImage', image=tex['normal']); tex['normal'].colorspace_settings.name = 'Non-Color'; L.new(uvw.outputs[0], tc.inputs[0]); L.new(uvw.outputs[0], tn.inputs[0])
    nm = nd('ShaderNodeNormalMap', uv_map='was'); nm.inputs[0].default_value = 1.6; L.new(tn.outputs[0], nm.inputs['Color']); geo = nd('ShaderNodeNewGeometry'); c = tc.outputs[0]
    def dot(n, v): q = nd('ShaderNodeVectorMath', operation='DOT_PRODUCT'); L.new(n, q.inputs[0]); q.inputs[1].default_value = v; return q.outputs['Value']
    light = (.42, -.45, .79); rel = ma('SUBTRACT', dot(nm.outputs[0], light), dot(geo.outputs['Normal'], light))          # what the folds do to the light
    c = mul(ramp(rel, .012, .24), c, (1.62, 1.55, 1.40)); c = mul(ramp(rel, -.012, -.24), c, (.36, .40, .58))
    ao = nd('ShaderNodeAmbientOcclusion', samples=16); ao.inputs['Distance'].default_value = .16; c = mul(ma('SUBTRACT', 1, ramp(ao.outputs['AO'], .0, .80)), c, (.58, .60, .76))
    up = dot(geo.outputs['Normal'], (0, 0, 1)); c = mul(ramp(up, .0, -.9), c, (.66, .70, .88)); c = mul(ramp(up, .1, 1), c, (1.24, 1.18, 1.04))          # a sky above
    pt = geo.outputs['Pointiness']; c = mul(ramp(pt, .53, .64), c, (1.45, 1.40, 1.22)); c = mul(ramp(pt, .47, .38), c, (.55, .58, .72))          # worn edges, dark seams
    t = nd('ShaderNodeAttribute', attribute_name='tone'); sp = nd('ShaderNodeSeparateColor'); L.new(t.outputs['Color'], sp.inputs[0]); c = mul(sp.outputs[0], c, (.46, .58, .62)); c = mul(sp.outputs[1], c, (.42, .50, .58))          # wet at the bottom, hollow cheeks
    gm = nd('ShaderNodeGamma'); gm.inputs[1].default_value = .80; L.new(c, gm.inputs[0]); c = gm.outputs[0]          # dark cloth may not sink into black at dusk
    em = nd('ShaderNodeEmission'); L.new(c, em.inputs[0]); ou = nd('ShaderNodeOutputMaterial'); L.new(em.outputs[0], ou.inputs[0]); ti = nd('ShaderNodeTexImage', image=img); [setattr(n, 'select', False) for n in N]; ti.select = True; N.active = ti
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 12; sc.render.bake.margin = 3
    for o in objs: o.data.materials.clear(); o.data.materials.append(m)
    for i, o in enumerate(objs): [setattr(q, 'hide_render', q is not o) for q in objs]; pick(o); sc.render.bake.use_clear = i == 0; bpy.ops.object.bake(type='EMIT')
    img.filepath_raw = os.path.splitext(OUT)[0] + '.png'; img.file_format = 'PNG'; img.save(); f = bpy.data.materials.new('crew_' + WHO.lower() + '2'); b = next(n for n in f.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); q = f.node_tree.nodes.new('ShaderNodeTexImage'); q.image = img; f.node_tree.links.new(q.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .8; b.inputs['Metallic'].default_value = 0
    for o in objs: o.hide_render = False; me = o.data; me.materials.clear(); me.materials.append(f); me.color_attributes.remove(me.color_attributes['tone']); me.uv_layers.remove(me.uv_layers['was']); [me.attributes.remove(me.attributes[k]) for k in ('boost',) if k in me.attributes]

# ---------- the skeleton: every bone looks straight up, so none has a turn of its own ----------
order = []
def add(n):
    p = JOINT[n][0]
    if p and p not in order: add(p)
    if n not in order: order.append(n)
for n in JOINT: add(n)
ad = bpy.data.armatures.new(WHO); arm_ = bpy.data.objects.new(WHO, ad); sc.collection.objects.link(arm_); bpy.context.view_layer.objects.active = arm_; bpy.ops.object.mode_set(mode='EDIT')
for n in order: b = ad.edit_bones.new(n); b.head = JOINT[n][1]; b.tail = V(b.head) + Z * (.03 if n[:-1].endswith('Tip') or n.rstrip('-1') in ('Thumb', *NAMES) else .10); b.roll = 0
for n in order:
    if JOINT[n][0]: ad.edit_bones[n].parent = ad.edit_bones[JOINT[n][0]]
bpy.ops.object.mode_set(mode='OBJECT')
for o in objs:
    if OWN.get(o.name): o.vertex_groups.clear(); o.parent = arm_; o.parent_type = 'BONE'; o.parent_bone = OWN[o.name]; bpy.context.view_layer.update(); o.matrix_world = Matrix.Identity(4)          # stiff, on its bone: the game takes it out of the file and lets it fly (js/land/foes/harpoon.js)
    else: o.parent = arm_; o.modifiers.new('Rig', 'ARMATURE').object = arm_

# ---------- the moves ----------
R = { b.name: b.matrix_local.to_3x3() for b in ad.bones }; RO = { b.name: b.matrix_local.to_3x3() for b in old.data.bones }; ob = { b.name.split('.')[0]: b for b in old.pose.bones }; rest = lambda n: V(JOINT[n][1]); BIG = C['hips'] / OB['Hips'].z
def play(o, act):
    o.animation_data_create(); o.animation_data.action = act
    if act.slots and not o.animation_data.action_slot: o.animation_data.action_slot = act.slots[0]
turned = lambda n: (ob[n].matrix.to_3x3() @ RO[ob[n].name].inverted()).to_quaternion()          # how the first body's bone is turned in the room
def pitch(q): v = q @ V((0, 0, -1)); return math.atan2(v.y, -v.z)
part = lambda q, k: Quaternion().slerp(q if q.w >= 0 else -q, k)
def frame(name, u):
    T = { n: turned(n) for n in ob }; G = { n: T[n] for n in ('Root', 'Hips', 'Spine', 'Head') }
    if BOY and name in ('walking', 'running', 'wade', 'leave', 'idle'): q = Quaternion(X, rad(10)); G['Spine'] = q @ T['Spine']; G['Head'] = Quaternion(X, rad(-3)) @ T['Head']          # bent like somebody who hasn't eaten for years
    for s in (1, -1):
        for n in ('Thigh', 'Shin'): G[f'{n}{s}'] = T[f'{n}{s}'] @ D[f'{n}{s}']
        G[f'Foot{s}'] = T[f'Foot{s}'] @ Quaternion(Z, rad(9 if BOY else 6) * s)
        for n in ('Arm', 'Fore', 'Hand'): G[f'{n}{s}'] = T[f'{n}{s}'] @ D[f'{n}{s}']
        v = (T['Spine'].inverted() @ G[f'Arm{s}']) @ (rest(f'Fore{s}') - rest(f'Arm{s}')).normalized(); G[f'Clav{s}'] = G['Spine'] @ Quaternion(Y, -s * rad(22) * soft(-.1, .9, v.z))          # a raised arm takes the shoulder along
        th = pitch(T['Hips'].inverted() @ T[f'Thigh{s}']); kn = pitch(T['Hips'].inverted() @ T[f'Shin{s}'])
        if f'TailF{s}' in JOINT:
            tl = pitch(T['Hips'].inverted() @ T[f'Tail{s}']) * .4 if f'Tail{s}' in T else 0; k = .92 if HARP else .8; G[f'TailF{s}'] = T['Hips'] @ Quaternion(X, min(0, th) * k + min(tl, 0)); G[f'TailB{s}'] = T['Hips'] @ Quaternion(X, max(0, th) * k + max(tl, 0))
            if HARP: G[f'HemF{s}'] = T['Hips'] @ Quaternion(X, min(0, th * .75, kn)); G[f'HemB{s}'] = T['Hips'] @ Quaternion(X, max(0, th * .7, kn * .9))
        if f'Lock{s}' in JOINT: G[f'Lock{s}'] = G['Spine'] @ part(G['Spine'].inverted() @ G['Head'], .35)          # her hair hangs down, it doesn't stand off with the head
        if s in FREE:
            fist = min(1, (T[f'Hand{s}'].inverted() @ T[f'Fingers{s}']).angle / rad(55)) if f'Fingers{s}' in T else 0
            for n, r, k in (('Index', 14, 66), ('Middle', 18, 70), ('Ring', 22, 72), ('Small', 26, 74), ('Thumb', 6, 14)): G[f'{n}{s}'] = G[f'Hand{s}'] @ (Quaternion(FOLD[s], rad(48) * fist) if n == 'Thumb' else Quaternion()) @ Quaternion(CURL[f'{n}{s}'], rad(r + (k - r) * fist)); G[f'{n}Tip{s}'] = G[f'{n}{s}'] @ Quaternion(CURL[f'{n}{s}'], rad(r * 1.2 + ((46 if n == 'Thumb' else k * 1.2) - r * 1.2) * fist))
    if BOY:
        ba = max(0, *(pitch(G[f'Thigh{s}']) for s in (1, -1))); G['Cape'] = G['Spine'] @ Quaternion(X, max(pitch(G['Spine'].inverted() @ T['Cape']), rad(3))); c = pitch(G['Cape'])          # it lies on his back and falls from the hips, always behind his legs
        w = max(pitch(T['Fold']) * .8, ba * .9 + rad(9)); G['Fold'] = G['Cape'] @ Quaternion(X, max(rad(-34), min(rad(40), w - c))); G['Edge'] = G['Fold'] @ Quaternion(X, max(rad(-14), min(rad(20), ba * .8 + rad(4) - pitch(G['Fold']))))
    if COOK: G['Sway'] = G['Spine'] @ part((T['Root'].inverted() @ G['Spine']).inverted(), .35)
    if HARP: G['Shaft'] = T['Shaft']; G['Coil'] = part(T['Hand1'], .30); G['Hair'] = G['Head'] @ part(T['Head'].inverted() @ T['Hair'], 1); G['Locks'] = G['Hair'] @ part(T['Hair'].inverted() @ T['Locks'], 1)
    B, L = {}, {}
    for n in order: p = JOINT[n][0]; q = (G[p].inverted() @ G[n]) if p else G[n]; B[n] = (R[n].inverted() @ q.to_matrix() @ R[n]).to_quaternion()
    for n in ('Root', 'Hips'): L[n] = RO[ob[n].name] @ ob[n].location * BIG          # in the room's directions
    # one foot always stands on the ground
    if name != 'death':
        def sole(J, hip, Q): return min((hip + G['Hips'] @ (V(J(f'Thigh{s}')) - V(J('Hips'))) + Q[f'Thigh{s}'] @ (V(J(f'Shin{s}')) - V(J(f'Thigh{s}'))) + Q[f'Shin{s}'] @ (V(J(f'Foot{s}')) - V(J(f'Shin{s}'))) + T[f'Foot{s}'] @ V((0, y, -J(f'Foot{s}')[2]))).z for s in (1, -1) for y in (-.16, .06))
        o_ = sole(lambda n: OB[n], old.pose.bones[ob['Hips'].name].matrix.translation.copy(), T); hipNew = V(JOINT['Hips'][1]) + L['Root'] + T['Root'] @ L['Hips']; n_ = sole(lambda n: JOINT[n][1], hipNew, G); L['Hips'] = L['Hips'] + T['Root'].inverted() @ V((0, 0, (min(.05, max(0, o_ * BIG)) if name == 'running' else 0) - n_))
    return B, { n: R[n].inverted() @ l for n, l in L.items() }
made = []; stride = {}
for act in clips:
    name = act.name.split('|')[-1].split('.')[0]; a, b = act.frame_range; play(old, act); F = []; ft = []
    for i in range(int(round(b - a)) + 1):
        sc.frame_set(int(a) + i); bpy.context.view_layer.update(); F.append(frame(name, i / max(1, b - a))); T = { n: turned(n) for n in ('Thigh1', 'Shin1', 'Foot1') }; ft.append([sum(((T[n] @ q @ (V(J(m)) - V(J(n)))).y for n, m, q in (('Thigh1', 'Shin1', D['Thigh1'] if k else Quaternion()), ('Shin1', 'Foot1', D['Shin1'] if k else Quaternion())))) for k, J in enumerate((lambda n: OB[n], lambda n: JOINT[n][1]))])
    q = np.array(ft); stride[name] = np.ptp(q, axis=0)
    new = bpy.data.actions.new(name + '_2'); new.use_fake_user = True; arm_.animation_data_create(); arm_.animation_data.action = new; last = {}
    for i, (B, L) in enumerate(F):
        for n, q in B.items():
            pb = arm_.pose.bones[n]; pb.rotation_mode = 'QUATERNION'
            if n in last and last[n].dot(q) < 0: q.negate()
            last[n] = q; pb.rotation_quaternion = q; pb.keyframe_insert('rotation_quaternion', frame=i + 1)
            if n in L: pb.location = L[n]; pb.keyframe_insert('location', frame=i + 1)
    made.append((new, name))
print('steps: old, new, share', { n: [round(float(x), 3) for x in s] + [round(float(s[1] / s[0]), 3)] for n, s in stride.items() if n in ('walking', 'running', 'wade') })
bpy.data.objects.remove(old)
for c in clips: bpy.data.actions.remove(c)
for n, name in made: n.name = name
arm_.animation_data.action = None
for b in arm_.pose.bones: b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animation_mode='ACTIONS', export_animations=True, export_yup=True, export_skins=True, export_def_bones=False, export_optimize_animation_size=True, export_frame_step=2, export_image_format='AUTO')
print('DONE', WHO, 'bones', len(ad.bones), 'clips', [n for _, n in made])
