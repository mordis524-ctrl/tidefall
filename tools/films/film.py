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
# the free move packs (branch originals, moves/): their bones under our names
UAL = {'pelvis': 'Hips', 'spine_01': 'Spine', 'spine_02': 'Spine1', 'spine_03': 'Spine2', 'neck_01': 'Neck', 'Head': 'Head', **{a + e: S + b for e, S in (('_l', 'Left'), ('_r', 'Right')) for a, b in (('clavicle', 'Shoulder'), ('upperarm', 'Arm'), ('lowerarm', 'ForeArm'), ('hand', 'Hand'), ('thigh', 'UpLeg'), ('calf', 'Leg'), ('foot', 'Foot'), ('ball', 'ToeBase'))}}
class Pack(Moves):
    def __init__(s, file):
        import mocap; was, read = mocap.bare, mocap.read_glb
        def mine(p):
            j, b, x = read(p); sk = j['skins'][0]; N = [was(n.get('name', '')) for n in j['nodes']]; keep = [i for i, k in enumerate(sk['joints']) if N[k] in UAL]
            if len(keep) < 15: return j, b, x
            ib = mocap.accessor(j, b, x, sk['inverseBindMatrices'])[keep]; real = mocap.accessor; mocap.accessor = lambda J, B, X, i: ib if i == 'kept' else real(J, B, X, i); s.undo = lambda: setattr(mocap, 'accessor', real)
            for n in j['nodes']: n['name'] = UAL.get(was(n.get('name', '')), n.get('name', ''))
            sk['joints'] = [sk['joints'][i] for i in keep]; sk['inverseBindMatrices'] = 'kept'; return j, b, x
        mocap.read_glb = mine; s.undo = lambda: None
        try: super().__init__(file, 1.75)
        finally: mocap.read_glb = read; s.undo()
unit = lambda v: np.asarray(v, float) / np.linalg.norm(v)


class Film:
    def __init__(s, D, seconds, fps=30):
        s.D = Path(D); bpy.ops.wm.open_mainfile(filepath=str(s.D / 'nolan_film.blend')); s.R = bpy.data.objects['nolan']; s.B = s.R.pose.bones; s.fps = fps; s.n = int(round(seconds * fps)) + 1; s.d = json.loads((s.D / 'body.json').read_text()); s.names = s.d['names']; s.up = {n: s.d['rest'][n]['up'] for n in s.names}
        s.rest = {n: np.array(BACK @ s.R.data.bones[n].matrix_local) for n in s.names}; s.rodkeys, s.grips, s.faces, s.looks, s.blinks, s.extra = [], {'L': [], 'R': []}, [], [], [], {}; s.packs, s.layer, s.turns, s.moves, s.palmkeys, s.feet = {}, None, {}, {}, {'L': [], 'R': []}, {'L': [], 'R': []}; s.fists = {'L': [], 'R': []}; s.base = None; S = bpy.context.scene; S.frame_start, S.frame_end = 0, s.n - 1; s.axes = {x: s.joints(x) for x in 'LR'}
    fr = lambda s, t: t * s.fps

    # ---------- the recorded movement ----------
    def under(s, file, clip, keys, weight=((0, 1),), yaw=0., still=1., mirror=False, place=None):
        """keys [(second there, second here)...], weight [(second, 0..1)...]: several lie one over the other. still = how much of the walking about is taken out. place = the second whose hips count as his own spot"""
        M = s.packs.setdefault(str(file), None) or s.packs.__setitem__(str(file), Pack(file)) or s.packs[str(file)]; c = M.clips[clip]; dst, src = np.array([(b, a) for a, b in keys], float).T; at = PchipInterpolator(dst, src)(np.clip(np.arange(s.n) / s.fps, dst[0], dst[-1])) if len(dst) > 1 else np.full(s.n, src[0]); f = np.arange(c['n']) / c['fps']
        if len(keys) == 2 and keys[1][0] > f[-1] + .01: at = at % f[-1]          # a loop that goes on
        W = {}; mine = {n.replace(PRE, ''): n for n in s.names if n.startswith(PRE)}; spot = M.place
        for k, n in mine.items():
            if k not in M.names: continue
            fix = np.eye(3); side = k[:4] if k.startswith('Left') else k[:5] if k.startswith('Right') else ''; part = k[len(side):]
            if side and part in NEXT: a = unit(s.rest[mine[side + NEXT[part]]][:3, 3] - s.rest[n][:3, 3]); b = unit(spot[side + NEXT[part]] - spot[k]); fix = Q.align_vectors([b], [a])[0].as_matrix()
            elif part == 'Hand': a = unit(s.rest[n][:3, 3] - s.rest[mine[side + 'ForeArm']][:3, 3]); b = unit(spot[k] - spot[side + 'ForeArm']); fix = Q.align_vectors([b], [a])[0].as_matrix()
            r = Slerp(f, Q.from_matrix(c['R'][k]))(np.clip(at, 0, f[-1])).as_matrix(); W[n] = r @ M.rest[k].T @ fix @ s.rest[n][:3, :3]
        if yaw: Y = Q.from_euler('y', yaw, degrees=True).as_matrix(); W = {n: Y @ w for n, w in W.items()}
        legs = lambda g: np.linalg.norm(g('LeftLeg') - g('LeftUpLeg')) + np.linalg.norm(g('LeftFoot') - g('LeftLeg')); k = legs(lambda x: s.rest[mine[x]][:3, 3]) / legs(lambda x: spot[x]); h = np.stack([np.interp(at, f, c['hips'][:, i]) for i in range(3)], 1); h = (h - spot['Hips'] * [0, 1, 0]) * k; own = np.array([np.interp(place, f, c['hips'][:, i]) for i in range(3)]) * k if place is not None else h[0]; h[:, [0, 2]] -= own[[0, 2]] * still
        if yaw: h = h @ Y.T
        h = h + s.rest[PRE + 'Hips'][:3, 3]; w = s.smooth(list(weight))[:, 0]
        if s.layer is None: s.layer = (W, h)
        else:
            A, ha = s.layer
            for n in W: qa, qb = Q.from_matrix(A[n]), Q.from_matrix(W[n]); A[n] = (Q.from_rotvec((qb * qa.inv()).as_rotvec() * w[:, None]) * qa).as_matrix()
            s.layer = (A, ha + (h - ha) * w[:, None])
        return s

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
    def turn(s, part, t, x=0, y=0, z=0): s.turns.setdefault(part, []).append((t, [x, y, z])); return s
    def move(s, part, t, x=0, y=0, z=0): s.moves.setdefault(part, []).append((t, [x, y, z])); return s
    def palm(s, side, t, at, along, out, hold=1): s.palmkeys[side].append((t, at, unit(along), unit(out), hold)); return s          # at = the middle of his palm, along = where his fingers point, out = where the palm looks
    def foot(s, side, t, x, z, up=0, yaw=0, toe=0): s.feet[side].append((t, [x, up, z, yaw, toe])); return s          # where his ankle stands. toe = heel lifted, degrees
    def thing(s, name, t, at, turn=(0, 0, 0)): s.extra.setdefault(name, []).append((t, at, Q.from_euler('YXZ', [turn[1], turn[0], turn[2]], degrees=True))); return s          # anything else that moves with the film: the fish
    def handles(s):
        """what was asked for with turn, move and foot, a value for every picture"""
        if s.layer: s.put(*s.layer)
        rest = lambda b: np.array((BACK @ s.R.data.bones[b].matrix_local))
        for p, K in s.turns.items(): b = 'c_' + p; r = Q.from_matrix(rest(b)[:3, :3]); v = s.smooth(K); w = Q.from_euler('YXZ', v[:, [1, 0, 2]], degrees=True); s.curve(f'pose.bones["{b}"].rotation_quaternion', (r.inv() * w * r).as_quat()[:, [3, 0, 1, 2]])
        for p, K in s.moves.items(): b = 'c_' + p; s.curve(f'pose.bones["{b}"].location', s.smooth(K) / SIZE @ rest(b)[:3, :3])
        for x, K in s.feet.items():
            if not K: continue
            b = f'c_foot.{x}'; r = rest(b); v = s.smooth(K); w = Q.from_euler('YX', v[:, [3, 4]], degrees=True).as_matrix(); H = np.repeat(np.eye(4)[None], s.n, 0); H[:, :3, :3] = w @ r[:3, :3]; lift = np.sin(np.clip(v[:, 4], 0, 90) * RAD) * .135; H[:, :3, 3] = np.stack([v[:, 0] / SIZE, r[1, 3] + v[:, 1] / SIZE + lift, v[:, 2] / SIZE], 1); s.hands(x, H, np.ones(s.n), 'foot')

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
        S = bpy.context.scene; s.handles()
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
            for i in range(s.n):          # the reel hangs under it and turns along, it never jumps to the other side
                y = unit(tip[i]); x = np.array([0, -1, 0.]) if i == 0 else before; x = unit(x - y * (x @ y)); before = x; M[i, :3, :3] = Q.from_rotvec(y * roll[i] * RAD).as_matrix() @ np.stack([x, y, np.cross(x, y)], 1); M[i, :3, 3] = pos[i] / SIZE
            s.things['rod'] = M; G = {x: s.smooth(s.grips[x] or [(0, 1)])[:, 0] for x in 'LR'}; H = {x: np.zeros((s.n, 4, 4)) for x in 'LR'}
            # a fist can lie around the rod at any turn. Of all of them the one with the straightest wrist, looked for three times because the arm follows the hand
            from scipy.ndimage import gaussian_filter1d
            frame = {}
            for x in 'LR':
                P = s.palms[x]; g = GRIP[x]; ax = Q.from_rotvec(unit(np.cross(P['across'], P['along'])) * g['lean'] * RAD).apply(P['across']); al = unit(P['along'] - ax * (P['along'] @ ax)); frame[x] = (np.stack([al, ax, np.cross(al, ax)], 1), np.array(g['at']), P['along'])
            phi = {x: None for x in 'LR'}; M0 = M.copy(); push = np.zeros((s.n, 3))
            for turn in range(6):
                made = s.arms(); arm = {x: np.stack([unit(m[PRE + k + 'Hand'][1] - m[PRE + k + 'ForeArm'][1]) for m in made]) for x, k in (('L', 'Left'), ('R', 'Right'))}
                # a rod he can't reach comes nearer, not his arm longer
                if turn:
                    for x in 'LR': push += s.miss[x] * (G[x] > .5)[:, None] * 1.05
                    push = gaussian_filter1d(push, 2, axis=0, mode='nearest'); M[:, :3, 3] = M0[:, :3, 3] - push * np.clip(G['R'], 0, 1)[:, None]
                for x in 'LR':
                    F0, at, along = frame[x]; want = np.zeros(s.n)
                    for i in range(s.n): X, Z = M[i, :3, 0], M[i, :3, 2]; want[i] = np.arctan2(arm[x][i] @ Z, arm[x][i] @ X)
                    want = np.unwrap(want); new = want if phi[x] is None else phi[x] + .7 * (np.angle(np.exp(1j * (want - phi[x])))); sure = np.array([1 - (arm[x][i] @ M[i, :3, 1]) ** 2 for i in range(s.n)]) ** 2 + 1e-4; phi[x] = gaussian_filter1d(np.unwrap(new) * sure, 4, mode='nearest') / gaussian_filter1d(sure, 4, mode='nearest')          # an arm that lies along the rod doesn't know how to turn: the pictures around it tell
                    for i in range(s.n):
                        X, Y, Z = M[i, :3, 0], M[i, :3, 1], M[i, :3, 2]; d = X * np.cos(phi[x][i]) + Z * np.sin(phi[x][i]); R = np.stack([d, Y, np.cross(d, Y)], 1) @ F0.T; h = np.eye(4); h[:3, :3] = R; h[:3, 3] = M[i, :3, 3] + Y * (0 if x == 'R' else (LOWER - UPPER) / SIZE) - R @ at; H[x][i] = h
                    s.hands(x, *s.mixed(x, H[x], G[x]))
            bend = {x: np.degrees(np.arccos(np.clip([(H[x][i][:3, :3] @ frame[x][2]) @ arm[x][i] for i in range(s.n)], -1, 1))) for x in 'LR'}; print('wrists bent by at most', {x: round(float(b[G[x] > .9].max()) if (G[x] > .9).any() else 0) for x, b in bend.items()})
        return s

    def mixed(s, x, H, g):
        """from the rod to wherever else his palm has to be, and back"""
        K = sorted(s.palmkeys[x], key=lambda k: k[0])
        if not K: return H, g
        P = s.palms[x]; A = np.stack([P['along'], P['palm'], np.cross(P['along'], P['palm'])], 1); mid = P['along'] * .078 + P['palm'] * .030; T = [k[0] for k in K]; R = []
        for k in K: o = unit(k[3] - k[2] * (k[3] @ k[2])); R.append(np.stack([k[2], o, np.cross(k[2], o)], 1) @ A.T)
        at = np.clip(np.arange(s.n) / s.fps, T[0], T[-1]); u = s.smooth([(t, i) for i, t in enumerate(T)])[:, 0] if len(K) > 1 else np.zeros(s.n); r = Slerp(np.arange(len(K)), Q.from_matrix(R))(np.clip(u, 0, len(K) - 1)) if len(K) > 1 else Q.from_matrix(np.repeat(R[0][None], s.n, 0)); pos = s.smooth([(k[0], k[1]) for k in K]) / SIZE - r.apply(mid); hold = s.smooth([(k[0], k[4]) for k in K])[:, 0]
        a, b = Q.from_matrix(H[:, :3, :3]), r; m = Q.from_rotvec((a * b.inv()).as_rotvec() * g[:, None]) * b; O = np.repeat(np.eye(4)[None], s.n, 0); O[:, :3, :3] = m.as_matrix(); O[:, :3, 3] = pos + (H[:, :3, 3] - pos) * g[:, None]; return O, g + (1 - g) * hold

    def hands(s, x, H, hold, part='hand'):
        """a place for every picture"""
        b = f'c_{part}.{x}'; r = np.array(BACK @ s.R.data.bones[b].matrix_local); m = np.linalg.inv(r) @ H; q = Q.from_matrix(m[:, :3, :3]).as_quat()[:, [3, 0, 1, 2]]
        for i in range(1, len(q)): q[i] *= 1 if q[i] @ q[i - 1] >= 0 else -1
        s.curve(f'pose.bones["{b}"].rotation_quaternion', q); s.curve(f'pose.bones["{b}"].location', m[:, :3, 3]); s.curve(f'pose.bones["{b}"]["hold"]', hold)

    def arms(s, every=None):
        """his arms worked out exactly: the hand is where its handle is, the elbow hangs down and out. Blender's own way stops too early now and then.  -> {picture: {bone: 4x4}} in his own space"""
        from scipy.ndimage import gaussian_filter1d
        S = bpy.context.scene; N = range(s.n); A = {x: dict(S=np.zeros((s.n, 3)), E=np.zeros((s.n, 3)), H=np.zeros((s.n, 4, 4)), F=np.zeros((s.n, 4, 4)), U=np.zeros((s.n, 4, 4)), T=np.zeros((s.n, 4, 4)), k=np.zeros(s.n), C=np.zeros((s.n, 3, 3))) for x in 'LR'}; c0 = s.rest[PRE + 'Spine2'][:3, :3]
        for i in N:
            S.frame_set(i); g = lambda n: np.array(BACK @ s.B[n].matrix)
            for x, side in (('L', 'Left'), ('R', 'Right')): a = A[x]; a['U'][i], a['F'][i], a['H'][i], a['T'][i], a['k'][i] = g(PRE + side + 'Arm'), g(PRE + side + 'ForeArm'), g(PRE + side + 'Hand'), g(f'c_hand.{x}'), s.B[f'c_hand.{x}']['hold']; a['C'][i] = g(PRE + 'Spine2')[:3, :3] @ c0.T
        out = [{} for _ in N]; n1 = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True); s.off = {}
        for x, side in (('L', 'Left'), ('R', 'Right')):
            a = A[x]; sh, el, ha = a['U'][:, :3, 3], a['F'][:, :3, 3], a['H'][:, :3, 3]; l1 = np.linalg.norm(el - sh, axis=1).mean(); l2 = np.linalg.norm(ha - el, axis=1).mean(); k = a['k'][:, None]; W = ha + (a['T'][:, :3, 3] - ha) * k; d = W - sh; L = np.linalg.norm(d, axis=1); far = np.minimum(L, (l1 + l2) * .995); u = d / L[:, None]; s.off[x] = (L - far) * a['k']; s.miss = getattr(s, 'miss', {}); s.miss[x] = d / L[:, None] * ((L - far) * a['k'])[:, None]; sx = 1 if x == 'L' else -1
            hint = np.einsum('nij,j->ni', a['C'], np.array([sx * .80, -.52, -.28])); mid = el - sh; was = mid - u * (mid * u).sum(1, keepdims=True); hint = hint - u * (hint * u).sum(1, keepdims=True); pole = n1(gaussian_filter1d(n1(hint) * k + n1(was + 1e-9) * (1 - k), 2, axis=0, mode='nearest')); pole = n1(pole - u * (pole * u).sum(1, keepdims=True))
            co = np.clip((l1 ** 2 + far ** 2 - l2 ** 2) / (2 * l1 * far), -1, 1); E = sh + u * (l1 * co)[:, None] + pole * (l1 * np.sqrt(1 - co ** 2))[:, None]; Wr = sh + u * far[:, None]
            Y = s.rest[PRE + side + 'Hand'][:3, :3]; Fr = s.rest[PRE + side + 'ForeArm'][:3, :3]; tw = np.zeros(s.n); RU, RF, RH = [], [], []
            for i in N:
                r = lambda M, old, new: Q.align_vectors([n1(new)], [n1(old)])[0].as_matrix() @ M; ru = r(a['U'][i][:3, :3], el[i] - sh[i], E[i] - sh[i]); rf0 = Q.align_vectors([n1(E[i] - sh[i])], [n1(el[i] - sh[i])])[0].as_matrix() @ a['F'][i][:3, :3]; cur = Q.align_vectors([n1(E[i] - sh[i])], [n1(el[i] - sh[i])])[0].as_matrix() @ (ha[i] - el[i]); rf = r(rf0, cur, Wr[i] - E[i])
                rh = (Q.from_rotvec((Q.from_matrix(a['T'][i][:3, :3]) * Q.from_matrix(a['H'][i][:3, :3]).inv()).as_rotvec() * a['k'][i]) * Q.from_matrix(a['H'][i][:3, :3])).as_matrix(); ax = n1(Wr[i] - E[i]); q = Q.from_matrix(rh @ (rf @ Fr.T @ Y).T).as_quat(); tw[i] = 2 * np.arctan2(q[:3] @ ax, q[3]); RU.append(ru); RF.append(rf); RH.append(rh)
            tw = np.unwrap(tw); tw -= 2 * np.pi * np.round(np.median(tw) / (2 * np.pi))
            # the forearm turns along with the hand, and the upper arm a little, as bones do, or the wrist looks wrung out
            for i in N:
                ax = n1(Wr[i] - E[i]); au = n1(E[i] - sh[i]); b = {}; b[PRE + side + 'Arm'] = (Q.from_rotvec(au * tw[i] * .18).as_matrix() @ RU[i], sh[i]); b[PRE + side + 'ForeArm'] = (Q.from_rotvec(ax * tw[i] * .62).as_matrix() @ RF[i], E[i]); b[PRE + side + 'Hand'] = (RH[i], Wr[i]); out[i].update(b)
            s.wrung = getattr(s, 'wrung', {}); s.wrung[x] = tw
        return out

    def stand(s, i, arms, keep):
        """every bone of picture i in his own space, with the exact arms and the fingers that hang on them"""
        M = {n: BACK @ s.B[n].matrix for n in keep}; new = {}
        for n in keep:
            if n in arms: m = Matrix(arms[n][0].tolist()).to_4x4(); m.translation = Vector(arms[n][1].tolist()); new[n] = m
            elif s.up[n] in new: new[n] = new[s.up[n]] @ (M[s.up[n]].inverted() @ M[n])
            else: continue
        M.update(new); return M

    def jumps(s, most=90):
        """where something jerks: how hard each joint changes its speed (m/s in one picture times 30). A real blow reaches 60 to 90"""
        L = []
        for n, p in s.seen.items():
            if 'Hand' in n and not n.endswith('Hand'): continue
            a = np.linalg.norm(p[2:] - 2 * p[1:-1] + p[:-2], axis=1) * s.fps ** 2; i = int(a.argmax())
            if a[i] > most: L.append((round(float(a[i])), n.replace(PRE, ''), round((i + 1) / s.fps, 2)))
        for x, v in s.wrung.items():
            r = np.abs(np.degrees(np.diff(v))) ; i = int(r.argmax()); print(f'forearm {x} turns fastest at {i / s.fps:.2f}: {r[i]:.0f} degrees in one picture')
        print('jerks:', sorted(L, reverse=True)[:12] or 'none')

    def write(s, name, things=()):
        s.finish(); S = bpy.context.scene; keep = [n for n in s.names if n.startswith(PRE)]; q = np.zeros((s.n, len(keep), 4)); hips = np.zeros((s.n, 3)); head = np.zeros((s.n, 4, 4)); far = {'L': 0, 'R': 0}; late = {'L': [], 'R': []}; s.seen = {n: np.zeros((s.n, 3)) for n in keep}; made = s.arms()
        for i in range(s.n):
            S.frame_set(i); M = s.stand(i, made[i], keep); head[i] = np.array(M[PRE + 'Head'])
            for k, n in enumerate(keep): u = s.up[n]; L = M[n] if u is None else M[u].inverted() @ M[n]; a = L.to_quaternion(); q[i, k] = [a.x, a.y, a.z, a.w]; s.seen[n][i] = np.array(M[n].translation) * SIZE
            hips[i] = M[PRE + 'Hips'].translation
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
        for k, K in s.extra.items():
            K = sorted(K, key=lambda q: q[0]); T = [q[0] for q in K]; M = np.repeat(np.eye(4)[None], s.n, 0); M[:, :3, 3] = s.smooth([(q[0], q[1]) for q in K]) / SIZE; u = np.clip(np.interp(np.arange(s.n) / s.fps, T, np.arange(len(T))), 0, len(T) - 1); M[:, :3, :3] = Slerp(np.arange(len(T)), Q.concatenate([q[2] for q in K]))(u).as_matrix() if len(T) > 1 else K[0][2].as_matrix(); s.things[k] = M
        for k, M in s.things.items():
            r = Q.from_matrix(M[:, :3, :3]).as_quat()
            for i in range(1, s.n): r[i] *= 1 if r[i] @ r[i - 1] >= 0 else -1
            things[k] = pack(np.c_[M[:, :3, 3] * SIZE, r], '<f4')
        out = REPO / 'assets/films'; out.mkdir(exist_ok=True); (out / f'{name}.json').write_text(json.dumps(dict(fps=s.fps, n=s.n, bones=[k.replace(PRE, '') for k in keep], q=pack(np.round(q * 32767), '<i2'), hips=pack(hips, '<f4'), face=pack(F, '<f4'), things=things)))
        s.jumps(); bpy.ops.wm.save_as_mainfile(filepath=str(s.D / f'{name}.blend')); print(name, s.n, 'pictures,', (out / f'{name}.json').stat().st_size // 1024, 'KB. Hands off their place by at most (mm)', {x: (round(float(v.max()) * 1000), 'at', round(float(v.argmax()) / s.fps, 2)) for x, v in s.off.items()}, 'hands turned against the forearm by', {x: [round(float(np.degrees(f(v)))) for f in (np.min, np.max)] for x, v in s.wrung.items()}); return s
