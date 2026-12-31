"""Bones of the big rock crab and how a pose becomes turned bones. Blender axes: meters, z up, he faces -y, L and R are his own sides (L = +x).
Every bone stands straight at rest, so a pose is one turn per bone (a turning vector: axis times radians) plus where the body is. Legs are solved: say where the tip stands."""
import numpy as np
from scipy.spatial.transform import Rotation as Ro, Slerp
A = lambda *v: np.array(v, float)
LEGS = [s + str(i) for s in 'LR' for i in (1, 2, 3, 4)]
# bone: (parent, the piece of the sculpt whose joint it takes)
BONES = dict(root=(None, None), body=('root', 'Body'), shell=('body', 'shell'), chunk1=('shell', 'chunk1'), chunk2=('shell', 'chunk2'), weed=('shell', 'Seaweed'))
for s in 'LR': BONES.update({f'mouth{s}': ('body', f'Mouth_{s}'), f'stalk{s}': ('body', f'EyeStalk_{s}'), f'eye{s}': (f'stalk{s}', f'Eyeball_{s}'), f'lid{s}': (f'stalk{s}', f'Eyelid_{s}')})
for l in LEGS: BONES.update({f'leg{l}a': ('body', f'Leg_{l}_Upper'), f'leg{l}b': (f'leg{l}a', f'Leg_{l}_Middle'), f'leg{l}c': (f'leg{l}b', f'Leg_{l}_Foot')})
for c, n in (('big', 'ClawBig'), ('small', 'ClawSmall')): BONES.update({f'{c}1': ('body', n + '_Upper'), f'{c}2': (f'{c}1', n + '_Lower'), f'{c}3': (f'{c}2', n + '_Hand'), f'{c}4': (f'{c}3', n + '_Finger')})
NAMES = list(BONES); PAR = {n: BONES[n][0] for n in NAMES}
WEARS = {v[1]: k for k, v in BONES.items() if v[1]}; WEARS['flesh'] = 'shell'    # piece -> bone
def rv(v):
    v = np.asarray(v, float); t = np.linalg.norm(v)
    if t < 1e-9: return np.eye(3)
    x, y, z = v / t; K = A([0, -z, y], [z, 0, -x], [-y, x, 0]); return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K
unit = lambda v: v / (np.linalg.norm(v) + 1e-12)
def frame(d, n): d = unit(d); n = unit(n - d * (n @ d)); return np.stack([d, n, np.cross(d, n)], 1)
class Rig:
    def __init__(s, joints, tips):
        """joints: {piece: xyz}; tips: {leg: where its toe stands}"""
        s.J = {n: (np.zeros(3) if BONES[n][1] is None else np.asarray(joints[BONES[n][1]], float)) for n in NAMES}; s.tip = {l: np.asarray(tips[l], float) for l in LEGS}
    def solve(s, pose, feet):
        """pose: {bone: turning vector}, 'at': body offset, 'sit': shell offset, 'go': root offset. feet: {leg: (toe xyz in root space, lean outward in radians, 0 standing .. 1 hanging down under the sand)}. -> turns (world), local turns, places"""
        R, L, P = {}, {}, {}
        for n in NAMES:
            p = PAR[n]
            if p is None: L[n] = rv(pose.get('root', 0 * A(1, 1, 1))); R[n] = L[n]; P[n] = np.asarray(pose.get('go', A(0, 0, 0)), float); continue
            P[n] = P[p] + R[p] @ (s.J[n] - s.J[p]) + (np.asarray(pose.get('at', A(0, 0, 0)), float) if n == 'body' else R[p] @ np.asarray(pose.get('sit', A(0, 0, 0)), float) if n == 'shell' else 0)
            if n.startswith('leg'):
                l = n[3:5]
                if n.endswith('a'):
                    f = feet.get(l, (s.tip[l], 0)); s.leg(l, P[n], f, R)
                    if len(f) > 2 and f[2] > 0:       # going under the sand: from the standing leg to one that hangs straight down
                        o = unit((s.tip[l] - s.J[f'leg{l}a']) * A(1, 1, 0)); u0 = {b: R[f'leg{l}{b}'] for b in 'abc'}; s.leg(l, P[n], (P[n] + o * .62 + A(0, 0, -2.45), 0), R)
                        for b in 'abc': R[f'leg{l}{b}'] = Slerp([0, 1], Ro.from_matrix([u0[b], R[f'leg{l}{b}']]))(min(1, f[2])).as_matrix()
                L[n] = R[p].T @ R[n]
            else: L[n] = rv(pose.get(n, A(0, 0, 0))); R[n] = R[p] @ L[n]
        return R, L, P
    def leg(s, l, hip, foot, R):
        toe, lean = np.asarray(foot[0], float), foot[1]; a, b, c, t = (s.J[f'leg{l}a'], s.J[f'leg{l}b'], s.J[f'leg{l}c'], s.tip[l]); up = A(0, 0, 1)
        flat = lambda v: unit(v * A(1, 1, 0)); o0, o1 = flat(t - a), flat(toe - hip)
        if o1 @ o0 < -.2: o1 = o0
        turn = frame(o1, up) @ frame(o0, up).T; Rc = rv(np.cross(up, o1) * -lean) @ turn; ankle = toe - Rc @ (t - c)
        la, lb = np.linalg.norm(b - a), np.linalg.norm(c - b); d = ankle - hip; D = np.clip(np.linalg.norm(d), abs(la - lb) + .02, la + lb - .004); u = unit(d); ankle = hip + u * D
        x = (la * la - lb * lb + D * D) / (2 * D); h = np.sqrt(max(la * la - x * x, 0)); pole = up + o1 * .35; pole = unit(pole - u * (pole @ u)); knee = hip + u * x + pole * h
        n0, n1 = np.cross(o0, up), np.cross(o1, up)        # never taken from the knee: it turns over when he folds
        R[f'leg{l}a'] = frame(knee - hip, n1) @ frame(b - a, n0).T; R[f'leg{l}b'] = frame(ankle - knee, n1) @ frame(c - b, n0).T; R[f'leg{l}c'] = Rc
        s.reach = getattr(s, 'reach', {}); s.reach[l] = np.linalg.norm(ankle + Rc @ (t - c) - toe)
