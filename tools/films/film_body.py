"""THE FILM BODY, step 2: Nolan as he stands in the game, in Blender, with handles to move him by.
   python3 tools/films/film_body.py <folder of body.mjs>   ->  <folder>/nolan_film.blend        (pip install bpy; Python 3.13 takes bpy 5.x)
His 58 bones have their names and places from the game, so whatever he does here he does there. Handles (bones starting with c_):
  c_hips, c_spine, c_chest, c_neck, c_head        turn and move that part ON TOP of the recorded movement (at rest = nothing changes)
  c_hand.L/R, c_foot.L/R                          where a hand or foot has to be; `hold` (0..1) says how much. The arm or leg follows by itself, elbow and knee stay where the recorded movement has them
  c_elbow.L/R, c_knee.L/R                         swing an elbow or a knee around
  c_eyes                                          the spot he looks at
The fingers are keyed on their own bones, lids, mouth and brows are numbers of the armature (face_*). tools/films/film.py has words for all of it."""
import json, sys, base64, numpy as np, bpy
from pathlib import Path
from mathutils import Matrix, Vector, Quaternion
TURN = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))          # the game's up is y, Blender's is z
FACE = ['x', 'y', 'lid', 'low', 'open', 'smile', 'brow', 'frown', 'round']; PRE = 'mixamorig'


def main(D):
    d = json.loads((D / 'body.json').read_text()); f = lambda k, n, t=np.float32, o=d: np.frombuffer(base64.b64decode(o[k]), t).reshape(-1, n)
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.fps = 30
    P, I, W, J, U = f('pos', 3), f('index', 3, np.uint32), f('sw', 4), f('si', 4).astype(int), f('uv', 2); rest = {}
    def world(n):
        if n not in rest: r = d['rest'][n]; m = Matrix.LocRotScale(Vector(r['p']), Quaternion((r['q'][3], *r['q'][:3])), None); rest[n] = world(r['up']) @ m if r['up'] else m
        return rest[n]
    A = bpy.data.armatures.new('nolan'); R = bpy.data.objects.new('nolan', A); S.collection.objects.link(R); bpy.context.view_layer.objects.active = R; bpy.ops.object.mode_set(mode='EDIT'); E = {}
    for n in d['names']: b = A.edit_bones.new(n); b.head = (0, 0, 0); b.tail = (0, .04, 0); E[n] = b
    for n in d['names']:
        kids = [k for k in d['names'] if d['rest'][k]['up'] == n and not k.startswith('x_')]; main_ = {'LeftHand': 'Middle1', 'RightHand': 'Middle1', 'Hips': 'Spine', 'Spine2': 'Neck'}.get(n.replace(PRE, '')); kids = [k for k in kids if k.endswith(main_)] if main_ else kids; L = (world(kids[0]).translation - world(n).translation).length if kids else .03
        E[n].length = max(L, .01); E[n].matrix = TURN @ world(n); E[n].length = max(L, .01); up = d['rest'][n]['up']; E[n].parent = E[up] if up else None; E[n].use_connect = False
    def handle(n, like, at=None, flat=False):
        b = A.edit_bones.new(n); b.head = (0, 0, 0); b.tail = (0, 0, .1); m = (TURN @ world(PRE + like)) if like else Matrix.Identity(4); m = Matrix.Translation(at if at is not None else m.translation) @ (Matrix.Identity(4) if flat else m.to_3x3().to_4x4()); b.matrix = m; b.length = .1; b.use_deform = False
    for n, k in (('hips', 'Hips'), ('spine', 'Spine'), ('chest', 'Spine2'), ('neck', 'Neck'), ('head', 'Head')): handle('c_' + n, k)
    for s, side in (('L', 'Left'), ('R', 'Right')):
        handle(f'c_hand.{s}', side + 'Hand'); handle(f'c_foot.{s}', side + 'Foot'); handle(f'c_elbow.{s}', side + 'Arm'); handle(f'c_knee.{s}', side + 'UpLeg')
    handle('c_eyes', None, Vector((0, -2, 1.61)), True); bpy.ops.object.mode_set(mode='POSE'); B = R.pose.bones
    for b in B: b.rotation_mode = 'QUATERNION'
    def rule(bone, kind, to, **k):
        c = B[bone].constraints.new(kind); c.target = R; c.subtarget = to
        for a, v in k.items(): setattr(c, a, v)
        return c
    # on top of the recorded movement, in the part's own directions
    for n, k in (('hips', 'Hips'), ('spine', 'Spine'), ('chest', 'Spine2'), ('neck', 'Neck'), ('head', 'Head')):
        rule(PRE + k, 'COPY_ROTATION', 'c_' + n, mix_mode='AFTER', target_space='LOCAL', owner_space='LOCAL')
        if n == 'hips': rule(PRE + k, 'COPY_LOCATION', 'c_' + n, use_offset=True, target_space='LOCAL', owner_space='LOCAL')
    for s, side in (('L', 'Left'), ('R', 'Right')):
        rule(PRE + side + 'Arm', 'COPY_ROTATION', f'c_elbow.{s}', mix_mode='AFTER', target_space='LOCAL', owner_space='LOCAL'); rule(PRE + side + 'UpLeg', 'COPY_ROTATION', f'c_knee.{s}', mix_mode='AFTER', target_space='LOCAL', owner_space='LOCAL')
        for end, last, mid in (('hand', 'Hand', 'ForeArm'), ('foot', 'Foot', 'Leg')):
            h = f'c_{end}.{s}'; B[h]['hold'] = 0.0; cs = [rule(PRE + side + mid, 'IK', h, chain_count=2, iterations=200, use_stretch=False), rule(PRE + side + last, 'COPY_ROTATION', h)]
            for c in cs: v = c.driver_add('influence').driver; v.type = 'AVERAGE'; q = v.variables.new(); q.targets[0].id = R; q.targets[0].data_path = f'pose.bones["{h}"]["hold"]'
    for n in FACE: R['face_' + n] = 0.0
    bpy.ops.object.mode_set(mode='OBJECT')
    def mesh(name, P, I, color): m = bpy.data.meshes.new(name); m.from_pydata([(p[0], -p[2], p[1]) for p in P.tolist()], [], I.tolist()); o = bpy.data.objects.new(name, m); S.collection.objects.link(o); mt = bpy.data.materials.new(name); mt.diffuse_color = color; m.materials.append(mt); return o
    o = mesh('body', P, I, (.8, .7, .6, 1)); o.parent = R; G = [o.vertex_groups.new(name=n) for n in d['names']]
    for v in range(len(P)):
        for k in range(4):
            if W[v, k] > 0: G[J[v, k]].add([v], float(W[v, k]), 'ADD')
    m = o.modifiers.new('bones', 'ARMATURE'); m.object = R
    bpy.ops.wm.save_as_mainfile(filepath=str(D / 'nolan_film.blend')); print('bones', len(B), 'corners', len(P))


if __name__ == '__main__': main(Path(sys.argv[-1]))
