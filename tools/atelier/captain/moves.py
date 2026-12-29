"""His clips. The second a blow lands in each is the same as on the Captain before him where the fight asks for it (NEW_BOSS.captain in js/data/newLooks.js)."""
import numpy as np
from clips import bake
S = lambda t, per, ph=0: float(np.sin(2 * np.pi * (t / per + ph)))
# ready: the anchor over his right shoulder, his left hand half closed at his side. Straight, a gentleman; only his knees give a little
READY = dict(hip=(0, -.07, 0), hipR=(-8, 2, 0), spine=(-2, 1, 0), head=(10, 4, 0), RH=(-.66, 2.72, .60), C=(-.10, .66, -.74), E=(1, 0, 0), flip=(0,), gp=(-.16,), Rg=(1,), LH=(.80, 2.02, .34), LD=(-.35, .05, 1), LB=(0, 0, 0), Lg=(.45,), two=(0,), at=(-.45,), LF=(.04, 0, .16), RF=(-.06, 0, -.16), Ly=(0, 8), Ry=(0, 20), Re=(-1, -.8, -.2), Le=(1, -.3, -.8), sh=(0,))
R = lambda **k: dict(READY, **k)
# the owner's picture: the anchor stands beside him, arms on the floor, his hand high on the shaft
STAND = R(hip=(0, -.02, 0), hipR=(0, 0, 0), spine=(0, -3, 0), head=(0, 2, 0), RH=(-1.02, 2.28, .42), C=(.05, 1, -.02), E=(1, 0, 0), flip=(1,), gp=(-.225,), LH=(.84, 1.88, .20), LF=(.02, 0, .06), RF=(-.02, 0, -.02), Ry=(0, 12), Re=(-1, -.2, -.6))

def idle():
    def live(t): b = S(t, 2, .1); return dict(hip=(.022 * S(t, 4), .014 * b, 0), hipR=(1.2 * S(t, 4), 0, 1.0 * S(t, 4)), spine=(-1.2 * S(t, 4), 1.8 * b, -1.4 * S(t, 4)), head=(5 * S(t, 4, .15), 1.5 * S(t, 2, .45), 2 * S(t, 4, .1)), RH=(0, .022 * b, 0), C=(.012 * S(t, 4), .02 * b, 0), LH=(.012 * S(t, 4), .026 * S(t, 2, .2), .02 * S(t, 4)), Lg=(.12 * S(t, 4),))
    return bake([(0, READY)], 4, True, live, 3)
STEP, SPEED = .72, 2 * .72 / (.60 * 1.3)            # half a step in meters; the ground his walk covers in a second (sculpt.stride)
def walk():
    T = 1.3; st = .60
    def live(t):
        u = t / T; c = np.cos(2 * np.pi * u); o = dict(hip=(.050 * S(t, T, .02), .040 * np.cos(4 * np.pi * u) - .05, .04), hipR=(8 + 9 * c, 2, 2.5 * S(t, T, .02)), spine=(2 - 14 * c, 4 + 1.5 * S(t, T / 2), -3 * S(t, T, .02)), head=(-10 + 6 * c, 1.5 * S(t, T / 2, .3), 2 * S(t, T, -.06)), RH=(0, .03 * S(t, T / 2), -.05 * c), C=(.03 * S(t, T), .04 * S(t, T / 2), 0), LH=(.02, .05 * abs(c), -.42 * c - .10))
        for k, p in (('L', 0), ('R', .5)):
            a = (u + p) % 1; s = 1 if k == 'L' else -1; z0, x0 = READY[k + 'F'][2], READY[k + 'F'][0]
            if a < st: q = a / st; o[k + 'F'] = (-x0 - .05 * s, 0, -z0 + STEP - 2 * STEP * q); o[k + 'y'] = (-18 * max(0, 1 - q / .13) + 36 * max(0, (q - .70) / .30) ** 1.5, -6)
            else: q = (a - st) / (1 - st); e = q * q * (3 - 2 * q); o[k + 'F'] = (-x0 - .05 * s, .20 * np.sin(np.pi * q) ** .9, -z0 - STEP + 2 * STEP * e); o[k + 'y'] = (36 * (1 - q) ** 1.3 - 18 * q ** 2.4, -6)
        return o
    return bake([(0, READY)], T, True, live)

def sweep():      # from his right to his left at chest height. Lands at .57
    return bake([(0, READY), (.18, R(hip=(-.06, -.12, -.06), hipR=(-28, 3, 0), spine=(-24, 4, 0), head=(44, 2, 0), RH=(-.95, 2.70, .02), C=(-.72, .42, -.55), E=(0, 1, .3), LH=(.35, 2.35, .72), Lg=(.7,))),
        (.36, dict(hip=(-.08, -.16, -.08), hipR=(-40, 4, 0), spine=(-38, 3, 0), head=(62, 2, 0), RH=(-1.02, 2.62, -.30), C=(-.55, .16, -.82), E=(.2, 1, 0), RF=(-.10, 0, -.26))),
        (.49, dict(hip=(.0, -.22, .10), hipR=(-10, 8, 0), spine=(-10, 10, 0), head=(16, 0, 0), RH=(-.92, 2.42, .62), C=(-.92, -.10, .38), E=(.35, .1, .93), LF=(.05, .02, .42))),
        (.57, dict(hipR=(12, 10, 0), spine=(16, 12, 0), head=(-10, 0, 0), RH=(-.38, 2.36, 1.02), C=(-.16, -.16, .97), E=(.98, .05, .15), LF=(.05, 0, .52), LH=(.92, 2.25, .10))),
        (.68, dict(hip=(.08, -.22, .16), hipR=(30, 9, 0), spine=(40, 11, 0), head=(-44, 0, 0), RH=(.30, 2.36, .92), C=(.86, -.06, .50), E=(.5, .1, -.86))),
        (.86, dict(hipR=(36, 6, 0), spine=(50, 8, 0), head=(-56, 0, 0), RH=(.42, 2.50, .70), C=(.93, .24, -.26), E=(-.2, .3, -.9), RF=(-.08, 0, -.26), Ry=(22, 14))), (1.02, dict(RH=(.40, 2.56, .68), LF=(.05, 0, .52))), (1.45, READY)], 1.45)
def sweepBack():  # and back again, from his left, with both hands. Starts wound up. Lands at .57
    W_ = R(hip=(.08, -.20, .12), hipR=(36, 6, 0), spine=(50, 8, 0), head=(-56, 0, 0), RH=(.42, 2.50, .70), C=(.93, .24, -.26), E=(-.2, .3, -.9), LF=(.05, 0, .45), RF=(-.08, 0, -.26), Ry=(16, 14), two=(1,), at=(-.42,), LH=(.8, 2.4, .5))
    return bake([(0, W_), (.34, dict(hipR=(42, 4, 0), spine=(56, 4, 0), head=(-64, 0, 0), RH=(.44, 2.62, .52), C=(.72, .40, -.58))), (.49, dict(hip=(.0, -.24, .14), hipR=(18, 10, 0), spine=(18, 14, 0), head=(-20, 0, 0), RH=(.36, 2.34, .92), C=(.92, -.10, .38), E=(-.4, 0, .9), RF=(-.06, .06, .10), Ry=(10, 14))),
        (.57, dict(hipR=(-6, 11, 0), spine=(-8, 15, 0), head=(8, 0, 0), RH=(.02, 2.26, 1.05), C=(.14, -.18, .97), E=(-.98, 0, .15), RF=(-.06, 0, .36), Ry=(0, 10), two=(1,))), (.70, dict(hip=(-.06, -.22, .18), hipR=(-24, 9, 0), spine=(-34, 10, 0), head=(40, 0, 0), RH=(-.62, 2.36, .86), C=(-.88, -.04, .46), E=(-.45, 0, -.88), two=(.0,), LH=(.70, 2.3, .62))),
        (.90, dict(hipR=(-28, 6, 0), spine=(-40, 6, 0), head=(50, 0, 0), RH=(-.92, 2.56, .36), C=(-.86, .34, -.36), E=(.3, .8, -.5))), (1.05, dict(RF=(-.06, 0, .36))), (1.45, READY)], 1.45)
CHOPPED = dict(hip=(0, -.52, .30), hipR=(0, 24, 0), spine=(0, 34, 0), head=(0, -20, 0), RH=(-.14, 1.32, 1.34), C=(.02, -.60, .80), E=(0, 1, .4), LF=(.06, 0, .72), RF=(-.10, 0, -.34), Ry=(30, 14), two=(1,), at=(-.42,), Re=(-1, -.1, -.4), Le=(1, -.1, -.4))
def chop():       # over his head with both hands and straight down. Lands at 1.0; the picture from .64 on is also how he comes down out of his leap
    return bake([(0, READY), (.30, R(hip=(0, -.20, -.04), hipR=(0, 6, 0), spine=(0, 8, 0), head=(0, -2, 0), RH=(-.52, 2.60, .62), C=(-.05, .80, -.60), two=(.6,))),
        (.62, dict(hip=(0, .02, -.12), hipR=(0, -8, 0), spine=(0, -22, 0), head=(0, 14, 0), RH=(-.26, 3.92, .06), C=(.03, .62, -.78), E=(1, 0, 0), two=(1,), at=(-.42,), Re=(-1, .2, .5), Le=(1, .2, .5), LF=(.04, 0, .16))),
        (.80, dict(hip=(0, .03, -.13), spine=(0, -25, 0), RH=(-.24, 3.94, .0), C=(.03, .48, -.88))), (.91, dict(hip=(0, -.12, .10), hipR=(0, 8, 0), spine=(0, 6, 0), head=(0, -2, 0), RH=(-.18, 3.20, 1.00), C=(.02, .62, .78), LF=(.06, .06, .52), E=(1, .05, 0))),
        (1.0, dict(CHOPPED, E=(1, 0, 0))), (1.06, dict(hip=(0, -.49, .29), spine=(0, 32, 0))), (1.5, dict(CHOPPED, E=(1, 0, 0)))], 1.5)
def chopdown():   # the end of the chop alone, for his leap. Lands at .36
    c = chop(); a = int(round(.64 * 30)); c = dict(c); c['rot'] = {k: v[a:] for k, v in c['rot'].items()}; c['hips'] = c['hips'][a:]; c['slide'] = c['slide'][a:]; c['fr'] = c['fr'][a:]; c['n'] -= a; return c
def pull():       # the anchor is stuck in the floor: three heaves, it comes free at 1.8
    def live(t): k = max(0, S(t, 1.12)) ** 1.5 * (t < 1.70); return dict(hip=(0, .06 * k, -.14 * k), spine=(3 * S(t, .17) * k, -18 * k, 0), head=(0, 12 * k, 5 * S(t, .15) * k), RH=(.008 * S(t, .1) * k, .01 * k, -.02 * k))
    C_ = dict(CHOPPED, E=(1, 0, 0)); return bake([(0, dict(READY, **C_)), (1.70, dict(C_, hip=(0, -.46, .16), spine=(0, 26, 0))), (1.88, dict(hip=(0, -.10, -.16), hipR=(0, -6, 0), spine=(0, -14, 0), head=(0, 8, 0), RH=(-.24, 2.85, .82), C=(0, .62, .78), two=(1,), RF=(-.10, 0, -.42), Ry=(0, 18))), (2.12, dict(RH=(-.50, 2.95, .55), C=(-.06, .96, .10), two=(0,), LH=(.62, 2.35, .62), LF=(.06, 0, .50))), (2.6, READY)], 2.6, False, live)
def turn():       # low, the anchor far out, all the way around: the game turns him, he only holds on. Lands at .57
    O = dict(hip=(0, -.40, .02), hipR=(0, 12, 0), spine=(4, 14, 0), head=(-6, -6, 0), RH=(-.80, 1.80, .78), C=(-.86, -.22, .46), E=(.4, .1, .9), LH=(1.20, 2.25, -.05), LD=(0, .3, 1), Lg=(-.6,), LF=(.18, 0, .30), RF=(-.20, 0, -.24), Ry=(16, 24))
    return bake([(0, READY), (.22, R(hip=(-.05, -.30, -.04), hipR=(-26, 8, 0), spine=(-24, 12, 0), head=(36, 0, 0), RH=(-.96, 2.25, .10), C=(-.66, .06, -.75), E=(.2, 1, 0), LH=(.30, 2.10, .78), Lg=(.8,), LF=(.12, 0, .26), RF=(-.18, 0, -.22))), (.42, dict(hip=(-.06, -.42, -.05), hipR=(-36, 10, 0), spine=(-34, 14, 0), head=(50, -2, 0), RH=(-.98, 2.05, -.12), C=(-.50, -.05, -.86))), (.57, dict(O, C=(-.9, -.2, .1))), (.72, O), (1.05, O), (1.35, dict(hip=(0, -.24, .06), hipR=(14, 8, 0), spine=(18, 8, 0), head=(-20, 0, 0), RH=(-.10, 2.30, 1.02), C=(.30, .05, .95))), (1.85, READY)], 1.85)
def leap():       # a deep crouch, off, the anchor behind his head. In the air from .62, comes down at 1.75 (the game changes to chop on the way)
    return bake([(0, READY), (.34, R(hip=(0, -.62, .06), hipR=(0, 20, 0), spine=(0, 26, 0), head=(0, -20, 0), RH=(-.86, 1.80, .30), C=(-.35, -.10, -.93), LH=(.82, 1.62, -.24), Lg=(1,), Ly=(6, 8), Ry=(24, 14))), (.56, dict(hip=(0, -.74, .10), spine=(0, 30, 0))), (.68, dict(hip=(0, .10, .10), hipR=(0, 2, 0), spine=(0, -6, 0), head=(0, -4, 0), RH=(-.60, 3.30, .72), C=(-.1, .95, .2), LH=(.70, 3.30, .55), LF=(.04, .02, .10), RF=(-.06, -.04, -.20), Ly=(50, 6), Ry=(56, 8))),
        (1.0, dict(hip=(0, .05, .0), hipR=(0, -6, 0), spine=(0, -20, 0), head=(0, 12, 0), RH=(-.26, 3.92, .06), C=(.03, .62, -.78), two=(1,), at=(-.42,), LF=(.10, .55, .28), RF=(-.10, .30, -.55), Ly=(34, 6), Ry=(66, 8), Re=(-1, .2, .5), Le=(1, .2, .5))), (1.4, dict(spine=(0, -25, 0), RH=(-.24, 3.94, 0), C=(.03, .48, -.88))), (1.75, dict(CHOPPED, E=(1, 0, 0)))], 1.75)
def throw():      # one long wind-up, then out of his hand at .8. After that his hand follows the chain
    return bake([(0, READY), (.24, R(hip=(-.02, -.14, -.05), hipR=(-20, 2, 0), spine=(-20, 2, 0), head=(36, 0, 0), RH=(-.92, 2.90, .22), C=(-.50, .60, -.62), LH=(.50, 2.60, .92), LD=(-.5, .7, .4), Lg=(-.4,))),
        (.56, dict(hip=(-.06, -.18, -.20), hipR=(-40, -4, 0), spine=(-38, -10, 0), head=(66, 6, 0), RH=(-.92, 3.18, -.46), C=(-.24, .50, -.83), LH=(.46, 2.95, .98), LF=(.04, .10, .30), RF=(-.10, 0, -.30))), (.71, dict(hip=(0, -.20, .12), hipR=(-8, 8, 0), spine=(-6, 6, 0), head=(14, -2, 0), RH=(-.70, 3.45, .40), C=(-.05, .70, .70), LF=(.06, 0, .66), LH=(.78, 2.55, .52))),
        (.80, dict(hip=(.04, -.28, .26), hipR=(14, 12, 0), spine=(18, 18, 0), head=(-22, -6, 0), RH=(-.34, 2.92, 1.16), C=(0, .05, 1), Rg=(1,), LH=(.98, 2.20, -.10), RF=(-.10, 0, -.34), Ry=(34, 10))), (.92, dict(hipR=(22, 14, 0), spine=(28, 22, 0), head=(-34, -8, 0), RH=(-.20, 2.55, 1.28), C=(.2, -.2, 1), Rg=(.3,))), (1.25, dict(hip=(.03, -.26, .20), hipR=(12, 10, 0), spine=(16, 14, 0), head=(-20, -4, 0), RH=(-.42, 2.30, 1.10), C=(-.5, .8, .3), Rg=(1,), LH=(.60, 2.05, .62), Lg=(.8,))), (1.87, dict(hip=(.02, -.24, .16)))], 1.87)
def yank():       # dragged through the air by his own chain, face first
    def live(t): return dict(LF=(0, .07 * S(t, .6), 0), RF=(0, -.07 * S(t, .6), 0), hipR=(0, 0, 3 * S(t, .6)), head=(3 * S(t, .3), 0, 0))
    return bake([(0, R(hip=(0, -.35, .10), hipR=(0, 56, 0), spine=(0, 14, 0), head=(0, -46, 0), RH=(-.12, 2.35, 2.42), C=(-.9, .3, 0), LH=(.16, 2.12, 2.18), LD=(-.9, .3, 0), Lg=(1,), LF=(-.10, 1.30, -1.55), RF=(.10, 1.10, -1.42), Ly=(74, 0), Ry=(78, 0)))], .6, True, live)
def surge():      # he draws the sea up like a cloth from a table, slowly, both hands, and throws it at you. 2.4
    return bake([(0, READY), (.50, R(hip=(0, -.44, .06), hipR=(0, 16, 0), spine=(0, 26, 0), head=(0, -12, 0), RH=(-.96, 1.60, .70), C=(-.45, -.35, .82), E=(1, .3, 0), LH=(.82, 1.32, .92), LD=(-.8, 0, .6), Lg=(-.2,), LF=(.14, 0, .30), RF=(-.14, 0, -.18))), (.80, dict(hip=(0, -.46, .05), Lg=(1,))),
        (2.05, dict(hip=(0, .0, -.10), hipR=(0, -5, 0), spine=(0, -22, 0), head=(0, 6, 0), RH=(-1.00, 3.70, .30), C=(-.30, .92, .20), E=(1, .3, 0), LH=(.88, 3.75, .34), LD=(-.6, .7, .3), Lg=(1,), Re=(-1, .1, -.2), Le=(1, .1, -.2))), (2.24, dict(hip=(0, .01, -.13), spine=(0, -26, 0), RH=(-.98, 3.74, .16), C=(-.26, .86, -.42), LH=(.86, 3.80, .18))),
        (2.40, dict(hip=(0, -.32, .28), hipR=(0, 16, 0), spine=(0, 26, 0), head=(0, -18, 0), RH=(-.62, 2.42, 1.22), C=(-.12, -.10, .98), LH=(.62, 2.32, 1.20), LD=(-.7, .5, .3), Lg=(-1,), LF=(.10, 0, .72), Ry=(26, 14))), (2.95, dict(hip=(0, -.29, .26), spine=(0, 22, 0), RH=(-.64, 2.36, 1.18), LH=(.64, 2.26, 1.14))), (3.67, READY)], 3.67)
def crew():       # "Dinner!": he stands the anchor up and knocks on the floor three times: .53, .93, 1.33
    U = dict(RH=(-.84, 2.40, .52), C=(-.03, 1, .04), E=(1, 0, 0), gp=(.12,), Re=(-1, .0, -.5)); D = dict(RH=(-.84, 1.90, .50), hip=(0, -.20, .03), spine=(-4, 10, 0), head=(6, 2, 0)); H_ = dict(LH=(.95, 3.30, .55), LD=(-.2, .5, -.8), LB=(-.2, .3, -1), Lg=(-1,))
    return bake([(0, READY), (.34, R(hip=(0, -.03, 0), hipR=(-8, -2, 0), spine=(-8, -6, 0), head=(14, 4, 0), **U, LH=(.86, 2.70, .70), Lg=(-.6,), LD=(-.4, .7, .4))), (.44, dict(U, **H_)), (.53, D), (.58, D), (.76, dict(U, hip=(0, -.04, 0), spine=(-8, -5, 0), head=(-14, 6, 0))), (.93, D), (.98, D), (1.16, dict(U, hip=(0, -.04, 0), spine=(-8, -5, 0), head=(18, 6, 0))), (1.33, D), (1.42, dict(D, **H_)), (1.9, READY)], 1.9)
ORDERS = (1.8, 3.3, 4.8)
def broadside():  # the anchor stands beside him, his arm gives the order to fire, three times
    A = dict(hip=(0, -.01, -.02), hipR=(6, -2, 0), spine=(8, -8, 0), head=(-8, -4, 0), LH=(.62, 4.05, .30), LD=(-.2, .1, -1), LB=(1, .1, .2), Lg=(-1,), Le=(1, .1, .3)); B = dict(hip=(.02, -.18, .18), hipR=(10, 7, 0), spine=(14, 11, 0), head=(-16, -8, 0), LH=(.52, 2.75, 1.42), LD=(-1, .1, .1), LB=(0, 1, .1), Lg=(-1,), Le=(1, -.2, -.4))
    k = [(0, READY), (.45, dict(STAND, RH=(-1.0, 2.75, .52), C=(-.2, 1, .1), flip=(.55,))), (.75, dict(STAND, LH=(.86, 2.5, .60))), (1.35, dict(STAND, **A))]
    for t in ORDERS: k += [(t - .13, A), (t, B), (t + .12, B), (t + .45, dict(B, hip=(.01, -.12, .12))), (t + .95, A)]
    k = [q for q in k if q[0] <= 5.3] + [(5.35, dict(STAND, LH=(.70, 2.4, .7), Lg=(0,))), (5.75, dict(READY, RH=(-.95, 2.9, .5), C=(-.2, 1, .0), flip=(.3,))), (6.05, READY)]; return bake(sorted(k, key=lambda q: q[0]), 6.05)
def salute():     # hand to his brow, the anchor beside him: this is the picture the owner drew him in
    A = dict(STAND, LH=(.40, 3.52, .46), LD=(-.75, -.1, -.6), LB=(.55, .75, .45), Lg=(-1,), Le=(1, .1, .35), spine=(0, -8, 0), head=(0, -2, 0))
    return bake([(0, READY), (.30, dict(STAND, RH=(-1.0, 2.72, .52), C=(-.2, 1, .1), flip=(.6,), LH=(.9, 2.5, .6))), (.55, A), (2.45, A), (2.65, dict(LH=(.86, 2.9, .72), Lg=(-.4,))), (2.78, dict(STAND, RH=(-1.0, 2.8, .5), flip=(.5,))), (3.1, READY)], 3.1, False, lambda t: dict(head=(1.2 * S(t, 1.6), 0, 0), spine=(0, .8 * S(t, 2), 0)))
def roar():       # not a roar: he lifts the anchor high, spreads his arm like a host, and shouts. 1.0
    A = dict(hip=(0, .0, .04), hipR=(0, -4, 0), spine=(0, -22, 0), head=(0, -4, 0), RH=(-1.05, 3.72, .35), C=(-.42, .90, -.10), E=(1, 0, 0), LH=(1.28, 3.10, .42), LD=(.1, .8, .6), LB=(.1, -.6, -.8), Lg=(-1,), Re=(-1, .1, -.3), Le=(1, -.2, -.6), LF=(.12, 0, .28), RF=(-.14, 0, -.16))
    return bake([(0, READY), (.45, R(hip=(0, -.34, .02), hipR=(0, 12, 0), spine=(0, 22, 0), head=(0, 14, 0), RH=(-.80, 2.12, .72), C=(-.45, .20, -.87), LH=(.38, 2.40, .84), Lg=(1,))), (.92, A), (1.95, A), (2.8, READY)], 2.8, False, lambda t: dict(head=(6 * S(t, .9) * (.9 < t < 1.95), 0, 2 * S(t, .21) * (.9 < t < 1.95)), spine=(0, 1.2 * S(t, .17) * (.9 < t < 1.95), 0)))
def stunned():    # he leans on his anchor and holds his head
    def live(t): return dict(hip=(.10 * S(t, 2), .03 * S(t, 1), 0), hipR=(0, 0, 4 * S(t, 2)), spine=(4 * S(t, 2, .2), 3 * S(t, 1), 5 * S(t, 2, -.05)), head=(8 * S(t, 2, .3), 4 * S(t, 1, .1), 9 * S(t, 2, -.12)))
    return bake([(0, R(hip=(-.12, -.30, .06), hipR=(-6, 12, 0), spine=(-8, 24, 0), head=(10, 14, 0), RH=(-.78, 2.30, .92), C=(-.05, 1, -.16), flip=(1,), gp=(-.235,), LH=(.24, 3.02, .92), LD=(-.8, .3, -.5), LB=(.2, .4, .9), Lg=(-.3,), Le=(1, -.3, .2), LF=(.10, 0, .22), RF=(-.06, 0, -.26), Ry=(10, 20)))], 2, True, live)
# ---- at his table. The seat is SEAT meters high (js/data/captainNew.js holds the same number). His left hand lies on his knee, his right one on the anchor that leans at his chair
SEAT = .98; HIP = -(2.23 - SEAT - .28)
SITS = dict(hip=(0, HIP, 0), hipR=(0, -4, 0), spine=(0, 9, 0), head=(0, 12, 0), RH=(-1.04, 1.86, .62), C=(.05, 1, -.10), E=(.2, 0, 1), flip=(1,), gp=(-.115,), LH=(.46, 1.50, .74), LD=(-1, .1, .35), LB=(.1, 1, .1), Lg=(-.1,), two=(0,), LF=(.10, 0, .84), RF=(-.10, 0, .74), Ly=(0, 10), Ry=(0, 12), Re=(-1, -.4, -.5), Le=(1, -.2, -.5), sh=(0,), Rg=(1,), at=(-.45,))
def sit(): return bake([(0, SITS)], 4, True, lambda t: dict(spine=(0, 1.6 * S(t, 4), 0), head=(3 * S(t, 4, .1), 1.6 * S(t, 4, .3), 0), LH=(0, .003 * S(t, 4), 0)), 3)
def getup():      # he hears you, leans on his knee, rises, and stands as in the picture. 1.7
    return bake([(0, SITS), (.45, dict(SITS, spine=(0, 20, 0), hipR=(0, 10, 0), head=(0, -4, 0), hip=(0, HIP - .01, .10), LF=(.10, 0, .60), RF=(-.10, 0, .46), Ly=(8, 10), Ry=(14, 12))), (.95, dict(hip=(0, -.62, .30), hipR=(0, 20, 0), spine=(0, 24, 0), head=(0, -10, 0), LH=(.44, 1.62, .92), RH=(-1.02, 2.02, .60), gp=(-.165,))), (1.40, dict(STAND, hip=(0, -.10, .22), hipR=(0, 4, 0), spine=(0, 4, 0), LF=(.06, 0, .34), RF=(-.06, 0, .24), LH=(.70, 2.0, .60))), (1.7, dict(STAND, LF=(.04, 0, .30), RF=(-.04, 0, .20), hip=(0, -.02, .22)))], 1.7)
def stroll():     # how he comes over to you: the anchor in his hand like a cane, set down with every other step
    T = 1.3; st = .60
    def live(t):
        u = t / T; c = np.cos(2 * np.pi * u); lift = max(0, np.sin(2 * np.pi * (u - .02))); o = dict(hip=(.05 * S(t, T, .02), .040 * np.cos(4 * np.pi * u) - .05, .02), hipR=(7 * c, 1, 2 * S(t, T, .02)), spine=(-10 * c, 2, -2.5 * S(t, T, .02)), head=(3 * c, 2, 0), RH=(-.04, .16 * lift, .50 * c * -1 + .05), C=(-.02, 0, .30 * c), LH=(.02, .04 * abs(c), -.36 * c + .04))
        for k, p in (('L', 0), ('R', .5)):
            a = (u + p) % 1; z0 = STAND[k + 'F'][2]
            if a < st: q = a / st; o[k + 'F'] = (0, 0, -z0 + STEP - 2 * STEP * q); o[k + 'y'] = (-18 * max(0, 1 - q / .13) + 36 * max(0, (q - .70) / .30) ** 1.5, -3)
            else: q = (a - st) / (1 - st); e = q * q * (3 - 2 * q); o[k + 'F'] = (0, .18 * np.sin(np.pi * q) ** .9, -z0 - STEP + 2 * STEP * e); o[k + 'y'] = (36 * (1 - q) ** 1.3 - 18 * q ** 2.4, -3)
        return o
    return bake([(0, STAND)], T, True, live)
def bow():        # his end: he pulls himself together, a hand on his heart, and bows like a host who sees his last guest out. Stays down
    H_ = dict(LH=(.16, 2.62, .62), LD=(-.8, .55, -.1), LB=(.1, .2, 1), Lg=(-.8,), Le=(1, -.5, .1))
    return bake([(0, R(hip=(-.12, -.30, .06), hipR=(-6, 12, 0), spine=(-8, 24, 0), head=(10, 14, 0), RH=(-.78, 2.30, .92), C=(-.05, 1, -.16), flip=(1,), gp=(-.235,), LH=(.24, 3.02, .92), LD=(-.8, .3, -.5), LB=(.2, .4, .9), Lg=(-.3,), LF=(.10, 0, .22), RF=(-.06, 0, -.26))), (.8, dict(STAND, LH=(.6, 2.5, .8), Lg=(0,))), (1.25, dict(STAND, spine=(0, -5, 0), **H_)), (1.75, dict(STAND, spine=(0, -5, 0), **H_)),
        (2.6, dict(STAND, hip=(0, -.10, -.22), hipR=(0, 24, 0), spine=(0, 29, 0), head=(0, 14, 0), RH=(-1.06, 2.20, .56), LH=(.16, 2.02, 1.10), LD=(-.8, .3, -.4), LB=(.1, -.5, .8), Lg=(-.8,), RF=(-.02, 0, -.30), Ry=(12, 16))), (4.2, dict(hipR=(0, 26, 0), spine=(0, 32, 0), head=(0, 19, 0)))], 4.2, False, None, 3)

ALL = dict(idle=idle, walk=walk, stunned=stunned, sweep=sweep, sweepback=sweepBack, chop=chop, chopdown=chopdown, pull=pull, turn=turn, leap=leap, throw=throw, yank=yank, surge=surge, crew=crew, broadside=broadside, salute=salute, roar=roar, sit=sit, getup=getup, stroll=stroll, bow=bow)
