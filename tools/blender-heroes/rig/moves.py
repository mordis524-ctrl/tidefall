"""The clips made for each hero. Times are in the hero's own seconds; the basic attack is played 1.6 times faster by
the game (js/heroModel.js), so its keys are written through `hit`. Hands: [out, up, forward] from the middle of the
shoulders, in arm lengths. Blade: which way the thumb side of the fist points."""
import numpy as np
from body import FIST, OPEN, HOOK

S = lambda t, per, ph=0: np.sin(2 * np.pi * (t / per + ph))
hit = lambda keys: [(t * 1.6, k) for t, k in keys]


def rogue(b):
    z = -.054
    ready = dict(hip=(0, -.075, 0), hipR=(-16, 7, 0), spine=(6, 12, 0), head=(0, 3, 0), Lsh=(2, 6), Rsh=(2, 2), frame=0, knee=8,
                 Lh=(.50, -.60, .50), Rh=(.58, -.66, .22), Le=(1, -.55, -.75), Re=(1, -.5, -.8), Lb=(-.42, .42, .8), Rb=(-.25, .3, .92), Lf=FIST, Rf=FIST,
                 Lt=(.135, 0, z + .15), Rt=(.165, 0, z - .15), Ly=(8, 0), Ry=(34, 0))
    # light on her feet: weight drifts from foot to foot, the blades circle a little, one quick look aside
    def alive(t):
        return dict(hip=(.016 * S(t, 4), -.008 + .010 * S(t, 2, .1), .010 * S(t, 4, .2)), hipR=(1.6 * S(t, 4, .1), 0, 1.2 * S(t, 4)), spine=(-1.2 * S(t, 4, .1), 1.6 * S(t, 2, .2), -1.4 * S(t, 4)),
                    Lh=(.012 * S(t, 4, .3), .022 * S(t, 2, .25), .018 * S(t, 4, .1)), Rh=(.012 * S(t, 4, .55), .022 * S(t, 2, .35), .02 * S(t, 4, .6)),
                    Lb=(.05 * S(t, 4), .07 * S(t, 2), 0), Rb=(.05 * S(t, 4, .5), .07 * S(t, 2, .5), 0), Lsh=(1.2 * S(t, 2, .2), 0), Rsh=(1.2 * S(t, 2, .2), 0))
    idle = b.clip([(0, ready), (2.1, dict(head=(0, 3, 0))), (2.5, dict(head=(20, 2, 0))), (3.3, dict(head=(18, 2, 0))), (3.75, dict(head=(0, 3, 0))), (4, {})], 4, wave=alive)
    # right blade across, then the left one back over it: an X. The right cut lands at .1 s, when the game deals the hit.
    slash = b.clip(hit([
        (0, dict(ready, frame=1, hip=(0, -.09, .02), hipR=(-26, 8, 0), spine=(-26, 10, 0), Rh=(.78, .22, .12), Rb=(.10, .80, -.2), Lh=(.34, -.42, .55), Lb=(-.5, .5, .6), Rsh=(8, -4))),
        (.10, dict(hip=(0, -.13, .10), hipR=(4, 10, 0), spine=(26, 18, 0), Rh=(.02, -.22, .86), Rb=(-.70, .35, .6), Lh=(.72, .20, .22), Lb=(.1, .8, -.1), Rsh=(4, 14), Lsh=(8, -4))),
        (.15, dict(Rh=(-.30, -.46, .62), Rb=(-.95, .15, .3))),
        (.23, dict(hip=(0, -.12, .11), hipR=(-14, 10, 0), spine=(-22, 18, 0), Lh=(.02, -.24, .86), Lb=(-.70, .35, .6), Rh=(.34, -.62, .40), Rb=(-.4, .3, .9), Rsh=(2, 2), Lsh=(4, 14))),
        (.28, dict(Lh=(-.28, -.46, .60), Lb=(-.95, .15, .3))),
        (.42, dict(ready, frame=1))]))
    twin = b.clip([
        (0, dict(ready, frame=1, hip=(0, -.12, -.02), spine=(0, 0, 0), Rh=(.80, .26, .05), Lh=(.80, .26, .05), Rb=(.05, .85, -.15), Lb=(.05, .85, -.15), Rsh=(10, -8), Lsh=(10, -8))),
        (.12, dict(hip=(0, -.17, .16), spine=(0, 30, 0), Rh=(.0, -.14, .88), Lh=(.0, -.28, .84), Rb=(-.70, .35, .6), Lb=(-.70, .35, .6), Rsh=(4, 14), Lsh=(4, 14))),
        (.2, dict(Rh=(-.30, -.42, .62), Lh=(-.30, -.56, .56), Rb=(-.95, .15, .3), Lb=(-.95, .15, .3))),
        (.34, dict(hip=(0, -.10, .10), spine=(0, 2, 0), Rh=(.80, -.10, .46), Lh=(.80, -.16, .46), Rb=(-.1, .75, .65), Lb=(-.1, .75, .65), Rsh=(6, 0), Lsh=(6, 0))),
        (.6, dict(ready, frame=1))])
    throw = b.clip([
        (0, dict(ready, frame=1, hipR=(18, 2, 0), spine=(26, -6, 0), Lh=(.70, .34, .0), Lb=(-.1, .85, -.2), Lsh=(12, -8), Rh=(.44, -.5, .5))),
        (.14, dict(hip=(0, -.12, .12), hipR=(-20, 10, 0), spine=(-26, 22, 0), Lh=(.08, .0, .98), Lb=(-.45, .75, .45), Lsh=(6, 16), Lf=OPEN)),
        (.26, dict(Lh=(.0, -.40, .80), Lb=(-.75, .45, .5))),
        (.42, dict(Lf=FIST)), (.6, dict(ready, frame=1))])
    step = b.clip([
        (0, dict(ready, hip=(0, -.24, .14), hipR=(0, 22, 0), spine=(0, 26, 0), head=(0, 4, 0), Lh=(.52, -.42, -.46), Rh=(.52, -.42, -.46), Lb=(.3, -1, -.2), Rb=(.3, -1, -.2), Le=(1, .2, -.6), Re=(1, .2, -.6), Lt=(.12, 0, z + .28), Rt=(.14, .05, z - .34), Ry=(16, 38))),
        (.12, {}),
        (.24, dict(hip=(0, -.16, .08), spine=(10, 14, 0), Rh=(.12, -.14, .92), Rb=(-.5, .6, .6), Lh=(.62, -.46, .1), Lb=(-.1, .2, .95))),
        (.5, dict(ready))])
    fall = b.clip([
        (0, dict(ready, frame=1, hip=(0, -.10, 0), spine=(0, 14, 0), Rh=(-.10, -.10, .60), Lh=(-.08, -.22, .66), Rb=(-.35, .9, .1), Lb=(-.35, .9, .1), Re=(1, -.35, -.2), Le=(1, -.35, -.2))),
        (.28, dict(hip=(0, -.20, 0), spine=(0, 24, 0), head=(0, 10, 0))),
        (.42, dict(hip=(0, -.02, .03), spine=(0, -12, 0), head=(0, -8, 0), Rh=(1.02, .16, .26), Lh=(1.02, .16, .26), Rb=(.15, .85, .4), Lb=(.15, .85, .4), Rsh=(14, 0), Lsh=(14, 0))),
        (.68, dict(Rh=(1.0, .10, .30), Lh=(1.0, .10, .30))),
        (1, dict(ready, frame=1))])
    return dict(Idle=idle, Slash=slash, Twin=twin, Throw=throw, Step=step, Fall=fall)


def ranger(b):
    z = -.054
    ready = dict(hip=(.018, -.012, 0), hipR=(-10, 0, 2), spine=(6, 1, -2), head=(0, 2, 0), Lsh=(0, 0), Rsh=(0, 2), frame=0, knee=4,
                 Rh=(.50, -.62, .46), Re=(.8, -.8, -.6), Rb=(-.10, .97, .22), Rf=FIST, Lh=(.46, -.92, .06), Le=(.9, -.3, -.8), Lb=(-.45, .1, .9), Lf=OPEN,
                 Lt=(.105, 0, z + .06), Rt=(.125, 0, z - .06), Ly=(14, 0), Ry=(26, 0))
    # steady: a slow breath and a calm sweep of the eyes
    def alive(t):
        return dict(hip=(.006 * S(t, 6), .003 * S(t, 3, .1), .004 * S(t, 6, .2)), spine=(.8 * S(t, 6), 1.1 * S(t, 3, .2), -.5 * S(t, 6)), Lsh=(1.4 * S(t, 3, .2), 0), Rsh=(1.4 * S(t, 3, .2), 0),
                    Rh=(0, .012 * S(t, 3, .3), .006 * S(t, 6)), Lh=(.008 * S(t, 6), .008 * S(t, 3, .3), .012 * S(t, 6, .3)), Rb=(.015 * S(t, 6), 0, .02 * S(t, 6, .2)))
    idle = b.clip([(0, ready), (1.6, dict(head=(0, 2, 0))), (2.5, dict(head=(13, 1, 0))), (3.6, dict(head=(13, 1, 0))), (4.8, dict(head=(-6, 2, 0))), (6, dict(head=(0, 2, 0)))], 6, wave=alive)
    # side on to the target, bow arm (right) straight at it, the string hand (left) at her jaw
    draw = dict(ready, frame=0, hip=(0, -.045, .0), hipR=(38, 0, 0), spine=(36, 0, 0), head=(0, 2, 0), Lt=(.13, 0, z - .16), Rt=(.10, 0, z + .17), Ly=(62, 0), Ry=(2, 0), knee=0,
                Rh=(.0, .06, 1.06), Re=(1, -.2, 0), Rb=(-.06, 1, .0), Rsh=(2, 8), Lh=(.0, .13, .02), Le=(.7, .35, -1), Lb=(-.3, .92, 0), Lf=HOOK, Lsh=(6, -14))
    H = lambda **k: dict(draw, **k)
    # `frame=0` turns hand targets with hips + spine, so in the side stance a target's forward is worked out here
    return dict(Idle=idle)


def mage(b): return {}


BORROW = dict(
    rogue=dict(Running=('hero_summoner', 'Running', 0, 0)), ranger=dict(Running=('hero_summoner', 'Running', 0, 0)),
    mage=dict(Running=('hero_summoner', 'Running', 0, 0), Cast=('hero_summoner', 'mage_soell_cast', .2, .75), Point=('hero_summoner', 'mage_soell_cast', .6, 1.5),
              Ground=('hero_summoner', 'mage_soell_cast_2', .85, 1.75), Wide=('hero_summoner', 'mage_soell_cast_1', .6, 1.7), Charge=('hero_summoner', 'Charged_Spell_Cast', .45, 2.15)))
MOVES = dict(rogue=rogue, ranger=ranger, mage=mage)
