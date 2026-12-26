"""The Warrior's moves for the camera behind him: real human motion the owner picked and animated on the Meshy website (Dec 25), cut and timed for
the game, on our own bones.   python3 tools/blender-heroes/rig/solar_moves.py <folder with solar_moves.glb>     (branch originals, heroes/solar_moves.glb)
Writes into assets/models/hero_solar.glb: RunOwn, RunBig, Slash, Cleave, Jump, Cry, Spin,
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

    def turned(self, name, keys, fps=60):
        """a recorded turn on the spot, without the turning (the game turns him) and seen in a mirror (the recording turns to his right, the game to his left)"""
        from scipy.spatial.transform import Rotation as Q
        c = self.M.cut(name, keys, fps=fps); M = np.diag([-1., 1, 1]); swap = lambda n: n.replace('Left', '~').replace('Right', 'Left').replace('~', 'Right'); have = c['R']
        W = {n: M @ have[swap(n)] @ self.M.rest[swap(n)].T @ M for n in have if swap(n) in have}; f = W['Hips'] @ np.array([0, 0, 1.]); yaw = gaussian_filter1d(np.unwrap(np.arctan2(f[:, 0], f[:, 2])), 3, mode='nearest')
        back = np.stack([about(np.array([0, 1., 0]), -y) for y in yaw]); c['R'] = {n: back @ w @ self.M.rest[n] for n, w in W.items()}; h = c['hips'] * [-1, 1, 1]; c['hips'] = np.stack([h[:, 0] * 0, h[:, 1], h[:, 2] * 0], 1); c['turned'] = yaw
        return self.M.onto(c, self.body, self.B.parent, self.rest)

    def lean(self, c, more):
        """his whole body goes lower, higher, further or bends more, and his feet stay where the recording has them. more(second) = hip (meters: left, up,
        ahead), hipR and spine (degrees: to his left, forward, to his right), Lf and Rf (how far each foot is moved, meters), Lto and Rto (a place of its own for a foot, and how much of it)"""
        from body import ypr, ik
        R, p = self.fk(c); B = self.B; new = {n: [] for n in c['rot']}; hips = []
        for f in range(c['n']):
            m = {**dict(hip=(0, 0, 0), hipR=(0, 0, 0), spine=(0, 0, 0), Lf=(0, 0, 0), Rf=(0, 0, 0)), **more(f / c['fps'])}; r = {n: c['rot'][n][f] for n in c['rot']}; W = {'Hips': ypr(m['hipR']) @ R['Hips'][f]}; at = p['Hips'][f] + m['hip']
            for n in ('Spine', 'Spine1', 'Spine2'):          # each part of the back takes a third, in the directions he faces as a whole
                w = W[B.parent[n]] @ r[n]; W[n] = ypr(np.array(m['spine']) / 3) @ w; r[n] = W[B.parent[n]].T @ W[n]
            for s in ('Left', 'Right'):
                U, L, T = s + 'UpLeg', s + 'Leg', s + 'Foot'; root = at + W['Hips'] @ B.off[U]; goal = p[T][f] + m[s[0] + 'f']; to = m.get(s[0] + 'to'); goal = goal if to is None else goal + (np.array(to[0]) - goal) * to[1]; mid = (p[U][f] + p[T][f]) / 2; pole = p[L][f] - mid; pole = pole + .15 * np.linalg.norm(pole) * np.array([0, 0, 1.]) + [0, 0, .02]
                kn, an = ik(root, goal, np.linalg.norm(B.off[L]), np.linalg.norm(B.off[T]), pole); ru = turn(p[L][f] - p[U][f], kn - root) @ R[U][f]; rl = turn(p[T][f] - p[L][f], an - kn) @ R[L][f]
                r[U] = W['Hips'].T @ ru; r[L] = ru.T @ rl; r[T] = rl.T @ R[T][f]
            r['Hips'] = W['Hips']; hips.append(at)
            for n in new: new[n].append(r[n])
        c['rot'] = {n: np.array(v) for n, v in new.items()}; c['hips'] = np.array(hips); return c

    def held(self, c, side, pose, world):
        """Body.carry, and the hand's directions may also be the world's"""
        B = self.B; s, m = ('Left', 1) if side == 'L' else ('Right', -1); B.twist = dict(Left=[], Right=[]); names = [x for x in B.names if x.startswith(s) and not x.endswith(('Leg', 'Foot', 'ToeBase'))]; n = c['n']
        for f in range(n):
            R, p = {}, {}
            for j in ('Hips', 'Spine', 'Spine1', 'Spine2'): q = B.parent[j]; R[j] = c['rot'][j][f] if not q else R[q] @ c['rot'][j][f]; p[j] = c['hips'][f] if not q else p[q] + R[q] @ B.off[j]
            B._arm(s, m, {**pose(f / (n - 1)), 'frame': 0 if world else 1}, R, p, R['Spine2'] @ B.R['Spine2'].T, np.eye(3))
            for j in names: c['rot'][j][f] = R[B.parent[j]].T @ R[j]
        return c

    def arm(self, c, side, keys, k=None, world=False, bend=40):
        """one arm does what the keys say, on top of a body that moves as recorded: [(second, h = place of the hand, b = where the blade or thumb points,
        e = where the elbow points, sh = shoulder up and ahead)...], all seen from the chest: [out, up, ahead],
        or with world=True from where he faces as a whole, however far his chest is turned. k(second) = how much of it (1 = all)"""
        from scipy.interpolate import PchipInterpolator
        from scipy.spatial.transform import Rotation as Q, Slerp
        cur = dict(sh=(0, 0)); K = []; ts = []
        for t, d in keys: cur = {**cur, **d}; ts.append(t); K.append(cur)
        T = (c['n'] - 1) / c['fps']; tr = {n: PchipInterpolator(ts, np.array([np.array(x[n], float) for x in K])) for n in ('h', 'b', 'e', 'sh')}; old = {n: c['rot'][n].copy() for n in c['rot']}
        at = lambda u: {side + n: tr[n](np.clip(u * T, ts[0], ts[-1])) for n in tr} | {side + 'f': FIST if side == 'R' else HALF, 'bend': bend}
        self.B.lim = 130; c = self.held(c, side, at, world); self.B.lim = 100; s = 'Left' if side == 'L' else 'Right'
        for n in (s + 'Shoulder', s + 'Arm', s + 'ForeArm', s + 'Hand'):
            q = mat_quat(c['rot'][n]);
            for i in range(1, len(q)): q[i] *= 1 if q[i] @ q[i - 1] >= 0 else -1
            m = Q.from_quat(gaussian_filter1d(q, 1.3, axis=0, mode='nearest')).as_matrix()
            if k is not None: a, b = Q.from_matrix(old[n]), Q.from_matrix(m); w = np.array([k(i / c['fps']) for i in range(c['n'])]); m = (a * Q.from_rotvec((a.inv() * b).as_rotvec() * w[:, None])).as_matrix()
            c['rot'][n] = m
        return c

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


# THE SWORD WHILE HE RUNS. The owner, Dec 25: 8:35 pm "he's holding his sword really weird" (it stuck out to the side), 9:37 pm "when he's running, the sword
# flips back behind him": it swung through 80 degrees in every step. Now the elbow is bent, the hand stays beside the hip and gives a little with each
# step, and the blade keeps ONE direction: low, ahead and a little out. Only a giant sword drags behind him (RunBig, runs.py).
RUN_ARM = lambda w: dict(h=(.66, -.80 + .02 * w, .10 + .12 * w), b=(.30, -.36 + .02 * w, .88), e=(.7, .1, -1), sh=(-1, 3 * w))


def run(H, name='Run_03', long=.80, speed=4.7):
    """the run: his own legs, hips, chest and left arm"""
    from scipy.spatial.transform import Rotation as Q
    T = long * speed / SPEED; c = H.take(name, [(0, 0), (long, T)], fps=60, loop=True); c = H.ground(c, 'under')
    R, p = H.fk(c); w = p['LeftFoot'][:, 2] - p['RightFoot'][:, 2]; w = w / np.abs(w).max()          # 1 = his left foot is in front, and with it the sword hand
    c = H.arm(c, 'R', [(f / 60, RUN_ARM(w[f])) for f in range(0, c['n'], 3)] + ([] if (c['n'] - 1) % 3 == 0 else [((c['n'] - 1) / 60, RUN_ARM(w[-1]))]), world=True); c = H.fist(c, 'L', LOOSE); c = H.look(c, 15); c['every'] = 2; return c


# A GIANT SWORD: he pulls it along behind him, bent into it, the arm long, that shoulder down, its tip on the ground (the owner's idea, Dec 25: "almost like
# dragging on the ground, but like dust coming up"). REACH = from fist to tip of his own Riftbound; js/looks/drag.js sets the tip down for every other length.
REACH = 1.28
def run_big(H, name='Run_03', long=.80, speed=4.7):
    T = long * speed / SPEED; c = H.take(name, [(0, 0), (long, T)], fps=60, loop=True); c = H.ground(c, 'under'); R, p = H.fk(c); w = p['LeftFoot'][:, 2] - p['RightFoot'][:, 2]; w = w / np.abs(w).max()
    c = H.lean(c, lambda t: dict(hip=(0, -.035, 0), hipR=(0, 7, 0), spine=(-14, 13, 5))); at = [*range(0, c['n'] - 1, 3), c['n'] - 1]
    c = H.arm(c, 'R', [(f / 60, dict(h=(.80, -.70 + .02 * w[f], -.42 + .05 * w[f]), b=(.40, -.45, -.80), e=(.9, .2, -1), sh=(-8, -14))) for f in at], world=True); _, p = H.fk(c); down = (p['RightHand'][:, 1] - .05) / REACH; n = c['n'] - 1
    c = H.aim(c, 'R', lambda t, h: (-.36, -down[int(round(t * n))], -np.sqrt(max(.05, 1 - .13 - down[int(round(t * n))] ** 2))), world=True, bend=62); c = H.fist(c, 'L', HALF); c = H.look(c, 26); c['every'] = 2; return c


def through(*keys):
    """a soft line through (second, value) pairs; a value may be a list"""
    from scipy.interpolate import PchipInterpolator
    t, v = zip(*keys); f = PchipInterpolator(t, np.array(v, float)); return lambda x: f(np.clip(x, t[0], t[-1]))


# THE SPIN. The owner, Dec 25: "he's doing a weird squat and spinning" and "as he jumps, he does his spin, slow the animation down but speed up the body".
# So: his recorded spin (Axe_Spin_Attack: up on one foot, the other leg drawn in, then down into a low sweep), played 2 to 4 times slower than recorded, one clip
# for the whole spin. The turning is taken out of it: js/looks/whirl.js turns him, seven times instead of once. He takes off with a small hop,
# whirls tall on the ball of one foot with the blade out wide, and comes down into the last, heavy sweep.
SPIN = 2.0
def spin(H):
    c = H.turned('Axe_Spin_Attack', [(.20, 0), (.45, .17), (.56, .44), (.70, 1.50), (.90, 1.74), (1.05, 1.86), (1.28, SPIN)]); c = H.ground(c, 'under')
    up = through((0, 0), (.08, 0), (.13, .06), (.29, .40), (.44, .04), (.49, 0), (SPIN, 0)); dip = through((0, 0), (.08, -.15), (.15, 0), (.44, 0), (.53, -.09), (.66, 0), (1.55, 0), (1.76, -.02), (1.88, -.03), (SPIN, 0))
    on = through((0, 0), (.45, .4), (.7, 1), (1.45, 1), (1.65, 0), (SPIN, 0)); w = lambda t, k=0: np.sin(2 * np.pi * (3.1 * t + k))
    def more(t):
        u, o = float(up(t)), float(on(t)); return dict(hip=(0, u + float(dip(t)) + .015 * o * w(t), 0), Lf=(0, u, 0), Rf=(0, u, 0), Lto=((.10, .20 + u + .03 * w(t), -.30), min(1, .35 * (t > .2) * min(1, (t - .2) * 5) + .85 * o)), hipR=(0, 2 * o * w(t, .25), 5 * o + 2 * o * w(t)), spine=(-8 * o, 2 * o * w(t, .1), 4 * o))
    c = H.lean(c, more); W = [(t, dict(h=(1.0, -.10 + .05 * w(t), .12), b=(.90, -.02 + .05 * w(t, .1), -.42), sh=(8, 2))) for t in np.arange(.55, 1.5, .08)]
    c = H.arm(c, 'R', [(0, dict(h=(.74, -.56, -.10), b=(.45, -.50, -.70), e=(.5, -.4, -1), sh=(0, -8))), (.12, dict(h=(.92, -.22, -.30), b=(.66, -.10, -.74), sh=(8, -12))), (.30, dict(h=(1.0, .02, .04), b=(.90, .12, -.42), sh=(12, 0)))] + W +
              [(1.62, dict(h=(.94, .16, -.10), b=(.72, .42, -.55), sh=(12, -8))), (1.78, dict(h=(.90, -.26, .42), b=(.92, .10, .20), sh=(0, 12))), (1.90, dict(h=(.46, -.26, .82), b=(.26, .52, .82), sh=(0, 14))), (SPIN, dict(h=(.36, -.34, .78), b=(.05, .40, .92), sh=(0, 10)))])
    c = H.arm(c, 'L', [(0, dict(h=(.40, -.40, .62), b=(-.2, .8, .4), e=(.7, -.5, -.8), sh=(2, 8))), (.14, dict(h=(.70, .10, .40), sh=(12, 0))), (.32, dict(h=(.66, .02, .42))), (.60, dict(h=(.74, -.12, .30), sh=(6, 0))), (1.50, dict(h=(.72, -.10, .34))), (1.78, dict(h=(.80, -.30, -.12), sh=(6, -10))), (SPIN, dict(h=(.70, -.42, -.05)))])
    c = H.look(c, 6); c['every'] = 1; return c


# Q, THE SLASH. The owner: "he needs to do like a mini, like he's going down into the sprint form, and then a slash up". The charged slash of his file goes flat
# from left to right, so it did not fit. This is his sword slash recording (coil, step, hips and shoulders through) sent low and then up through the middle.
# contact = BLOW seconds after the button (js/models.js `blow`): the hit waits for the blade.
RISE, BLOW = .82, .25
def rise(H):
    c = H.take('Right_Hand_Sword_Slash', [(.30, 0), (.42, .17), (.545, BLOW), (.70, .40), (.86, RISE)], fps=60); c = H.ground(c)
    y = through((0, .05), (.10, -.18), (.18, -.27), (BLOW, -.10), (.33, .05), (.46, .02), (RISE, -.03)); z = through((0, 0), (.12, -.05), (BLOW, .10), (.36, .17), (RISE, .06))
    hr = through((0, (0, 5, 0)), (.16, (-6, 20, 0)), (BLOW, (-6, 4, 0)), (.34, (-16, -10, 0)), (.50, (-20, -7, 0)), (RISE, (-4, 0, 0))); sp = through((0, (-8, 8, 0)), (.16, (-20, 22, 6)), (BLOW, (-6, 2, 0)), (.34, (-14, -22, -6)), (.50, (-20, -15, -4)), (RISE, (-4, 0, 0)))
    c = H.lean(c, lambda t: dict(hip=(0, float(y(t)), float(z(t))), hipR=hr(t), spine=sp(t)))
    c = H.arm(c, 'R', [(0, dict(h=(.62, -.80, .06), b=(.36, -.55, .40), e=(.6, -.1, -1), sh=(0, -6))), (.09, dict(h=(.86, -.62, -.36), b=(.52, -.42, -.74), sh=(-2, -16))), (.18, dict(h=(.86, -.58, -.44), b=(.50, -.36, -.79))), (BLOW, dict(h=(.30, -.52, .84), b=(.16, -.34, .93), e=(.9, -.6, -.4), sh=(4, 16))),
                       (.30, dict(h=(-.02, .16, 1.0), b=(-.04, .62, .78), e=(1, -.5, -.1), sh=(18, 14))), (.35, dict(h=(-.12, .78, .66), b=(-.16, .98, .10), e=(1, -.1, .1), sh=(28, 8))), (.45, dict(h=(-.08, .98, .28), b=(-.26, .88, -.42), sh=(30, 0))), (.58, dict(h=(-.02, .92, .34), b=(-.22, .92, -.32))), (RISE, dict(h=(.64, -.76, .24), b=(.26, -.20, .93), e=(.7, -.2, -1), sh=(2, 2)))], world=True)
    c = H.arm(c, 'L', [(0, dict(h=(.52, -.44, .50), b=(-.2, .8, .5), e=(.8, -.4, -.8), sh=(0, 4))), (.16, dict(h=(.26, -.46, .82), sh=(2, 16))), (BLOW, dict(h=(.66, -.36, .22), sh=(4, 0))), (.34, dict(h=(.84, -.36, -.36), b=(.1, .5, .8), sh=(8, -16))), (.52, dict(h=(.80, -.44, -.30))), (RISE, dict(h=(.56, -.52, .36), b=(-.2, .8, .5), sh=(0, 2)))])
    c = H.look(c, 8); c['every'] = 1; return c


# WHAT HE DOES WITH HIS ARMS IN THE THREE HITS. The owner: "almost looks like he's fencing", "his other arm almost looks like it's broken". The recordings are cut
# to half a second, so the free arm hung there. The body stays as recorded with more turn in the back (MORE); the blade falls from high right to low left, comes back up
# across, and the free arm works against it: pulled back to the ribs on the first and third, up in front of him on the second.
LOW, SIDE = (.4, -1, -.1), (1, -.4, -.5)
SWORD = {          # seen from where he faces, however far his back is turned
    'light1': [(0, dict(h=(.72, .42, -.18), b=(.36, .70, -.62), e=(1, 0, -.4), sh=(14, -14))), (.08, dict(h=(.80, .26, .36), b=(.80, .54, .26), sh=(10, 0))), (.15, dict(h=(.20, -.12, .98), b=(.30, -.02, .95), e=LOW, sh=(2, 18))), (.21, dict(h=(-.44, -.44, .80), b=(-.80, -.58, .15))), (.30, dict(h=(-.68, -.58, .40), b=(-.55, -.72, -.42), sh=(-2, 18))), (.50, dict(h=(-.56, -.56, .46), b=(-.62, -.70, -.34), sh=(0, 12)))],
    'light2': [(0, dict(h=(-.62, -.52, .42), b=(-.62, -.66, -.42), e=LOW, sh=(0, 18))), (.08, dict(h=(-.40, -.34, .80), b=(-.90, -.34, .26))), (.15, dict(h=(.22, -.06, .98), b=(.02, .26, .96), e=(.8, -.8, -.3), sh=(6, 6))), (.21, dict(h=(.76, .16, .64), b=(.82, .48, .32), e=SIDE, sh=(12, -4))), (.30, dict(h=(.95, .36, .06), b=(.58, .72, -.38), sh=(14, -14))), (.50, dict(h=(.86, .22, .04), b=(.46, .80, -.38), sh=(10, -10)))],
}
BACK = (.5, 0, -1)
FREE = {
    'light1': [(0, dict(h=(.30, -.34, .76), b=(-.3, .85, .4), e=(.8, -.6, -.4), sh=(2, 14))), (.13, dict(h=(.52, -.52, .16), e=BACK, sh=(2, 0))), (.24, dict(h=(.42, -.66, -.42), b=(-.1, .5, .85), sh=(3, -16))), (.50, dict(h=(.46, -.68, -.26), sh=(1, -8)))],
    'light2': [(0, dict(h=(.46, -.68, -.26), b=(-.1, .5, .85), e=BACK, sh=(1, -8))), (.13, dict(h=(.46, -.52, .40), e=(.8, -.5, -.5), sh=(2, 8))), (.24, dict(h=(.22, -.34, .80), b=(-.45, .85, .2), sh=(3, 16))), (.50, dict(h=(.28, -.44, .72), sh=(1, 10)))],
    'light3': [(0, dict(h=(.28, -.34, .78), b=(-.3, .85, .4), e=(.8, -.6, -.4), sh=(3, 16))), (.16, dict(h=(.40, -.06, .74), sh=(6, 10))), (.29, dict(h=(.46, -.64, -.40), b=(-.1, .5, .85), e=BACK, sh=(2, -16))), (.46, dict(h=(.48, -.68, -.36))), (.766, dict(h=(.56, -.72, .06), sh=(0, 0)))],
}
MORE = {        # (second, how much lower, turn, bend forward, bend to his right) of hips and back
    'light1': [(0, (-.02, -16, 0, 5)), (.10, (-.03, -8, 6, 2)), (.16, (-.05, 6, 12, -4)), (.25, (-.05, 14, 12, -7)), (.50, (-.03, 8, 6, -3))],
    'light2': [(0, (-.05, 14, 9, -5)), (.10, (-.05, 6, 8, -2)), (.16, (-.05, -8, 2, 3)), (.25, (-.05, -20, -2, 1)), (.50, (-.05, -14, 0, -1))],
    'light3': [(0, (0, -14, -6, 4)), (.14, (.02, -16, -12, 5)), (.26, (-.04, 8, 10, -3)), (.40, (-.03, 10, 8, -3)), (.766, (0, 0, 0, 0))],
}


def swing(H, name, fps=60):
    """a swing from his recording. The blade follows the hand: it lies back at the start, points ahead at the contact and runs out behind it"""
    clip, keys = CUTS[name]; c = H.take(clip, keys, fps=fps); c = H.ground(c)
    if name in OUT_OF_FACE: a, z, b = OUT_OF_FACE[name]; T = keys[-1][1]; c = H.aim(c, 'R', lambda t, h: b, bend=55, world=True, k=lambda t: float(np.clip((t * T - a) / (z - a), 0, 1)))
    m = through(*MORE[name]); c = H.lean(c, lambda t: (lambda v: dict(hip=(0, v[0], 0), hipR=(v[1] * .4, v[2] * .3, 0), spine=(v[1], v[2], v[3])))(m(t)))
    if name in SWORD: c = H.arm(c, 'R', SWORD[name], world=True, bend=56)
    c = H.arm(c, 'L', FREE[name], world=True); return H.look(c, 16 if name == 'light3' else 6)          # his eyes stay on the enemy, not on the ground


HALF = dict(Thumb=(4, 26, 18), Index=(40, 58, 40), Middle=(44, 60, 42), Ring=(48, 62, 44), Pinky=(52, 62, 44), spread=16)       # the empty hand in a fight: nearly a fist
LOOSE = dict(Thumb=(2, 16, 10), Index=(24, 40, 30), Middle=(28, 42, 32), Ring=(32, 44, 34), Pinky=(36, 46, 34), spread=14)


def pack(clips, keep, back):
    out = dict(fps=60, bones=keep, clips={})
    for name, c in clips.items():
        h = [back(R, p) for R, p in zip(c['rot']['Hips'], c['hips'])]; r = {**c['rot'], 'Hips': np.array([a for a, _ in h])}; q = np.stack([mat_quat(r[n]) for n in keep], 1)
        out['clips'][name] = dict(n=c['n'], q=base64.b64encode(np.round(q * 32767).astype('<i2').tobytes()).decode(), hips=base64.b64encode(np.array([a for _, a in h]).astype('<f4').tobytes()).decode())
    return out


def main(raw):
    H = Hero(raw); own = {}
    own['RunOwn'] = run(H); own['RunBig'] = run_big(H); own['Spin'] = spin(H)
    own['Slash'] = H.take('Right_Hand_Sword_Slash', [(.41, 0), (.540, .16), (.70, .34), (.86, .70)], fps=30); own['Cleave'] = rise(H)
    own['Slash'] = H.fist(H.ground(own['Slash']), 'L', LOOSE)
    # the old camera's leap: the game carries him through the air for .45 s, so the height is taken out and only the body stays
    j = H.take('Basic_Jump', [(1.60, 0), (2.02, .22), (2.33, .45), (2.80, .90)], fps=30); own['Jump'] = H.fist(j, 'L', LOOSE); j['hips'][:, 1] = np.minimum(j['hips'][:, 1], 1.0)
    own['Cry'] = H.fist(H.ground(H.take('Sword_Shout', [(.80, 0), (1.33, .39), (1.95, .85), (2.42, 1.15)], fps=30)), 'L', FIST)
    for name, c in own.items():
        h = [H.back(R, p) for R, p in zip(c['rot']['Hips'], c['hips'])]; c = {**c, 'rot': {**c['rot'], 'Hips': np.array([a for a, _ in h])}, 'hips': np.array([a for _, a in h])}; put(OUT / 'hero_solar.glb', name, c, H.full)
    # ---- the open camera
    import importlib.util as iu; spec = iu.spec_from_file_location('open_moves', R_ / 'tools/open/moves.py'); open_moves = iu.module_from_spec(spec); spec.loader.exec_module(open_moves)
    keep = [n for n in H.body if n in CORE or n.endswith('Hand')]; B = Body(H.body, H.B.parent, H.rest, H.P); C = {k: v for k, v in open_moves.moves(B).items()}      # what has no recording stays as it was, on his own bones
    for n in ('light1', 'light2', 'light3'): C[n] = swing(H, n)
    walk = H.take('Walking', [(0, 0), (1.03, .933)], fps=60, loop=True); C['walk'] = H.aim(H.ground(walk, 'under'), 'R', lambda t, h: (.30, -.46, .84), bend=30)
    for n in ('light1', 'light2', 'light3'):          # hips, chest, shoulder, arm, blade: when is each one fastest? They have to come one after the other
        R, _ = H.fk(C[n]); w = lambda b: gaussian_filter1d(np.array([np.degrees(np.arccos(np.clip((np.trace(R[b][i + 1] @ R[b][i].T) - 1) / 2, -1, 1))) for i in range(C[n]['n'] - 1)]) * 60, 1.5)[:27]
        print(n, ' '.join(f"{b} {w(b).argmax() / 60:.2f}s {w(b).max():.0f}" for b in ('Hips', 'Spine2', 'RightShoulder', 'RightArm', 'RightHand')))
    f = OUT / 'open/solar_moves.json'; f.write_text(json.dumps(pack(C, keep, H.back))); print(f, f.stat().st_size // 1024, 'KB', {k: v['n'] for k, v in C.items()})


if __name__ == '__main__': main(sys.argv[1])
