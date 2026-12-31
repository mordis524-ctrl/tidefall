"""Every move of the big rock crab. 30 pictures a second. HIT = the second the blow lands. Turning vectors: +x = nose down, +y = his left side down, +z = turns to his left (seen from above, against the clock)."""
import numpy as np
from rig import A, LEGS
FPS = 30
UPB, UPS = A(-.6, .8, 0), A(-.55, -.83, 0)       # lifts the big claw (his right), lifts the small one
def ease(keys, t):
    """keys: [(second, value), ...], soft at every key. A third entry: 'in' (starts slow, lands hard) or 'out' (starts hard, ends soft)"""
    if t <= keys[0][0]: return np.asarray(keys[0][1], float)
    for a, b in zip(keys, keys[1:]):
        if t <= b[0]:
            k = (t - a[0]) / (b[0] - a[0]); how = b[2] if len(b) > 2 else ''; k = k ** 3 if how == 'in' else 1 - (1 - k) ** 3 if how == 'out' else k * k * (3 - 2 * k)
            return np.asarray(a[1], float) * (1 - k) + np.asarray(b[1], float) * k
    return np.asarray(keys[-1][1], float)
S = np.sin; TAU = 2 * np.pi
GROUP = {'L1': 0, 'L3': 0, 'R2': 0, 'R4': 0, 'L2': .5, 'L4': .5, 'R1': .5, 'R3': .5}
def step(rig, t, T, way, high=.34, duty=.6, stance=0):
    """feet on a loop: on the ground they slide against `way` exactly as fast as he moves, then swing forward. way = meters he covers in one loop"""
    f = {}
    for i, l in enumerate(LEGS):
        k = (t / T + GROUP[l] + .035 * (i % 4)) % 1; w = np.asarray(way, float) * duty
        if k < duty: o = w * (.5 - k / duty); z = 0
        else: q = (k - duty) / (1 - duty); q2 = q * q * (3 - 2 * q); o = w * (q2 - .5); z = high * S(np.pi * q) ** .8
        out = np.sign(rig.tip[l][0]); f[l] = (rig.tip[l] + o + A(0, 0, z) + A(out * stance, 0, 0), .35 * z / high * .6)
    return f
def feet(rig, fn=lambda l, p: (p, 0)): return {l: fn(l, rig.tip[l].copy()) for l in LEGS}
def breathe(t, T, k=1):
    a = TAU * t / T; return dict(at=A(0, 0, .045 * S(a) * k), body=A(.012 * S(a), 0, 0), shell=A(-.012 * S(a - .5), 0, 0), stalkL=A(.05 * S(a * 2), .05 * S(a), 0), stalkR=A(.05 * S(a * 2 + 1), .05 * S(a + .8), 0), mouthL=A(0, 0, .12 * S(a * 3)), mouthR=A(0, 0, -.12 * S(a * 3)),
        big1=UPB * (.05 * S(a - .6)), small1=UPS * (.06 * S(a - .9)), big4=A(0, .10 + .10 * S(a - .4), 0) * 0, weed=A(.12 * S(a - 1), 0, .1 * S(a)), lidL=A(0, 0, 0), lidR=A(0, 0, 0))
def add(p, **q):
    for k, v in q.items(): p[k] = p.get(k, A(0, 0, 0)) + v
    return p
TUCK = 1.62                                      # how deep he sits when he is a rock
def rock(rig, k, sink=0):
    """k = 0 standing, 1 = a boulder: down in the sand, legs under him, claws against the shell, eyes in"""
    p = dict(at=A(0, 0, -(TUCK + sink) * k), sit=A(0, 0, -.12) * k, big1=(UPB * .42 + A(0, 0, .18)) * k, big2=A(0, 0, .45) * k, big3=A(.15, 0, .30) * k, small1=A(.25, .35, -.55) * k, small2=A(0, 0, -.7) * k, small3=A(0, 0, -.6) * k, stalkL=A(2.1, 0, -.4) * k, stalkR=A(2.1, 0, .4) * k)
    def f(l, q): j = np.clip((k - .5) / .5, 0, 1); return (q * (1 - .12 * k * A(1, 1, 0)), 0, j * j * (3 - 2 * j))
    return p, {l: f(l, rig.tip[l].copy()) for l in LEGS}

def idle(rig):
    T = 3.2; return T, lambda t: (breathe(t, T), feet(rig)), dict(loop=True)
def walk(rig):
    T, way = 1.0, A(0, -1.75, 0)                 # 1.75 meters a second
    def f(t):
        a = TAU * t / T; p = breathe(t, T, 0); return add(p, at=A(.05 * S(a), 0, .05 * S(2 * a) - .04), body=A(.03 * S(2 * a), .045 * S(a), .035 * S(a + 1)), shell=A(.02 * S(2 * a - .8), .03 * S(a - .7), 0), big1=UPB * (.10 + .07 * S(2 * a - 1)), small1=UPS * (.10 + .08 * S(2 * a))), step(rig, t, T, way, stance=-.14)
    return T, f, dict(loop=True, speed=1.75)
def rush(rig):
    T, way = .46, A(-3.3, 0, 0)                  # 7.2 meters a second to his right, the big claw first
    def f(t):
        a = TAU * t / T; p = breathe(t, T, 0); q = add(p, at=A(0, 0, -.12 + .09 * S(2 * a)), body=A(.03, -.15 + .03 * S(2 * a), .05 * S(a)), shell=A(0, .06 * S(2 * a - 1), 0), big1=UPB * .28 + A(0, 0, -.30), big2=A(0, 0, -.35), big3=A(0, .0, -.2), small1=UPS * .3 + A(0, 0, .35), stalkL=A(0, -.35, 0), stalkR=A(0, -.35, 0), weed=A(0, .7 + .2 * S(4 * a), 0))
        F = step(rig, t, T, way, high=.36, duty=.36, stance=-.16); return q, F
    return T, f, dict(loop=True, speed=round(3.3 / .46, 2))
def rushWind(rig):
    T = .95                                      # he leans away, digs in, scrapes the sand, and off he goes
    def f(t):
        p = breathe(t, 3.2, .3); lean = ease([(0, 0), (.45, 1), (.74, 1.08), (.95, -.35, 'in')], t)
        add(p, at=A(.28, 0, -.30) * lean, body=A(.03, .17, 0) * lean, big1=UPB * .55 * ease([(0, 0), (.45, 1), (.95, .5)], t) + A(0, 0, -.30) * ease([(.5, 0), (.95, 1)], t), big2=A(0, 0, -.35) * ease([(0, 0), (.95, 1)], t), small1=UPS * .3 * ease([(0, 0), (.6, 1)], t), stalkL=A(0, -.35, 0) * ease([(0, 0), (.4, 1)], t), stalkR=A(0, -.35, 0) * ease([(0, 0), (.4, 1)], t))
        def g(l, q):
            if l in ('R1', 'R3'): k = max(0, S(TAU * (t - .25) / .24)) * (.25 < t < .73); q += A(-.25 * k, 0, .22 * k)
            return (q, 0)
        return p, feet(rig, g)
    return T, f, {}
def rushEnd(rig):
    T = 1.5                                      # his legs brake, his heavy shell wants to go on, he sways: a short opening
    def f(t):
        p = breathe(t, 3.2, .4); k = ease([(0, .4), (.22, 1, 'out'), (.6, -.55), (.95, .28), (1.25, -.1), (1.5, 0)], t); hold = ease([(0, 1), (.9, .4), (1.5, 0)], t)
        add(p, at=A(-.34 * k, 0, -.16 * abs(k)), body=A(0, -.16 * k, 0), shell=A(0, -.05 * k, 0), big1=UPB * .28 * hold + A(0, 0, -.30) * hold, big2=A(0, 0, -.35) * hold, small1=UPS * .35 * hold, stalkL=A(0, -.5 * k, 0), stalkR=A(0, -.5 * k, 0), weed=A(0, .9 * k, 0))
        s = ease([(0, 1), (.5, 1), (1.3, 0)], t); return p, feet(rig, lambda l, q: (q + A(-.22 * s, 0, .14 * max(0, S(np.pi * np.clip((t - .55 - .08 * int(l[1])) / .4, 0, 1)))), 0))
    return T, f, {}
def slam(rig):
    T, H = 4.3, 1.10                             # up it goes (watch the claw!), down, STUCK from 1.15 to 3.35, then he tears it out
    def f(t):
        p = breathe(t, 3.2, .3); up = ease([(0, 0), (.55, .9), (.88, 1.05), (1.10, -.27, 'in'), (3.35, -.27), (3.62, .35, 'out'), (4.3, 0)], t); b = ease([(0, 0), (.6, 1), (.9, 1.08), (1.10, -1, 'in'), (3.35, -1), (3.62, .5, 'out'), (4.3, 0)], t)
        tug = (1.45 < t < 3.35) * S(np.pi * ((t - 1.45) / .633 % 1)) ** 2 * (1 + .25 * int((t - 1.45) / .633)); shut = ease([(0, 0), (.6, 1), (1.05, 0), (3.5, 0), (4.3, 0)], t)
        add(p, at=A(.10 * b, .12 * max(b, 0) - .24 * max(-b, 0) + .16 * tug, .05 * max(b, 0) - .16 * max(-b, 0) + .07 * tug), body=A(-.13 * max(b, 0) + .15 * max(-b, 0) - .06 * tug, .12 * max(b, 0) - .05 * max(-b, 0), .10 * max(b, 0) + .05 * tug * S(t * 31)), shell=A(-.05 * b, 0, 0),
            big1=UPB * 1.05 * up + A(0, 0, -.30) * max(b, 0), big2=UPB * .45 * max(up, 0) + UPB * .10 * tug, big3=UPB * -.25 * max(up, 0) + A(.12, 0, 0) * max(-b, 0) - A(.16, 0, 0) * tug, big4=A(-.28, 0, 0) * shut, small1=UPS * (.35 * abs(b) + .25 * tug), small4=A(.2, 0, 0) * tug, stalkL=A(-.18 * b + .15 * tug, 0, 0), stalkR=A(-.18 * b + .15 * tug, .2 * tug, 0), lidL=A(-.45, 0, 0) * (1.2 < t < 3.4) * ease([(1.2, 0), (1.35, 1), (3.0, 1), (3.4, 0)], t), lidR=A(-.45, 0, 0) * ease([(1.2, 0), (1.35, 1), (3.0, 1), (3.4, 0)], t), mouthL=A(0, 0, .25 * tug), mouthR=A(0, 0, -.25 * tug), weed=A(.4 * b, 0, 0))
        dig = ease([(1.45, 0), (1.7, 1), (3.35, 1), (3.8, 0)], t) if t > 1.45 else 0
        return p, feet(rig, lambda l, q: (q + A(0, -.10 * dig * (l[1] in '12'), .10 * tug * (l in ('L1', 'R2')) * S(t * 20) ** 2), 0))
    return T, f, dict(hit=H, stuck=[1.15, 3.35])
def snap(rig):
    T, H = 1.25, .52                             # the small claw: open, back, and a quick pinch in front
    def f(t):
        p = breathe(t, 3.2, .3); k = ease([(0, 0), (.36, -1), (.52, 1, 'in'), (.68, 1), (1.25, 0)], t); o = ease([(0, 0), (.34, 1), (.49, 1), (.54, 0, 'in'), (1.25, 0)], t); f_, b_ = max(k, 0), max(-k, 0)
        return add(p, at=A(-.05 * k, -.32 * f_ + .16 * b_, -.10 * f_), body=A(.09 * f_ - .06 * b_, 0, -.16 * f_ + .14 * b_), small1=UPS * (.45 * b_ + .30 * f_) + A(0, 0, .45 * b_ - .25 * f_), small2=A(0, 0, .5 * f_ - .1 * b_), small3=A(0, 0, .55 * f_), small4=A(0, 0, .55) * o, stalkL=A(.2 * k, 0, 0), stalkR=A(.2 * k, 0, 0)), feet(rig)
    return T, f, dict(hit=H)
def fold(rig):
    T = .75                                      # clack: he drops and is a rock
    def f(t):
        k = ease([(0, 0), (.12, -.06), (.52, 1.04, 'in'), (.75, 1)], t); p, F = rock(rig, np.clip(k, 0, 1.04)); b = breathe(t, 3.2, .2 * (1 - np.clip(k, 0, 1))); return add(b, **p) if True else p, F
    return T, f, dict(hard=.5)
def folded(rig):
    T = 2.4                                      # a rock that breathes a little and rattles once: he is not a rock
    def f(t):
        p, F = rock(rig, 1); j = max(0, 1 - abs(t - 1.7) / .22) * S(t * 60); return add(p, at=A(0, 0, .02 * S(TAU * t / T)), shell=A(.012 * j, .018 * j, 0)), F
    return T, f, dict(loop=True)
def unfold(rig):
    T = .9                                       # out again, angry, up a little too high and down
    def f(t):
        k = ease([(0, 1), (.15, 1.02), (.5, -.03, 'out'), (.9, 0)], t); p, F = rock(rig, np.clip(k, 0, 1.02)); hop = ease([(.2, 0), (.5, 1), (.9, 0)], t); b = breathe(t, 3.2, .2)
        return add(add(b, **p), at=A(0, 0, .12 * hop), big1=UPB * .35 * hop, small1=UPS * .5 * hop, body=A(-.07 * hop, 0, 0)), F
    return T, f, dict(open=.45)
def rise(rig):
    T = 4.6                                      # THE ENTRANCE: a rock on the beach. One eye. The rock shakes, legs come out one side after the other, he stands, sand runs off, both claws up
    def f(t):
        k = ease([(0, 1), (1.5, 1), (1.75, .93), (2.05, .95), (2.75, .30), (3.2, -.05, 'out'), (3.6, 0)], t); p, F = rock(rig, np.clip(k, 0, 1), .06); peek = ease([(.35, 0), (.6, 1), (1.45, 1), (1.7, .7), (2.1, 1), (4, 1)], t)
        sh = ease([(1.45, 0), (1.7, 1), (2.6, .5), (3.3, 0)], t); shake = S(t * 38) * sh; tilt = ease([(1.6, 0), (2.25, 1), (2.75, -.5), (3.2, 0)], t); roar = ease([(3.15, 0), (3.5, 1), (4.05, 1), (4.6, 0)], t)
        b = breathe(t, 3.2, np.clip(1 - k, 0, 1) * .6); add(b, **p)
        look = ease([(.6, 0), (.8, .5), (1.0, -.5), (1.3, 0)], t); b['stalkL'] = b['stalkL'] * (1 - .92 * peek) + A(0, 0, look * peek)
        add(b, at=A(.02 * shake, 0, .10 * roar), body=A(-.16 * roar, .13 * tilt + .012 * shake, .03 * S(t * 26) * roar), shell=A(0, .02 * shake, 0), big1=UPB * 1.0 * roar, big2=UPB * .35 * roar, big4=A(-.25, 0, 0) * roar * (.5 + .5 * S(t * 17)), small1=UPS * 1.0 * roar, small4=A(0, 0, .4) * roar * (.5 + .5 * S(t * 17 + 2)), mouthL=A(0, 0, .4) * roar, mouthR=A(0, 0, -.4) * roar, lidL=A(-.3, 0, 0) * roar, lidR=A(-.3, 0, 0) * roar)
        for i, l in enumerate(LEGS):              # his left legs come out first, then the right ones
            j = ease([(1.75 + .09 * i, 1), (2.45 + .09 * i, 0)], t); _, G = rock(rig, float(j), .06); F[l] = G[l] if t < 3.3 else (rig.tip[l], 0)
        return b, F
    return T, f, dict(eye=.4, shake=1.5, roar=3.3)
def roar(rig):
    T = 1.7
    def f(t):
        r = ease([(0, 0), (.4, 1), (1.1, 1), (1.7, 0)], t); d = ease([(0, 0), (.18, 1), (.4, 0)], t); b = breathe(t, 3.2, .3)
        return add(b, at=A(0, 0, .10 * r - .18 * d), body=A(-.16 * r + .06 * d, 0, .03 * S(t * 26) * r), big1=UPB * 1.0 * r, big2=UPB * .35 * r, big4=A(-.25, 0, 0) * r * (.5 + .5 * S(t * 17)), small1=UPS * 1.0 * r, small4=A(0, 0, .4) * r * (.5 + .5 * S(t * 17 + 2)), mouthL=A(0, 0, .4) * r, mouthR=A(0, 0, -.4) * r, lidL=A(-.3, 0, 0) * r, lidR=A(-.3, 0, 0) * r), feet(rig)
    return T, f, dict(hit=.4)
def stunned(rig):
    T = 1.8                                      # dizzy: low, swaying, eyes going around, both claws hanging
    def f(t):
        a = TAU * t / T; b = breathe(t, T, .5); return add(b, at=A(.10 * S(a), 0, -.36), body=A(.10 + .03 * S(2 * a), .07 * S(a), .03 * S(a + 1)), shell=A(0, .03 * S(a - .8), 0), big1=UPB * -.05, small1=UPS * -.10, stalkL=A(.35 * S(a), .35 * np.cos(a), 0), stalkR=A(.35 * S(a + 2), .35 * np.cos(a + 2), 0), lidL=A(.35, 0, 0), lidR=A(.35, 0, 0)), feet(rig, lambda l, q: (q + A(np.sign(q[0]) * .10, 0, 0), 0))
    return T, f, dict(loop=True)
def hurt(rig):
    T = .5
    def f(t): k = ease([(0, 0), (.08, 1, 'out'), (.5, 0)], t); return add(breathe(t, 3.2, .3), at=A(0, -.12, -.08) * k, body=A(.07, .05, 0) * k, stalkL=A(.4, 0, 0) * k, stalkR=A(.4, 0, 0) * k, lidL=A(.5, 0, 0) * k, lidR=A(.5, 0, 0) * k, small1=UPS * .3 * k), feet(rig)
    return T, f, {}
def crack(rig):
    T = 2.4                                      # A STONE BREAKS OFF: he is thrown on his nose, turns and turns, and shakes it off
    def f(t):
        k = ease([(0, 0), (.14, 1, 'out'), (1.3, .8), (1.9, 0)], t); j = ease([(0, 1), (1.4, .5), (2.0, 0)], t); r = ease([(1.6, 0), (1.95, 1), (2.4, 0)], t); s = S(t * 24) * j * (t > .12)
        return add(breathe(t, 3.2, .3), at=A(.05 * s, -.35 * k, -.42 * k + .08 * r), body=A(.24 * k - .08 * r, .04 * s, .05 * s), shell=A(.03 * s, .03 * s, 0), big1=UPB * (-.05 * k + .4 * r), small1=UPS * (.7 * k + .4 * r), stalkL=A(.5 * k, .3 * s, 0), stalkR=A(.5 * k, -.3 * s, 0), lidL=A(.6 * k, 0, 0), lidR=A(.6 * k, 0, 0), mouthL=A(0, 0, .5 * k), mouthR=A(0, 0, -.5 * k)), feet(rig, lambda l, q: (q + A(np.sign(q[0]) * .16 * k, -.18 * k * (l[1] == '1'), 0), 0))
    return T, f, dict(breaks=.12)
def fall(rig):
    T = 3.4                                      # the end: he rears up, his legs give way one side after the other, he sits down in the sand. The tide does the rest
    def f(t):
        r = ease([(0, 0), (.5, 1), (1.05, 0, 'in')], t); d = ease([(.75, 0), (1.35, 1, 'in'), (1.55, .93), (1.8, 1)], t); tilt = ease([(.6, 0), (1.15, 1), (1.4, .35), (1.8, .45)], t); g = ease([(1.6, 0), (2.8, 1)], t)
        def F(l, q): s = np.sign(q[0]); return (q + A(s * .55 * d, 0, .05 * d), .55 * d)
        return add(breathe(t, 3.2, .3 * (1 - g)), at=A(0, .1 * r, .12 * r - .92 * d), body=A(-.18 * r + .05 * d, .16 * tilt, 0), shell=A(.04 * d, 0, 0), big1=UPB * (.9 * r + .12 * d) + A(0, 0, -.25) * d, big2=A(0, 0, -.25) * d, small1=UPS * (.9 * r + .62 * d), small2=A(0, 0, .2) * d, stalkL=A(-.2 * r + .7 * g, 0, 0), stalkR=A(-.2 * r + .7 * g, 0, 0), lidL=A(.95 * g, 0, 0), lidR=A(.95 * g, 0, 0), weed=A(.5 * g, 0, 0)), feet(rig, F)
    return T, f, dict(down=1.35)
ALL = dict(idle=idle, walk=walk, stunned=stunned, rise=rise, roar=roar, slam=slam, snap=snap, rushWind=rushWind, rush=rush, rushEnd=rushEnd, fold=fold, folded=folded, unfold=unfold, hurt=hurt, crack=crack, fall=fall)
