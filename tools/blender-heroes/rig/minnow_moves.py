"""Minnow's moves (minnow.py): sitting, sleeping (one quiet moment of it, breathing) and talking are the Mixamo motions off Nell's file (docs/MOTIONS.md), walking and running come from the free move pack and are made lighter for her:
her hips sway and turn, her feet go closer to one line, her chest answers, her hands are loose. Standing and waving are made here with body.py. Her fingers are always her own: a relaxed hand, never the recorded one.
The pack:  git show origin/originals:moves/UAL1_Standard.zip > /tmp/ual1.zip      (unzip outside the repo), then
           node tools/heroes/pack-dump.mjs <pack.json> Walk_Loop Jog_Fwd_Loop --glb=<UAL1_Standard.glb>      and PACK=<pack.json> in front of minnow.py"""
import os, sys, json
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as Q, Slerp
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]; sys.path[:0] = [str(HERE), str(ROOT / 'tools/films')]
import motions as M
from retarget_mixamo import soften, unit, smooth
from body import Body as Poser

SIDES = ('Left', 'Right'); FING = ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'); RAD = np.pi / 180
MAP = dict(Hips='pelvis', Spine='spine_01', Spine1='spine_02', Spine2='spine_03', Neck='neck_01', Head='Head')
for s in SIDES:
    for a, b in dict(Shoulder='clavicle', Arm='upperarm', ForeArm='lowerarm', Hand='hand', UpLeg='thigh', Leg='calf', Foot='foot', ToeBase='ball').items(): MAP[s + a] = f'{b}_{s[0].lower()}'
    for f in FING:
        for i in (1, 2, 3): MAP[f'{s}Hand{f}{i}'] = f'{f.lower()}_0{i}_{s[0].lower()}'
Y = lambda a: Q.from_euler('y', a, degrees=True).as_matrix(); ax = lambda v, a: Q.from_rotvec(np.array(v, float) * a * RAD).as_matrix()


def pack(path, clip):
    """a clip of the free pack as motions.py wants it: how every bone has turned since rest, and where it is"""
    D = json.load(open(path)); rest = {k: np.array(m).reshape(4, 4).T for k, m in D['rest'].items()}; C = D['clips'][clip]; pick = np.arange(0, C['n'], 4); turn, at = {}, {}
    for n, p in MAP.items(): r = rest[p][:3, :3] / np.linalg.norm(rest[p][:3, :3], axis=0); turn[n] = Q.from_quat(np.array(C['R'][p])[pick]).as_matrix() @ r.T; at[n] = np.array(C['P'][p])[pick]
    P = {n: rest[p][:3, 3] for n, p in MAP.items()}
    for s in SIDES:
        for f in FING: q = f'{f.lower()}_04_leaf_{s[0].lower()}'; P[f'{s}Hand{f}4'] = rest[q][:3, 3] if q in rest else 2 * P[f'{s}Hand{f}3'] - P[f'{s}Hand{f}2']
    return turn, at, P, M.FPS, None


def lower(B, W, h, s, to, fwd): P = B.places(W, h); M.leg_to(B, W, P, s, to, fwd)


def lighter(B, poses, sway, twist, drop, narrow, chest, lean, arms, bounce=0., heel=None):
    """a man's walk made into hers. All numbers go with the steps: w = 1 when her left foot is farthest ahead"""
    N = len(poses); L = np.stack([B.places(W, h)['LeftFoot'] for W, h in poses]); R = np.stack([B.places(W, h)['RightFoot'] for W, h in poses]); d = (L - R)[:, 2]; n = N - 1; ph = np.angle(np.sum(d[:n] * np.exp(-2j * np.pi * np.arange(n) / n))); t = 2 * np.pi * np.arange(N) / n + ph; out = []          # cos(t) = left ahead
    for i, (W, h) in enumerate(poses):
        w, q = np.cos(t[i]), np.sin(t[i]); W = {k: m.copy() for k, m in W.items()}; P0 = B.places(W, h); old = {k: W[k].copy() for k in W}
        # the leg that stands is the left one while it goes from ahead to behind: q > 0
        hips = Y(-twist * w) @ ax([0, 0, 1], drop * q) @ ax([1, 0, 0], lean * .3); G = {k: np.eye(3) for k in W}; G['Hips'] = hips
        for k, c in (('Spine', .15), ('Spine1', .55), ('Spine2', 1.)): G[k] = Y(-twist * w * (1 - c) + chest * w * c) @ ax([0, 0, 1], drop * q * (1 - 1.35 * c)) @ ax([1, 0, 0], lean * c)
        G['Neck'] = Y(chest * w * .4) @ ax([1, 0, 0], lean * .3); G['Head'] = ax([0, 0, 1], .9 * q)
        for s in SIDES:
            for k in W:
                if k.startswith(s) and not k.endswith(('UpLeg', 'Leg', 'Foot', 'ToeBase')): G[k] = G['Spine2']
        for k in W: W[k] = G[k] @ old[k]
        for m, s in ((1, 'Left'), (-1, 'Right')):          # arms: closer or farther, elbows softer, and they swing a little late
            fore, late = arms['swing'] * np.cos(t[i] + np.pi * (m > 0) - arms['late']), arms['swing'] * .8 * np.cos(t[i] + np.pi * (m > 0) - arms['late'] * 2.1)
            for k in W:
                if k.startswith(s) and ('Arm' in k or 'Hand' in k): W[k] = ax([1, 0, 0], -fore) @ ax([0, 0, 1], m * arms['out']) @ W[k]
            for k in W:
                if k.startswith(s) and ('ForeArm' in k or 'Hand' in k): W[k] = ax([1, 0, 0], -arms['bend'] - .35 * late) @ W[k]
            for k in W:
                if k.startswith(s + 'Hand'): W[k] = ax([1, 0, 0], arms['wrist'] - .6 * late) @ W[k]
        for k, c in (('Neck', .35), ('Head', .8)): W[k] = W[k] @ Q.from_rotvec(c * Q.from_matrix(W[k].T @ Y(1.5 * w) @ ax([1, 0, 0], arms.get('look', 0)) @ B.R[k]).as_rotvec()).as_matrix()          # she looks ahead, not at the ground
        h = h + np.array([sway * q, bounce * np.cos(2 * t[i]), 0])
        for m, s in ((1, 'Left'), (-1, 'Right')): to = P0[s + 'Foot'].copy(); to[0] = to[0] * narrow; z0 = h[2] - .01; to[2] = z0 + (to[2] - z0) * arms.get('stride', 1); to[1] = B.P[s + 'Foot'][1] + (to[1] - B.P[s + 'Foot'][1]) * arms.get('lift', 1); lower(B, W, h, s, to, hips @ [0, 0, 1.])
        out.append((W, h))
    return out


def hands(B, poses, curl=1., live=.10, seed=0):
    """her own relaxed fingers instead of the recorded ones: bent more toward the little finger, and never quite still"""
    N = len(poses); rest = {n: B.R[B.parent[n]].T @ B.R[n] for n in B.names if B.parent[n]}; MORE = dict(Index=.55, Middle=.85, Ring=1.1, Pinky=1.25, Thumb=.35); BEND = (13, 17, 11); rn = np.random.default_rng(seed)
    for s in SIDES:
        P = B.P; h = s + 'Hand'; along = unit(P[h + 'Middle1'] - P[h]); across = unit(P[h + 'Index1'] - P[h + 'Pinky1']); palm = unit(np.cross(along, across)); palm = palm if (P[h + 'Thumb1'] - P[h]) @ palm > 0 else -palm
        for f in FING:
            a = rn.uniform(0, 6.28)
            for i in (1, 2, 3):
                n = f'{h}{f}{i}'; d = unit((P[f'{h}{f}{i + 1}'] if i < 3 else 2 * P[n] - P[f'{h}{f}2']) - P[n]); b = palm if f != 'Thumb' else unit(palm - 1.2 * across); axis = B.R[n].T @ unit(np.cross(d, b))
                for j, (W, _) in enumerate(poses): k = curl if np.isscalar(curl) else curl[s][j]; W[n] = W[B.parent[n]] @ rest[n] @ ax(axis, BEND[i - 1] * MORE[f] * (k + live * np.sin(2 * np.pi * j / max(1, N - 1) * 2 + a)))
    return poses


def off_lap(B, poses, passes=8):
    """her hands lie ON the cloth over her legs: wrist, knuckles and finger tips stay clear of a leg with a skirt around it"""
    for s in SIDES:
        h = s + 'Hand'
        for _ in range(passes):
            push = []
            for W, hp in poses:
                P = B.places(W, hp); best = np.zeros(3)
                for n, pad in ((h, .074), (h + 'Middle1', .068), (h + 'Index3', .058), (h + 'Middle3', .058), (h + 'Ring3', .058), (h + 'Pinky3', .058), (h + 'Thumb3', .050)):
                    tip = P[n] + (P[n] - P[n[:-1] + '2']) * .8 if n.endswith('3') else P[n]
                    for l in SIDES:
                        for a, b, ra, rb in (('UpLeg', 'Leg', .096, .078), ('Leg', 'Foot', .078, .058)):
                            A, Z = P[l + a], P[l + b]; t = np.clip((tip - A) @ (Z - A) / ((Z - A) @ (Z - A)), 0, 1); d = tip - A - t * (Z - A); x = np.linalg.norm(d); need = ra + (rb - ra) * t + pad - x
                            if need > np.linalg.norm(best): best = unit(d / max(x, 1e-6) + [0, .8, 0]) * need
                push.append(best)
            push = np.array(push); size = np.linalg.norm(push, axis=1)
            if size.max() < .003: break
            wide = np.stack([push[max(0, i - 5) + size[max(0, i - 5):i + 6].argmax()] for i in range(len(push))]); mv = soften(wide, 3.)
            for (W, hp), m in zip(poses, mv):
                P = B.places(W, hp); a, e, w = P[s + 'Arm'], P[s + 'ForeArm'], P[h]; l1, l2 = np.linalg.norm(B.off[s + 'ForeArm']), np.linalg.norm(B.off[h]); t = w + m; D = np.clip(np.linalg.norm(t - a), abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3); dr = unit(t - a); pole = e - (a + w) / 2; pole = unit(pole - dr * (pole @ dr)); x = (l1 * l1 - l2 * l2 + D * D) / (2 * D); el = a + dr * x + pole * np.sqrt(max(0, l1 * l1 - x * x)); W[s + 'Arm'] = M.arc(e - a, el - a) @ W[s + 'Arm']; W[s + 'ForeArm'] = M.arc(w - e, a + dr * D - el) @ W[s + 'ForeArm']
        print(s, 'hand still', round(float(size.max()), 3), 'm in the cloth')
    return poses


def rounds(poses, B, n=6):
    """the last pictures of a loop run into the first one"""
    for i in range(n): poses[-1 - i] = M.between(B, poses[0], poses[-1 - i], float(smooth(i / n)), 0, True)
    return poses


def asleep(B, pose, seconds=4.6):
    """the recording rolls around. She lies still on her side in its quietest moment, and only breathes"""
    W0, h0 = pose; W0 = {k: m.copy() for k, m in W0.items()}; hips = W0['Hips'] @ B.R['Hips'].T          # her legs lie on each other, a little drawn up, so her dress can cover them
    for s_, thigh, shin in (('Left', (-.20, -.92, .30), (-.14, -.94, -.26)), ('Right', (.02, -.95, .24), (.03, -.95, -.24))):
        for bone, nxt, way in (('UpLeg', 'Leg', thigh), ('Leg', 'Foot', shin)): W0[s_ + bone] = hips @ M.arc(B.P[s_ + nxt] - B.P[s_ + bone], np.array(way)) @ B.R[s_ + bone]
        for bone in ('Foot', 'ToeBase'): W0[s_ + bone] = hips @ M.arc(np.array([0, -1., 0]), np.array(shin)) @ ax([1, 0, 0], 38) @ B.R[s_ + bone]
    for s_ in SIDES: pass
    low = B.skin(W0, B.places(W0, h0))[:, 1].min(); h0 = h0 - [0, low + .012, 0]; N = int(round(seconds * 30)) + 1; out = []; side = unit(W0['Spine1'] @ B.R['Spine1'].T @ np.array([1., 0, 0]))
    for i in range(N):
        b = .5 - .5 * np.cos(2 * np.pi * i / (N - 1)); W = {k: m.copy() for k, m in W0.items()}; G = ax(side, -1.6 * b)
        for k in W:
            if k.startswith(('Spine1', 'Spine2', 'Neck', 'Head')) or (k.startswith(SIDES) and not k.endswith(('UpLeg', 'Leg', 'Foot', 'ToeBase'))): W[k] = (G if k != 'Head' else ax(side, -.5 * b)) @ W0[k]
        out.append((W, h0 + np.array([0, .003 * b, 0])))
    return out


def local(B, poses):
    rot = {n: np.stack([(W[B.parent[n]].T if B.parent[n] else np.eye(3)) @ W[n] for W, _ in poses]) for n in B.names if not n.startswith('x_')}; return dict(rot=rot, hips=np.stack([h for _, h in poses]), n=len(poses), step=1)


S = lambda t, per, ph=0: np.sin(2 * np.pi * (t / per + ph))
LOOSE = dict(Thumb=(4, 6, 4), Index=(7, 9, 6), Middle=(11, 14, 9), Ring=(14, 18, 12), Pinky=(16, 21, 14), spread=4); WIDE_ = dict(Thumb=(-8, -4, -2), Index=(-3, -4, -3), Middle=(-2, -3, -2), Ring=(-1, -2, -2), Pinky=(0, -2, -2), spread=-6)
Z = -.029          # where her ankles are, front to back
# standing: feet close, her weight on the right leg, the left knee soft, arms clear of the wide skirt
CALM = dict(hip=(-.020, -.006, .004), hipR=(4, 0, -2.6), spine=(-5, -1.5, 3.4), head=(2, 1, 1.5), Lsh=(-3, -2), Rsh=(-3, -2), frame=1, knee=8, bend=40, Lh=(.585, -.835, .075), Le=(.10, -.1, -1), Lb=(-.20, .1, .95), Lf=LOOSE, Rh=(.585, -.835, .03), Re=(.10, -.1, -1), Rb=(-.20, .1, .95), Rf=LOOSE,
            Lt=(.082, 0, Z + .045), Rt=(.072, 0, Z - .015), Ly=(16, 0), Ry=(12, 0), Lk=10, Rk=8)
def breath(t): return dict(hip=(.007 * S(t, 6), -.0015 + .0025 * S(t, 3, .1), .004 * S(t, 6, .2)), hipR=(1.0 * S(t, 6, .1), 0, .8 * S(t, 6)), spine=(-.9 * S(t, 6, .1), 1.3 * S(t, 3, .2), -1.0 * S(t, 6)), Lsh=(1.4 * S(t, 3, .2), 0), Rsh=(1.4 * S(t, 3, .2), 0), Lh=(.008 * S(t, 6, .3), .006 * S(t, 3, .3), .018 * S(t, 6, .1)), Rh=(.008 * S(t, 6, .2), .006 * S(t, 3, .35), .016 * S(t, 6, .15)), head=(2.2 * S(t, 6, .3), 1.0 * S(t, 3, .4), 1.2 * S(t, 6, .55)))


def make(bare, names, parent, rest, P):
    B = M.Body(bare); loose = np.array([m.startswith('x_') for m in B.main]); full = B.skin
    def solid(W, P_): v = full(W, P_); v[loose, 1] += 9; return v          # cloth and hair give way by themselves: they don't count when she lies on the ground
    B.skin = solid; out = {}; near = M.sunk; M.sunk = lambda B_, W, P_, s, margin=.050: near(B_, W, P_, s, margin)          # her hands lie on the cloth, not on the leg under it
    src = ROOT / 'assets/films/motions/nell.glb'; info = json.load(open(ROOT / 'tools/films/motions.json')); clips = {}; real = {**B.__dict__}
    for name, source in M.read_moves(src, M.body_of(src)).items():
        if name in ('SitDown', 'SitIdle', 'StandUp', 'Sleep', 'Talk'): print(name); clips[name] = M.put(B, source, {**info[name], 'stay': False, 'spread': 1})
    M.seal(B, clips, {k: info[k] for k in clips})
    clips['Sleep'] = asleep(B, clips['Sleep'][92])
    for k, c in clips.items():
        c = hands(B, c, .6 if k == 'Talk' else .25 if 'Sit' in k or 'Stand' in k else .9, .35 if k == 'Talk' else .06); out[k] = local(B, off_lap(B, c) if 'Sit' in k or 'Stand' in k else c)
    if os.environ.get('PACK'):
        w = M.put(B, pack(os.environ['PACK'], 'Walk_Loop'), {}); out['Walk'] = local(B, hands(B, rounds(lighter(B, w, sway=.020, twist=7, drop=4.2, narrow=.55, chest=5, lean=-7, arms=dict(swing=3, late=.5, out=3, bend=4, wrist=8)), B), .9))
        r = M.put(B, pack(os.environ['PACK'], 'Jog_Fwd_Loop'), {}); out['Run'] = local(B, hands(B, rounds(lighter(B, r, sway=.010, twist=5, drop=3, narrow=.60, chest=5, lean=-12, arms=dict(swing=-4, late=.5, out=-7, bend=6, wrist=4, stride=.80, lift=.86)), B), 1.5))
    b = Poser(names, parent, rest, P); b.lim = 90
    out['Idle'] = b.clip([(0, CALM), (6, CALM)], 6, wave=breath)
    up = dict(Rsh=(8, 2), Rh=(.62, .30, .34), Re=(1, -.9, -.25), Rb=(-.95, .25, .10), Rf=WIDE_, spine=(2, -2, 4.5), head=(-3, -3, -5), hip=(-.024, -.004, .004))
    def sway(t): k = float(smooth((t - .38) / .25) * smooth((2.25 - t) / .25)); a = np.sin(2 * np.pi * (t - .40) / .52) * k; q = breath(t); q['Rh'] = np.array(q['Rh']) + [.115 * a, -.020 * abs(a), 0]; q['Rb'] = np.array([.05 * a, .42 * a, 0]); return q
    out['Wave'] = b.clip([(0, CALM), (.16, dict(Rsh=(0, 2), Rh=(.60, -.66, .36), Re=(1, -.5, -.6), Rb=(-.5, .2, .8))), (.44, up), (2.20, up), (2.62, dict(Rh=(.56, -.60, .34), Re=(1, -.5, -.6), Rb=(-.5, .2, .8), Rf=LOOSE, Rsh=(0, 2), head=(0, 0, 0))), (3.0, CALM)], 3.0, wave=sway)
    M.sunk = near; print({k: c['n'] for k, c in out.items()}); return out
