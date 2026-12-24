"""His clips. Seconds are real seconds at normal speed; js/data/unfinished.js holds the same numbers for the blow of a clip.
He is learning. idle/walk/raw1..3 = phase 1: the sword is too heavy, he drags it, stumbles after it. idle2, walk2, cut1..3 = he has got it.
idle3/walk3 = a finished knight: a still guard, a straight walk. Both hands are on the handle all the time (only throwing his plate frees the right)."""
import numpy as np, rig
from clips import bake as bake_, FPS
S = lambda t, per, ph=0: float(np.sin(2 * np.pi * (t / per + ph)))
V, nrm = rig.V, rig.nrm
def bake(keys, seconds, loop=False, live=None, step=2, left=None):
    """left = the left hand keeps the sword while the right one is free (the way the edge looks); LH and LD are then the sword's"""
    c = bake_(keys, seconds, loop, live, step); P, _ = rig.bones()
    if left is not None:
        for R, X in c['fr']:
            C = R['handL'] @ V(0, 0, 1); e = V(*left); x = -nrm(e - C * (e @ C)); grip = X['handL'] + R['handL'] @ (rig.GRIP - rig.J['hand']); R['weapon'] = np.stack([x, np.cross(C, x), C], 1); X['weapon'] = grip + C * .185
        c['rot']['weapon'] = np.stack([R['handR'].T @ R['weapon'] for R, X in c['fr']]); c['slide'] = np.stack([R['handR'].T @ (X['weapon'] - X['handR']) for R, X in c['fr']])
    return c
# y in these poses counts from the floor. Shoulders at 1.42, chest 1.24, hips 1.04
A = dict(two=(1,), at=(-.185,), Lg=(1,), Re=(-1, -.35, -.35), Le=(1, -.35, -.35), wind=(0, 0, 0), fan=(0,), Ly=(0, 12), Ry=(0, 14))
# rough: the sword is too heavy, its point is on the floor beside him; head and shoulders up, so he reads as a man from above
ROUGH = dict(A, hip=(-.02, -.06, -.02), hipR=(-14, 3, -3), spine=(-12, 4, -5), head=(22, 2, 4), RH=(-.36, .86, .18), C=(-.70, -.50, -.22), edge=(0, -1, .2), LF=(.05, 0, .13), RF=(-.05, 0, -.13))
# ready: the sword low in front, pointing at you
READY = dict(A, hip=(0, -.075, 0), hipR=(-16, 6, 0), spine=(-10, 10, 0), head=(22, -4, 0), RH=(-.20, .94, .42), C=(.16, .50, .72), edge=(0, -.8, .55), LF=(.05, 0, .14), RF=(-.05, 0, -.12))
# finished: upright, the blade straight up beside his helmet
GUARD = dict(A, hip=(0, -.045, 0), hipR=(-20, 2, 0), spine=(-12, 2, 0), head=(30, -2, 0), RH=(-.26, 1.24, .34), C=(-.12, .97, .10), edge=(.2, 0, 1), LF=(.05, 0, .16), RF=(-.05, 0, -.14), at=(-.185,))
def R(base, **k): return dict(base, **k)
R1 = lambda **k: R(ROUGH, **k)
R2 = lambda **k: R(READY, **k)
R3 = lambda **k: R(GUARD, **k)

def idle():
    def live(t): return dict(hip=(.020 * S(t, 4), .018 * S(t, 2, .1), 0), hipR=(3 * S(t, 4), 0, 2.4 * S(t, 4)), spine=(-3 * S(t, 4), 4 * S(t, 2, .2), -3 * S(t, 4)), head=(9 * S(t, 4, .2), 5 * S(t, 2, .5), 8 * S(t, 4, .1)), RH=(0, .018 * S(t, 2, .3), 0), wind=(1.2 * S(t, 4), 0, -.8 + .6 * S(t, 2)))
    return bake([(0, ROUGH)], 4, True, live)
def idle2():
    def live(t): return dict(hip=(.010 * S(t, 4), .014 * S(t, 2, .1), 0), hipR=(1.5 * S(t, 4), 0, 1.2 * S(t, 4)), spine=(-1.5 * S(t, 4), 2.6 * S(t, 2, .2), -1.4 * S(t, 4)), head=(3 * S(t, 4, .2), 2 * S(t, 2, .5), 2 * S(t, 4, .1)), RH=(0, .016 * S(t, 2, .3), 0), C=(.05 * S(t, 4), .05 * S(t, 2), 0), wind=(1.6 * S(t, 4), .4, -2 + .8 * S(t, 2)))
    return bake([(0, READY)], 4, True, live)
def idle3():
    def live(t): return dict(hip=(0, .009 * S(t, 2, .1), 0), spine=(0, 1.4 * S(t, 2, .2), 0), head=(0, 1 * S(t, 2, .5), 0), RH=(0, .010 * S(t, 2, .3), 0), wind=(2.4 * S(t, 4), 1.6 + .6 * S(t, 2, .3), -4 + 1.0 * S(t, 2)))
    return bake([(0, GUARD)], 4, True, live)

def step(base, T, sway, reach, lift, wind, lean, bob=.026):
    st = .60
    def live(t):
        u = t / T; o = dict(hip=(.030 * sway * S(t, T, .02), bob * np.cos(4 * np.pi * u) - .015, .02), hipR=(8 * sway * np.cos(2 * np.pi * u), lean * .4, 3.4 * sway * S(t, T, .02)), spine=(-12 * sway * np.cos(2 * np.pi * u), lean + 2 * S(t, T / 2), -4 * sway * S(t, T, .02)), head=(5 * sway * np.cos(2 * np.pi * u), -lean * .8, 4 * sway * S(t, T, -.06)), RH=(.02 * sway * S(t, T), .018 * S(t, T / 2), .02 * np.cos(2 * np.pi * u)), C=(.03 * sway * S(t, T), .03 * S(t, T / 2), 0), wind=wind)
        for k, p in (('L', 0), ('R', .5)):
            a = (u + p) % 1; s = 1 if k == 'L' else -1; b = -.13 * s
            if a < st: q = a / st; o[k + 'F'] = (-.03 * s, 0, b + reach - 2 * reach * q); o[k + 'y'] = (-13 * (1 - min(q / .14, 1)) + 34 * max(0, (q - .74) / .26) ** 1.4, 0)
            else: q = (a - st) / (1 - st); e = q * q * (3 - 2 * q); o[k + 'F'] = (-.03 * s, lift * np.sin(np.pi * q) ** .9, b - reach + 2 * reach * e); o[k + 'y'] = (34 * (1 - q) ** 1.2 - 13 * q ** 2, 0)
        return o
    return bake([(0, base)], T, True, live)
walk = lambda: step(R1(hip=(-.02, -.10, -.02)), 1.5, 1.35, .23, .15, (0, .2, -4), 6)
walk2 = lambda: step(R2(RH=(-.24, .96, .38), C=(.30, .62, .52)), 1.4, .9, .27, .16, (0, .5, -6), 5)
walk3 = lambda: step(R3(RH=(-.27, 1.18, .36), C=(-.22, .95, .05)), 1.3, .55, .30, .16, (0, 1.2, -7), 4, .020)

# ---------- the chain of three. Rough first: too much swing, the sword pulls him along. Then clean ----------
def raw1():      # from his right to his left at waist height, he falls forward after it
    return bake([(0, ROUGH),
        (.34, R1(hip=(-.05, -.12, -.06), hipR=(-46, 8, -4), spine=(-44, 12, -4), head=(62, -6, 6), RH=(-.48, .98, -.10), C=(-.55, .10, -.82), edge=(-1, 0, .6))),
        (.66, dict(hip=(-.06, -.13, -.08), hipR=(-52, 8, -4), spine=(-50, 10, -6), head=(72, -4, 8), RH=(-.46, 1.06, -.18), C=(-.42, .22, -.88))),
        (.79, dict(hipR=(-14, 14, 0), spine=(-14, 22, 0), head=(20, -10, 0), RH=(-.34, .94, .46), C=(-.92, -.16, .34), edge=(-.2, 0, 1), LF=(.05, .03, .26))),
        (.85, dict(hip=(.0, -.17, .08), hipR=(8, 16, 2), spine=(10, 26, 0), head=(-8, -14, 0), RH=(-.08, .88, .58), C=(-.10, -.26, .96), edge=(1, 0, .1), LF=(.05, 0, .32))),
        (.95, dict(hip=(.08, -.19, .14), hipR=(34, 16, 5), spine=(40, 24, 6), head=(-44, -12, -4), RH=(.22, .88, .46), C=(.90, -.22, .30), edge=(.3, 0, -1))),
        (1.16, dict(hip=(.12, -.20, .13), hipR=(44, 14, 8), spine=(50, 20, 12), head=(-60, -8, -10), RH=(.30, .92, .30), C=(.80, -.34, -.50), RF=(-.02, .02, .06))),
        (1.75, R1(LF=(.05, 0, .13)))], 1.75)
def raw2():      # and back: lower, as if the sword led him
    return bake([(0, R1(hip=(.10, -.18, .10), hipR=(42, 14, 6), spine=(46, 18, 8), head=(-54, -8, -8), RH=(.28, .92, .30), C=(.80, -.34, -.50), edge=(.3, 0, -1), LF=(.05, 0, .28))),
        (.42, dict(hip=(.09, -.17, .02), hipR=(50, 8, 5), spine=(52, 12, 6), head=(-66, -4, -6), RH=(.26, 1.0, .18), C=(.62, .10, -.78), edge=(1, 0, .4))),
        (.56, dict(hipR=(14, 14, 0), spine=(16, 24, 0), head=(-20, -10, 0), RH=(.14, .90, .52), C=(.92, -.22, .36), edge=(.2, 0, 1), RF=(-.05, .06, .10))),
        (.62, dict(hip=(0, -.19, .12), hipR=(-8, 16, -2), spine=(-10, 26, 0), head=(12, -14, 0), RH=(-.08, .86, .60), C=(.05, -.30, .95), edge=(-1, 0, .1), RF=(-.05, 0, .26))),
        (.72, dict(hip=(-.06, -.19, .13), hipR=(-32, 14, -5), spine=(-36, 22, -6), head=(42, -10, 4), RH=(-.36, .88, .46), C=(-.90, -.24, .24), edge=(-.3, 0, -1))),
        (.94, dict(hipR=(-40, 12, -6), spine=(-44, 16, -8), head=(54, -6, 8), RH=(-.44, .92, .24), C=(-.78, -.38, -.44))),
        (1.6, R1(RF=(-.05, 0, .06)))], 1.6)
def raw3():      # up over his head with a heave, and straight down. The sword stays stuck
    return bake([(0, R1(hipR=(-30, 12, -4), spine=(-32, 16, -4), head=(42, -8, 4), RH=(-.40, .92, .24), C=(-.78, -.38, -.44), edge=(-.5, 0, -1))),
        (.40, dict(hip=(-.02, -.05, -.05), hipR=(-10, -4, -4), spine=(-14, -10, -6), head=(14, 8, 6), RH=(-.18, 1.66, .16), C=(-.30, .82, -.48), edge=(0, .4, 1), Re=(-1, .2, .1), Le=(1, .2, .1))),
        (.72, dict(hip=(.02, -.01, -.10), hipR=(0, -8, 2), spine=(0, -20, 4), head=(0, 12, 0), RH=(-.12, 1.74, .08), C=(.10, .70, -.72))),
        (.84, dict(hip=(0, -.12, .06), hipR=(0, 12, 0), spine=(0, 18, 0), head=(0, -8, 0), RH=(-.08, 1.40, .58), C=(0, .46, .90), edge=(0, -1, .4), LF=(.05, 0, .32))),
        (.90, dict(hip=(0, -.27, .15), hipR=(0, 22, 0), spine=(0, 34, 0), head=(0, -20, 0), RH=(-.06, .68, .66), C=(0, -.34, .94), edge=(0, -1, -.3), Re=(-1, -.2, -.2), Le=(1, -.2, -.2))),
        (1.30, dict(hip=(0, -.27, .15), hipR=(0, 22, 0), spine=(0, 33, 0), RH=(-.06, .68, .66), C=(0, -.34, .94))),
        (1.55, dict(hip=(.02, -.22, .02), spine=(6, 22, 4), head=(-4, -14, 0), RH=(-.07, .72, .56), C=(0, -.42, .90))),
        (2.05, R1())], 2.05)

def cut1():
    return bake([(0, READY),
        (.24, R2(hip=(-.04, -.09, -.05), hipR=(-46, 2, -3), spine=(-42, 2, 0), head=(64, 0, 0), RH=(-.40, 1.22, -.02), C=(-.50, .48, -.72), edge=(-1, 0, .5))),
        (.46, dict(hipR=(-52, 2, -3), spine=(-48, 0, 0), head=(74, 0, 0), RH=(-.38, 1.28, -.10), C=(-.40, .52, -.76))),
        (.55, dict(hipR=(-12, 8, 0), spine=(-12, 12, 0), head=(18, -4, 0), RH=(-.34, 1.06, .46), C=(-.92, .02, .38), edge=(-.2, 0, 1), LF=(.05, .03, .28))),
        (.60, dict(hip=(0, -.14, .08), hipR=(10, 10, 2), spine=(12, 14, 0), head=(-10, -6, 0), RH=(-.06, .98, .62), C=(-.04, -.20, .98), edge=(1, 0, 0), LF=(.05, 0, .32))),
        (.68, dict(hipR=(30, 10, 3), spine=(34, 12, 0), head=(-42, -4, 0), RH=(.22, 1.0, .46), C=(.92, -.10, .34), edge=(.3, 0, -1))),
        (.84, dict(hip=(.05, -.13, .08), hipR=(36, 8, 3), spine=(40, 8, 0), head=(-52, 0, 0), RH=(.28, 1.08, .30), C=(.84, .16, -.46))),
        (1.25, R2(LF=(.05, 0, .2)))], 1.25)
def cut2():
    return bake([(0, R2(hip=(.05, -.13, .06), hipR=(34, 8, 3), spine=(38, 8, 0), head=(-48, 0, 0), RH=(.28, 1.08, .30), C=(.84, .16, -.46), edge=(.3, 0, -1), LF=(.05, 0, .24))),
        (.32, dict(hipR=(42, 4, 3), spine=(46, 4, 0), head=(-62, 0, 0), RH=(.26, 1.18, .16), C=(.60, .40, -.70), edge=(1, 0, .4))),
        (.44, dict(hipR=(10, 10, 0), spine=(12, 14, 0), head=(-14, -4, 0), RH=(.12, 1.0, .54), C=(.90, -.02, .42), edge=(.2, 0, 1), RF=(-.05, .06, .10))),
        (.50, dict(hip=(0, -.15, .12), hipR=(-10, 12, -2), spine=(-12, 16, 0), head=(14, -6, 0), RH=(-.08, .96, .62), C=(0, -.22, .97), edge=(-1, 0, 0), RF=(-.05, 0, .28))),
        (.58, dict(hipR=(-28, 10, -3), spine=(-32, 12, 0), head=(40, -4, 0), RH=(-.38, 1.0, .46), C=(-.92, -.08, .32), edge=(-.3, 0, -1))),
        (.76, dict(hipR=(-34, 6, -3), spine=(-38, 6, 0), head=(50, 0, 0), RH=(-.44, 1.10, .26), C=(-.84, .22, -.44))),
        (1.2, R2(RF=(-.05, 0, .08), LF=(.05, 0, .12)))], 1.2)
def cut3():
    return bake([(0, R2(hipR=(-28, 6, 0), spine=(-32, 8, 0), head=(40, 0, 0), RH=(-.42, 1.10, .26), C=(-.84, .22, -.44), edge=(-.3, 0, -1), RF=(-.05, 0, .10))),
        (.30, dict(hip=(0, -.02, -.05), hipR=(-6, -6, 0), spine=(-8, -14, 0), head=(6, 4, 0), RH=(-.14, 1.72, .12), C=(0, .84, -.54), edge=(0, .4, 1), Re=(-1, .3, .1), Le=(1, .3, .1))),
        (.54, dict(hip=(0, 0, -.08), hipR=(0, -8, 0), spine=(0, -19, 0), head=(0, 10, 0), RH=(-.12, 1.76, .06), C=(0, .68, -.73))),
        (.65, dict(hip=(0, -.12, .06), hipR=(0, 10, 0), spine=(0, 16, 0), head=(0, -6, 0), RH=(-.08, 1.40, .60), C=(0, .48, .88), edge=(0, -1, .4), LF=(.05, 0, .32))),
        (.70, dict(hip=(0, -.24, .14), hipR=(0, 20, 0), spine=(0, 30, 0), head=(0, -16, 0), RH=(-.06, .70, .68), C=(0, -.32, .95), edge=(0, -1, -.3), Re=(-1, -.2, -.2), Le=(1, -.2, -.2))),
        (1.0, dict(hip=(0, -.24, .14), spine=(0, 29, 0), RH=(-.06, .70, .68), C=(0, -.32, .95))),
        (1.5, R2())], 1.5)

# ---------- Q Rough Cut: one swing all the way around him that drags fire over the floor. The clean one is a full turn ----------
def later(keys, *gaps):
    """his few huge attacks: he winds up and HANGS there. gaps = (after this second, that much longer), in the times written below"""
    return [(t + sum(more for a, more in gaps if t > a), p) for t, p in keys]
def rough():      # phase 1: a huge haul from behind his back, 220 degrees, then he staggers. The blow is at 1.3 + .7 = 2.0
    return bake(later([(0, ROUGH),
        (.50, R1(hip=(-.06, -.17, -.06), hipR=(-44, 6, -5), spine=(-38, 8, -6), head=(62, -6, 8), RH=(-.44, 1.16, -.06), C=(-.52, .68, -.52), edge=(-1, 0, .4))),      # the sword goes up behind his shoulder like a torch: it must be seen from above
        (1.10, dict(hip=(-.07, -.19, -.08), hipR=(-54, 2, -6), spine=(-46, -2, -8), head=(74, 0, 10), RH=(-.42, 1.30, -.14), C=(-.44, .76, -.48))),
        (1.22, dict(hipR=(-26, 16, 0), spine=(-26, 24, 0), head=(36, -12, 0), RH=(-.42, .80, .36), C=(-.92, -.24, .16), edge=(-.1, 0, 1), LF=(.06, .02, .26))),
        (1.30, dict(hip=(0, -.20, .08), hipR=(8, 18, 2), spine=(8, 28, 0), head=(-8, -16, 0), RH=(-.08, .78, .58), C=(-.10, -.30, .95), edge=(1, 0, .1), LF=(.06, 0, .32))),
        (1.42, dict(hip=(.08, -.21, .12), hipR=(44, 16, 6), spine=(48, 24, 8), head=(-52, -12, -4), RH=(.26, .80, .42), C=(.92, -.26, .22), edge=(.1, 0, -1))),
        (1.62, dict(hip=(.14, -.20, .10), hipR=(62, 14, 10), spine=(60, 20, 14), head=(-76, -6, -12), RH=(.34, .84, .16), C=(.62, -.36, -.68), RF=(.0, .04, .16))),
        (1.95, dict(hip=(.16, -.17, .04), hipR=(50, 10, 12), spine=(44, 22, 16), head=(-50, -14, -14), RF=(.04, 0, .10))),
        (2.9, R1())], (.5, .7)), 3.6)
def rough2():     # phase 2 and 3: there and back, two clean cuts at 1.05 and 1.75, both + .45
    return bake(later([(0, READY),
        (.40, R2(hip=(-.05, -.13, -.06), hipR=(-54, 4, -3), spine=(-50, 6, 0), head=(74, -4, 0), RH=(-.42, 1.04, -.14), C=(-.34, .14, -.92), edge=(-1, 0, .3))),
        (.90, dict(hipR=(-60, 4, -3), spine=(-54, 4, 0), head=(84, -2, 0), RH=(-.40, 1.08, -.20), C=(-.22, .18, -.95))),
        (.99, dict(hipR=(-20, 12, 0), spine=(-20, 18, 0), head=(28, -8, 0), RH=(-.40, .88, .38), C=(-.94, -.18, .22), edge=(-.1, 0, 1), LF=(.05, .03, .26))),
        (1.05, dict(hip=(0, -.18, .08), hipR=(8, 14, 2), spine=(10, 22, 0), head=(-8, -12, 0), RH=(-.06, .82, .60), C=(-.04, -.28, .96), edge=(1, 0, 0), LF=(.05, 0, .32))),
        (1.15, dict(hipR=(38, 12, 3), spine=(42, 18, 0), head=(-50, -8, 0), RH=(.26, .84, .42), C=(.94, -.20, .24), edge=(.1, 0, -1))),
        (1.36, dict(hip=(.06, -.15, .06), hipR=(50, 8, 3), spine=(52, 10, 0), head=(-70, -2, 0), RH=(.30, .96, .10), C=(.50, .10, -.86), edge=(.8, 0, -.5))),
        (1.58, dict(hipR=(52, 6, 3), spine=(54, 6, 0), head=(-74, 0, 0), RH=(.28, 1.02, .04), C=(.36, .16, -.92), edge=(1, 0, .3))),
        (1.69, dict(hipR=(18, 12, 0), spine=(20, 18, 0), head=(-26, -8, 0), RH=(.22, .88, .44), C=(.95, -.18, .20), edge=(.1, 0, 1), RF=(-.05, .06, .12))),
        (1.75, dict(hip=(0, -.18, .14), hipR=(-8, 14, -2), spine=(-10, 22, 0), head=(12, -12, 0), RH=(-.08, .82, .62), C=(.04, -.28, .96), edge=(-1, 0, 0), RF=(-.05, 0, .30))),
        (1.85, dict(hipR=(-36, 12, -3), spine=(-40, 16, 0), head=(50, -8, 0), RH=(-.40, .86, .42), C=(-.94, -.20, .22), edge=(-.1, 0, -1))),
        (2.10, dict(hipR=(-44, 8, -3), spine=(-46, 8, 0), head=(62, -2, 0), RH=(-.46, .98, .12), C=(-.70, .06, -.66))),
        (2.7, R2(RF=(-.05, 0, .06)))], (.4, .45)), 3.15)

DOWN = dict(hip=(0, -.20, .05), hipR=(0, 14, 0), spine=(0, 22, 0), head=(0, -6, 0), RH=(-.015, .88, .46), C=(0, -1, .06), edge=(1, 0, 0), at=(-.20,), LF=(.09, 0, .16), RF=(-.09, 0, -.04), Re=(-1, .1, -.1), Le=(1, .1, -.1))
def quench():     # W: he turns the point down, lifts the sword with both hands, hangs there, and drives it into the floor at 1.15 + .35 + .4 = 1.9
    return bake(later([(0, READY),
        (.42, R2(hip=(0, -.05, -.03), hipR=(0, 0, 0), spine=(0, -4, 0), head=(0, 4, 0), RH=(-.02, 1.34, .44), C=(0, -.96, .20), edge=(1, 0, 0), at=(-.20,), Re=(-1, .2, 0), Le=(1, .2, 0), LF=(.08, 0, .10), RF=(-.08, 0, -.06))),
        (.95, dict(hip=(0, .03, -.05), hipR=(0, -6, 0), spine=(0, -16, 0), head=(0, 14, 0), RH=(-.015, 1.74, .36), C=(0, -.98, .12), Ly=(14, 12), Ry=(14, 14), wind=(0, 3, -2))),
        (1.06, dict(RH=(-.015, 1.77, .35))),
        (1.15, dict(DOWN, Ly=(0, 12), Ry=(0, 14))),
        (1.21, dict(hip=(0, -.23, .05), spine=(0, 25, 0))),
        (2.6, dict(DOWN)),
        (3.2, R2())], (.42, .35), (.95, .4)), 3.95)

HELD = dict(two=(0,), LH=(.46, .86, .16), LD=(.42, -.58, .68), Lg=(1,))      # the sword in his left hand, its point low at his side
def throw():      # E: the left hand keeps the sword, the right tears the plate off its shoulder and hurls it like a discus. It leaves the hand at 1.05
    START = dict(two=(0,), LH=(-.233, .836, .271), LD=(.18, .561, .808), Lg=(1,))
    return bake([(0, R2(**START)),
        (.34, dict(HELD, hip=(.03, -.11, -.02), hipR=(24, 6, 2), spine=(26, 8, 0), head=(-34, 0, 0), RH=(-.30, 1.40, .34), C=(.55, .60, .40), edge=(0, 0, 0), Re=(-1, .1, .4))),
        (.80, dict(hip=(-.05, -.15, -.10), hipR=(-54, 8, -4), spine=(-50, 10, 0), head=(86, -4, 0), RH=(-.56, 1.16, -.46), C=(-.40, .30, -.80), LH=(.40, .90, .40), LF=(.05, 0, .10), Re=(-1, -.3, -.4))),
        (.92, dict(hipR=(-58, 8, -4), spine=(-52, 8, 0), RH=(-.52, 1.18, -.52))),
        (1.05, dict(hip=(.03, -.14, .12), hipR=(20, 10, 2), spine=(24, 16, 0), head=(-26, -6, 0), RH=(-.10, 1.24, .82), C=(.30, .20, .92), LH=(.52, .84, -.02), LF=(.05, 0, .32))),
        (1.20, dict(hipR=(36, 12, 3), spine=(38, 18, 0), head=(-48, -8, 0), RH=(.24, 1.14, .66), C=(.70, .10, .60))),
        (1.7, dict(HELD, hip=(0, -.09, 0), hipR=(-6, 6, 0), spine=(-4, 6, 0), head=(10, -2, 0), RH=(-.52, 1.22, .48), C=(-.2, .9, .2))),
        (2.2, dict(RH=(-.54, 1.26, .50)))], 2.2, left=(0, -.8, -.55))
def catch():      # the plate slams back into his hand and onto the shoulder
    return bake([(0, R2(**HELD, hip=(0, -.09, 0), hipR=(-6, 6, 0), spine=(-4, 6, 0), head=(10, -2, 0), RH=(-.54, 1.26, .50), C=(-.2, .9, .2), edge=(0, 0, 0))),
        (.10, dict(RH=(-.46, 1.30, .62))),
        (.26, dict(hip=(-.04, -.15, -.10), hipR=(-30, -4, -4), spine=(-28, -10, 0), head=(40, 6, 0), RH=(-.62, 1.34, .10), C=(-.4, .9, 0))),
        (.55, dict(hipR=(-8, 4, 0), spine=(-6, 4, 0), head=(10, -4, 0), hip=(0, -.09, 0), RH=(-.34, 1.52, .20), C=(0, 1, .1))),
        (.80, dict(RH=(-.36, 1.48, .20)))], .8, left=(0, -.8, -.55))

ROAR = dict(hip=(0, -.12, -.05), hipR=(0, -6, 0), spine=(0, -22, 0), head=(0, 4, 0), RH=(-.015, .80, .52), C=(0, -1, .10), edge=(1, 0, 0), at=(-.20,), LF=(.12, 0, .12), RF=(-.12, 0, .02), Re=(-1, .1, -.2), Le=(1, .1, -.2))
def blow():       # R: the sword is planted, the doors of the furnace swing open, he takes one long breath, and the blast at 3.2
    return bake([(0, R2(fan=(0,))),
        (.45, R2(hip=(0, -.03, -.02), hipR=(0, 0, 0), spine=(0, -4, 0), head=(0, 6, 0), RH=(-.015, 1.30, .46), C=(0, -.98, .14), edge=(1, 0, 0), at=(-.20,), LF=(.10, 0, .08), RF=(-.10, 0, 0), fan=(0,))),
        (.70, dict(hip=(0, -.20, .04), hipR=(0, 14, 0), spine=(0, 26, 0), head=(0, -10, 0), RH=(-.015, .80, .52), C=(0, -1, .10), fan=(6,))),
        (1.05, dict(ROAR, spine=(0, 0, 0), fan=(60,))),
        (1.35, dict(fan=(112,), wind=(0, 1, -3))),
        (2.75, dict(ROAR, spine=(0, -27, 0), head=(0, 10, 0), hip=(0, -.09, -.08), fan=(118,), wind=(0, 3, -8))),
        (3.05, dict(hip=(0, -.14, -.06), spine=(0, -8, 0), head=(0, 0, 0))),
        (3.20, dict(hip=(0, -.17, .06), hipR=(0, 8, 0), spine=(0, -14, 0), head=(0, -12, 0), fan=(135,), wind=(0, 7, -22))),
        (3.9, dict(hip=(0, -.17, .04), spine=(0, -12, 0), head=(0, -10, 0), fan=(130,), wind=(0, 5, -16))),
        (4.4, dict(hip=(0, -.18, .02), hipR=(0, 10, 0), spine=(0, 18, 0), head=(0, 4, 0), fan=(60,), wind=(0, 0, -1))),
        (5.0, R2(fan=(0,)))], 5.0)

KNEEL = dict(hip=(0, -.40, -.02), hipR=(6, 0, 0), LF=(.08, 0, .32), RF=(-.04, .02, -.34), Ly=(0, 10), Ry=(62, 8))
def stunned():    # on one knee, upright, the sword planted BESIDE him: the open furnace is free to see, and to hit
    def live(t): return dict(hip=(.02 * S(t, 2), .012 * S(t, 1, .2), 0), spine=(4 * S(t, 2), 4 * S(t, 1), 4 * S(t, 2, .1)), head=(9 * S(t, 2, .3), 7 * S(t, 1, .2), 10 * S(t, 2, .2)), fan=(5 * S(t, 1, .4),))
    return bake([(0, R2(**KNEEL, spine=(10, -6, 4), head=(-4, 16, 12), RH=(-.44, .92, .38), C=(-.10, -.98, .12), edge=(1, 0, 0), at=(-.20,), Re=(-1, -.1, -.1), Le=(1, -.1, .2), fan=(104,)))], 2, True, live)

STAND = dict(two=(0,), hip=(0, -.005, 0), hipR=(0, 0, 0), spine=(0, 3, 0), head=(0, 22, 0), RH=(-.50, .80, .10), C=(0, .2, 1), edge=(0, 0, 0), LH=(.50, .80, .10), LD=(0, -.1, 1), Lg=(.15,), LF=(.0, 0, .0), RF=(-.0, 0, .0), Re=(-1, -.3, -.7), Le=(1, -.3, -.7), Ly=(0, 6), Ry=(0, 6), fan=(0,), wind=(0, 0, 0))
def rise():       # the entrance. 0 to 2.0: nobody is inside. 2.0 the fire wakes. 2.9: he reaches behind him to the right, 3.3: the sword is off its hook. 4.0 it goes over his head and the cape catches fire
    G = dict(hip=(-.04, -.03, -.03), hipR=(-60, 0, 0), spine=(-50, -4, 0), head=(80, 0, 0), RH=(-.62, 1.18, -.40), C=(0, 1, .05), LF=(.03, 0, .06), RF=(-.05, 0, -.08))
    return bake([(0, dict(A, **STAND)), (1.95, dict(STAND)),
        (2.10, dict(spine=(0, -3, 0), head=(0, 10, 3), hip=(0, .004, 0))),
        (2.30, dict(spine=(0, 2, 0), head=(0, -6, 0), RH=(-.52, .84, .16), LH=(.52, .84, .16), Lg=(.6,))),
        (2.75, dict(hipR=(-26, 0, 0), spine=(-22, 0, 0), head=(56, -2, 0), RH=(-.62, 1.04, -.10), C=(.1, 1, .2))),
        (3.12, dict(G)), (3.30, dict(G, spine=(-52, -4, 0))),
        (3.70, dict(hip=(0, -.06, -.02), hipR=(-20, 0, 0), spine=(-18, -4, 0), head=(30, 4, 0), RH=(-.34, 1.42, .30), C=(-.35, .90, -.20), edge=(0, .2, 1), two=(0,), LH=(.18, 1.26, .46), LD=(-.35, .90, -.1), Lg=(.8,))),
        (3.95, dict(A, hipR=(0, -4, 0), spine=(0, -14, 0), head=(0, 8, 0), RH=(-.12, 1.74, .14), C=(0, .72, -.68), edge=(0, .4, 1), two=(1,), Re=(-1, .3, .1), Le=(1, .3, .1))),
        (4.20, dict(RH=(-.12, 1.76, .10), C=(0, .60, -.78))),
        (4.36, dict(hip=(0, -.20, .12), hipR=(0, 18, 0), spine=(0, 26, 0), head=(0, -14, 0), RH=(-.06, .74, .66), C=(0, -.26, .96), edge=(0, -1, -.2), LF=(.05, 0, .30), RF=(-.05, 0, -.08), wind=(0, 5, -9), Re=(-1, -.2, -.2), Le=(1, -.2, -.2))),
        (4.75, dict(hip=(0, -.20, .12), spine=(0, 25, 0), RH=(-.06, .74, .66), C=(0, -.26, .96), wind=(0, 3, -6))),
        (5.4, R1(wind=(0, 0, -2)))], 5.4)

def fall():       # the end. The fire tears out of every gap, he goes down on both knees and holds on to his sword; the fire goes out of him from the feet up, the doors sink open, his head goes down
    K2 = dict(hip=(0, -.50, -.05), hipR=(0, 8, 0), LF=(.05, .02, -.26), RF=(-.05, .02, -.30), Ly=(66, 10), Ry=(66, 10))
    H = dict(RH=(-.03, .84, .46), C=(0, -1, .10), edge=(1, 0, 0), at=(-.20,), Re=(-1, -.1, -.1), Le=(1, -.1, -.1))
    return bake([(0, R2(fan=(20,))),
        (.30, dict(hip=(0, -.04, -.10), hipR=(10, -8, 6), spine=(12, -30, 8), head=(-10, 26, 10), RH=(-.30, 1.10, .40), C=(-.30, .80, .40), LF=(.08, 0, .10), RF=(-.08, 0, -.16), fan=(90,), wind=(0, 6, -10))),
        (.75, dict(hipR=(-8, -6, -6), spine=(-12, -24, -10), head=(14, 22, -12), RH=(-.26, 1.0, .46), C=(-.10, .40, .85), fan=(70,))),
        (1.15, dict(hip=(0, -.10, .02), hipR=(6, 10, 4), spine=(8, 20, 6), head=(-10, -4, 6), RH=(-.10, 1.10, .52), C=(0, -.92, .30), edge=(1, 0, 0), at=(-.20,), fan=(100,))),
        (1.50, dict(K2, spine=(0, 18, 0), head=(0, 10, 0), fan=(80,), **H)),
        (1.62, dict(hip=(0, -.53, -.05), spine=(0, 26, 0), head=(0, 20, 0))),
        (2.4, dict(hip=(0, -.50, -.05), spine=(0, 4, 0), head=(0, -16, 0), fan=(95,), wind=(0, 3, -5))),
        (3.1, dict(spine=(0, -4, 0), head=(0, -26, 0), fan=(105,), RH=(-.03, .86, .46))),
        (3.9, dict(hip=(0, -.52, -.05), spine=(0, 16, 0), head=(0, 10, 4), wind=(0, 0, 0))),
        (4.5, dict(hip=(0, -.55, -.10), spine=(0, 26, 0), head=(0, 36, 4), RH=(-.03, .82, .52), fan=(118,))),
        (4.75, dict(spine=(0, 25, 0), head=(0, 33, 4), fan=(112,))),
        (7.4, dict(spine=(0, 26, 0), head=(0, 36, 4), fan=(114,)))], 7.4)

ALL = dict(idle=idle, idle2=idle2, idle3=idle3, walk=walk, walk2=walk2, walk3=walk3, raw1=raw1, raw2=raw2, raw3=raw3, cut1=cut1, cut2=cut2, cut3=cut3, rough=rough, rough2=rough2, quench=quench, throw=throw, catch=catch, blow=blow, stunned=stunned, rise=rise, fall=fall)
