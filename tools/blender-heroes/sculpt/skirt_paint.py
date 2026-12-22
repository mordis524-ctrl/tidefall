"""The night-sky robe skirt. The panels and their skin weights are ChatGPT's (skirt.py): they were fitted to the running
stride and clear the legs, so only the paint is new. u = 0 front opening .. 1 back opening, v = 0 waist .. 1 hem."""
from shapes import *
KEEP = {}
def star4(dx, dy, R, w=.13):
    r = np.hypot(dx, dy) + 1e-6; m = np.minimum(np.abs(dx), np.abs(dy)); M = np.maximum(np.abs(dx), np.abs(dy)); return ss(.9, -.6, m - (R - M).clip(0) ** 1.6 / R ** .6 * w * 1.6) * (M < R)
PATH = [[(70, 392), (118, 330), (176, 356), (232, 286), (292, 318), (352, 236)], [(292, 318), (330, 402), (404, 420), (468, 352), (540, 380), (590, 300)]]
BIG = [(352, 236, 30), (118, 330, 20), (404, 420, 22), (468, 352, 16), (590, 300, 22), (232, 286, 17), (150, 210, 14), (480, 200, 18), (70, 392, 16), (650, 410, 16)]
def p_skirt(q, N, ao, cv, attr):
    u, v = attr[:, 0], attr[:, 1]; X, Y = u * 720, v * 560
    folds = .5 + .5 * np.sin(u * 27 + .9 * np.sin(v * 3 + u * 5)); L = .40 + .16 * (folds - .5) * (.35 + .65 * v) + .10 * N[:, 2] + .10 * (fbm(q, .5, 3) - .5) - .16 * ss(.12, .0, v) + .08 * v
    c = ramp(L, *NAVY); p3 = np.stack([X / 100, Y / 100, np.zeros_like(X)], 1).astype(F)
    n1, n2, n3 = fbm(p3, 1.5, 31), fbm(p3 + 5, .85, 37), fbm(p3 * A(1, 1.6, 1), 2.2, 41)
    glow = ss(.44, .92, v + (n1 - .5) * .62); vio = mix(ramp(L + .10, '#1a1450', '#3c2796', '#6d43c8', '#a56bea', '#d9a4ff'), '#3f6fe0', ss(.45, .62, n3) * .55)
    c = mix(c, vio, glow * .92)
    KEEP['glow'] = ss(.15, .75, glow)      # the galaxy keeps its own colors when the cloth is dyed
    blue = np.exp(-((v - .80 - .20 * (n2 - .5) - .05 * np.sin(u * 9)) / .075) ** 2) * ss(.40, .60, n1); c = mix(c, '#5fd0ff', blue * .85); c = mix(c, '#e9f7ff', blue * ss(.55, .72, n2) * .55)
    rng = np.random.default_rng(5); pts = np.stack([rng.uniform(40, 680, 150), 560 * (1 - rng.random(150) ** 1.5 * .72) - 45], 1); d, i = cKDTree(pts).query(np.stack([X, Y], 1), workers=-1); r = (1.2 + 2.0 * rng.random(150) ** 3)[i]; c = mix(c, '#fff3d0', ss(r + .9, r - .5, d) * .95)
    line = np.zeros(len(q))
    for path in PATH:
        for (ax, ay), (bx, by) in zip(path, path[1:]): dx, dy = bx - ax, by - ay; t = np.clip(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy), 0, 1); line = np.maximum(line, ss(2.6, 1.2, np.hypot(X - ax - t * dx, Y - ay - t * dy)))
    zone = Z(q, 1); c = mix(c, '#ffd98a', line * .8); st = np.zeros(len(q)); halo = np.zeros(len(q))
    for x, y, R in BIG: st = np.maximum(st, star4(X - x, Y - y, R)); halo = np.maximum(halo, np.exp(-(((X - x) ** 2 + (Y - y) ** 2) / (R * .75) ** 2)))
    c = mix(c, '#ffd070', halo * .45); c = mix(c, '#fff0b8', st); zone = np.where((st > .5) | (line > .6), 2, zone)
    # gold: both edges and the hem, with a thin second line inside
    e = np.minimum(np.minimum(X + 1.5, (720 - X) + 1.5), (560 - Y) * 1.05 + 1); band = ss(27, 25, e); thin = ss(2.6, 1.4, np.abs(e - 36)); g = ramp(.52 + .12 * N[:, 1] + .1 * N[:, 2] + .16 * np.exp(-((e - 9) / 5) ** 2) + .10 * (fbm(q, .3, 9) - .5) - .30 * ss(22, 26, e), *GOLD)
    c = mix(c, '#0a0d2c', ss(33, 27, e) * (1 - band) * .55); m = np.maximum(band, thin); c = mix(c, g, m); return c, np.where(m > .5, 2, zone).astype(np.int8)
def p_lining(q, N, ao, cv, attr): return ramp(.34 + .2 * N[:, 2] + .1 * (fbm(q, .4, 2) - .5), '#0c0e28', '#171a44', '#262a62', '#3a3f86'), Z(q, 0)
