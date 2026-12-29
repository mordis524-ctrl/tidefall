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
    # his weight goes from one leg to the other, the anchor rides on his shoulder, his free hand has no patience left
    def live(t): b = S(t, 2, .1); tap = max(0, S(t, 4, -.10)) * S(t, .5); return dict(hip=(.055 * S(t, 4), .020 * b - .012 * abs(S(t, 4)), .015 * S(t, 4, .2)), hipR=(3.2 * S(t, 4, -.04), .6 * b, 2.6 * S(t, 4)), spine=(-3.0 * S(t, 4, -.10), 2.6 * b, -3.4 * S(t, 4, -.06)), head=(8 * S(t, 4, .12), 2.2 * S(t, 2, .45), 3.4 * S(t, 4, .04)), RH=(.012 * S(t, 4, -.1), .040 * S(t, 2, .02), .02 * S(t, 4, -.1)), C=(.035 * S(t, 4, -.14), .04 * S(t, 2, -.08), 0), LH=(.03 * S(t, 4, -.1), .040 * S(t, 2, .16), .05 * S(t, 4, -.1)), Lg=(.10 * S(t, 4) + .28 * tap,), LD=(.05 * S(t, 4), 0, 0))
    return bake([(0, READY)], 4, True, live, 3)
STEP, SPEED = .72, 2 * .72 / (.60 * 1.3)            # half a step in meters; the ground his walk covers in a second (sculpt.stride)
def walk():
    T = 1.3; st = .60
    def live(t):
        u = t / T; c = np.cos(2 * np.pi * u); o = dict(hip=(.075 * S(t, T, .02), .052 * np.cos(4 * np.pi * u) - .06, .05), hipR=(8 + 12 * c, 4, 4.5 * S(t, T, .02)), spine=(2 - 20 * np.cos(2 * np.pi * (u - .04)), 6 + 2.4 * S(t, T / 2), -5.5 * S(t, T, .0)), head=(-10 + 9 * np.cos(2 * np.pi * (u - .04)), -2 + 2.2 * S(t, T / 2, .3), 3 * S(t, T, -.06)), RH=(.02 * S(t, T), .055 * S(t, T / 2, -.06), -.07 * c), C=(.06 * S(t, T, -.1), .09 * S(t, T / 2, -.14), 0), LH=(.03, .10 * abs(np.cos(2 * np.pi * (u - .06))), -.56 * np.cos(2 * np.pi * (u - .06)) - .10))
        for k, p in (('L', 0), ('R', .5)):
            a = (u + p) % 1; s = 1 if k == 'L' else -1; z0, x0 = READY[k + 'F'][2], READY[k + 'F'][0]
            if a < st: q = a / st; o[k + 'F'] = (-x0 - .05 * s, 0, -z0 + STEP - 2 * STEP * q); o[k + 'y'] = (-18 * max(0, 1 - q / .13) + 36 * max(0, (q - .70) / .30) ** 1.5, -6)
            else: q = (a - st) / (1 - st); e = q * q * (3 - 2 * q); o[k + 'F'] = (-x0 - .05 * s, .20 * np.sin(np.pi * q) ** .9, -z0 - STEP + 2 * STEP * e); o[k + 'y'] = (36 * (1 - q) ** 1.3 - 18 * q ** 2.4, -6)
        return o
    return bake([(0, READY)], T, True, live)

def sweep():      # from his right to his left at chest height. A dip, his weight goes back, a step, then hips, chest, arm, anchor, one after the other, and it carries him on. Lands at .78
    return bake([(0, READY), (.20, R(hip=(.05, -.10, .08), hipR=(2, 6, 2), spine=(6, 8, 0), head=(2, 0, 0), RH=(-.72, 2.58, .74), C=(-.22, .80, -.56), LH=(.62, 2.30, .62))),
        (.50, dict(hip=(-.15, -.22, -.20), hipR=(-44, 2, -4), spine=(-46, -4, -4), head=(74, 4, 2), RH=(-1.02, 2.86, -.46), C=(-.30, .42, -.86), E=(.2, 1, 0), LH=(.28, 2.62, .96), LD=(-.5, .5, .5), Lg=(-.5,), LF=(.02, .16, .10), Ly=(18, 6), RF=(-.12, 0, -.26), Ry=(0, 30))),
        (.64, dict(hip=(-.02, -.30, .12), hipR=(-16, 8, 2), spine=(-34, 8, 0), head=(44, 0, 0), RH=(-1.00, 2.52, .26), C=(-.86, -.02, -.50), E=(.3, .4, .5), LF=(.06, .0, .62), Ly=(-6, 8))),
        (.78, dict(hip=(.06, -.32, .28), hipR=(14, 12, 2), spine=(14, 13, 0), head=(-12, -4, 0), RH=(-.36, 2.32, 1.06), C=(-.20, -.18, .96), E=(.98, .05, .15), LH=(1.02, 2.30, -.06), Lg=(.3,), Ly=(0, 8), Ry=(24, 22))),
        (.90, dict(hip=(.12, -.28, .30), hipR=(34, 9, 3), spine=(42, 12, 2), head=(-50, -4, 0), RH=(.42, 2.36, .88), C=(.90, -.04, .42), E=(.5, .1, -.86), LH=(1.10, 2.10, -.38))),
        (1.08, dict(hip=(.14, -.20, .26), hipR=(44, 4, 4), spine=(60, 4, 4), head=(-72, 0, 0), RH=(.56, 2.78, .42), C=(.66, .46, -.60), E=(-.2, .6, -.7), RF=(-.08, .03, -.02), Ry=(42, 10))),
        (1.26, dict(hip=(.12, -.24, .24), hipR=(40, 6, 3), spine=(54, 8, 2), head=(-64, 2, 0), RH=(.48, 2.70, .52), C=(.60, .56, -.56), RF=(-.08, 0, .10), Ry=(8, 12))),
        (1.55, dict(hip=(.04, -.14, .16), hipR=(12, 2, 0), spine=(16, 0, 0), head=(-14, 2, 0), RH=(-.24, 3.10, .74), C=(-.02, .94, -.34), E=(1, 0, 0), LH=(.80, 2.20, .34))), (1.95, READY)], 1.95)
def sweepBack():  # and back again, from his left, with both hands. Starts wound up. Lands at .57
    W_ = R(hip=(.08, -.20, .12), hipR=(36, 6, 0), spine=(50, 8, 0), head=(-56, 0, 0), RH=(.42, 2.50, .70), C=(.93, .24, -.26), E=(-.2, .3, -.9), LF=(.05, 0, .45), RF=(-.08, 0, -.26), Ry=(16, 14), two=(1,), at=(-.42,), LH=(.8, 2.4, .5))
    return bake([(0, W_), (.34, dict(hipR=(42, 4, 0), spine=(56, 4, 0), head=(-64, 0, 0), RH=(.44, 2.62, .52), C=(.72, .40, -.58))), (.49, dict(hip=(.0, -.24, .14), hipR=(18, 10, 0), spine=(18, 14, 0), head=(-20, 0, 0), RH=(.36, 2.34, .92), C=(.92, -.10, .38), E=(-.4, 0, .9), RF=(-.06, .06, .10), Ry=(10, 14))),
        (.57, dict(hipR=(-6, 11, 0), spine=(-8, 15, 0), head=(8, 0, 0), RH=(.02, 2.26, 1.05), C=(.14, -.18, .97), E=(-.98, 0, .15), RF=(-.06, 0, .36), Ry=(0, 10), two=(1,))), (.70, dict(hip=(-.06, -.22, .18), hipR=(-24, 9, 0), spine=(-34, 10, 0), head=(40, 0, 0), RH=(-.62, 2.36, .86), C=(-.88, -.04, .46), E=(-.45, 0, -.88), two=(.0,), LH=(.70, 2.3, .62))),
        (.90, dict(hipR=(-28, 6, 0), spine=(-40, 6, 0), head=(50, 0, 0), RH=(-.92, 2.56, .36), C=(-.86, .34, -.36), E=(.3, .8, -.5))), (1.05, dict(RF=(-.06, 0, .36))), (1.45, READY)], 1.45)
CHOPPED = dict(hip=(0, -.56, .34), hipR=(0, 26, 0), spine=(0, 36, 0), head=(0, -24, 0), RH=(-.14, 1.30, 1.38), C=(.02, -.60, .80), E=(1, 0, 0), LF=(.06, 0, .78), RF=(-.10, 0, -.36), Ry=(32, 14), two=(1,), at=(-.42,), Re=(-1, -.1, -.4), Le=(1, -.1, -.4))
def chop():       # the anchor swings down past his side, around behind him and up, he rises after it onto his toes, hangs there, and comes down with all of it. Lands at 1.15
    return bake([(0, READY), (.26, R(hip=(-.04, -.30, .04), hipR=(-18, 14, -2), spine=(-16, 18, -4), head=(26, -14, 0), RH=(-.92, 2.06, .46), C=(-.42, .10, -.90), LH=(.52, 2.10, .92), Lg=(.4,), Ry=(6, 20))),
        (.52, dict(hip=(-.02, -.12, -.12), hipR=(-12, -2, 0), spine=(-14, -8, 0), head=(24, 2, 0), RH=(-.86, 3.05, -.10), C=(-.16, -.20, -.97), two=(.25,), LH=(.30, 3.10, .74), Re=(-1, .2, .3), Le=(1, .1, .2))),
        (.80, dict(hip=(0, .10, -.16), hipR=(0, -10, 0), spine=(0, -28, 0), head=(0, 18, 0), RH=(-.24, 3.98, -.02), C=(.03, .30, -.95), E=(1, 0, 0), two=(1,), at=(-.42,), Re=(-1, .2, .5), Le=(1, .2, .5), LF=(.04, .22, .26), Ly=(26, 4), RF=(-.06, .0, -.16), Ry=(20, 18))),
        (.93, dict(hip=(0, .12, -.15), spine=(0, -32, 0), head=(0, 22, 0), RH=(-.23, 4.02, -.08), C=(.03, .16, -.99), LF=(.04, .27, .32))),
        (1.05, dict(hip=(0, -.14, .16), hipR=(0, 12, 0), spine=(0, 0, 0), head=(0, 0, 0), RH=(-.18, 3.36, .96), C=(.02, .78, .60), LF=(.06, .03, .72), Ly=(-8, 6), E=(1, .02, 0))),
        (1.15, dict(CHOPPED, Ly=(0, 8))), (1.21, dict(hip=(0, -.48, .30), hipR=(0, 22, 0), spine=(0, 29, 0), head=(0, -14, 0))), (1.31, dict(hip=(0, -.58, .33), hipR=(0, 27, 0), spine=(0, 37, 0), head=(0, -25, 0))), (1.7, dict(CHOPPED))], 1.7)
def pull():       # the anchor is stuck in the floor: three heaves, it comes free at 1.8
    def live(t): k = max(0, S(t, 1.12)) ** 1.5 * (t < 1.70); return dict(hip=(0, .06 * k, -.14 * k), spine=(3 * S(t, .17) * k, -18 * k, 0), head=(0, 12 * k, 5 * S(t, .15) * k), RH=(.008 * S(t, .1) * k, .01 * k, -.02 * k))
    C_ = dict(CHOPPED); return bake([(0, dict(READY, **C_)), (1.70, dict(C_, hip=(0, -.46, .16), spine=(0, 26, 0))), (1.88, dict(hip=(0, -.10, -.16), hipR=(0, -6, 0), spine=(0, -14, 0), head=(0, 8, 0), RH=(-.24, 2.85, .82), C=(0, .62, .78), two=(1,), RF=(-.10, 0, -.42), Ry=(0, 18))), (2.12, dict(RH=(-.50, 2.95, .55), C=(-.06, .96, .10), two=(0,), LH=(.62, 2.35, .62), LF=(.06, 0, .50))), (2.6, READY)], 2.6, False, live)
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
    return bake([(0, READY), (.30, dict(STAND, RH=(-1.0, 2.72, .52), C=(-.2, 1, .1), flip=(.6,), LH=(.9, 2.5, .6))), (.55, A), (2.45, A), (2.65, dict(LH=(.86, 2.9, .72), Lg=(-.4,))), (2.78, dict(STAND, RH=(-1.0, 2.8, .5), flip=(.5,))), (3.1, READY)], 3.1, False, lambda t: dict(head=(1.2 * S(t, 1.6), 0, 0), spine=(0, .8 * S(t, 2), 0)), still=True)
def roar():       # not a roar: he lifts the anchor high, spreads his arm like a host, and shouts. 1.0
    A = dict(hip=(0, .0, .04), hipR=(0, -4, 0), spine=(0, -22, 0), head=(0, -4, 0), RH=(-1.05, 3.72, .35), C=(-.42, .90, -.10), E=(1, 0, 0), LH=(1.28, 3.10, .42), LD=(.1, .8, .6), LB=(.1, -.6, -.8), Lg=(-1,), Re=(-1, .1, -.3), Le=(1, -.2, -.6), LF=(.12, 0, .28), RF=(-.14, 0, -.16))
    return bake([(0, READY), (.45, R(hip=(0, -.34, .02), hipR=(0, 12, 0), spine=(0, 22, 0), head=(0, 14, 0), RH=(-.80, 2.12, .72), C=(-.45, .20, -.87), LH=(.38, 2.40, .84), Lg=(1,))), (.92, A), (1.95, A), (2.8, READY)], 2.8, False, lambda t: dict(head=(6 * S(t, .9) * (.9 < t < 1.95), 0, 2 * S(t, .21) * (.9 < t < 1.95)), spine=(0, 1.2 * S(t, .17) * (.9 < t < 1.95), 0)))
def stunned():    # he leans on his anchor and holds his head
    def live(t): return dict(hip=(.10 * S(t, 2), .03 * S(t, 1), 0), hipR=(0, 0, 4 * S(t, 2)), spine=(4 * S(t, 2, .2), 3 * S(t, 1), 5 * S(t, 2, -.05)), head=(8 * S(t, 2, .3), 4 * S(t, 1, .1), 9 * S(t, 2, -.12)))
    return bake([(0, R(hip=(-.12, -.30, .06), hipR=(-6, 12, 0), spine=(-8, 24, 0), head=(10, 14, 0), RH=(-.78, 2.30, .92), C=(-.05, 1, -.16), flip=(1,), gp=(-.235,), LH=(.24, 3.02, .92), LD=(-.8, .3, -.5), LB=(.2, .4, .9), Lg=(-.3,), Le=(1, -.3, .2), LF=(.10, 0, .22), RF=(-.06, 0, -.26), Ry=(10, 20)))], 2, True, live)
# ---- HIS OWN FIGHT (js/boss/captainOwn.js). The seconds below are also in js/data/captainOwn.js and NEW_BOSS.captain
def cloth():      # Tablecloth Pull: he bends down to the edge of the water, takes hold of it, leans back until it is taut, and whips it off the floor over his shoulder. Lands at 1.60
    LOW = dict(hip=(.05, -.62, .16), hipR=(-14, 30, 2), spine=(-10, 40, 4), head=(16, -34, 0), RH=(-1.12, 2.12, -.18), C=(-.55, .30, -.78), E=(.3, 1, 0), LH=(.46, .74, 1.12), LD=(-.92, -.10, .30), LB=(.05, .9, .35), Lg=(-.5,), LF=(.10, 0, .60), RF=(-.16, 0, -.34), Ry=(34, 22), Le=(1, -.1, .1))
    return bake([(0, READY), (.24, R(hip=(0, .0, -.04), spine=(-4, -8, 0), hipR=(-4, -2, 0), LH=(.92, 2.62, .62), LD=(-.6, .3, .6), Lg=(-.8,))), (.72, LOW), (.90, dict(Lg=(1,))), (1.12, dict(hip=(.0, -.56, -.16), hipR=(-20, 14, 0), spine=(-20, 16, 0), head=(32, -10, 0), LH=(.36, 1.12, .98), RH=(-1.10, 2.30, -.24), LF=(.10, 0, .60), Ly=(-10, 8), RF=(-.18, 0, -.46), Ry=(6, 24))),
        (1.34, dict(hip=(.0, -.54, -.22), hipR=(-22, 12, 0), spine=(-22, 10, 0), LH=(.36, 1.24, .92))), (1.60, dict(hip=(.10, -.06, -.12), hipR=(26, -8, 2), spine=(34, -20, 4), head=(-40, 8, 0), LH=(1.02, 3.62, .10), LD=(-.3, .3, -.9), LB=(.2, -.9, .2), Lg=(1,), RH=(-1.05, 2.40, .52), C=(-.70, .40, .20), Ly=(0, 8), Le=(1, .2, -.4))),
        (1.76, dict(hip=(.14, -.02, -.10), hipR=(36, -8, 3), spine=(48, -22, 5), head=(-58, 8, 0), LH=(.98, 3.40, -.52), RH=(-.82, 2.55, .82), C=(-.60, .62, .30), RF=(-.10, .02, -.20), Ry=(36, 10))), (1.95, dict(hipR=(33, -5, 2), spine=(44, -16, 4), LH=(1.04, 3.20, -.46), Lg=(-.6,))),
        (2.30, dict(hip=(.05, -.10, .02), hipR=(8, 0, 0), spine=(10, -2, 0), head=(-10, 2, 0), LH=(1.05, 2.50, .22), RF=(-.06, 0, -.16), Ry=(0, 20))), (2.75, READY)], 2.75)
TURN = 1.20; WHIRL = 1.50          # seconds the anchor needs around the room; the first turn begins here, at his right side
def whirl():      # Chain Swing: a small circle over his head to get it going, then he lets the chain run out and leans against its pull, three times around
    W_ = dict(hip=(0, -.22, 0), hipR=(0, 2, 0), spine=(0, -4, 0), head=(0, 6, 0), RH=(-.42, 3.95, .10), C=(-.6, .75, 0), LH=(1.12, 2.70, .30), LD=(-.1, .6, .7), Lg=(-.6,), LF=(.20, 0, .26), RF=(-.22, 0, -.22), Ly=(0, 12), Ry=(0, 24), Re=(-1, .0, -.2))
    def live(t):
        k = min(1, max(0, (t - .55) / .5)); k = k * k * (3 - 2 * k); u = 2 * np.pi * ((t - WHIRL) / TURN if t > WHIRL else (t - WHIRL) / .62) - np.pi / 2; big = min(1, max(0, (t - WHIRL + .25) / .45)); s, c = np.sin(u), np.cos(u); r = .20 + .14 * big
        return dict(RH=(r * s * k, .03 * np.sin(2 * u) * k, r * c * k), C=(-.0 + s * k * .9, -.45 * big * k, c * k * .9), hip=(-.15 * s * k * big, -.05 * big, -.15 * c * k * big), hipR=(10 * np.sin(u - .5) * k, -8 * c * k * big, 8 * s * k * big), spine=(12 * np.sin(u - .8) * k, -9 * c * k * big, 9 * s * k * big), head=(-14 * np.sin(u - .8) * k, 8 * c * k * big, -8 * s * k * big), LH=(.10 * s * k, .16 * np.sin(u + 1) * k, .22 * c * k), Ly=(14 * max(0, s) * big * k, 0), Ry=(14 * max(0, -s) * big * k, 0))
    return bake([(0, READY), (.32, R(hip=(-.05, -.30, .02), hipR=(-20, 10, 0), spine=(-18, 14, 0), head=(28, 0, 0), RH=(-1.02, 2.20, .20), C=(-.80, -.10, -.60), LH=(.70, 2.4, .7))), (.75, W_), (WHIRL + 3 * TURN + .6, W_)], WHIRL + 3 * TURN + .6, False, live)
def caught():     # it comes home: the weight drags him a step to his right, it hits the floor beside him, and he hangs on it and pants
    P_ = dict(hip=(-.16, -.36, .10), hipR=(-16, 18, -4), spine=(-10, 26, -5), head=(12, 8, 0), RH=(-1.00, 2.20, .66), C=(-.10, 1, -.10), E=(1, 0, 0), flip=(1,), gp=(-.235,), LH=(.52, 1.92, .80), LD=(-.9, .1, .3), Lg=(.3,), LF=(.12, 0, .30), RF=(-.30, 0, -.10), Ly=(12, 8), Ry=(0, 26))
    pant = lambda t: (t > .7) * min(1, (t - .7) * 3); live = lambda t: dict(hip=(0, .035 * S(t, .74) * pant(t), 0), spine=(0, 5 * S(t, .74, .1) * pant(t), 0), head=(3 * S(t, 1.5) * pant(t), -5 * S(t, .74, -.05) * pant(t), 0), LH=(0, .04 * S(t, .74, .05) * pant(t), 0))
    return bake([(0, R(hip=(-.05, -.16, 0), RH=(-.95, 3.55, .10), C=(-.7, .65, -.2), LH=(1.1, 2.7, .3), LF=(.20, 0, .26), RF=(-.22, 0, -.22))), (.16, dict(hip=(-.22, -.20, -.02), hipR=(-26, 0, -8), spine=(-24, 2, -10), head=(34, 0, 6), RH=(-1.30, 3.20, -.20), C=(-.8, .5, -.4), LF=(.20, .08, .26), Ly=(30, 8), RF=(-.34, 0, -.10), flip=(.35,))), (.42, dict(P_, hip=(-.20, -.44, .10), spine=(-10, 32, -5))), (.56, P_), (2.05, P_), (2.55, READY)], 2.55, False, live)
def pinch():      # Lights Out: a little candle in front of his face, two fingers, and it is dark. Lands at 1.10
    H_ = dict(LH=(.30, 3.02, .98), LD=(-.72, .55, .25), LB=(.35, .35, .55), Lg=(-.3,), Le=(1, -.6, .2)); return bake([(0, READY), (.40, R(hip=(.03, -.03, -.04), hipR=(-10, -2, 0), spine=(-12, -4, 0), head=(18, 6, 4), LH=(.80, 2.95, .72), LD=(-.5, .75, .2), Lg=(-.8,))),
        (.82, dict(hip=(.0, -.05, .04), hipR=(-6, 3, 0), spine=(-6, 8, 0), head=(8, 6, -4), **H_)), (1.0, dict(LH=(.27, 3.05, .96), Lp=(.25,))), (1.10, dict(Lp=(1,), LH=(.25, 3.02, .95), head=(8, 10, -4))), (1.55, dict(Lp=(1,), LH=(.25, 3.00, .94), spine=(-6, 10, 0))), (2.0, dict(READY, Lp=(0,)))], 2.0, loose=False)
def rush():       # through the dark: long low strides, the anchor dragged behind him
    T = .56
    def live(t):
        u = t / T; c = np.cos(2 * np.pi * u); o = dict(hip=(.03 * S(t, T), .07 * np.cos(4 * np.pi * u + .8), 0), hipR=(14 * c, 0, 0), spine=(-18 * c, 0, 0), head=(6 * c, 0, 0), LH=(0, .1 * abs(c), -.55 * c), RH=(0, .03 * S(t, T / 2), .05 * c), C=(.05 * S(t, T), .04 * S(t, T / 2), 0))
        for k, p in (('L', 0), ('R', .5)): a = 2 * np.pi * (u + p); o[k + 'F'] = (0, .30 * max(0, -np.sin(a)) , .95 * np.cos(a)); o[k + 'y'] = (50 * max(0, -np.sin(a + .6)), 0)
        return o
    return bake([(0, R(hip=(0, -.38, .10), hipR=(0, 26, 0), spine=(-10, 20, 0), head=(6, -34, 0), RH=(-1.02, 2.10, -.42), C=(-.30, -.10, -.95), E=(.3, 1, 0), LH=(.62, 2.2, .72), LF=(.02, 0, 0), RF=(-.02, 0, 0), Ly=(6, 0), Ry=(6, 0)))], T, True, live)
FIRST, GAP = 1.35, .46             # Silverware: the first piece flies here, then one after the other
def silver():     # he lifts his hand and the drawer empties itself into the air; then a flick of two fingers for every piece
    U = R(hip=(.0, -.05, .02), hipR=(-10, -2, 0), spine=(-14, -8, 0), head=(22, 4, 0), LH=(1.10, 3.72, .55), LD=(-.65, .1, -.7), LB=(.2, .1, -1), Lg=(-1,), Le=(1, -.1, .3), LF=(.06, 0, .30), RF=(-.10, 0, -.20)); D = dict(hip=(.03, -.14, .14), hipR=(6, 6, 0), spine=(6, 8, 0), head=(-8, -4, 0), LH=(.40, 3.02, 1.30), LD=(-.95, .2, .1), LB=(0, 1, .25), Lg=(-.9,))
    k = [(0, READY), (.30, R(hip=(0, -.20, .04), spine=(4, 14, 0), LH=(.62, 1.75, .80), LD=(-.8, .3, .4), Lg=(.6,))), (.80, U)]
    for i in range(9): t = FIRST + i * GAP; k += [(t - .14, U), (t, D), (t + .10, dict(D, hip=(.03, -.12, .12)))]
    return bake(k + [(FIRST + 8 * GAP + .5, U), (FIRST + 8 * GAP + 1.1, READY)], FIRST + 8 * GAP + 1.1, loose=False)
ROWS = (3.0, 5.7, 8.4)             # The Thirty: a row sets off
def serve():      # his great moment. He knocks for silence, three times, spreads his arm over the hall, and sends one row after the other with a sweep of it
    c = [(0, READY)]; K = dict(RH=(-.84, 2.40, .52), C=(-.03, 1, .04), E=(1, 0, 0), gp=(.12,), Re=(-1, .0, -.5)); D = dict(RH=(-.84, 1.90, .50), hip=(0, -.24, .03), spine=(-4, 12, 0), head=(6, 0, 0)); L_ = dict(LH=(.86, 2.60, .66), LD=(-.4, .7, .4), Lg=(-.5,))
    A = dict(STAND, hip=(0, .0, -.02), hipR=(4, -4, 0), spine=(6, -14, 0), head=(-4, -2, 0), LH=(1.42, 3.05, .30), LD=(.05, .75, -.55), LB=(.0, -.6, -.75), Lg=(-1,), Le=(1, -.3, -.5)); W_ = dict(hip=(.0, .02, -.06), hipR=(16, -4, 0), spine=(24, -14, 0), head=(-22, -2, 0), LH=(1.30, 3.30, -.10)); F = dict(hip=(.02, -.16, .14), hipR=(-10, 6, 0), spine=(-18, 10, 0), head=(18, -6, 0), LH=(.34, 2.95, 1.30), LD=(-.35, .85, -.2), LB=(.8, .2, .5), Lg=(-1,), Le=(1, -.2, -.1))
    c += [(.34, R(hip=(0, -.02, 0), hipR=(-8, -2, 0), spine=(-8, -8, 0), head=(14, 4, 0), **K, **L_)), (.53, D), (.74, dict(K, hip=(0, -.03, 0), spine=(-8, -7, 0), head=(-14, 6, 0))), (.93, D), (1.14, dict(K, hip=(0, -.03, 0), spine=(-8, -7, 0), head=(18, 6, 0))), (1.33, D), (1.44, D), (2.0, A), (ROWS[0] - .5, A)]
    for t in ROWS: c += [(t - .22, W_), (t + .10, F), (t + .45, dict(F, LH=(.30, 2.80, 1.22), hip=(.02, -.12, .12))), (t + 1.1, A)]
    return bake(c + [(ROWS[2] + 1.6, A)], ROWS[2] + 1.6, loose=False)
# ---- at his table. The seat is SEAT meters high (js/data/captainNew.js holds the same number). His left hand lies on his knee, his right one on the anchor that leans at his chair
SEAT = .98; HIP = -(2.23 - SEAT - .28)
SITS = dict(hip=(0, HIP, 0), hipR=(0, -4, 0), spine=(0, 9, 0), head=(0, 12, 0), RH=(-1.04, 1.86, .62), C=(.05, 1, -.10), E=(.2, 0, 1), flip=(1,), gp=(-.115,), LH=(.46, 1.50, .74), LD=(-1, .1, .35), LB=(.1, 1, .1), Lg=(-.1,), two=(0,), LF=(.10, 0, .84), RF=(-.10, 0, .74), Ly=(0, 10), Ry=(0, 12), Re=(-1, -.4, -.5), Le=(1, -.2, -.5), sh=(0,), Rg=(1,), at=(-.45,))
def sit(): return bake([(0, SITS)], 4, True, lambda t: dict(spine=(0, 1.6 * S(t, 4), 0), head=(3 * S(t, 4, .1), 1.6 * S(t, 4, .3), 0), LH=(0, .003 * S(t, 4), 0)), 3, still=True)
def getup():      # he hears you, leans on his knee, rises, and stands as in the picture. 1.7
    return bake([(0, SITS), (.45, dict(SITS, spine=(0, 20, 0), hipR=(0, 10, 0), head=(0, -4, 0), hip=(0, HIP - .01, .10), LF=(.10, 0, .60), RF=(-.10, 0, .46), Ly=(8, 10), Ry=(14, 12))), (.95, dict(hip=(0, -.62, .30), hipR=(0, 20, 0), spine=(0, 24, 0), head=(0, -10, 0), LH=(.44, 1.62, .92), RH=(-1.02, 2.02, .60), gp=(-.165,))), (1.40, dict(STAND, hip=(0, -.10, .22), hipR=(0, 4, 0), spine=(0, 4, 0), LF=(.06, 0, .34), RF=(-.06, 0, .24), LH=(.70, 2.0, .60))), (1.7, dict(STAND, LF=(.04, 0, .30), RF=(-.04, 0, .20), hip=(0, -.02, .22)))], 1.7, still=True)
def stroll():     # how he comes over to you: the anchor in his hand like a cane, set down with every other step
    T = 1.3; st = .60
    def live(t):
        u = t / T; c = np.cos(2 * np.pi * u); lift = max(0, np.sin(2 * np.pi * (u - .02))); o = dict(hip=(.05 * S(t, T, .02), .040 * np.cos(4 * np.pi * u) - .05, .02), hipR=(7 * c, 1, 2 * S(t, T, .02)), spine=(-10 * c, 2, -2.5 * S(t, T, .02)), head=(3 * c, 2, 0), RH=(-.04, .16 * lift, .50 * c * -1 + .05), C=(-.02, 0, .30 * c), LH=(.02, .04 * abs(c), -.36 * c + .04))
        for k, p in (('L', 0), ('R', .5)):
            a = (u + p) % 1; z0 = STAND[k + 'F'][2]
            if a < st: q = a / st; o[k + 'F'] = (0, 0, -z0 + STEP - 2 * STEP * q); o[k + 'y'] = (-18 * max(0, 1 - q / .13) + 36 * max(0, (q - .70) / .30) ** 1.5, -3)
            else: q = (a - st) / (1 - st); e = q * q * (3 - 2 * q); o[k + 'F'] = (0, .18 * np.sin(np.pi * q) ** .9, -z0 - STEP + 2 * STEP * e); o[k + 'y'] = (36 * (1 - q) ** 1.3 - 18 * q ** 2.4, -3)
        return o
    return bake([(0, STAND)], T, True, live, still=True)
def farewell():   # his end (js/boss/acts/captainHost.js). He sinks to one knee on his anchor. They have come, all thirty. He looks up, gets to his feet, slowly, and holds his arm out over the hall: please, sit down. 7.4
    KNEE = dict(hip=(-.05, -.98, .02), hipR=(-6, 12, -2), spine=(-4, 28, -3), head=(6, 24, 0), RH=(-.66, 2.36, .84), C=(-.03, 1, -.12), E=(1, 0, 0), flip=(1,), gp=(-.265,), LH=(.56, 1.20, .86), LD=(-1, .05, .30), LB=(.10, 1, .15), Lg=(.0,), LF=(.10, 0, .52), RF=(-.06, 0, -.62), Ly=(0, 10), Ry=(58, 8), Re=(-1, -.2, -.5), Le=(1, -.1, -.5))
    UP = dict(STAND, hipR=(0, -1, 0), spine=(0, -7, 0), head=(0, -2, 0), LH=(.90, 1.90, .26), LD=(-.30, -.05, 1), LB=(1, 0, .2), Lg=(.15,)); OPEN = dict(UP, hip=(.02, -.02, 0), hipR=(8, 0, 0), spine=(12, -4, -2), head=(-6, 2, 3), LH=(1.58, 2.78, .63), LD=(.61, .12, -.79), LB=(.46, -.28, -.84), Lg=(-.40,), Le=(1, -.81, -.22))
    return bake([(0, R(hip=(-.10, -.18, -.10), hipR=(-10, -4, -4), spine=(-12, -12, -4), head=(12, -8, 0), RH=(-.86, 2.60, .52), C=(-.10, 1, -.10), flip=(1,), gp=(-.235,), LH=(1.05, 2.55, .30), Lg=(-.4,), LF=(.08, 0, .20), RF=(-.10, 0, -.36))), (.38, dict(hip=(-.14, -.40, -.02), hipR=(-12, 14, -4), spine=(-10, 26, -5), head=(8, 16, 0), RH=(-.76, 2.36, .72), LH=(.92, 1.80, .52))), (.95, dict(KNEE, hip=(-.05, -1.04, .04), spine=(-4, 34, -3))), (1.25, KNEE), (2.15, KNEE),
        (2.95, dict(hip=(-.05, -.94, .0), spine=(0, 12, -2), hipR=(-2, 8, -1), head=(4, -16, 2), Lg=(.1,))), (3.35, dict(head=(8, -18, 2), hip=(-.05, -.94, .0))), (4.10, dict(UP, hip=(-.02, -.40, .16), hipR=(0, 18, 0), spine=(0, 18, 0), head=(0, -20, 0), LH=(.60, 1.46, .82), LD=(-.9, .0, .5), LB=(.3, .9, .2), LF=(.08, 0, .46), RF=(-.05, .03, -.24), Ry=(30, 8), RH=(-.90, 2.26, .56), gp=(-.235,))),
        (4.85, dict(UP, LF=(.05, 0, .30), RF=(-.03, 0, .06))), (5.25, dict(UP, LF=(.05, 0, .30), RF=(-.03, 0, .06))), (6.05, dict(OPEN, LF=(.05, 0, .30), RF=(-.03, 0, .06))), (6.60, dict(spine=(12, 4, -2), head=(-4, 12, 3), hipR=(8, 5, 0))), (7.4, dict(spine=(12, 6, -2), head=(-4, 16, 3)))], 7.4, False, lambda t: dict(spine=(0, 1.6 * S(t, 1.5), 0), head=(0, -.8 * S(t, 1.5, -.1), 0)), 3)

ALL = dict(idle=idle, walk=walk, stunned=stunned, sweep=sweep, sweepback=sweepBack, chop=chop, pull=pull, throw=throw, yank=yank, surge=surge, crew=crew, broadside=broadside, salute=salute, roar=roar, sit=sit, getup=getup, stroll=stroll,
    cloth=cloth, whirl=whirl, caught=caught, pinch=pinch, rush=rush, silver=silver, serve=serve, farewell=farewell)
