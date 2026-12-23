"""ZIP: a plump queen bee with a petal ruff, four petal wings, a blossom for a crown and a honey satchel. She hangs in the air.
Parts: body, tail, ruff, head, jaw, crown, feelerL/R, wingL/R (big), winL/R (small), armL/R, legL/R, bag, lidL/R."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from clay import *
HONEY, SUN, PLUM, CREAM, PINK = '#ffb52a', '#ffe07a', '#5a2a80', '#fff0cf', '#ff9ad0'
fur = lambda k=1.: (lambda P: k * (.020 * (fbm(P * np.array([1, .55, 1]), 26) - .5) + .012 * (noise(P * np.array([1, .5, 1]), 52, 3) - .5)))
root = Part('zip')
body = Part('body', (0, .42, 0), 'zip', step=.012); body.add(ell((0, .44, .04), (.215, .215, .20)), HONEY).add(ell((0, .40, .12), (.16, .16, .15)), CREAM, .08); body.relief = fur(1.2)
body.dab(lambda P, N: smooth(.05, .22, N[:, 2]) * smooth(.17, .08, np.abs(P[:, 0])), CREAM).dab(lambda P, N: smooth(.45, .62, fbm(P, 20, 4)), SUN, .5)
# the striped back end: soft fur in rings, each ring a little fatter in its middle
ax, a0 = rot(26, 0, 0), np.array([0, .43, -.10])
def along(P): return -((P - a0) @ ax)[:, 2]
def ring(P): t = along(P) / .118; return t - np.floor(t), np.floor(t)
tail = Part('tail', tuple(a0 + ax @ np.array([0, 0, .02])), 'body', step=.0125)
tail.add(ell(tuple(a0 + ax @ np.array([0, 0, -.22])), (.265, .255, .315), ax), lambda P: np.where((ring(P)[1] % 2 == 0)[:, None], rgb(PLUM), rgb(HONEY))).add(cap(tuple(a0 + ax @ np.array([0, 0, -.50])), tuple(a0 + ax @ np.array([0, .02, -.64])), .035, .006), PLUM, .06)
tail.relief = lambda P: .030 * np.sin(np.pi * ring(P)[0]) ** .7 - .012 + fur(1.1)(P)
tail.dab(lambda P, N: smooth(.5, .64, fbm(P * np.array([1, 1, .5]), 22, 6)) * (ring(P)[1] % 2 == 1), SUN, .7).dab(lambda P, N: smooth(.5, .66, fbm(P, 20, 8)) * (ring(P)[1] % 2 == 0), '#8c4fb8', .7).dab(lambda P, N: smooth(-.25, -.75, N[:, 1]) * (ring(P)[1] % 2 == 1), CREAM, .7)
# head: big, round, with a smile that opens
def mouth(P): return P[:, 1] - (.572 + 5.2 * P[:, 0] ** 2 + .016 * smooth(.030, .0, np.abs(P[:, 0])))
HEAD = [(ell((0, .70, .16), (.255, .225, .22)), HONEY, .04), (ell((0, .615, .245), (.150, .100, .125)), CREAM, .06)]
head = Part('head', (0, .58, .10), 'body', step=.0115); jaw = Part('jaw', (0, .60, .20), 'head', step=.0115)
for h in HEAD: head.add(*h)
for s in (-1, 1): head.add(ell((s * .165, .622, .225), (.078, .066, .07)), '#ffc64a', .05)
for h in HEAD: jaw.add(*h)
near = lambda P: np.maximum(np.abs(P[:, 0]) - .104, .22 - P[:, 2])                        # the mouth is small: only the middle of the face opens
head.cut(lambda P: np.maximum(mouth(P) - .002, near(P)), .008, '#8a2348'); jaw.cut(lambda P: -np.maximum(mouth(P) + .003, near(P) + .004), .008, '#ff7f9c'); jaw.cut(lambda P: P[:, 1] - .515, .02)
head.relief = lambda P: fur(.9)(P) * smooth(.22, .06, P[:, 2] + .0 * P[:, 0]) + .3 * fur(.6)(P); jaw.dab(lambda P, N: P[:, 0] * 0 + (mouth(P) < -.012), CREAM)
head.dab(lambda P, N: sum(smooth(.062, .02, np.hypot(P[:, 0] - s * .168, (P[:, 1] - .612) * 1.25)) * smooth(.2, .26, P[:, 2]) for s in (-1, 1)), '#ff8a86', .75).dab(lambda P, N: smooth(.05, -.12, P[:, 2]), '#f2932a', .7).dab(lambda P, N: smooth(.5, .64, fbm(P, 24, 4)) * smooth(.2, .05, P[:, 2]), SUN, .6).dab(lambda P, N: smooth(.012, .004, np.hypot(P[:, 0] * .8, P[:, 1] - .652)) * smooth(.34, .36, P[:, 2]), '#7a3a2a')
def eye(s):
    c, R = np.array([s * .125, .725, .285]), rot(-4, s * 24, 0); L = [dome(c, (.078, .092, .078), '#fff8ea', R, 0, 100)]
    L.append(dome(c, (.080, .0945, .0800), lambda D: np.where((np.hypot(D[:, 0], D[:, 1]) > .80)[:, None], rgb('#3a1452'), rgb('#8a3fd0') * (1 - .6 * smooth(.2, .9, D[:, 1])[:, None]) + rgb('#ff8fd8') * .55 * smooth(.1, -.75, D[:, 1])[:, None]), R @ rot(0, -s * 5, 0), 0, 60)); L.append(dome(c, (.0815, .096, .0815), '#1c0a2c', R @ rot(0, -s * 5, 0), 0, 36))
    L.append(dome(c, (.083, .0975, .083), '#ffffff', R @ rot(-26, 8 - s * 5, 0), 0, 17)); L.append(dome(c, (.083, .0975, .083), '#ffd9ff', R @ rot(28, -16, 0), 0, 8)); return join('eye' + 'RL'[s > 0], L, c, 'head', 'eye')
def lid(s):
    c, R = np.array([s * .125, .725, .285]), rot(-4, s * 24, 0); D = dome(c, (.0875, .102, .0875), '#f6a024', R @ rot(-88, 0, 0), 0, 88, 26, 10, lambda D, C: C * (1 - .7 * smooth(.16, 0, D[:, 2])[:, None])); L = [D]
    for a in (26, 50, 74):                                                                     # three lashes on the rim
        t = np.radians(a); q = c + R @ np.array([s * np.sin(t) * .0875, 0, np.cos(t) * .0875]); d = R @ np.array([s * np.sin(t), .55, np.cos(t)]); L.append(Part('x', step=.005).add(cap(q, q + d * .045, .0085, .002), '#3a1452')); L[-1].keep = 1; L[-1].build([lambda P: np.ones(len(P))])
    return join('lid' + 'RL'[s > 0], L, c, 'head')
def feeler(s):
    c = (s * .075, .885, .20); p = Part('feeler' + 'RL'[s > 0], c, 'head', step=.0095); p.add(tube([(s * .070, .87, .19, .017), (s * .12, 1.02, .22, .014), (s * .215, 1.10, .31, .013), (s * .285, 1.06, .40, .014)], 18), PLUM).add(ell((s * .292, 1.045, .415), .034), '#ffc23a', .012); return p.dab(lambda P, N: smooth(.0, .8, N[:, 1]), '#9a5ad0', .5)
# petals: ruff, crown, wings
def petal(c, R, size, wide, a, b, cup=.25, n=10, m=7, tip=.0, vein=None, curl=.0):
    V, F, C = [], [], []
    for i in range(n + 1):
        t = i / n; w = wide * np.sin(np.pi * min(1, t * .93 + .05) ** .72) ** .75
        for j in range(m): u = 2 * j / (m - 1) - 1; V.append([u * w, t - tip * abs(u) ** 2 * t * .3, cup * (t * t * .6 - .9 * (u * w) ** 2) + curl * t ** 3]); k = smooth(0, 1, t); q = rgb(a) * (1 - k) + rgb(b) * k; C.append(q * (vein(u, t) if vein else 1 - .14 * (abs(u) < .15)))
    for i in range(n):
        for j in range(m - 1): x = i * m + j; F += [[x, x + 1, x + m], [x + 1, x + m + 1, x + m]]
    return raw('p', np.array(V) * size @ np.array(R).T + np.array(c), F, np.array(C))
ruff = join('ruff', [petal((np.sin(t) * .13, .575 - .015 * np.cos(t), .06 + np.cos(t) * .13), rot(0, np.degrees(t), 0) @ rot(112 - q * 20, 0, 0), .20 - q * .035, .44, '#7a3cae' if not q else '#ffd9ee', '#b06be0' if not q else CREAM, .3) for q in (0, 1) for t in np.linspace(0, 2 * np.pi, 11 - q * 2)[:-1] + q * .3], (0, .57, .06), 'body', 'leaf')
top = np.array([0, .905, .13]); cr = [petal(top + R0 @ np.array([0, 0, 0]), R0 @ rot(46, 0, 0), .165, .46, '#ff6fb4', '#ffe4f2', .35, curl=.12) for R0 in [rot(-8, a, 0) for a in np.arange(5) * 72 + 36]] + [petal(top + np.array([0, .012, 0]), rot(-8, a, 0) @ rot(20, 0, 0), .11, .44, '#ff8ac4', '#fff3fa', .3) for a in np.arange(5) * 72]
crown = join('crown', cr + [petal(top + np.array([s * .05, -.02, -.02]), rot(0, s * 100, 0) @ rot(70, 0, 0), .16, .34, '#3f9a4a', '#a6dc5a', .3) for s in (-1, 1)], tuple(top), 'head', 'leaf')
heart = Part('crownHeart', tuple(top), 'crown', 'glow', .008).add(ell(top + np.array([0, .035, .005]), (.034, .03, .034)), '#ffd24a').dab(lambda P, N: smooth(.2, .9, N[:, 1]), '#fff6c0'); heart.relief = lambda P: .006 * (noise(P, 90) - .5)
def vein(u, t):
    e = .55 + .45 * smooth(.86, 1., np.maximum(abs(u), t)); l = min(abs(u - k * t) for k in (-.75, -.38, 0, .38, .75)); return 1.0 if l > .075 and e < .9 else 1.35
def wing(s, small=False):
    c = (s * .085, .58 if not small else .53, -.07); R = rot(0, s * (118 if not small else 128), 0) @ rot(38 if not small else 78, 0, 0) @ rot(0, 0, s * 4); return join(('win' if small else 'wing') + 'RL'[s > 0], [petal(c, R, (.90 if not small else .60), .27 if not small else .30, '#ffe2a8', '#c07cff', .12, 16, 11, vein=vein)], c, 'body', 'wing')
def limb(name, pts, foot, s):
    p = Part(name, pts[0][:3], 'body', step=.0095); p.add(tube(pts, 10), PLUM).add(ell(pts[1][:3], np.array([.046, .040, .046])), HONEY, .012).add(ell(foot, (.036, .028, .042)), '#3f1c5c', .015); return p
arms = [limb('arm' + 'RL'[s > 0], [(s * .15, .40, .14, .034), (s * .215, .335, .20, .026), (s * .20, .25, .25, .021)], (s * .195, .238, .262), s) for s in (-1, 1)]
legs = [limb('leg' + 'RL'[s > 0], [(s * .12, .29, .0, .036), (s * .165, .215, .01, .028), (s * .16, .115, -.02, .022)], (s * .16, .10, -.005), s) for s in (-1, 1)]
bag = Part('bag', (.17, .48, .0), 'body', step=.0095).add(ell((.235, .335, -.03), (.045, .085, .095)), '#8a3f96').cut(lambda P: .415 - P[:, 1] + 0 * P[:, 0], .01, '#ffb52a')
bag.dab(lambda P, N: smooth(.345, .35, P[:, 1]), '#6a2a7a').dab(lambda P, N: smooth(.012, .004, np.abs(P[:, 1] - .347)), '#ffcf5a').dab(lambda P, N: smooth(.026, .018, np.hypot(P[:, 1] - .325, P[:, 2] + .03)) * (P[:, 0] > .24), '#fff0f8')
pts = [(np.sin(t) * .222, .45 + np.cos(t) * .16, .01 + .06 * np.sin(t * 1) - .02) for t in np.linspace(-1.9, 1.9, 22)]; strap = Part('strap', (.17, .48, 0), 'body', step=.011); T_ = [cap(pts[i], pts[i + 1], .017) for i in range(21)]; f = lambda P: np.min([t(P) for t in T_], axis=0); f.box = (np.min(pts, axis=0) - .02, np.max(pts, axis=0) + .02); strap.add(f, '#8a3f96')
parts = [root, body, tail, ruff, head, jaw, crown, heart, strap, bag] + [feeler(s) for s in (-1, 1)] + [wing(s) for s in (-1, 1)] + [wing(s, True) for s in (-1, 1)] + arms + legs + [eye(s) for s in (-1, 1)] + [lid(s) for s in (-1, 1)]
save(sys.argv[1], parts)
