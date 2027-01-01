# BUTTON VILLAGERS (Button Island): one skeleton for all 25 parts of the kit. docs/BUTTONFOLK.md
#   python3 buttonfolk.py <folder Parts from the branch `originals`, buttonisland/villagers> <raw folder>      then buttonfolk.mjs packs it
# The kit's arms and legs are sculpted in a pose. Here every yarn limb is made straight (bones pull it back into exactly the pose it had), so it can bend anywhere, and arms 1, 2, 3 and legs 1, 2, 3 become ways to STAND.
# Meters, he looks along +z, .L = his left = +x. Needs numpy only.
import json, os, struct, sys
import numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
CT = {5121: 'u1', 5123: 'u2', 5125: 'u4', 5126: 'f4'}; SIZE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
LAYERS = ['Twist', 'Pearl', 'Willow', 'Stocking', 'Hide']                          # the five pictures, one above the other in the strip
DYES = ['Button', 'Yarn', 'Face', 'Cape', 'Boots', 'Braid', 'Welt']                # what gets a color of its own
ARM, LEG = 5, 4                                                                   # bones in a limb, without hand and foot
SEG = {'arm': .078, 'leg': .143}                                                  # how long one of them is when the limb is straight
SHOULDER, HIP, FOOT, WAIST = (.250, .808, .019), (.082, .674, 0), (.113, .125, 0), (0, .66, 0)
CAPE_X, CAPE_Y = (-.22, 0, .22), (.80, .62, .44)
bones, where = [], {}
def bone(n, at): where[n] = len(bones); bones.append([n, [float(x) for x in at]])
bone('body', WAIST)
for s, k in (('L', 1), ('R', -1)):
    for i in range(ARM + 1): bone(f'arm{s}{i}' if i < ARM else f'hand{s}', (SHOULDER[0] * k, SHOULDER[1] - i * SEG['arm'], SHOULDER[2]))
    for i in range(LEG): bone(f'leg{s}{i}', (HIP[0] * k, HIP[1] - i * SEG['leg'], HIP[2]))
    bone(f'foot{s}', (FOOT[0] * k, FOOT[1], FOOT[2]))

pictures = {}
def load(f):
    b = open(os.path.join(SRC, f + '.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; out = []
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = SIZE[a['type']]; assert not v.get('byteStride'); return np.frombuffer(B, CT[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
    for im in j['images']: v = j['bufferViews'][im['bufferView']]; pictures.setdefault(im['name'], B[v['byteOffset']:v['byteOffset'] + v['byteLength']])
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        for p in j['meshes'][nd['mesh']]['primitives']:
            m = j['materials'][p['material']]; A = p['attributes']; V = acc(A['POSITION']) + np.array(nd.get('translation', [0, 0, 0])); pic = j['images'][j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['name']
            out.append(dict(node=nd['name'], side=nd['name'][-1] if '.' in nd['name'] else '', V=V.astype(float), N=acc(A['NORMAL']).astype(float), U=acc(A['TEXCOORD_0']).astype(float), ao=acc(A['COLOR_0'])[:, 0] / 65535, I=acc(p['indices']).ravel().astype(int), layer=LAYERS.index(pic), dye=DYES.index(m['extras']['dye'])))
    return out
def islands(V, I):
    _, inv = np.unique(np.round(V * 1e5).astype(int), axis=0, return_inverse=True); inv = inv.ravel(); up = list(range(inv.max() + 1))
    def top(x):
        while up[x] != x: up[x] = up[up[x]]; x = up[x]
        return x
    for t in I.reshape(-1, 3): a, b, c = (top(inv[k]) for k in t); up[b] = a; up[top(c)] = top(a)
    return np.array([top(inv[k]) for k in range(len(V))])

def least(a, b):          # the shortest turn from direction a to direction b
    v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
DOWN = np.array([0, -1., 0])
def frames(dirs):          # the same rule as in js/packs/buttonFolk.js: from straight down to the first direction, then on from each to the next
    F, d = [], DOWN
    for k in dirs: F.append((least(d, k) @ F[-1]) if F else least(DOWN, k)); d = k
    return F
def straighten(P, tube, root, n, seg, first):          # -> corners of the straight limb, weights, directions and length of its pieces as sculpted
    U = P['U'][:, 1]; cap = tube & (U > .5) & (np.linalg.norm(P['V'] - np.array(root), axis=1) > n * seg * .55); line = tube & ~cap          # the picture runs along the yarn, only the closed end has its own corner of it
    lo, hi = U[line].min(), U[line].max(); x = np.clip((hi - U) / (hi - lo), 0, 1); x[cap] = 1; fit = [np.polyfit(x[line], P['V'][line, c], 6) for c in range(3)]
    t = np.linspace(0, 1, 400); C = np.stack([np.polyval(f, t) for f in fit], 1); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; along = np.interp(x, t, L) / L[-1]
    J = np.stack([np.interp(np.linspace(0, L[-1], n + 1), L, C[:, c]) for c in range(3)], 1); D = np.diff(J, axis=0); long = np.linalg.norm(D, axis=1); D /= long[:, None]; F = frames(D); F.append(F[-1]); straight = np.array(root) + np.arange(n + 1)[:, None] * seg * DOWN
    M = []
    for i in range(n + 1): m = np.eye(4); m[:3, :3] = F[i]; m[:3, 3] = J[i] - F[i] @ straight[i]; M.append(m)
    W = np.zeros((len(P['V']), n + 1)); q = along * n - .5
    for k in range(len(W)):
        if first and not tube[k]: W[k, n] = 1; continue          # a finger hangs on the hand alone
        last = n if first else n - 1; i = int(np.clip(np.floor(q[k]), 0, last)); f = np.clip(q[k] - i, 0, 1); f = f * f * (3 - 2 * f) if i == n - 1 else f; W[k, i] += 1 - f; W[k, min(i + 1, last)] += f
    A = np.einsum('kb,bij->kij', W, np.array(M)); inv = np.linalg.inv(A); v = np.einsum('kij,kj->ki', inv, np.c_[P['V'], np.ones(len(W))])[:, :3]; nn = np.einsum('kji,kj->ki', A[:, :3, :3], P['N']); nn /= np.linalg.norm(nn, axis=1)[:, None]
    back = np.einsum('kij,kj->ki', A, np.c_[v, np.ones(len(v))])[:, :3]; print('   ', P['node'], 'length %.3f' % L[-1], 'straight and back, off by %.6f' % np.abs(back - P['V']).max(), 'ends', J[0].round(3), J[-1].round(3), 'bend', round(float(np.degrees(np.arccos(np.clip(D[0] @ D[-1], -1, 1))))))
    return v, nn, W, dict(at=J[0].round(4).tolist(), dirs=D.round(4).tolist(), long=long.round(4).tolist(), end=J[-1].round(4).tolist())

pieces, styles = {}, {'arms': [], 'legs': []}
def put(piece, P, v, n, J, W): pieces.setdefault(piece, []).append((v, n, P['U'], np.round(P['ao'] * 255).astype(int), P['layer'], P['dye'], J, W, P['I']))
def alone(P, b): J = np.zeros((len(P['V']), 4), int); J[:, 0] = where[b]; W = np.zeros((len(P['V']), 4)); W[:, 0] = 1; return J, W
def top4(W, ids): o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); return np.array(ids)[o], w / w.sum(1)[:, None]
names = sorted(f[:-4] for f in os.listdir(SRC) if f.endswith('.glb')); kit = lambda s: [f for f in names if f.startswith(s + '_')]

for kind, files in (('arms', kit('Arms')), ('legs', kit('Legs'))):
    for num, f in enumerate(files, 1):
        own = {}
        for P in load(f):
            c = islands(P['V'], P['I']); u, cnt = np.unique(c, return_counts=True); tube = c == u[cnt.argmax()]; k = 1 if P['side'] == 'L' else -1; arm = kind == 'arms'; root = SHOULDER if arm else HIP
            v, n, W, st = straighten(P, tube, (root[0] * k, root[1], root[2]), ARM if arm else LEG, SEG['arm' if arm else 'leg'], arm); own[P['side']] = st
            ids = [where[f"{'arm' if arm else 'leg'}{P['side']}{i}"] for i in range(ARM if arm else LEG)] + [where[('hand' if arm else 'foot') + P['side']]]
            if arm or num == 1: put(kind + str(num) if arm else 'legs', P, v, n, *top4(W, ids))          # one pair of straight legs is enough, the other two only stand differently
        styles[kind].append(own)
for num, f in enumerate(kit('Boots'), 1):
    for P in load(f): put(f'boots{num}', P, P['V'], P['N'], *alone(P, 'foot' + P['side']))
for num, f in enumerate(kit('Body'), 1):
    for P in load(f): put(f'body{num}', P, P['V'], P['N'], *alone(P, 'body'))
# CAPE: three columns of three bones, hanging from his back
capes = [load(f) for f in kit('Cape')]; cloth = np.concatenate([P['V'] for c in capes for P in c if P['dye'] == 3]); zat = [float(np.median(cloth[np.abs(cloth[:, 1] - y) < .03][:, 2])) for y in CAPE_Y]
for c in range(3):
    for r in range(3): bone(f'cape{c}{r}', (CAPE_X[c] * (1, 1.15, 1.3)[r], CAPE_Y[r], zat[r]))
for num, c in enumerate(capes, 1):
    for P in c:
        V = P['V']; mid = [CAPE_Y[0] + .01] + [y - .09 for y in CAPE_Y]; W = np.zeros((len(V), 10)); ids = [where['body']] + [where[f'cape{a}{r}'] for a in range(3) for r in range(3)]
        for k, (x, y, z) in enumerate(V):
            rows = np.zeros(4); i = int(np.clip(np.searchsorted([-m for m in mid], -y) - 1, 0, 2)); g = np.clip((mid[i] - y) / (mid[i] - mid[i + 1]), 0, 1); rows[i] += 1 - g; rows[i + 1] += g
            s = np.clip(x / (.22 * (1 + .3 * np.clip((.8 - y) / .36, 0, 1))), -1, 1); col = [max(0, -s), 1 - abs(s), max(0, s)]; W[k, 0] = rows[0]
            for a in range(3):
                for r in range(3): W[k, 1 + a * 3 + r] = col[a] * rows[r + 1]
        put(f'cape{num}', P, V, P['N'], *top4(W, ids))
# FACE: each eye can close, each of the four mouths has a bone, so a face can change. What goes through the button and the stitch on his back stay where they are
bone('eyeL', (.077, .968, .09)); bone('eyeR', (-.077, .968, .09))
for num, f in enumerate(kit('Eyes'), 1):
    for P in load(f): J, W = alone(P, 'body'); J[:, 0] = np.where(P['V'][:, 2] > .052, np.where(P['V'][:, 0] > 0, where['eyeL'], where['eyeR']), 0); put(f'eyes{num}', P, P['V'], P['N'], J, W)
for num, f in enumerate(kit('Mouth'), 1):
    for P in load(f): V = P['V']; bone(f'mouth{num}', (0, (V[:, 1].min() + V[:, 1].max()) / 2, .07)); put(f'mouth{num}', P, V, P['N'], *alone(P, f'mouth{num}'))

ends = np.concatenate([p[2] for l in pieces.values() for p in l]); print('uv', ends.min(0), ends.max(0)); UV = dict(add=[.6, 34.5], over=[8., 37.])
cols = [[] for _ in range(6)]; idx, wear, at, base = [], {}, 0, 0
for k, l in pieces.items():
    start = at
    for v, n, u, ao, layer, dye, J, W, I in l:
        w = np.round(W * 255).astype(int); w[:, 0] += 255 - w.sum(1); q = np.round((u + UV['add']) / UV['over'] * 65535); assert q.min() >= 0 and q.max() <= 65535
        for c, x in zip(cols, (v.astype('f4'), n.astype('f4'), q.astype('u2'), np.stack([ao, np.full_like(ao, layer), np.full_like(ao, dye), np.zeros_like(ao)], 1).astype('u1'), J.astype('u1'), w.astype('u1'))): c.append(x)
        idx.append(I + base); base += len(v); at += len(I)
    wear[k] = [start, at - start]
with open(os.path.join(OUT, 'buttonfolk.bin'), 'wb') as f: [f.write(np.concatenate(c).tobytes()) for c in cols]; f.write(np.concatenate(idx).astype('u4').tobytes())
json.dump(dict(corners=base, index=at, wear=wear, kit=dict(bones=bones, arm=ARM, leg=LEG, seg=SEG, styles=styles, uv=UV, dyes=DYES, layers=LAYERS, legEnd={s: styles['legs'][0][s]['end'] for s in 'LR'})), open(os.path.join(OUT, 'buttonfolk.json'), 'w'))
for n in LAYERS:
    for e in ('', '_N'): open(os.path.join(OUT, n + e + '.png'), 'wb').write(pictures[n + e])
print(len(bones), 'bones', base, 'corners', at // 3, 'triangles', {k: v[1] // 3 for k, v in wear.items()})
