# MISTRALUNE FOR THE CLOSE CAMERA (Dec 26). The sculpt is ChatGPT's (mistralune_near.blend). This script, run on top of it:
#   1. mane: every clump lies back when his neck goes down, instead of pointing at the sky, and three more clumps cover the bare neck
#   2. a new clip, 'death': his knees give way, he lies down, and the moon leaves his antlers for the sky
#   python3 -I mistralune_near.py mistralune_near.blend ../mistralune_near.glb
import bpy, sys, math
import numpy as np
from mathutils import Vector as V, Matrix as M, Quaternion as Q
src, out = sys.argv[1:3]
bpy.ops.wm.open_mainfile(filepath=src, load_ui=False, use_scripts=False)
S = bpy.context.scene; rig = bpy.data.objects['Rig']; ob = bpy.data.objects['mistralune']; P = rig.pose.bones; FPS = S.render.fps
rig.animation_data_create(); rig.animation_data.use_nla = False
for t in list(rig.animation_data.nla_tracks): rig.animation_data.nla_tracks.remove(t)
up = lambda: bpy.context.view_layer.update()

# ---------- 1a. three more clumps, halfway between the four, held by both neighbours ----------
me = ob.data; names = {g.index: g.name for g in ob.vertex_groups}; head = {b.name: b.head_local.copy() for b in rig.data.bones}
bpy.context.view_layer.objects.active = ob
extra = []
for a, b, scale in (('mane_a', 'mane_b', .80), ('mane_b', 'mane_c', .92), ('mane_c', 'mane_d', .92)):
    keep = {v.index for v in me.vertices if any(names[g.group] == b and g.weight > .5 for g in v.groups)}
    n = ob.copy(); n.data = me.copy(); S.collection.objects.link(n)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(n.data); bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.index not in keep], context='VERTS')
    mid = (head[a] + head[b]) / 2
    for v in bm.verts:
        p = v.co - head[b]; v.co = mid + V((p.x * 1.04, p.y * scale, p.z * scale))
    bm.to_mesh(n.data); bm.free()
    for g in n.vertex_groups: g.remove(range(len(n.data.vertices)))
    for k in (a, b): n.vertex_groups[k].add(range(len(n.data.vertices)), .5, 'REPLACE')
    extra.append(n)
bpy.ops.object.select_all(action='DESELECT')
for n in extra + [ob]: n.select_set(True)
bpy.context.view_layer.objects.active = ob; bpy.ops.object.join()

# ---------- 1b. the mane lies back ----------
MANE = ['mane_a', 'mane_b', 'mane_c', 'mane_d']
def lay_back():   # on the pose as it stands: a clump that would point at the sky lies along the neck instead, whichever way the neck turns
    for i, k in enumerate(MANE):
        b = P[k]; R = b.matrix.to_3x3(); d = (R @ V((0, 1, 0))).normalized(); e = math.degrees(math.asin(max(-1, min(1, d.z))))
        body = P['chest'].matrix.to_3x3() @ V((0, 1, 0)); body.z = 0; body.normalize()
        if d.x * body.x + d.y * body.y < 0 and d.z > 0: e = 180 - e   # tipped over forwards
        w = max(0, min(1, (e - 6) / 34)); w = w * w * (3 - 2 * w)
        if w <= 0: continue
        h = b.matrix.translation.copy()
        way = (P[MANE[i + 1]].matrix.translation - h) if i < 3 else body.copy(); way.z = 0
        way = (way.normalized() if way.length > .05 else body).lerp(body, .3).normalized()
        y = (way * math.cos(math.radians(5)) + V((0, 0, math.sin(math.radians(5))))).normalized()
        nape = P[('head', 'neck2', 'neck1', 'chest')[i]]; r = nape.matrix.to_3x3() @ nape.bone.matrix_local.to_3x3().inverted()
        z = r @ V((0, 1, .6) if i < 3 else (0, 0, 1)); z = z.normalized() + V((0, 0, .5)); z = (z - y * z.dot(y)).normalized(); x = y.cross(z)
        goal = M((x, y, z)).transposed().to_quaternion(); q = R.to_quaternion().slerp(goal, w)
        m = q.to_matrix().to_4x4(); m.translation = h; b.matrix = m; up()
def use(a):
    rig.animation_data.action = a
    if a.slots: rig.animation_data.action_slot = a.slots[0]
for b in P: b.rotation_mode = 'QUATERNION'
for a in list(bpy.data.actions):
    use(a); lo, hi = map(int, a.frame_range); got = []
    for f in range(lo, hi + 1):
        S.frame_set(f); lay_back(); got.append([P[k].rotation_quaternion.copy() for k in MANE])
    for f, qs in zip(range(lo, hi + 1), got):
        for i, k in enumerate(MANE):
            q = qs[i]
            if f > lo and q.dot(got[f - lo - 1][i]) < 0: q.negate()
            P[k].rotation_quaternion = q; P[k].keyframe_insert('rotation_quaternion', frame=f)

# ---------- 2. death ----------
rest = {b.name: b.matrix_local.copy() for b in rig.data.bones}
def key(t, *ks):   # smooth steps between (second, value)
    if t <= ks[0][0]: return np.array(ks[0][1], float)
    for (a, x), (b, y) in zip(ks, ks[1:]):
        if t <= b: u = (t - a) / (b - a); u = u * u * (3 - 2 * u); return np.array(x, float) * (1 - u) + np.array(y, float) * u
    return np.array(ks[-1][1], float)
def turn(name, x=0, y=0, z=0):   # degrees around the world's axes, as the other clips do it (every bone rests along +Y)
    P[name].rotation_quaternion = (M.Rotation(math.radians(z), 3, 'Z') @ M.Rotation(math.radians(y), 3, 'Y') @ M.Rotation(math.radians(x), 3, 'X')).to_quaternion()
def leg(u, l, f, hoof, pole, flat):
    """two bones reach for the hoof's joint; flat = how far the hoof is folded back, in degrees"""
    A = P[u].matrix.translation.copy(); T = V(hoof); L1 = (rest[l].translation - rest[u].translation).length; L2 = (rest[f].translation - rest[l].translation).length
    d = T - A; D = min(max(d.length, abs(L1 - L2) + .02), L1 + L2 - .004); n = d.normalized(); T = A + n * D
    c = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D); pl = V(pole); pl = (pl - n * pl.dot(n)).normalized(); K = A + n * L1 * c + pl * L1 * math.sqrt(max(0, 1 - c * c))
    for name, kid, a, b in ((u, l, A, K), (l, f, K, T)):
        r0 = (rest[kid].translation - rest[name].translation).normalized(); m = (r0.rotation_difference((b - a).normalized()).to_matrix() @ rest[name].to_3x3()).to_4x4(); m.translation = a; P[name].matrix = m; up()
    m = (M.Rotation(math.radians(flat), 3, 'X') @ rest[f].to_3x3()).to_4x4(); m.translation = P[f].matrix.translation; P[f].matrix = m; up()
END = 4.6
act = bpy.data.actions.new('death'); rig.animation_data.action = None
for b in P: b.location = (0, 0, 0); b.rotation_quaternion = (1, 0, 0, 0); b.scale = (1, 1, 1)
act.use_fake_user = True; rig.animation_data.action = act; last = {}
for f in range(int(END * FPS) + 1):
    t = f / FPS; s = math.sin
    for b in P: b.location = (0, 0, 0); b.rotation_quaternion = (1, 0, 0, 0); b.scale = (1, 1, 1)
    # the body: thrown back by the last blow, front knees go, then the back legs, then it settles
    y, z = key(t, (0, (0, 0)), (.30, (.14, .03)), (.75, (.02, -.06)), (1.45, (-.10, -.50)), (2.15, (-.05, -1.00)), (2.35, (-.05, -.96)), (2.6, (-.05, -1.0)))
    bx, by = key(t, (0, (0, 0)), (.30, (-7, 0)), (.75, (3, 2)), (1.45, (17, 3)), (2.15, (0, 7)), (2.7, (0, 6)))
    P['body'].location = (0, y, z); turn('body', bx, by); breath = 1.2 * s(t * 3) * max(0, 1 - t / 4)
    n1 = key(t, (0, 0), (.30, -22), (.9, -10), (1.45, 6), (2.15, 24), (3.0, 40), (3.35, 58), (3.6, 56), (END, 57)); n2 = key(t, (0, 0), (.35, -16), (1.0, -10), (1.6, 8), (2.2, 14), (3.0, 20), (3.4, 30), (END, 29))
    hd = key(t, (0, 0), (.35, -18), (1.0, -6), (1.7, 14), (2.4, 4), (3.0, -14), (3.4, -46), (3.62, -42), (END, -44)); lean = key(t, (0, 0), (1.2, -4), (2.3, 6), (3.4, 14), (END, 14))
    turn('neck1', n1 + breath, 0, lean); turn('neck2', n2, lean * .3, lean * .8); turn('head', hd, lean * .4, lean * .4); turn('jaw', key(t, (0, 0), (.3, 14), (1, 4), (3.4, 6), (END, 3)))
    turn('earL', 0, 0, -key(t, (0, 0), (.3, 34), (2, 24), (3.6, 40))); turn('earR', 0, 0, key(t, (0, 0), (.3, 34), (2, 24), (3.6, 40)))
    turn('beard', key(t, (0, 0), (.4, 12), (1.4, -14), (2.3, -22), (3.4, -60), (END, -58))); turn('tail1', key(t, (0, 0), (.4, 14), (1.5, 6), (2.3, -30), (END, -28))); turn('tail2', key(t, (0, 0), (.5, 12), (1.6, 10), (2.5, -14), (END, -12))); turn('tail3', key(t, (0, 0), (.6, 12), (1.7, 14), (2.7, 14), (END, 10)))
    up()
    for k, sx in (('L', 1), ('R', -1)):
        lag = 0 if k == 'L' else .16
        fy, fz = key(t - lag, (0, (-.52, .30)), (.5, (-.52, .30)), (.95, (-.38, .34)), (1.45, (-.10, .20)), (2.1, (-.16, .17)))
        leg('fu' + k, 'fl' + k, 'ff' + k, (sx * key(t, (0, .31), (.8, .31), (2.1, .42)), fy, fz), (sx * .35, -1, .05), float(key(t - lag, (0, 0), (.5, 0), (1.3, 78), (2.1, 84))))
        hy, hz = key(t - lag, (0, (.80, .28)), (1.2, (.80, .28)), (1.6, (.55, .27)), (2.2, (.16, .17)))
        leg('hu' + k, 'hl' + k, 'hf' + k, (sx * key(t, (0, .33), (1.2, .33), (2.2, .60)), hy, hz), (sx * .55, 1, .12), float(key(t - lag, (0, 0), (1.2, 0), (2.2, 12))))
    # the moon flares, slips out of the antlers and goes home; the ring and the stars go with it
    rise = key(t, (0, (0, 0, 0)), (1.9, (0, 0, 0)), (2.6, (0, 0, .5)), (3.6, (0, .2, 2.6)), (END, (0, .4, 5.4)))
    size = float(key(t, (0, 1), (.32, 1.34), (.9, .92), (1.9, .9), (2.6, 1.12), (3.6, .8), (END - .1, .02)))
    m = M.Translation(P['head'].matrix @ rest['head'].inverted() @ rest['moon'].translation + V(rise)) @ (P['head'].matrix.to_3x3() @ rest['head'].to_3x3().inverted()).to_4x4() @ M.Rotation(0, 4, 'X') @ rest['moon'].to_3x3().to_4x4() @ M.Scale(size, 4)
    # he lets go of it: from 1.9 s on its place no longer follows the head
    if t <= 1.9: held = m.translation - V(rise)
    else: m.translation = held + V(rise)
    P['moon'].matrix = m; up()
    P['orbit'].rotation_quaternion = Q((0, 1, 0), math.radians(float(key(t, (0, 0), (1.9, 160), (END, 620))))); P['orbit'].scale = (float(key(t, (0, 1), (.32, 1.7), (1, .9), (2.6, 1), (3.6, 1.7), (END, 1.2))),) * 3; P['halo'].scale = (float(key(t, (0, 1), (.32, 1.4), (1, .9), (3.6, 1.35), (END, 1))),) * 3
    up(); lay_back()
    for b in P:
        q = b.rotation_quaternion
        if b.name in last and q.dot(last[b.name]) < 0: q.negate()
        last[b.name] = q.copy(); b.rotation_quaternion = q
        for c in ('location', 'rotation_quaternion', 'scale'): b.keyframe_insert(c, frame=f)

# ---------- out ----------
if out.endswith('.blend'): bpy.ops.wm.save_as_mainfile(filepath=out); sys.exit()
rig.hide_set(False); bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); rig.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, use_selection=True, export_animation_mode='ACTIONS', export_image_format='WEBP', export_image_quality=80, export_force_sampling=True, export_optimize_animation_size=True, export_yup=True)
print('OUT', out)
