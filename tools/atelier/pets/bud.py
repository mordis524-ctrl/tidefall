"""BUD: a round, sleepy bullfrog under an acorn cap, with a cork shell on his back. Parts: body, shell, throat, head, jaw, cap, lidL/R, armL/R, legL/R."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from clay import *
MOSS, LIME, CREAM, DARK = '#4fae5a', '#a8dc62', '#f4edbb', '#2c7a4e'
def spots(P, N): return smooth(.60, .66, noise(P, 8.5, 4)) * smooth(-.1, .3, N[:, 1] - .5 * N[:, 2] + .25)
def belly(P, N): return smooth(-.02, .26, N[:, 2] - .55 * N[:, 1] - .1)
KEEP = .15
root = Part('bud')
body = Part('body', (0, .10, -.04), 'bud')
body.add(ell((0, .37, -.05), (.40, .35, .40)), MOSS).add(ell((0, .30, .08), (.35, .28, .30)), MOSS, .1)
body.dab(lambda P, N: smooth(.02, .16, P[:, 2]) * smooth(.36, .27, np.abs(P[:, 0])) * smooth(-.35, .2, N[:, 2]), CREAM).dab(spots, DARK, .8)
body.cut(ell((0, .60, .20), (.285, .17, .27)), .02, '#8e2440')     # room for the mouth, and what one sees of it when he yawns
def leg(s):
    p = Part('leg' + 'RL'[s > 0], (s * .30, .30, -.14), 'bud')
    p.add(ell((s * .35, .23, -.14), (.155, .20, .25), rot(0, s * 14, 0)), MOSS).add(cap((s * .40, .08, -.24), (s * .43, .055, .10), .085, .06), MOSS, .07)
    for a in (-34, 2, 38):
        t = np.radians(a + s * 16); q = (s * .43 + np.sin(t) * .17, .04, .10 + np.cos(t) * .17); p.add(cap((s * .43, .055, .10), q, .05, .034), LIME, .035).add(ell(q, (.052, .04, .052)), LIME, .02)
    return p.dab(spots, DARK, .8)
def arm(s):
    p = Part('arm' + 'RL'[s > 0], (s * .29, .40, .16), 'bud')
    p.add(cap((s * .28, .42, .14), (s * .345, .22, .27), .095, .075), MOSS).add(cap((s * .345, .22, .27), (s * .33, .07, .33), .07, .06), MOSS, .05)
    for a in (-38, 0, 38):
        t = np.radians(a + s * 10); q = (s * .33 + np.sin(t) * .13, .036, .34 + np.cos(t) * .13); p.add(cap((s * .33, .06, .34), q, .046, .032), LIME, .03).add(ell(q, (.048, .038, .048)), LIME, .02)
    for i, y in enumerate((.17,)): p.add(ell((s * .342, y, .295), (.088, .034, .088), rot(-24, 0, 0)), '#8a4a28', .01)     # a cuff of bark
    return p.dab(spots, DARK, .8)
# the shell: three rows of bark plates, each lapping over the next
def plates(P):
    v = np.degrees(np.arctan2(P[:, 1] - .16, np.hypot(P[:, 0], .0001) * .0 + (-(P[:, 2] - .05)))); r = (v % 34) / 34; row = np.floor(v / 34); u = P[:, 0] / .115 + .5 * (row % 2); t = np.abs(u - np.round(u)) * 2
    return .040 * (1 - r) * smooth(1.02, .72, t + .22 * r) - .012 + .010 * (fbm(P * np.array([1, 3, 1]), 14) - .5)
shell = Part('shell', (0, .40, -.20), 'body', step=.0135); S = ell((0, .39, -.10), (.445, .395, .43)); shell.add(S, '#7c3f24'); shell.relief = plates
shell.cut(lambda P: (P[:, 2] * -.86 + P[:, 1] * .50 - .20), .02, '#4a2016').cut(lambda P: ell((0, .39, -.10), (.40, .35, .385))(P), .01, '#4a2016').cut(lambda P: P[:, 1] - .10, .02, '#4a2016')
shell.dab(lambda P, N: smooth(-.004, .018, plates(P)), '#a85a30', .9).dab(lambda P, N: smooth(.016, .027, plates(P)), '#f0ab5c', .85).dab(lambda P, N: smooth(.0, -.012, plates(P)), '#3f1a16', .8).dab(lambda P, N: smooth(.55, .68, fbm(P, 6, 9)) * smooth(.3, .8, N[:, 1]), '#7fae3c', .9)
# the head, cut in two along the mouth
def mouth(P): return P[:, 1] - (.545 + .95 * P[:, 0] ** 2 + .05 * smooth(.26, .40, np.abs(P[:, 0])) - .02 * smooth(.1, 0, np.abs(P[:, 0])) - (P[:, 2] - .4) * .06)
HEAD = [(ell((0, .62, .14), (.385, .225, .33)), MOSS, .04), (ell((0, .55, .24), (.32, .15, .26)), MOSS, .08), (ell((.175, .775, .30), (.125, .12, .12)), MOSS, .06), (ell((-.175, .775, .30), (.125, .12, .12)), MOSS, .06)]
head = Part('head', (0, .52, -.02), 'body', step=.013); jaw = Part('jaw', (0, .56, .0), 'head', step=.014)
for h in HEAD: head.add(*h)
for h in HEAD[:2]: jaw.add(*h)
head.cut(lambda P: mouth(P) - .004, .012, '#7a2440').cut(ell((0, .545, .20), (.27, .085, .24)), .03, '#c2506a')
jaw.cut(lambda P: -(mouth(P) + .004), .012, '#7a2440').cut(ell((0, .585, .20), (.27, .10, .24)), .03, '#d4627a').cut(lambda P: P[:, 2] + .02, .02)
head.dab(lambda P, N: smooth(.05, -.01, mouth(P)) * smooth(.0, .2, P[:, 2]), LIME, .75).dab(spots, DARK, .8).dab(lambda P, N: sum(smooth(.017, .009, np.hypot(P[:, 0] - s * .042, P[:, 1] - .672)) * smooth(.3, .4, P[:, 2]) for s in (-1, 1)), '#1f5a3e').dab(lambda P, N: sum(smooth(.085, .03, np.hypot(P[:, 0] - s * .275, (P[:, 1] - .645) * 1.3)) * smooth(.1, .3, P[:, 2]) for s in (-1, 1)), '#ff9a6a', .6)
jaw.dab(lambda P, N: np.where(mouth(P) < -.012, smooth(-.1, .1, P[:, 2]), 0), CREAM)
throat = Part('throat', (0, .47, .30), 'jaw').add(ell((0, .447, .285), (.20, .072, .15)), CREAM)
tongue = Part('tongue', (0, .50, .05), 'jaw', step=.012).add(ell((0, .488, .20), (.17, .030, .20)), '#ff8d9c').dab(lambda P, N: smooth(.02, .0, np.abs(P[:, 0])) * smooth(.3, .8, N[:, 1]), '#e0607a', .8)
# eyes: a warm amber disc with a wide lazy pupil, lids that really close
def eye(s):
    c, R = np.array([s * .178, .785, .335]), rot(-6, s * 15, 0); L = []
    L.append(dome(c, .104, '#fff6df', R, 0, 100)); L.append(dome(c, .1062, lambda D: np.where((np.hypot(D[:, 0], D[:, 1]) > .72)[:, None], rgb('#6b2f12'), rgb('#ffb52e') * (1 - .55 * smooth(.1, .8, D[:, 1])[:, None]) + rgb('#e0641c') * .55 * smooth(.1, .8, D[:, 1])[:, None]), R, 0, 50))
    p = dome(c, .1085, '#221018', R @ np.diag([1.25, .72, 1.]), 0, 30); q = p.mesh[0] - c; p.mesh = (c + q * .1085 / np.linalg.norm(q, axis=1, keepdims=True), *p.mesh[1:]); L.append(p); g = R @ rot(-24, -s * 6 + 14, 0); L.append(dome(c, .1105, '#ffffff', g, 0, 13)); L.append(dome(c, .1105, '#fff2cf', R @ rot(26, -12, 0), 0, 6)); return join('eye' + 'RL'[s > 0], L, c, 'head', 'eye')
def lid(s, low=False):
    c = np.array([s * .178, .785, .335]); R = rot(-6, s * 15, -s * 13 if not low else 0); D = dome(c, .1175 if not low else .1142, MOSS if not low else LIME, R @ rot(-90 if not low else 90, 0, 0), 0, 88 if not low else 58, 30, 12, lambda D, C: C * (1 - .45 * smooth(.35, 0, D[:, 2])[:, None]) if not low else C)
    return join(('low' if low else 'lid') + 'RL'[s > 0], [D], c, 'head')
# the cap
def scales(P):
    p = P - np.array([0, .845, .06]); v = np.degrees(np.arctan2(p[:, 1] + .02, np.hypot(p[:, 0], p[:, 2]))) / 15.5; r = np.floor(v); f = v - r; n = np.maximum(3, np.round(19 * np.cos(np.radians(np.clip(r * 15.5 + 6, 0, 86))))); u = np.degrees(np.arctan2(p[:, 0], p[:, 2])) / 360 * n + .5 * (r % 2); t = np.abs(u - np.round(u)) * 2
    return .026 * smooth(1.05, .55, np.hypot(t, f * .95)) - .006
tilt = rot(-9, 0, 0)
cap_ = Part('cap', (0, .84, .02), 'head', step=.0125); cap_.add(ell((0, .845, .055), (.375, .255, .355), tilt), '#8a4526').add(tube([(0, 1.06, .02, .05), (.01, 1.13, .0, .036), (.05, 1.19, -.02, .034), (.11, 1.215, -.02, .042)]), '#6b3420', .05); cap_.relief = lambda P: scales(P) * smooth(1.10, 1.04, P[:, 1])
cap_.cut(lambda P: (P - np.array([0, .845, .055])) @ tilt[:, 1] + .006, .02, '#3a1712').cut(ell((0, .815, .055), (.335, .20, .315), tilt), .02, '#3a1712')
cap_.dab(lambda P, N: smooth(.0, .018, scales(P)) * smooth(1.10, 1.04, P[:, 1]), '#c27a42', .8).dab(lambda P, N: smooth(.013, .021, scales(P)) * smooth(1.10, 1.04, P[:, 1]), '#eab06a', .55)
brim = Part('brim', (0, .84, .02), 'cap', step=.0125); A = [(.385 * np.sin(t), .83 + .365 * np.cos(t) * .155, .055 + .365 * np.cos(t)) for t in np.linspace(0, 2 * np.pi, 41)]; T = [cap(A[i], A[i + 1], .030) for i in range(40)]
f = lambda P: np.min([t(P) for t in T], axis=0); f.box = (np.min(A, axis=0) - .03, np.max(A, axis=0) + .03); brim.add(f, '#d98a3c').dab(lambda P, N: smooth(.2, .9, N[:, 1]), '#ffd27a', .8)
# oak leaves: temple, chest and one brave little leaf on the stem
def leaf(c, R, size, col='#7cc23e', bend=.35):
    n = 26; V, F, C = [], [], []; w = lambda t: (.30 * np.sin(np.pi * t ** .8) + .02) * (1 + .34 * np.cos(t * 2 * np.pi * 3.2))
    for i in range(n + 1):
        t = i / n
        for j in range(5): u = (j - 2) / 2; x = u * w(t); V.append([x, t, bend * (t * t * .5 - .55 * abs(x) ** 1.3)]); k = .62 + .38 * t; C.append(rgb('#e8f28a') if j == 2 else rgb(col) * (k + .12 * (abs(u) > .9)))
    for i in range(n):
        for j in range(4): a = i * 5 + j; F += [[a, a + 1, a + 5], [a + 1, a + 6, a + 5]]
    return raw('l', np.array(V) * size @ R.T + np.array(c), F, np.array(C))
leaves = join('leaves', [leaf((s * .355, .80, .13), rot(0, s * 62, 0) @ rot(28, 0, -s * 58), .32) for s in (-1, 1)] + [leaf((s * .365, .80, .10), rot(0, s * 70, 0) @ rot(38, 0, -s * 105), .25, '#58a336') for s in (-1, 1)] + [leaf((.10, 1.20, -.02), rot(0, 40, 0) @ rot(30, 0, -34), .23, '#93d848')], (0, .84, .02), 'cap', 'leaf')
bib = join('bib', [leaf((s * .03, .43, .395), rot(0, s * 34, 0) @ rot(6, 0, -s * 104), .27, '#6fb53a') for s in (-1, 1)] + [leaf((0, .40, .405), rot(188, 0, 0) @ rot(0, 180, 0), .20, '#8fd046')], (0, .42, .36), 'body', 'leaf')
gem = Part('gem', (0, .40, .42), 'body', 'glow', .009).add(ell((0, .395, .425), (.050, .066, .036)), '#ffb42e').dab(lambda P, N: smooth(.2, .9, N[:, 1] - .4 * N[:, 0]), '#fff3b0').dab(lambda P, N: smooth(.1, -.9, N[:, 1]), '#e0601a')
rim = Part('gemRim', (0, .40, .40), 'body', step=.009).add(ell((0, .395, .412), (.068, .086, .028)), '#c98a34').dab(lambda P, N: smooth(.1, .9, N[:, 1]), '#ffe09a')
parts = [root, body, shell, head, jaw, throat, tongue, cap_, brim, leaves, bib, rim, gem, leg(-1), leg(1), arm(-1), arm(1)] + [eye(s) for s in (-1, 1)] + [lid(s) for s in (-1, 1)] + [lid(s, True) for s in (-1, 1)]
for p in parts: p.keep = KEEP if p.name not in ('head', 'jaw', 'cap') else .2
save(sys.argv[1], parts)
