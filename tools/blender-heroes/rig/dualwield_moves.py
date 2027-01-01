"""The moves of two weapons at once. Read dualwield.py first; the words are explained in moves.py and body.py.

Hands: [out, up, forward] from the middle of the shoulders in arm lengths, blade: which way it points, both turned with the chest.
A swing is written in real seconds for a hero who strikes every BEAT seconds, HIT is when the blade meets the enemy (the same numbers as
DUAL in js/data/dualWield.js). The hand that has just cut ends where its next cut begins, and while one hand cuts the other
draws back, so neither ever hangs: right, left, then both together."""
import numpy as np
from body import FIST
S = lambda t, per, ph=0: np.sin(2 * np.pi * (t / per + ph))
BEAT, HIT = .40, .13

STYLES = dict(heroRogue='rogue', heroDawnguard='arena', heroSolar='arena', heroNolan='arena', heroNolan2='arena', heroWarrior='arena')
Z = -.055
# rogue: low, narrow and quick. arena (the Gladiator): wide and planted, bigger circles, for swords, axes and maces.
STYLE = dict(
    rogue=dict(low=0., wide=0., big=1.,
        ready=dict(hip=(0, -.085, 0), hipR=(-14, 7, 0), spine=(4, 12, 0), head=(0, 3, 0), Lsh=(2, 6), Rsh=(2, 2), frame=1, knee=8, bend=50,
                   Lh=(.52, -.34, .62), Rh=(.74, -.56, .30), Le=(1, -.6, -.6), Re=(1, -.5, -.7), Lb=(.42, .86, .28), Rb=(.62, .10, .78), Lf=FIST, Rf=FIST,
                   Lt=(.135, 0, Z + .16), Rt=(.165, 0, Z - .16), Ly=(8, 0), Ry=(34, 0))),
    arena=dict(low=-.03, wide=.03, big=1.05,
        ready=dict(hip=(0, -.075, 0), hipR=(-16, 4, 0), spine=(4, 8, 0), head=(0, 3, 0), Lsh=(2, 6), Rsh=(2, 0), frame=1, knee=10, bend=48,
                   Lh=(.68, -.56, .42), Rh=(.70, -.70, .20), Le=(1, -.45, -.6), Re=(1, -.4, -.7), Lb=(.58, .34, .74), Rb=(.52, -.24, .82), Lf=FIST, Rf=FIST,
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
    # forward: the fist comes up in front of the chest; back: it goes past the hip, elbow behind him
    return lambda t: {side + 'sh': (3, 13 * c(t)), side + 'h': (.62 + .06 * w - .16 * c(t), -.46 + .15 * c(t) + .02 * d(t), .10 + .62 * c(t)), side + 'e': (.45, -.35, -1),
                      side + 'b': (.34 + .04 * w - .22 * c(t), .34 + .10 * w + .40 * c(t) + .05 * d(t), .86 - .20 * c(t)), side + 'f': FIST, 'bend': 50}


TWIST = 13   # degrees the shoulders turn with every step while running, on top of the run's own

def alive(t):
    """weight drifts from foot to foot and the two blades circle, never together"""
    return dict(hip=(.016 * S(t, 4), -.008 + .010 * S(t, 2, .1), .010 * S(t, 4, .2)), hipR=(1.6 * S(t, 4, .1), 0, 1.2 * S(t, 4)), spine=(-1.2 * S(t, 4, .1), 1.6 * S(t, 2, .2), -1.4 * S(t, 4)),
                Lh=(.014 * S(t, 4, .3), .024 * S(t, 2, .25), .018 * S(t, 4, .1)), Rh=(.014 * S(t, 4, .55), .024 * S(t, 2, .35), .02 * S(t, 4, .6)),
                Lb=(.06 * S(t, 4), .08 * S(t, 2), 0), Rb=(.06 * S(t, 4, .5), .08 * S(t, 2, .5), 0), Lsh=(1.2 * S(t, 2, .2), 0), Rsh=(1.2 * S(t, 2, .2), 0))


def build(style):
    W = STYLE[style]; R = W['ready']; g = W['big']; o = W['wide']
    idle = dict(keys=[(0, R), (1.7, dict(head=(0, 3, 0))), (2.2, dict(head=(16, 2, 0))), (3.0, dict(head=(14, 2, 0))), (3.5, dict(head=(0, 3, 0))), (4, {})], seconds=4, loop=True, wave=alive, step=2)
    # One hand: from high outside, down across the body. The other hand draws back to where its own cut begins.
    feet = dict(Lt=(.150 + o, 0, Z + .32), Rt=(.170 + o, 0, Z - .24), Ly=(8, 0), Ry=(30, 14))
    def cut(low, mirror):
        """right hand cuts. low = the level of the hip"""
        q = lambda **k: flip(k) if mirror else k
        y = 1 if not mirror else -1
        return [
            (0, dict(R, **feet, **q(hip=(-.01, low, .02), hipR=(-20, 6, 0), spine=(-26, 6, 0), Rh=(.80 * g, .20, .06), Rb=(.18, .80, -.35), Rsh=(9, -6), Lh=(.38, -.40, .58), Lb=(-.45, .62, .62), Lsh=(2, 10)))),
            (.05, q(hip=(-.02, low, .02), hipR=(-30, 5, 2), spine=(-40, 2, 3), Rh=(.80 * g, .32, -.04), Rb=(.20, .66, -.72), Rsh=(12, -10), Lh=(.30, -.34, .64), Lsh=(2, 14))),
            (.095, q(hipR=(-6, 8, 0), spine=(-2, 12, 0), Rh=(.44 * g, .10, .74), Rb=(.10, .88, .42), Rsh=(8, 6))),
            (HIT, q(hip=(.01, low - .08, .15), hipR=(16, 12, 0), spine=(30, 19, -3), Rh=(.04, -.16, .95), Rb=(-.42, .20, .88), Rsh=(4, 18), Lh=(.62, -.20, .22), Lb=(.10, .80, .30), Lsh=(6, -4))),
            (.175, q(hip=(.02, low - .10, .16), hipR=(26, 12, 0), spine=(44, 20, -5), Rh=(-.30, -.40, .68), Rb=(-.95, -.14, .22), Lh=(.76 * g, .06, .06), Lb=(.18, .86, -.10), Lsh=(9, -8))),
            (.27, q(hip=(.02, low - .08, .14), hipR=(24, 10, 0), spine=(40, 15, -3), Rh=(-.26, -.48, .56), Rb=(-.90, .10, .40), Lh=(.80 * g, .18, .05), Lb=(.18, .80, -.35))),
            (.40, q(hip=(.01, low - .02, .06), hipR=(14, 7, 0), spine=(20, 8, 0), Rh=(.38, -.42, .56), Rb=(-.45, .60, .62), Lh=(.78 * g, .10, .10), Lb=(.16, .82, -.20))),
            (.64, dict(R))]
    low = -.10 + W['low']
    # Both: up and open, then the two blades come down across each other, the whole weight behind them.
    both = [
        (0, dict(R, **feet, hip=(0, -.08, .02), hipR=(0, 4, 0), spine=(0, 4, 0), Rh=(.92 * g, .16, .10), Lh=(.92 * g, .16, .10), Rb=(.45, .80, -.2), Lb=(.45, .80, -.2), Rsh=(10, -6), Lsh=(10, -6))),
        (.055, dict(hip=(0, -.045, .0), spine=(0, -12, 0), head=(0, -2, 0), Rh=(1.0 * g, .40, -.06), Lh=(1.0 * g, .40, -.06), Rb=(.60, .62, -.50), Lb=(.60, .62, -.50), Rsh=(16, -14), Lsh=(16, -14), Lt=(.150 + o, .05, Z + .36))),
        (.10, dict(hip=(0, -.10, .10), spine=(0, 14, 0), Rh=(.56 * g, .20, .72), Lh=(.56 * g, .14, .74), Rb=(.30, .80, .52), Lb=(.30, .80, .52), Rsh=(10, 8), Lsh=(10, 8))),
        (HIT, dict(hip=(0, -.20, .18), spine=(0, 29, 0), head=(0, 6, 0), Rh=(.06, -.02, .95), Lh=(.06, -.26, .90), Rb=(-.46, .16, .88), Lb=(-.46, .10, .88), Rsh=(4, 18), Lsh=(4, 18), Lt=(.150 + o, 0, Z + .44), Ry=(24, 32))),
        (.18, dict(hip=(0, -.23, .19), spine=(0, 33, 0), Rh=(-.18, -.22, .84), Lh=(-.18, -.42, .78), Rb=(-.86, .02, .50), Lb=(-.86, .02, .50))),
        (.29, dict(hip=(0, -.20, .17), spine=(0, 22, 0), Rh=(.46, -.34, .70), Lh=(.46, -.42, .70), Rb=(.10, .02, .99), Lb=(.10, .02, .99), Rsh=(2, 6), Lsh=(2, 6))),
        (.40, dict(hip=(0, -.15, .11), spine=(0, 14, 0), Rh=(.88, -.42, .36), Lh=(.88, -.42, .36), Rb=(.76, .18, .62), Lb=(.76, .18, .62), Lt=(.150 + o, .02, Z + .32), Ry=(30, 12))),
        (.70, dict(R))]
    return dict(DualIdle=idle, DualRight=dict(keys=cut(low, False), seconds=.64), DualLeft=dict(keys=cut(low, True), seconds=.64), DualBoth=dict(keys=both, seconds=.70))
