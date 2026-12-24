"""How the Hush moves. Seconds are real seconds at normal speed; the blow of a clip lands at the second in js/data/hush.js (HUSH_BODY).
She is light, fast and quiet: long stillness, then one clean move, then stillness again. The words of a pose: ../boss/clips.py."""
import numpy as np, rig
from clips import bake
S = lambda t, per, ph=0: float(np.sin(2 * np.pi * (t / per + ph)))

# ready: tall, one hip out, the glaive upright beside her like a gate post, the great blade above her head; nothing crosses her body
READY = dict(hip=(.015, -.030, 0), hipR=(-16, 2, -3), spine=(8, 3, 4), head=(8, 4, 3), RH=(-.47, 1.06, .10), C=(-.34, .92, .20), edge=(-1, -.2, .5), LH=(.37, .93, .08), LD=(-.35, .05, .9), Lg=(.25,), two=(0,), at=(-.26,),
             LF=(-.01, 0, .09), RF=(-.02, 0, -.09), Ly=(0, 4), Ry=(0, 14), Re=(-1, -.2, -.7), Le=(.5, -.2, -1), up=(0,), wind=(0, 0, -.4), fan=(0,))
R = lambda **k: dict(READY, **k)

def idle():       # almost nothing: she listens. Now and then the head tips to one side, like a bird's
    def live(t): return dict(hip=(.006 * S(t, 4), .006 * S(t, 2, .1), 0), hipR=(1.2 * S(t, 4), 0, .8 * S(t, 4)), spine=(-1.2 * S(t, 4), 1.6 * S(t, 2, .2), -1 * S(t, 4)), RH=(0, .010 * S(t, 2, .3), 0), C=(.02 * S(t, 4), .03 * S(t, 2), 0), LH=(.01 * S(t, 4), .014 * S(t, 2, .25), .01 * S(t, 4)), Lg=(.10 * S(t, 4),), wind=(1.0 * S(t, 4), 0, .6 * S(t, 2)), fan=(2 + 2 * S(t, 2),))
    return bake([(0, READY), (1.3, dict(head=(8, 4, 3))), (1.62, dict(head=(-2, 2, -13))), (2.7, dict(head=(-3, 3, -14))), (3.1, dict(head=(8, 4, 3))), (4, READY)], 4, True, live)

def walk():       # she stalks: long steps on one line, the upper body hardly moves, the blade trails behind
    T = 1.2; st = .58; base = R(hip=(0, -.055, 0), hipR=(0, 6, 0), spine=(0, 9, 0), head=(0, -10, 0), C=(-.52, .16, -.84), edge=(0, -.6, 1), RH=(-.47, 1.03, -.02), LH=(.36, 1.06, .16), LF=(0, 0, 0), RF=(0, 0, 0), Ry=(0, 6))
    def live(t):
        u = t / T; o = dict(hip=(.018 * S(t, T, .02), .018 * np.cos(4 * np.pi * u) - .012, .02), hipR=(13 * np.cos(2 * np.pi * u), 0, 4 * S(t, T, .02)), spine=(-17 * np.cos(2 * np.pi * u), 1.5 * S(t, T / 2), -4 * S(t, T, .02)), head=(4 * np.cos(2 * np.pi * u), 0, 0),
                 RH=(-.01, .012 * S(t, T / 2), .02 - .05 * np.cos(2 * np.pi * u)), C=(.03 * S(t, T), .05 * S(t, T / 2), 0), LH=(.0, .03 + .02 * S(t, T / 2), .13 * np.cos(2 * np.pi * u) - .06), wind=(0, .3, -7), fan=(5 + 4 * S(t, T / 2),))
        for k, p in (('L', 0), ('R', .5)):
            a = (u + p) % 1; s = 1 if k == 'L' else -1
            if a < st: q = a / st; o[k + 'F'] = (-.085 * s, 0, .28 - .56 * q); o[k + 'y'] = (-10 * (1 - min(q / .14, 1)) + 36 * max(0, (q - .72) / .28) ** 1.4, 0)
            else: q = (a - st) / (1 - st); e = q * q * (3 - 2 * q); o[k + 'F'] = (-.085 * s + .03 * s * np.sin(np.pi * q), .13 * np.sin(np.pi * q) ** .9, -.28 + .56 * e); o[k + 'y'] = (36 * (1 - q) ** 1.2 - 10 * q ** 2, 0)
        return o
    return bake([(0, base)], T, True, live)

LEVEL = (0, -.12, 1)
def strike1():    # both hands, flat, from her right to her left
    return bake([(0, READY),
        (.22, R(hip=(-.03, -.09, -.05), hipR=(-46, 6, -2), spine=(-38, 6, 0), head=(58, 0, 0), RH=(-.40, 1.20, -.14), C=(-.62, .22, -.76), edge=(-1, 0, .5), two=(1,), LF=(0, 0, .16), RF=(-.02, 0, -.16), fan=(8,))),
        (.42, dict(hip=(-.03, -.10, -.06), hipR=(-52, 6, -2), spine=(-44, 6, 0), head=(66, 0, 0), RH=(-.38, 1.22, -.20), C=(-.55, .22, -.82))),
        (.50, dict(hip=(.0, -.13, .05), hipR=(-12, 10, 0), spine=(-10, 12, 0), head=(12, -4, 0), RH=(-.30, 1.10, .30), C=(-.86, .0, .52), edge=(.5, 0, 1))),
        (.55, dict(hipR=(16, 10, 2), spine=(18, 12, 0), head=(-18, -4, 0), RH=(-.06, 1.06, .44), C=(-.10, -.06, 1), edge=(1, 0, 0), LF=(0, 0, .30))),
        (.63, dict(hip=(.03, -.14, .10), hipR=(36, 8, 3), spine=(36, 10, 0), head=(-48, -4, 0), RH=(.18, 1.08, .36), C=(.86, .0, .50), edge=(.4, 0, -1), fan=(24,))),
        (.80, dict(hipR=(42, 6, 3), spine=(42, 8, 0), head=(-60, -2, 0), RH=(.24, 1.14, .24), C=(.95, .12, -.20), fan=(16,))),
        (1.15, R(LF=(-.01, 0, .20), fan=(0,)))], 1.15)

def strike2():    # she lets the blade carry her round once: a full turn, the feathers fly, and it comes through again
    return bake([(0, R(hip=(.03, -.13, .08), hipR=(40, 6, 3), spine=(40, 8, 0), head=(-50, 0, 0), RH=(.24, 1.14, .24), C=(.95, .12, -.20), edge=(-.2, 0, -1), two=(1,), LF=(0, 0, .24))),
        (.16, dict(hip=(.02, -.04, .06), hipR=(120, 0, 0), spine=(34, 4, 0), head=(10, 0, 0), RH=(.14, 1.20, -.34), C=(.30, .06, -.95), edge=(-1, 0, -.3), LF=(-.10, .05, .10), RF=(.12, .04, .02), Ly=(40, 0), Ry=(40, 0), fan=(34,))),
        (.32, dict(hip=(0, -.03, .06), hipR=(240, 0, 0), spine=(24, 4, 0), head=(20, 0, 0), RH=(-.36, 1.18, -.18), C=(-.88, .0, -.46), edge=(-.5, 0, 1), LF=(-.12, .06, -.02), RF=(.14, .05, .10), fan=(44,))),
        (.42, dict(hip=(0, -.12, .10), hipR=(332, 8, 0), spine=(-10, 12, 0), head=(12, -4, 0), RH=(-.32, 1.06, .28), C=(-.86, -.05, .50), edge=(.5, 0, 1), LF=(0, 0, .10), RF=(-.03, 0, .16), Ly=(0, 4), Ry=(0, 8), fan=(38,))),
        (.48, dict(hipR=(376, 10, 2), spine=(16, 14, 0), head=(-18, -4, 0), RH=(-.06, 1.0, .46), C=(-.05, -.10, 1), edge=(1, 0, 0), RF=(-.03, 0, .26))),
        (.56, dict(hip=(.02, -.16, .12), hipR=(396, 8, 3), spine=(34, 12, 0), head=(-48, -4, 0), RH=(.18, 1.0, .38), C=(.86, -.05, .50), edge=(.4, 0, -1), fan=(26,))),
        (.76, dict(hipR=(402, 6, 3), spine=(40, 8, 0), head=(-60, -2, 0), RH=(.24, 1.08, .26), C=(.97, .08, -.16), fan=(12,))),
        (1.2, R(hipR=(344, 2, -3), RF=(-.02, 0, .06), LF=(-.01, 0, .0), fan=(0,)))], 1.2)

def strike3():    # up on her toes, the glaive high behind her, and straight down
    return bake([(0, R(hipR=(30, 4, 0), spine=(30, 6, 0), head=(-40, 0, 0), RH=(.10, 1.2, .24), C=(.90, .2, -.1), two=(1,))),
        (.28, dict(hip=(0, .01, -.04), hipR=(-8, -8, 0), spine=(-6, -14, 0), head=(6, 6, 0), RH=(-.12, 1.72, .06), C=(.02, .72, -.70), edge=(0, .7, .7), two=(1,), at=(-.24,), Re=(-1, .3, .2), Le=(1, .3, .2), Ly=(18, 0), Ry=(26, 6), fan=(14,))),
        (.55, dict(hip=(0, .03, -.06), hipR=(-8, -10, 0), spine=(-6, -20, 0), RH=(-.11, 1.75, .02), C=(.02, .55, -.84), Ly=(24, 0), Ry=(30, 6))),
        (.65, dict(hip=(0, -.10, .06), hipR=(0, 10, 0), spine=(0, 14, 0), head=(0, -6, 0), RH=(-.08, 1.42, .40), C=(.0, .50, .86), edge=(0, -.8, .5), LF=(0, 0, .34), Ly=(0, 0), Ry=(20, 8), fan=(30,))),
        (.70, dict(hip=(0, -.27, .12), hipR=(0, 18, 0), spine=(0, 26, 0), head=(0, -20, 0), RH=(-.04, .82, .44), C=(0, -.50, .87), edge=(0, -1, -.4), Re=(-1, -.2, -.6), Le=(1, -.2, -.6), fan=(36,))),
        (1.0, dict(hip=(0, -.26, .12), hipR=(0, 18, 0), spine=(0, 25, 0), head=(0, -18, 0), RH=(-.04, .82, .44), C=(0, -.50, .87), two=(1,), fan=(6,))),
        (1.55, R(two=(0,)))], 1.55)

def cut():        # Q: low, the glaive drawn back along her hip, further and further; stillness; then she is on the other side and the blade is already out
    low = dict(hip=(-.02, -.22, -.06), hipR=(-46, 14, 0), spine=(-26, 14, 0), head=(66, -12, 0), RH=(-.32, .92, -.20), C=(-.18, .02, -1), edge=(-1, -.2, 0), two=(0,), LH=(-.20, 1.04, .34), LD=(-.6, .6, .3), Lg=(.1,), LF=(.0, 0, .30), RF=(-.06, 0, -.28), Ly=(0, 0), Ry=(30, 20), Re=(-1, .1, -.6), Le=(1, .2, .2))
    deep = dict(low, hip=(-.03, -.34, -.12), hipR=(-68, 22, 0), spine=(-36, 20, 0), head=(94, -18, 0), RH=(-.26, .90, -.32), C=(.10, .10, -1), LF=(.01, 0, .40), RF=(-.07, 0, -.38), Ry=(40, 22))
    return bake([(0, READY), (.55, R(**low, fan=(10,))), (.80, dict(low, fan=(4,))), (1.30, dict(deep, fan=(26,))), (1.50, dict(deep, hip=(-.03, -.355, -.13), hipR=(-71, 23, 0), fan=(30,))),
        (1.60, dict(hip=(0, -.30, .12), hipR=(6, 22, 0), spine=(8, 16, 0), head=(-8, -26, 0), RH=(-.24, 1.02, .42), C=(-.50, .06, .86), edge=(.9, -.2, .5), LH=(.44, 1.06, -.12), LD=(-.2, .5, -.8), LF=(.0, 0, .44), RF=(-.05, 0, -.42), Ry=(52, 8), fan=(38,))),
        (1.69, dict(hip=(0, -.31, .15), hipR=(34, 20, 2), spine=(34, 14, 0), head=(-50, -20, 0), RH=(.14, 1.06, .40), C=(.88, .10, .42), edge=(.4, 0, -1), LH=(.40, 1.10, -.22), Re=(-1, -.2, -.6), fan=(40,))),
        (1.90, dict(hipR=(40, 18, 2), spine=(38, 12, 0), head=(-58, -14, 0), RH=(.20, 1.12, .34), C=(.96, .22, .0), fan=(16,))),
        (2.55, dict(hip=(0, -.29, .14), hipR=(40, 18, 2), spine=(38, 12, 0), head=(-56, -10, 0), RH=(.20, 1.11, .34), C=(.96, .20, .02), fan=(3,))),
        (3.1, R())], 3.1)

HUSHED = dict(LH=(.035, 1.33, .30), LD=(-.25, .05, -1), Lg=(.0,), Le=(1, -.75, .1))      # the left hand upright before her chin, its edge to you: not a word. The mask stays in sight
def vanish():     # W: she puts a hand to her mask, sinks a little and is gone (the brain hides her at .62)
    return bake([(0, READY), (.34, R(hip=(.01, -.05, -.02), hipR=(-6, 0, 0), spine=(-4, 0, 0), head=(4, 10, -6), **HUSHED)), (.52, dict(hip=(.0, -.06, -.02))), (.70, dict(hip=(0, -.26, 0), hipR=(20, 14, 0), spine=(30, 20, 0), head=(-20, 10, 0), fan=(40,))), (1.2, R())], 1.2)

def reap():       # W: out of nothing, crouched, the blade behind her: one full circle, low over the ground
    coil = dict(hip=(0, -.24, 0), hipR=(-58, 14, 0), spine=(-36, 16, 0), head=(80, -12, 0), RH=(-.34, 1.0, -.24), C=(-.30, -.10, -.95), edge=(-1, 0, .3), two=(0,), LH=(-.10, 1.10, .36), LD=(-.8, .4, .2), LF=(0, 0, .24), RF=(-.05, 0, -.20), Ry=(20, 12))
    return bake([(0, R(**coil, fan=(34,))), (.30, dict(coil, hipR=(-40, 10, 0), hip=(0, -.12, 0), fan=(10,))), (.85, dict(coil, hipR=(-70, 18, 0), hip=(0, -.31, 0), fan=(24,))), (1.05, dict(coil, hipR=(-76, 18, 0), hip=(0, -.33, 0), fan=(28,))),
        (1.15, dict(hip=(0, -.20, .04), hipR=(40, 10, 0), spine=(10, 10, 0), head=(-10, -4, 0), RH=(-.18, 1.0, .46), C=(-.25, -.06, .96), edge=(1, 0, .3), LH=(.42, 1.12, -.10), LD=(0, .4, -.9), LF=(-.02, .03, .10), RF=(.02, .05, -.02), Ly=(30, 0), Ry=(44, 0), fan=(48,))),
        (1.26, dict(hip=(0, -.18, .02), hipR=(170, 8, 0), RH=(-.18, 1.02, .46), C=(-.30, -.02, .95))),
        (1.37, dict(hip=(0, -.20, 0), hipR=(290, 8, 0), RH=(-.12, 1.0, .46), C=(-.05, .0, 1), LF=(.02, .02, .02), RF=(-.02, .03, .10), fan=(46,))),
        (1.50, dict(hip=(0, -.24, .06), hipR=(384, 12, 0), spine=(30, 12, 0), head=(-40, -8, 0), RH=(.16, 1.04, .38), C=(.88, .06, .46), edge=(.4, 0, -1), LF=(0, 0, .28), RF=(-.05, 0, -.18), Ly=(0, 0), Ry=(20, 10), fan=(30,))),
        (1.9, dict(hipR=(396, 12, 0), spine=(36, 10, 0), head=(-52, -6, 0), RH=(.2, 1.10, .32), C=(.96, .14, .1), fan=(8,))), (2.5, R(hipR=(344, 2, -3), fan=(0,)))], 2.5)

def feathers():   # E: she gathers them close, throws both arms up, and they rise off her
    return bake([(0, READY), (.42, R(hip=(0, -.20, .02), hipR=(0, 12, 0), spine=(0, 30, 0), head=(0, 22, 0), RH=(-.22, 1.02, .34), C=(-.30, .92, .26), edge=(0, 0, 1), LH=(.18, 1.04, .36), LD=(-.3, .9, .2), Lg=(.8,), LF=(0, 0, .04), RF=(0, 0, -.06), Re=(-1, -.3, -.3), Le=(1, -.3, -.3), fan=(-6,))),
        (.62, dict(hip=(0, -.23, .02), spine=(0, 33, 0))),
        (.80, dict(hip=(0, .03, 0), hipR=(0, -8, 0), spine=(0, -18, 0), head=(0, -20, 0), RH=(-.50, 1.60, -.02), C=(-.36, .92, .10), edge=(0, 0, 1), LH=(.52, 1.64, .0), LD=(-.2, .5, .8), Lg=(0,), Ly=(26, 0), Ry=(26, 4), Re=(-1, .1, -.3), Le=(1, .1, -.3), fan=(66,))),
        (1.35, dict(hip=(0, .02, 0), spine=(0, -18, 0), head=(0, -22, 0), RH=(-.51, 1.62, -.02), LH=(.53, 1.66, .0), fan=(52,))), (2.0, R(fan=(0,)))], 2.0)

BLOWS = (3.0, 4.5, 6.0)      # R: when each of the three great cuts falls
def silence():    # R: hand to the mask, and there is no sound left in the world. Then three cuts as wide as the room
    a, b, c = BLOWS
    return bake([(0, READY), (.55, R(hip=(.0, -.02, -.02), hipR=(0, -2, 0), spine=(0, -4, 0), head=(0, 8, -5), RH=(-.44, 1.14, .02), C=(-.66, .70, -.1), edge=(0, 0, 1), **HUSHED)), (1.70, dict(hip=(0, -.01, -.02), head=(0, 10, 6), **HUSHED)),
        (2.25, dict(hip=(-.02, -.06, -.04), hipR=(-40, 0, 0), spine=(-42, 0, 0), head=(62, 0, 0), RH=(-.40, 1.40, -.16), C=(-.62, .50, -.66), edge=(-1, .3, .3), two=(1,), LH=(-.2, 1.2, .1), Lg=(1,), Le=(1, -.2, -.5), fan=(10,))),
        (2.60, dict(hip=(-.03, -.17, -.12), hipR=(-62, 0, 0), spine=(-52, -4, 0), head=(84, 0, 0), RH=(-.34, 1.50, -.26), C=(-.36, .62, -.72), fan=(30,))), (2.86, dict(hip=(-.03, -.19, -.13), hipR=(-65, 0, 0), RH=(-.33, 1.51, -.28))),
        (a, dict(hip=(0, -.16, .10), hipR=(14, 10, 2), spine=(18, 12, 0), head=(-18, -4, 0), RH=(-.06, 1.10, .46), C=(-.10, -.05, 1), edge=(1, -.3, 0), LF=(0, 0, .32), fan=(40,))),
        (a + .10, dict(hipR=(40, 8, 3), spine=(38, 10, 0), head=(-54, 0, 0), RH=(.22, 1.04, .34), C=(.92, -.16, .3), edge=(.4, 0, -1), fan=(34,))),
        (a + .55, dict(hipR=(42, 8, 3), fan=(8,))), (a + 1.10, dict(hip=(.04, -.16, -.10), hipR=(68, 2, 0), spine=(54, 0, 0), head=(-92, 0, 0), RH=(.18, 1.48, .04), C=(.44, .62, -.66), edge=(1, .3, .3), fan=(30,))), (b - .13, dict(hip=(.04, -.18, -.12), hipR=(72, 2, 0), RH=(.17, 1.49, .02))),
        (b, dict(hip=(0, -.18, .12), hipR=(-10, 10, -2), spine=(-14, 14, 0), head=(14, -4, 0), RH=(.04, 1.06, .48), C=(.10, -.10, 1), edge=(-1, -.3, 0), RF=(-.02, 0, .26), LF=(0, 0, .06), fan=(40,))),
        (b + .10, dict(hipR=(-38, 8, -3), spine=(-36, 10, 0), head=(50, 0, 0), RH=(-.30, 1.04, .30), C=(-.94, -.14, .3), edge=(-.4, 0, -1), fan=(32,))),
        (b + .45, dict(hipR=(-40, 8, -3), fan=(10,))), (b + 1.05, dict(hip=(0, .02, -.04), hipR=(-6, -8, 0), spine=(-6, -18, 0), head=(6, 4, 0), RH=(-.12, 1.74, .02), C=(.02, .60, -.80), edge=(0, .7, .7), Ly=(20, 0), Ry=(20, 0), Re=(-1, .3, .2), Le=(1, .3, .2), RF=(-.02, 0, .06), LF=(0, 0, -.04), fan=(20,))), (c - .15, dict(hip=(0, .04, -.05), spine=(-6, -22, 0), RH=(-.11, 1.76, .0), C=(.02, .50, -.86))),
        (c, dict(hip=(0, -.30, .12), hipR=(0, 20, 0), spine=(0, 28, 0), head=(0, -18, 0), RH=(-.04, .80, .44), C=(0, -.52, .85), edge=(0, -1, -.4), Ly=(0, 0), Ry=(24, 6), LF=(0, 0, .36), RF=(-.02, 0, -.16), Re=(-1, -.2, -.6), Le=(1, -.2, -.6), fan=(46,))),
        (c + .7, dict(hip=(0, -.31, .12), spine=(0, 30, 0), head=(0, -10, 0), RH=(-.04, .80, .44), C=(0, -.52, .85), two=(1,), fan=(4,))), (c + 1.3, R(two=(0,)))], c + 1.3)

KNEEL = dict(hip=(0, -.40, -.02), hipR=(-4, 8, 0), LF=(.02, 0, .30), RF=(-.02, .02, -.34), Ly=(0, 6), Ry=(62, 6))
HURT = dict(LH=(.085, 1.23, .30), LD=(-.9, .3, .1), Lg=(.35,), Le=(1, -.5, .1))      # the left hand presses the broken mask together
def stunned():    # down on one knee, on the glaive; one hand holds the mask together
    def live(t): return dict(hip=(.012 * S(t, 2), .014 * S(t, 1, .2), 0), spine=(4 * S(t, 2), 4 * S(t, 1), 3 * S(t, 2, .1)), head=(5 * S(t, 2, .3), 5 * S(t, 1, .2), 6 * S(t, 2, .2)), RH=(0, .01 * S(t, 1), 0), LH=(.008 * S(t, 2), .012 * S(t, 1), 0), fan=(6 + 4 * S(t, 1),))
    return bake([(0, R(**KNEEL, spine=(0, 22, 4), head=(0, 26, 6), RH=(-.38, .98, .20), C=(-.10, .98, .12), edge=(-1, 0, 0), up=(0,), **HURT))], 2, True, live)

SWING = 2.35      # the entrance: when the Ice Giant is cut
def rise():       # the entrance, her back to us (the scene turns her): she waits; one swing behind her without looking; then she comes round, hand to the mask
    still = R(hip=(.0, -.01, 0), hipR=(0, 0, 0), spine=(0, 2, 0), head=(0, 10, 0), RH=(-.38, 1.06, .10), C=(-.20, .97, .05), edge=(0, 0, 1), LH=(.32, .94, .08), LD=(-.1, -.1, 1), LF=(-.02, 0, .0), RF=(.02, 0, .0), Ry=(0, 6), Ly=(0, 6), wind=(.6, 0, -.6))
    return bake([(0, still), (1.2, dict(head=(0, 10, 0))), (1.55, dict(head=(-26, 8, -8), spine=(0, 2, 0))),
        (1.80, dict(hip=(.02, -.10, .02), hipR=(26, 6, 0), spine=(26, 6, 0), head=(-60, 6, 0), RH=(.10, 1.20, .36), C=(.86, .20, .40), edge=(0, 0, 1), LH=(.30, 1.10, .10), Lg=(.4,), fan=(6,))), (2.18, dict(hip=(.02, -.12, .02), hipR=(30, 6, 0), spine=(30, 6, 0), RH=(.14, 1.22, .34), C=(.92, .22, .26))),
        (2.28, dict(hip=(0, -.12, 0), hipR=(-20, 4, 0), spine=(-20, 4, 0), head=(-10, 4, 0), RH=(-.44, 1.24, .12), C=(-.88, .12, .40), edge=(0, 0, -1), fan=(34,))),
        (SWING, dict(hip=(-.01, -.12, -.03), hipR=(-54, 2, 0), spine=(-44, 2, 0), head=(20, 6, 0), RH=(-.44, 1.26, -.24), C=(-.50, .10, -.86), edge=(1, 0, -.4), LH=(.38, 1.12, .16), Re=(-1, 0, .3), fan=(44,))),
        (2.45, dict(hipR=(-62, 0, 0), spine=(-50, 0, 0), RH=(-.30, 1.28, -.36), C=(-.02, .12, -1), edge=(1, 0, .2), fan=(36,))), (3.30, dict(hip=(0, -.11, -.03), hipR=(-62, 0, 0), spine=(-50, 0, 0), head=(20, 8, 0), RH=(-.30, 1.27, -.36), C=(-.02, .10, -1), fan=(2,))),
        (3.85, R(hip=(0, -.02, 0), hipR=(0, 0, 0), spine=(0, 2, 0), head=(0, 12, 0))),
        (4.55, R(hip=(0, -.03, 0), LF=(-.04, 0, .10), RF=(0, .04, -.06), fan=(22,))), (4.95, R(head=(4, 10, -4), **HUSHED)), (5.9, R(head=(4, 6, -4), **HUSHED)), (6.6, R())], 6.6)

def fall():       # the end: the mask breaks. She holds it together with both hands, goes down on her knees, and it falls anyway
    face = dict(RH=(-.54, 1.16, -.04), LH=(.06, 1.44, .28), LD=(-.8, .5, .1), Lg=(.35,), Re=(-1, -.3, -.4), Le=(1, -.5, .1), C=(-.30, .94, -.12))      # one hand on the mask; the glaive stands beside and behind her, never across her face
    return bake([(0, R(hip=(0, -.05, -.10), hipR=(10, -8, 0), spine=(10, -22, 6), head=(-10, -26, 14), RH=(-.50, 1.14, .02), C=(-.60, .55, .3), LH=(.46, 1.24, .08), LF=(0, 0, .02), RF=(-.02, 0, -.20), fan=(30,))),
        (.55, dict(face, hip=(0, -.14, -.02), hipR=(0, 12, 0), spine=(0, 26, 0), head=(0, 20, -8), fan=(10,))),
        (.95, dict(hip=(0, -.10, -.04), spine=(0, 10, 8), head=(0, 6, 16))), (1.30, dict(hip=(0, -.18, -.02), spine=(0, 30, -8), head=(0, 26, -14))),
        (1.62, dict(face, hip=(0, -.06, -.08), hipR=(0, -6, 0), spine=(0, -24, 0), head=(0, -26, 0), fan=(50,))),      # her back bends: the cry nobody hears
        (2.20, dict(hip=(0, -.05, -.08), hipR=(0, -7, 0), spine=(0, -27, 0), head=(0, -32, 4), RH=(-.56, 1.26, -.06), LH=(.42, 1.40, .10), C=(-.62, .77, -.10), Lg=(0,), LD=(-.3, .4, .85), fan=(56,))),
        (2.75, dict(hip=(0, -.60, .06), hipR=(0, 10, 0), spine=(0, 14, 0), head=(0, 10, 6), LF=(.01, .02, -.40), RF=(-.02, .02, -.44), Ly=(70, 6), Ry=(70, 6), RH=(-.40, .62, .20), C=(-.92, -.10, .36), LH=(.34, .62, .24), LD=(-.2, .2, .95), Lg=(.2,), fan=(26,))),
        (3.1, dict(hip=(0, -.59, .06), spine=(0, 20, 0), head=(0, 22, 8))),
        (4.2, dict(hip=(0, -.61, .04), hipR=(0, 6, 0), spine=(0, 20, 3), head=(0, 26, 12), RH=(-.36, .40, .22), C=(-.96, -.12, .24), LH=(.27, .42, .28), fan=(8,))), (6.4, dict(hip=(0, -.62, .04), spine=(0, 22, 3), head=(0, 28, 12), RH=(-.35, .39, .22), LH=(.26, .41, .28), fan=(6,)))], 6.4)

ALL = dict(idle=idle, walk=walk, strike1=strike1, strike2=strike2, strike3=strike3, cut=cut, vanish=vanish, reap=reap, feathers=feathers, silence=silence, stunned=stunned, rise=rise, fall=fall)
