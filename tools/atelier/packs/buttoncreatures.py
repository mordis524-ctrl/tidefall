# BUTTON ISLAND'S CREATURES: dog, cat, pincushion hedgehog, tape measure snake, the Snarl. Mends ChatGPT's sculpts, rounds the yarn, gives them bones. docs/BUTTONCREATURES.md
#   python3 -I tools/atelier/packs/buttoncreatures.py <folder from the branch `originals`, buttonisland/creatures> <raw folder>      then buttoncreatures.mjs packs it. Needs numpy and bpy (only for its rays)
# Nearly everything in the sculpts is a grid: rings around, rows along. So a strand can be made again with as many corners as it needs, and its flat ends get a round cap.
# Meters, they look along +z, .L = their left = +x, feet on y = 0.
import json, os, struct, sys
import numpy as np
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
CT = {5121: 'u1', 5123: 'u2', 5125: 'u4', 5126: 'f4'}; SIZE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
LAYERS = ['Knit', 'Ply', 'Felt', 'Velvet', 'Linen']          # the pictures. 5 = smooth and shiny (buttons, pin heads), 6 = metal: both without a picture
pictures = {}

# ---- reading, and the grid ------------------------------------------------------------------------------------------------
def load(name):
    b = open(os.path.join(SRC, name + '.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; out = []
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = SIZE[a['type']]; assert not v.get('byteStride'); return np.frombuffer(B, CT[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
    for im in j['images']: v = j['bufferViews'][im['bufferView']]; pictures.setdefault(im['name'], B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        for p in j['meshes'][nd['mesh']]['primitives']:
            m = j['materials'][p['material']]; pbr = m['pbrMetallicRoughness']; A = p['attributes']; tex = pbr.get('baseColorTexture'); layer = LAYERS.index(j['images'][j['textures'][tex['index']]['source']]['name'][:-1]) if tex else 6 if pbr.get('metallicFactor', 0) > .5 else 5
            if m['name'] == 'Hole': layer = 2
            c = np.array(pbr.get('baseColorFactor', [1, 1, 1, 1])[:3]); s = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055); COLORS[NOW].setdefault(m['name'], '#' + ''.join('%02x' % int(round(x * 255)) for x in s))
            yield dict(node=nd['name'].split('.', 1)[1], mat=m['name'], layer=layer, V=acc(A['POSITION']).astype(float) + np.array(nd.get('translation', [0, 0, 0])), N=acc(A['NORMAL']).astype(float), U=acc(A['TEXCOORD_0']).astype(float), I=acc(p['indices']).reshape(-1, 3).astype(int), more=nd.get('extras', {}), home=np.array(nd.get('translation', [0, 0, 0]), float))
def pieces(P):          # what hangs together, in the picture too
    _, inv = np.unique(np.round(np.c_[P['V'] * 1e5, P['U'] * 1e3]).astype(np.int64), axis=0, return_inverse=True); inv = inv.ravel(); up = np.arange(inv.max() + 1)
    def top(x):
        while up[x] != x: up[x] = up[up[x]]; x = up[x]
        return x
    for a, b, c in inv[P['I']]: up[top(b)] = top(a); up[top(c)] = top(a)
    r = np.array([top(x) for x in inv]); return [np.where(r == k)[0] for k in dict.fromkeys(r)]
def grid(P, ix):          # -> rows x around, and where in the picture. None when it isn't one
    u = np.round(P['U'][ix] * 1e3).astype(int); us, vs = np.unique(u[:, 0]), np.unique(u[:, 1]); G = np.full((len(vs), len(us), 3), np.nan); G[np.searchsorted(vs, u[:, 1]), np.searchsorted(us, u[:, 0])] = P['V'][ix]
    return None if np.isnan(G).any() or len(us) < 5 or len(vs) < 2 else (G, us / 1e3, vs / 1e3)
def smooth(G, at, k, ring):          # k places along the first axis, a soft curve through the old ones (Catmull-Rom). ring = its end is its beginning
    n = len(G); L = np.linspace(0, n - 1, k); i = np.minimum(L.astype(int), n - 2); f = (L - i).reshape(-1, *[1] * (G.ndim - 1)); m = n - 1
    if ring: a, b, c, d = G[(i - 1) % m], G[i % m], G[(i + 1) % m], G[(i + 2) % m]
    else: E0, E1 = 2 * G[0] - G[1], 2 * G[-1] - G[-2]; H = np.concatenate([E0[None], G, E1[None]]); a, b, c, d = H[i], H[i + 1], H[i + 2], H[i + 3]
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - 3 * c + d - a) * f ** 3), np.interp(L, np.arange(n), at)
def sheet(G, us, vs, caps=True, dome=1.):          # a grid becomes corners, normals, picture, triangles. Open ends get a round cap
    r, s = G.shape[:2]; loop = np.abs(G[0] - G[-1]).max() < 1e-4; around = np.abs(G[:, 0] - G[:, -1]).max() < 1e-4
    a = np.gradient(G, axis=0); b = np.gradient(G, axis=1)
    if loop: a[0] = a[-1] = (G[1] - G[-2]) / 2
    if around: b[:, 0] = b[:, -1] = (G[:, 1] - G[:, -2]) / 2
    N = np.cross(b, a); N /= np.maximum(np.linalg.norm(N, axis=2, keepdims=True), 1e-12); mid = G[:, :-1].mean(1, keepdims=True); flip = around and ((N * (G - mid)).sum() < 0)
    if flip: N = -N
    U = np.stack(np.meshgrid(us, vs), 2); q = np.arange(r * s).reshape(r, s); A, B, C, D = q[:-1, :-1].ravel(), q[:-1, 1:].ravel(), q[1:, 1:].ravel(), q[1:, :-1].ravel(); I = np.concatenate([np.c_[A, B, C], np.c_[A, C, D]]); I = I if flip == (False) else I[:, ::-1]
    V, N, U = G.reshape(-1, 3), N.reshape(-1, 3), U.reshape(-1, 2)
    if caps and around and not loop:
        for row, nxt in ((0, 1), (r - 1, r - 2)):
            R = G[row, :-1]; c = R.mean(0); w = R - G[nxt, :-1]; ax = np.cross(R - c, np.roll(R, -1, 0) - c).sum(0); ax /= max(np.linalg.norm(ax), 1e-12); ax = ax if (w @ ax).sum() > 0 else -ax; rad = np.linalg.norm(R - c, axis=1).mean(); steep = np.clip(((w @ ax) / np.maximum(np.linalg.norm(w, axis=1), 1e-12)).mean(), 0, 1); high = rad * .62 * steep * dome; n = len(R); base = len(V); rows = [(1, 0), (.72, .62), (0, 1)] if rad * steep > .006 else [(1, 0), (0, 1)]
            C, M, X = [], [], []; e = vs[1] - vs[0]
            for k, h in rows[:-1]:
                P = c + (R - c) * k + ax * high * h; C.append(P); o = (R - c) / rad; t = .25 * steep + .75 * h * steep if k == 1 else .8; m = o * (1 - t) + ax * t if steep > .25 else np.repeat(ax[None], n, 0) * .8 + N[(row * s):(row * s + n)] * .2; M.append(m / np.linalg.norm(m, axis=1, keepdims=True)); X.append(np.c_[us[:-1], np.full(n, vs[row] + (1 if row else -1) * h * .12)])
            C.append((c + ax * high)[None]); M.append(ax[None]); X.append(np.array([[us.mean(), vs[row]]])); T = []; i = np.arange(n); k1 = (i + 1) % n
            for l in range(len(rows) - 2): T += [np.c_[i, k1, k1 + n] + l * n, np.c_[i, k1 + n, i + n] + l * n]
            l = (len(rows) - 2) * n; T.append(np.c_[i + l, k1 + l, np.full(n, l + n)]); T = np.concatenate(T); C = np.concatenate(C)
            f = np.cross(C[T[:, 1]] - C[T[:, 0]], C[T[:, 2]] - C[T[:, 0]]).sum(0) @ ax; T = T if f > 0 else T[:, ::-1]
            V = np.concatenate([V, C]); N = np.concatenate([N, *M]); U = np.concatenate([U, *X]); I = np.concatenate([I, T + base])
    return facing(V, N, I), N, U, I
def facing(V, N, I):          # every triangle has to look where its corners look
    f = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); bad = (f * N[I].sum(1)).sum(1) < 0; I[bad] = I[bad][:, ::-1]; return V
def tube(path, rad, sides, long):          # a new strand
    path = np.array(path, float); d = np.gradient(path, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); up = np.array([.13, .2, 1.]); G = []; rad = np.broadcast_to(rad, len(path))
    for p, t, r in zip(path, d, rad): x = np.cross(up, t); x /= np.linalg.norm(x); y = np.cross(t, x); up = y if abs(y @ t) < .9 else up; a = np.linspace(0, 2 * np.pi, sides + 1); G.append(p + r * (np.cos(a)[:, None] * x + np.sin(a)[:, None] * y))
    return np.array(G), np.linspace(0, 1, sides + 1), np.linspace(0, long, len(path))

# ---- the Snarl's ball: strands that lie OVER each other ---------------------------------------------------------------------
# In the sculpt they run through each other, so they look chopped off. Here every strand is a rope around the ball that is pushed out where it crosses over another one, and a little in where it goes under.
def weave(strands, mid):          # strands = list of rings x around x 3 (closed). Only how far from the middle changes
    K = [g[:-1, :-1].mean(1) for g in strands]; R = [np.linalg.norm(g[:-1, :-1] - c[:, None], axis=2).mean(1) for g, c in zip(strands, K)]; who = np.concatenate([np.full(len(c), i) for i, c in enumerate(K)]); C = np.concatenate(K); R = np.concatenate(R); out = C - mid; far = np.linalg.norm(out, axis=1); dirs = out / far[:, None]; h = np.zeros(len(C)); order = np.array([(i * 7) % len(K) for i in range(len(K))]) / len(K)
    near = []; n = len(C)
    for a in range(n):
        for b in range(a + 1, n):
            if who[a] != who[b] and dirs[a] @ dirs[b] > .8:
                side = np.linalg.norm(dirs[a] - dirs[b]) * (far[a] + far[b]) / 2; need = (R[a] + R[b]) * .80
                if side < need: near.append((a, b, np.sqrt(need ** 2 - side ** 2), 1 if far[a] + order[who[a]] * .03 > far[b] + order[who[b]] * .03 else -1))
    a, b, need, top = (np.array(x) for x in zip(*near)); a, b = a.astype(int), b.astype(int); first = np.cumsum([0] + [len(c) for c in K])
    for turn in range(260):
        gap = ((far + h)[a] - (far + h)[b]) * top; miss = np.maximum(0, need - gap) * .22; push, cnt = np.zeros(n), np.zeros(n); np.add.at(push, a, miss * top); np.add.at(push, b, -miss * top); np.add.at(cnt, a, miss > 0); np.add.at(cnt, b, miss > 0); h += push / np.maximum(1, cnt) * 1.6; h = np.clip(h, -.045, .07)
        for i in range(len(K)): s = slice(first[i], first[i + 1]); x = h[s]; h[s] = x * .7 + .15 * (np.roll(x, 1) + np.roll(x, -1))
    gap = ((far + h)[a] - (far + h)[b]) * top; print('   weave:', len(a), 'places where two strands meet, still sunk in by', round(float(np.maximum(0, need - gap).mean() * 1000), 1), 'mm (before', round(float(np.maximum(0, need - (far[a] - far[b]) * top).mean() * 1000), 1), 'mm)', 'out', h.max().round(3), 'in', h.min().round(3))
    res = []
    for i, g in enumerate(strands):
        x, e = h[first[i]:first[i + 1]], dirs[first[i]:first[i + 1]]; m = (x[:, None] * e)[:, None]; c = K[i][:, None]; o = g[:-1] - c; r = np.linalg.norm(o, axis=2, keepdims=True); o = o * (.35 + .65 * r[:, :-1].mean(1, keepdims=True) / r); G = c + o + m; res.append(np.concatenate([G, G[:1]]))
    return res

# ---- one creature -------------------------------------------------------------------------------------------------------------
COLORS, NOW = {}, ''; BONES, DYES = {}, {}; ALL = {}
def bone(n, at, up=''): BONES[NOW].append([n, [round(float(x), 5) for x in at], up])
def made(P, V, N, U, I, far=True): ALL[NOW].append(dict(P, V=V, N=N, U=U, I=I, far=far))
TINY = {'EdgeStitch', 'Marks'}          # stitches and ticks: hundreds of them, nobody sees their ends
def rebuild(P, rows, sides, caps=True, dome=1.):          # rows, sides = how many times as many corners
    left = []
    for ix in pieces(P):
        g = grid(P, ix)
        if g is None: left.append(ix); continue
        G, us, vs = g; loop = np.abs(G[0] - G[-1]).max() < 1e-4; around = np.abs(G[:, 0] - G[:, -1]).max() < 1e-4; r = max(2, int(round((len(vs) - 1) * rows)) + 1); s = max(4, int(round((len(us) - 1) * sides)) + 1)
        H, v2 = smooth(G, vs, r, loop) if r != len(vs) and len(vs) > 2 else (G, vs); H, u2 = smooth(H.transpose(1, 0, 2), us, s, around) if s != len(us) else (H.transpose(1, 0, 2), us); made(P, *sheet(H.transpose(1, 0, 2).copy(), u2, v2, caps, dome))
    return left
def keep(P, which=None):          # as it was sculpted
    ix = np.concatenate(which) if which is not None else np.arange(len(P['V'])); to = np.full(len(P['V']), -1); to[ix] = np.arange(len(ix)); I = to[P['I']]; I = I[(I >= 0).all(1)]; made(P, P['V'][ix], P['N'][ix], P['U'][ix], I)
def rows(P, k):          # the same strip with fewer rows along it, everything else as it was sculpted
    for ix in pieces(P):
        g = grid(P, ix)
        if g is None: keep(P, [ix]); continue
        G, us, vs = g; M = grid(dict(P, V=P['N']), ix)[0]; H, v2 = smooth(G, vs, k, False); N, _ = smooth(M, vs, k, False); V, _, U, I = sheet(H, us, v2, False); N = N.reshape(-1, 3); N /= np.linalg.norm(N, axis=1, keepdims=True); made(P, facing(V, N, I), N, U, I)
def fans(P): return [ix for ix in pieces(P) if grid(P, ix) is None]

def dog():
    button = [P for P in HEDGE if P['mat'] == 'Button'][0]
    for P in load('Dog'):
        n = P['node']
        if n == 'Nose': keep(P)
        elif P['mat'] == 'Gold':          # red cord stuck through a flat coin. Now it is a real button with four holes, sewn on in front of the collar
            g = grid(P, max(pieces(P), key=len)); c = P['V'].mean(0); q = P['V'] - c; w, e = np.linalg.eigh(q.T @ q); ax = e[:, 0] * np.sign(e[2, 0]); rad = np.linalg.norm(q - (q @ ax)[:, None] * ax, axis=1).max() * 1.06; B = button['V'] - button['V'].mean(0); flat = np.array([0, 1., 0]); k = rad / np.linalg.norm(B[:, [0, 2]], axis=1).max(); x = np.cross(flat, ax); x /= np.linalg.norm(x); z = np.cross(ax, x); M = np.stack([x, ax, z], 1); frame = np.stack([x, flat, np.cross(flat, x)], 1) @ np.eye(3)
            T = M @ np.stack([x, flat, np.cross(flat, x)], 1).T; at = c + ax * .020; made(dict(P, layer=6), at + (B * [k, k * 1.25, k]) @ T.T, button['N'] @ T.T, button['U'], button['I'].copy())
            holes = .30 * rad
            for s in (1, -1):
                p = [at + (x * s * holes * f + z * holes * f) * 1.0 + ax * (.009 + .006 * (1 - f * f)) for f in np.linspace(-1, 1, 5)]; G, us, vs = tube(p, .0052, 6, .5); made(dict(P, mat='Collar', layer=1), *sheet(G, us, vs))
        elif n == 'Collar': [made(P, *sheet(*s)) for s in big(P, 40, 1, 1.34)]
        elif n == 'Tail': rebuild(P, 1, 1.17)
        elif P['mat'] in ('YarnMain', 'YarnSecond') : rebuild(P, 1.5 if n == 'Body' else 1, 1.34)
        else: rebuild(P, 1.25, 1.1 if n in ('Head', 'Body') else 1.25)
    yarnlegs('Fore', .13, 'Hind', -.19, .12, .25)
    L = [('chest', (0, .34, .06), 'hips'), ('neck', (0, .40, .17), 'chest'), ('head', (0, .50, .22), 'neck'), ('tongue', (0, .50, .52), 'head')]
    bone('hips', (0, .34, -.10)); [bone(*b) for b in L]
    for s, k in (('L', 1), ('R', -1)): bone('ear0' + s, (.165 * k, .70, .25), 'head'); bone('ear1' + s, (.235 * k, .57, .27), 'ear0' + s); bone('eye' + s, (.095 * k, .632, .455), 'head'); bone('brow' + s, (.10 * k, .68, .41), 'head')
    chain('tail', 5, 'Tail', 'hips'); paws(.115, .13, -.19)
def cat():
    for P in load('Cat'):
        n = P['node']
        if n.startswith('Ear') and P['mat'] != 'YarnSecond': keep(P)
        elif n.startswith('Ear'): rebuild(P, 1, 1, False)
        elif n.startswith('Whisker'): rebuild(P, 1, 1, False)
        elif n == 'Tail': rebuild(P, 1, 1)
        elif P['mat'] in ('YarnMain', 'YarnSecond'): rebuild(P, 1.5 if n == 'Body' else 1, 1.17)
        else: rebuild(P, 1.2, 1.1 if n in ('Head', 'Body', 'Neck') else 1.3)
    bone('hips', (0, .25, -.10)); bone('chest', (0, .25, .03), 'hips'); bone('neck', (0, .29, .13), 'chest'); bone('head', (0, .40, .17), 'neck')
    for s, k in (('L', 1), ('R', -1)): bone('ear0' + s, (.10 * k, .505, .2), 'head'); bone('eye' + s, (.067 * k, .452, .33), 'head')
    chain('tail', 8, 'Tail', 'hips'); paws(.06, .14, -.16)
def hedgehog():
    ring = np.concatenate([P['V'] for P in HEDGE if P['node'] == 'LaceBorder'])
    for P in HEDGE:
        n = P['node']
        if n.startswith('Pin.'):
            i = int(n[4:])
            if P['mat'] == 'PinShaft': d = np.array(P['more']['direction_calm']); PINS.append([*np.round(P['home'], 5).tolist(), *np.round(d, 5).tolist()]); ix = max(pieces(P), key=len); G, us, vs = grid(P, ix); c = G[:, :-1].mean(1); g = tube([c[0], c[1]], .0026, 4, 1); made(P, *sheet(*g, False))
            else: rebuild(P, 1.25, 1.25, True, .6)
        elif n == 'Body':          # the cushion hung out below the lace by the hind legs: its lowest rows go inside the belly now
            V = P['V'].copy(); c = np.array([0, 0, -.06]); low = np.clip((.122 - V[:, 1]) / .05, 0, 1); V[:, [0, 2]] = c[[0, 2]] + (V[:, [0, 2]] - c[[0, 2]]) * (1 - .34 * low)[:, None]; V[:, 1] += .035 * low; rebuild(dict(P, V=V), 1.15, .78)
        elif n == 'SegmentCords' and P['mat'] == 'Button': keep(P)
        elif n == 'SegmentCords': rebuild(P, 1, 1, False)
        elif n == 'LaceBorder': rebuild(P, 1, .84, False)
        elif n.startswith('Eye'): rebuild(P, 1.6, 1.6)
        elif n == 'Head': rebuild(P, 1.3, 1.25, True, 0.)          # a round tip would look through the button of the nose
        elif n == 'Nose': rebuild(dict(P, V=P['V'] + [0, 0, .004]), 1.3, 1.25)
        else: rebuild(P, 1.3, 1.25)
    bone('body', (0, .11, -.04)); bone('cushion', (0, .13, -.06), 'body'); bone('head', (0, .15, .07), 'body'); bone('nose', (0, .15, .245), 'head')
    for s, k in (('L', 1), ('R', -1)): bone('ear0' + s, (.095 * k, .2, .115), 'head'); bone('eye' + s, (.066 * k, .17, .2), 'head'); bone('brow' + s, (.063 * k, .21, .175), 'head')
    paws(.09, .08, -.14, .055)
    for i, p in enumerate(PINS): bone(f'pin{i + 1}', p[:3], 'cushion')
SPINE = 30
def snake():
    for P in load('Snake_Straight'):
        n = P['node']
        if P['mat'] in TINY: rebuild(P, 1, 1, False)
        elif n == 'Body': P['row'] = 1; rows(P, 55)
        elif n.startswith('Eye') or n in ('Tongue', 'Mouth'): rebuild(P, 1.3, 1)
        else: rebuild(P, 1.2, 1)
    for i in range(SPINE): bone(f's{i}', (0, .035, -1.14 + i * (2.16 / (SPINE - 1))))
    bone('head', (0, .05, 1.0)); bone('eyeL', (.06, .13, 1.17), 'head'); bone('eyeR', (-.06, .13, 1.17), 'head'); bone('tongue', (0, .078, 1.19), 'head')
ROPE, REEL = 10, 5.
def snarl():
    parts = list(load('Snarl')); mid = np.array([0, .585, -.02]); ropes = []
    for P in parts:
        n = P['node']
        if n != 'Body': continue
        for ix in pieces(P):
            g = grid(P, ix)
            if g is None: continue
            G, us, vs = g
            if np.abs(G[0] - G[-1]).max() < 1e-4 and len(vs) in (21, 25): H, v2 = smooth(G, vs, 41, True); ropes.append((P, H, us, v2))
    new = weave([r[1] for r in ropes], mid); done = []
    for (P, _, us, vs), G in zip(ropes, new): H, u2 = smooth(G.transpose(1, 0, 2), us, 9, True); made(P, *sheet(H.transpose(1, 0, 2).copy(), u2, vs))
    for P in parts:
        n = P['node']
        if n == 'Body':          # the ball inside (a little smaller), the ring around the hole and the two loops
            for ix in pieces(P):
                g = grid(P, ix)
                if g is None: V = mid + (P['V'] - mid) * .95; keep(dict(P, V=V), [ix]); continue
                G, us, vs = g; loop = np.abs(G[0] - G[-1]).max() < 1e-4
                if loop and len(vs) in (21, 25): continue
                if loop: H, v2 = smooth(G, vs, 45 if len(vs) == 33 else 27, True); H, u2 = smooth(H.transpose(1, 0, 2), us, 11 if len(vs) == 33 else 9, True); made(P, *sheet(H.transpose(1, 0, 2).copy(), u2, v2))
                else: V = mid + (P['V'] - mid) * .95; keep(dict(P, V=V), [ix])
        elif n == 'Hole': keep(P)
        elif n.startswith('Loop'): rebuild(P, 1.35, 1.12)
        elif n.startswith('Arm'): rebuild(P, 1, 1.3)
        else: rebuild(P, 1.3, 1.35)
    k = .034; z = np.linspace(0, REEL, 61); G, us, vs = tube(np.c_[np.zeros(61), np.zeros(61), z], k, 7, REEL * 5); made(dict(node='Rope', mat='Stolen4', layer=1, more={}, home=np.zeros(3)), *sheet(G, us, vs, False))          # the line it throws: along z from the hand back, wound up in its wrist until it flies
    bone('body', (0, .3, 0)); bone('ball', (0, .58, 0), 'body')
    for s, k in (('L', 1), ('R', -1)):
        a, b = np.array([.26 * k, .60 if k < 0 else .70, .06]), np.array([.31 * k, .25, .34])
        for i in range(5): bone(f'arm{s}{i}', a + (b - a) * i / 4)
        bone('hand' + s, b); bone('foot' + s, (.13 * k, .12, -.03 if k < 0 else -.05))
    for i in range(ROPE + 1): bone(f'rope{i}', (0, 0, i * REEL / ROPE))
    for i, e in enumerate(ENDS): bone(f'end{i + 1}a', e, 'ball'); bone(f'end{i + 1}b', (e[0], e[1] - .18, e[2] - .10), f'end{i + 1}a')
    for i, t in enumerate([(.17, .71), (-.17, .45), (.13, .41), (-.13, .75)]): bone(f'thread{i + 1}', (*t, .33), 'ball')
ENDS = [(-.21, .46, -.15), (-.10, .53, -.15), (.05, .42, -.15), (.18, .52, -.15)]; PINS = []
def big(P, rows, _, s):
    for ix in pieces(P):
        g = grid(P, ix)
        if g and len(g[2]) > 20: H, v = smooth(g[0], g[2], 53, True); H, u = smooth(H.transpose(1, 0, 2), g[1], 9, True); yield H.transpose(1, 0, 2).copy(), u, v
def yarnlegs(*a): pass
def chain(name, n, node, up):          # bones along a yarn tail, as many on every centimeter
    P = [p for p in ALL[NOW] if p['node'] == node]; main = max(P, key=lambda p: np.ptp(p['U'][:, 1])); g = main; v = np.round(g['U'][:, 1], 3); rows = [g['V'][v == x].mean(0) for x in np.unique(v) if (v == x).sum() > 4]; rows = np.array(rows); a = BONES[NOW][0][1]; rows = rows if np.linalg.norm(rows[0] - a) < np.linalg.norm(rows[-1] - a) else rows[::-1]
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(rows, axis=0), axis=1))]; J = np.stack([np.interp(np.linspace(0, L[-1], n + 1)[:-1], L, rows[:, c]) for c in range(3)], 1); CURVE[NOW] = (rows, L)
    for i, p in enumerate(J): bone(f'{name}{i}', p, f'{name}{i - 1}' if i else up)
CURVE = {}
def paws(x, f, h, y=.06): [bone(f'paw{a}{s}', (x * k, y, z)) for a, z in (('F', f), ('H', h)) for s, k in (('L', 1), ('R', -1))]

# ---- who holds what -----------------------------------------------------------------------------------------------------------
soft = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def hold(P):          # -> names and weights
    n, V, k = P['node'], P['V'], len(P['V']); one = lambda b: ([b], np.ones((k, 1))); two = lambda a, b, t: ([a, b], np.c_[1 - t, t]); side = n[-1] if n[-2:] in ('.L', '.R') else ''
    if NOW in ('dog', 'cat'):
        if n == 'Body': return two('hips', 'chest', soft(-.16, .12, V[:, 2]) if NOW == 'dog' else soft(-.13, .09, V[:, 2]))
        if n == 'Collar': return one('neck')
        if n == 'Neck': t = soft(.30, .56, V[:, 1]) if NOW == 'dog' else soft(.24, .42, V[:, 1]); return ['chest', 'neck', 'head'], np.c_[np.clip(1 - 2 * t, 0, 1), 1 - np.abs(2 * t - 1), np.clip(2 * t - 1, 0, 1)]
        if n.startswith('Leg'): top, low = (.235, .10) if NOW == 'dog' else (.20, .07); return two('chest' if 'Fore' in n else 'hips', 'paw' + n[4] + n[-1], soft(top, low, V[:, 1]))
        if n.startswith('Ear') and NOW == 'dog': return two('ear0' + side, 'ear1' + side, soft(.66, .50, V[:, 1]))
        if n.startswith('Ear'): return one('ear0' + side)
        if n.startswith('Eye'): return one('eye' + side)
        if n.startswith('Brow'): return one('brow' + side)
        if n == 'Tongue': return one('tongue')
        if n == 'Tail': rows, L = CURVE[NOW]; m = sum(b[0].startswith('tail') for b in BONES[NOW]); s = np.array([L[np.argmin(np.linalg.norm(rows - v, axis=1))] for v in V]) / L[-1] * m - .5; i = np.clip(np.floor(s), 0, m - 1).astype(int); f = np.clip(s - i, 0, 1); W = np.zeros((k, m)); W[np.arange(k), i] += 1 - f; W[np.arange(k), np.minimum(i + 1, m - 1)] += f; return [f'tail{j}' for j in range(m)], W
        return one('head')
    if NOW == 'hedgehog':
        if n.startswith('Pin.'): return one('pin%d' % int(n[4:]))
        if n.startswith('Leg'): return two('body', 'paw' + n[4] + n[-1], soft(.10, .05, V[:, 1]))
        if n in ('Body', 'SegmentCords'): return one('cushion')
        if n == 'LaceBorder': return two('body', 'cushion', np.full(k, .5))
        if n == 'Belly': return one('body')
        if n == 'Nose': return one('nose')
        if n[:3] in ('Ear', 'Eye', 'Bro'): return one({'Ear': 'ear0', 'Eye': 'eye', 'Bro': 'brow'}[n[:3]] + side)
        return one('head')
    if NOW == 'snake':
        if n in ('Body', 'Tail.Brass'):
            z = np.array([V[q].mean(0)[2] if P['mat'] in TINY else 0 for q in [slice(None)]]); s = (V[:, 2] + 1.14) / 2.16 * (SPINE - 1); i = np.clip(np.floor(s), 0, SPINE - 1).astype(int); f = np.clip(s - i, 0, 1); f = f * f * (3 - 2 * f); W = np.zeros((k, SPINE)); W[np.arange(k), i] += 1 - f; W[np.arange(k), np.minimum(i + 1, SPINE - 1)] += f; return [f's{j}' for j in range(SPINE)], W
        return one('eye' + side if n.startswith('Eye') else 'tongue' if n == 'Tongue' else 'head')
    if n == 'Rope': s = V[:, 2] / REEL * ROPE; i = np.clip(np.floor(s + 1e-6), 0, ROPE).astype(int); f = np.clip(s - i, 0, 1); W = np.zeros((k, ROPE + 1)); W[np.arange(k), i] += 1 - f; W[np.arange(k), np.minimum(i + 1, ROPE)] += f; return [f'rope{j}' for j in range(ROPE + 1)], W
    if n.startswith('Arm'): H = {b[0]: np.array(b[1]) for b in BONES[NOW]}; a, b = H[f'arm{side}0'], H['hand' + side]; t = np.clip((V - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1) * 4; i = np.minimum(t.astype(int), 3); f = t - i; W = np.zeros((k, 5)); W[np.arange(k), i] += 1 - f; W[np.arange(k), i + 1] += f; return [f'arm{side}{j}' for j in range(5)], W
    if n.startswith('Loop'): return one('hand' + side)
    if n.startswith('Stump'): return two('ball', 'foot' + side, soft(.34, .17, V[:, 1]))
    if n.startswith('LooseEnd'): e = ENDS[int(n[-1]) - 1]; return ['ball', f'end{n[-1]}a', f'end{n[-1]}b'], (lambda t: np.c_[np.clip(1 - t, 0, 1), np.where(t < 1, t, 2 - t).clip(0, 1), np.clip(t - 1, 0, 1)])(np.clip((e[1] + .01 - V[:, 1]) / .17, 0, 2))
    if n.startswith('Thread'): return one('thread' + n[-1])
    return one('ball')

# ---- shade in the folds, and what nobody can see goes -------------------------------------------------------------------------
def sky(n): i = np.arange(n) + .5; z = 1 - i / n; a = np.pi * (1 + 5 ** .5) * i; r = np.sqrt(1 - z * z); return np.stack([r * np.cos(a), r * np.sin(a), z], 1)
def shade():
    L = [P for P in ALL[NOW] if P['node'] != 'Rope']; V = np.concatenate([P['V'] for P in L]); off = np.cumsum([0] + [len(P['V']) for P in L]); T = np.concatenate([P['I'] + o for P, o in zip(L, off)]); tree = BVHTree.FromPolygons([tuple(v) for v in V], [tuple(int(x) for x in t) for t in T]); D = sky(40); size = np.ptp(V, 0).max() if NOW != 'snake' else .5; gone = 0
    for P in L:
        ao = np.zeros(len(P['V'])); shut = np.zeros(len(P['V']), bool)
        for i, (v, n) in enumerate(zip(P['V'], P['N'])):
            t = np.cross(n, [0, 0, 1.] if abs(n[2]) < .9 else [1., 0, 0]); t /= np.linalg.norm(t); b = np.cross(n, t); s = 0; tight = 0; o = Vector(v + n * .0012)
            for x, y, z in D:
                hit = tree.ray_cast(o, Vector(t * x + b * y + n * z), size * .3); d = hit[3]
                if d is None: s += z
                else: s += z * min(1, d / (size * .3)) ** .7 * .9; tight += d < .06
            ao[i] = s / D[:, 2].sum(); shut[i] = tight >= len(D) - 1
        P['ao'] = np.clip(.42 + .66 * ao, 0, 1); keepT = ~shut[P['I']].all(1)
        if P['node'] in ('Body', 'Belly', 'Stump.L', 'Stump.R', 'SegmentCords') and NOW in ('snarl', 'dog', 'cat', 'hedgehog'): gone += (~keepT).sum(); P['I'] = P['I'][keepT]
    for P in ALL[NOW]: P.setdefault('ao', np.ones(len(P['V'])))
    print('   hidden triangles taken out:', gone)

NOW = 'hedgehog'; COLORS[NOW] = {}; HEDGE = list(load('Hedgehog'))
JOBS = dict(dog=dog, cat=cat, hedgehog=hedgehog, snake=snake, snarl=snarl); cols, idx, wear, kit, at, base = [[] for _ in range(6)], [], {}, {}, 0, 0; UV = dict(add=[1, 30], over=[13, 36])
for NOW, job in JOBS.items():
    print(NOW); COLORS.setdefault(NOW, {}); BONES[NOW] = []; ALL[NOW] = []; job(); shade(); names = [b[0] for b in BONES[NOW]]; dyes = list(dict.fromkeys(P['mat'] for P in ALL[NOW])); start = at
    for P in ALL[NOW]:
        b, W = hold(P); ids = np.array([names.index(x) for x in b]); W = W / W.sum(1, keepdims=True); o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); J = ids[o]; pad = 4 - J.shape[1]; J = np.pad(J, ((0, 0), (0, pad))); w = np.pad(w, ((0, 0), (0, pad))); w = np.round(w / w.sum(1, keepdims=True) * 255).astype(int); w[:, 0] += 255 - w.sum(1)
        n = len(P['V']); u = P['U'].copy(); u[:, 1] -= np.floor(u[:, 1].max()); u = u if P['layer'] < 5 else np.zeros_like(u); q = np.round((u + UV['add']) / UV['over'] * 65535); assert q.min() >= 0 and q.max() <= 65535, (P['node'], u.min(0), u.max(0))
        for c, x in zip(cols, (P['V'].astype('f4'), P['N'].astype('f4'), q.astype('u2'), np.stack([np.round(P['ao'] * 255), np.full(n, P['layer']), np.full(n, dyes.index(P['mat'])), np.full(n, P.get('row', 0))], 1).astype('u1'), J.astype('u1'), w.astype('u1'))): c.append(x)
        idx.append(P['I'].ravel() + base); base += n; at += P['I'].size
        if P['node'] == 'Rope': wear['rope'] = [at - P['I'].size, P['I'].size]; start_rope = P['I'].size
    wear[NOW] = [start, at - start - (wear['rope'][1] if NOW == 'snarl' else 0)]; V = np.concatenate([P['V'] for P in ALL[NOW] if P['node'] != 'Rope'])
    if NOW == 'snarl': i = [P['node'] for P in ALL[NOW]].index('Rope'); assert i == len(ALL[NOW]) - 1
    kit[NOW] = dict(bones=BONES[NOW], dyes=dyes, colors={d: COLORS[NOW][d] for d in dyes}, low=V.min(0).round(3).tolist(), high=V.max(0).round(3).tolist()); print('  ', len(names), 'bones', wear[NOW][1] // 3, 'triangles', kit[NOW]['low'], kit[NOW]['high'])
kit['hedgehog']['pins'] = PINS; kit['snake']['spine'] = SPINE; kit['snarl'].update(rope=ROPE, reel=REEL)
with open(os.path.join(OUT, 'buttoncreatures.bin'), 'wb') as f: [f.write(np.concatenate(c).tobytes()) for c in cols]; f.write(np.concatenate(idx).astype('u4').tobytes())
json.dump(dict(corners=base, index=at, wear=wear, kit=dict(who=kit, uv=UV, layers=LAYERS)), open(os.path.join(OUT, 'buttoncreatures.json'), 'w'))
for n in LAYERS: open(os.path.join(OUT, n + '.png'), 'wb').write(pictures[n + 'G']); open(os.path.join(OUT, n + '_N.png'), 'wb').write(pictures[n + 'N'])
print(base, 'corners', at // 3, 'triangles')
