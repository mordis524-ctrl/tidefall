"""Fit the Meshy skeleton (hero_summoner.glb) into a raw model and weigh the skin.

Every bone keeps the skeleton's own rule (+Y runs along the bone, the same roll), only turned to point down the new
limb. So any clip of the other heroes plays as it is: its local turns put a new arm exactly where the old arm was."""
import numpy as np
from glb import skeleton, raw
from joints import place, HEIGHT


def turn(a, b):
    """smallest rotation taking direction a to b"""
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)


def about(axis, ang):
    x, y, z = axis / np.linalg.norm(axis); K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3) + np.sin(ang) * K + (1 - np.cos(ang)) * K @ K


def frame(along, across):
    y = along / np.linalg.norm(along); x = across - (across @ y) * y; x /= np.linalg.norm(x); return np.stack([x, y, np.cross(x, y)], 1)


def fit(hero):
    names, parent, src, clips = skeleton('hero_summoner')
    names = [n for n in names if not n.startswith('Bone_')]
    P = place(hero); S = {n: src[n][:3, 3] for n in names}; R0 = {n: src[n][:3, :3] for n in names}; R = {}
    for n in ('Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'): R[n] = R0[n]
    for s in ('Left', 'Right'):
        R[s + 'Shoulder'] = turn(S[s + 'Arm'] - S[s + 'Shoulder'], P[s + 'Arm'] - P[s + 'Shoulder']) @ R0[s + 'Shoulder']
        arm = turn(S[s + 'ForeArm'] - S[s + 'Arm'], P[s + 'ForeArm'] - P[s + 'Arm'])
        d = P[s + 'Hand'] - P[s + 'ForeArm']; fore = turn(S[s + 'Hand'] - S[s + 'ForeArm'], d); d = d / np.linalg.norm(d)
        h = s + 'Hand'
        hand = frame(P[h + 'Middle1'] - P[h], P[h + 'Index1'] - P[h + 'Pinky1']) @ frame(S[h + 'Middle1'] - S[h], S[h + 'Index1'] - S[h + 'Pinky1']).T
        # A palm that faces another way than the skeleton's: spread that twist over the whole arm, so no wrist wrings.
        q = hand @ fore.T; tw = np.arctan2(np.array([q[2, 1] - q[1, 2], q[0, 2] - q[2, 0], q[1, 0] - q[0, 1]]) @ d / 2, (np.trace(q) - 1) / 2)
        print(hero, s, 'palm twist', round(float(np.degrees(tw)), 1))
        ad = P[s + 'ForeArm'] - P[s + 'Arm']
        R[s + 'Arm'] = about(ad, tw * .4) @ arm @ R0[s + 'Arm']; R[s + 'ForeArm'] = about(d, tw * .85) @ fore @ R0[s + 'ForeArm']; R[h] = hand @ R0[h]
        for f in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'):
            for i in (1, 2, 3):
                n = f'{h}{f}{i}'; ds = R0[n][:, 1]; R[n] = turn(hand @ ds, P[f'{h}{f}{i + 1}'] - P[n]) @ hand @ R0[n]
        for a, b in (('UpLeg', 'Leg'), ('Leg', 'Foot')): R[s + a] = turn(S[s + b] - S[s + a], P[s + b] - P[s + a]) @ R0[s + a]
        # feet: only their heading changes, so a foot that is flat on the ground stays flat
        a, b = (Q[s + 'ToeBase'] - Q[s + 'Foot'] for Q in (S, P)); yaw = np.arctan2(b[0], b[2]) - np.arctan2(a[0], a[2])
        for n in ('Foot', 'ToeBase'): R[s + n] = about(np.array([0, 1., 0]), yaw) @ R0[s + n]
    rest = {}
    for n in names: m = np.eye(4); m[:3, :3] = R[n]; m[:3, 3] = P[n]; rest[n] = m
    return names, {n: parent[n] for n in names}, rest, P


def tails(P):
    """bone name -> its far end, for the bones that carry skin"""
    T = {'Hips': P['Spine'], 'Spine': P['Spine1'], 'Spine1': P['Spine2'], 'Spine2': P['Neck'], 'Neck': P['Head'], 'Head': P['Head'] + [0, .22, 0]}
    for s in ('Left', 'Right'):
        for a, b in (('Shoulder', 'Arm'), ('Arm', 'ForeArm'), ('ForeArm', 'Hand'), ('UpLeg', 'Leg'), ('Leg', 'Foot'), ('Foot', 'ToeBase')): T[s + a] = P[s + b]
        T[s + 'Hand'] = P[s + 'HandMiddle1'] * .8 + P[s + 'Hand'] * .2
        T[s + 'ToeBase'] = P[s + 'ToeBase'] + [.02 if s == 'Left' else -.02, .01, .08]
        for f in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'):
            for i in (1, 2, 3): T[f'{s}Hand{f}{i}'] = P[f'{s}Hand{f}{i + 1}']
    return T


def heat(v, faces, names, P):
    """Blender's bone heat weights, (vertices, names)"""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    z = lambda p: (p[0] * 10, -p[2] * 10, p[1] * 10)          # Blender is Z up; ten times bigger keeps small fingers apart
    me = bpy.data.meshes.new('m'); me.from_pydata([z(p) for p in v], [], faces.tolist()); ob = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(ob)
    ar = bpy.data.armatures.new('a'); ao = bpy.data.objects.new('a', ar); bpy.context.collection.objects.link(ao)
    bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT'); T = tails(P)
    for n in names: e = ar.edit_bones.new(n); e.head = z(P[n]); e.tail = z(T[n])
    bpy.ops.object.mode_set(mode='OBJECT'); ob.select_set(True); ao.select_set(True); bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    W = np.zeros((len(v), len(names))); at = {g.index: names.index(g.name) for g in ob.vertex_groups}
    for x in me.vertices:
        for g in x.groups: W[x.index, at[g.group]] = g.weight
    s = W.sum(1, keepdims=True); print('heat: unweighted vertices', int((s < 1e-6).sum())); return np.divide(W, s, out=np.zeros_like(W), where=s > 1e-6)


def four(W):
    """best four joints of every vertex, summing to one"""
    J = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, J, 1); w[w < .004] = 0; w /= w.sum(1, keepdims=True); J[w == 0] = 0
    return J, w
