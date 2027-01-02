# BUTTON KNIT (Button Island): the knitted cliffs, their lace, and the great wave of cloth, got ready for the castle's paint (js/packs/buttonCastle.js). docs/BUTTONKNIT.md
#   python3 -I buttonknit.py <folder from the branch `originals`, buttonisland> <raw folder>      then buttonknit.mjs packs it
# Kept from ChatGPT: the colors and their order, the line the cliff's rows follow, every measure, both yarn pictures, the shell lace, color, width and depth of every hanging cord.
# New: every braid (three round strands that really cross), the crosses, both corners, a lace band that lies over the edge, and the shape of the wave: a hill that rises, gets narrower and curls over (the owner's picture, buttonisland/pictures/Island.png).
# Everything is worked out from formulas, so the light version is made coarse from the start and two cliffs meet in exactly the same corners. Meters, y up, a cliff's front = +z, the wave runs toward +x.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'buttoncastle.py')).read().split('\nKEEP, TALL')[0])
from scipy.interpolate import CubicSpline
LAYERS = ['Knit', 'Yarn']; SWAY = 2.0          # cloth.w = 255 moves a corner this many meters
unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)

# ---- cloth and yarn as grids: P[row, across]. Normals and shade are worked out a little beyond both ends, then the ends are cut off (`keep`), so no line shows where two pieces meet ----
def sheet(dye, P, tile, keep=None, U=None, out=None, N=None, closed=False, wave=None):          # out = a direction or point function the normals should agree with
    n, m = P.shape[:2]
    if N is None: N = unit(np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0)))
    if closed: N[:, 0] = N[:, -1] = unit(N[:, 0] + N[:, -1])
    if U is None: a = np.linalg.norm(np.diff(P, axis=1), axis=2).mean(0); b = np.linalg.norm(np.diff(P, axis=0), axis=2).mean(1); U = np.stack(np.meshgrid(np.r_[0, np.cumsum(a)] / tile, np.r_[0, np.cumsum(b)] / tile), 2)
    i, j = np.meshgrid(np.arange(n - 1), np.arange(m - 1), indexing='ij'); ok = np.ones(n - 1, bool) if keep is None else keep[:-1] & keep[1:]; a = (i * m + j)[ok]; T = np.stack([np.stack([a, a + 1, a + m], -1), np.stack([a + 1, a + m + 1, a + m], -1)], -2).reshape(-1, 3)
    all_ = (i * m + j); full = np.stack([np.stack([all_, all_ + 1, all_ + m], -1), np.stack([all_ + 1, all_ + m + 1, all_ + m], -1)], -2).reshape(-1, 3); V = P.reshape(-1, 3); F = np.cross(V[full[:, 1]] - V[full[:, 0]], V[full[:, 2]] - V[full[:, 0]])
    if (F * N.reshape(-1, 3)[full[:, 0]]).sum() < 0: T = T[:, [0, 2, 1]]
    return dict(node='made', dye=dye, V=V.astype(float), N=N.reshape(-1, 3).astype(float), U=U.reshape(-1, 2).astype(float), I=T.ravel(), full=full.ravel(), wave=np.zeros(n * m) if wave is None else np.repeat(wave, m))
def strand(dye, P, N, r, tile, seg=6, keep=None, open_=105):          # a cord that lies on something: its back (never seen) is left out
    D = unit(np.gradient(P, axis=0)); N = unit(N - (N * D).sum(1, keepdims=True) * D); S = np.cross(D, N); a = np.radians(np.linspace(-open_, open_, seg + 1)); r = np.broadcast_to(r, len(P)); n = np.sin(a)[None, :, None] * S[:, None] + np.cos(a)[None, :, None] * N[:, None]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    U = np.stack([a[None] * r[:, None] / tile, np.repeat((L / tile)[:, None], seg + 1, 1)], 2); return sheet(dye, P[:, None] + n * r[:, None, None], tile, keep, U, N=n)
def rope(dye, P, r, tile, seg=6, keep=None, wave=None):          # round all the way
    D = unit(np.gradient(P, axis=0)); h = np.where(np.abs(D[:, 1:2]) < .8, [[0, 1., 0]], [[1., 0, 0]]); x = unit(np.cross(D, h))
    for i in range(1, len(x)): x[i] = unit(x[i - 1] - (x[i - 1] @ D[i]) * D[i])          # without a twist
    y = np.cross(D, x); a = np.linspace(0, 2 * PI, seg + 1); n = np.cos(a)[None, :, None] * x[:, None] + np.sin(a)[None, :, None] * y[:, None]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; r = np.broadcast_to(r, len(P))
    U = np.stack([np.repeat(a[None] / (2 * PI), len(P), 0), np.repeat((L / tile)[:, None], seg + 1, 1)], 2); return sheet(dye, P[:, None] + n * r[:, None, None], tile, keep, U, N=n, wave=wave)
def hang(dye, A, B, drop, r, tile, n=12, seg=6, sway=0, slack=1.0):          # a cord between two points, as it would hang
    t = np.linspace(0, 1, n + 1); A, B = np.array(A, float), np.array(B, float); P = A + (B - A) * t[:, None]; P[:, 1] -= drop * (1 - (2 * t - 1) ** 2) ** slack; return rope(dye, P, r, tile, seg, wave=np.sin(PI * t) * sway / SWAY)
TURN = [0, 2 * PI / 3, 4 * PI / 3]; WIDE, THICK, LIFT = .27, .255, .62          # a braid of three: how far a strand swings out, how thick it is, how high it climbs over its neighbor (all of them parts of the braid's width; LIFT of its thickness)

# ---- the cliff: 12 m long, 10 m high, four rows that follow one line. s = along it, d = out of it, y = up --------------------------
LONG, HIGH = 12.0, 10.0; R0 = LONG / (PI / 2)
BEND = dict(straight=lambda s, d: (s, d), out=lambda s, d: ((R0 + d) * np.sin(s / R0), (R0 + d) * np.cos(s / R0) - R0), into=lambda s, d: ((R0 - d) * np.sin(s / R0), R0 - (R0 - d) * np.cos(s / R0)))
def at(way, s, d, y): s, d, y = np.broadcast_arrays(*map(lambda q: np.asarray(q, float), (s, d, y))); x, z = BEND[way](s, d); return np.stack([x, y, z], -1)
f_ = lambda s: np.sin(2 * PI * s / 12 + .6) + .22 * np.sin(4 * PI * s / 12 + 2); ROW = [lambda s: 2.95 + .48 * f_(s), lambda s: 5.85 + .66 * f_(s), lambda s: 7.20 + .66 * f_(s)]          # where one row ends and the next begins
def braid(way, dye, lo, hi, out, step, seg, lobes, tile, S):          # lobes = bulges on one side in 12 m: a whole number, so the next cliff goes on with it
    K = []; T = 3 * LONG / lobes; keep = np.abs(S) < 6.0001; w = hi(S) - lo(S)
    for t in TURN:
        th = 2 * PI * S / T + t; r = THICK * w; c = (lo(S) + hi(S)) / 2 + WIDE * w * np.sin(th); d = out + LIFT * r * np.sin(2 * th); e = .01; P = at(way, S, d, c); N = unit(at(way, S, d + e, c) - P); K.append(strand(dye, P, N, r, tile, seg, keep))
    return K
def cliff(way, fine=True):
    K = []; step = .3 if fine else .75; seg = 7 if fine else 4; m = 3.0; S = np.arange(-round((6 + m) / step), round((6 + m) / step) + 1) * step; keep = np.abs(S) < 6.0001; C = S[::2] if fine else S; C = S if (6 / (step * 2)) % 1 > 1e-6 else C; kc = np.abs(C) < 6.0001; tile = 1.4
    col = lambda x: np.broadcast_to(np.asarray(x, float), C.shape)
    def strip(dye, rows, tile=tile): P = np.stack([at(way, C, d, col(y)) for d, y in rows], 1); K.append(sheet(dye, P, tile, kc, U=np.stack([np.repeat((C / tile)[:, None], len(rows), 1), np.stack([col(y) for d, y in rows], 1) / tile + np.cumsum([0] + [abs(a[0] - b[0]) for a, b in zip(rows, rows[1:])]) / tile], 2)))
    a, b, c = (q(C) for q in ROW); strip('Knit_Crimson', [(0, -1.4), (0, a)]); strip('Knit_Teal', [(0, a), (0, b)]); strip('Knit_Mustard', [(0, c), (0, 9.5)]); strip('Knit_Mustard', [(0, 9.5), (-.12, 9.82), (-.45, 9.98), (-1.6, 10.02), (-2.6, 9.96), (-3.3, 9.5)]); strip('Knit_Mustard', [(-3.3, 9.5), (-3.3, c)]); strip('Knit_Cream', [(-3.3, c), (-3.3, b)]); strip('Knit_Teal', [(-3.3, b), (-3.3, a)]); strip('Knit_Crimson', [(-3.3, a), (-3.3, -1.4)])
    K += braid(way, 'Knit_Crimson', lambda s: 0 * s - .05, ROW[0], .36, step, seg, 8, tile, S) + braid(way, 'Knit_Teal', ROW[0], ROW[1], .40, step, seg, 8, tile, S) + braid(way, 'Knit_Mustard', ROW[2], lambda s: 0 * s + 9.95, .0, step, seg, 8, tile, S)
    q = np.linspace(0, PI, 9 if fine else 4); pad = lambda s, t: (np.sin(t) ** .8 * .74 + .04, ROW[1](s) - .16 + (ROW[2](s) - ROW[1](s) + .32) * (1 - np.cos(t)) / 2)          # a stuffed hem, round, a little over both neighbors
    P = np.stack([at(way, C, *pad(C, t)) for t in q], 1); K.append(sheet('Knit_Cream', P, tile, kc, U=np.stack([np.repeat((C / tile)[:, None], len(q), 1), np.repeat((np.linspace(0, 1.9, len(q)) / tile)[None], len(C), 0)], 2)))
    X = (np.arange(-3, 3) + .5) * 2.0
    for x in X[np.abs(X) < 6]:
        for g in (1, -1):          # a cross: two stitches that come out of the cloth, lie on it, one over the other, and go back in
            u = np.linspace(-1, 1, 7 if fine else 3); s = x + u * .44; t = PI / 2 + g * u * .60; d, y = pad(s, t); lift = .115 * (1 - np.abs(u) ** 4) - .07 * np.abs(u) ** 6 + (.07 * (1 - u * u) if g > 0 else 0); o = at(way, s, d, y); e = unit(at(way, s, d + .9, y + .0) - o); K.append(strand('Yarn_Crimson', o + e * lift[:, None], e, .105, .42, 6 if fine else 3, open_=120))
    return K

# ---- lace over the cliff's edge: a band that lies on the top, a cord on its rim, ChatGPT's shells, six cords that hang ---------------------
def raw(f):
    b = open(os.path.join(SRC, 'knitwork', f + '.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; out = []
    def acc(i): a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = SIZE[a['type']]; return np.frombuffer(B, CT[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
    for im in j['images']: v = j['bufferViews'][im['bufferView']]; pictures.setdefault(im['name'], B[v.get('byteOffset', 0):][:v['byteLength']])
    for nd in j['nodes']:
        for p in j['meshes'][nd['mesh']]['primitives'] if 'mesh' in nd else []: A = p['attributes']; out.append(dict(node=nd['name'], dye=j['materials'][p['material']]['name'], V=acc(A['POSITION']).astype(float) + nd.get('translation', [0, 0, 0]), N=acc(A['NORMAL']).astype(float), U=acc(A['TEXCOORD_0']).astype(float), I=acc(p['indices']).ravel().astype(int)))
    return out
LACE, WAVE0 = raw('Lace_Edge'), raw('Cloth_Wave'); OUT_ = 1.48          # so far out the rim of the lace lies
def lace(way, fine=True):
    K = []; step = .5 if fine else 1.5; S = np.arange(-round(7.5 / step), round(7.5 / step) + 1) * step; keep = np.abs(S) < 6.0001; rows = [(-1.25, 9.97), (-1.1, 10.09), (-.5, 10.12), (.3, 10.10), (OUT_ - .2, 10.03), (OUT_ - .03, 9.93), (OUT_, 9.76), (OUT_ - .02, 9.5)]
    rows = rows if fine else [rows[k] for k in (0, 3, 5, 7)]; run = np.r_[0, np.cumsum(np.hypot(*np.diff(np.array(rows), axis=0).T))]; P = np.stack([at(way, S, d, np.broadcast_to(y, S.shape)) for d, y in rows], 1); K.append(sheet('Knit_Cream', P, .9, keep, U=np.stack([np.repeat((S / .8571)[:, None], len(rows), 1), np.repeat((run / .8571)[None], len(S), 0)], 2)))
    th = 2 * PI * S / 1.5; fineS = np.arange(-60, 61) * .125 if fine else S; kf = np.abs(fineS) < 6.0001
    for t in (0, PI) if fine else (0,): a = 2 * PI * fineS / 1.0 + t; c = .075 if fine else 0; P = at(way, fineS, OUT_ + .05 + c * np.cos(a), 9.62 + c * np.sin(a)); K.append(rope('Yarn_Cream', P, .085 if fine else .13, .5, 6 if fine else 4, kf))
    if fine:          # his shells, a little thicker, bent along the edge
        for p in LACE:
            if p['node'] == 'Lace_Edge' and 'cord' in p['dye']:
                isl = islands(p['V'], p['I']); span = {k: np.ptp(p['V'][isl == k][:, 0]) for k in np.unique(isl)}; good = np.array([span[k] < 4 for k in isl]); T = p['I'].reshape(-1, 3); T = T[good[T].all(1)]; V = p['V'] + p['N'] * .02; zmax = V[good][:, 2].max(); d = OUT_ + .07 + (V[:, 2] - zmax) * .8; M = at(way, V[:, 0], d, V[:, 1] + 9.84); e = at(way, V[:, 0], d + .01, V[:, 1]) - at(way, V[:, 0], d, V[:, 1]); e = unit(e); sx = np.stack([e[:, 2], 0 * e[:, 0], -e[:, 0]], 1); N = sx * p['N'][:, :1] + e * p['N'][:, 2:] + np.array([0, 1., 0]) * p['N'][:, 1:2]
                K.append(dict(node='shells', dye='Yarn_Cream', V=M, N=N, U=p['U'], I=T.ravel(), full=T.ravel(), wave=np.zeros(len(M))))
    else:
        for x in (np.arange(5) - 2) * 2.4: u = np.linspace(-1, 1, 7); K.append(rope('Yarn_Cream', at(way, x + u * 1.14, OUT_ + .06 + 0 * u, 9.6 - 1.25 * np.sqrt(np.maximum(0, 1 - u * u))), .10, .5, 3))
    for p in LACE:
        if 'Loop' in p['node']:
            c = p['node'].split('| ')[1]; lo, hi = p['V'].min(0), p['V'].max(0); n = 14 if fine else 7; u = np.linspace(-1, 1, n + 1); s = (lo[0] + hi[0]) / 2 + u * (hi[0] - lo[0] - .1) / 2; drop = hi[1] - lo[1]; w = np.cos(u * PI / 2); k = int(p['node'][10:12]); K.append(rope('Yarn_' + c, at(way, s, OUT_ + .05 + .10 * (k % 3) * w + .12 * w, 9.72 - drop * (1 - u ** 2)), .068 if fine else .08, .36, 6 if fine else 3, wave=w * drop * .045 / SWAY))
    return K

# ---- the wave: rings from its foot to its tip. Each pair = [the back's point, the hollow side's point], in x and y; half = how wide to each side; droop = how far the edges hang down --------------
PAIRS = np.array([[-7, -3.4, 45, -3.4], [3.5, .6, 41.6, 4.6], [16, 6.9, 40.3, 11], [29.5, 15.6, 42, 16.6], [42.3, 24.4, 46.8, 21.4], [53.5, 31.8, 56, 27.5], [63.8, 37.2, 64.9, 33], [73.3, 39.6, 73.2, 35.7], [82, 38, 80.3, 34.6], [88, 33, 84.9, 31.1], [90.3, 26.6, 87, 26.8], [88.9, 20.6, 86.1, 22], [85, 16.8, 84, 18.6]], float)
HALF = np.array([24.5, 23, 21.4, 19.9, 18.6, 17.4, 16.2, 14.8, 12.9, 10.6, 8.0, 5.2, 2.5]); DROOP = np.array([0, 0, .2, 1.4, 3.0, 4.4, 5.4, 5.6, 5.0, 3.9, 2.6, 1.4, .6]); SQUARE = np.array([2.3, 2.3, 2.4, 2.5, 2.8, 3, 3, 3, 3, 3, 2.8, 2.5, 2.2])
NV, NF = 400, 361; k_ = np.arange(13.); dense = np.linspace(0, 12, 2400); pr = CubicSpline(k_, PAIRS)(dense); mid = (pr[:, :2] + pr[:, 2:]) / 2; top_ = np.r_[0, np.cumsum(np.hypot(*np.diff(pr[:, :2] * .5 + mid * .5, axis=0).T))]; KV = np.interp(np.linspace(0, top_[-1], NV), top_, dense); pr = CubicSpline(k_, PAIRS)(KV); half, droop, sq = (CubicSpline(k_, a)(KV) for a in (HALF, DROOP, SQUARE))
phi = np.linspace(0, 2 * PI, 1441); G = np.zeros((NV, NF, 3)); PER = np.zeros(NV)
for i in range(NV):
    o, n = pr[i, :2], pr[i, 2:]; c = (o + n) / 2; ax = (o - n) / 2; cs, sn = np.cos(phi), np.sin(phi); e = 2 / sq[i]; a = np.sign(cs) * np.abs(cs) ** e; b = np.sign(sn) * np.abs(sn) ** e; down = -ax / np.hypot(*ax); xy = c + a[:, None] * ax + (droop[i] * b * b)[:, None] * down; p = np.c_[xy, b * half[i]]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; PER[i] = L[-1]; u = np.linspace(0, L[-1], NF); G[i] = np.stack([np.interp(u, L, p[:, q]) for q in range(3)], 1)
GN = unit(np.cross(np.gradient(np.concatenate([G[:, -3:-1], G, G[:, 1:3]], 1), axis=1)[:, 2:-2], np.gradient(G, axis=0)))
if (GN[NV // 2, 0] @ np.array([-.3, 1, 0])) < 0: GN = -GN
from scipy.ndimage import map_coordinates
def on(v, f):          # a point of the wave and which way is out. v = 0 .. 1 from foot to tip, f = around it: 0 the ridge of its back, .25 and .75 the edges, .5 the middle of the hollow
    v, f = np.broadcast_arrays(np.asarray(v, float), np.asarray(f, float)); q = np.stack([np.clip(v, 0, 1) * (NV - 1), (f % 1) * (NF - 1)]); return (np.stack([map_coordinates(A[..., c], q, order=1, mode='nearest') for c in range(3)], -1) for A in (G, GN))
per = lambda v: np.interp(v, np.linspace(0, 1, NV), PER)
# the stripes, half of the way around: [what, color on one side, on the other, its share, never wider than]
STRIPES = [('braid', 'Crimson', 'Teal', .175, 6.4), ('hem', 'Mustard', 'Mustard', .065, 2.6), ('braid', 'Teal', 'Crimson', .16, 6.8), ('hem', 'Cream', 'Cream', .05, 2.2), ('braid', 'Mustard', 'Mustard', .165, 8.0), ('hem', 'Cream', 'Cream', .07, 3.4), ('braid', 'Crimson', 'Teal', .165, 8.4)]; PATH = (.15, 3.9); LAST = 2 * (1 - PATH[0] / 2 - sum(s[3] for s in STRIPES)) / 2
def wave(fine=True):
    K = []; tile = 3.0; END = .985; N0 = 130 if fine else 34; V = np.linspace(0, END, N0); edge = []          # edge = where every stripe lies, in parts of the way around
    todo = [('path', 'Cream', 0, PATH[0] / 2, PATH[1])]; c = PATH[0] / 4
    for k, (what, a, b, share, cap) in enumerate(STRIPES): todo += [(what, a, c + share / 4, share / 2, cap), (what, b, 1 - c - share / 4, share / 2, cap)]; c += share / 2
    todo.append(('hem', 'Teal', .5, LAST, 4.5)); todo.sort(key=lambda t: t[2]); P_ = per(V); lines = []
    wide = lambda share, cap, v: np.minimum(share * per(v), cap)
    def cloth(dye, f0, f1, n, puff=0, tile=tile, mid_=None):          # the cloth between two lines around the wave
        t = np.linspace(0, 1, n + 1); F = f0[:, None] + (f1 - f0)[:, None] * t; P, N = on(V[:, None] + 0 * F, F); w = ((f1 - f0) * P_)[:, None]; P = P + N * (puff * np.sin(PI * t) ** .7 * w)[..., None]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, n // 2], axis=0), axis=1))]; U = np.stack([(t - .5) * w / tile, np.repeat((L / tile)[:, None], n + 1, 1)], 2)
        nn = unit(np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0))); nn = np.where((nn * N).sum(-1, keepdims=True) < 0, -nn, nn); nn = np.where(np.isfinite(nn).all(-1, keepdims=True) & (w[..., None] > .05), nn, N); K.append(sheet(dye, P, tile, U=U, N=nn))
    low_ = lambda c: min(c % 1, 1 - c % 1) < .24
    for i, (what, color, c, share, cap) in enumerate(todo):
        w = wide(share, cap, V) / P_; f0, f1 = c - w / 2, c + w / 2; g = 4 if fine else 2
        if what == 'path': cloth('Knit_Path', f0, f1, g, .035, 2.2)
        elif what == 'hem': cloth('Knit_' + color, f0, f1, 8 if fine else 4, .17)
        else: cloth('Knit_' + color, f0, f1, g)
        _, _, c2, s2, cap2 = todo[(i + 1) % len(todo)]; c2 += 1 if i == len(todo) - 1 else 0; cloth('Knit_Meadow', f1, c2 - wide(s2, cap2, V) / P_ / 2, 3 if fine else 1)          # the meadow climbs up between the stripes and runs out where they meet
        if what == 'braid':
            D = np.linspace(0, END, 1500); x, _ = on(D, 0 * D + c); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; W = wide(share, cap, D) * 1.03; turn = np.r_[0, np.cumsum(np.diff(L) / (1.72 * (W[1:] + W[:-1]) / 2))] * 2 * PI; n = int(turn[-1] / (2 * PI) * ((16 if low_(c) else 11) if fine else 8.5)); v = np.interp(np.linspace(0, turn[-1], n + 1), turn, D); th0 = np.linspace(0, turn[-1], n + 1); wv = wide(share, cap, v) * 1.03
            low = .78 if low_(c) else 1.0          # flatter on the back, where one walks
            for t in TURN:
                th = th0 + t + i; r = THICK * wv; lat = WIDE * wv * np.sin(th); P, N = on(v, c + lat / per(v)); P = P + N * ((LIFT * np.sin(2 * th) + .06) * r * low)[:, None]; K.append(strand('Knit_' + color, P, N, r, tile, ((10 if low < 1 else 7) if fine else 4), open_=108))
    def cross(v, f, size, r, dye='Yarn_Crimson', lift=0):
        for g in (1, -1): u = np.linspace(-1, 1, 5 if fine else 2); ds = size / 2; slope = np.linalg.norm(np.diff(next(on(np.array([v - .002, v + .002]), np.array([f, f]))), axis=0)) / .004; P, N = on(v + u * ds / slope, f + g * u * ds / per(v)); K.append(strand(dye, P + N * (lift + r * (.9 - 1.5 * np.abs(u) ** 4) + (r * .9 * (1 - u * u) if g > 0 else 0))[:, None], N, r, .5, 5 if fine else 2, open_=120))
    long_ = lambda a, b, f: float(np.linalg.norm(np.diff(next(on(np.linspace(a, b, 400), np.full(400, f))), axis=0), axis=1).sum())
    if fine:
        L = long_(.045, .6, 0); vs = np.linspace(.045, .6, int(L / 2.3))          # the path's own stitches, along both of its sides
        for v in vs:
            for g in (1, -1): cross(v, g * (wide(PATH[0] / 2, PATH[1], v) / 2 - .5) / per(v), .66, .085, lift=.06)
    for what, color, c, share, cap in todo:          # crosses on the cream hems
        if what == 'hem' and color == 'Cream':
            v = .10
            while v < .93: w = float(wide(share, cap, v)); cross(v, c, w * .42, w * .055, lift=.17 * w); v += w * 1.15 / 175 * (1 if fine else 1.0)
    # the rim: a thick twisted cord along both edges and around the tip, shells of lace that hang from it
    a = np.linspace(.335, END, 90 if fine else 26); E = [(lambda P, N: P + N * .8)(*on(a, 0 * a + q)) for q in (.25, .75)]; loop = np.concatenate([E[0], E[1][::-1]]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(loop, axis=0), axis=1))]; n = int(L[-1] / (.55 if fine else 2.6)); u = np.linspace(0, L[-1], n); R_ = np.stack([np.interp(u, L, loop[:, q]) for q in range(3)], 1)
    if fine: 
        for _ in range(3): R_[1:-1] = (R_[:-2] + 2 * R_[1:-1] + R_[2:]) / 4
    far = np.minimum(u, L[-1] - u) / (L[-1] / 2); rr = .62 - .28 * far ** 2; D = unit(np.gradient(R_, axis=0)); x = unit(np.cross(D, [0, 0, 1.]) + 1e-6); y = np.cross(D, x); ends = np.clip(np.minimum(u, L[-1] - u) / 4, .05, 1)
    for t in ((0, PI) if fine else (0,)): h = u / 2.4 * 2 * PI + t; q = .55 if fine else 0; K.append(rope('Yarn_Cream', R_ + ((np.cos(h) * rr * q)[:, None] * x + (np.sin(h) * rr * q)[:, None] * y) * ends[:, None], rr * (.72 if fine else 1.05) * ends, 1.5, 6 if fine else 4))
    s = 2.2; down = np.array([0, -1., 0])
    while s < L[-1] - 2.5:
        k = min(1, max(.45, .45 + .55 * (abs(2 * s / L[-1] - 1)) + .1)); w = 3.3 * k; A, B = (np.array([np.interp(q, u, R_[:, c]) for c in range(3)]) for q in (s, s + w)); up_ = np.array([0, 1., 0]); M = (A + B) / 2; side = (B - A) / 2; t = np.linspace(0, PI, 9 if fine else 5); deep = 2.7 * k; shell = lambda z: M - np.cos(t)[:, None] * side * z + np.sin(t)[:, None] * down * deep * z
        K.append(rope('Yarn_Cream', shell(1.0), .18 * k + .04, .6, 5 if fine else 3))
        if fine:
            K.append(rope('Yarn_Cream', shell(.56), .13 * k + .04, .6, 4))
            for q in (1, 3, 5, 7): K.append(rope('Yarn_Cream', np.stack([shell(.05)[q], shell(1.0)[q]]) * 1.0, .10 * k + .04, .6, 4))
        s += w * 1.02
    tip = next(on(np.array([.97]), np.array([.5])))[0]          # loose ends at the tip
    for k, c in enumerate(['Cream', 'Crimson', 'Mustard', 'Teal', 'Cream', 'Mustard', 'Crimson']): n = 7 if fine else 3; t = np.linspace(0, 1, n); q = k * 2.4; l = 3.2 + 1.9 * ((k * 5) % 7) / 7; o = tip + np.array([.5 * np.cos(q), .4, 1.25 * np.sin(q)]); K.append(rope('Yarn_' + c, o + np.stack([.35 * np.sin(t * 2.5 + k), -l * t, .25 * np.sin(t * 3 + 2 * k)], 1), .17, .7, 5 if fine else 3, wave=t ** 1.3 * .45 / SWAY))
    # his twelve cords under the curl: his colors, widths and depths
    loops = [p for p in WAVE0 if 'Wave_Loop' in p['node']]; spot = [(.50, .42, .47, .58), (.53, .60, .58, .44), (.56, .37, .60, .54), (.55, .63, .63, .47), (.60, .40, .66, .60), (.61, .57, .70, .41), (.64, .36, .71, .52), (.67, .62, .76, .46), (.69, .42, .79, .58), (.72, .56, .81, .40), (.75, .39, .84, .55), (.78, .60, .87, .45)]
    for p, (v0, f0, v1, f1) in zip(loops, spot): P, N = on(np.array([v0, v1]), np.array([f0, f1])); P = P - N * .2; drop = np.ptp(p['V'][:, 1]) * .62; K.append(hang('Yarn_' + p['node'].split('| ')[1], P[0], P[1], drop, .23 if fine else .26, 1.1, 20 if fine else 9, 7 if fine else 3, drop * .045, .8))
    return K

# ---- all of it --------------------------------------------------------------------------------------------------------------------
MAKE = {}
for fine in (True, False):
    for n, w in (('cliff', 'straight'), ('cliffOut', 'out'), ('cliffIn', 'into')): MAKE[n, fine] = (cliff(w, fine), 1.5, True, n)
    for n, w in (('lace', 'straight'), ('laceOut', 'out'), ('laceIn', 'into')): MAKE[n, fine] = (lace(w, fine), .6, False, n)
    MAKE['wave', fine] = (wave(fine), 5.0, False, None)
cols, idx, wear, count, base, boxes = [[] for _ in range(4)], [], dict(near={}, far={}), 0, 0, {}
for (name, fine), (parts, far, ground, _) in MAKE.items():
    look = [dict(p, I=p['full']) for p in parts]
    if name.startswith('lace'): look += [dict(p, I=p['full'], dye='no') for p in MAKE['cliff' + name[4:], False][0]]          # the lace lies in the cliff's shade
    shade(look, ground, rays=40 if fine else 28, far=far, low=.30); start = count
    for p, l in zip(parts, look): p['ao'] = l['ao']; p['N'] = l['N']
    for p in parts:
        used, I = np.unique(p['I'], return_inverse=True)
        if p['dye'] not in dyes: dyes.append(p['dye'])
        n = len(used); T = I.reshape(-1, 3); V = p['V'][used]; A = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1); T = T[A > 1e-7]
        for c, x in zip(cols, (V.astype('f4'), p['N'][used].astype('f4'), p['U'][used].astype('f4'), np.stack([np.round(p['ao'][used] * 255), np.full(n, LAYERS.index(p['dye'].split('_')[0])), np.full(n, dyes.index(p['dye'])), np.round(np.clip(p['wave'][used], 0, 1) * 255)], 1).astype('u1'))): c.append(x)
        idx.append(T.ravel() + base); base += n; count += T.size
    V = np.concatenate([p['V'][np.unique(p['I'])] for p in parts]); wear['near' if fine else 'far'][name] = [start, count - start]
    if fine: boxes[name] = [V.min(0).round(3).tolist(), V.max(0).round(3).tolist()]
    print(name.ljust(9), 'near' if fine else 'far ', (count - start) // 3, 'triangles', len(V), 'corners', V.min(0).round(2), V.max(0).round(2), flush=True)
# ---- how high one stands on the wave's back: a map, half a meter a square, from the triangles themselves, softened a little
wv = MAKE['wave', True][0]; solid = [p for p in wv if p['dye'].startswith('Knit')]; t = tree([dict(V=p['V'], I=p['I']) for p in solid]); STEP = .5; X0, X1, Z1 = -7.0, 79.0, 18.0; nx, nz = int((X1 - X0) / STEP) + 1, int(2 * Z1 / STEP) + 1; H = np.full((nz, nx), np.nan)
for j in range(nz):
    for i in range(nx): h = t.ray_cast(Vector((X0 + i * STEP, 80, -Z1 + j * STEP)), Vector((0, -1, 0)), 200); H[j, i] = h[0].y if h[0] is not None else np.nan
from scipy.ndimage import gaussian_filter, maximum_filter
ok = np.isfinite(H); F = np.where(ok, H, -50); big = maximum_filter(F, 3); num = gaussian_filter(np.where(ok, big, 0), 1.25); den = gaussian_filter(ok.astype(float), 1.25); soft_ = np.where(ok, num / np.maximum(den, 1e-6), -50); gx, gz = np.gradient(soft_, STEP)[1], np.gradient(soft_, STEP)[0]
wideAt = lambda x: np.interp(x, pr[:, 0][:np.argmax(pr[:, 1]) + 1], half[:np.argmax(pr[:, 1]) + 1]); Xs = X0 + np.arange(nx) * STEP; Zs = -Z1 + np.arange(nz) * STEP
walk = ok & (np.abs(Zs)[:, None] < (.70 * wideAt(Xs))[None]) & (Xs[None] < 76.5) & (np.abs(gz) < 1.9)
with open(os.path.join(OUT, 'wavewalk.bin'), 'wb') as f_out: f_out.write(np.where(walk, np.clip(np.round((soft_ + 4) * 1000), 1, 65535), 0).astype('<u2').tobytes())
# its outline at the ground, for walls: where the body stands 1 m up
line = []
for f in np.linspace(0, 1, 97)[:-1]: c = np.array([next(on(np.linspace(0, .3, 200), np.full(200, f)))])[0]; k = np.argmax(c[:, 1] > .6); line.append([round(float(c[k, 0]), 2), round(float(c[k, 2]), 2)])
ridge = [[round(float(a), 2), round(float(b), 2)] for a, b in pr[::8, :2]]
U = np.concatenate(cols[2]); lo, hi = U.min(0), U.max(0); print('uv', lo, hi)
with open(os.path.join(OUT, 'buttonknit.bin'), 'wb') as f: [f.write(np.concatenate(c).tobytes()) for c in cols]; f.write(np.concatenate(idx).astype('u4').tobytes())
json.dump(dict(corners=base, index=count, wear=wear, kit=dict(uv=dict(add=(-lo).tolist(), over=(hi - lo).tolist()), dyes=dyes, layers=LAYERS, boxes=boxes, walk=dict(x=X0, z=-Z1, step=STEP, nx=nx, nz=nz, low=-4, unit=.001), outline=line)), open(os.path.join(OUT, 'buttonknit.json'), 'w'))
for a, b in (('Loops', 'Knit'), ('Twist', 'Yarn')):
    for k, e in (('_d', ''), ('_n', '_N')): open(os.path.join(OUT, b + e + '.png'), 'wb').write(pictures[a + k])
print(base, 'corners', count // 3, 'triangles', dyes)
