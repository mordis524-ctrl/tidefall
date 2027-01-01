"""Her head: eyes that turn under lids that close, a mouth cut open along her own lip line, brows as pieces of their own.
Everything is built from lines drawn on her own face, seen straight from the front (K dots a unit, FACE = the piece of it). x < 0 is her right side."""
import numpy as np
from scipy.interpolate import CubicSpline, splprep, splev
from scipy.spatial import cKDTree
from matplotlib.path import Path as Poly
from mesh import *

K = 12000; FACE = (-.062, .062, .335, .460)          # x from, to, y from, to
U = lambda p: np.array(p, float) / K * [1, -1] + [FACE[0], FACE[3]]          # a dot of that picture -> where it is on her
# the line of her eye from the inner corner over the top to the outer one and back below
EYE = U([(578, 774), (563, 746), (540, 718), (508, 698), (470, 687), (430, 683), (385, 686), (345, 695), (312, 710), (296, 730), (295, 748), (306, 772), (336, 800), (378, 823), (430, 833), (482, 828), (530, 811), (562, 792)])
IRIS = U([(441, 742)])[0]; IRIS_R = 77 / K
LIPS = U([(503, 1233), (530, 1243), (590, 1256), (665, 1267), (744, 1272), (823, 1267), (898, 1256), (958, 1243), (985, 1233)])
ROWS = [0, .0008, .0017, .0026, .0036, .0048, .0062]          # the new skin around an eye: so far outside that line
BALL = .0160          # how big an eyeball is
WIDE = .0198          # the mouth reaches this far to each side
HOLD = .0024          # so far outside the line of the eye the lid moves as one piece
lip = CubicSpline(LIPS[:, 0], LIPS[:, 1])
MOUTH = lambda x: lip(np.clip(x, LIPS[0, 0], LIPS[-1, 0]))


def eyeline(n=44, side=-1):
    c = np.vstack([EYE, EYE[:1]]); tck, _ = splprep(c.T, s=2e-7, per=True); p = np.array(splev(np.linspace(0, 1, 800), tck)).T; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; p = np.stack([np.interp(np.linspace(0, s[-1], n + 1)[:-1], s, p[:, i]) for i in (0, 1)], 1)
    return p * [-side, 1]


def outside(p, line):
    """how far a place is outside a closed line (inside: less than nothing)"""
    a, b = line, np.roll(line, -1, 0); ab = b - a; t = np.clip(((p[:, None] - a) * ab).sum(-1) / (ab * ab).sum(-1), 0, 1); d = np.linalg.norm(p[:, None] - a - t[..., None] * ab, axis=-1).min(1); return np.where(Poly(line).contains_points(p), -d, d)


def eye(v, f, rays, side):
    """-> the head with a clean opening for this eye, how much each corner goes along with the closing lid, and the eyeball"""
    line = eyeline(side=side); fine = eyeline(400, side); far = ROWS[-1]; z = rays.front(line[:, 0], line[:, 1]); g = np.exp(-.5 * (np.arange(-9, 10) / 3.) ** 2); g /= g.sum(); z = sum(np.roll(z, q) * w for q, w in zip(range(-9, 10), g)); mid = np.array([IRIS[0] * -side, IRIS[1]])
    # the ball: it lies just behind the line of the eye all the way around
    want = z - .0016; best = min(((np.abs(cz + np.sqrt(np.maximum(BALL ** 2 - ((line - mid - [cx, cy]) ** 2).sum(1), 0)) - want).mean() + 30 * max(0, (cz + np.sqrt(np.maximum(BALL ** 2 - ((line - mid - [cx, cy]) ** 2).sum(1), 0)) - want - .0006).max()), cx, cy, cz)
                                 for cx in np.linspace(-.004, .004, 9) for cy in np.linspace(-.003, .003, 7) for cz in np.linspace(.066, .080, 29)))
    C = np.array([mid[0] + best[1], mid[1] + best[2], best[3]]); print('eye', side, 'ball at', C.round(4), 'off', round(best[0], 4)); on = lambda p, r: C[2] + np.sqrt(np.maximum(r * r - ((p - C[:2]) ** 2).sum(1), 1e-9))
    # out with what is there, a clean edge far outside
    d = outside(v[:, :2], fine) - far; front = v[:, 2] > .045; d = np.where(front, d, 1); near = (v[f][:, :, 2] > .045).all(1) & (np.abs(v[f].mean(1)[:, 0] - mid[0]) < .03)
    v, keep, _ = split(v, f, d, near); l = shells(v, keep); keep = keep[l == np.bincount(l).argmax()]
    ring = max((r for r in rings(keep) if abs(v[r].mean(0)[0] - mid[0]) < .012 and abs(v[r].mean(0)[1] - mid[1]) < .012), key=len); ring = np.array(ring)
    # rows of new skin from there to the line of the eye: lying on the ball, then rising to her brow and cheek
    t = np.roll(line, -1, 0) - np.roll(line, 1, 0); out = unit(np.stack([t[:, 1], -t[:, 0]], 1)); out *= np.sign(((line - line.mean(0)) * out).sum(1).mean()); n = len(line); R = []
    edge = cKDTree(v[ring][:, :2]); rim = np.maximum(on(line, BALL + .0011), on(line, BALL)) ; top = line[:, 1] > np.interp(line[:, 0] * -side, [EYE[10, 0], EYE[0, 0]], [EYE[10, 1], EYE[0, 1]])
    for k, r in enumerate(ROWS[:-1]):
        p = line + out * r; dd, i = edge.query(line + out * far, k=3); zo = (v[ring][i][..., 2] / (dd + 1e-5)).sum(1) / (1 / (dd + 1e-5)).sum(1); ball = on(p, BALL + .0011 + .0006 * smooth(0, .002, r)); s = smooth(0, 1, r / far) ** 1.15
        R.append(np.c_[p, np.maximum(ball * (1 - s) + zo * s, ball - .0002 if r < .003 else 0)])
    inner = []          # the edge of the lid has some thickness: it folds back to the ball
    for b, g in ((.0004, .0004), (.0009, -.0008)): p = line - out * b; inner.append(np.c_[p, on(p, BALL + g)])
    rows = inner[::-1] + R; base = len(v); v = np.vstack([v] + rows); F = []
    for j in range(len(rows) - 1):
        a = base + j * n + np.arange(n); b = a + n; F += [np.c_[a, b, np.roll(a, -1)], np.c_[np.roll(a, -1), b, np.roll(b, -1)]]
    ang = lambda p: (np.arctan2(p[:, 1] - line.mean(0)[1], (p[:, 0] - line.mean(0)[0]) * -side) / (2 * np.pi)) % 1; last = base + (len(rows) - 1) * n + np.arange(n); F.append(sew(last, ring, ang(line + out * ROWS[-2]), ang(v[ring]))); F = np.vstack(F); F = toward(v, F, np.array([0, 0, 1.]))
    # closing: every place of the upper edge comes down to the lower one, turning around the middle of the ball
    low = lambda x: np.interp(x * -side, *(lambda q: (q[:, 0], q[:, 1]))(np.array(sorted((fine * [-side, 1])[(fine * [-side, 1])[:, 1] < np.interp(fine[:, 0] * -side, [EYE[10, 0], EYE[0, 0]], [EYE[10, 1], EYE[0, 1]])].tolist())))); el = lambda p: np.arctan2(p[:, 1] - C[1], p[:, 2] - C[2])
    goal = np.c_[line[:, 0], low(line[:, 0]) + .0003, on(np.c_[line[:, 0], low(line[:, 0])], BALL + .0011)]; drop = np.where(top, el(R[0]) - el(goal), 0); drop = np.maximum(drop, 0); drop = (np.roll(drop, 1) + 2 * drop + np.roll(drop, -1)) / 4 * top; most = drop.max(); lid = np.zeros(len(v))
    for j in range(len(rows)): r = 0 if j < 2 else ROWS[j - 2]; lid[base + j * n + np.arange(n)] = drop / most * (1 - smooth(HOLD, far, r))
    F = np.vstack([keep, F]); dd = outside(v[:, :2], line); k = smooth(.0030, .0062, dd) * (1 - smooth(.0095, .0125, dd)) * (v[:, 2] > .045); w = relax(v, F, k * .6, 14); w[:, :2] = v[:, :2] + (w[:, :2] - v[:, :2]) * .5; v = w
    print('   lid turns', round(np.degrees(most), 1), 'degrees'); # her lashes: a dark fringe on the edge of the lid, straight ahead while the eye is open, over the lower lid when it is shut
    ids = base + 2 * n + np.arange(n); up_ = np.where(top & (lid[ids] > .10))[0]; up_ = up_[np.argsort(line[up_, 0] * -side)]; a = v[ids[up_]]; s = np.linspace(1, 0, len(up_)); long_ = np.interp(s, [0, .15, .55, .85, 1], [.0004, .0011, .0019, .0027, .0016])
    way = unit(a - C) * [1, .25, 1] + np.c_[-side * -.0 * s, .10 + 0 * s, 0 * s]; way = unit(way); lash = np.vstack([a - unit(a - C) * .0004, a + way * long_[:, None] + np.c_[np.sign(a[:, 0]) * .0012 * s ** 2, 0 * s, 0 * s]]); m = len(up_); q = np.arange(m - 1); LF = np.vstack([np.c_[q, q + 1, q + m], np.c_[q + 1, q + m + 1, q + m]]); return v, F, lid, dict(C=C, turn=most, line=line, lash=lash, lash_f=toward(lash, LF, np.array([0, 1., .2])), lash_k=np.tile(lid[ids[up_]], 2))


def ball(C, side, rings_=9, seg=20):
    """the front of an eyeball: rings around the direction she looks"""
    V = [C + [0, 0, BALL]]; F = []
    for j in range(1, rings_ + 1):
        a = np.radians(84) * (j / rings_) ** .9; t = np.arange(seg) * 2 * np.pi / seg; V += list(C + BALL * np.c_[np.sin(a) * np.cos(t), np.sin(a) * np.sin(t), np.full(seg, np.cos(a))])
    for i in range(seg): F.append([0, 1 + i, 1 + (i + 1) % seg])
    for j in range(rings_ - 1):
        for i in range(seg): a, b = 1 + j * seg + i, 1 + j * seg + (i + 1) % seg; F += [[a, a + seg, b], [b, a + seg, b + seg]]
    V = np.array(V); return V, toward(V, np.array(F), V[np.array(F)].mean(1) - C)


def mouth(v, f, rays):
    """-> the head with its lips apart along her own line, which corners belong to the lower lip's edge, and the dark inside with teeth"""
    # out with the torn crease between her lips, as far as RHO from the line, then new rows that roll into it
    n = 60; ph = np.arange(n) * 2 * np.pi / n; x0 = WIDE * np.cos(ph); base2 = np.c_[x0, MOUTH(x0)]; o2 = unit(np.c_[np.cos(ph) ** 3 * 1.2, np.sin(ph)]); upper = np.sin(ph) >= -1e-9; RHO = .0027; fine = np.linspace(-WIDE - .0016, WIDE + .0016, 200); axis = np.c_[fine, MOUTH(fine)]
    d, _ = cKDTree(axis).query(v[:, :2]); near = (v[:, 2] > .070) & (np.abs(v[:, 1] - .355) < .02) & (np.abs(v[:, 0]) < WIDE + .01); v, keep, _ = split(v, f, np.where(near, d - RHO, 1), near[f].all(1)); l = shells(v, keep); keep = keep[l == np.bincount(l).argmax()]
    ring = np.array(max((r for r in rings(keep) if abs(v[r][:, 0].mean()) < .004 and abs(v[r][:, 1].mean() - .355) < .006), key=len)); rp = (np.arctan2(v[ring, 1] - MOUTH(v[ring, 0]), np.clip(v[ring, 0] / WIDE, -1.2, 1.2) * RHO * 3) / (2 * np.pi)) % 1; order = np.argsort(rp)
    hull = base2 + o2 * RHO; at = lambda q: rays.front((base2 + o2 * RHO * q)[:, 0], (base2 + o2 * RHO * q)[:, 1])
    def soft(a, k): r = np.arange(-3 * k, 3 * k + 1); w = np.exp(-.5 * (r / k) ** 2); w /= w.sum(); return sum(np.roll(a, -q) * g for q, g in zip(r, w))
    flip = lambda z: (z + z[(n // 2 - np.arange(n)) % n]) / 2; z1, z2, z3 = (soft(flip(at(q)), 1.5) for q in (.95, .72, .45)); zl = soft((z3 + z3[(-np.arange(n)) % n]) / 2, 2); zl = np.minimum(zl, z3 + .0004) - .0006; side_ = np.sqrt(np.clip(1 - (x0 / WIDE) ** 2, 0, 1))
    rows = [np.c_[base2 + o2 * RHO * .72, z2], np.c_[base2 + o2 * RHO * .45, z3], np.c_[base2 + o2 * RHO * .16, z3 * .5 + zl * .5], np.c_[base2 + np.c_[x0 * 0, np.where(upper, -.00012, .00012)], zl - .0006]]
    for dy, dz in ((.0009, .0030), (.0022, .0052)): rows.append(np.c_[base2 * [1, 1] + np.c_[-x0 * .03 * side_ * 0, np.where(upper, 1, -1) * dy * side_], zl - .0006 - (dz - .0006) * (.15 + .85 * side_)])
    n0 = len(v); v = np.vstack([v] + rows); F = []; first = n0 + np.arange(n); hp = (np.arctan2(o2[:, 1] * RHO, np.clip(hull[:, 0] / WIDE, -1.2, 1.2) * RHO * 3) / (2 * np.pi)) % 1; F.append((sew(ring, first, rp, hp), [0, 0, 1.]))
    for j in range(len(rows) - 1):
        a = n0 + j * n + np.arange(n); b = a + n; T = np.vstack([np.c_[a, np.roll(a, -1), b], np.c_[np.roll(a, -1), np.roll(b, -1), b]])
        if j < 3: F.append((T, [0, 0, 1.]))
        else: w = np.zeros((len(T), 3)); w[:, 1] = np.where(v[T][:, :, 1].mean(1) > MOUTH(v[T][:, :, 0].mean(1)), -1, 1); w[:, 2] = .2; F.append((T, w))
    F = np.vstack([toward(v, T, np.array(w)) for T, w in F]); low = np.zeros(len(v)); low[ring[(v[ring, 1] < MOUTH(v[ring, 0]))]] = 1
    for j in range(len(rows)): low[n0 + j * n + np.arange(n)] = (~upper).astype(float)
    F = np.vstack([keep, F]); dd = cKDTree(axis).query(v[:, :2])[0]; k = .5 * smooth(.0010, .0024, dd) * (1 - smooth(.0040, .0060, dd)) * (v[:, 2] > .075); k[n0 + 3 * n:] = 0; k[n0 + 2 * n:n0 + 3 * n] = 0; w = relax(v, F, k * .6, 16); w[:, :2] = v[:, :2] + (w[:, :2] - v[:, :2]) * .4; v = w; keep = F[:0]
    order = np.argsort(x0[upper]); g_ = x0[upper][order]; ze = np.interp(np.linspace(-WIDE, WIDE, 41), g_, zl[upper][order])
    # inside: dark sheet that stretches from lip to lip, teeth above. part 0 = dark, 1 = teeth
    g = np.linspace(-WIDE * .95, WIDE * .95, 13); k = np.sqrt(1 - (g / WIDE) ** 2); zz = np.interp(g, np.linspace(-WIDE, WIDE, 41), ze); I, IF, part, follow = [], [], [], []
    def sheet(rows, p, fol, way):
        o = sum(len(a) for a in I); m = len(rows[0]); I.append(np.vstack(rows)); part.extend([p] * (m * len(rows))); follow.extend(np.repeat(fol, m)); T = []
        for j in range(len(rows) - 1): a = o + j * m + np.arange(m); b = a + m; T += [np.c_[a[:-1], a[1:], b[:-1]], np.c_[a[1:], b[1:], b[:-1]]]
        IF.append((np.vstack(T), way))
    L = lambda dy, dz, w=1.: np.c_[g * w, MOUTH(g) + dy * k, zz - dz * (.3 + .7 * k)]
    sheet([L(.0030, .0048), L(.0034, .0110), L(.0010, .0180), L(-.0030, .0170), L(-.0046, .0110), L(-.0036, .0048)], 0, [0, 0, .4, .8, 1, 1], [0, 0, 1.])
    sheet([L(.0036, .0074, .70), L(.0020, .0068, .70), L(-.0004, .0066, .70), L(-.0016, .0074, .70)], 1, [0, 0, 0, 0], [0, 0, 1.])
    Iv = np.vstack(I); IF = np.vstack([toward(Iv, T, np.array(w, float)) for T, w in IF]); return v, np.vstack([keep, F]), low, dict(v=Iv, f=IF, part=np.array(part), follow=np.array(follow, float))
