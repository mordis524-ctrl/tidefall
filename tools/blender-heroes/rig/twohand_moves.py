"""The two-handed moves: ready, run and three heavy swings. Read twohands.py first.

Places are from the middle of the shoulders in arm lengths: x to the hero's left, y up, z forward, turned with the body.
g = the right hand on the handle, b = where the blade points. hipR / spine = turn left, bend forward, lean right (degrees).
Lt / Rt = feet (out, up, forward) in metres, Ly / Ry = toes out, heel up. Le / Re = which way the elbows point (out, up, forward).
In a swing the fists may roll around the handle as the arms like; turn_weapon (twohands.py) then turns the weapon so its edge leads and its guard
stays clear of the body.
Swings are written in real seconds for a hero who strikes every BEAT seconds; HIT is when the blade meets the enemy
(TWO.hit in js/data/twoHands.js is one frame less: the game draws the pose a moment after it deals the hit)."""
import numpy as np
from body import ypr, about, RAD

BEAT, HIT = .54, .20
S = lambda t, per, ph=0: np.sin(2 * np.pi * (t / per + ph))
Z = -.054
FACE = 1.6                         # standing: how much the flat of the blade wants to look forward

READY = dict(hip=(-.01, -.125, -.01), hipR=(-26, 3, 0), spine=(-6, 11, 0), head=(0, 3, 0), knee=12, w=(0, -.6, .8),
             Lsh=(2, 8), Rsh=(2, 4), g=(-.27, -.55, .68), b=(-.34, .84, .42), Le=(1, -.7, -.5), Re=(1, -.6, -.7),
             Lt=(.17, 0, Z + .25), Rt=(.21, 0, Z - .24), Ly=(10, 0), Ry=(52, 0))


def ready_wave(t):
    """the weight of the weapon: a slow breath, the blade sinks and is lifted again"""
    return dict(hip=(.010 * S(t, 4), -.006 + .010 * S(t, 2, .1), .006 * S(t, 4, .2)), hipR=(1.2 * S(t, 4, .1), 0, 1.0 * S(t, 4)), spine=(-.8 * S(t, 4, .1), 1.6 * S(t, 2, .2), -1.0 * S(t, 4)),
                g=(.006 * S(t, 4), .020 * S(t, 2, .3), .008 * S(t, 4, .2)), b=(.02 * S(t, 4, .1), .035 * S(t, 2, .4), -.02 * S(t, 2, .4)), Lsh=(1.4 * S(t, 2, .2), 0), Rsh=(1.4 * S(t, 2, .2), 0))


def build(B):
    idle = dict(keys=[(0, READY), (1.5, dict(head=(0, 3, 0))), (2.1, dict(head=(12, 2, 0))), (3.0, dict(head=(11, 2, 0))), (3.5, dict(head=(0, 3, 0))), (4, {})], seconds=4, loop=True, wave=ready_wave, step=2)
    # from high on his right, down across to the left. The end of it is already the wind-up of the next one.
    left = dict(fps=60, seconds=.9, keys=[
        (0, dict(READY, w=(0, -.1, .2), hip=(-.03, -.13, -.04), hipR=(-38, 2, 0), spine=(-26, 4, 0), g=(-.50, -.16, .54), b=(-.52, .80, -.24), Lsh=(4, 16), Rsh=(8, -6))),
        (.09, dict(hip=(-.05, -.12, -.08), hipR=(-46, 0, 4), spine=(-38, -2, 6), g=(-.68, .04, .36), b=(-.66, .46, -.60), Rsh=(12, -10), Lsh=(6, 20), Lt=(.17, .07, Z + .30), Ly=(4, -14))),
        (.155, dict(hip=(0, -.15, .04), hipR=(-12, 6, 0), spine=(-10, 12, 0), g=(-.44, -.12, .74), b=(-.84, .30, .30), Lt=(.17, .01, Z + .37), Ly=(8, -4), Ry=(44, 14))),
        (HIT, dict(hip=(.03, -.19, .12), hipR=(16, 11, 0), spine=(16, 17, -4), g=(-.04, -.38, .88), b=(-.10, -.10, 1), Rsh=(4, 14), Lsh=(2, 4), Lt=(.17, 0, Z + .38), Ly=(8, 0), Rt=(.20, 0, Z - .24), Ry=(26, 34))),
        (.26, dict(hip=(.05, -.20, .13), hipR=(38, 10, 0), spine=(32, 15, -5), g=(.22, -.52, .68), b=(.88, -.26, .38), Ry=(12, 44))),
        (.36, dict(hip=(.05, -.18, .11), hipR=(48, 8, 0), spine=(40, 13, -4), g=(.44, -.56, .54), b=(.84, -.22, -.48))),
        (.54, dict(hip=(.03, -.15, .07), hipR=(40, 6, 0), spine=(32, 9, 0), g=(.42, -.48, .56), b=(.88, .18, -.36), Ry=(20, 34))),
        (.74, dict(Lt=(.17, .03, Z + .30), Ry=(40, 10))),
        (.9, dict(READY))])
    # back again from high on his left, down across to the right
    right = dict(fps=60, seconds=.9, keys=[
        (0, dict(READY, w=(0, -.1, .2), hip=(.03, -.15, .06), hipR=(42, 5, 0), spine=(34, 9, 0), g=(.44, -.44, .58), b=(.90, .26, -.30), Lt=(.17, 0, Z + .36), Ry=(18, 34))),
        (.09, dict(hip=(.05, -.14, .04), hipR=(50, 2, -4), spine=(42, 2, -6), g=(.44, -.20, .54), b=(.78, .44, -.48), Lsh=(8, -6), Rsh=(6, 18), Rt=(.20, .04, Z - .18), Ry=(14, 40))),
        (.155, dict(hip=(.01, -.16, .08), hipR=(18, 7, 0), spine=(14, 12, 0), g=(.26, -.24, .76), b=(.88, .20, .36), Ry=(30, 16))),
        (HIT, dict(hip=(-.03, -.19, .10), hipR=(-12, 9, 0), spine=(-14, 15, 4), g=(-.04, -.34, .90), b=(.06, -.06, 1), Rt=(.22, 0, Z - .16), Ry=(46, 0), Ly=(4, 0))),
        (.26, dict(hip=(-.05, -.18, .06), hipR=(-36, 6, 0), spine=(-34, 9, 5), g=(-.36, -.34, .66), b=(-.90, .04, .34), Ry=(60, 0), Rsh=(6, -2), Lsh=(4, 18), Ly=(-4, 12))),
        (.36, dict(hip=(-.06, -.16, .02), hipR=(-46, 3, 0), spine=(-40, 3, 4), g=(-.58, -.24, .48), b=(-.84, .32, -.42))),
        (.54, dict(hip=(-.03, -.12, 0), hipR=(-32, 0, 0), spine=(-24, -2, 0), g=(-.40, .10, .56), b=(-.40, .86, -.30), Lsh=(10, 12), Rsh=(10, 2), Ly=(6, 4))),
        (.74, dict(Rt=(.21, .03, Z - .21), Lt=(.17, 0, Z + .30))),
        (.9, dict(READY))])
    # straight over the head, with the whole body falling into it
    over = dict(fps=60, seconds=1.0, keys=[
        (0, dict(READY, w=(0, -.1, .2), hip=(-.02, -.09, -.02), hipR=(-24, -2, 0), spine=(-14, -4, 0), g=(-.34, .22, .58), b=(-.30, .88, -.36), Lsh=(12, 10), Rsh=(12, 4))),
        (.09, dict(hip=(0, -.05, -.05), hipR=(-14, -8, 0), spine=(-6, -18, 0), head=(0, -6, 0), g=(-.10, .86, .32), b=(-.06, .42, -.90), Lsh=(20, 6), Rsh=(20, 4), Lt=(.17, .13, Z + .32), Ly=(6, -16), Ry=(48, 8))),
        (.155, dict(hip=(0, -.12, .08), hipR=(-8, 6, 0), spine=(0, 8, 0), head=(0, 4, 0), g=(-.06, .60, .72), b=(0, .86, .50), Lt=(.17, .03, Z + .43), Ly=(8, -8))),
        (HIT, dict(hip=(0, -.25, .20), hipR=(0, 18, 0), spine=(4, 32, 0), head=(0, 10, 0), g=(-.04, -.46, .86), b=(0, .14, 1), Lsh=(2, 10), Rsh=(2, 10), Lt=(.17, 0, Z + .45), Ly=(8, 0), Rt=(.19, 0, Z - .24), Ry=(26, 42))),
        (.25, dict(hip=(0, -.31, .21), hipR=(2, 20, 0), spine=(4, 38, 0), g=(-.04, -.78, .62), b=(0, -.22, .97), Ry=(24, 48))),
        (.42, dict(hip=(0, -.30, .20), spine=(2, 36, 0), g=(-.04, -.78, .60), b=(0, -.16, .98))),
        (.62, dict(hip=(-.01, -.20, .10), hipR=(-12, 8, 0), spine=(-6, 20, 0), g=(-.16, -.58, .64), b=(-.10, .24, .97), Lt=(.17, .04, Z + .36), Ry=(42, 16))),
        (1.0, dict(READY))])
    return dict(TwoIdle=idle, TwoLeft=left, TwoRight=right, TwoOver=over)


# low at the right hip, the blade trailing behind him: the weight hangs from both arms, and they swing with his steps (Dec 24; it was held up at the shoulder)
CARRY = dict(g=(-.52, -.66, .34), b=(-.50, .16, -.85), Lsh=(2, 14), Rsh=(2, -4), Le=(1, -.7, -.3), Re=(1, -.5, -.8), w=(0, .6, .6))


def run(B, clip, rest, parent, back, k):
    """the body's own run with the weapon carried out from the right shoulder in both hands, bouncing a moment behind the steps. The hips and legs stay theirs."""
    n = clip['n']; rot = {j: v.copy() for j, v in clip['rot'].items()}; hips = []; frames = []; world = []
    top = back(np.eye(3), np.zeros(3))[0].T; base = clip['hips']; mid = base.mean(0)
    from twohands import CURL
    for f in range(n):
        t = f / (n - 1); Rh = top @ clip['rot']['Hips'][f]; turn_ = Rh @ B.R['Hips'].T
        yaw = np.degrees(np.arctan2(turn_[0, 2], turn_[2, 2])); pitch = np.degrees(np.arcsin(np.clip(-turn_[1, 2], -1, 1)))
        bob = np.cos(4 * np.pi * t); sway = np.sin(2 * np.pi * t)
        q = dict(hip=(0, 0, 0), hipR=(yaw, pitch, 0), spine=(-yaw - 20 - 13 * sway, 12 + 2.5 * bob, 3 * sway), head=(0, 4, 0), knee=0, Lt=(.1, 0, 0), Rt=(.1, 0, 0), Ly=(0, 0), Ry=(0, 0), **{a: v for a, v in CARRY.items()})
        late = np.sin(2 * np.pi * (t - .07))   # the arms follow the shoulders, the heavy end follows the arms
        q['g'] = np.array(CARRY['g']) + [.05 * late, .060 * np.cos(4 * np.pi * (t - .06)), .13 * late]; q['b'] = np.array(CARRY['b']) + [.16 * np.sin(2 * np.pi * (t - .14)), .11 * np.cos(4 * np.pi * (t - .12)), 0]; q['Lf'] = q['Rf'] = CURL
        frames.append(q); world.append((Rh, yaw, pitch))
    for f, ((loc, _), (Rh, yaw, pitch)) in enumerate(zip(B.play(frames, 30, True), world)):
        for j in B.names:
            if j == 'Hips' or j.endswith(('UpLeg', 'Leg', 'Foot', 'ToeBase')): continue
            rot[j][f] = loc[j] if parent[j] != 'Hips' else Rh.T @ (ypr((yaw, pitch, 0)) @ B.R['Hips']) @ loc[j]
        rot['Hips'][f] = Rh; hips.append(None)
    # the hips' path: the game pins it over the hero's feet, only its height counts
    K = back(np.eye(3), np.array([0, 1., 0]))[1] - back(np.eye(3), np.zeros(3))[1]; per = np.linalg.norm(K); up = K / per; zero = back(np.eye(3), np.zeros(3))[1] @ up
    y = (base @ up - zero) / per; out = np.tile(B.p['Hips'], (n, 1)); out[:, 1] = y
    return dict(rot=rot, hips=out, n=n, fps=30, step=1)
