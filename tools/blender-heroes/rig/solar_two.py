"""The new Warrior's swings with BOTH hands on the handle (the owner, Dec 25: "big weapons should be two-handed anyways", "two hands for everything" except
when he holds one in each hand).   python3 tools/blender-heroes/rig/solar_two.py <folder with solar_moves.glb>      after solar_moves.py
Adds two_light1, two_light2, two_light3 and two_airLight to assets/models/open/solar_moves.json, and CleaveTwo (Q) to assets/models/hero_solar.glb.
Body, legs, steps and times are his recordings, as in solar_moves.py: the same seconds, the same hits. Only two things are new:
  CHEST  two hands on one handle can't follow a chest that turns his back to the enemy, so it turns less (degrees, his left +)
  HANDS  g = the right hand's place, seen from between his shoulders, turned with the chest: [his left, up, ahead] in arm lengths
         b = where the blade points, seen from where he faces as a whole
The left hand takes the handle GAP metres further down; in the game js/looks/bothHands.js puts it on each weapon's own handle."""
import json, sys
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
import solar_moves as S
from solar_moves import Hero, through, CUTS, MORE, OUT, RISE, BLOW, pack, put
from twohands import Holder, CORE, BODIES, CURL
from body import Body, ypr, unit
from rig import about
from glb import mat_quat
from scipy.spatial.transform import Rotation

GAP, LEAN, TELL = .12, 17, '--tell' in sys.argv          # LEAN: the blade leans this far toward the fingertips in his right hand (`lean`, js/data/grips.js)
CALM = dict(Right=95, Left=-95)          # both hands on a handle in front of him: that is how far his forearms are turned then (degrees, from the pose his bones were built in)
CHEST = {
    'light1': through((0, -52), (.07, -48), (.15, 6), (.22, 46), (.30, 60), (.50, 54)),
    'light2': through((0, 54), (.07, 52), (.15, -4), (.22, -44), (.30, -56), (.50, -44)),
    'light3': through((0, -44), (.12, -30), (.20, -6), (.24, 10), (.32, 32), (.45, 36), (.766, 22)),
    'airLight': through((0, -34), (.07, -26), (.12, 6), (.20, 34), (.46, 20)),
    'cleave': through((0, -14), (.12, -44), (.18, -46), (BLOW, -8), (.34, 14), (.50, 12), (RISE, 0)),
}
BEND = {        # how far his chest bends forward, degrees
    'light1': through((0, 6), (.07, 4), (.15, 16), (.25, 22), (.50, 14)),
    'light2': through((0, 20), (.07, 20), (.15, 14), (.25, 6), (.50, 4)),
    'light3': through((0, 0), (.12, -14), (.19, 0), (.24, 24), (.34, 40), (.50, 38), (.766, 22)),
    'airLight': through((0, 0), (.06, -10), (.12, 18), (.20, 34), (.46, 16)),
    'cleave': through((0, 10), (.12, 26), (.18, 28), (BLOW, 14), (.34, -10), (.50, -14), (RISE, 4)),
}
SIDE = {        # and how far it leans, his right +
    'light1': through((0, 6), (.07, 8), (.15, 0), (.24, -8), (.50, -5)), 'light2': through((0, -8), (.07, -9), (.15, 0), (.24, 6), (.50, 4)),
    'light3': through((0, 4), (.24, 0), (.34, -5), (.766, 0)), 'airLight': through((0, 4), (.12, 0), (.24, -5), (.46, 0)), 'cleave': through((0, 2), (.18, 8), (BLOW, 0), (RISE, 0)),
}
OUTW, LOWE = (1, -.35, -.35), (.9, -.8, -.3)          # which way the elbows point [out, up, ahead]
HANDS = {
    'light1': [(0, dict(g=(-.26, .02, .50), b=(-.42, .82, -.38), Le=LOWE, Re=OUTW, Lsh=(6, 14), Rsh=(10, -4))), (.07, dict(g=(-.24, .16, .46), b=(-.52, .62, -.58), Rsh=(14, -6))), (.115, dict(g=(-.14, .08, .74), b=(-.62, .72, .32))),
               (.15, dict(g=(0, -.12, .90), b=(-.10, .10, .99), Lsh=(4, 12), Rsh=(4, 16))), (.19, dict(g=(.08, -.34, .84), b=(.56, -.56, .60))), (.24, dict(g=(.14, -.48, .76), b=(.60, -.78, -.12))), (.31, dict(g=(.17, -.52, .68), b=(.44, -.64, -.62), Lsh=(2, 4))), (.50, dict(g=(.15, -.50, .66), b=(.46, -.62, -.62)))],
    'light2': [(0, dict(g=(.16, -.52, .66), b=(.44, -.62, -.64), Le=OUTW, Re=LOWE, Lsh=(2, 4), Rsh=(4, 16))), (.07, dict(g=(.17, -.54, .64), b=(.34, -.60, -.72))), (.115, dict(g=(.11, -.38, .80), b=(.60, -.76, .22))),
               (.15, dict(g=(0, -.14, .90), b=(.10, .12, .99), Lsh=(6, 14), Rsh=(6, 8))), (.19, dict(g=(-.10, .04, .80), b=(-.76, .34, .56), Re=OUTW)), (.24, dict(g=(-.18, .16, .68), b=(-.84, .52, -.12))), (.31, dict(g=(-.22, .22, .60), b=(-.56, .62, -.55), Rsh=(12, -4))), (.50, dict(g=(-.22, .26, .56), b=(-.40, .78, -.48)))],
    'light3': [(0, dict(g=(-.22, .26, .52), b=(-.38, .84, -.38), Le=OUTW, Re=OUTW, Lsh=(12, 10), Rsh=(12, 4))), (.10, dict(g=(-.06, .72, .40), b=(-.22, .52, -.82), Lsh=(22, 6), Rsh=(22, 4))), (.15, dict(g=(-.04, .80, .42), b=(-.16, .50, -.85))), (.20, dict(g=(-.02, .52, .76), b=(-.10, .86, .50))),
               (.24, dict(g=(0, -.06, .94), b=(0, .16, .99), Lsh=(6, 14), Rsh=(6, 14))), (.29, dict(g=(.06, -.52, .78), b=(.26, -.42, .87), Le=LOWE, Re=LOWE)), (.36, dict(g=(.10, -.68, .62), b=(.50, -.58, .64), Lsh=(0, 8), Rsh=(0, 12))), (.50, dict(g=(.10, -.68, .60), b=(.50, -.54, .68))), (.766, dict(g=(.02, -.60, .60), b=(.24, -.32, .92)))],
    'airLight': [(0, dict(g=(-.20, .34, .52), b=(-.34, .80, -.50), Le=OUTW, Re=OUTW, Lsh=(14, 10), Rsh=(16, 2))), (.05, dict(g=(-.12, .62, .46), b=(-.36, .58, -.73))), (.09, dict(g=(-.06, .36, .80), b=(-.30, .86, .42))), (.12, dict(g=(0, -.06, .92), b=(-.02, .10, .99), Lsh=(6, 14), Rsh=(6, 14))),
                 (.17, dict(g=(.09, -.46, .80), b=(.40, -.66, .64), Le=LOWE)), (.24, dict(g=(.14, -.60, .68), b=(.44, -.88, -.10), Lsh=(0, 6))), (.46, dict(g=(.10, -.56, .66), b=(.40, -.80, .20)))],
    'cleave': [(0, dict(g=(-.24, -.52, .58), b=(-.30, -.20, .93), Le=LOWE, Re=LOWE, Lsh=(0, 14), Rsh=(0, 0))), (.10, dict(g=(-.26, -.62, .50), b=(-.62, -.46, -.10))), (.18, dict(g=(-.26, -.64, .44), b=(-.52, -.40, -.76), Rsh=(0, -8))), (.215, dict(g=(-.16, -.66, .62), b=(-.46, -.82, .30))),
               (BLOW, dict(g=(-.04, -.46, .86), b=(-.10, -.30, .95), Lsh=(4, 12), Rsh=(4, 14))), (.29, dict(g=(0, .02, .98), b=(0, .58, .82), Le=OUTW, Re=OUTW, Lsh=(14, 12), Rsh=(14, 12))), (.34, dict(g=(0, .52, .76), b=(-.02, .99, .10), Lsh=(24, 8), Rsh=(24, 8))), (.44, dict(g=(-.02, .76, .50), b=(-.12, .86, -.48))), (.56, dict(g=(-.03, .72, .52), b=(-.12, .90, -.40))),
               (RISE, dict(g=(-.22, -.44, .60), b=(-.30, .20, .93), Le=LOWE, Re=LOWE, Lsh=(2, 12), Rsh=(2, 2)))],
}


class Both(Holder):
    """the two arms of a body that is somewhere already: only the arms are worked out, back and legs stay"""
    def _bend(self, c, w, phi):
        """b is where the BLADE points: the right fist itself is tipped back by LEAN. Done by asking for a fist turned that much the other way"""
        even = lambda o: {**o, 'twist': CALM[c['s']] + (o['twist'] - CALM[c['s']] + 180) % 360 - 180}          # counted from CALM, so a forearm never snaps around at half a turn
        if c['s'] != 'Right': return even(super()._bend(c, w, phi))
        k, n = np.cos(np.radians(LEAN)), np.sin(np.radians(LEAN)); H_ = 'RightHand'; along, across = unit(self.p[H_ + 'Middle1'] - self.p[H_]), self.p[H_ + 'Index1'] - self.p[H_ + 'Pinky1']; across = unit(across - (across @ along) * along)
        b, was = c['b'], self._tip; self._tip = lambda: (along * k - across * n, across * k + along * n); o = self._solve(c, w, phi); self._tip = was; o['wrist'] = np.degrees(np.arccos(np.clip(((w * k + b * n) * o['d']).sum(1), -1, 1))); return even(o)

    _tip = None

    def _solve(self, c, w, phi):
        """Holder._bend with a hand whose own directions are the tipped ones"""
        P = self.p; q = dict(P); a, x = self._tip(); q['RightHandMiddle1'] = P['RightHand'] + a; q['RightHandPinky1'] = P['RightHandIndex1'] - x; self.p = q
        try: return super()._bend(c, w, phi)
        finally: self.p = P

    def arms(self, H, c, keys, gap=GAP):
        cur = {}; T = []; K = []; n = c['n']; fps = c['fps']
        for t, d in keys: cur = {**cur, **d}; T.append(t); K.append(cur)
        at = np.arange(n) / fps; tr = {q: PchipInterpolator(T, np.array([np.array(k[q], float) for k in K]))(np.clip(at, T[0], T[-1])) for q in K[0]}; self.gap = gap
        R0, p0 = H.fk(c); chest = R0['Spine2'] @ self.R['Spine2'].T; f = chest @ np.array([0, 0, 1.]); yaw = gaussian_filter1d(np.degrees(np.unwrap(np.arctan2(f[:, 0], f[:, 2]))), 1.); arms = [x for x in self.names if x.startswith(('LeftShoulder', 'LeftArm', 'LeftFore', 'LeftHand', 'RightShoulder', 'RightArm', 'RightFore', 'RightHand'))]
        self.scan = dict(Right=[], Left=[]); self.log = []; out = {j: [] for j in arms}; self.tips = []
        def go(i, write=False):
            R = {j: R0[j][i] for j in ('Hips', 'Spine', 'Spine1', 'Spine2')}; p = {j: p0[j][i] for j in R}; k = {q: v[i] for q, v in tr.items()}; k['g'] = ypr((yaw[i], 0, 0)) @ k['g']; k['w'] = (0, 0, 0); k['Lf'] = k['Rf'] = CURL
            self.twist = dict(Left=[], Right=[]) if not write else self.twist; e = {a: ypr((yaw[i], 0, 0)) for a in 'LR'}
            for s, m in (('Right', -1), ('Left', 1)): k[s[0] + 'e'] = (e[s[0]] @ (np.array(k[s[0] + 'e']) * [m, 1, 1])) * [m, 1, 1]; self._grab(s, m, k, R, p, chest[i], np.eye(3), None if s == 'Right' else self.tip)
            if write:
                for j in arms: out[j].append(R[self.parent[j]].T @ R[j])
                self.log.append(self.miss); self.tips.append(self.tip)
        for i in range(n): go(i)
        self.settle(fps, False); self.twist = dict(Left=[], Right=[])
        for i in range(n): self.frame_no = i; go(i, True)
        for j in arms:          # rounded off a little, so no joint jumps from one picture to the next
            q = mat_quat(np.array(out[j]))
            for i in range(1, n): q[i] *= 1 if q[i] @ q[i - 1] >= 0 else -1
            c['rot'][j] = Rotation.from_quat(gaussian_filter1d(q, .8, axis=0, mode='nearest')).as_matrix()
        return c


def chest(H, c):
    """how far his chest is turned and bent, degrees"""
    R, _ = H.fk(c); f = R['Spine2'] @ H.B.R['Spine2'].T @ np.array([0, 0, 1.]); u = R['Spine2'] @ H.B.R['Spine2'].T @ np.array([0, 1., 0]); return np.degrees(np.unwrap(np.arctan2(f[:, 0], f[:, 2]))), u


def square(H, c, name):
    """his back goes from the recorded hips (turned less, too) to the chest that CHEST and BEND ask for, his eyes stay on the enemy, his feet where they are"""
    from scipy.spatial.transform import Rotation as Q, Slerp
    fps = c['fps']; t = np.arange(c['n']) / fps; T, F, L = (np.array([float(k(x)) for x in t]) for k in (CHEST[name], BEND[name], SIDE[name])); B = H.B; R, _ = H.fk(c); f = R['Hips'] @ B.R['Hips'].T @ np.array([0, 0, 1.])
    y = np.degrees(np.unwrap(np.arctan2(f[:, 0], f[:, 2]))); d = gaussian_filter1d(T * .55 - y, 1.5) * .8; at = lambda s: min(c['n'] - 1, int(round(s * fps))); c = H.lean(c, lambda s: dict(hipR=(d[at(s)], 0, 0))); R, _ = H.fk(c); W = {'Hips': R['Hips']}
    for n, k in (('Spine', .3), ('Spine1', .65), ('Spine2', 1.), ('Neck', None), ('Head', None)):
        W[n] = np.empty((c['n'], 3, 3))
        for i in range(c['n']):
            hip = R['Hips'][i] @ B.R['Hips'].T; ch = ypr((T[i], F[i], L[i])); eye = ypr((T[i] * .22, F[i] * .25, 0)); a, b, u = (hip, ch, k) if k else (ch, eye, .5 if n == 'Neck' else 1.)
            W[n][i] = a @ Q.from_rotvec(Q.from_matrix(a.T @ b).as_rotvec() * u).as_matrix() @ B.R[n]
        c['rot'][n] = np.swapaxes(W[B.parent[n]], 1, 2) @ W[n]
    return c


def make(H, name, c):
    B = Both(H.body, {n: H.parent[n] for n in H.body}, H.rest, H.P); B.grips(); B.calm = CALM; c = square(H, c, name); c = B.arms(H, c, HANDS[name]); L = np.array(B.log); y, _ = chest(H, c)
    print(f'{name:9} hands off the handle R {L[:, 0].max() * 100:.1f} L {L[:, 1].max() * 100:.1f} cm, wrists bent R {L[:, 2].max():.0f} L {L[:, 3].max():.0f}, elbows R {L[:, 4].min():.0f}-{L[:, 4].max():.0f} L {L[:, 5].min():.0f}-{L[:, 5].max():.0f}, forearms turned R {min(B.twist["Right"])}..{max(B.twist["Right"])} L {min(B.twist["Left"])}..{max(B.twist["Left"])}, chest {y.min():.0f}..{y.max():.0f}')
    if TELL: print('   wrists R/L by frame', ' '.join(f'{i}:{a:.0f}/{b:.0f}' for i, (a, b) in enumerate(L[:, 2:4]) if i % 2 == 0))
    return c


def main(raw):
    H = Hero(raw); C = {}
    for n in ('light1', 'light2', 'light3'):
        clip, keys = CUTS[n]; c = H.ground(H.take(clip, keys, fps=60)); m = through(*MORE[n]); C['two_' + n] = make(H, n, H.lean(c, lambda t: (lambda v: dict(hip=(0, v[0], 0)))(m(t))))
    import importlib.util as iu; spec = iu.spec_from_file_location('open_moves', S.R_ / 'tools/open/moves.py'); om = iu.module_from_spec(spec); spec.loader.exec_module(om)
    air = {k: v for k, v in om.moves(Body(H.body, H.B.parent, H.rest, H.P)).items()}['airLight']; air.setdefault('fps', 60); C['two_airLight'] = make(H, 'airLight', air)
    keep = [n for n in H.body if n in CORE or n.endswith('Hand')]; f = OUT / 'open/solar_moves.json'; j = json.loads(f.read_text()); assert j['bones'] == keep; j['clips'].update(pack(C, keep, H.back)['clips']); f.write_text(json.dumps(j)); print(f, f.stat().st_size // 1024, 'KB')
    c = make(H, 'cleave', S.rise(H)); c['every'] = 1; h = [H.back(R, p) for R, p in zip(c['rot']['Hips'], c['hips'])]
    put(OUT / 'hero_solar.glb', 'CleaveTwo', {**c, 'rot': {**c['rot'], 'Hips': np.array([a for a, _ in h])}, 'hips': np.array([a for _, a in h])}, H.full)


if __name__ == '__main__': main(sys.argv[1])
