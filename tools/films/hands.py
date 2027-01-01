"""Our own fingers on a motion, and arms that stay out of the legs. Used by motions.py.
The poses, their limits and when each one comes stand in js/data/handPoses.js (the same numbers the game and the Grip Editor use). The sums are those of js/looks/handPose.js: keep the two alike."""
import json, re
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as Q
from scipy.spatial import cKDTree
from scipy.optimize import least_squares
from retarget_mixamo import unit, arc, soften, smooth, normals
DATA = json.loads(re.search(r'/\*json\*/(.*)/\*end\*/', (Path(__file__).resolve().parents[2] / 'js/data/handPoses.js').read_text(), re.S).group(1))
FOUR = ('Index', 'Middle', 'Ring', 'Pinky'); NEXT = dict(Index=1, Middle=0, Ring=-1, Pinky=-2); SIDES = ('Left', 'Right'); L = DATA['limits']; FPS = 30
turned = lambda axis, a: Q.from_rotvec(axis * a).as_matrix()

def human(p): return {**{f: [np.clip(p[f][0], *L['base']), np.clip(p[f][1], *L['middle'])] for f in FOUR}, 'spread': np.clip(p['spread'], *L['spread']), 'Thumb': [np.clip(v, *l) for v, l in zip(p['Thumb'], L['thumb'])], 'across': np.clip(p['across'], *L['across'])}
def blend(a, b, k): return {n: [x + (y - x) * k for x, y in zip(a[n], b[n])] if isinstance(a[n], list) else a[n] + (b[n] - a[n]) * k for n in a}
def pose(name, much=1): p = human(DATA['poses'][name]); return p if much >= 1 else blend(human(DATA['poses']['relaxed']), p, much)
def hand_at(clip, side, t):
    keys = DATA['motions'].get(clip, {}).get(side) or [[0, 'relaxed']]; now = pose(*keys[0][1:])
    for at, *what in keys[1:]: now = blend(now, pose(*what), float(smooth((t - at + DATA['ease']) / DATA['ease'])))
    return now

class Hand:
    def __init__(self, B, side):
        H = side + 'Hand'; P = B.P; along = unit(P[H + 'Middle1'] - P[H]); across = unit(P[H + 'Index1'] - P[H + 'Pinky1']); palm = unit(np.cross(along, across)) * (-1 if side == 'Right' else 1)
        flat_across = unit(across - along * (across @ along)); up = unit(np.cross(along, flat_across)); self.joints = []; yaw, chain = {}, {}
        def tip(f):
            a, b = P[f'{H}{f}2'], P[f'{H}{f}3']; way = unit(b - a); v = B.V[B.main == f'{H}{f}3']
            if len(v) < 5: return b + way * .02
            far = (v - b) @ way; return v[np.argsort(far, kind='stable')[int(len(v) * .85):]].mean(0)
        def add(f, j, hinge, own, side_=None, yaw_=0.): n = f'{H}{f}{j}'; up_ = f'{H}{f}{j - 1}' if j > 1 else H; self.joints.append((n, up_, f, j, B.R[up_].T @ B.R[n], B.R[n].T @ hinge, own, None if side_ is None else B.R[n].T @ side_, yaw_))
        for f in FOUR:
            p = [P[f'{H}{f}{j}'] for j in (1, 2, 3)]; d = [unit(p[1] - p[0]), unit(p[2] - p[1]), unit(tip(f) - p[2])]; flat = unit(d[0] - palm * (d[0] @ palm)); hinge = unit(np.cross(flat, palm)); bent = lambda a, b: np.arctan2(np.cross(a, b) @ hinge, a @ b)
            yaw[f] = np.arctan2(flat @ flat_across, flat @ along); chain[f] = hinge, [bent(flat, d[0]), bent(d[0], d[1]), bent(d[1], d[2])]
        for f in FOUR:
            for j in (1, 2, 3): add(f, j, chain[f][0], chain[f][1][j - 1], up if j == 1 else None, yaw[f] - yaw['Middle'])
        for j in (1, 2, 3):
            d = unit((P[f'{H}Thumb{j + 1}'] if j < 3 else tip('Thumb')) - P[f'{H}Thumb{j}']); add('Thumb', j, unit(np.cross(d, unit(palm - 1.5 * across))), 0., up if j == 1 else None)
    def put(self, W, p):
        for n, up, f, j, rest, hinge, own, side, yaw in self.joints:
            t = p['Thumb'][j - 1] if f == 'Thumb' else p[f][1] * DATA['tip'] if j == 3 else p[f][j - 1]; m = rest
            if side is not None: m = m @ turned(side, -np.radians(p['across']) if f == 'Thumb' else NEXT[f] * np.radians(p['spread']) - yaw)
            W[n] = W[up] @ m @ turned(hinge, np.radians(t) - own)

def fingers(B, name, poses):
    hands = {s: Hand(B, s) for s in SIDES}
    for i, (W, h) in enumerate(poses):
        for s in SIDES: hands[s].put(W, hand_at(name, s, i / FPS))

# ---- arms and hands out of the legs ----
def part(B, *ends): return np.array([m.endswith(ends) for m in B.main])
def skirt_of(B): return np.array([m.startswith('x_skirt_') for m in B.main])
def outside(B, T):
    """under a skirt: no thighs, and of the cloth only the side one sees (its lining looks the other way and would push a hand in)"""
    cloth = skirt_of(B)[T].any(1); t = B.V[T]; n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); r = (t.mean(1) - B.P['Hips']) * [1, 0, 1]; thigh = part(B, 'UpLeg')[T].any(1) & ~cloth
    return T[np.where(cloth, (r * n).sum(1) > 0, ~thigh)]
class Legs:
    """the skin of the legs (or of other bones) as a close net of points that know which way is out"""
    def __init__(self, B, *bones, fine=True):
        on = np.isin(B.main, bones) if bones else part(B, 'UpLeg', 'Leg', 'Hips') | skirt_of(B); self.T = B.T[on[B.T].all(1)]
        self.soft = not bones and getattr(B, 'skirted', False)
        if self.soft: self.T = outside(B, self.T)
        self.mix = np.array([[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4], [3, 3, .3], [3, .3, 3], [.3, 3, 3]], float); self.mix /= self.mix.sum(1, keepdims=True); self.mix = self.mix if fine else self.mix[:1]; self.hips = np.tile(part(B, 'Hips')[self.T].any(1), len(self.mix)); self.B = B
    def at(self, v):
        n = normals(v, self.T)[self.T]; t = v[self.T]; c = np.concatenate([np.einsum('k,nkj->nj', m, t) for m in self.mix]); N = np.concatenate([np.einsum('k,nkj->nj', m, n) for m in self.mix])
        if self.soft: N = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); N = N[cKDTree(c[:len(t)]).query(c, k=40)[1]].mean(1)          # folds, hems and the edge of an apron look every way: a skirt as a whole says what is outside
        return c, N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
def deep(x, c, n, margin, reach):
    """how deep each point is inside, and the way out"""
    d, i = cKDTree(c).query(x); k = margin - np.einsum('ij,ij->i', x - c[i], n[i]); k[(d > reach) | (k < 0)] = 0; return k, n[i]
HAND, ARM = .008, .004          # how far the skin of a hand and of an arm stays off the leg (meters)

def reach_of(B): return .16 if getattr(B, 'skirted', False) else .10
def sunk_arms(B, poses, step=1):
    """deepest point of each hand and each forearm inside a leg, per picture (meters)"""
    legs = Legs(B); out = {}
    for s in SIDES:
        h = np.array([m.startswith(s + 'Hand') for m in B.main]); a = part(B, s + 'ForeArm', s + 'Arm'); r = []
        for W, hp in poses[::step]: v = B.skin(W, B.places(W, hp)); c, n = legs.at(v); r.append((deep(v[h], c, n, 0, reach_of(B))[0].max(), deep(v[a], c[~legs.hips], n[~legs.hips], 0, reach_of(B))[0].max()))
        out[s] = np.array(r)
    return out

def arms_out(B, name, poses, rounds=5):
    """Where a hand or an arm is inside a leg or the head: the smallest turn of upper arm and forearm that gets all of it out, without pushing it into the belly instead.
    Picture by picture, then softened in time and solved again from there, so nothing jerks. The hand keeps the way it looks"""
    legs, head, trunk = Legs(B), Legs(B, 'Head', 'Neck', fine=False), Legs(B, 'Spine', 'Spine1', 'Spine2', 'Hips', fine=False); thigh = ~legs.hips; rng = np.random.default_rng(1); far = reach_of(B) + (.01 if reach_of(B) < .12 else 0)
    for s in SIDES:
        A, E, H = s + 'Arm', s + 'ForeArm', s + 'Hand'; of = {A: np.where(part(B, A))[0], E: np.where(part(B, E))[0], H: np.where([m.startswith(H) for m in B.main])[0]}; of = {k: rng.permutation(i)[:110] for k, i in of.items()}
        def look(W, hp):
            P = B.places(W, hp); v = B.skin(W, P); (c, n), (tc, tn), (fc, fn) = legs.at(v), trunk.at(v), head.at(v); x = {k: v[i] for k, i in of.items()}; arm = cKDTree(np.concatenate([q[::4] for q in x.values()]))
            def close(c, n): on = arm.query(c, distance_upper_bound=.2)[0] < .2; return (cKDTree(c[on]), n[on]) if on.sum() > 6 else (cKDTree(np.full((6, 3), 9.) + np.arange(6)[:, None]), np.zeros((6, 3)))          # only what the arm can reach is kept
            (all_, n), (leg, ln), (belly, tn), (face, fn) = close(c, n), close(c[thigh], n[thigh]), close(tc, tn), close(fc, fn)
            def into(tree, n, q, margin, reach):          # inside only where the skin all around says so: hems and belts have an inner side that says the opposite
                d, i = tree.query(q, k=6); k = margin - np.einsum('ikj,ikj->ik', q[:, None] - tree.data[i], n[i]); return np.where((d[:, 0] < reach) & ((k > 0).sum(1) >= 5), np.maximum(0, k[:, 0]), 0)
            f = lambda q, all_=all_, leg=leg, n=n, ln=ln, fn=fn: np.concatenate([into(leg, ln, q[A], ARM, far), into(leg, ln, q[E], ARM, far), into(all_, n, q[H], HAND, far), into(face, fn, q[H], -.008, .08)])          # a hand may touch hair and cheek, it doesn't go in
            g = lambda q, belly=belly, tn=tn: np.concatenate([into(belly, tn, q[E], -.008, .11), into(belly, tn, q[H], -.004, .11)])
            return P, x, f, g, g(x)
        def far_in(p): _, x, f, *_ = look(*p); return f(x).max()
        before = np.array([far_in(p) for p in poses])
        if before.max() < .003: print('   %s %s: free' % (name, s.lower())); continue
        def moved(P, x, t):
            Ra, Re = Q.from_rotvec(t[:3]).as_matrix(), Q.from_rotvec(t[3:]).as_matrix(); e = P[A] + Ra @ (P[E] - P[A]); w = e + Re @ (P[H] - P[E]); return {A: P[A] + (x[A] - P[A]) @ Ra.T, E: e + (x[E] - P[E]) @ Re.T, H: x[H] - P[H] + w}
        N = len(poses); hot = soften((before > .003).astype(float)[:, None], 7.)[:, 0] > 1e-4; scene = [look(*p) if on else None for p, on in zip(poses, hot)]          # only the pictures around a touch are kept in memory
        T = np.zeros((N, 6)); goal = np.zeros((N, 6))
        for turn in range(rounds):
            near = soften((before > .003).astype(float)[:, None], 4.)[:, 0] > .01
            for i in range(N):
                if scene[i] is None: T[i] = goal[i]; continue
                P, x, f, g, own = scene[i]
                if turn == 0 and not near[i]: continue
                def cost(t): q = moved(P, x, t); return np.concatenate([f(q) / .004, np.maximum(0, g(q) - own) / .004, (t - goal[i]) / (.5 if turn == 0 else .25)])
                starts = [goal[i]] if turn else [np.zeros(6), T[i - 1] if i else np.zeros(6), np.r_[unit(np.cross(P[E] - P[A], (P[s + 'Arm'] - P[('Right' if s == 'Left' else 'Left') + 'Arm']))) * .5, np.zeros(3)]]
                if turn and f(moved(P, x, goal[i])).max() < .001: T[i] = goal[i]; continue
                fits = [least_squares(cost, t, method='trf', max_nfev=25) for t in starts]; T[i] = min(fits, key=lambda r: r.cost + .15 * np.linalg.norm(r.x - (T[i - 1] if i else 0)) ** 2).x
            goal = soften(T, 3. if turn == 0 else 2.)
        T = goal if name != 'SitIdle' else np.tile(goal.mean(0), (N, 1))         # he only breathes there: one turn for all of it, so the hands lie still
        left = np.array([c[2](moved(c[0], c[1], t)).max() for c, t in zip(scene, T) if c])
        for (W, hp), t in zip(poses, T): W[A] = Q.from_rotvec(t[:3]).as_matrix() @ W[A]; W[E] = Q.from_rotvec(t[3:]).as_matrix() @ W[E]
        print('   %s %s: %.1f cm too deep before, %.1f after, arm turned by up to %.0f degrees, fastest change %.1f degrees a picture' % (name, s.lower(), 100 * before.max(), 100 * left.max(), np.degrees(np.linalg.norm(T.reshape(-1, 2, 3), axis=2).max()), np.degrees(np.linalg.norm(np.diff(T, axis=0).reshape(-1, 2, 3), axis=2).max())))

def tips_up(B, name, poses):
    """a hand whose fingers would go into the floor bends back at the wrist until they lie on it"""
    for s in SIDES:
        h = np.array([m.startswith(s + 'Hand') for m in B.main]); H = s + 'Hand'; names = [n for n in B.names if n.startswith(H)]
        for turn in range(6):
            low = np.zeros(len(poses)); ax = np.zeros((len(poses), 3))
            for i, (W, hp) in enumerate(poses):
                P = B.places(W, hp); v = B.skin(W, P)[h]; k = v[:, 1].argmin(); d = v[k] - P[H]; flat = np.hypot(d[0], d[2])
                if v[k, 1] < -.002 and flat > .02: low[i] = min(np.arctan2(-v[k, 1], flat), .5); ax[i] = unit(np.cross(d, [0, 1., 0]))
            if turn == 0: worst = low.max()
            if low.max() < .02: break
            r = ax * low[:, None]; wide = np.stack([r[max(0, i - 4) + low[max(0, i - 4):i + 5].argmax()] for i in range(len(r))]); r = soften(wide, 2.5)
            for (W, hp), x in zip(poses, r):
                if np.linalg.norm(x) > 1e-3:
                    R = Q.from_rotvec(x).as_matrix()
                    for n in names: W[n] = R @ W[n]
        if worst > .02: print('   %s %s: wrist bent back by up to %.0f degrees, fingers were in the floor' % (name, s.lower(), np.degrees(worst)))
