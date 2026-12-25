"""Key poses for the heroes: say where hands, blades, feet and head go; this bends the bones (two-bone IK) and writes
a clip every other tool here can read. Angles in degrees, lengths in metres of that hero; +Z is forward, +X his left."""
import numpy as np
from scipy.interpolate import PchipInterpolator, CubicSpline
from rig import turn, about, frame

RAD = np.pi / 180
FIST = dict(Thumb=(-4, 19, -5), Index=(33, 28, 44), Middle=(33, 28, 44), Ring=(33, 28, 44), Pinky=(33, 28, 44), spread=26)   # js/data/grips.js
OPEN = dict(Thumb=(0, 6, 4), Index=(6, 9, 6), Middle=(9, 11, 8), Ring=(12, 13, 9), Pinky=(14, 15, 10), spread=6)
HOOK = dict(Thumb=(0, 20, 14), Index=(30, 78, 52), Middle=(32, 80, 54), Ring=(36, 80, 54), Pinky=(58, 80, 55), spread=24)   # on a bowstring
unit = lambda v: v / np.linalg.norm(v)


def ypr(a):
    """yaw (left +), pitch (forward +), roll (toward his right +) -> matrix"""
    y, p, r = np.array(a) * RAD; return about(np.array([0, 1., 0]), y) @ about(np.array([1., 0, 0]), p) @ about(np.array([0, 0, 1.]), r)


class Body:
    def __init__(self, names, parent, rest, P):
        self.names, self.parent, self.P = names, parent, P
        self.R = {n: rest[n][:3, :3] for n in names}; self.p = {n: rest[n][:3, 3] for n in names}
        self.off = {n: self.R[parent[n]].T @ (self.p[n] - self.p[parent[n]]) for n in names if parent[n]}
        self.arm = np.linalg.norm(self.p['LeftArm'] - self.p['LeftForeArm']) + np.linalg.norm(self.p['LeftHand'] - self.p['LeftForeArm'])
        self.chest = (self.p['LeftArm'] + self.p['RightArm']) / 2
        self.fing = {s: self._fingers(s) for s in ('Left', 'Right')}

    def _fingers(self, s):
        h = s + 'Hand'; along = unit(self.p[h + 'Middle1'] - self.p[h]); across = unit(self.p[h + 'Index1'] - self.p[h + 'Pinky1']); palm = unit(np.cross(along, across))
        if (self.p[h + 'Thumb1'] - self.p[h]) @ palm < 0: palm = -palm
        out = {}
        for f in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'):
            for i in (1, 2, 3):
                n = f'{h}{f}{i}'; d = unit(self.P[f'{h}{f}{i + 1}'] - self.p[n]); b = palm if f != 'Thumb' else unit(palm - 1.5 * across)
                out[n] = (f, i, self.R[n].T @ unit(np.cross(d, b)), self.R[n].T @ palm)
        return out

    def solve(self, k):
        """k = dict of numbers for one frame -> local rotations and the hips' place"""
        R, p = {}, {}; par, off = self.parent, self.off
        R['Hips'] = ypr(k['hipR']) @ self.R['Hips']; p['Hips'] = self.p['Hips'] + k['hip']
        def put(n, world):
            q = par[n]; R[n] = world; p[n] = p[q] + R[q] @ off[n]
        sp = np.array(k['spine']); done = ypr(k['hipR'])
        for i, n in enumerate(('Spine', 'Spine1', 'Spine2')): put(n, done @ ypr(sp * (i + 1) / 3) @ self.R[n])
        chest = done @ ypr(sp); look = ypr(k['head'])                       # the head looks where it is told, whatever the body does
        mid = lambda t: self._mix(chest, look, t)
        put('Neck', mid(.45) @ self.R['Neck']); put('Head', look @ self.R['Head'])
        self.now = (R, p)
        for s, m in (('Left', 1), ('Right', -1)):
            a = s[0]; self._arm(s, m, k, R, p, chest, ypr((k['hipR'][0] + sp[0], 0, 0)))
            U, L, T = s + 'UpLeg', s + 'Leg', s + 'Foot'
            root = p['Hips'] + R['Hips'] @ off[U]; ft = np.array(k[a + 't']); yaw, pitch = k[a + 'y']
            goal = self.p[T] * [0, 1, 0] + [m * ft[0], ft[1], ft[2]]; face = about(np.array([0, 1., 0]), m * yaw * RAD) @ about(np.array([1., 0, 0]), pitch * RAD)
            kn, an = ik(root, goal, np.linalg.norm(off[L]), np.linalg.norm(off[T]), about(np.array([0, 1., 0]), m * float(np.ravel(k[a + 'k'])[0] if a + 'k' in k else yaw * .8 + k['knee']) * RAD) @ np.array([0, 0, 1.]))
            b0 = R['Hips'] @ self.R['Hips'].T; ru = turn(b0 @ (self.p[L] - self.p[U]), kn - root) @ b0 @ self.R[U]; put(U, ru); b1 = ru @ self.R[U].T
            put(L, turn(b1 @ (self.p[T] - self.p[L]), an - kn) @ b1 @ self.R[L]); own = np.arctan2(*(self.p[s + 'ToeBase'] - self.p[T])[[0, 2]])
            put(T, face @ about(np.array([0, 1., 0]), -own) @ self.R[T])
            # toes stay flat on the ground when the heel lifts, and lift with the foot when it points up
            heading = about(np.array([0, 1., 0]), m * yaw * RAD); toe = heading @ about(np.array([1., 0, 0]), min(0, pitch) * RAD)
            put(s + 'ToeBase', toe @ about(np.array([0, 1., 0]), -own) @ self.R[s + 'ToeBase'])
        self.world = p
        return {n: (R[n] if not par[n] else R[par[n]].T @ R[n]) for n in self.names}, p['Hips']

    def _arm(self, s, m, k, R, p, chest, heading):
        par, off = self.parent, self.off
        def put(n, world): R[n] = world; p[n] = p[par[n]] + R[par[n]] @ off[n]
        a = s[0]; sh = np.array(k[a + 'sh'])                                 # shoulder: up, forward
        put(s + 'Shoulder', chest @ about(np.array([0, 0, 1.]), m * sh[0] * RAD) @ about(np.array([0, 1., 0]), -m * sh[1] * RAD) @ self.R[s + 'Shoulder'])
        A, F, H = s + 'Arm', s + 'ForeArm', s + 'Hand'
        root = p[s + 'Shoulder'] + R[s + 'Shoulder'] @ off[A]
        aim = chest if k['frame'] > .5 else heading      # hand targets move with the chest, or only with its heading
        c0 = p['Spine2'] + chest @ (self.chest - self.p['Spine2'])
        goal = c0 + aim @ (np.array(k[a + 'h']) * [m, 1, 1]) * self.arm; pole = aim @ (np.array(k[a + 'e']) * [m, 1, 1])
        el, wr = ik(root, goal, np.linalg.norm(off[F]), np.linalg.norm(off[H]), pole)
        base = R[s + 'Shoulder'] @ self.R[s + 'Shoulder'].T
        ra = turn(base @ (self.p[F] - self.p[A]), el - root) @ base @ self.R[A]; put(A, ra)
        b2 = ra @ self.R[A].T; rf = turn(b2 @ (self.p[H] - self.p[F]), wr - el) @ b2 @ self.R[F]
        blade = unit(aim @ (np.array(k[a + 'b']) * [m, 1, 1])); d = unit(wr - el)
        along = unit(self.p[H + 'Middle1'] - self.p[H]); across = self.p[H + 'Index1'] - self.p[H + 'Pinky1']
        w = d - (d @ blade) * blade; w = unit(w) if np.linalg.norm(w) > .05 else unit(d + 1e-3)
        # the blade wins, but the wrist never bends past `bend` degrees
        if (now := np.arccos(np.clip(w @ d, -1, 1))) > (most := k.get('bend', 50) * RAD): w = unit(np.cos(most) * d + np.sin(most) * unit(w - (w @ d) * d))
        f0 = frame(along, across); f1 = frame(w, blade); rh = f1 @ f0.T @ self.R[H]
        q = (rh @ self.R[H].T) @ (rf @ self.R[F].T).T; tw = np.arctan2(np.array([q[2, 1] - q[1, 2], q[0, 2] - q[2, 0], q[1, 0] - q[0, 1]]) @ d / 2, (np.trace(q) - 1) / 2)
        if getattr(self, 'flow', False) and self.twist[s]: tw += 2 * np.pi * np.round((self.twist[s][-1] * RAD - tw) / (2 * np.pi))      # past half a turn it goes on the same way, it doesn't snap around
        lim = getattr(self, 'lim', 100) * RAD                                 # nobody's forearm turns further: the blade gives way
        if abs(tw) > lim: rh = about(d, np.sign(tw) * lim - tw) @ rh
        self.twist[s].append(round(float(tw / RAD))); tw = np.clip(tw, -lim, lim)
        put(F, about(d, tw * .6) @ rf); put(H, rh)
        for n, (f, i, ax, pn) in self.fing[s].items():
            cur = k[a + 'f']; loc = self.R[par[n]].T @ self.R[n] @ about(ax, cur[f][i - 1] * RAD)
            if f == 'Thumb' and i == 1: loc = loc @ about(pn, cur['spread'] * RAD)
            put(n, R[par[n]] @ loc)

    def carry(self, clip, side, pose):
        """a clip from another hero, with one arm holding its weapon instead of swinging free. pose(0..1) = that arm's numbers"""
        s, m = ('Left', 1) if side == 'L' else ('Right', -1); n = clip['n']; self.twist = dict(Left=[], Right=[]); names = [x for x in self.names if x.startswith(s) and not x.endswith(('Leg', 'Foot', 'ToeBase'))]
        for f in range(n):
            R, p = {}, {}
            for j in ('Hips', 'Spine', 'Spine1', 'Spine2'): q = self.parent[j]; R[j] = clip['rot'][j][f] if not q else R[q] @ clip['rot'][j][f]; p[j] = clip['hips'][f] if not q else p[q] + R[q] @ self.off[j]
            chest = R['Spine2'] @ self.R['Spine2'].T; k = {**pose(f / (n - 1)), 'frame': 1}; self._arm(s, m, k, R, p, chest, chest)
            for j in names: clip['rot'][j][f] = R[self.parent[j]].T @ R[j]
        return clip

    @staticmethod
    def _mix(a, b, t):
        from scipy.spatial.transform import Rotation as Q
        r = Q.from_matrix(a.T @ b).as_rotvec(); return a @ Q.from_rotvec(r * t).as_matrix()

    def clip(self, keys, seconds=None, loop=False, wave=None):
        """keys = [(second, {changed numbers})...]; what a key leaves out stays as it was. wave(t) adds small sine moves."""
        cur = {}; T = []; K = []
        for t, ch in keys: cur = {**cur, **ch}; T.append(t); K.append(cur)
        N = int(round((seconds or T[-1]) * 30)) + 1; at = np.arange(N) / 30; self.twist = dict(Left=[], Right=[])
        num = [n for n in K[0] if n not in ('Lf', 'Rf')]; tr = {}
        for n in num:
            a = np.array([np.atleast_1d(np.array(k[n], float)) for k in K])
            if len(T) == 1: tr[n] = np.repeat(a, N, 0)
            elif loop: tr[n] = CubicSpline(T, a, bc_type='periodic')(at)
            else: tr[n] = PchipInterpolator(T, a)(np.minimum(at, T[-1]))
        def curl(side, t):
            i = max(0, np.searchsorted(T, t, 'right') - 1); a = K[i][side]; b = K[min(i + 1, len(K) - 1)][side]; f = 0 if i + 1 >= len(T) else np.clip((t - T[i]) / (T[i + 1] - T[i]), 0, 1)
            return {j: tuple(np.array(a[j]) * (1 - f) + np.array(b[j]) * f) if j != 'spread' else a[j] * (1 - f) + b[j] * f for j in a}
        rot = {n: [] for n in self.names}; hips = []
        for i, t in enumerate(at):
            k = {n: (tr[n][i] if tr[n].shape[1] > 1 else float(tr[n][i, 0])) for n in num}; k['Lf'], k['Rf'] = curl('Lf', t), curl('Rf', t)
            if wave:
                for n, d in wave(t).items(): k[n] = np.array(k[n]) + d
            r, h = self.solve(k); hips.append(h)
            for n in self.names: rot[n].append(r[n])
        return dict(rot={n: np.array(v) for n, v in rot.items()}, hips=np.array(hips), n=N, twist=self.twist)


def ik(a, goal, l1, l2, pole):
    d = goal - a; L = np.linalg.norm(d); d = d / L; L = min(L, (l1 + l2) * .995); L = max(L, abs(l1 - l2) * 1.05)
    x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); y = np.sqrt(max(0, l1 * l1 - x * x)); u = pole - (pole @ d) * d; u = u / np.linalg.norm(u)
    return a + d * x + u * y, a + d * L
