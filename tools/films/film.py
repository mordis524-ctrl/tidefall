"""WORDS FOR MAKING A FILM with the film body (film_body.py). A scene is a script of its own (fishing.py):
   F = Film(folder, seconds)
   F.under('moves.glb', 'clip', [(second there, second here), ...])        a recorded movement (Meshy, any person) under everything, its arms and legs turned onto his
   F.turn('chest', t, x, y, z)   F.move('hips', t, x, y, z)                on top of it, degrees and meters in HIS directions (x = nod forward, y = turn to his left, z = tip to his right · x = left, y = up, z = ahead)
   F.rod(t, hand=[x, y, z], tip=[x, y, z])    the rod: where his upper hand holds it and where it points      F.grip('R', t, 1)    how much that hand is on the rod
   F.hand('L', t, place, turn, hold)   F.foot(...)                         a hand or foot at a spot        F.fist('R', t, 'rod' | 'open' | 'fish' | {...})
   F.face(t, smile=.5, lid=0)   F.look(t, [x, y, z])   F.blink(t)          the face: what isn't named stays as it was
   F.write('fishing')   ->  assets/films/fishing.json       Places are meters in the game (he is 1.83 m), x = his left, y = up, z = ahead."""
import json, sys, base64, math, numpy as np, bpy
from pathlib import Path
from mathutils import Matrix, Vector, Quaternion, Euler
from scipy.spatial.transform import Rotation as Q, Slerp
from scipy.interpolate import PchipInterpolator
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'blender-heroes/rig'))
from mocap import Moves
from film_body import TURN, FACE, PRE
REPO = Path(__file__).resolve().parents[2]; SIZE = 1.0457141779600112; RAD = math.pi / 180; BACK = TURN.inverted(); T3 = np.array(TURN.to_3x3())
NEXT = {'Arm': 'ForeArm', 'ForeArm': 'Hand', 'UpLeg': 'Leg', 'Leg': 'Foot'}
# a hand around the rod (tools/heroes/close_grip.py heroNolan hero_nolan 17): where the rod lies in it, how it slants, how far each finger bends
GRIP = {'R': dict(at=[.0226, .0708, .0342], lean=20, fist=dict(Thumb=[-16, 61.6, -1.7], Index=[5.8, 78.6, 43.8], Middle=[40.2, 66.7, 37], Ring=[59.8, 46.6, 38.9], Pinky=[76.1, 39.5, 32.9], spread=11.4)),
        'L': dict(at=[-.0217, .0767, .0316], lean=20, fist=dict(Thumb=[-10, 47.7, -.2], Index=[-3.2, 74, 54.8], Middle=[30.1, 73.4, 37.8], Ring=[54.5, 50.4, 46.2], Pinky=[70.9, 48.6, 30.2], spread=-25.9))}
SHAPES = {'open': dict(Thumb=[4, 8, 6], Index=[6, 12, 8], Middle=[9, 15, 10], Ring=[12, 18, 12], Pinky=[14, 20, 12], spread=0), 'spread': dict(Thumb=[-8, 4, 2], Index=[-6, 6, 4], Middle=[-3, 8, 5], Ring=[-3, 9, 6], Pinky=[-6, 8, 5], spread=-6), 'fish': dict(Thumb=[6, 18, 14], Index=[22, 30, 18], Middle=[24, 32, 20], Ring=[26, 32, 20], Pinky=[26, 30, 18], spread=10)}
UPPER, LOWER = .87, .545          # where on the rod his hands are (meters from the foot of ChatGPT's rod, before it is lifted; GRIP and LOW in js/films/rodParts.js)
unit = lambda v: np.asarray(v, float) / np.linalg.norm(v)


class Film:
    def __init__(s, D, seconds, fps=30):
        s.D = Path(D); bpy.ops.wm.open_mainfile(filepath=str(s.D / 'nolan_film.blend')); s.R = bpy.data.objects['nolan']; s.B = s.R.pose.bones; s.fps = fps; s.n = int(round(seconds * fps)) + 1; s.d = json.loads((s.D / 'body.json').read_text()); s.names = s.d['names']; s.up = {n: s.d['rest'][n]['up'] for n in s.names}
        s.rest = {n: np.array(BACK @ s.R.data.bones[n].matrix_local) for n in s.names}; s.rodkeys, s.grips, s.faces, s.looks, s.blinks, s.extra = [], {'L': [], 'R': []}, [], [], [], []; s.fists = {'L': [], 'R': []}; s.base = None; S = bpy.context.scene; S.frame_start, S.frame_end = 0, s.n - 1; s.axes = {x: s.joints(x) for x in 'LR'}
    fr = lambda s, t: t * s.fps

    # ---------- the recorded movement ----------
    def under(s, file, clip, keys, names=None, yaw=0., still=1.):
        """names: their bone -> ours, when it isn't found by itself. still = how much of the walking about is taken out"""
        M = Moves(file, 1.75) if names is None else names; c = M.clips[clip]; src, dst = np.array(keys, float).T; at = PchipInterpolator(dst, src)(np.clip(np.arange(s.n) / s.fps, dst[0], dst[-1])); f = np.arange(c['n']) / c['fps']
        fit = {k: k for k in M.names}; old = {k: M.rest[k] for k in M.names}; place = M.place; W = {}; mine = {n.replace(PRE, ''): n for n in s.names if n.startswith(PRE)}
        for k, n in mine.items():
            if k not in M.names: continue
            fix = np.eye(3); side = k[:4] if k.startswith('Left') else k[:5] if k.startswith('Right') else ''; part = k[len(side):]
            if side and part in NEXT: a = unit(s.rest[mine[side + NEXT[part]]][:3, 3] - s.rest[n][:3, 3]); b = unit(place[side + NEXT[part]] - place[k]); fix = Q.align_vectors([b], [a])[0].as_matrix()
            elif part == 'Hand': a = unit(s.rest[n][:3, 3] - s.rest[mine[side + 'ForeArm']][:3, 3]); b = unit(place[k] - place[side + 'ForeArm']); fix = Q.align_vectors([b], [a])[0].as_matrix()
            r = Slerp(f, Q.from_matrix(c['R'][k]))(np.clip(at, 0, f[-1])).as_matrix(); W[n] = r @ old[k].T @ fix @ s.rest[n][:3, :3]
        if yaw: Y = Q.from_euler('y', yaw, degrees=True).as_matrix(); W = {n: Y @ w for n, w in W.items()}
        legs = lambda g: np.linalg.norm(g('LeftLeg') - g('LeftUpLeg')) + np.linalg.norm(g('LeftFoot') - g('LeftLeg')); k = legs(lambda x: s.rest[mine[x]][:3, 3]) / legs(lambda x: place[x]); h = np.stack([np.interp(at, f, c['hips'][:, i]) for i in range(3)], 1); h = (h - place['Hips'] * [0, 1, 0]) * k; h[:, [0, 2]] -= h[0, [0, 2]] * still
        if yaw: h = h @ Y.T
        s.put(W, h + s.rest[PRE + 'Hips'][:3, 3]); return s

    def put(s, W, hips):
        """turns in the world -> keys on his own bones. What has no turn of its own stays at rest on its parent"""
        Rn = {n: s.rest[n][:3, :3] for n in s.names}; full = {}
        for n in s.names: u = s.up[n]; full[n] = W[n] if n in W else (full[u] @ (Rn[u].T @ Rn[n]) if u else np.repeat(Rn[n][None], s.n, 0))
        for n in s.names:
            u = s.up[n]; L = full[n] if u is None else np.swapaxes(full[u], 1, 2) @ full[n]; L0 = Rn[n] if u is None else Rn[u].T @ Rn[n]; q = Q.from_matrix(L0.T @ L).as_quat()[:, [3, 0, 1, 2]]
            for i in range(1, len(q)): q[i] *= 1 if q[i] @ q[i - 1] >= 0 else -1
            s.curve(f'pose.bones["{n}"].rotation_quaternion', q)
        r = s.rest[PRE + 'Hips']; s.curve(f'pose.bones["{PRE}Hips"].location', (hips - r[:3, 3]) @ r[:3, :3]); s.base = full

    def curve(s, path, V, frames=None):
        a = s.R.animation_data_create(); act = a.action or bpy.data.actions.new('film'); a.action = act; V = np.asarray(V, float); V = V[:, None] if V.ndim == 1 else V; fr = np.arange(len(V)) if frames is None else np.asarray(frames, float)
        for i in range(V.shape[1]):
            c = act.fcurve_ensure_for_datablock(s.R, path, index=i) if hasattr(act, 'fcurve_ensure_for_datablock') else act.fcurves.new(path, index=i); c.keyframe_points.clear() if hasattr(c.keyframe_points, 'clear') else None; c.keyframe_points.add(len(V)); c.keyframe_points.foreach_set('co', np.c_[fr, V[:, i]].ravel()); c.update()

    # ---------- on top of it ----------
    def key(s, bone, what, t, v): b = s.B[bone]; setattr(b, what, v); b.keyframe_insert(what, frame=s.fr(t))
    def turn(s, part, t, x=0, y=0, z=0):
        b = 'c_' + part; r = Q.from_matrix(np.array(BACK.to_3x3() @ s.R.data.bones[b].matrix_local.to_3x3())); w = Q.from_euler('YXZ', [y, x, z], degrees=True); q = (r.inv() * w * r).as_quat(); s.key(b, 'rotation_quaternion', t, Quaternion((q[3], *q[:3]))); return s
    def move(s, part, t, x=0, y=0, z=0): b = 'c_' + part; r = np.array(BACK.to_3x3() @ s.R.data.bones[b].matrix_local.to_3x3()); s.key(b, 'location', t, Vector(r.T @ (np.array([x, y, z]) / SIZE))); return s
    def spot(s, bone, t, M, hold):
        """a handle at a place: M = 4x4 in his own space, in the model's meters"""
        b = s.B[bone]; m = s.R.data.bones[bone].matrix_local.inverted() @ TURN @ Matrix(M.tolist()); q = m.to_quaternion(); q = -q if q.dot(b.rotation_quaternion) < 0 else q; s.key(bone, 'location', t, m.to_translation()); s.key(bone, 'rotation_quaternion', t, q); b['hold'] = float(hold); b.keyframe_insert('["hold"]', frame=s.fr(t))
    def rod(s, t, hand, tip, roll=0): s.rodkeys.append((t, hand, tip, roll)); return s
    def grip(s, side, t, k): s.grips[side].append((t, k)); return s
    def fist(s, side, t, shape): s.fists[side].append((t, {'rod': GRIP[side]['fist']}.get(shape) or SHAPES.get(shape) or shape)) if isinstance(shape, str) else s.fists[side].append((t, shape)); return s
    def face(s, t, **k): s.faces.append((t, k)); return s
    def look(s, t, at=None): s.looks.append((t, at)); return s          # None = straight ahead
    def blink(s, *ts): s.blinks += ts; return s

    # his finger joints, as fistOf() in js/weapons.js bends them
    def joints(s, x):
        H = PRE + {'L': 'Left', 'R': 'Right'}[x] + 'Hand'; p = lambda n: s.rest[n][:3, 3]; along = unit(p(H + 'Middle1') - p(H)); across = unit(p(H + 'Index1') - p(H + 'Pinky1')); palm = unit(np.cross(along, across)) * (-1 if x == 'R' else 1); out = {}
        for f in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'):
            for j in (1, 2, 3): n = H + f + str(j); nx = H + f + str(j + 1); dr = unit(p(nx) - p(n)) if nx in s.names else along; bend = palm if f != 'Thumb' else unit(palm - across * 1.5); out[n] = (f, j, s.rest[n][:3, :3].T @ unit(np.cross(dr, bend)), s.rest[n][:3, :3].T @ palm)
        R0 = s.rest[H][:3, :3]; s.palms = getattr(s, 'palms', {}); s.palms[x] = dict(along=R0.T @ along, across=R0.T @ across, palm=R0.T @ palm); return out

    def smooth(s, keys, f=lambda v: np.atleast_1d(np.asarray(v, float)), kind='pchip'):
        """keys [(t, value)] -> a value for every picture; still before the first and after the last"""
        keys = sorted(keys, key=lambda k: k[0]); T = np.array([k[0] for k in keys]); V = np.stack([f(k[1]) for k in keys]); at = np.clip(np.arange(s.n) / s.fps, T[0], T[-1]); return np.repeat(V, s.n, 0) if len(T) == 1 else PchipInterpolator(T, V)(at)

    def finish(s):
        """fingers, rod and the hands on it, one value for every picture"""
        S = bpy.context.scene
        for x in 'LR':
            if not s.fists[x]: continue
            order = [(f, j) for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky') for j in range(3)]; V = s.smooth(s.fists[x], lambda c: np.array([c[f][j] for f, j in order] + [c['spread']]))
            for n, (f, j, ax, pa) in s.axes[x].items():
                r = Q.from_rotvec(ax[None] * (V[:, order.index((f, j - 1))] * RAD)[:, None])
                if f == 'Thumb' and j == 1: r = r * Q.from_rotvec(pa[None] * (V[:, -1] * RAD)[:, None])
                s.curve(f'pose.bones["{n}"].rotation_quaternion', r.as_quat()[:, [3, 0, 1, 2]])
        s.things = {}
        if s.rodkeys:
            pos = s.smooth([(k[0], k[1]) for k in s.rodkeys]); tip = s.smooth([(k[0], unit(k[2])) for k in s.rodkeys]); roll = s.smooth([(k[0], k[3]) for k in s.rodkeys])[:, 0]; M = np.repeat(np.eye(4)[None], s.n, 0)
            for i in range(s.n): y = unit(tip[i]); x = np.array([0, -1, 0.]) + np.array([0, 0, 1e-3]); x = unit(x - y * (x @ y)); M[i, :3, :3] = Q.from_rotvec(y * roll[i] * RAD).as_matrix() @ np.stack([x, y, np.cross(x, y)], 1); M[i, :3, 3] = pos[i] / SIZE
            s.things['rod'] = M; G = {x: s.smooth(s.grips[x] or [(0, 1)])[:, 0] for x in 'LR'}; H = {x: np.zeros((s.n, 4, 4)) for x in 'LR'}
            # a fist can lie around the rod at any turn. Of all of them the one with the straightest wrist, looked for three times because the arm follows the hand
            from scipy.ndimage import gaussian_filter1d
            frame = {}
            for x in 'LR':
                P = s.palms[x]; g = GRIP[x]; ax = Q.from_rotvec(unit(np.cross(P['across'], P['along'])) * g['lean'] * RAD).apply(P['across']); al = unit(P['along'] - ax * (P['along'] @ ax)); frame[x] = (np.stack([al, ax, np.cross(al, ax)], 1), np.array(g['at']), P['along'])
            phi = {x: None for x in 'LR'}
            for turn in range(4):
                arm = {x: np.zeros((s.n, 3)) for x in 'LR'}
                for i in range(s.n):
                    S.frame_set(i)
                    for x, side in (('L', 'Left'), ('R', 'Right')): arm[x][i] = unit(np.array(((BACK @ s.B[PRE + side + 'Hand'].matrix).translation - (BACK @ s.B[PRE + side + 'ForeArm'].matrix).translation)))
                for x in 'LR':
                    F0, at, along = frame[x]; want = np.zeros(s.n)
                    for i in range(s.n): X, Z = M[i, :3, 0], M[i, :3, 2]; want[i] = np.arctan2(arm[x][i] @ Z, arm[x][i] @ X)
                    want = np.unwrap(want); new = want if phi[x] is None else phi[x] + .7 * (np.angle(np.exp(1j * (want - phi[x])))); phi[x] = gaussian_filter1d(np.unwrap(new), 2.5, mode='nearest')
                    for i in range(s.n):
                        X, Y, Z = M[i, :3, 0], M[i, :3, 1], M[i, :3, 2]; d = X * np.cos(phi[x][i]) + Z * np.sin(phi[x][i]); R = np.stack([d, Y, np.cross(d, Y)], 1) @ F0.T; h = np.eye(4); h[:3, :3] = R; h[:3, 3] = M[i, :3, 3] + Y * (0 if x == 'R' else (LOWER - UPPER) / SIZE) - R @ at; H[x][i] = h
                    s.hands(x, H[x], G[x])
            bend = {x: np.degrees(np.arccos(np.clip([(H[x][i][:3, :3] @ frame[x][2]) @ arm[x][i] for i in range(s.n)], -1, 1))) for x in 'LR'}; print('wrists bent by at most', {x: round(float(b[G[x] > .9].max()) if (G[x] > .9).any() else 0) for x, b in bend.items()})
        return s

    def hands(s, x, H, hold, soft=1.5):
        """a place for every picture. The turn of the hand is calmed a little, it comes from the recorded movement"""
        from scipy.ndimage import gaussian_filter1d
        q = Q.from_matrix(H[:, :3, :3]).as_quat()
        for i in range(1, len(q)): q[i] *= 1 if q[i] @ q[i - 1] >= 0 else -1
        b = f'c_hand.{x}'; r = np.array(BACK @ s.R.data.bones[b].matrix_local); m = np.linalg.inv(r) @ H; q = Q.from_matrix(m[:, :3, :3]).as_quat()[:, [3, 0, 1, 2]]
        for i in range(1, len(q)): q[i] *= 1 if q[i] @ q[i - 1] >= 0 else -1
        s.curve(f'pose.bones["{b}"].rotation_quaternion', q); s.curve(f'pose.bones["{b}"].location', m[:, :3, 3]); s.curve(f'pose.bones["{b}"]["hold"]', hold)

    def write(s, name, things=()):
        s.finish(); S = bpy.context.scene; keep = [n for n in s.names if n.startswith(PRE)]; q = np.zeros((s.n, len(keep), 4)); hips = np.zeros((s.n, 3)); head = np.zeros((s.n, 4, 4)); far = {'L': 0, 'R': 0}; s.seen = {n: np.zeros((s.n, 3)) for n in keep}
        for i in range(s.n):
            S.frame_set(i); M = {n: BACK @ s.B[n].matrix for n in keep}; head[i] = np.array(M[PRE + 'Head'])
            for k, n in enumerate(keep): u = s.up[n]; L = M[n] if u is None else M[u].inverted() @ M[n]; a = L.to_quaternion(); q[i, k] = [a.x, a.y, a.z, a.w]; s.seen[n][i] = np.array(M[n].translation) * SIZE
            hips[i] = M[PRE + 'Hips'].translation
            for x, side in (('L', 'Left'), ('R', 'Right')):
                if s.B[f'c_hand.{x}']['hold'] > .99: far[x] = max(far[x], ((BACK @ s.B[f'c_hand.{x}'].matrix).translation - M[PRE + side + 'Hand'].translation).length)
        for k in range(len(keep)):
            for i in range(1, s.n): q[i, k] *= 1 if q[i, k] @ q[i - 1, k] >= 0 else -1
        F = np.zeros((s.n, len(FACE))); now = {k: 0. for k in FACE}; rows = []
        for t, k in sorted(s.faces, key=lambda f: f[0]): now.update(k); rows.append((t, [now[x] for x in FACE]))
        if rows: F = s.smooth(rows)
        if s.looks:            # the eyes: where the spot lies, seen from his head as it is turned right now
            r0 = s.rest[PRE + 'Head']; eye = np.array([0, 1.612, .10]); loc = np.linalg.inv(r0) @ np.r_[eye, 1]; L = np.zeros((s.n, 2)); P = s.smooth([(t, a) for t, a in s.looks if a is not None]); on = s.smooth([(t, 0. if a is None else 1.) for t, a in s.looks])[:, 0]
            for i in range(s.n): e = (head[i] @ loc)[:3]; v = unit(r0[:3, :3] @ head[i][:3, :3].T @ (P[i] / SIZE - e)); L[i] = np.clip([v[0] / .55, v[1] / .45], -1, 1) if v[2] > 0 else [np.sign(v[0]), 0]
            # eyes jump, they don't glide: they stay where they are until the spot has moved far enough
            e = L[0].copy(); out = [e.copy()]
            for i in range(1, s.n): d = L[i] - e; e = e + d * (.62 if np.linalg.norm(d) > .22 else .12); out.append(e.copy())
            F[:, :2] += np.array(out) * on[:, None]; F[:, 2] += np.clip(-F[:, 1], 0, 1) * .28
        for t in s.blinks: a = np.arange(s.n) / s.fps - t; k = np.where(a < 0, np.clip(1 + a / .07, 0, 1), np.clip(1 - a / .13, 0, 1)); F[:, 2] = np.maximum(F[:, 2], F[:, 2] * (1 - k) + k)
        pack = lambda a, t: base64.b64encode(np.ascontiguousarray(a, t).tobytes()).decode(); things = {}
        for k, M in s.things.items():
            r = Q.from_matrix(M[:, :3, :3]).as_quat()
            for i in range(1, s.n): r[i] *= 1 if r[i] @ r[i - 1] >= 0 else -1
            things[k] = pack(np.c_[M[:, :3, 3] * SIZE, r], '<f4')
        out = REPO / 'assets/films'; out.mkdir(exist_ok=True); (out / f'{name}.json').write_text(json.dumps(dict(fps=s.fps, n=s.n, bones=[k.replace(PRE, '') for k in keep], q=pack(np.round(q * 32767), '<i2'), hips=pack(hips, '<f4'), face=pack(F, '<f4'), things=things)))
        bpy.ops.wm.save_as_mainfile(filepath=str(s.D / f'{name}.blend')); print(name, s.n, 'pictures,', (out / f'{name}.json').stat().st_size // 1024, 'KB. Hands off their place by at most (mm)', {k: round(v * 1000, 1) for k, v in far.items()}); return s
