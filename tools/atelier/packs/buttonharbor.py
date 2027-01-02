# BUTTON HARBOR (Button Island): mends ChatGPT's harbor kit and gets it ready for the castle's paint (js/packs/buttonCastle.js). docs/BUTTONHARBOR.md
#   python3 -I buttonharbor.py <folder from the branch `originals`, buttonisland> <raw folder>      then buttonharbor.mjs packs it
# Kept from ChatGPT: the ship's hull with its rope rail, needle and rudder, the spool, the stall, the pin of the crane, basket, bolts and crate. New: sails, masts, cargo, dock boards that run on, net, yarn balls, rope coil, everything in the stall.
# Meters, front = +z (the ship's bow), y = 0 is the water for the ship, the deck one walks on for everything else. Shares its helpers with buttoncastle.py.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'buttoncastle.py')).read().split('\nKEEP, TALL')[0])
LAYERS = ['Brocade', 'Knit', 'Yarn', 'Ash', 'Button', 'Brass', 'Glass', 'Window']; rnd = np.random.default_rng(7)
SATIN = dict(Brass='Brass_Gold', Red='Button_Crimson', Teal='Button_Teal', Hole='Knit_Ink', Deep='Button_Deep')
def get(f):          # with the place of every node
    b = open(os.path.join(SRC, 'harbor', f + '.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; out = []
    def acc(i): a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = SIZE[a['type']]; assert not v.get('byteStride'); return np.frombuffer(B, CT[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
    for im in j['images']: v = j['bufferViews'][im['bufferView']]; pictures.setdefault(im['name'], B[v.get('byteOffset', 0):][:v['byteLength']])
    for nd in j['nodes']:
        for p in j['meshes'][nd['mesh']]['primitives']:
            A = p['attributes']; k, c = j['materials'][p['material']]['name'].split('.'); d = SATIN[c] if k == 'Satin' else dict(Skein='Yarn', Linen='Knit').get(k, k) + '_' + c
            out.append(dict(node=nd['name'], dye=d, V=acc(A['POSITION']).astype(float) + nd.get('translation', [0, 0, 0]), N=acc(A['NORMAL']).astype(float), U=acc(A['TEXCOORD_0']).astype(float), I=acc(p['indices']).ravel().astype(int)))
    return out
named = lambda K, *n: [copy(p) for p in K if p['node'] in n]
def up(p, at=(0, 0, 0)): M = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float); p['V'] = p['V'] @ M + np.array(at, float); p['N'] = p['N'] @ M; return p          # a lathe's axis z becomes y
def rod(dye, a, b, r0, r1=None, seg=12, tile=1.5):          # round, from a to b, may get thinner
    a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.linalg.norm(d); d /= L; q = r1 or r0; p = lathe(dye, [(0, 0), (r0, 0)] + [(r0 + (q - r0) * k, L * k) for k in ((.5,) if L < 2 else (.03, .08, .2, .4, .6, .8, .92, .97))] + [(q, L), (0, L)], seg, tile);          # rings in between, or the dark inside a foot would run all the way up
    h = np.array([0, 1., 0]) if abs(d[1]) < .9 else np.array([1., 0, 0]); x = np.cross(h, d); x /= np.linalg.norm(x); M = np.stack([x, np.cross(d, x), d]); p['V'] = p['V'] @ M + a; p['N'] = p['N'] @ M; return p
def globe(dye, r, at, seg=16, rings=9): t = np.linspace(-PI / 2, PI / 2, rings); return up(lathe(dye, [(max(0, r * np.cos(a)) if 0 < i < rings - 1 else 0, r * np.sin(a)) for i, a in enumerate(t)], seg, r * 1.6), at)
def ball(color, r, at):          # a ball of yarn: wound, with three loops lying on it
    p = globe('Yarn_' + color, r, (0, 0, 0)); q = [p]; M = np.linalg.qr(rnd.normal(size=(3, 3)))[0]; M *= np.sign(np.linalg.det(M)); p['V'] = p['V'] @ M; p['N'] = p['N'] @ M
    for k in range(3): A = np.linalg.qr(rnd.normal(size=(3, 3)))[0]; t = np.linspace(0, 2 * PI, 17)[:-1]; c = rnd.uniform(-.45, .45); s = np.sqrt(1 - c * c); q.append(cord('Yarn_' + color, (np.stack([s * np.cos(t), s * np.sin(t), c + .1 * np.sin(2 * t)], 1) * r * 1.0) @ A, r * .085, 5, .5, True))
    for x in q: x['V'] = x['V'] + np.array(at, float)
    return q
def reel(color, h, at, r=None, lie=0):          # a small spool of thread
    r = r or h * .36; K = [up(lathe('Ash_Honey', [(0, 0), (r, 0), (r, h * .1), (r * .8, h * .16), (0, h * .16)], 14)), up(lathe('Ash_Honey', [(0, h * .84), (r * .8, h * .84), (r, h * .9), (r, h), (r * .3, h), (0, h * .97)], 14)), up(lathe('Yarn_' + color, [(r * .74, h * .14), (r * .84, h * .3), (r * .84, h * .7), (r * .74, h * .86)], 14, h * .5))]
    if lie: M = np.array([[0, 1, 0], [-1, 0, 0], [0, 0, 1.]]); [p.update(V=(p['V'] - (0, h / 2, 0)) @ M + (0, r, 0), N=p['N'] @ M) for p in K]
    for p in K: p['V'] = p['V'] + np.array(at, float)
    return K
def finer(p, L):          # no edge longer than L, so a flat deck can be bent
    while True:
        V, U, N, T, new = list(p['V']), list(p['U']), list(p['N']), [], {}; cut = 0
        for t in p['I'].reshape(-1, 3):
            l = [np.linalg.norm(V[t[k]] - V[t[(k + 1) % 3]]) for k in range(3)]; h = []
            for k in range(3):
                a, b = t[k], t[(k + 1) % 3]; e = (min(a, b), max(a, b))
                if l[k] > L and e not in new: new[e] = len(V); V.append((V[a] + V[b]) / 2); U.append((U[a] + U[b]) / 2); N.append(N[a] + N[b])
                h.append(new[e] if l[k] > L else None)
            c = sum(x is not None for x in h); cut += c
            if c == 0: T.append(list(t))
            elif c == 1: k = next(i for i in range(3) if h[i] is not None); x, y, z = t[k], t[(k + 1) % 3], t[(k + 2) % 3]; T += [[x, h[k], z], [h[k], y, z]]
            elif c == 2: k = next(i for i in range(3) if h[i] is None); x, y, z = t[k], t[(k + 1) % 3], t[(k + 2) % 3]; e, f = h[(k + 1) % 3], h[(k + 2) % 3]; T += [[z, f, e], [x, y, f], [y, e, f]]
            else: x, y, z = t; T += [[x, h[0], h[2]], [h[0], y, h[1]], [h[2], h[1], z], h]
        p['V'], p['U'], p['N'], p['I'] = np.array(V), np.array(U), np.array(N), np.array(T).ravel()
        if not cut: return p

# ---- goods ----------------------------------------------------------------------------------------------------------------
BASKET, BOLTS, CRATE, SPOOL, STALL, CRANE, SHIP = (get(f) for f in ('Yarn_Basket', 'Yarn_Bolts', 'Yarn_Crate', 'Dock_Spool', 'Market_Stall', 'Pin_Crane', 'Ship_Patchwork')); get('Dock_Deck'); MIX = ['Crimson', 'Teal', 'Mustard', 'Cream', 'Navy', 'Plum']
def basket(full=True):
    K = [copy(p) for p in BASKET if not (p['dye'].startswith('Yarn') and bounds([p])[1][0] - bounds([p])[0][0] < .45)]
    for p in K: rounder(p, 9, whole=True, rounds=2)
    for a in np.linspace(0, 2 * PI, 2, endpoint=False): t = np.linspace(0, PI, 9); K.append(cord('Ash_Dark', [(.5 * np.sin(a) + .09 * np.cos(x) * np.cos(a), .46 + .12 * np.sin(x), .5 * np.cos(a) - .09 * np.cos(x) * np.sin(a)) for x in t], .022, 7, .5))
    for k, c in enumerate(('Mustard', 'Navy', 'Crimson', 'Teal')): a = k * PI / 2 + .5; K += ball(c, .185, (.21 * np.cos(a), .44, .21 * np.sin(a)))
    return K + ball('Cream', .19, (0, .62, 0))
def bolts():
    K = [copy(p) for p in BOLTS if p['dye'] != 'Yarn_Cream']; C = [(.24, .215), (.24, -.215), (.59, 0)]; out = []          # y, z of the three rolls
    for p in K: rounder(p, 12, axis=0, rounds=2)
    lo, hi = bounds([p for p in K if p['dye'].startswith('Brocade')]); r = .205
    for y, z in ((.24, .20), (.24, -.20), (.59, 0)):          # the cloth's own windings on both ends
        for s in (1, -1): t = np.linspace(0, 2 * PI * 2.6, 34); q = .085 + .1 * t / t[-1]; K.append(cord('Brocade_Seam', [(s * .752, y + b * np.cos(a), z + b * np.sin(a)) for a, b in zip(t, q)], .011, 4, .5))
    for x in (-.42, .42):          # two tight ties
        P = [(y + .222 * np.cos(a), z + .222 * np.sin(a)) for (y, z), (a0, a1) in zip(((.59, 0), (.24, .20), (.24, -.20)), ((-1.05, 1.05), (1.05, PI), (PI, 2 * PI - 1.05))) for a in np.linspace(a0, a1, 7)]; K.append(cord('Yarn_Cream', [(x, max(.02, y), z) for y, z in P], .026, 7, .6, True))
    return K
def coil():          # a real coil: two layers, the end hangs over, red whippings
    t = np.linspace(0, 2 * PI * 3.5, 84); r = .2 + .34 * t / t[-1]; P = [(b * np.cos(a), .075, b * np.sin(a)) for a, b in zip(t, r)]; t2 = np.linspace(2 * PI * 3.5, 2 * PI * 6, 56); r2 = .5 - .24 * (t2 - t2[0]) / (t2[-1] - t2[0]); Q = [(b * np.cos(a), .205, b * np.sin(a)) for a, b in zip(t2, r2)]; end = Q[-1]; L = np.array(P + [(P[-1][0] * .985, .14, P[-1][2] + .0)] + Q[2:] + [(.12, .24, .16), (-.06, .27, .05)]); K = [cord('Yarn_Cream', L, .078, 9, .55)]
    for k in (0, -1): a, b = L[k], L[1 if k == 0 else -2]; d = (b - a) / np.linalg.norm(b - a); K.append(rod('Yarn_Crimson', a + d * .03, a + d * .15, .088, seg=10, tile=.3))
    return K
def crate():
    K = [copy(p) for p in CRATE]; z = .43
    for turn in range(4):
        n = 7; t = np.linspace(-.34, .34, n * 6 + 1); K += moved([cord('Yarn_Cream', [(x, .80 - .075 * abs(np.sin((x + .34) / .68 * n * PI)), z) for x in t], .017, 5, .4), cord('Yarn_Cream', [(-.35, .81, z), (0, .81, z), (.35, .81, z)], .022, 6, .4)], 1, turn * PI / 2)
        K += moved(knob(), .46 if turn % 2 else .6, turn * PI / 2, (z * np.sin(turn * PI / 2), .40, z * np.cos(turn * PI / 2)), dye=dict(Button_Knob='Button_Mustard' if turn % 2 else 'Button_Teal', Yarn_Stitch='Yarn_Crimson'))
    return K

def lamp(): return reel('Teal', .7, (0, 0, 0), .34) + [rod('Brass_Gold', (0, .6, 0), (0, 2.2, 0), .05, .04, 10), up(lathe('Brass_Gold', [(0, 0), (.16, 0), (.10, .12), (0, .14)], 14), (0, 2.1, 0)), globe('Window_Lamp', .24, (0, 2.4, 0), 18, 11)]          # a pin with a glowing head, stuck into a spool

# ---- the dock: boards that run on from one square to the next, an edge, a post -----------------------------------------------
def board(dye, x0, x1, z0, z1, seed, y=0, high=.12, ends=(True, True), tile=3.0):          # lies along x, top at y, its edges are rounded, an end that runs on into the next square has no lid
    b = .022; S = [(z0, y - high), (z0, y - b), (z0 + b * .3, y - b * .3), (z0 + b, y), (z1 - b, y), (z1 - b * .3, y - b * .3), (z1, y - b), (z1, y - high)]; X = np.linspace(x0, x1, 2); run = np.r_[0, np.cumsum(np.hypot(*np.diff(np.array(S), axis=0).T))]; V = [(x, yy, z) for x in X for z, yy in S]; U = [((seed * .37) % 1 + r / .9, x / tile + (seed * .0 if False in ends else seed * .29)) for x in X for r in run]; n = len(S); I = [t for k in range(n - 1) for t in ([k, k + 1, n + k], [k + 1, n + k + 1, n + k])]
    for e, on in enumerate(ends):
        if on: o = len(V); V += V[e * n:e * n + n]; U += [(z, yy) for z, yy in S]; I += [[o, o + k, o + k + 1] if e else [o, o + k + 1, o + k] for k in range(1, n - 1)]
    return part(dye, V, I, U, hard=50)
def cross(at, a=.11, b=.11, r=.019, dye='Yarn_Crimson', flat=1, lift=.02):          # lies on y = at[1] (flat) or on a wall that faces +z
    K = []
    for s in (1, -1): t = np.array([-1, -.72, 0, .72, 1]); h = np.array([-.03, lift * .8, lift + (.016 if s > 0 else 0), lift * .8, -.03]); K.append(cord(dye, [np.array(at) + ((a * x, c, s * b * x) if flat else (a * x, s * b * x, c)) for x, c in zip(t, h)], r, 6, .4))
    return K
ROWS = ['Ash_Honey', 'Ash_Maple', 'Ash_Oak', 'Ash_Honey', 'Ash_Pale', 'Ash_Oak', 'Ash_Honey', 'Ash_Maple']; CUTS = [(-.7, .9), (-.2, 1.1), (-1.0, .5), (.1, 1.2), (-.9, .2), (-.5, .8), (-1.1, .0), (-.3, .6)]
def deck(other=False):
    K = []; w = 3 / 8
    for i, (d, (a, b)) in enumerate(zip(ROWS, CUTS)):
        if other: a, b = -b, -a
        z0, z1 = -1.5 + i * w + .007, -1.5 + (i + 1) * w - .007; mid = ROWS[(i * 3 + (5 if other else 2)) % 8]; mid = 'Ash_Dark' if (i, other) in ((2, False), (5, True)) else mid; g = .006
        K += [board(d, -1.5, a - g, z0, z1, i, ends=(False, True)), board(mid, a + g, b - g, z0, z1, i + (17 if other else 9)), board(d, b + g, 1.5, z0, z1, i, ends=(True, False))]
        if i in (1, 4):          # a ruler
            for k in range(24): x = -1.5 + (k + .5) * .125; l = .16 if k % 4 == 0 else .085; K.append(part('Knit_Ink', [(x - .009, .007, z0 + .02), (x + .009, .007, z0 + .02), (x + .009, .007, z0 + .02 + l), (x - .009, .007, z0 + .02 + l)], [[0, 2, 1], [0, 3, 2]], size=1))
    for i in (1, 3, 5, 7):          # laced together in two lines
        z = -1.5 + i * w
        for x in (-.95, .95): K += cross((x + (.12 if other else 0) * (1 if x > 0 else -1), 0, z))
    for x in (-1.0, 1.0): K.append(soft('Ash_Dark', (.2, .2, 3.0), (x, -.22, 0), .02, 2.4, seg=1))
    return K
def edge():          # along x, z = 0 is the edge of the boards, outside is +z
    K = [board('Ash_Oak', -1.5, 1.5, -.02, .2, 3, y=.075, high=.5, ends=(False, False))]
    K.append(rod('Brass_Gold', (-1.5, -.30, .2), (1.5, -.30, .2), .026, seg=8))
    for x in (-1, 0, 1): K += cross((x, -.10, .2), .13, .12, .026, flat=0, lift=.022)
    for k in range(10): x = -1.5 + (k + .5) * .3; K.append(cord('Yarn_Cream', [(x - .08, .06, .09), (x - .04, .09, .09), (x + .04, .09, .09), (x + .08, .06, .09)], .017, 6, .4))
    return K
def post():
    K = [copy(p) for p in SPOOL]
    for p in K: rounder(p, 10, whole=p['node'] != 'CapButton' or True, rounds=2)
    return K
def gang():          # the way on board: a ruler, 1.3 m wide, 3 m long along x, slats to hold on to
    K = [board(d, -1.5, 1.5, z - .215, z + .215, 21 + i, y=.06, high=.07) for i, (d, z) in enumerate((('Ash_Honey', -.43), ('Ash_Pale', 0), ('Ash_Honey', .43)))]
    for k in range(23): x = -1.5 + (k + 1) * .125; l = .17 if k % 4 == 3 else .09; K.append(part('Knit_Ink', [(x - .009, .067, -.2), (x + .009, .067, -.2), (x + .009, .067, -.2 + l), (x - .009, .067, -.2 + l)], [[0, 2, 1], [0, 3, 2]], size=1))
    for x in (-1.1, -.55, 0, .55, 1.1): K.append(cord('Yarn_Crimson', [(x, .02, -.67), (x, .075, -.63), (x, .085, 0), (x, .075, .63), (x, .02, .67)], .024, 6, .4))
    return K

# ---- the stall, full --------------------------------------------------------------------------------------------------------
def stall():
    K = [copy(p) for p in STALL]
    for p in K:
        if p['node'] == 'Poles': rounder(p, 24, rounds=1); p['dye'] == 'Ash_Honey' and finer(p, .6)
        if p['dye'] == 'Yarn_Cream': c = p['V']; p['V'] = p['V'] + p['N'] * .006          # the lace a little thicker
    for i, (x, z) in enumerate([(a, b) for b in (.27, .55, .83) for a in (-1.02, -.76, -.50)]): K += ball(MIX[(i * 2 + i // 3) % 6], .135, (x, 1.02, z))
    K += ball('Plum', .13, (-.88, 1.2, .42)) + ball('Cream', .13, (-.64, 1.2, .66))
    for i, (x, z) in enumerate([(a, b) for b in (.22, .44, .66, .88) for a in (-.16, .16)]):          # big buttons, lying on each other like roof tiles
        b = knob(); M = np.array([[1, 0, 0], [0, np.cos(1.0), -np.sin(1.0)], [0, np.sin(1.0), np.cos(1.0)]]); d = ['Button_Teal', 'Button_Crimson', 'Button_Mustard', 'Button_Navy', 'Button_Cream'][(i * 2 + i // 2) % 5]
        for p in b: p['V'] = p['V'] * .6 @ M.T @ np.diag([1, 1, 1]) + (x, 1.03, z); p['N'] = p['N'] @ M.T; p['dye'] = dict(Button_Knob=d, Yarn_Stitch='Yarn_Cream').get(p['dye'], p['dye'])
        K += b
    for i, (x, z) in enumerate([(a, b) for b in (.24, .54, .84) for a in (.54, .78, 1.02)]): K += reel(MIX[(i * 5 + 1) % 6], .27, (x, .92, z), .105)
    K += moved([p for p in goods['bolts']], (.50, .56, .56), PI / 2, (-1.61, 1.10, .55)); K += moved(goods['basket'], .56, .4, (1.61, 1.10, .55))
    return K

# ---- the crane: base, arm (turns), crank, one meter of cord, hook, net, load --------------------------------------------------
def crane():
    base = named(CRANE, 'Base'); [rounder(p, 9, whole=True, rounds=2) for p in base]; arm = named(CRANE, 'Pin', 'Winch'); tip = (4.49, .51); W = (-.31, 1.56)
    for p in arm:
        if p['node'] == 'Winch': rounder(p, 15, axis=2, rounds=2)
        if p['dye'] == 'Button_Crimson': rounder(p, 15, axis=2, rounds=1)
    arm.append(up(lathe('Brass_Gold', [(0, 0), (.66, 0), (.70, .05), (.70, .13), (.64, .19), (.5, .24), (.3, .26), (0, .26)], 32), (0, .30, 0)))          # a clean collar over the rough one
    arm.append(cord('Yarn_Cream', [(-.04, 1.62, .56), (-.03, 3.5, .54), (-.02, 5.9, .52), (.03, 6.12, .51), (.16, 6.2, .51), (.3, 6.17, .51), (2.3, 5.36, .51), (4.2, 4.60, .51), (4.42, 4.44, .51), (4.49, 4.25, .51)], .062, 9, .6)); crank = moved(named(CRANE, 'Crank'), 1, 0, (0, 0, 0), (W[0], W[1], .9)); hook = moved(named(CRANE, 'Hook'), 1, 0, (0, 0, 0), (tip[0], 3.42, tip[1])); line = [cord('Yarn_Cream', [(0, 0, 0), (0, -.5, 0), (0, -1, 0)], .055, 8, .6)]
    H = np.array([(-.98, .05), (-1.12, .10), (-1.32, .26), (-1.58, .52), (-1.84, .64), (-2.08, .62), (-2.28, .46), (-2.42, .2)]); net = []          # height and how wide the net is there
    for s in (1, -1):
        for k in range(9): a = k / 9 * 2 * PI + np.linspace(0, s * 1.5, len(H)); net.append(cord('Yarn_Cream', [(r * np.sin(t), y, r * np.cos(t)) for (y, r), t in zip(H, a)], .026, 5, .5))
    t = np.linspace(0, 2 * PI, 25)[:-1]
    for y, r, d, w in ((-1.84, .655, 'Yarn_Teal', .04), (-2.42, .2, 'Yarn_Teal', .034), (-1.06, .085, 'Yarn_Crimson', .05)): net.append(cord(d, np.stack([r * np.sin(t), t * 0 + y, r * np.cos(t)], 1), w, 7, .5, True))
    load = [q for k, (c, r, at) in enumerate((('Crimson', .27, (.27, -2.1, .05)), ('Mustard', .27, (-.1, -2.1, .27)), ('Navy', .27, (-.14, -2.1, -.25)), ('Teal', .26, (.1, -1.72, -.2)), ('Cream', .26, (-.02, -1.68, .22)))) for q in ball(c, r, at)]
    return dict(craneBase=base, craneArm=arm, crank=crank, line=line, hook=hook, net=net, load=load)

# ---- the ship -----------------------------------------------------------------------------------------------------------------
SHEER = (1.0, 1.55); LONG = 7.9; deckHigh = lambda z: 1.2 + (SHEER[0] if z > 0 else SHEER[1]) * min(1.05, abs(z) / LONG) ** 2.6
def belly(p, L=.8):          # wider, rounder below the rail, deeper, both ends swing up
    finer(p, L); V = p['V']; x, y, z = V.T; u = np.minimum(1.05, np.abs(z) / LONG); f = 1.16 * (1 + .15 * np.sin(PI * np.clip((1.3 - y) / 2.5, 0, 1)))
    lift = np.where(z > 0, *SHEER) * u ** 2.6 * np.clip((y + 1.2) / 2.4, 0, 1.25); p['V'] = np.stack([x * f, np.where(y < 0, y * 1.5, y) + lift, z], 1); return p
def sail(z0, y0, y1, low, top, nx, ny, out, first=0):          # patches sewn together, full of wind toward the bow. wave = how much a spot moves (the corners are tied)
    C = ['Knit_Crimson', 'Knit_Teal', 'Brocade_Cream', 'Knit_Mustard', 'Brocade_Teal', 'Knit_Cream', 'Brocade_Crimson']; K = []; n = 3
    def at(s, t): w = low + (top - low) * t; e = 1 - .10 * np.sin(PI * t); return ((s - .5) * w * e, y0 + (y1 - y0) * t + .55 * (1 - t) ** 3 * np.sin(PI * s), z0 + out * np.sin(PI * (.12 + .88 * (1 - t))) * (1 - .55 * (2 * s - 1) ** 2))
    amount = lambda s, t: .5 * np.sin(PI * np.clip(s, 0, 1)) ** .7 * np.sin(PI * np.clip(.02 + t * .98, 0, 1)) ** .6
    for i in range(nx):
        for j in range(ny):
            g = [((i + a / n) / nx, (j + b / n) / ny) for b in range(n + 1) for a in range(n + 1)]; I = [t for b in range(n) for a in range(n) for q in [b * (n + 1) + a] for t in ([q, q + 1, q + n + 1], [q + 1, q + n + 2, q + n + 1])]
            p = part(C[(i * 3 + j * 5 + first) % 7], [at(*c) for c in g], I, [(c[0] * low / 1.5, c[1] * (y1 - y0) / 1.5) for c in g], hard=80, wave=None); p.pop('wave'); p['wave'] = np.array([amount(*c) for c in g]); K.append(p)
    def stitch(a, b, d, r):          # a cord over the cloth, it moves with it
        m = 5; P = [(a[0] + (b[0] - a[0]) * k / (m - 1), a[1] + (b[1] - a[1]) * k / (m - 1)) for k in range(m)]; p = cord(d, [at(*c) for c in P], r, 6, .5); q = p['V']; w = np.array([amount(*min(P, key=lambda c: sum((np.array(at(*c)) - v) ** 2))) for v in q]); p['wave'] = w; return p
    for i in range(1, nx):
        for j in range(ny * 3): K.append(stitch((i / nx, (j + .2) / ny / 3), (i / nx, (j + .8) / ny / 3), 'Yarn_Cream', .034))
    for j in range(1, ny):
        for i in range(nx * 3): K.append(stitch(((i + .2) / nx / 3, j / ny), ((i + .8) / nx / 3, j / ny), 'Yarn_Cream', .034))
    for k in range(6):
        for a, b in (((0, k / 6), (0, (k + 1) / 6)), ((1, k / 6), (1, (k + 1) / 6)), ((k / 6, 0), ((k + 1) / 6, 0)), ((k / 6, 1), ((k + 1) / 6, 1))): K.append(stitch(a, b, 'Yarn_Mustard', .05))
    Y = y1 + .2; w = top / 2 + .45; K.append(rod('Ash_Pale', (-w, Y, z0), (w, Y, z0), .11, seg=12))          # the yard, with brass ends and loops of yarn
    for s in (1, -1): K += [globe('Brass_Gold', .16, (s * w, Y, z0), 12, 7)]
    for k in range(nx + 1): x = (k / nx - .5) * (top - .15); t = np.linspace(0, 2 * PI, 13)[:-1]; K.append(cord('Yarn_Cream', np.stack([t * 0 + x, Y - .06 + .19 * np.cos(t), z0 + .15 * np.sin(t)], 1), .035, 6, .5, True))
    return K, at
def mast(z, y0, y1, r, ball_):
    K = [rod('Ash_Pale', (0, y0, z), (0, y1, z), r, r * .62, 16, 2.0), up(lathe('Ash_Dark', [(0, 0), (r * 1.9, 0), (r * 1.9, .14), (r * 1.25, .3), (0, .3)], 18), (0, y0, z)), globe('Glass_Crimson', ball_, (0, y1 + ball_ * .8, z), 20, 12), up(lathe('Brass_Gold', [(0, 0), (r * .7, 0), (r * 1.15, .25), (0, .25)], 14), (0, y1 - .2, z))]
    for y in np.arange(y0 + 1.6, y1 - 1, 2.6): q = r * (1 - .38 * (y - y0) / (y1 - y0)); K.append(up(lathe('Yarn_Crimson', [(q * .9, 0), (q * 1.22, .05), (q * 1.22, .25), (q * .9, .3)], 14, .4), (0, y, z)))
    return K
def pennant(z, y, L, h):          # streams to the bow, as the wind fills the sails
    V, I, W, U = [], [], [], []; n = 16
    for i in range(n + 1): u = i / n; b = h * (1 - .8 * u); V += [(0, y - b, z + .1 + L * u), (0, y + b, z + .1 + L * u)]; W += [.502 + .498 * max(.012, u)] * 2; U += [(L * u / 1.2, 0), (L * u / 1.2, b)]
    for i in range(n): a = 2 * i; I += [[a, a + 1, a + 2], [a + 1, a + 3, a + 2]]
    p = part('Knit_Pennant', V, I, U, hard=80); p['wave'] = np.array(W); return p
def ship():
    K = [belly(p) for p in named(SHIP, 'Hull', 'Needle', 'Thread', 'Rudder')]; S = named(SHIP, 'Spool')
    for p in S: rounder(p, 9, axis=0, whole=True, rounds=2)
    K += moved(S, 1, 0, (0, 0, .35)); Z = -1.6; Y = deckHigh(Z); K += mast(Z, Y - .1, 18.6, .27, .55)
    main, a = sail(Z + .45, 5.3, 11.4, 8.8, 7.6, 5, 4, 1.35); tops, b = sail(Z + .4, 12.5, 16.1, 6.4, 5.0, 4, 2, .9, 2); z2 = -5.2; y2 = deckHigh(z2); K += main + tops + mast(z2, y2 - .1, 12.2, .19, .36); miz, c = sail(z2 + .35, 5.6, 9.9, 5.0, 4.2, 3, 3, .8, 4); K += miz
    K += [pennant(Z, 17.7, 4.2, .42), pennant(z2, 11.5, 2.6, .3)]
    rail = lambda s, z: np.array([s * 2.86 * (1 - (abs(z) / 8.3) ** 2.4), deckHigh(z) + .62, z])
    for s in (1, -1):
        q = (s + 1) // 2
        for P in ((a(q, 0), rail(s, 2.2)), (b(q, 0), (s * 3.9, 11.6, Z + .0)), (c(q, 0), rail(s, -3.0)), ((0, 18.0, Z), rail(s, -2.9)), ((0, 17.6, Z), rail(s, -1.7)), ((0, 11.7, z2), rail(s, -6.3)), ((0, 11.9, Z), (s * 4.1, 11.62, Z + .45)), ((0, 16.9, Z), (s * 2.8, 16.3, Z + .4))):
            A, B = np.array(P[0]), np.array(P[1]); K.append(cord('Yarn_Mustard', [A, (A + B) / 2 - (0, .1, 0), B], .035, 6, .6))
    K.append(cord('Yarn_Cream', [(0, 17.9, Z + .1), (0, 10.5, 3.2), (0, 3.2, 7.7)], .035, 6, .6))
    on = lambda g, x, z, t=0, s=1.0: moved(goods[g], s, t, (x, deckHigh(z), z))          # cargo, tied between the masts and along the rail
    K += on('crate', -1.5, -3.1, .1) + on('crate', -.55, -3.5, -.15, .85) + moved(goods['crate'], .75, .5, (-1.25, deckHigh(-3.2) + .9, -3.2)) + on('bolts', .72, -3.5, .1) + on('basket', -.55, -2.55, 1, .8) + on('coil', -1.5, 3.2) + on('basket', -1.85, 2.15, 2, .9) + on('coil', 1.25, 6.0, 1, .8)
    w = -6.15; y = deckHigh(w); K += [rod('Ash_Dark', (0, y - .05, w), (0, y + 1.0, w), .12, .09, 12)]          # the wheel is a button
    for p in moved(knob(), (2.1, 2.1, 1.6), PI, (0, y + 1.05, w - .2), dye=dict(Button_Knob='Button_Teal', Yarn_Stitch='Yarn_Crimson')): K.append(p)
    for k in range(8): t = k * PI / 4; K.append(rod('Ash_Honey', (.5 * np.cos(t), y + 1.05 + .5 * np.sin(t), w - .2), (.76 * np.cos(t), y + 1.05 + .76 * np.sin(t), w - .2), .045, .06, 8))
    y = deckHigh(-7.5); K += [rod('Brass_Gold', (0, y, -7.45), (0, y + 1.9, -7.55), .05, seg=8), globe('Window_Lamp', .26, (0, y + 2.1, -7.55), 14, 9), up(lathe('Brass_Gold', [(0, 0), (.2, 0), (.12, .16), (0, .2)], 12), (0, y + 2.3, -7.55))]
    return K

goods = dict(basket=basket(), bolts=bolts(), coil=coil(), crate=crate(), lamp=lamp()); C = crane(); SH = ship()
# how wide one can walk on the deck, every half meter from the stern to the bow
V = np.concatenate([p['V'] for p in SH if p['node'] == 'Hull' and p['dye'].startswith('Yarn')]); wide = [round(float(max([abs(x) for x, y, z in V if abs(z - q) < .45] or [0])), 2) for q in np.arange(-8, 8.1, .5)]; print('rail', wide)
MAKE = dict(ship=(SH, 2.0, False, 55), deckA=(deck(), .4, False, 50), deckB=(deck(True), .4, False, 50), edge=(edge(), .4, False, 50), post=(post(), .8, False, 50), gang=(gang(), .4, False, 50), stall=(stall(), 1.0, True, 50), **{k: (v, .5, k == 'craneBase', 50) for k, v in C.items()}, **{k: (v, .5, True, 50) for k, v in goods.items()})
cols, idx, wear, at, base, boxes = [[] for _ in range(4)], [], {}, 0, 0, {}
for name, (parts, far, ground, hard) in MAKE.items():
    parts = [copy(p, **({'wave': p['wave'].copy()} if p.get('wave') is not None else {})) for p in parts]; still = [p for p in parts if p.get('wave') is None]; normals(still, hard); wavy = [p for p in parts if p.get('wave') is not None]
    if wavy: normals(wavy, 80)
    if name.startswith('deck'): [p.update(V=p['V'] + (0, 0, 0)) for p in parts]
    shade(parts, ground, far=far, rays=40, low=.34); start = at; V = np.concatenate([p['V'] for p in parts]); boxes[name] = [V.min(0).round(3).tolist(), V.max(0).round(3).tolist()]
    for p in parts:
        if p['dye'] not in dyes: dyes.append(p['dye'])
        n = len(p['V']); T = p['I'].reshape(-1, 3); w = p.get('wave'); w = np.zeros(n) if w is None else w
        for c, x in zip(cols, (p['V'].astype('f4'), p['N'].astype('f4'), p['U'].astype('f4'), np.stack([np.round(p['ao'] * 255), np.full(n, LAYERS.index(p['dye'].split('_')[0])), np.full(n, dyes.index(p['dye'])), np.round(w * 255)], 1).astype('u1'))): c.append(x)
        idx.append(T.ravel() + base); base += n; at += T.size
    wear[name] = [start, at - start]; print(name.ljust(11), (at - start) // 3, 'triangles', boxes[name], flush=True)
U = np.concatenate(cols[2]); lo, hi = U.min(0), U.max(0); print('uv', lo, hi)
with open(os.path.join(OUT, 'buttonharbor.bin'), 'wb') as f: [f.write(np.concatenate(c).tobytes()) for c in cols]; f.write(np.concatenate(idx).astype('u4').tobytes())
json.dump(dict(corners=base, index=at, wear=wear, kit=dict(uv=dict(add=(-lo).tolist(), over=(hi - lo).tolist()), dyes=dyes, layers=LAYERS, boxes=boxes, rail=wide)), open(os.path.join(OUT, 'buttonharbor.json'), 'w'))
for a, b in (('Brocade', 'Brocade'), ('Knit', 'Knit'), ('Skein', 'Yarn'), ('Ash', 'Ash'), ('Satin', 'Button')):
    for k, e in (('', ''), ('_N', '_N')): open(os.path.join(OUT, b + e + '.png'), 'wb').write(pictures[a + k])
print(base, 'corners', at // 3, 'triangles', dyes)
