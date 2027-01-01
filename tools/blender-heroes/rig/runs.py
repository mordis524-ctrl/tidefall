"""How the Rogue and the Warrior RUN: python3 tools/blender-heroes/rig/runs.py [--raw <folder with warrior_dawnguard.glb>] [body ...]

Adds runs of their own to the finished files, everything else in them stays: RunOwn (one weapon), RunBig (the Warrior's very big swords)
in assets/models/hero_*.glb and DualRunOwn (one in each hand) in assets/models/dual/*.glb. Switch `heroRuns` in js/data/newLooks.js.
RUN IT LAST, after build.py, dualwield.py, wrists.py and stances.py. The Warrior's skirt hangs from his legs, so he needs --raw.

Before (Dec 25): both borrowed the Summoner's run with only the arms changed. Feet on one line like on a rope, upright, hands on the hips,
a dagger in front of her face, and the feet slid because that run is made for another speed.
The rules:
  a foot that is down stays where it is: its ball goes back at exactly SPEED, the ground speed of the game (6.5 m/s, clips play at 1.15)
  the feet land under the hips, never across the middle; the knee comes up in front, the heel folds up behind
  hips and shoulders turn against each other, the body leans into the run, the head stays level and looks ahead
  each arm swings against its own leg; the weapons stay low and point ahead and OUT, so they are seen from the game camera and never cross
  a leg or the face. The heavier the weapon, the less its arm swings: the other arm does the work"""
import sys
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.spatial.transform import Rotation as Q
from twohands import load, CORE, BODIES
from dualwield import Pair
from body import FIST, about, RAD
from stances import put, M
SPEED = 6.5 / 1.15
W = lambda t, ph=0.: np.cos(2 * np.pi * (t - ph))            # one wave per cycle, highest at t = ph. The left foot lands at 0, the right one at .5
WW = lambda t, ph=0.: np.cos(4 * np.pi * (t - ph))           # two waves: once for every step
LOOSE = dict(Thumb=(2, 16, 10), Index=(24, 40, 30), Middle=(28, 42, 32), Ring=(32, 44, 34), Pinky=(36, 46, 34), spread=14)   # an empty hand, half closed


class Runner(Pair):
    def solve(self, k):
        loc, hips = super().solve(k)
        for s in ('Left', 'Right'):        # in the air the toes go along with the foot, only on the ground they stay flat
            f = float(np.ravel(k[s[0] + 'q'])[0]); a = Q.from_matrix(self.R[s + 'Foot'].T @ self.R[s + 'ToeBase']); b = Q.from_matrix(loc[s + 'ToeBase']); loc[s + 'ToeBase'] = (a * Q.from_rotvec((a.inv() * b).as_rotvec() * f)).as_matrix()
        for s in ('Left', 'Right'): self.off_by[s].append(np.linalg.norm(self.now[1][s + 'Foot'] - self.goal(s, k)))
        return loc, hips

    def goal(self, s, k): m = 1 if s == 'Left' else -1; f = np.array(k[s[0] + 't']); return self.p[s + 'Foot'] * [0, 1, 0] + [m * f[0], f[1], f[2]]


def feet(B, y):
    """one leg's way through a cycle -> function of t (0 = it lands): ankle (up from its rest, forward), pitch, toes flat"""
    ank, ball = B.p['LeftFoot'], B.p['LeftToeBase']; arm = np.array([ank[1] - ball[1], ank[2] - ball[2]]); land, stay = y['land'], y['down'] * y['T'] * SPEED      # stay = metres the body travels over a foot
    def over(t):
        """on the ground: the ball holds still, the heel comes up late"""
        u = t / y['down']; pit = np.interp(u, [0, .18, .45, .75, 1], [y['strike'], 0, 6, 26, y['push']]); c, s = np.cos(pit * RAD), np.sin(pit * RAD)
        up, fw = arm[0] * c - arm[1] * s, arm[1] * c + arm[0] * s; return up - arm[0], land - u * stay + fw, pit, 1.
    K = [(t, *over(t)) for t in np.linspace(0, y['down'], 7)]
    for u, up, fw, pit in y['air']: K.append((y['down'] + (1 - y['down']) * u, up, fw, pit, 0.))
    K = np.array(K); T = np.r_[K[:, 0] - 1, K[:, 0], K[:, 0] + 1]; air = PchipInterpolator(T, np.r_[K, K, K][:, 1:])
    return lambda t: over(t % 1) if t % 1 <= y['down'] else air(t % 1)


def cycle(B, y, arms):
    B.lim = y.get('lim', 100)
    n = int(round(y['T'] * 60)) + 1; B.twist = dict(Left=[], Right=[]); B.off_by = dict(Left=[], Right=[]); step = feet(B, y); rot = {j: [] for j in B.names}; hips = []; d = y['down'] / 2; D = {}
    for i in range(n):
        t = i / (n - 1); k = dict(frame=1, knee=0, bend=24)
        k['hip'] = (y['sway'] * W(t, d), y['low'] - y['bounce'] * WW(t, d + .015), y.get('fwd', 0)); turn, tilt = -y['hips'] * W(t, -.05), y['tilt'] * W(t, d)
        k['hipR'] = (turn, y['lean'] * .45 + 1.5 * WW(t, d), tilt); k['spine'] = (y['chest'] * W(t, -.02) - turn + y.get('turn', 0), y['lean'] * .55 - 1.5 * WW(t, d - .05), -tilt * 1.2 + y.get('side', 0)); k['head'] = (y.get('look', 0), y['nod'] + 1.2 * WW(t, d + .06), 0)
        for s, ph in (('L', 0.), ('R', .5)):
            up, fw, pit, flat = step(t - ph); k[s + 't'] = (y['track'], up, fw); k[s + 'y'] = (y['toes'], pit); k[s + 'k'] = y['knees']; k[s + 'q'] = flat
        for s, ph in (('L', .5), ('R', 0.)): k.update({s + a: v for a, v in arms[s](t - ph - .015).items()})       # an arm is in front together with the other leg
        r, h = B.solve(k); hips.append(h)
        for j in B.names: rot[j].append(r[j])
    print('   legs too short by', {s: f'{max(v) * 100:.1f} cm' for s, v in B.off_by.items()}, 'forearms', {s: (min(v), max(v)) for s, v in B.twist.items()})
    return dict(rot={j: np.array(v) for j, v in rot.items()}, hips=np.array(hips), n=n, fps=60, every=2)


def swing(fore, aft, elbow, sh=(8, -8), hand=FIST, up=3, bob=.02, tuck=0.):
    """an arm between two places, both (hand, blade): fore = in front, aft = behind him. The weapon drags a moment behind the hand"""
    (h0, b0), (h1, b1) = [(np.array(a, float), np.array(b, float)) for a, b in (fore, aft)]
    def at(t):
        u, v = .5 + .5 * W(t), .5 + .5 * W(t, .06); arc = np.array([-tuck, -.05, 0]) * np.sin(np.pi * u) ** 2                  # the hand passes the hip on a low arc, close to the ribs (tuck)
        return dict(sh=(up, sh[1] + (sh[0] - sh[1]) * u), h=h1 + (h0 - h1) * u + arc + [0, bob * WW(t, .10), 0], b=b1 + (b0 - b1) * v + [0, .05 * WW(t, .14), 0], e=elbow, f=hand)
    return at


# ---- THE WARRIOR: broad and steady, long strides, armor on his shoulders ----
WAR = dict(T=.6, down=.212, land=.31, strike=-6, push=52, track=.105, toes=7, knees=5, low=-.085, bounce=.026, sway=.012, lean=18, nod=5, hips=8, chest=13, tilt=3.5,
           air=[(.16, .30, -.60, 78), (.36, .44, -.40, 82), (.56, .37, .02, 52), (.74, .25, .34, 16), (.90, .085, .345, -8)])
FISTS = swing(((.40, -.34, .60), (-.2, .9, .3)), ((.66, -.58, -.26), (.1, .6, .8)), (.55, -.3, -1), (12, -10), LOOSE)
ONE = dict(R=swing(((.80, -.60, .36), (.90, .06, .50)), ((.88, -.68, -.22), (.62, .02, .78)), (.6, -.3, -1), (6, -4)), L=FISTS)
# a very big sword: the arm hangs back and hardly swings, the blade trails behind him, low like a tail, and he leans into the pull (lean, side),
# that shoulder down and back (turn).
# lim = the forearm may turn a little further than usual, in truth the shoulder does that
BIGW = dict(WAR, lean=26, chest=9, bounce=.024, side=-5, turn=-10, lim=128)
BIG = dict(R=swing(((.72, -.70, -.32), (.52, .03, -.80)), ((.72, -.64, -.48), (.46, .00, -.86)), (.9, .2, -1), (-8, -14), bob=.035, up=-7), L=FISTS)
GLAD = dict(WAR, lean=20, chest=15)
TWO = dict(R=swing(((.76, -.48, .58), (.86, .18, .50)), ((.92, -.55, -.40), (.86, .08, .44)), (.35, -.3, -1), (11, -11), tuck=.015), L=swing(((.74, -.44, .60), (.86, .22, .50)), ((.94, -.53, -.40), (.90, .10, .30)), (.35, -.3, -1), (11, -11), tuck=.015))
# ---- THE ROGUE: light, low and quick, leaning into it, blades low and open like wings ----
ROG = dict(T=.5333, down=.225, land=.29, strike=-3, push=56, track=.075, toes=4, knees=3, low=-.080, bounce=.024, sway=.008, lean=28, nod=6, hips=10, chest=15, tilt=4,
           air=[(.16, .29, -.56, 82), (.36, .45, -.37, 86), (.56, .40, .04, 55), (.74, .27, .34, 18), (.90, .085, .33, -4)])
KNIVES = dict(R=swing(((.60, -.38, .67), (.84, .24, .54)), ((.82, -.49, -.46), (.84, .16, .48)), (.25, -.4, -1), (12, -12), tuck=.015), L=swing(((.58, -.36, .69), (.84, .28, .54)), ((.82, -.47, -.46), (.88, .18, .38)), (.25, -.4, -1), (12, -12), tuck=.015))
RUNS = {'heroDawnguard': [('hero_dawnguard.glb', 'RunOwn', WAR, ONE), ('hero_dawnguard.glb', 'RunBig', BIGW, BIG), ('dual/heroDawnguard.glb', 'DualRunOwn', GLAD, TWO)],
        'heroNolan': [('dual/heroNolan.glb', 'DualRunOwn', GLAD, TWO)],
        'heroNolan2': [('dual/heroNolan2.glb', 'DualRunOwn', GLAD, TWO)],
        'heroSolar': [('hero_solar.glb', 'RunOwn', WAR, ONE), ('hero_solar.glb', 'RunBig', BIGW, BIG), ('dual/heroSolar.glb', 'DualRunOwn', GLAD, TWO)],
        'heroRogue': [('hero_rogue.glb', 'RunOwn', ROG, KNIVES), ('dual/heroRogue.glb', 'DualRunOwn', ROG, KNIVES)]}


def calm(clip, frames=2.6):
    """the skirt follows the knees a little softer: it snapped up to 63 degrees from one key to the next"""
    n = clip['n'] - 1; at = np.arange(-8, 9); w = np.exp(-.5 * (at / frames) ** 2); w /= w.sum()
    for b, r in clip['rot'].items():
        if b.startswith('x_'): new = np.stack([Q.from_matrix(r[(i + at) % n]).mean(w).as_matrix() for i in range(n)]); clip['rot'][b] = np.r_[new, new[:1]]


def make(key, raw=None):
    names, parent, rest, P, full, back, k = load(key); body = [n for n in names if n in CORE or 'Hand' in n and not n.endswith('4')]; B = Runner(body, {n: parent[n] for n in body}, rest, P); B.grips(BODIES[key].get('spot'), BODIES[key].get('flip')); clips = {}
    for file, name, y, arms in RUNS[key]: print(key, name); clips[name] = cycle(B, y, arms)
    if BODIES[key].get('robe') and raw: import twohand_cloth; twohand_cloth.bake(BODIES[key]['robe'], raw, clips); [calm(c) for c in clips.values()]
    elif BODIES[key].get('robe'): print('   no --raw: the skirt stays stiff!')
    for file, name, *_ in RUNS[key]:
        c = clips[name]; h = [back(R, p) for R, p in zip(c['rot']['Hips'], c['hips'])]; c['rot']['Hips'] = np.array([a for a, _ in h]); c['hips'] = np.array([a for _, a in h]); put(M / file, name, c, full)


if __name__ == '__main__':
    a = sys.argv[1:]; raw = a[a.index('--raw') + 1] if '--raw' in a else None
    for key in [x for x in a if x in RUNS] or RUNS: make(key, raw)
