# The village gate of the new Bellwake Vale: a heavy drawbridge, pulled up on ropes, hangs as a door between two rough stone shoulders.
#   python3 tools/atelier/newvale/gate.py [far|near]      -> assets/models/blender/newvale/gate.glb with gate (near) and gateFar.   `gate.py open` -> gateOpen.glb (switch villageRaid): the same gate in parts that move: gateStand, gateStandFar, gateStreet (it folds down), gateWeights (they go up). Front = +z, meters 1:1, numbers: GATE in js/data/land/newvale/buildings.js
from mason import *
PART = 'all'          # 'stand' = without the ropes and weights that move, 'weights' = only those two boulders
G, = numbers('GATE'); L, W = G['len'], G['w']; H2 = W / 2; far = lambda a, b: b if FAR.on else a; sin, cos, pi, tau = math.sin, math.cos, math.pi, math.tau
def street(K, z=.35): return K.at(0, 0, z, pitch=90)          # in here y points out of the hanging street, x runs across it and "up" is -z
def ball(K, x, y, z, r, slot, n=7): K.turn(x, z, [(0, y - r), (r * .8, y - r * .6), (r, y), (r * .72, y + r * .68), (0, y + r)], far(n, 4), slot, PLAIN, sharp=80)
def rope(K, a, b, r=.17, sag=0, n=5, slot='rope'):
    a, b = V(a), V(b); m = far(max(1, 6 if sag else 1), 1); f = lambda t: a.lerp(b, t) + Vector((0, -sag * sin(t * pi), 0))
    for i in range(m): K.rod(f(i / m), f((i + 1) / m), r, slot, PLAIN, far(n, 3))
def wheel(K, c, r, w, slot='wood', yaw=90):          # pulley, axis along x when yaw = 90
    with K.at(*c, yaw=yaw):
        with K.at(pitch=90):
            K.turn(0, 0, [(.02, -w / 2), (r * .98, -w / 2), (r, -w * .34), (r * .82, 0), (r, w * .34), (r * .98, w / 2), (.02, w / 2)] if not FAR.on else [(.02, -w / 2), (r, -w / 2), (r, w / 2), (.02, w / 2)], far(14, 7), slot, PLAIN, sharp=30)
            if not FAR.on:
                for y in (-w / 2, w / 2):
                    for i in range(3): a = i * pi / 3; K.rod((sin(a) * r * .85, y, cos(a) * r * .85), (-sin(a) * r * .85, y, -cos(a) * r * .85), .07, 'woodDark', PLAIN, 4)
            K.turn(0, 0, [(.02, -w * .9), (r * .24, -w * .9), (r * .24, w * .9), (.02, w * .9)], far(8, 4), 'iron', PLAIN)
def panel(K):          # THE DRAWBRIDGE (the owner, Dec 29: a real one, no shops and plants on it): heavy planks across, a beam along each side, iron bands. Its walking side looks out to the beach while it hangs
    r = K.r; n = far(23, 0)
    with street(K, 0):
        # lying down its dark floor is 2 cm over the ground of the cut and the planks 6 to 9 cm: any lower and the grass shows through
        K.box(0, -L / 2, W - .3, L, -.12, .30, 'woodDark', PLANKS, cut=0, bottom=True)
        for x in (-H2 + .24, H2 - .24): K.box(x, -L / 2, .54, L + .3, -.5, .62, 'woodDark', PLANKS, cut=far(.08, 0), bottom=True)
        for i in range(far(6, 0)): K.box(0, -1.4 - i * 3.45, W - .5, .46, -.56, -.12, 'wood', PLANKS, cut=0, bottom=True)          # what carries the planks, seen from below
        if FAR.on: K.quad((-H2 + .5, .37, 0), (H2 - .5, .37, 0), (H2 - .5, .37, -L), (-H2 + .5, .37, -L), 'wood', PLANKS, uv=[(0, 0), (0, 4), (L, 4), (L, 0)])
        for i in range(n):          # the planks, wall to wall, no two quite alike
            up = L * (i + .5) / n; cut = r.uniform(-1.2, 1.2) if i % 4 == 2 else None
            for x0, x1 in ([(-H2 + .53, H2 - .53)] if cut is None else [(-H2 + .53, cut - .03), (cut + .03, H2 - .53)]):
                with K.at((x0 + x1) / 2, .16, -up, yaw=r.uniform(-.35, .35)):
                    a = len(K.P); K.box(0, 0, x1 - x0 - .04, L / n - .06, 0, .18 + r.uniform(0, .04), r.choice(['wood', 'wood', 'woodPale', 'woodPale', 'rope']), PLANKS, cut=.04); k0 = r.random() * 8
                    for k in range(a, len(K.P)): u, v = K.UV[k]; q = K.M.inverted() @ K.P[k]; K.UV[k] = (.02 + .21 * (q.z / (L / n) + .5) + .25 * int(k0), q.x + k0)
        # iron: bands across with thick nails, hinges at the foot, straps on the side beams where the ropes pull
        for up in (2.6, 7.5, 12.4, 17.3): brick(K, 0, -up, W - 1.0, .46, .1, .425, 'iron', PLAIN); [ball(K, x, .42, -up, .10, 'iron', 6) for x in (-3.4, -2.05, -.7, .7, 2.05, 3.4)] if not FAR.on else None
        for x in (-3.2, 0, 3.2) if not FAR.on else (): brick(K, x, -1.0, .42, 2.2, .1, .44, 'iron', PLAIN); K.rod((x - .4, .30, -.05), (x + .4, .30, -.05), .24, 'iron', PLAIN, 7)
        for s in (-1, 1):
            for up in (3, 9, 15, L - .6) if not FAR.on else (): brick(K, s * (H2 - .24), -up, .66, .5, -.52, .70, 'iron', PLAIN)
            for up in (9, L - .6) if not FAR.on else (): K.rod((s * (H2 - .24), .66, -up - .18), (s * (H2 - .24), .98, -up), .07, 'iron', PLAIN, 5); K.rod((s * (H2 - .24), .98, -up), (s * (H2 - .24), .66, -up + .18), .07, 'iron', PLAIN, 5)

def ropes(K, k, x, hx, top): rope(K, (x, top - .3, 4.55), (hx, 9, .7), .17, .3); rope(K, (hx, 9.05, .72), (hx, 8.4, .60), .24, n=5); rope(K, (x, top + .68, 3.6), (hx, L - .55, .7), .17); rope(K, (x - k * .1, top + .66, 3.7), (x + k * 1.9, far(13.2, 12.4), 2.2), .15, 0)
def weight(K, k, x):          # the weight that holds it all up: a boulder in a net
    c = Vector((x + k * 1.9, 11.9, 2.2)); 
    with warp(K, lambda p: p + Vector((noise.noise(p * 1.1), noise.noise(p * .9 + Vector((7, 0, 0))), noise.noise(p * .9 + Vector((0, 9, 0))))) * .34): K.turn(c.x, c.z, [(.02, c.y - 1.15), (.75, c.y - .95), (1.12, c.y - .2), (1.05, c.y + .4), (.55, c.y + .98), (.02, c.y + 1.1)] if not FAR.on else [(.02, c.y - 1.15), (.95, c.y - .7), (1.1, c.y + .3), (.02, c.y + 1.1)], far(10, 6), 'shade', PLAIN, sharp=80)
    if not FAR.on:
        for i in range(6):
            for tw in (-1, 1):
                pt = lambda y, r_, d: Vector((c.x + sin((i + d * tw * .5) / 6 * tau) * r_, c.y + y, c.z + cos((i + d * tw * .5) / 6 * tau) * r_)); g = [pt(1.35, .05, 2), pt(.72, .98, 1), pt(-.25, 1.24, 0), pt(-1.2, .35, -1)]; [K.rod(a, b, .06, 'rope', PLAIN, 3) for a, b in zip(g, g[1:])]
def works(K):          # posts, beams, pulleys, ropes, winches, weights
    top = G['postTop']
    for k in (-1, 1):
        x = k * G['post']
        with K.at(x, 0, .3, roll=-k * .5): K.box(0, 0, 1.15, 1.15, -2, top, 'woodDark', PLANKS, inset=.12, cut=far(.1, 0))
        for y in (1.2, 7.6, 14, 20.4) if not FAR.on else (): K.box(x, .3, 1.24, 1.24, y, y + .42, 'iron', PLAIN, cut=.05, bottom=True)
        K.box(x, 1.45, .8, 5.6, top - 1.6, top - .85, 'wood', PLANKS, cut=far(.07, 0), bottom=True); K.rod((x, top - 5.2, .8), (x, top - 1.5, 3.2), .28, 'wood', PLANKS, 4)
        with K.at(x, 0, .3): gable(K, 1.9, 2.2, top + .05, top + 2.6, 'teal', over=.75, end=.5, m=far(4, 1), thick=.16, wall='wood', wallskin=PLANKS, sag=.05)
        wheel(K, (x, top - .15, 3.75), .85, .36); wheel(K, (x - k * .72, top - 2.6, .95), .62, .3); K.rod((x - .3, top - .15, 3.75), (x + .3, top - .15, 3.75), .13, 'iron', PLAIN, far(6, 4))
        if not FAR.on:
            for s in (-1, 1): brick(K, x + s * .30, 3.75, .10, .5, top - 1.1, top + .15, 'iron', PLAIN, bottom=True)
        hx = k * (H2 - .2); PART == 'all' and ropes(K, k, x, hx, top)
        weight(K, k, x) if PART == 'all' else None
        # winch at the foot
        w = Vector((x, 1.9, 1.02)); rope(K, (x - k * .72, top - 2.7, 1.5), (x - k * .2, 2.2, 1.36), .13)
        with K.at(*w):
            with K.at(roll=90): K.turn(0, 0, [(.46, -.55), (.46, .55)] if FAR.on else [(.02, -.72), (.6, -.72), (.6, -.6), (.42, -.58)] + [(.42 + .07 * (i % 2), -.55 + i * .122) for i in range(10)] + [(.42, .58), (.6, .6), (.6, .72), (.02, .72)], far(9, 5), 'rope', PLAIN, sharp=60)
            if not FAR.on: K.rod((k * .7, 0, 0), (k * 1.05, 0, 0), .08, 'iron', PLAIN, 5); K.rod((k * 1.0, 0, 0), (k * 1.0, -.62, .1), .06, 'iron', PLAIN, 4); K.rod((k * .95, -.6, .1), (k * 1.4, -.6, .1), .075, 'woodPale', PLAIN, 5)
    K.box(0, .3, G['post'] * 2, .75, top - 2.9, top - 2.05, 'wood', PLANKS, cut=far(.07, 0), bottom=True)
    for k in (-1, 1): K.rod((k * (G['post'] - .4), top - 5.4, .3), (k * (G['post'] - 3.0), top - 2.7, .3), .24, 'wood', PLANKS, 4)
def passage(K):          # the way into which the street lies down: a wall on each side, big stones along the top, and a wall with the shut door at the end
    r = K.r
    for k in (-1, 1):
        K.box(k * 6.3, -13.9, 2.5, 14.6, -2, 6.6, 'stoneDim', RUBBLE, cut=far(.12, 0), top='shade')
        for i in range(far(10, 0)): z = -7.6 - i * 1.32; stone(K, k * 5.75, z, 1.35, 1.26, 6.4, 7.0 + r.uniform(0, .5), r.choice(['stoneDim', 'stone', 'shade']), inset=.08, cut=.12)
        for i in range(far(7, 0)): z = r.uniform(-19, -8); y = r.uniform(.6, 5.4); stone(K, k * 5.05, z, .3, r.uniform(.8, 1.4), y, y + r.uniform(.4, .7), r.choice(['stone', 'sand', 'stoneDim']), inset=.03, cut=.08)
    K.box(0, -21.6, 15, 1.6, 8.9, 11.2, 'stoneDim', RUBBLE, cut=far(.14, 0), bottom=True, top='shade'); [K.box(k * 6.2, -21.6, 2.8, 1.6, -2, 9.2, 'stoneDim', RUBBLE, cut=far(.1, 0)) for k in (-1, 1)]
    for i in range(far(9, 0)): stone(K, -6.4 + i * 1.6, -21.5, 1.55, 1.7, 11.0, 11.7 + r.uniform(0, .5), r.choice(['stoneDim', 'stone', 'shade']), inset=.1, cut=.13)
def door(K):          # what is behind the street stays shut: two leaves of old planks, a beam across them, two small windows with light behind them
    r = K.r; n = 10; w = 9.4 / n
    for i in range(n): x = -4.7 + (i + .5) * w; K.box(x, -1.25, w - .05, .34 + r.uniform(0, .08), -.4, 9.5 - r.uniform(0, .25), r.choice(['wood', 'wood', 'woodPale', 'woodDark']), PLANKS, cut=far(.05, 0))
    for y in (1.1, 6.9): K.box(0, -.98, 9.3, .26, y, y + .62, 'woodDark', PLANKS, cut=far(.06, 0), bottom=True)
    K.box(0, -.74, 7.6, .34, 3.7, 4.35, 'woodPale', PLANKS, cut=far(.07, 0), bottom=True)
    if FAR.on: return
    for k in (-1, 1):
        for y in (1.1, 6.9): brick(K, k * 3.9, -.80, .5, .16, y - .12, y + .74, 'iron', PLAIN)
        brick(K, k * 2.9, -.70, .34, .56, 3.5, 4.55, 'iron', PLAIN); brick(K, k * 1.55, -.98, 1.0, .16, 5.1, 6.0, 'woodDark', PLAIN, bottom=True); K.quad((k * 1.55 - .36, 5.24, -.88), (k * 1.55 + .36, 5.24, -.88), (k * 1.55 + .36, 5.86, -.88), (k * 1.55 - .36, 5.86, -.88), 'glass', PLAIN); brick(K, k * 1.55, -.88, .08, .08, 5.2, 5.9, 'iron', PLAIN); brick(K, k * 1.55, -.88, .76, .08, 5.52, 5.59, 'iron', PLAIN)
def shoulders(K):
    s = G['shoulder']; zc = (s['z0'] + s['z1']) / 2; D = s['z1'] - s['z0']; r = K.r; old = K.grid; K.grid = far(1.9, 9)
    if PART == 'all': [K.quad((a, -1, -1.6), (b, -1, -1.6), (b, 11, -1.6), (a, 11, -1.6), 'dark', PLAIN, grid=99) for a, b in ((-6, -4.4), (-4.4, 4.4), (4.4, 6))]; K.box(0, -4.3, s['x0'] * 2 + 1.5, 4.4, 9.4, 10.8, 'deep', RUBBLE, cut=far(.1, 0), bottom=True)
    if PART == 'all': K.quad((6, -1, -6.3), (-6, -1, -6.3), (-6, 9.6, -6.3), (6, 9.6, -6.3), 'shade', RUBBLE)
    else: passage(K)
    bump = lambda p: p + Vector((noise.noise(p * .33 + Vector((3, 1, 0))), .5 * noise.noise(p * .4), .9 * noise.noise(p * .33 + Vector((0, 5, 2))))) * far(.55, .3)
    for k in (-1, 1):
        K.box(k * 10, zc - .5, 10, D - 1.6, -2, 6.2, 'shade', RUBBLE, cut=0)
        K.box(k * 6.6, (s['z0'] - .4) / 2, 3.2, -.4 - s['z0'], -2, 10.3, 'stoneDim', RUBBLE, cut=far(.1, 0), top='shade')          # behind the posts
        for x0, x1, y, dz in ((6.35, 9.8, 10.9, 0), (8.4, 12.8, 8.9, -.35), (11.6, 15.2, 6.4, -.7)):
            x = k * (x0 + x1) / 2; w = x1 - x0; d = D - .5 + dz; z = zc + dz * .5
            with warp(K, bump): K.box(x, z, w, d, -2, 3.0, 'shade', RUBBLE, inset=.18, cut=far(.16, 0)); K.box(x, z, w - .36, d - .36, 2.9, y, 'stoneDim', RUBBLE, inset=.24, cut=far(.22, 0), top='shade')
            if FAR.on: continue
            with warp(K, bump):
                n = round(w / 1.2)          # big stones along the head, one is missing
                for i in range(n):
                    if (i + round(x0)) % 5 == 3: continue
                    with K.at(x - (w - .9) / 2 + (i + .5) * (w - .9) / n, y - .25, z + d / 2 - .85, yaw=r.uniform(-7, 7), roll=r.uniform(-3, 3)): stone(K, 0, 0, (w - .9) / n + .04, 1.3, 0, r.uniform(.55, .95), r.choice(['stoneDim', 'stone', 'stoneDim']), inset=.10, cut=.14)
                m = int((y - 3) / .95)
                for i in range(m):          # corner stones, long and short in turn
                    a = 1.5 if i % 2 else .95; yy = 3.0 + i * .95; stone(K, k * (x1 - .28) - k * a / 2, z + d / 2 - .52, a, .9, yy, yy + .92, 'stone' if i % 3 else 'stoneDim', cut=.12)
                for i in range(4): a = r.uniform(.8, 1.4); yy = 3.4 + i * (y - 4.6) / 4 + r.uniform(0, .5); stone(K, k * lerp(x0 + 1.2, x1 - 2.4, r.random()), z + d / 2 - .42, a, .7, yy, yy + r.uniform(.45, .7), r.choice(['stoneDim', 'stone', 'sand']), inset=.04, cut=.12)
        for i in range(far(5, 0)): a = r.uniform(.6, 1.3); xx = k * r.uniform(9, 15); stone(K, xx, s['z1'] - .3 + r.uniform(-.2, .1), a * 1.3, a, -.6, a * .55, r.choice(['shade', 'deep', 'stoneDim']), inset=.12, cut=.14)          # fallen stones at the foot
    K.grid = old
    front = lambda k: lambda u, v: (Vector((k * u, v, s['z1'] - .30 - (.12 if v > 3 else 0) + .3 * noise.noise(Vector((k * u, v, 1)) * .33 + Vector((0, 5, 2))) + (.0 if u < 9 else -.35 if u < 12.2 else -.75))), Vector((0, .1, 1)).normalized())
    ivy(K, front(-1), (7.0, 14.6), (0, 10), 105, lambda u, y: max(0, 1.1 - y / (1 + 11 * max(0, noise.noise(Vector((u * .3, 4, 1))) * .5 + .28))), size=(.32, .54)); ivy(K, front(1), (9.5, 14.8), (0, 6), 75, lambda u, y: max(0, 1.1 - y / (1.2 + 5 * max(0, noise.noise(Vector((u * .4, 8, 1))) * .5 + .3))), size=(.32, .54))
def age(p, n):
    k = noise.noise(Vector((p.x * .22, p.y * .3, p.z * .22))) * .5 + .5; out = abs(p.x) > 5.0 and p.z < 1.2; low = max(0, 1 - max(0, p.y) / (2 + 3 * k)) * (.75 if out else .35); return max(low, .75 * max(0, n.y - .6) * 2 * k * (1 if out else .3))
if __name__ == '__main__':
    fresh(); eyes = ring(24, 3, 22, a0=-95, a1=95) + ring(45, 3, 14, a0=-95, a1=95) + ring(14, 1.8, 14, a0=-80, a1=80) + ring(110, 20, 16) + ring(80, 45, 16) + [(x, 1.7, 5) for x in (-12, -8, -4, 0, 4, 8, 12)] + ring(20, 14, 10, a0=100, a1=260)
    import sys
    if 'open' in sys.argv:
        for f in (False, True):
            FAR.on = f; PART = 'stand'; K = Kit(grid=9 if f else 3.4, seed=5); FAR.fine = 99; works(K); shoulders(K); overgrow(K, age)
            with K.at(0, .36, -19.6): door(K)
            f and shrink(K, .05); cull(K, eyes + [(x, y, z) for x in (-3.5, 0, 3.5) for y in (1.7, 5) for z in (1, -5, -10, -15, -18)] + ring(9, 2, 12, a0=-95, a1=95) + (ring(60, 50, 16) if f else [])); K.save('gateStandFar' if f else 'gateStand', reach=3.5, floor=0)
        FAR.on = False; K = Kit(grid=3.4, seed=5); panel(K); K.save('gateStreet', reach=3.5); K = Kit(grid=3.4, seed=5); [weight(K, k, k * G['post']) for k in (-1, 1)]; K.save('gateWeights', reach=3.5); write('gateOpen'); sys.exit()
    for f in (False, True):
        FAR.on = f; K = Kit(grid=9 if f else 3.4, seed=5); FAR.fine = 99; panel(K); works(K); shoulders(K); overgrow(K, age)
        if f: shrink(K, .05)
        cull(K, eyes + (ring(60, 50, 16) if f else []));  K.save('gateFar' if f else 'gate', reach=3.5, floor=0)
    write('gate')
