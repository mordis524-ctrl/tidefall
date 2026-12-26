"""The Warrior's moves for the camera behind him: real human motion the owner picked and animated on the Meshy website (Dec 25), cut and timed for
the game, on our own bones.   python3 tools/blender-heroes/rig/solar_moves.py <folder with solar_moves.glb>     (branch originals, heroes/solar_moves.glb)
Writes into assets/models/hero_solar.glb: RunOwn, Slash, Cleave, Jump, Cry, Spin (the last one is ours, no human turns three times a second),
and assets/models/open/solar_moves.json: the swings of the open camera, same names, same bones and same times as warrior_moves.json.
Timing: contact = the moment the blade is in front of him, hand fastest. Found with mocap.py (prints hand, chest and hips of any clip)."""
import base64, json, sys
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter1d
R_ = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(Path(__file__).resolve().parent))
from mocap import Moves
from twohands import load, CORE, BODIES
from dualwield import Pair
from body import Body, FIST, unit
from stances import put, M as OUT, EASY
from glb import mat_quat
from rig import turn, about, frame
S = lambda t, per, ph=0: np.sin(2 * np.pi * (t / per + ph))
SPEED = 6.5 / 1.15             # the foot on the ground goes back this fast in a run clip (docs/research/18): anything else slides

# our name: his clip, [(second in his, second in ours)...]. The second pair is the contact
CUTS = {
    'light1': ('Right_Hand_Sword_Slash', [(.395, 0), (.540, .15), (.70, .29), (.80, .50)]),        # from the right across to the left, the whole body behind it
    'light2': ('Charged_Slash', [(1.01, 0), (1.140, .15), (1.30, .29), (1.46, .50)]),              # the backhand, left to right
    'light3': ('Triple_Combo_Attack', [(1.24, 0), (1.515, .24), (1.60, .38), (1.655, .766)]),       # high, and down through everything with a deep step
    'jump': ('Regular_Jump', [(.44, 0), (.64, .20), (.84, .60)]), 'fall': ('Regular_Jump', [(.86, 0), (1.08, .70)]), 'land': ('Regular_Jump', [(1.14, 0), (1.33, .10), (1.66, .333)]),
    'brace': ('Sprint_and_Sudden_Stop', None),
}
# after the hit the recording lets the blade stand up in front of his face: from this second to that one it is laid out to the side instead.
# The direction is seen from where he faces: [his left, up, ahead]
OUT_OF_FACE = {'light3': (.31, .44, (.90, -.22, -.10))}


class Hero:
    def __init__(self, raw):
        self.names, self.parent, self.rest, self.P, self.full, self.back, _ = load('heroSolar'); self.body = [n for n in self.names if n in CORE or 'Hand' in n and not n.endswith('4')]
        self.B = Pair(self.body, {n: self.parent[n] for n in self.body}, self.rest, self.P); self.B.grips(); self.M = Moves(Path(raw) / 'solar_moves.glb', BODIES['heroSolar']['height'])

    def take(self, name, keys, **k):
        c = self.M.onto(self.M.cut(name, keys, **k), self.body, self.B.parent, self.rest); return c

    def fk(self, c):
        """where every bone is: turns and places in the world"""
        R, p = {}, {}
        for n in self.body: q = self.B.parent[n]; R[n] = c['rot'][n] if not q else R[q] @ c['rot'][n]; p[n] = c['hips'] if not q else p[q] + R[q] @ self.B.off[n]
        return R, p

    def ground(self, c, most=None):
        """his soles stay on the floor: the hips give way by what the lowest foot is under or over it"""
        R, p = self.fk(c); low = np.minimum(*[np.minimum((p[s + 'Foot'] + R[s + 'Foot'] @ self.B.R[s + 'Foot'].T @ np.array(v))[:, 1], (p[s + 'ToeBase'] + R[s + 'ToeBase'] @ self.B.R[s + 'ToeBase'].T @ np.array(w))[:, 1]) for s, v, w in ((s, [0, -self.P[s + 'Foot'][1], -.06], [0, -self.P[s + 'ToeBase'][1], .09]) for s in ('Left', 'Right'))])
        c['hips'] = c['hips'].copy(); d = gaussian_filter1d(low, 1.2) if most is None else np.minimum(low, 0) if most == 'under' else low; c['hips'][:, 1] -= d; return c

    def aim(self, c, side, blade, fist=FIST, bend=34, k=1., world=False):
        """his arm swings as it did, only the hand turns: blade(t 0..1, place of the hand seen from the chest) says where the weapon points, in the
        chest's own directions [out, up, forward]. The wrist bends `bend` degrees at most, the forearm takes over 60% of the turning. k = how much"""
        s, m = ('Left', 1) if side == 'L' else ('Right', -1); B = self.B; R, p = self.fk(c); H_, F, A = s + 'Hand', s + 'ForeArm', s + 'Arm'; n = c['n']; last = 0
        along = unit(B.p[H_ + 'Middle1'] - B.p[H_]); across = B.p[H_ + 'Index1'] - B.p[H_ + 'Pinky1']; f0 = frame(along, across); W = {}
        for f in range(n):
            ch = R['Spine2'][f] @ B.R['Spine2'].T; at = ch.T @ (p[H_][f] - p['Spine2'][f]) * [m, 1, 1]; d = unit(p[H_][f] - p[F][f]); want = unit(np.array(blade(f / (n - 1), at), float)) if world else unit(ch @ (np.array(blade(f / (n - 1), at), float) * [m, 1, 1]))
            kk = k(f / (n - 1)) if callable(k) else k
            if kk < 1: own = unit(R[H_][f] @ B.R[H_].T @ frame(along, across)[:, 0]); want = unit(own * (1 - kk) + want * kk)
            w = d - (d @ want) * want; w = unit(w) if np.linalg.norm(w) > .05 else unit(d + 1e-3); now = np.arccos(np.clip(w @ d, -1, 1)); most = np.radians(bend)
            if now > most: w = unit(np.cos(most) * d + np.sin(most) * unit(w - (w @ d) * d))
            rh = frame(w, want) @ f0.T @ B.R[H_]; b2 = turn(b_ := R[A][f] @ B.R[A].T @ (B.p[H_] - B.p[F]), d) @ R[A][f] @ B.R[A].T; rf = b2 @ B.R[F]            # the forearm without any turn of its own
            q = (rh @ B.R[H_].T) @ (rf @ B.R[F].T).T; tw = np.arctan2(np.array([q[2, 1] - q[1, 2], q[0, 2] - q[2, 0], q[1, 0] - q[0, 1]]) @ d / 2, (np.trace(q) - 1) / 2); tw += 2 * np.pi * np.round((last - tw) / (2 * np.pi)) if f else 0; last = tw
            tw = np.clip(tw, -np.radians(130), np.radians(130)); W.setdefault(F, []).append(about(d, tw * .6) @ rf); W.setdefault(H_, []).append(rh)
        Fw, Hw = np.array(W[F]), np.array(W[H_]); c['rot'][F] = np.swapaxes(R[A], 1, 2) @ Fw; c['rot'][H_] = np.swapaxes(Fw, 1, 2) @ Hw; return self.fist(c, side, fist)

    def look(self, c, up):
        """lift his eyes by so many degrees: neck and head share it"""
        for n, k in (('Neck', .4), ('Head', .6)):
            R, _ = self.fk(c); q = self.B.parent[n]; side = R['Spine2'] @ self.B.R['Spine2'].T @ np.array([1., 0, 0]); c['rot'][n] = np.array([R[q][f].T @ about(side[f], -np.radians(up * k)) @ R[n][f] for f in range(c['n'])])
        return c

    def fist(self, c, side, curl):
        """close the fingers (the game closes the hand around a weapon by itself)"""
        s = 'Left' if side == 'L' else 'Right'; B = self.B
        for n, (f, i, ax, pn) in B.fing[s].items():
            loc = B.R[B.parent[n]].T @ B.R[n] @ about(ax, np.radians(curl[f][i - 1]))
            if f == 'Thumb' and i == 1: loc = loc @ about(pn, np.radians(curl['spread']))
            c['rot'][n] = np.repeat(loc[None], c['n'], 0)
        return c

    def smooth(self, c, k=.8):
        """take the tremble of the recording out"""
        from scipy.spatial.transform import Rotation as Q
        for n, r in c['rot'].items():
            q = mat_quat(r); c['rot'][n] = Q.from_quat(gaussian_filter1d(q, k, axis=0, mode='nearest')).as_matrix()
        c['hips'] = gaussian_filter1d(c['hips'], k, axis=0, mode='nearest'); return c


# THE SWORD WHILE HE RUNS (the owner, Dec 25, 8:35 pm: "he's holding his sword really weird": it stuck straight out to the side). His free arm pumps, the
# sword arm hardly does: the hand stays low beside the hip, the blade trails behind him, clear of legs and floor. [out, up, ahead], h = where his hand is
CARRY, CARRY_AT = .72, 0            # how much of the pump is taken out of the sword arm, and which picture of the run it is held to (hand beside the hip)
RUN_BLADE = lambda h: (.52, -.44, -.73 + .5 * h[2])


def run(H, name='Run_03', long=.80, speed=4.7):
    """the run: his own legs, hips, chest and left arm"""
    from scipy.spatial.transform import Rotation as Q
    T = long * speed / SPEED; c = H.take(name, [(0, 0), (long, T)], fps=60, loop=True); c = H.ground(c, 'under')
    for n in ('RightShoulder', 'RightArm', 'RightForeArm'):
        r = c['rot'][n]; to = Q.from_matrix(r[CARRY_AT]); c['rot'][n] = (to * Q.from_rotvec((to.inv() * Q.from_matrix(r)).as_rotvec() * (1 - CARRY))).as_matrix()
    c = H.aim(c, 'R', lambda t, h: RUN_BLADE(h)); c = H.fist(c, 'L', LOOSE); c = H.look(c, 15); c['every'] = 2; return c


def spin(H):
    """our own: the game turns him almost three times a second, so this is what he does while he whirls. Chest first, sword arm flung wide behind it,
    the left arm out for balance, low knees, two quick steps in every turn, and his whole body tilts around like a top"""
    z = -.055; T = .698; turns = 2; w = lambda t, ph=0: np.sin(2 * np.pi * (t / T * turns + ph)); h = lambda t: np.sin(2 * np.pi * (t / T * turns * 1 + .25))
    base = dict(hip=(0, -.15, .0), hipR=(6, 9, 0), spine=(20, 8, -4), head=(16, 2, 0), Lsh=(6, -8), Rsh=(6, -6), frame=1, knee=14, bend=34, Rh=(.97, -.22, .04), Re=(.2, -.9, -.5), Rb=(.62, -.06, -.78), Rf=FIST, Lh=(.86, -.10, -.22), Le=(.3, -.9, -.2), Lb=(.2, .5, .85), Lf=EASY, Lt=(.15, 0, z + .13), Rt=(.17, 0, z - .13), Ly=(18, 0), Ry=(30, 0))
    def alive(t):
        a, b_ = w(t), w(t, .25); return dict(hip=(.03 * a, .018 * b_, .03 * b_), hipR=(0, 5 * b_, 5 * a), spine=(3 * a, -2 * b_, -3 * a), Rh=(0, .07 * a, 0), Lh=(0, -.08 * a, 0), Lt=(0, max(0, a) * .09, .10 * b_), Rt=(0, max(0, -a) * .09, -.10 * b_), Ly=(0, max(0, a) * 16), Ry=(0, max(0, -a) * 22))
    H.B.lim = 175; c = H.B.movie([(0, base), (T, {})], T, True, alive); H.B.lim = 100
    # so far only his forearm was turned: the upper arm takes a part of it, as a real one does
    R, p = H.fk(c); A, F = 'RightArm', 'RightForeArm'; w = np.array([about(unit(p[F][f] - p[A][f]), np.radians(55)) @ R[A][f] for f in range(c['n'])]); c['rot'][A] = np.swapaxes(R['RightShoulder'], 1, 2) @ w; c['rot'][F] = np.swapaxes(w, 1, 2) @ R[F]; return c


def swing(H, name, fps=60):
    """a swing from his recording. The blade follows the hand: it lies back at the start, points ahead at the contact and runs out behind it"""
    clip, keys = CUTS[name]; c = H.take(clip, keys, fps=fps); c = H.ground(c)
    if name in OUT_OF_FACE: a, z, b = OUT_OF_FACE[name]; T = keys[-1][1]; c = H.aim(c, 'R', lambda t, h: b, bend=55, world=True, k=lambda t: float(np.clip((t * T - a) / (z - a), 0, 1)))
    if name == 'light3': c = H.look(c, 16)          # his eyes stay on the enemy, not on the ground
    return H.fist(c, 'L', LOOSE)


LOOSE = dict(Thumb=(2, 16, 10), Index=(24, 40, 30), Middle=(28, 42, 32), Ring=(32, 44, 34), Pinky=(36, 46, 34), spread=14)


def pack(clips, keep, back):
    out = dict(fps=60, bones=keep, clips={})
    for name, c in clips.items():
        h = [back(R, p) for R, p in zip(c['rot']['Hips'], c['hips'])]; r = {**c['rot'], 'Hips': np.array([a for a, _ in h])}; q = np.stack([mat_quat(r[n]) for n in keep], 1)
        out['clips'][name] = dict(n=c['n'], q=base64.b64encode(np.round(q * 32767).astype('<i2').tobytes()).decode(), hips=base64.b64encode(np.array([a for _, a in h]).astype('<f4').tobytes()).decode())
    return out


def main(raw):
    H = Hero(raw); own = {}
    own['RunOwn'] = run(H); own['Spin'] = spin(H)
    own['Slash'] = H.take('Right_Hand_Sword_Slash', [(.41, 0), (.540, .16), (.70, .34), (.86, .70)], fps=30); own['Cleave'] = H.take('Triple_Combo_Attack', [(1.38, 0), (1.515, .13), (1.70, .28), (1.95, .60)], fps=30)
    for n in ('Slash', 'Cleave'): own[n] = H.fist(H.ground(own[n]), 'L', LOOSE)
    # the old camera's leap: the game carries him through the air for .45 s, so the height is taken out and only the body stays
    j = H.take('Basic_Jump', [(1.60, 0), (2.02, .22), (2.33, .45), (2.80, .90)], fps=30); own['Jump'] = H.fist(j, 'L', LOOSE); j['hips'][:, 1] = np.minimum(j['hips'][:, 1], 1.0)
    own['Cry'] = H.fist(H.ground(H.take('Sword_Shout', [(.80, 0), (1.33, .39), (1.95, .85), (2.42, 1.15)], fps=30)), 'L', FIST)
    for name, c in own.items():
        h = [H.back(R, p) for R, p in zip(c['rot']['Hips'], c['hips'])]; c = {**c, 'rot': {**c['rot'], 'Hips': np.array([a for a, _ in h])}, 'hips': np.array([a for _, a in h])}; put(OUT / 'hero_solar.glb', name, c, H.full)
    # ---- the open camera
    import importlib.util as iu; spec = iu.spec_from_file_location('open_moves', R_ / 'tools/open/moves.py'); open_moves = iu.module_from_spec(spec); spec.loader.exec_module(open_moves)
    keep = [n for n in H.body if n in CORE or n.endswith('Hand')]; B = Body(H.body, H.B.parent, H.rest, H.P); C = {k: v for k, v in open_moves.moves(B).items()}      # what has no recording stays as it was, on his own bones
    for n in ('light1', 'light2', 'light3'): C[n] = swing(H, n)
    walk = H.take('Walking', [(0, 0), (1.03, .933)], fps=60, loop=True); C['walk'] = H.aim(H.ground(walk, 'under'), 'R', lambda t, h: (.48, -.74, .40), bend=20)
    for n in ('light1', 'light2', 'light3'):          # hips, chest, shoulder, arm, blade: when is each one fastest? They have to come one after the other
        R, _ = H.fk(C[n]); w = lambda b: gaussian_filter1d(np.array([np.degrees(np.arccos(np.clip((np.trace(R[b][i + 1] @ R[b][i].T) - 1) / 2, -1, 1))) for i in range(C[n]['n'] - 1)]) * 60, 1.5)[:27]
        print(n, ' '.join(f"{b} {w(b).argmax() / 60:.2f}s {w(b).max():.0f}" for b in ('Hips', 'Spine2', 'RightShoulder', 'RightArm', 'RightHand')))
    f = OUT / 'open/solar_moves.json'; f.write_text(json.dumps(pack(C, keep, H.back))); print(f, f.stat().st_size // 1024, 'KB', {k: v['n'] for k, v in C.items()})


if __name__ == '__main__': main(sys.argv[1])
