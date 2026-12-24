"""The moves of two weapons at once. Read dualwield.py first; the words are explained in moves.py and body.py.

Hands: [out, up, forward] from the middle of the shoulders in arm lengths, blade: which way it points, both turned with the chest.
A swing is written in real seconds for a hero who strikes every BEAT seconds, HIT is when the blade meets the enemy (the same numbers as
DUAL in js/data/dualWield.js). The hand that has just cut ends where its next cut begins, and while one hand cuts the other
draws back, so neither ever hangs: right, left, then both together."""
import numpy as np
from body import FIST
S = lambda t, per, ph=0: np.sin(2 * np.pi * (t / per + ph))
BEAT, HIT = .40, .13

STYLES = dict(heroRogue='rogue', heroDawnguard='arena', heroWarrior='arena')
Z = -.055
# rogue: low, narrow and quick. arena (the Gladiator): wide and planted, bigger circles, for swords, axes and maces.
STYLE = dict(
    rogue=dict(low=0., wide=0., big=1.,
        ready=dict(hip=(0, -.085, 0), hipR=(-14, 7, 0), spine=(4, 12, 0), head=(0, 3, 0), Lsh=(2, 6), Rsh=(2, 2), frame=1, knee=8, bend=50,
                   Lh=(.52, -.34, .62), Rh=(.74, -.56, .30), Le=(1, -.6, -.6), Re=(1, -.5, -.7), Lb=(.20, .90, .32), Rb=(.22, .28, .94), Lf=FIST, Rf=FIST,
                   Lt=(.135, 0, Z + .16), Rt=(.165, 0, Z - .16), Ly=(8, 0), Ry=(34, 0))),
    arena=dict(low=-.03, wide=.03, big=1.05,
        ready=dict(hip=(0, -.075, 0), hipR=(-16, 4, 0), spine=(4, 8, 0), head=(0, 3, 0), Lsh=(2, 6), Rsh=(2, 0), frame=1, knee=10, bend=48,
                   Lh=(.72, -.36, .52), Rh=(.84, -.60, .24), Le=(1, -.45, -.6), Re=(1, -.4, -.7), Lb=(.42, .88, .12), Rb=(.34, .22, .92), Lf=FIST, Rf=FIST,
                   Lt=(.175, 0, Z + .17), Rt=(.195, 0, Z - .17), Ly=(12, 0), Ry=(38, 0))))


def flip(d):
    """the same pose seen in a mirror: what the right side did, the left side does"""
    out = {}
    for n, v in d.items():
        if n in ('hipR', 'spine', 'head'): out[n] = (-v[0], v[1], -v[2])
        elif n == 'hip': out[n] = (-v[0], v[1], v[2])
        elif n[0] in 'LR' and n not in ('Lt', 'Rt', 'Ly', 'Ry'): out[('R' if n[0] == 'L' else 'L') + n[1:]] = v
        else: out[n] = v
    return out


def pump(side, style):
    """running: hands low, blades ahead and a little out, each arm swinging against its own leg"""
    m = 1 if side == 'R' else -1; W = STYLE[style]; c = lambda t: m * np.cos(2 * np.pi * (t - .06)); d = lambda t: np.cos(4 * np.pi * (t - .04)); w = 0 if style == 'rogue' else 1
    return lambda t: {side + 'sh': (2, 9 * c(t)), side + 'h': (.70 + .04 * w - .12 * c(t), -.52 - .02 * w + .07 * c(t) + .02 * d(t), .12 + .46 * c(t)), side + 'e': (.9, -.25, -1),
                      side + 'b': (.26 + .04 * w - .14 * c(t), .30 + .16 * w + .24 * c(t) + .05 * d(t), .90), side + 'f': FIST, 'bend': 50}


def alive(t):
    """weight drifts from foot to foot and the two blades circle, never together"""
    return dict(hip=(.016 * S(t, 4), -.008 + .010 * S(t, 2, .1), .010 * S(t, 4, .2)), hipR=(1.6 * S(t, 4, .1), 0, 1.2 * S(t, 4)), spine=(-1.2 * S(t, 4, .1), 1.6 * S(t, 2, .2), -1.4 * S(t, 4)),
                Lh=(.014 * S(t, 4, .3), .024 * S(t, 2, .25), .018 * S(t, 4, .1)), Rh=(.014 * S(t, 4, .55), .024 * S(t, 2, .35), .02 * S(t, 4, .6)),
                Lb=(.06 * S(t, 4), .08 * S(t, 2), 0), Rb=(.06 * S(t, 4, .5), .08 * S(t, 2, .5), 0), Lsh=(1.2 * S(t, 2, .2), 0), Rsh=(1.2 * S(t, 2, .2), 0))


def build(style):
    W = STYLE[style]; R = W['ready']; g = W['big']; o = W['wide']
    idle = dict(keys=[(0, R), (1.7, dict(head=(0, 3, 0))), (2.2, dict(head=(16, 2, 0))), (3.0, dict(head=(14, 2, 0))), (3.5, dict(head=(0, 3, 0))), (4, {})], seconds=4, loop=True, wave=alive, step=2)
    # One hand: from high outside, down across the body. The other hand draws back to where its own cut begins.
    feet = dict(Lt=(.145 + o, 0, Z + .24), Rt=(.165 + o, 0, Z - .20), Ly=(8, 0), Ry=(30, 14))
    def cut(low, mirror):
        """right hand cuts. low = the level of the hip"""
        q = lambda **k: flip(k) if mirror else k
        y = 1 if not mirror else -1
        return [
            (0, dict(R, **feet, **q(hip=(-.01, low, .02), hipR=(-18, 6, 0), spine=(-22, 6, 0), Rh=(.80 * g, .20, .06), Rb=(.18, .80, -.35), Rsh=(9, -6), Lh=(.38, -.40, .58), Lb=(-.45, .62, .62), Lsh=(2, 10)))),
            (.05, q(hip=(-.02, low, .02), hipR=(-24, 5, 2), spine=(-30, 3, 2), Rh=(.80 * g, .32, -.04), Rb=(.20, .66, -.72), Rsh=(12, -10), Lh=(.30, -.34, .64), Lsh=(2, 14))),
            (.095, q(hipR=(-6, 8, 0), spine=(-2, 12, 0), Rh=(.44 * g, .10, .74), Rb=(.10, .88, .42), Rsh=(8, 6))),
            (HIT, q(hip=(.01, low - .05, .10), hipR=(10, 11, 0), spine=(24, 18, -3), Rh=(.04, -.16, .95), Rb=(-.42, .20, .88), Rsh=(4, 18), Lh=(.62, -.20, .22), Lb=(.10, .80, .30), Lsh=(6, -4))),
            (.175, q(hip=(.02, low - .06, .11), hipR=(16, 11, 0), spine=(32, 19, -4), Rh=(-.30, -.40, .68), Rb=(-.95, -.14, .22), Lh=(.76 * g, .06, .06), Lb=(.18, .86, -.10), Lsh=(9, -8))),
            (.27, q(hipR=(18, 9, 0), spine=(32, 14, -2), Rh=(-.26, -.48, .56), Rb=(-.90, .10, .40), Lh=(.80 * g, .18, .05), Lb=(.18, .80, -.35))),
            (.40, q(hip=(.01, low - .02, .06), hipR=(14, 7, 0), spine=(20, 8, 0), Rh=(.38, -.42, .56), Rb=(-.45, .60, .62), Lh=(.78 * g, .10, .10), Lb=(.16, .82, -.20))),
            (.64, dict(R))]
    low = -.10 + W['low']
    # Both: up and open, then the two blades come down across each other, the whole weight behind them.
    both = [
        (0, dict(R, **feet, hip=(0, -.08, .02), hipR=(0, 4, 0), spine=(0, 4, 0), Rh=(.80 * g, .16, .10), Lh=(.80 * g, .16, .10), Rb=(.20, .84, -.2), Lb=(.20, .84, -.2), Rsh=(10, -6), Lsh=(10, -6))),
        (.055, dict(hip=(0, -.045, .0), spine=(0, -10, 0), head=(0, -2, 0), Rh=(.76 * g, .48, -.02), Lh=(.76 * g, .48, -.02), Rb=(.22, .62, -.75), Lb=(.22, .62, -.75), Rsh=(16, -10), Lsh=(16, -10), Lt=(.145 + o, .05, Z + .30))),
        (.10, dict(hip=(0, -.09, .08), spine=(0, 12, 0), Rh=(.44 * g, .28, .76), Lh=(.44 * g, .22, .78), Rb=(.10, .92, .30), Lb=(.10, .92, .30), Rsh=(10, 8), Lsh=(10, 8))),
        (HIT, dict(hip=(0, -.18, .15), spine=(0, 28, 0), head=(0, 6, 0), Rh=(.06, -.10, .95), Lh=(.06, -.26, .90), Rb=(-.46, .22, .86), Lb=(-.46, .16, .88), Rsh=(4, 18), Lsh=(4, 18), Lt=(.145 + o, 0, Z + .38), Ry=(24, 30))),
        (.18, dict(hip=(0, -.21, .16), spine=(0, 33, 0), Rh=(-.24, -.40, .70), Lh=(-.24, -.54, .62), Rb=(-.92, -.24, .30), Lb=(-.92, -.24, .30))),
        (.29, dict(hip=(0, -.19, .15), spine=(0, 27, 0), Rh=(-.14, -.46, .62), Lh=(-.14, -.60, .54), Rb=(-.86, -.05, .5), Lb=(-.86, -.05, .5))),
        (.44, dict(hip=(0, -.12, .08), spine=(0, 14, 0), Rh=(.62, -.40, .46), Lh=(.62, -.40, .52), Rb=(.10, .45, .88), Lb=(.10, .55, .82), Lt=(.145 + o, .02, Z + .28), Ry=(30, 10))),
        (.70, dict(R))]
    return dict(DualIdle=idle, DualRight=dict(keys=cut(low, False), seconds=.64), DualLeft=dict(keys=cut(low, True), seconds=.64), DualBoth=dict(keys=both, seconds=.70))
