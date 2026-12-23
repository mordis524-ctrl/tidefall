"""His clips. Seconds are real seconds at normal speed; HITS = when the blow of a clip lands (js/data/finalBosses.js holds the same numbers)."""
import numpy as np, rig
from clips import bake
S = lambda t, per, ph=0: float(np.sin(2 * np.pi * (t / per + ph)))

# ready: heavy, a little bent, feet wide, the clapper low at his right side, the left hand open like a man who waits for his coin
READY = dict(hip=(0, -.075, 0), hipR=(-14, 6, 0), spine=(4, 12, 0), head=(12, 2, 0), RH=(-.58, 1.0, .04), C=(-.46, -.74, -.50), LH=(.52, .98, .30), LD=(-.35, .35, .85), Lg=(.30,), two=(0,), at=(-.2,),
             LF=(.05, 0, .10), RF=(-.05, 0, -.10), Ly=(0, 6), Ry=(0, 14), Re=(-1, -.2, -.8), Le=(1, -.2, -.8), bell=(0,), rattle=(0,), up=(0,), wind=(0, 0, -.4))
R = lambda **k: dict(READY, **k)

def idle():
    def live(t): return dict(hip=(.012 * S(t, 4), .012 * S(t, 2, .1), 0), hipR=(1.5 * S(t, 4), 0, 1.2 * S(t, 4)), spine=(-1.5 * S(t, 4), 2.6 * S(t, 2, .2), -1.6 * S(t, 4)), head=(4 * S(t, 4, .2), 2 * S(t, 2, .5), 5 * S(t, 4, .1)),
                            RH=(0, .012 * S(t, 2, .3), 0), C=(.05 * S(t, 4), .03 * S(t, 2), 0), LH=(.01 * S(t, 4), .020 * S(t, 2, .25), .01 * S(t, 4)), Lg=(.12 * S(t, 4),), wind=(1.0 * S(t, 4), 0, .6 * S(t, 2)))
    return bake([(0, READY)], 4, True, live)

def walk():
    T = 1.4; st = .60
    def live(t):
        u = t / T; o = dict(hip=(.030 * S(t, T, .02), .026 * np.cos(4 * np.pi * u) - .02, .02), hipR=(9 * np.cos(2 * np.pi * u), 2, 3.5 * S(t, T, .02)), spine=(-15 * np.cos(2 * np.pi * u), 3 + 2 * S(t, T / 2), -4 * S(t, T, .02)), head=(7 * np.cos(2 * np.pi * u), 2 * S(t, T / 2, .3), 4 * S(t, T, -.06)),
                 RH=(-.02, .02 * S(t, T / 2), .02 - .08 * np.cos(2 * np.pi * u)), C=(.05 * S(t, T), .06 * S(t, T / 2), .05), LH=(.0, .05 + .02 * S(t, T / 2), .16 * np.cos(2 * np.pi * u) - .06), wind=(0, .2, -5.5))
        for k, p in (('L', 0), ('R', .5)):
            a = (u + p) % 1; s = 1 if k == 'L' else -1; b = -.10 * s
            if a < st: q = a / st; o[k + 'F'] = (-.02 * s, 0, b + .27 - .54 * q); o[k + 'y'] = (-13 * (1 - min(q / .14, 1)) + 34 * max(0, (q - .74) / .26) ** 1.4, 0)
            else: q = (a - st) / (1 - st); e = q * q * (3 - 2 * q); o[k + 'F'] = (-.02 * s, .17 * np.sin(np.pi * q) ** .9, b - .27 + .54 * e); o[k + 'y'] = (34 * (1 - q) ** 1.2 - 13 * q ** 2, 0)
        return o
    return bake([(0, READY)], T, True, live)

def strike1():    # both hands, from his right to his left at chest height
    return bake([(0, READY),
        (.24, R(hip=(-.05, -.10, -.04), hipR=(-38, 4, -3), spine=(-36, 4, 0), head=(46, 4, 0), RH=(-.58, 1.34, -.02), C=(-.45, .72, -.55), two=(0,), LH=(.02, 1.16, .46), Lg=(.9,))),
        (.42, dict(hip=(-.05, -.11, -.05), hipR=(-42, 4, -3), spine=(-42, 2, 0), head=(52, 4, 0), RH=(-.58, 1.38, -.10), C=(-.42, .66, -.64))),
        (.54, dict(hip=(.0, -.15, .06), hipR=(-6, 10, 0), spine=(-6, 16, 0), head=(8, 0, 0), RH=(-.40, 1.10, .48), C=(-.86, -.12, .50), LF=(.05, .0, .24))),
        (.60, dict(hipR=(12, 12, 2), spine=(16, 18, 0), head=(-14, 0, 0), RH=(-.10, 1.00, .62), C=(-.08, -.38, .93), LH=(.34, 1.0, .42))),
        (.70, dict(hip=(.05, -.16, .10), hipR=(26, 12, 3), spine=(34, 16, 0), head=(-38, 0, 0), RH=(.20, 1.02, .52), C=(.82, -.22, .52), LH=(.60, 1.02, .10))),
        (.86, dict(hipR=(30, 10, 3), spine=(38, 12, 0), head=(-44, 0, 0), RH=(.22, 1.12, .42), C=(.95, .10, .10))),
        (1.25, R(LF=(.05, 0, .16)))], 1.25)

def strike2():    # the backhand: it comes back from his left, lower
    return bake([(0, R(hip=(.05, -.14, .06), hipR=(28, 10, 3), spine=(36, 12, 0), head=(-42, 0, 0), RH=(.20, 1.10, .40), C=(.95, .05, .10), LF=(.05, 0, .20), LH=(.56, .96, -.02))),
        (.28, dict(hip=(.06, -.15, .02), hipR=(36, 8, 3), spine=(44, 8, 0), head=(-54, 0, 0), RH=(.18, 1.20, .30), C=(.78, .20, -.58), RF=(-.05, 0, -.10))),
        (.42, dict(hipR=(10, 14, 0), spine=(12, 20, 0), head=(-16, 0, 0), RH=(.06, .92, .60), C=(.62, -.42, .66), RF=(-.04, .10, .10))),
        (.50, dict(hip=(-.02, -.18, .12), hipR=(-10, 14, -2), spine=(-12, 20, 0), head=(12, 0, 0), RH=(-.26, .94, .60), C=(-.30, -.40, .87), RF=(-.05, 0, .26), LH=(.56, 1.0, .16))),
        (.60, dict(hipR=(-26, 12, -3), spine=(-30, 14, 0), head=(36, 0, 0), RH=(-.54, 1.06, .40), C=(-.92, -.10, .38))),
        (.78, dict(hipR=(-30, 8, -3), spine=(-34, 8, 0), head=(42, 0, 0), RH=(-.60, 1.18, .24), C=(-.88, .36, -.10))),
        (1.2, R(RF=(-.05, 0, .10), LF=(.05, 0, .10)))], 1.2)

def strike3():    # the third: up over the bell with both hands, and down
    return bake([(0, R(hipR=(-26, 6, 0), spine=(-28, 8, 0), head=(34, 0, 0), RH=(-.58, 1.14, .24), C=(-.88, .30, -.10), RF=(-.05, 0, .10))),
        (.30, dict(hip=(0, -.02, -.05), hipR=(-6, -6, 0), spine=(-8, -14, 0), head=(6, 4, 0), RH=(-.30, 1.82, -.02), C=(.06, .80, -.60), two=(1,), Re=(-1, .3, -.2), Le=(1, .3, .2))),
        (.52, dict(hip=(0, -.01, -.07), hipR=(-6, -8, 0), spine=(-8, -18, 0), RH=(-.27, 1.85, -.08), C=(.05, .62, -.78))),
        (.64, dict(hip=(0, -.12, .06), hipR=(0, 10, 0), spine=(0, 16, 0), head=(0, -6, 0), RH=(-.10, 1.45, .56), C=(.02, .50, .86), LF=(.05, 0, .30))),
        (.70, dict(hip=(0, -.24, .12), hipR=(0, 18, 0), spine=(0, 30, 0), head=(0, -14, 0), RH=(-.06, .78, .66), C=(0, -.66, .75), Re=(-1, -.2, -.6), Le=(1, -.2, -.6))),
        (1.0, dict(hip=(0, -.23, .12), hipR=(0, 18, 0), spine=(0, 29, 0), head=(0, -12, 0), RH=(-.06, .78, .66), C=(0, -.66, .75), two=(1,))),
        (1.55, R(two=(0,)))], 1.55)

def slam():       # Q: a long climb of the club over the bell, a stop, then all his weight
    return bake([(0, READY),
        (.38, R(hip=(-.03, -.20, -.02), hipR=(-20, 14, 0), spine=(-22, 22, 0), head=(24, -4, 0), RH=(-.52, .92, .10), C=(-.35, -.55, -.75), LH=(-.12, .98, .44), Lg=(.9,), two=(0,))),
        (.80, dict(hip=(0, .0, -.08), hipR=(0, -8, 0), spine=(0, -20, 0), head=(0, 8, 0), RH=(-.24, 1.86, -.04), C=(.0, .84, -.54), two=(1,), Re=(-1, .4, 0), Le=(1, .4, .3), Ly=(0, 6))),
        (.98, dict(hip=(0, .01, -.09), spine=(0, -23, 0), RH=(-.22, 1.87, -.08), C=(0, .70, -.72))),
        (1.06, dict(hip=(0, -.12, .08), hipR=(0, 12, 0), spine=(0, 16, 0), head=(0, -6, 0), RH=(-.10, 1.42, .58), C=(0, .40, .92), LF=(.05, .04, .34))),
        (1.12, dict(hip=(0, -.29, .16), hipR=(0, 22, 0), spine=(0, 34, 0), head=(0, -20, 0), RH=(-.05, .74, .72), C=(0, -.66, .75), LF=(.05, 0, .40), Re=(-1, -.2, -.6), Le=(1, -.2, -.6), rattle=(0,))),
        (1.18, dict(hip=(0, -.27, .15), rattle=(.5,))),
        (1.75, dict(hip=(0, -.27, .15), hipR=(0, 21, 0), spine=(0, 32, 0), head=(0, -16, 0), RH=(-.05, .75, .71), C=(0, -.66, .75), two=(1,), rattle=(0,), LF=(.05, 0, .40))),
        (2.3, R())], 2.3)

BELLHIT = dict(RH=(-.56, 1.11, .13), C=(.38, .92, -.08), up=(.23,), Re=(-1, -.6, -.4))
def toll():       # W: he strikes his own bell
    return bake([(0, READY),
        (.45, R(hip=(0, -.10, 0), hipR=(-16, 2, 0), spine=(-18, 2, -4), head=(22, 10, 6), RH=(-.62, .96, .16), C=(-.55, -.80, .10), LH=(.44, 1.18, .40), LD=(-.8, .5, .2), Lg=(.1,))),
        (1.0, dict(hip=(0, -.09, -.02), hipR=(-22, -2, 0), spine=(-22, -4, -8), head=(30, 12, 12), RH=(-.70, 1.14, -.02), C=(-.92, .30, -.24), up=(.23,), LH=(.42, 1.30, .38))),
        (1.24, dict(RH=(-.71, 1.16, -.04), C=(-.90, .36, -.24))),
        (1.34, dict(hip=(0, -.05, .02), hipR=(-6, 0, 0), spine=(-6, -4, 2), head=(6, -2, -6), rattle=(0,), **BELLHIT)),
        (1.40, dict(hip=(0, -.02, .02), hipR=(0, -2, 0), spine=(0, -10, 0), head=(0, -12, 12), RH=(-.62, 1.08, .20), C=(-.20, .95, .10), rattle=(1.6,), LH=(.62, 1.30, .22), Le=(1, 0, -.3))),
        (1.62, dict(hipR=(0, -5, 0), spine=(0, -20, 0), head=(0, -20, 4), RH=(-.70, 1.24, .12), C=(-.62, .76, .06), up=(.23,), rattle=(1.2,), LH=(.68, 1.32, .16), LD=(-.2, .9, .3), Lg=(0,))),
        (2.35, dict(hipR=(0, -4, 0), spine=(0, -17, 0), head=(0, -16, -3), RH=(-.70, 1.22, .12), rattle=(.35,), LH=(.68, 1.30, .16))),
        (2.9, R())], 2.9)

def chain():      # E: a loop of chain from his left hand, then the pull
    return bake([(0, READY),
        (.40, R(hip=(.03, -.10, -.05), hipR=(26, 0, 0), spine=(30, -6, 0), head=(-46, 4, 0), LH=(.62, 1.50, -.14), LD=(-.4, .5, -.7), Lg=(1,), RH=(-.50, 1.02, .30), LF=(.06, 0, -.12), RF=(-.05, 0, .16))),
        (.74, dict(hipR=(30, -2, 0), spine=(34, -10, 0), head=(-54, 6, 0), LH=(.60, 1.56, -.20))),
        (.90, dict(hip=(0, -.14, .12), hipR=(-14, 12, 0), spine=(-22, 20, 0), head=(26, -4, 0), LH=(.20, 1.32, .62), LD=(-.2, .9, .3), LF=(.05, 0, .30), RF=(-.05, 0, -.08))),
        (1.06, dict(hipR=(-16, 13, 0), spine=(-24, 20, 0), LH=(.18, 1.22, .66), LD=(-.2, .9, .3))),
        (1.30, dict(LH=(.18, 1.22, .66))),
        (1.44, dict(hip=(.02, -.18, -.10), hipR=(24, -4, 0), spine=(30, -10, 0), head=(-34, 6, 0), LH=(.56, 1.06, .02), LD=(.2, .4, .8), LF=(.05, 0, .22))),
        (1.80, dict(hipR=(20, -2, 0), spine=(24, -6, 0), head=(-26, 4, 0), LH=(.56, 1.04, .06))),
        (2.2, R())], 2.2)

def tug():        # the chain is caught on a column: he leans back and pulls with everything he has
    def live(t): k = max(0, S(t, .8)) ** 1.6; return dict(hip=(0, -.02 * k, -.07 * k), spine=(4 * k, -12 * k, 0), LH=(.03 * k, -.03 * k, -.10 * k), head=(0, 8 * k, 6 * S(t, .4) * k), rattle=(.18 * k,))
    return bake([(0, R(hip=(0, -.20, -.08), hipR=(-10, -4, 0), spine=(-12, 0, 0), head=(16, 0, 0), LH=(.20, 1.10, .56), LD=(-.2, .9, .3), Lg=(1,), LF=(.05, 0, .36), RF=(-.06, 0, -.16)))], 1.6, True, live)

LIGHT, BEAT0, BEAT = (1.1, .27), 4.55, .46      # R: the first circle lights at 1.1 s, one every .27 s; the first bursts at 4.55 s, one every .46 s
def bells():      # R: he holds still while the eleven light up, then strikes his bell for every one of them
    keys = [(0, READY), (.55, R(hip=(0, -.16, 0), hipR=(0, 8, 0), spine=(0, 16, 0), head=(0, 14, 0), RH=(-.56, .96, .14), C=(-.6, -.75, .1), LH=(.46, .96, .34))),
        (1.0, R(hip=(0, -.02, 0), hipR=(0, -4, 0), spine=(0, -14, 0), head=(0, -14, 0), RH=(-.56, 1.66, .10), C=(-.30, .90, -.20), LH=(.60, 1.62, .10), LD=(-.2, .5, .8), Lg=(0,), Re=(-1, .2, -.3), Le=(1, .2, -.3))),
        (4.0, dict(hip=(0, -.02, 0), hipR=(0, -4, 0), spine=(0, -15, 0), head=(0, -16, 0), RH=(-.56, 1.66, .10), C=(-.30, .90, -.20), LH=(.60, 1.62, .10), rattle=(.12,), up=(0,)))]
    base = dict(hipR=(-6, 0, 0), hip=(0, -.06, 0), LH=(.52, 1.20, .34), LD=(-.8, .4, .3), Lg=(.1,), Le=(1, -.2, -.6))
    for i in range(11):
        t = BEAT0 + i * BEAT
        keys += [(t - .17, dict(base, spine=(-16, -2, -6), head=(18, 8, 10), RH=(-.70, 1.12, .02), C=(-.84, .48, -.16), up=(.23,), rattle=(.3,), Re=(-1, -.6, -.2))), (t, dict(base, spine=(-4, -4, 2), head=(4, -2, -8), rattle=(1.1,), **BELLHIT)), (t + .08, dict(rattle=(1.2,), head=(0, -6, 9)))]
    e = BEAT0 + 10 * BEAT; keys += [(e + .5, R(hip=(0, -.12, 0), spine=(0, 20, 0), head=(0, 20, 8), rattle=(.5,))), (e + 1.0, R())]
    return bake(keys, e + 1.0, step=2)

KNEEL = dict(hip=(0, -.40, -.02), hipR=(-6, 12, 0), LF=(.06, 0, .30), RF=(-.02, .02, -.34), Ly=(0, 8), Ry=(62, 6))
def stunned():    # on one knee, leaning on the clapper, and the bell will not stop ringing
    def live(t): return dict(hip=(.02 * S(t, 2), .012 * S(t, 1, .2), 0), spine=(4 * S(t, 2), 3 * S(t, 1), 5 * S(t, 2, .1)), head=(9 * S(t, 2, .3), 7 * S(t, 1, .2), 13 * S(t, 2, .2)), RH=(0, .015 * S(t, 1), 0), LH=(.02 * S(t, 2), .02 * S(t, 1), 0), rattle=(.10 * S(t, .5),))
    return bake([(0, R(**KNEEL, spine=(0, 24, 0), head=(0, 14, 0), RH=(-.50, .80, .26), C=(-.62, -.74, .10), LH=(.36, 1.02, .42), LD=(-.8, .5, .2), Lg=(.2,), rattle=(.45,)))], 2, True, live)

def bow():        # for the one who paid: hand on the heart, the bell goes down, and up again
    low = dict(hip=(0, -.12, -.05), hipR=(0, 14, 0), spine=(0, 34, 0), head=(0, 26, 0), LH=(.10, 1.06, .34), LD=(-.8, .55, .1), Lg=(.15,), RH=(-.62, 1.02, .06), C=(-.55, -.72, -.42), RF=(-.05, 0, -.28), Ry=(24, 14))
    return bake([(0, READY), (.55, R(hip=(0, -.05, 0), spine=(0, 2, 0), head=(0, -4, 0), LH=(.12, 1.20, .34), LD=(-.8, .55, .1), Lg=(.15,), RH=(-.62, 1.02, .10), C=(-.5, -.8, .1), RF=(-.05, 0, -.2), Ry=(12, 14))), (1.15, low), (1.75, dict(low, spine=(0, 36, 0))), (2.5, R())], 2.5)

def rise():       # the entrance: up out of the water, then one blow on his own bell
    return bake([(0, R(hip=(0, -.30, 0), hipR=(0, 18, 0), spine=(0, 26, 0), head=(0, -30, 0), RH=(-.50, .92, .10), C=(-.5, -.75, -.4), LH=(.44, .84, .30), LF=(.06, 0, .14), RF=(-.06, 0, -.10))),
        (1.75, dict(hip=(0, -.30, 0), spine=(0, 26, 0), head=(0, -30, 0))),
        (2.35, R(hip=(0, -.10, 0), hipR=(0, 4, 0), spine=(0, 8, 0), head=(0, -4, 0), RH=(-.58, 1.0, .20), LH=(.56, .98, .24))),
        (2.85, dict(hipR=(-18, 0, 0), spine=(-18, 0, -8), head=(24, 10, 12), RH=(-.70, 1.14, -.02), C=(-.92, .30, -.24), up=(.23,), LH=(.48, 1.16, .36), LD=(-.8, .5, .2))),
        (3.18, dict(RH=(-.71, 1.17, -.04), C=(-.90, .38, -.24))),
        (3.28, dict(hip=(0, -.05, .02), hipR=(-6, 0, 0), spine=(-6, -4, 2), head=(6, -2, -6), rattle=(0,), **BELLHIT)),
        (3.34, dict(spine=(0, -10, 0), head=(0, -10, 12), RH=(-.62, 1.08, .20), C=(-.20, .95, .10), rattle=(1.6,), LH=(.62, 1.24, .22))),
        (3.60, dict(hipR=(0, -4, 0), spine=(0, -16, 0), head=(0, -8, 4), RH=(-.72, 1.12, .10), C=(-.86, .48, .10), up=(.23,), rattle=(1.1,), LH=(.68, 1.22, .16), LD=(-.2, .9, .3), Lg=(0,))),
        (4.4, dict(hip=(0, -.05, 0), hipR=(0, -1, 0), spine=(0, -8, 0), head=(0, 0, 0), RH=(-.70, 1.04, .14), C=(-.84, .10, .40), rattle=(.15,), LH=(.62, 1.08, .22))),
        (5.2, R())], 5.2)

def fall():       # the end: he kneels, lifts the clapper once more and rings for himself. The bell breaks along its crack, and he looks up after the light
    K = dict(KNEEL)
    return bake([(0, R(hip=(0, -.04, -.08), spine=(10, -14, 6), head=(-10, -16, 10), RH=(-.62, 1.0, .10), C=(-.6, -.7, .2), LH=(.62, 1.14, .16), rattle=(.8,))),
        (.75, R(**K, spine=(0, 26, 0), head=(0, 18, 4), RH=(-.50, .80, .26), C=(-.62, -.74, .10), LH=(.38, .84, .40), rattle=(.2,), Lg=(.7,))),
        (1.15, dict(spine=(0, 24, 0), head=(0, 14, -3), RH=(-.50, .81, .25))),
        (1.95, dict(hipR=(-14, 4, 0), spine=(-14, 0, -8), head=(16, -4, 12), RH=(-.68, .80, .02), C=(-.90, .36, -.20), up=(.23,), LH=(.42, .92, .36), LD=(-.8, .5, .2), Lg=(.1,))),
        (2.30, dict(RH=(-.69, .82, .0), C=(-.88, .42, -.22))),
        (2.42, dict(hipR=(-6, 4, 0), spine=(-6, -2, 0), head=(6, -4, -6), RH=(-.55, .72, .13), C=(.38, .92, -.08), up=(.23,), Re=(-1, -.6, -.4), rattle=(0,), bell=(0,))),
        (2.50, dict(spine=(0, -8, 0), head=(0, -8, 8), RH=(-.62, .72, .18), C=(-.25, .94, .10), rattle=(1.7,), bell=(1.5,), LH=(.60, .90, .22))),
        (3.05, dict(hip=(0, -.40, -.02), hipR=(0, 6, 0), spine=(0, -8, 0), head=(0, -8, 0), RH=(-.66, .70, .12), C=(-.82, .20, .30), rattle=(.7,), bell=(4,), LH=(.62, .86, .22), LD=(-.2, .9, .3), Lg=(0,))),
        (3.45, dict(spine=(0, 0, 0), head=(0, 2, 0), rattle=(.1,), bell=(17,), RH=(-.60, .66, .20), C=(-.70, -.40, .50))),
        (4.10, dict(hipR=(0, 5, 0), spine=(0, -4, 0), head=(0, -12, 0), RH=(-.50, .62, .28), C=(-.50, -.55, .66), LH=(.46, .66, .30), rattle=(0,), bell=(23,))),
        (5.0, dict(hip=(0, -.43, -.02), hipR=(0, 7, 0), spine=(0, -3, 0), head=(0, -14, 3), RH=(-.48, .58, .30), C=(-.50, -.50, .70), LH=(.44, .62, .30), bell=(24,))),
        (6.0, dict(hip=(0, -.43, -.02)))], 6.0)

ALL = dict(idle=idle, walk=walk, strike1=strike1, strike2=strike2, strike3=strike3, slam=slam, toll=toll, chain=chain, tug=tug, bells=bells, stunned=stunned, bow=bow, rise=rise, fall=fall)
