"""The two-handed moves: ready, run and three heavy swings. Read twohands.py first.

Places are from the middle of the shoulders in arm lengths: x to the hero's left, y up, z forward, turned with the body.
g = the right hand on the handle, b = where the blade points. hipR / spine = turn left, bend forward, lean right (degrees).
Lt / Rt = feet (out, up, forward) in metres, Ly / Ry = toes out, heel up. Le / Re = which way the elbows point (out, up, forward).
Swings are written in real seconds for a hero who strikes every BEAT seconds; HIT is when the blade meets the enemy
(TWO.hit in js/data/grips.js says the same number to the game)."""
import numpy as np
from body import ypr, about, RAD

BEAT, HIT = .54, .20
S = lambda t, per, ph=0: np.sin(2 * np.pi * (t / per + ph))
Z = -.054

READY = dict(hip=(0, -.085, 0), hipR=(-22, 2, 0), spine=(-6, 9, 0), head=(0, 3, 0), knee=8, w=(0, -.6, .8),
             Lsh=(2, 8), Rsh=(2, 4), g=(-.16, -.62, .60), b=(.34, .74, .58), Le=(1, -.7, -.5), Re=(1, -.6, -.7),
             Lt=(.13, 0, Z + .20), Rt=(.17, 0, Z - .20), Ly=(8, 0), Ry=(48, 0))


def ready_wave(t):
    """the weight of the weapon: a slow breath, the blade sinks and is lifted again"""
    return dict(hip=(.010 * S(t, 4), -.006 + .010 * S(t, 2, .1), .006 * S(t, 4, .2)), hipR=(1.2 * S(t, 4, .1), 0, 1.0 * S(t, 4)), spine=(-.8 * S(t, 4, .1), 1.6 * S(t, 2, .2), -1.0 * S(t, 4)),
                g=(.006 * S(t, 4), .020 * S(t, 2, .3), .008 * S(t, 4, .2)), b=(.02 * S(t, 4, .1), .035 * S(t, 2, .4), -.02 * S(t, 2, .4)), Lsh=(1.4 * S(t, 2, .2), 0), Rsh=(1.4 * S(t, 2, .2), 0))


def build(B):
    idle = dict(keys=[(0, READY), (1.5, dict(head=(0, 3, 0))), (2.1, dict(head=(12, 2, 0))), (3.0, dict(head=(11, 2, 0))), (3.5, dict(head=(0, 3, 0))), (4, {})], seconds=4, loop=True, wave=ready_wave, step=2)
    low = dict(knee=6)
    # from high on his right, down across to the left. The end of it is already the wind-up of the next one.
    left = dict(fps=60, seconds=.9, keys=[
        (0, dict(READY, hip=(-.02, -.10, -.03), hipR=(-34, 2, 0), spine=(-26, 4, 0), g=(-.42, -.16, .44), b=(-.30, .84, -.30), Lsh=(4, 16), Rsh=(8, -6))),
        (.09, dict(hip=(-.03, -.11, -.05), hipR=(-42, 0, 2), spine=(-34, 0, 4), g=(-.50, .02, .30), b=(-.42, .55, -.70), Rsh=(12, -10), Lsh=(6, 20))),
        (.155, dict(hip=(0, -.12, .03), hipR=(-12, 6, 0), spine=(-10, 10, 0), g=(-.36, -.14, .72), b=(-.80, .30, .34))),
        (HIT, dict(hip=(.02, -.14, .08), hipR=(14, 9, 0), spine=(14, 15, 0), g=(-.04, -.36, .86), b=(-.10, -.10, 1), Rsh=(4, 12), Lsh=(2, 4), Rt=(.17, 0, Z - .20), Ry=(30, 24))),
        (.26, dict(hip=(.03, -.14, .09), hipR=(34, 8, 0), spine=(30, 14, 0), g=(.22, -.50, .66), b=(.86, -.28, .42), Ry=(18, 34))),
        (.36, dict(hip=(.03, -.13, .07), hipR=(42, 6, 0), spine=(36, 12, 0), g=(.34, -.56, .40), b=(.80, -.26, -.52))),
        (.54, dict(hip=(.02, -.12, .04), hipR=(36, 5, 0), spine=(30, 9, 0), g=(.30, -.50, .42), b=(.80, .10, -.45), Ry=(24, 26))),
        (.9, dict(READY))])
    right = dict(fps=60, seconds=.9, keys=[
        (0, dict(READY, hip=(.02, -.12, .04), hipR=(38, 5, 0), spine=(32, 9, 0), g=(.30, -.46, .42), b=(.80, .20, -.50), Ry=(22, 26))),
        (.09, dict(hip=(.03, -.12, .02), hipR=(44, 2, 0), spine=(38, 4, -4), g=(.30, -.26, .40), b=(.62, .36, -.70), Lsh=(8, -6), Rsh=(6, 18))),
        (.155, dict(hip=(.01, -.13, .06), hipR=(18, 6, 0), spine=(14, 10, 0), g=(.22, -.28, .70), b=(.86, .16, .40))),
        (HIT, dict(hip=(-.01, -.14, .08), hipR=(-10, 8, 0), spine=(-12, 13, 0), g=(-.04, -.32, .88), b=(.06, -.04, 1), Ry=(34, 12))),
        (.26, dict(hip=(-.02, -.13, .05), hipR=(-32, 5, 0), spine=(-32, 8, 0), g=(-.36, -.30, .66), b=(-.88, .10, .36), Ry=(46, 0), Rsh=(6, -2), Lsh=(4, 18))),
        (.36, dict(hip=(-.03, -.11, .01), hipR=(-42, 2, 0), spine=(-38, 3, 0), g=(-.50, -.20, .40), b=(-.78, .34, -.48))),
        (.54, dict(hip=(-.02, -.09, 0), hipR=(-30, 0, 0), spine=(-24, -2, 0), g=(-.30, .10, .42), b=(-.24, .86, -.42), Lsh=(10, 12), Rsh=(10, 2))),
        (.9, dict(READY))])
    over = dict(fps=60, seconds=1.0, keys=[
        (0, dict(READY, hip=(-.02, -.07, 0), hipR=(-24, -2, 0), spine=(-14, -4, 0), g=(-.20, .24, .46), b=(-.14, .84, -.50), Lsh=(12, 10), Rsh=(12, 4))),
        (.09, dict(hip=(0, -.02, -.02), hipR=(-14, -6, 0), spine=(-6, -14, 0), head=(0, -4, 0), g=(-.08, .60, .30), b=(-.05, .35, -.94), Lsh=(20, 6), Rsh=(20, 4), Ly=(8, 16))),
        (.155, dict(hip=(0, -.08, .08), hipR=(-8, 6, 0), spine=(0, 8, 0), head=(0, 4, 0), g=(-.06, .44, .74), b=(0, .84, .54), Ly=(8, 0))),
        (HIT, dict(hip=(0, -.20, .15), hipR=(0, 16, 0), spine=(4, 30, 0), head=(0, 10, 0), g=(-.04, -.26, .92), b=(0, -.12, 1), Lsh=(2, 10), Rsh=(2, 10), Lt=(.14, 0, Z + .32), Ry=(30, 34))),
        (.25, dict(hip=(0, -.25, .16), hipR=(2, 18, 0), spine=(4, 36, 0), g=(-.04, -.62, .74), b=(0, -.46, .89))),
        (.42, dict(hip=(0, -.24, .15), spine=(2, 34, 0), g=(-.04, -.62, .72), b=(0, -.42, .90))),
        (.60, dict(hip=(-.01, -.16, .08), hipR=(-10, 8, 0), spine=(-6, 20, 0), g=(-.12, -.56, .66), b=(.02, .20, .98), Ry=(40, 14))),
        (1.0, dict(READY))])
    return dict(TwoIdle=idle, TwoLeft=left, TwoRight=right, TwoOver=over)


CARRY = dict(g=(-.34, -.36, .46), b=(-.24, .70, -.67), Lsh=(4, 18), Rsh=(4, 0), Le=(1, -.8, -.4), Re=(1, -.8, -.5), w=(0, .5, .8))


def run(B, clip, rest, parent, back, k):
    """the body's own run with the weapon carried over the right shoulder in both hands. The hips and legs stay theirs."""
    n = clip['n']; rot = {j: v.copy() for j, v in clip['rot'].items()}; hips = []; B.twist = dict(Left=[], Right=[]); B.log = []; B.swing = {}
    top = back(np.eye(3), np.zeros(3))[0].T; base = clip['hips']; mid = base.mean(0)
    from twohands import CURL
    for f in range(n):
        t = f / (n - 1); Rh = top @ clip['rot']['Hips'][f]; turn_ = Rh @ B.R['Hips'].T
        yaw = np.degrees(np.arctan2(turn_[0, 2], turn_[2, 2])); pitch = np.degrees(np.arcsin(np.clip(-turn_[1, 2], -1, 1)))
        bob = np.cos(4 * np.pi * t); sway = np.sin(2 * np.pi * t)
        q = dict(hip=(0, 0, 0), hipR=(yaw, pitch, 0), spine=(-yaw - 14 - 5 * sway, 10 + 1.5 * bob, 2 * sway), head=(0, 4, 0), knee=0, Lt=(.1, 0, 0), Rt=(.1, 0, 0), Ly=(0, 0), Ry=(0, 0), **{a: v for a, v in CARRY.items()})
        q['g'] = np.array(CARRY['g']) + [.015 * sway, .035 * bob, .02 * sway]; q['b'] = np.array(CARRY['b']) + [.04 * sway, .05 * bob, 0]; q['Lf'] = q['Rf'] = CURL
        loc, _ = B.hold(q); B.log.append(B.miss)
        world = {'Hips': Rh}
        for j in B.names:
            if j == 'Hips' or j.endswith(('UpLeg', 'Leg', 'Foot', 'ToeBase')): continue
            rot[j][f] = loc[j] if parent[j] != 'Hips' else Rh.T @ (ypr((yaw, pitch, 0)) @ B.R['Hips']) @ loc[j]
        rot['Hips'][f] = Rh; hips.append(None)
    # the hips' path: the game pins it over the hero's feet, only its height counts
    K = back(np.eye(3), np.array([0, 1., 0]))[1] - back(np.eye(3), np.zeros(3))[1]; per = np.linalg.norm(K); up = K / per; zero = back(np.eye(3), np.zeros(3))[1] @ up
    y = (base @ up - zero) / per; out = np.tile(B.p['Hips'], (n, 1)); out[:, 1] = y
    return dict(rot=rot, hips=out, n=n, fps=30, step=1)
