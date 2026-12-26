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
        return dict(hip=(.024 * S(t, 6), -.004 + .006 * S(t, 3, .1), .008 * S(t, 6, .2)), hipR=(1.6 * S(t, 6, .1), 0, 2.4 * S(t, 6)), spine=(-1.0 * S(t, 6, .05), 2.4 * S(t, 3, .2), -3.0 * S(t, 6)), Lsh=(2.8 * S(t, 3, .2), 1.5 * S(t, 3, .2)), Rsh=(2.4 * S(t, 3, .2), 1.5 * S(t, 3, .2)),
                    Rh=(.008 * S(t, 6), .020 * S(t, 3, .3), .016 * S(t, 6)), Lh=(.016 * S(t, 6), .014 * S(t, 3, .3), .034 * S(t, 6, .3)), Rb=(.03 * S(t, 6), 0, .05 * S(t, 6, .2)))
    idle = b.clip([(0, ready), (1.6, dict(head=(0, 2, 0))), (2.5, dict(head=(13, 1, 0))), (3.6, dict(head=(13, 1, 0))), (4.8, dict(head=(-6, 2, 0))), (6, dict(head=(0, 2, 0)))], 6, wave=alive)
    # Side on to the target: the bow arm (right) straight at it, the string hand (left) at her jaw. Hand targets turn
    # with hips + spine, so `aim` writes a direction in the hero's own forward and turns it back.
    def aim(turn, side, x, y, z):                         # x = to her left, y up, z toward the target
        c, s = np.cos(np.radians(turn)), np.sin(np.radians(turn)); return ((x * c - z * s) * side, y, x * s + z * c)
    def shot(turn=72, up=0, pull=1., lean=0, crouch=.045, off=0):
        u = np.radians(up); d = np.array([0, np.sin(u), np.cos(u)]); tall = np.array([.04, np.cos(u), -np.sin(u)]); cheek = np.array([.21, .405, -.08]) - [0, .16, .16] * np.array(np.sin(u))
        r, l = aim(turn, -1, *(np.array([.05, .33, .10]) + d * 1.2)), aim(turn, 1, *(cheek + d * .62 * (1 - pull) + [off * .5, off * .12, -off])); rb, lb = aim(turn, -1, *tall), aim(turn, 1, *tall); re, le = aim(turn, -1, -.5, -.8, 0), aim(turn, 1, .12, .10, -1)
        return dict(ready, frame=0, hip=(0, -crouch, -.01), hipR=(turn * .6, 0, 0), spine=(turn * .4, -up * .22 + lean, 0), head=(4, -up * .5, -4), knee=0, Lt=(.13, 0, z - .17), Rt=(.09, 0, z + .17), Ly=(64, 0), Ry=(-6, 0),
                    Rh=r, Rb=rb, Re=re, Rsh=(3, 8), Lh=l, Lb=lb, Le=le, Lsh=(9, -16), Lf=HOOK)
    # let go: the hand snaps open and flies back past the ear. MODELS.heroRanger.draw (js/models.js) holds the same seconds for the string.
    loose = lambda **k: dict(shot(off=.26, **k), Lf=OPEN)
    slash = b.clip(hit([(0, shot()), (.09, shot(crouch=.05)), (.125, loose(crouch=.04)), (.21, loose(crouch=.045)), (.31, shot(pull=.05)), (.43, shot()), (.55, shot(crouch=.05))]))
    pierce = b.clip([(0, shot(turn=76, crouch=.09)), (.14, shot(turn=78, crouch=.10, lean=2)), (.18, loose(turn=78, crouch=.07, lean=5)), (.44, loose(turn=76, crouch=.07)), (.7, ready)])
    rain = b.clip([(0, shot(up=50, crouch=.07)), (.16, shot(up=54, crouch=.08)), (.20, loose(up=54, crouch=.05)), (.48, loose(up=50)), (.8, ready)])
    volley = b.clip([(0, shot(up=20, pull=.55, crouch=.08)), (.18, shot(up=52, crouch=.12)), (.32, shot(up=54, crouch=.12)), (.36, loose(up=54, crouch=.03)), (.72, loose(up=50, crouch=.05)), (1.1, ready)])
    quick = b.clip([
        (0, dict(ready, hip=(0, -.20, .10), hipR=(0, 18, 0), spine=(0, 20, 0), Rh=(.55, -.5, .1), Rb=(-.2, .5, .85), Lh=(.6, -.45, -.4), Lt=(.12, 0, z + .26), Rt=(.13, .05, z - .32), Ry=(14, 36), Ly=(6, 0))),
        (.14, {}), (.5, ready)])
    return dict(Idle=idle, Slash=slash, Pierce=pierce, Rain=rain, Volley=volley, Quick=quick)


def mage(b):
    z = -.058
    ready = dict(hip=(-.030, -.012, 0), hipR=(-8, 0, -3), spine=(6, 0, 4), head=(0, 1, 0), Lsh=(0, 0), Rsh=(1, 2), frame=0, knee=5,
                 bend=62, Rh=(.62, -.54, .44), Re=(.9, -.8, -.7), Rb=(.03, 1, .04), Rf=FIST, Lh=(.44, -.93, .03), Le=(.9, -.2, -.8), Lb=(-.35, .05, .95), Lf=OPEN,
                 Lt=(.150, 0, z + .10), Rt=(.100, 0, z - .03), Ly=(24, 0), Ry=(16, 0))
    # relaxed: his weight rests on one leg, now and then he looks around as if he had all day
    def easy(t):
        return dict(hip=(.008 * S(t, 7), .004 * S(t, 3.5, .1), .005 * S(t, 7, .2)), hipR=(.8 * S(t, 7), 0, .8 * S(t, 7, .1)), spine=(-.6 * S(t, 7), 1.2 * S(t, 3.5, .2), -.9 * S(t, 7)), Lsh=(1.4 * S(t, 3.5, .2), 0), Rsh=(1.4 * S(t, 3.5, .2), 0),
                    Rh=(.006 * S(t, 7), .010 * S(t, 3.5, .3), .006 * S(t, 7, .3)), Lh=(.012 * S(t, 7), .008 * S(t, 3.5, .3), .022 * S(t, 7, .3)), Rb=(.02 * S(t, 7), 0, .02 * S(t, 7, .3)))
    idle = b.clip([(0, ready), (1.8, dict(head=(0, 1, 0))), (2.8, dict(head=(-14, -2, 3))), (4.0, dict(head=(-12, -1, 3))), (5.4, dict(head=(8, 2, -2))), (7, dict(head=(0, 1, 0)))], 7, wave=easy)
    # casts led by the staff: a quick thrust, a long lunge, a strike on the ground, the staff held up to the storm
    G = lambda **k: dict(ready, frame=0, **k)
    cast = b.clip(hit([
        (0, G(hip=(0, -.05, .04), hipR=(8, 4, 0), spine=(14, 6, 0), Rh=(.22, -.08, .84), Rb=(-.05, .86, .5), Lh=(.62, -.52, .10), Rsh=(4, 12), Lt=(.13, 0, z - .10), Rt=(.11, 0, z + .16), Ry=(8, 0), Ly=(34, 0))),
        (.06, dict(hip=(0, -.07, .09), spine=(20, 10, 0), Rh=(.14, .02, 1.02), Rb=(-.05, .74, .67), Rsh=(4, 18))),
        (.20, dict(Rh=(.16, -.02, .98))), (.50, G())]))
    point = b.clip([
        (0, G(hip=(0, -.06, -.04), hipR=(-24, 0, 0), spine=(-26, -4, 0), Rh=(.60, .10, .10), Rb=(-.05, .95, .3), Lh=(.10, -.10, .85), Lt=(.13, 0, z + .16), Rt=(.12, 0, z - .16), Rsh=(8, -8))),
        (.12, dict(hip=(0, -.12, .12), hipR=(10, 8, 0), spine=(24, 12, 0), Rh=(.10, .04, 1.04), Rb=(-.08, .60, .8), Lh=(.72, -.40, -.05), Rsh=(4, 18), Lsh=(2, -8))),
        (.32, {}), (.62, G())])
    ground = b.clip([
        (0, G(hip=(0, -.01, 0), spine=(0, -8, 0), head=(0, -4, 0), Rh=(.42, .22, .56), Rb=(0, 1, .05), Lh=(.62, .18, .40), Rsh=(12, 4), Lsh=(10, 0))),
        (.13, dict(hip=(0, -.17, .04), spine=(0, 22, 0), head=(0, 8, 0), Rh=(.40, -.52, .62), Rb=(0, 1, .12), Lh=(.66, -.62, .46), Lb=(-.5, .1, .9), Rsh=(0, 8), Lsh=(0, 6), Lt=(.17, 0, z + .10), Rt=(.15, 0, z - .10))),
        (.40, dict(hip=(0, -.15, .03))), (.72, G())])
    charge = b.clip([
        (0, G(hip=(0, -.13, 0), spine=(0, 20, 0), head=(0, 10, 0), Rh=(.36, -.40, .62), Lh=(.30, -.48, .66), Rb=(.3, 1, .1))),
        (.24, dict(hip=(0, -.17, 0))),
        (.44, dict(hip=(0, .0, .02), spine=(0, -14, 0), head=(0, -16, 0), bend=70, Rh=(.74, .72, .32), Rb=(-.24, .95, .16), Lh=(.74, .72, .20), Lb=(-.7, .5, .4), Rsh=(18, 0), Lsh=(16, 0))),
        (.86, dict(Rh=(.72, .76, .30), Lh=(.78, .70, .18))),
        (1.25, G(bend=62))])
    step = b.clip([
        (0, G(hip=(0, -.18, .10), hipR=(0, 16, 0), spine=(0, 20, 0), Rh=(.42, -.34, .72), Rb=(0, .9, .45), Lh=(.62, -.45, -.38), Lt=(.13, 0, z + .26), Rt=(.13, .05, z - .32), Ry=(14, 36), Ly=(8, 0))),
        (.14, {}), (.5, G())])
    return dict(Idle=idle, Cast=cast, Point=point, Ground=ground, Charge=charge, Step=step)


def dawnguard(b):
    """the Warrior: wide and planted, everything comes from the hips. At rest his arms hang close, the sword low beside him
    with its point ahead and a little out (Dec 24: they stood far out from the body, the owner called it odd). His spin is the old Warrior's own (BORROW), the owner likes it."""
    z = -.060
    ready = dict(hip=(0, -.045, 0), hipR=(-20, 3, 0), spine=(4, 5, 0), head=(0, 3, 0), Lsh=(0, 4), Rsh=(0, 0), frame=0, knee=8, bend=46,
                 Rh=(.56, -.80, .20), Re=(.75, -.20, -1), Rb=(.34, -.42, .84), Rf=FIST, Lh=(.52, -.80, .20), Le=(.75, -.20, -1), Lb=(-.10, .10, .98), Lf=FIST,
                 Lt=(.165, 0, z + .13), Rt=(.185, 0, z - .15), Ly=(12, 0), Ry=(38, 0))
    # steady as a wall: a deep breath lifts chest and sword, and once in a while his eyes sweep the field
    def alive(t):
        return dict(hip=(.010 * S(t, 5), -.004 + .008 * S(t, 2.5, .1), .006 * S(t, 5, .2)), hipR=(1.0 * S(t, 5, .1), 0, .8 * S(t, 5)), spine=(-.8 * S(t, 5, .1), 1.8 * S(t, 2.5, .2), -.8 * S(t, 5)), Lsh=(2.4 * S(t, 2.5, .2), 0), Rsh=(2.4 * S(t, 2.5, .2), 0),
                    Rh=(.008 * S(t, 5), .020 * S(t, 2.5, .3), .012 * S(t, 5, .3)), Lh=(.008 * S(t, 5, .5), .020 * S(t, 2.5, .35), .014 * S(t, 5, .1)), Rb=(.03 * S(t, 5), .05 * S(t, 2.5, .35), 0))
    idle = b.clip([(0, ready), (1.6, dict(head=(0, 3, 0))), (2.2, dict(head=(16, 2, 0))), (3.1, dict(head=(14, 2, 0))), (3.8, dict(head=(-8, 3, 0))), (5, dict(head=(0, 3, 0)))], 5, wave=alive)
    # from over his right shoulder down across to the left; it lands at .1 s, when the game deals the hit
    slash = b.clip(hit([
        (0, dict(ready, frame=1, hip=(-.02, -.07, -.02), hipR=(-30, 2, 0), spine=(-28, 0, 4), Rh=(.72, .34, .06), Rb=(.10, .80, -.55), Lh=(.40, -.40, .56), Rsh=(12, -8), Lsh=(2, 8))),
        (.055, dict(hipR=(-12, 6, 0), spine=(-6, 8, 0), Rh=(.44, .22, .66), Rb=(-.05, .95, .30))),
        (.10, dict(hip=(.02, -.13, .10), hipR=(12, 10, 0), spine=(22, 17, -4), Rh=(.06, -.18, .92), Rb=(-.35, .05, .95), Lh=(.66, -.52, .02), Rsh=(4, 16), Lsh=(2, -8))),
        (.17, dict(hip=(.03, -.14, .11), hipR=(20, 10, 0), spine=(30, 18, -4), Rh=(-.34, -.50, .62), Rb=(-.92, -.25, .35))),
        (.30, dict(Rh=(-.34, -.54, .58), Rb=(-.95, -.10, .30))),
        (.53, dict(ready, frame=1))]))
    # one flat, wide sweep with the whole body behind it, right to left
    cleave = b.clip([
        (0, dict(ready, frame=1, hip=(-.03, -.11, 0), hipR=(-38, 5, 0), spine=(-34, 6, 0), Rh=(.92, -.10, .14), Rb=(.80, .25, -.45), Lh=(.30, -.34, .62), Rsh=(6, -12), Lsh=(2, 12), Lt=(.18, 0, z + .20), Rt=(.20, 0, z - .20))),
        (.07, dict(hip=(0, -.16, .06), hipR=(-6, 8, 0), spine=(-4, 14, 0), Rh=(.58, -.20, .78), Rb=(.55, .05, .85), Rsh=(4, 6))),
        (.13, dict(hip=(.03, -.18, .10), hipR=(22, 9, 0), spine=(26, 16, 0), Rh=(.02, -.24, .94), Rb=(-.60, .0, .80), Lh=(.78, -.40, -.10), Rsh=(4, 18), Lsh=(4, -12))),
        (.20, dict(hip=(.04, -.18, .10), hipR=(36, 8, 0), spine=(40, 14, 0), Rh=(-.34, -.26, .66), Rb=(-.98, .05, -.10), Ry=(24, 22))),
        (.34, dict(hipR=(38, 7, 0), spine=(42, 12, 0), Rh=(-.36, -.30, .62))),
        (.60, dict(ready, frame=1))])
    # the leap: the game carries him through the air for .45 s. Knees up and the blade high, then down with everything he has
    jump = b.clip([
        (0, dict(ready, frame=1, hip=(0, -.12, .02), hipR=(0, 12, 0), spine=(0, 14, 0), head=(0, 0, 0), Rh=(.62, -.30, .30), Rb=(.10, .75, .2), Lh=(.62, -.30, .30), Lt=(.13, .10, z + .10), Rt=(.15, .02, z - .22), Ry=(20, 34))),
        (.18, dict(hip=(0, .02, 0), hipR=(-6, -4, 0), spine=(-10, -14, 0), head=(0, 8, 0), Rh=(.46, .78, .10), Rb=(.05, .55, -.85), Lh=(.34, .62, .42), Rsh=(20, -4), Lsh=(14, 4), Lt=(.13, .34, z + .20), Rt=(.14, .24, z - .18), Ly=(8, 18), Ry=(14, 40))),
        (.34, dict(hip=(0, -.02, .02), spine=(0, 2, 0), Rh=(.34, .66, .52), Rb=(0, .95, .30), Lh=(.44, .10, .60), Lt=(.17, .16, z + .24), Rt=(.18, .10, z - .16), Ly=(10, 6))),
        (.45, dict(hip=(0, -.30, .10), hipR=(6, 18, 0), spine=(8, 32, 0), head=(0, -4, 0), Rh=(.10, -.46, .84), Rb=(-.12, -.62, .78), Lh=(.74, -.30, .10), Rsh=(0, 14), Lsh=(6, -6), Lt=(.21, 0, z + .28), Rt=(.23, 0, z - .24), Ly=(14, 0), Ry=(40, 18))),
        (.60, dict(hip=(0, -.27, .10))),
        (.90, dict(ready, frame=1))])
    # War Cry: he pulls it in (the wind-up lasts .35 s), then sword and head go up and it all comes out
    cry = b.clip([
        (0, dict(ready, frame=1, hip=(0, -.12, -.01), hipR=(-6, 8, 0), spine=(0, 18, 0), head=(0, 14, 0), Rh=(.44, -.34, .56), Rb=(-.20, .80, .45), Lh=(.42, -.36, .56), Lt=(.19, 0, z + .10), Rt=(.21, 0, z - .10), Ry=(30, 0))),
        (.27, dict(hip=(0, -.17, -.01), spine=(0, 24, 0), Rh=(.40, -.40, .54), Lh=(.38, -.42, .54))),
        (.39, dict(hip=(0, -.05, .04), hipR=(-4, -2, 0), spine=(0, -16, 0), head=(0, -20, 0), bend=70, Rh=(.52, .86, .18), Rb=(.05, 1, .05), Lh=(.92, -.28, .10), Lb=(-.15, .9, .3), Le=(.6, -.9, -.4), Rsh=(20, 0), Lsh=(8, -10))),
        (.60, dict(Rh=(.50, .90, .16), Lh=(.94, -.24, .08))),
        (.84, dict(spine=(0, -12, 0), head=(0, -14, 0))),
        (1.15, dict(ready, frame=1, bend=46))])
    return dict(Idle=idle, Slash=slash, Cleave=cleave, Jump=jump, Cry=cry)


BORROW = {h: dict(Running=('hero_summoner', 'Running', 0, 0)) for h in ('rogue', 'ranger', 'mage', 'dawnguard', 'solar')}
BORROW['dawnguard']['Spin'] = BORROW['solar']['Spin'] = ('hero_warrior', 'Double_Blade_Spin', .5, 1.8)
def running(hero, b, clip):
    """the shared run, with the bow or the staff carried steadily instead of whirling around with the arm"""
    sw = lambda t, k: k * np.sin(2 * np.pi * (t + .12))
    if hero == 'rogue':       # both daggers low and pointing ahead, never up past her face
        for side, k in (('R', 1), ('L', -1)):
            c = lambda t, k=k: k * np.cos(2 * np.pi * (t - .06))
            clip = b.carry(clip, side, lambda t, a=side: {a + 'sh': (1, 7 * c(t)), a + 'h': (.54 - .10 * c(t), -.56 + .10 * c(t), .16 + .42 * c(t)), a + 'e': (.8, -.25, -1), a + 'b': (-.12, .28 + .1 * c(t), .95), a + 'f': FIST, 'bend': 50})
    if hero in ('dawnguard', 'solar'):   # the sword low at his side, ahead of him; the left fist pumps
        clip = b.carry(clip, 'R', lambda t: dict(Rsh=(1, 2 + sw(t, 5)), Rh=(.68, -.62 + sw(2 * t, .02), .20 + sw(t, .16)), Re=(1, -.2, -1), Rb=(.16, .34 + sw(t, .10), .92), Rf=FIST, bend=50))
        c = lambda t: -np.cos(2 * np.pi * (t - .06)); return b.carry(clip, 'L', lambda t: dict(Lsh=(1, 7 * c(t)), Lh=(.70 - .10 * c(t), -.52 + .13 * c(t), .16 + .42 * c(t)), Le=(1, -.25, -1), Lb=(-.15, .45 + .15 * c(t), .9), Lf=FIST, bend=40))
    if hero == 'ranger': return b.carry(clip, 'R', lambda t: dict(Rsh=(0, 2 + sw(t, 4)), Rh=(.64, -.68 + sw(2 * t, .015), .16 + sw(t, .13)), Re=(.8, -.2, -1), Rb=(.05, .55, .85), Rf=FIST, bend=50))
    if hero == 'mage': return b.carry(clip, 'R', lambda t: dict(Rsh=(2, 2 + sw(t, 4)), Rh=(.72, -.44 + sw(2 * t, .02), .46 + sw(t, .08)), Re=(.9, -.7, -.7), Rb=(.24, 1, .34), Rf=FIST, bend=66))
    return clip


MOVES = dict(rogue=rogue, ranger=ranger, mage=mage, dawnguard=dawnguard, solar=dawnguard)
