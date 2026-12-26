"""Robes, skirts and ponytails. Each gets its own small bones; the cloth is worked out once per clip here (a sheet of
points with gravity, a head wind while running, and the hero's real legs to bump into) and baked into the bones' turns."""
import numpy as np
from scipy.spatial import cKDTree
import scipy.sparse as sp
import scipy.sparse.csgraph as cg
from rig import turn, frame
from heroes import smooth, pieces

# top = where the cloth leaves the belt, cut = below this the legs and the cloth are separate shapes, rows = bones per chain
SKIRTS = {
    'mage': dict(top=.022, cut=-.095, chains=[13], rows=3, stiff=.035, wind=4.0, even=6, back=.42),
    'ranger': dict(top=.055, cut=-.045, chains=[5, 4, 4, 3], rows=2, stiff=.05, wind=5.0, seams=[(1, 1, 3, 0), (3, 1, 2, 0)]),
    'dawnguard': dict(top=.046, cut=.012, chains=[11], rows=2, stiff=.05, wind=4.0, even=5, back=.42),
    'solar': dict(top=.047, cut=.029, chains=[3, 2, 2, 3, 5], rows=2, stiff=.05, wind=4.0, even=3, back=.42),      # moved live in the game (js/looks/flow.js), not baked
}
TAIL = {'ranger': [(0, .452, -.072), (0, .408, -.090), (0, .362, -.092), (0, .322, -.084)]}     # the ponytail, from its tie to its tip


def find(hero, m):
    """which welded vertices are cloth; their panel, place across it (0..1) and height"""
    K = SKIRTS[hero]; u, T = m['u'], m['T']; n = len(u); y = u[:, 1]
    low = y < K['cut']; F = T[low[T].all(1)]; e = np.vstack([F[:, [0, 1]], F[:, [1, 2]]])
    lab = cg.connected_components(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)[1]
    seedC, seedL, panels = [], [], []
    for k in np.unique(lab[low]):
        w = np.where((lab == k) & low)[0]
        if len(w) < 8 or ('fill' in m and m['fill'][w].any()): continue        # (fill: thighs hidden under a skirt, dawnguard.py)
        if y[w].min() < -.45: seedL.append(w)
        elif np.abs(u[w, 0]).max() < .17 and y[w].max() > K['cut'] - .03: seedC.append(w); panels.append(w)
        # (hands and boot cuffs that hang this low are neither)
    print(hero, 'cloth panels', [len(p) for p in panels], 'legs', [len(p) for p in seedL])
    main = pieces(m); main = main == np.bincount(main).argmax()
    band = main & (y < K['top'] + .004) & (y > K['cut'] - .03) & (np.abs(u[:, 0]) < .155); arm = np.zeros(n, bool)
    e = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); ok = band[e].all(1); e = e[ok]
    G = sp.coo_matrix((np.linalg.norm(u[e[:, 0]] - u[e[:, 1]], axis=1) + 1e-9, (e[:, 0], e[:, 1])), shape=(n, n)).tocsr(); G = G.maximum(G.T)
    dc = cg.dijkstra(G, indices=np.concatenate(seedC), min_only=True); dl = cg.dijkstra(G, indices=np.concatenate(seedL), min_only=True)
    cloth = (dc < dl) & np.isfinite(dc)
    for p in panels: cloth[p] = True
    zc = u[np.concatenate(panels), 2].mean() * .5
    ang = np.arctan2(u[:, 0], u[:, 2] - zc)
    if len(panels) == 1: ang = unwind(ang, np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), cloth, u, zc)   # a wrapped robe overlaps itself: follow the cloth around from the back
    order = []
    for w in panels:
        a = ang[w]; mid = np.arctan2(np.sin(a).mean(), np.cos(a).mean())
        if len(panels) == 1: mid = np.pi
        order.append((round(float(np.degrees(mid))) % 360, w, mid))
    order.sort(key=lambda o: (min(o[0], 360 - o[0]) > 25, 170 < o[0] < 190 and len(panels) > 1, o[0]))      # front, sides, back
    out = []; ys = np.linspace(K['cut'], u[np.concatenate(panels), 1].min() + .006, 9)
    for deg, w, mid in order:
        rel = ang - mid if len(panels) == 1 else np.mod(ang - mid + np.pi, 2 * np.pi) - np.pi; lo, hi = [], []
        for yy in ys:
            near = w[np.argsort(np.abs(y[w] - yy))[:max(6, (np.abs(y[w] - yy) < .02).sum())]]
            lo.append(rel[near].min()); hi.append(rel[near].max())
        out.append(dict(mid=mid, ys=ys[::-1], lo=np.array(lo)[::-1], hi=np.array(hi)[::-1], hem=float(y[w].min()), verts=w))
        print('  panel at', deg, 'from', np.degrees(lo).round()[[0, -1]], 'to', np.degrees(hi).round()[[0, -1]], 'hem', out[-1]['hem'])
    return cloth, out, zc, ang


def close_seams(hero, m):
    """The slits left and right of the back panel are cut as square notches. Stretch both neighbours a little until their
    edges meet: a slit stays, the square hole goes. Changes the resting shape, before anything else is measured."""
    K = SKIRTS[hero]
    if not K.get('seams'): return
    cloth, P, zc, ang = find(hero, m); u = m['u']; move = np.zeros(len(u)); drop = smooth(K['cut'] + .024, K['cut'] + .002, u[:, 1])
    for a, _, b, _ in K['seams']:
        gap = np.mod((P[b]['mid'] + P[b]['lo'].mean()) - (P[a]['mid'] + P[a]['hi'].mean()), 2 * np.pi); wa, wb = P[a]['hi'].mean(), -P[b]['lo'].mean(); full = gap * .97
        for p, side, wide, part in ((P[a], 1, wa, full * wa / (wa + wb)), (P[b], -1, wb, full * wb / (wa + wb))):
            rel = np.mod(ang - p['mid'] + np.pi, 2 * np.pi) - np.pi; own = np.zeros(len(u), bool); own[p['verts']] = True
            near = cloth & (np.abs(rel) < wide * 1.3) & (own | (u[:, 1] > K['cut'] - .004))
            move += np.where(near & (rel * side > 0), side * part * np.clip(rel * side / wide, 0, 1) ** 1.3 * drop, 0)
        print('  seam', round(np.degrees(gap), 1), 'degrees closed')
    def spin(q, d): x, z = q[:, 0], q[:, 2] - zc; c, s = np.cos(d), np.sin(d); q[:, 0], q[:, 2] = x * c + z * s, z * c - x * s + zc
    spin(m['u'], move); spin(m['v'], move[m['inv']])


def unwind(ang, e, cloth, u, zc):
    ang = np.mod(ang, 2 * np.pi); e = e[cloth[e].all(1)]; n = len(ang); G = sp.coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr()
    ids = np.where(cloth)[0]; start = ids[np.argmin(np.abs(ang[ids] - np.pi) + np.abs(u[ids, 1] + .1))]; order, prev = cg.breadth_first_order(G, start, directed=False); out = ang.copy()
    for v in order[1:]: d = ang[v] - ang[prev[v]]; out[v] = out[prev[v]] + np.arctan2(np.sin(d), np.cos(d))
    return out


def edges(p, y): return np.interp(y, p['ys'], p['lo']), np.interp(y, p['ys'], p['hi'])


class Skirt:
    def __init__(self, hero, m, H):
        self.K = K = SKIRTS[hero]; self.H = H; self.m = m; u = m['u']; self.cloth, self.panels, zc, ang = find(hero, m); self.zc = zc
        self.w = lambda q: (np.asarray(q) + [0, .5, 0]) * H
        hem = min(p['hem'] for p in self.panels); self.rows = np.linspace(K['top'], hem, 9); T = m['T']; tri = u[T[self.cloth[T].all(1)]]
        # which panel and where across it, for every cloth vertex
        n = len(u); self.pan = np.zeros(n, int); self.s = np.zeros(n); best = np.full(n, 9.)
        for i, p in enumerate(self.panels):
            rel = ang - p['mid'] if len(self.panels) == 1 else np.mod(ang - p['mid'] + np.pi, 2 * np.pi) - np.pi; lo, hi = edges(p, u[:, 1]); s = (rel - lo) / (hi - lo); off = np.maximum(0, np.maximum(-s, s - 1)) * (hi - lo)
            off[p['verts']] = -1; b = off < best; best[b] = off[b]; self.pan[b] = i; self.s[b] = np.clip(s, 0, 1)[b]
        # the sheet: columns across each panel, rows down it, on the outer face of the cloth
        self.cols = []; X = []
        for i, p in enumerate(self.panels):
            wide = np.mean(p['hi'] - p['lo']); N = max(4, int(round(wide / .17)) + 1)
            for s in np.linspace(0, 1, N): self.cols.append((i, s))
        for i, s in self.cols:
            p = self.panels[i]; col = []
            for yy in self.rows:
                yy = max(yy, p['hem'] + .004) if yy < p['hem'] else yy; lo, hi = edges(p, yy); a = p['mid'] + lo + (hi - lo) * np.clip(s, .015, .985); d = np.array([np.sin(a), 0, np.cos(a)]); o = np.array([0, yy, zc])
                r = hit(o, d, tri); col.append(r if r else np.nan)
            col = np.array(col); g = np.isfinite(col); col = np.interp(np.arange(9), np.where(g)[0], col[g]); X.append(col)
        self.r0 = np.array(X); self.a = np.array([[self.panels[i]['mid'] + np.dot(edges(self.panels[i], yy), [1 - s, s]) for yy in self.rows] for i, s in self.cols])
        yy = np.tile(self.rows, (len(self.cols), 1))
        self.X0 = self.w(np.stack([np.sin(self.a) * self.r0, yy, zc + np.cos(self.a) * self.r0], -1))
        # links: down the columns, across a panel, and (above the slits) from panel to panel
        C, R = self.X0.shape[:2]; idx = np.arange(C * R).reshape(C, R); L = [(idx[:, :-1].ravel(), idx[:, 1:].ravel(), 1.), (idx[:, :-2].ravel(), idx[:, 2:].ravel(), .25)]
        for c in range(C):
            d = (c + 1) % C
            if self.cols[c][0] == self.cols[d][0] and d > c: L.append((idx[c], idx[d], .8))
        for c in range(C - 2):
            if self.cols[c][0] == self.cols[c + 2][0]: L.append((idx[c], idx[c + 2], .15))
        for a, _, b, _ in self.K.get('seams', []):          # panels whose edges meet stay side by side
            ca = [k for k, q in enumerate(self.cols) if q[0] == a][-1]; cb = [k for k, q in enumerate(self.cols) if q[0] == b][0]; L.append((idx[ca], idx[cb], .9))
        self.L = [(np.asarray(a), np.asarray(b), k, np.linalg.norm(self.X0.reshape(-1, 3)[a] - self.X0.reshape(-1, 3)[b], axis=1)) for a, b, k in L]

    def tuck(self, v):
        """the hidden hips under the cloth get a little slimmer, so they never show through it"""
        u = self.m['u']; K = self.K; hid = (~self.cloth) & (np.abs(u[:, 0]) < .135) & (pieces(self.m) == np.bincount(pieces(self.m)).argmax())
        k = .09 * hid * smooth(K['top'], K['top'] - .018, u[:, 1]) * smooth(K['cut'] - .05, K['cut'] + .01, u[:, 1]); out = v.copy(); c = self.zc * self.H
        out[:, 0] *= 1 - k; out[:, 2] = (v[:, 2] - c) * (1 - k) + c; return out

    # ---- bones
    def bones(self, rest):
        K = self.K; self.at = []; self.names = []; self.parent = {}; self.rest = {}; B = K['rows']
        for i, n in enumerate(K['chains']):
            # a wrapped robe needs its chains closest together beside the slit, where a raised thigh parts it
            q = np.linspace(-1, 1, n); q = np.sign(q) * np.abs(q) ** .72 if n > 6 else q
            for s in (.5 + .48 * q if n > 6 else .5 + .44 * q if n > 2 else (.15, .85)): self.at.append((i, float(s)))
        self.ry = np.array([[self.rows[0] + (self.panels[i]['hem'] - self.rows[0]) * f for f in np.linspace(0, 1, B + 1)] for i, s in self.at])
        P = self.P0 = self.sample(self.X0); self.f0 = self.frames(P)
        for c in range(len(self.at)):
            for b in range(B):
                n = f'x_skirt{c}_{b}'; self.names.append(n); self.parent[n] = 'Hips' if b == 0 else f'x_skirt{c}_{b - 1}'; M = np.eye(4); M[:3, :3] = self.f0[c, b]; M[:3, 3] = P[c, b]; self.rest[n] = M

    def sample(self, X):
        """sheet -> chain joints (chains, rows + 1, 3)"""
        out = []
        for c, (i, s) in enumerate(self.at):
            ids = [k for k, q in enumerate(self.cols) if q[0] == i]; x = np.interp(s, [self.cols[k][1] for k in ids], np.arange(len(ids))); a = int(min(x, len(ids) - 2)); f = x - a
            col = X[ids[a]] * (1 - f) + X[ids[a + 1]] * f; r = np.interp(-self.ry[c], -self.rows, np.arange(9)); j = np.minimum(r.astype(int), 7); g = (r - j)[:, None]; out.append(col[j] * (1 - g) + col[j + 1] * g)
        return np.array(out)

    def side(self, X):
        """the direction across the cloth at every chain"""
        out = []
        for c, (i, s) in enumerate(self.at):
            ids = [k for k, q in enumerate(self.cols) if q[0] == i]; k = int(np.argmin([abs(self.cols[q][1] - s) for q in ids])); a, b = ids[max(0, k - 1)], ids[min(len(ids) - 1, k + 1)]
            d = X[b] - X[a]; r = np.interp(-self.ry[c], -self.rows, np.arange(9)); j = np.minimum(r.astype(int), 7); g = (r - j)[:, None]; q = d[j] * (1 - g) + d[j + 1] * g; out.append((q[:-1] + q[1:]) / 2)
        return np.array(out)

    def frames(self, P, X=None):
        S = self.side(self.X0 if X is None else X); d = P[:, 1:] - P[:, :-1]; return np.array([[frame(d[c, b], S[c, b]) for b in range(d.shape[1])] for c in range(len(P))])

    def weights(self, W, names):
        """cloth vertices leave the body's bones for the nearest two chains"""
        u = self.m['u']; N = len(names); all_ = names + self.names; W2 = np.zeros((len(u), len(all_))); W2[:, :N] = W; B = self.K['rows']; hip = names.index('Hips')
        for v in np.where(self.cloth)[0]:
            y = u[v, 1]; i, s = self.pan[v], self.s[v]; ch = [c for c, q in enumerate(self.at) if q[0] == i]; ss = [self.at[c][1] for c in ch]
            x = np.interp(s, ss, np.arange(len(ch))); a = int(min(x, len(ch) - 2)); f = x - a; row = np.zeros(len(all_))
            for c, k in ((ch[a], 1 - f), (ch[a + 1], f)):
                r = np.interp(-y, -self.ry[c], np.arange(B + 1)); lo = int(min(r, B - 1)); g = r - lo
                # joints blend over the middle half around them
                w = np.zeros(B); w[lo] = 1
                if g < .3 and lo > 0: t = .5 + .5 * smooth(0, .3, g); w[lo], w[lo - 1] = t, 1 - t
                elif g > .7 and lo < B - 1: t = .5 + .5 * smooth(0, .3, 1 - g); w[lo], w[lo + 1] = t, 1 - t
                for b in range(B): row[N + c * B + b] += k * w[b]
            top = smooth(self.K['top'], self.K['top'] - .03, y); W2[v] = 0; W2[v, :N] = W[v] * (1 - top); W2[v] += row * top
        return W2

    def clear(self, P, push, ca):
        """the straight bones cut corners the sheet went around: move the joints until bones and the cloth between them are clear"""
        P = P.copy(); n, B = P.shape[0], P.shape[1]; same = [c for c in range(n - 1) if self.at[c][0] == self.at[c + 1][0]]; pts = []
        for b in range(B - 1):
            for t in (.25, .5, .75, 1):
                for c in range(n): pts.append((c, c, b, 0., t))
                for c in same: pts += [(c, c + 1, b, .33, t), (c, c + 1, b, .67, t)]
        c0, c1, b = (np.array([p[i] for p in pts]) for i in (0, 1, 2)); g, t = (np.array([p[i] for p in pts])[:, None] for i in (3, 4))
        o = ca[c0][:, None] * (1 - g) + ca[c1][:, None] * g; o = np.c_[np.sin(o), 0 * o, np.cos(o)]
        for it in range(14):
            q = (P[c0, b] * (1 - g) + P[c1, b] * g) * (1 - t) + (P[c0, b + 1] * (1 - g) + P[c1, b + 1] * g) * t; d = push(q, o) - q; D = np.zeros_like(P); K = np.zeros((n, B, 1)) + 1e-6
            for c, w1 in ((c0, 1 - g), (c1, g)):
                for r, w2 in ((b, 1 - t), (b + 1, t)): w = w1 * w2 * (np.linalg.norm(d, axis=1, keepdims=True) > 0); np.add.at(D, (c, r), d * w); np.add.at(K, (c, r), w)
            D /= K; D[:, 0] = 0; P += D * 1.1
        return P

    def even(self, X, hips, times, joints=False):
        """cloth has no spikes: how far each strip has swung is shared with its neighbours, the back never flies up with the
        leg, and the corners beside a slit hang lower than the cloth around them. X = the sheet, or the chains' joints"""
        X0, cols = (self.P0, self.at) if joints else (self.X0, self.cols); M = np.linalg.inv(hips); D = (X.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]).reshape(X.shape) - X0; deep = np.linalg.norm(X0 - X0[:, :1], axis=2)
        if self.K.get('back'):
            a = np.array([[self.panels[i]['mid'] + np.dot([v.mean() for v in (self.panels[i]['lo'], self.panels[i]['hi'])], [1 - s, s])] for i, s in cols]); edge = np.array([[smooth(.80, .97, abs(s - .5) * 2)] for i, s in cols])
            out = np.stack([np.sin(a), 0 * a, np.cos(a)], -1); far = (D * out).sum(2); most = self.K['back'] * deep * (1 + .9 * smooth(-.35, .5, np.cos(a)) * (1 - .6 * edge)); D -= out * np.maximum(0, far - most)[..., None]
        for i in range(len(self.panels)):
            ids = [k for k, q in enumerate(cols) if q[0] == i]; d = D[ids]
            for _ in range(times): e = np.concatenate([d[1:2], d, d[-2:-1]]); d = d * .5 + (e[:-2] + e[2:]) * .25
            D[ids] = d
        if self.K.get('back'): line = (D * deep[..., None]).sum(1, keepdims=True) / (deep ** 2).sum(1)[:, None, None] * deep[..., None]; D = D * (1 - .9 * edge[..., None]) + line * .9 * edge[..., None]      # the edge of a slit hangs straight
        return ((X0 + D).reshape(-1, 3) @ hips[:3, :3].T + hips[:3, 3]).reshape(X.shape)

    # ---- motion
    def bake(self, clip, FK, legs, loop, wind=0.):
        """adds the skirt bones' turns to a clip. FK = joint name -> (frames, 4, 4) world; legs = colliders()"""
        n = clip['n']; hipsM = FK['Hips'] @ np.linalg.inv(self.hips0); X0 = np.c_[self.X0.reshape(-1, 3), np.ones(self.X0.shape[0] * 9)]; K = self.K; C = len(self.cols)
        out0 = np.stack([np.sin(self.a), 0 * self.a, np.cos(self.a)], -1).reshape(-1, 3); ca = np.array([self.panels[i]['mid'] + np.dot([v.mean() for v in (self.panels[i]['lo'], self.panels[i]['hi'])], [1 - s, s]) for i, s in self.at]); target = np.einsum('fij,pj->fpi', hipsM, X0)[..., :3]; sub = 6; h = 1 / 30 / sub; pin = np.tile(np.r_[1., .75, np.zeros(7)], C); hold = np.tile(np.r_[1, .5, .22, np.full(6, 0.)], C); hold = np.maximum(hold, K['stiff'])
        crotch = (self.rows > -.05); upper = np.tile(crotch, C); r0 = np.linalg.norm((X0[:, :3] - [0, 0, self.zc * self.H]) * [1, 0, 1], axis=1); inv = np.linalg.inv(hipsM)
        seq = list(range(n - 1)) * (5 if n < 60 else 2) if loop else [0] * 30 + list(range(n)); x = target[seq[0]].copy(); v = np.zeros_like(x); rec = []; prev = seq[0]
        for si, f in enumerate(seq):
            for q in range(1, sub + 1):
                t = q / sub; goal = target[prev] * (1 - t) + target[f] * t; v = v * .965; v[:, 1] -= 9.8 * h * .8; v[:, 2] -= wind * h
                if clip.get('flare'): d = (x - hipsM[f][:3, 3]) * [1, 0, 1]; v += d / (np.linalg.norm(d, axis=1, keepdims=True) + 1e-9) * clip['flare'] * h      # a spin throws the cloth out
                old = x; x = x + v * h; x = x + (goal - x) * hold[:, None] * .35
                for it in range(7):
                    for a, b, k, l in self.L:
                        d = x[b] - x[a]; ln = np.linalg.norm(d, axis=1); c = d * (.5 * k * (ln - l) / (ln + 1e-9))[:, None]; wa, wb = 1 - pin[a], 1 - pin[b]; np.add.at(x, a, c * wa[:, None]); np.add.at(x, b, -c * wb[:, None])
                    x = legs(x, prev, f, t, out0)
                    M = inv[f]; lx = x @ M[:3, :3].T + M[:3, 3]; r = np.hypot(lx[:, 0], lx[:, 2] - self.zc * self.H); need = upper & (r < r0 * .985)   # never inside the hips
                    if need.any():
                        g = r0[need] * .985 / r[need]; lx[need, 0] *= g; lx[need, 2] = (lx[need, 2] - self.zc * self.H) * g + self.zc * self.H; x[need] = lx[need] @ hipsM[f][:3, :3].T + hipsM[f][:3, 3]
                    x = x * (1 - pin[:, None]) + goal * pin[:, None]
                v = (x - old) / h; sp_ = np.linalg.norm(v, axis=1); v *= np.minimum(1, 9 / (sp_ + 1e-9))[:, None]
            prev = f; rec.append(x.copy())
        rec = np.array(rec[-n + 1:] + [rec[-n + 1]] if loop else rec[-n:])
        self.last = rec; R = {k: [] for k in self.names}; B = K['rows']
        for f in range(n):
            X = self.even(rec[f].reshape(C, 9, 3), hipsM[f], K.get('even', 2)); fr = self.frames(self.even(self.clear(self.sample(X), lambda q, o: legs(q, f, f, 0, o), ca), hipsM[f], 1, True), X); Rh = FK['Hips'][f, :3, :3]
            for c in range(len(self.at)):
                up = Rh
                for b in range(B): w = fr[c, b]; R[f'x_skirt{c}_{b}'].append(up.T @ w); up = w
        clip['rot'].update({k: np.array(a) for k, a in R.items()})


def hit(o, d, tri):
    a, b, c = tri[:, 0], tri[:, 1], tri[:, 2]; e1, e2 = b - a, c - a; p = np.cross(d, e2); det = (e1 * p).sum(1); ok = np.abs(det) > 1e-12; i = 1 / np.where(ok, det, 1)
    t = o - a; u = (t * p).sum(1) * i; q = np.cross(t, e1); v = (q * d).sum(1) * i; r = (e2 * q).sum(1) * i; ok &= (u > -1e-4) & (v > -1e-4) & (u + v < 1.0001) & (r > 0); return r[ok].max() if ok.any() else None


def world(clip, names, parent, rest):
    """joint -> world matrices per frame"""
    out = {}; n = clip['n']
    for j in names:
        M = np.tile(np.eye(4), (n, 1, 1)); p = parent.get(j); M[:, :3, :3] = clip['rot'][j]
        if p is None: M[:, :3, 3] = clip['hips']; out[j] = M
        else: M[:, :3, 3] = (np.linalg.inv(rest[p]) @ rest[j])[:3, 3]; out[j] = out[p] @ M
    return out


def colliders(m, W, names, cloth, rest, P, H, FK, margin):
    """the thighs and shins as round shapes whose thickness is measured on the model itself"""
    v = (m['u'] + [0, .5, 0]) * H; bones = []
    for s in ('Left', 'Right'):
        for a, b in (('UpLeg', 'Leg'), ('Leg', 'Foot')):
            A, Bp = P[s + a], P[s + b]; L = np.linalg.norm(Bp - A); ax = (Bp - A) / L; mine = (~cloth) & (np.sign(v[:, 0]) == np.sign(A[0])) & (v[:, 1] < P[s + 'UpLeg'][1] - .05 * H) & (np.abs(v[:, 0]) < .16 * H)
            t = ((v - A) @ ax) / L; d = (v - A) - np.outer((v - A) @ ax, ax); r = np.linalg.norm(d, axis=1); prof = []
            for c in np.linspace(0, 1, 9): w = mine & (np.abs(t - c) < .08); prof.append(np.percentile(r[w], 95) if w.sum() > 4 else np.nan)
            prof = np.array(prof); g = np.isfinite(prof); prof = np.interp(np.arange(9), np.where(g)[0], prof[g]); bones.append((FK[s + a][:, :3, 3], FK[s + b][:, :3, 3], prof + margin, a == 'UpLeg', FK[s + a][:, :3, :3] @ rest[s + a][:3, :3].T))
    def push(x, f0, f1, t, out):
        """out = the way each point faces at rest. It turns with each leg bone, and the point stays on that side of the
        bone however deep the leg got into it: a front flap rides up on a raised thigh, the back lies on the folded calf."""
        for A, Bp, prof, top, turn_ in bones:
            a = A[f0] * (1 - t) + A[f1] * t; b = Bp[f0] * (1 - t) + Bp[f1] * t; ax = b - a; L = np.linalg.norm(ax); ax = ax / L; q = x - a; k = q @ ax / L
            r = np.interp(k, np.linspace(0, 1, 9), prof) * (smooth(-.02, .16, k) if top else 1) * (smooth(1.12, 1.0, k) if top else smooth(.7, .4, k))
            o = out @ turn_[f0 if t < .5 else f1].T; n = o - np.outer(o @ ax, ax); ln = np.linalg.norm(n, axis=1, keepdims=True); n = n / (ln + 1e-9); d = q - np.outer(q @ ax, ax); h = (d * n).sum(1); side = np.linalg.norm(d - h[:, None] * n, axis=1)
            w = (side < r) & (k > -.02) & (k < 1.12) & (h > (-.26 if top else -.12)); goal = np.sqrt(np.maximum(0, r * r - side * side)); w &= h < goal
            x = x.copy(); x[w] += n[w] * ((goal - h) * np.minimum(1, ln[:, 0] * 3))[w][:, None]
        return x
    return push


class Tail:
    """a ponytail: three small bones that lag behind the head"""
    def __init__(self, hero, m, H, W, names):
        u = self.u = m['u']; self.rest_h = H; self.p = (np.array(TAIL[hero]) + [0, .5, 0]) * H; self.names = [f'x_tail{i}' for i in range(3)]; self.parent = dict(zip(self.names, ['Head'] + self.names)); self.rest = {}
        for i, n in enumerate(self.names): M = np.eye(4); M[:3, :3] = frame(self.p[i + 1] - self.p[i], np.array([1., 0, 0])); M[:3, 3] = self.p[i]; self.rest[n] = M
        self.hold = smooth(-.056, -.074, u[:, 2]) * smooth(.475, .45, u[:, 1]) * (np.abs(u[:, 0]) < .05) * (u[:, 1] > .30) * (W[:, names.index('Head')] > .9)

    def weights(self, W):
        y = self.p[:, 1] / self.rest_h - .5; u = self.u; t = np.interp(-u[:, 1], -y, np.arange(4)); add = np.zeros((len(W), 3))
        for b in range(3): add[:, b] = np.clip(1 - np.abs(t - (b + .5)), 0, 1) if 0 < b < 2 else np.clip((1.5 - t) if b == 0 else (t - 1.5), 0, 1)
        add /= add.sum(1, keepdims=True); return np.c_[W * (1 - self.hold[:, None]), add * self.hold[:, None]]

    def bake(self, clip, FK, loop, wind):
        n = clip['n']; H = FK['Head'] @ np.linalg.inv(self.head0); P = np.c_[self.p, np.ones(4)]; goal = np.einsum('fij,pj->fpi', H, P)[..., :3]; seq = list(range(n - 1)) * (6 if n < 60 else 2) if loop else [0] * 30 + list(range(n))
        L = np.linalg.norm(np.diff(self.p, axis=0), axis=1); x = goal[0].copy(); v = np.zeros_like(x); rec = []; prev = seq[0]; sub = 6; h = 1 / 30 / sub
        for f in seq:
            for q in range(1, sub + 1):
                g = goal[prev] * (1 - q / sub) + goal[f] * q / sub; v = v * .985; v[:, 1] -= 6 * h; v[:, 2] -= wind * h
                if clip.get('flare'): d = (x - hipsM[f][:3, 3]) * [1, 0, 1]; v += d / (np.linalg.norm(d, axis=1, keepdims=True) + 1e-9) * clip['flare'] * h      # a spin throws the cloth out
                old = x; x = x + v * h; x = x + (g - x) * np.array([1, .10, .06, .045])[:, None]
                for it in range(4):
                    x[0] = g[0]
                    for i in range(3): d = x[i + 1] - x[i]; x[i + 1] = x[i] + d / np.linalg.norm(d) * L[i]
                    lx = (x - H[f][:3, 3]) @ H[f][:3, :3]; lx[1:, 2] = np.minimum(lx[1:, 2], self.p[1:, 2] + .012); x = lx @ H[f][:3, :3].T + H[f][:3, 3]     # never into the neck
                v = (x - old) / h
            prev = f; rec.append(x.copy())
        rec = rec[-n + 1:] + [rec[-n + 1]] if loop else rec[-n:]; R = {k: [] for k in self.names}
        for f in range(n):
            up = FK['Head'][f, :3, :3]; side = H[f][:3, :3] @ np.array([1., 0, 0])
            for i, k in enumerate(self.names): w = frame(rec[f][i + 1] - rec[f][i], side); R[k].append(up.T @ w); up = w
        clip['rot'].update({k: np.array(a) for k, a in R.items()})
