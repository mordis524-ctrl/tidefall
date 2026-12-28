"""Nell's moves (nell.py): the Warrior's own two-handed hits, walk and run, taken over bone by bone, and the ones only she has.
Words: body.py. Rb = where the thumb side of her right fist points = where the blade of her oar is. Her left hand is laid on the
shaft by the game itself (js/soulDemo/soulBody.js, `both`), so here it only has to be close."""
import base64, json
import numpy as np
from body import Body, FIST, OPEN
from glb import ROOT, quat_mat

S = lambda t, per, ph=0: np.sin(2 * np.pi * (t / per + ph))
HALF = dict(Thumb=(4, 20, 14), Index=(24, 34, 24), Middle=(28, 37, 26), Ring=(32, 40, 28), Pinky=(36, 40, 28), spread=12)
WRAP = dict(Thumb=(6, 30, 26), Index=(44, 58, 40), Middle=(46, 60, 40), Ring=(48, 60, 40), Pinky=(50, 58, 40), spread=22)          # a fist around a shaft of 5 cm
Z = -.064


def taken(file, wanted, b):
    """hits out of the open camera's files (60 a second, 22 bones as turns of their own) -> clips at 30 a second"""
    J = json.loads((ROOT / 'assets/models/open' / file).read_text()); out = {}; B = J['bones']; src = _solar(); leg = lambda q: q['LeftUpLeg'][1, 3] - q['LeftFoot'][1, 3]; k = (b.p['LeftUpLeg'] - b.p['LeftFoot'])[1] / leg(src[2])
    for name, clip in wanted.items():
        c = J['clips'][clip]; q = np.frombuffer(base64.b64decode(c['q']), '<i2').astype(float).reshape(c['n'], len(B), 4) / 32767; h = np.frombuffer(base64.b64decode(c['hips']), '<f4').reshape(-1, 3); i = np.unique(np.r_[np.arange(0, c['n'], 2), c['n'] - 1]); M = quat_mat(q[i])
        rot = {n: M[:, j] for j, n in enumerate(B)}
        for s in ('Left', 'Right'):
            for n, (f, x, ax, pn) in b.fing[s].items(): rot[n] = np.repeat(_curl(b, n, WRAP, f, x, ax, pn)[None], len(i), 0)
        rest = src[2]['Hips'][:3, 3]; out[name] = dict(rot=rot, hips=(h[i] - rest) * k + b.p['Hips'], n=len(i))
    return out


def _curl(b, n, cur, f, i, ax, pn):
    from rig import about
    m = b.R[b.parent[n]].T @ b.R[n] @ about(ax, np.radians(cur[f][i - 1])); return m @ about(pn, np.radians(cur['spread'])) if f == 'Thumb' and i == 1 else m


_have = []
def _solar():
    from glb import skeleton
    if not _have: _have.append(skeleton('hero_solar'))
    return _have[0]


def make(names, parent, rest, P):
    b = Body(names, parent, rest, P); b.flow = True; b.lim = 120; from build import borrow
    # ---------- standing: the oar on her right shoulder, weight on the right leg, the left arm loose, as in the owner's picture ----------
    # the shaft lies across the shoulder: from the fist ahead of her chest up and back over it
    calm = dict(hip=(-.030, -.012, 0), hipR=(-9, 0, -3.0), spine=(8, -3, 4.6), head=(4, -1, -1.5), Lsh=(-1, -3), Rsh=(5, 2), frame=1, knee=5, bend=40,
                Rh=(.37, -.36, .52), Re=(.75, -1, -.30), Rb=(.30, .70, -.65), Rf=WRAP, Lh=(.66, -.86, .10), Le=(.55, -.15, -1), Lb=(-.28, .05, .95), Lf=HALF,
                Lt=(.150, 0, Z + .10), Rt=(.115, 0, Z - .05), Ly=(18, 0), Ry=(16, 0), Lk=6, Rk=5)
    def breath(t): return dict(hip=(.012 * S(t, 6), -.004 + .004 * S(t, 3, .1), .006 * S(t, 6, .2)), hipR=(1.2 * S(t, 6, .1), 0, 1.0 * S(t, 6)), spine=(-1.0 * S(t, 6, .1), 1.8 * S(t, 3, .2), -1.2 * S(t, 6)), Lsh=(1.8 * S(t, 3, .2), 0), Rsh=(1.4 * S(t, 3, .2), 0), Lh=(.010 * S(t, 6, .3), .012 * S(t, 3, .3), .020 * S(t, 6, .1)), Rh=(0, .008 * S(t, 3, .3), 0), head=(1.5 * S(t, 6, .3), 1.0 * S(t, 3, .4), 0))
    idle = b.clip([(0, calm), (2.4, dict(hip=(-.026, -.014, 0), Rb=(.30, .715, -.64))), (3.6, dict(hip=(-.034, -.012, 0), Rb=(.32, .685, -.66))), (6, calm)], 6, loop=False, wave=breath)
    # ---------- ready: low and wide, the oar up by her right shoulder in both hands, like a batter who can't wait ----------
    ready = dict(hip=(-.012, -.105, -.01), hipR=(-30, 5, 0), spine=(-8, 9, 0), head=(4, 3, 0), Lsh=(2, 8), Rsh=(3, 0), frame=1, knee=9, bend=48,
                 Rh=(.40, -.30, .50), Re=(1, -.75, -.25), Rb=(.36, .86, -.36), Rf=WRAP, Lh=(-.20, -.62, .52), Le=(.8, -.8, .0), Lb=(-.36, .86, -.36), Lf=WRAP,
                 Lt=(.175, 0, Z + .20), Rt=(.200, 0, Z - .16), Ly=(6, 0), Ry=(46, 0))
    def alive(t): return dict(hip=(.016 * S(t, 3.2), -.010 + .012 * S(t, 1.6, .1), .010 * S(t, 3.2, .2)), hipR=(1.8 * S(t, 3.2, .1), 0, 1.0 * S(t, 3.2)), spine=(-1.4 * S(t, 3.2, .1), 1.8 * S(t, 1.6, .2), -1.0 * S(t, 3.2)), Rh=(.010 * S(t, 3.2, .3), .022 * S(t, 1.6, .3), .012 * S(t, 3.2)), Rb=(.05 * S(t, 3.2), 0, .07 * S(t, 3.2, .25)))
    guard = b.clip([(0, ready), (3.2, ready)], 3.2, wave=alive)
    # ---------- Wave Push: she tears the wave off her shoulder and shovels it at them. The wave is thrown in the first moment, so she is already in the middle of it ----------
    throw = b.clip([
        (0, dict(ready, bend=60, hip=(-.02, -.14, -.02), hipR=(-46, 6, 0), spine=(-30, 8, 0), head=(26, 2, 0), Rh=(.62, .02, .22), Rb=(.50, .70, -.62), Lb=(-0.5, 0.7, -0.62), Lh=(.10, -.20, .56), Rsh=(8, -8))),
        (.10, dict(hip=(.01, -.17, .07), hipR=(2, 11, 0), spine=(8, 18, 0), head=(0, 2, 0), Rh=(.26, -.32, .92), Rb=(.62, -.40, .67), Lb=(-0.62, -0.4, 0.67), Rsh=(2, 16), Lsh=(2, 12), Lh=(-.02, -.12, .55))),
        (.20, dict(hip=(.02, -.13, .11), hipR=(26, 8, 0), spine=(28, 6, 0), head=(-10, 0, 0), Rh=(-.02, -.10, .95), Rb=(-.34, .42, .84), Lb=(0.34, 0.42, 0.84), Lh=(-.18, -.34, .55))),
        (.34, dict(hip=(.02, -.10, .10), spine=(32, -4, 0), Rh=(-.12, .16, .86), Rb=(-.58, .76, .26), Lb=(0.58, 0.76, 0.26))),
        (.80, dict(ready))])
    # ---------- Tidal Surge and Safe Harbor: she lifts the sea ----------
    lift = b.clip([
        (0, dict(ready, bend=70, hip=(0, -.20, 0), hipR=(-10, 12, 0), spine=(0, 20, 0), head=(2, 6, 0), Rh=(.22, -.52, .62), Rb=(.55, .30, .78), Lb=(-0.55, 0.3, 0.78), Lh=(.02, -.70, .50))),
        (.24, dict(hip=(0, -.01, .02), hipR=(-4, -4, 0), spine=(0, -15, 0), head=(0, -16, 0), Rh=(.18, .82, .30), Rb=(.10, .96, -.26), Lb=(-0.1, 0.96, -0.26), Lh=(-.06, .56, .36), Rsh=(20, 0), Lsh=(18, 0), Lt=(.17, 0, Z + .14), Rt=(.18, 0, Z - .12), Ry=(34, 0))),
        (.62, dict(hip=(0, .0, .02), Rh=(.18, .86, .28), Rb=(.08, .98, -.18), Lb=(-0.08, 0.98, -0.18))),
        (.84, dict(hip=(.01, -.19, .12), hipR=(4, 14, 0), spine=(4, 30, 0), head=(0, -6, 0), Rh=(.16, -.10, .92), Rb=(.16, .33, .93), Lb=(-0.16, 0.33, 0.93), Lh=(-.02, -.16, .66), Rsh=(0, 12), Lsh=(0, 12), Lt=(.20, 0, Z + .26), Rt=(.20, 0, Z - .24), Ry=(40, 14))),
        (1.08, dict(hip=(.01, -.18, .11))),
        (1.26, dict(hip=(0, -.13, .04), Rh=(.34, -.26, .76), Rb=(.55, .46, .70), Lb=(-0.55, 0.46, 0.7), Lh=(-.10, -.46, .52))), (1.50, dict(ready))])
    # ---------- down: on one knee, holding on to her oar. She is stubborn, she doesn't lie down ----------
    knee = dict(ready, frame=0, bend=60, knee=0, hip=(-.02, -.470, -.02), hipR=(-6, 12, 0), spine=(0, 24, 3), head=(0, 26, 3), Rh=(.42, -.34, .60), Re=(1, -.6, -.3), Rb=(.03, .995, .06), Rf=WRAP, Lh=(.40, -.72, .56), Le=(1, -.2, -.2), Lb=(-.7, .1, .6), Lf=HALF,
                Lt=(.150, 0, Z + .30), Ly=(8, 0), Rt=(.115, .065, Z - .36), Ry=(8, 66), Lk=6, Rk=4, Rsh=(12, 6), Lsh=(-3, 6))
    down = b.clip([(0, knee), (3, knee)], 3, wave=lambda t: dict(hip=(0, .010 * S(t, 3), 0), spine=(0, 3.4 * S(t, 3, .5), 0), head=(0, 2.5 * S(t, 3, .4), 0), Rsh=(1.5 * S(t, 3), 0), Lsh=(1.5 * S(t, 3), 0)))
    # ---------- won: up goes the oar, she jumps, and laughs ----------
    cheer = b.clip([
        (0, dict(calm, frame=1, bend=44, hip=(0, -.17, 0), hipR=(0, 10, 0), spine=(0, 18, 0), head=(0, 4, 0), Rh=(.46, -.42, .50), Rb=(.20, .90, .30), Lh=(.50, -.50, .30), Lb=(-.4, .8, .4), Lf=FIST, Lt=(.15, 0, Z + .06), Rt=(.15, 0, Z - .04))),
        (.22, dict(hip=(0, .15, 0), hipR=(6, -5, 0), spine=(4, -14, 0), head=(0, -14, 0), Rh=(.38, .90, .10), Rb=(.16, .98, -.06), Rsh=(22, 0), Lh=(.72, .44, .22), Lb=(-.15, .95, .2), Le=(1, -.6, -.2), Lsh=(14, 0), Lt=(.17, .13, Z + .06), Rt=(.16, .19, Z - .20), Ly=(12, 24), Ry=(16, 46))),
        (.40, dict(hip=(0, .08, 0))),
        (.52, dict(hip=(0, -.10, 0), spine=(4, -3, 0), Lt=(.17, 0, Z + .08), Rt=(.16, 0, Z - .08), Ly=(14, 0), Ry=(22, 0))),
        (.72, dict(hip=(0, -.02, 0), hipR=(8, -2, 2), spine=(6, -12, -3), head=(-4, -12, 5), Rh=(.42, .88, .10), Lh=(.62, .10, .40))),
        (.98, dict(hip=(0, -.05, 0), spine=(6, -7, -3), Rh=(.42, .80, .12))), (1.20, dict(hip=(0, -.01, 0), spine=(6, -12, -3), head=(-4, -10, 5), Rh=(.42, .90, .10))), (1.46, dict(hip=(0, -.04, 0), Rh=(.42, .78, .16))),
        (1.80, dict(hipR=(-2, 0, -1), spine=(6, -4, 2), head=(6, 2, 4), Rh=(.52, .02, .44), Rb=(.16, .90, -.42), Rsh=(8, 0), Lh=(.60, -.60, .24), Lsh=(0, 0), Lf=HALF)),
        (2.20, dict(calm))])
    # ---------- running and walking: the Warrior's legs and back, her oar stays on her shoulder ----------
    out = borrow(names, rest, dict(Run=('hero_solar', 'RunBig', 0, 0)))
    def shoulder(c, k):          # the oar bounces a little with every step, her free arm swings
        c = b.carry(c, 'R', lambda t: dict(Rsh=(6, 3), Rh=(.38, -.35 + .018 * k * np.sin(4 * np.pi * t), .51), Re=(.75, -1, -.30), Rb=(.30, .70 + .03 * k * np.sin(4 * np.pi * t + 1), -.65), Rf=WRAP, bend=42)); w = lambda t: -np.cos(2 * np.pi * (t - .06))
        return b.carry(c, 'L', lambda t: dict(Lsh=(1, 7 * k * w(t)), Lh=(.70 - .08 * k * w(t), -.56 + .12 * k * w(t) - .22 * (1 - k), .16 + .42 * k * w(t)), Le=(1, -.25, -1), Lb=(-.15, .45 + .15 * k * w(t), .9), Lf=HALF, bend=40))
    out['Run'] = shoulder(out['Run'], 1.); out['Walk'] = shoulder(taken('solar_moves.json', dict(Walk='walk'), b)['Walk'], .42)
    out.update(taken('solar_true.json', dict(Hit1='light1', Hit2='light2', Hit3='light3'), b)); out.update(Idle=idle, Guard=guard, Throw=throw, Lift=lift, Down=down, Cheer=cheer)
    print({k: c['n'] for k, c in out.items()}); return out
