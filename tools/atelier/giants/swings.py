# THE PLAIN SWINGS of Halfstorm's two bosses (switch `giantSwings`): writes new clips into their finished GLB files and touches nothing else in them.
#   python3 -I tools/atelier/giants/swings.py            writes both files (running it again replaces the clips)
#   python3 -I tools/atelier/giants/swings.py look       only prints where the antlers go, second by second
# Mistralune: `sweep`, he bows until his antlers are at the grass and draws them across in front of him, and `sweep_back`, the same from the other side.
# Brasscap:   `attack` (his old claw swipe, nobody had ever used it) and `attack_back`, the other claw.
# Both rigs: every bone rests unturned, x = his left, -y = forward, z = up. So turning a clip into its mirror image is only a matter of signs.
import json, struct, sys, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, '../../../assets/models/blender/bosses/')
FPS = 24; R = np.radians
TYPES = {5126: ('f4', 1), 5122: ('i2', 32767), 5120: ('i1', 127), 5121: ('u1', 255), 5123: ('u2', 65535)}; WIDTH = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

class Glb:
    def __init__(s, path):
        d = open(path, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; s.path = path; s.j = json.loads(d[20:20 + n]); s.bin = bytearray(d[28 + n:28 + n + s.j['buffers'][0]['byteLength']]); s.nodes = s.j['nodes']
        s.id = {x.get('name'): i for i, x in enumerate(s.nodes)}; s.up = {c: i for i, x in enumerate(s.nodes) for c in x.get('children', [])}
    def read(s, i, raw=False):
        a = s.j['accessors'][i]
        if 'bufferView' not in a: return np.zeros((a['count'], WIDTH[a['type']]))
        v = s.j['bufferViews'][a['bufferView']]; t, one = TYPES[a['componentType']]; w = WIDTH[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); size = np.dtype(t).itemsize * w; step = v.get('byteStride') or size
        q = np.array([np.frombuffer(s.bin, '<' + t, w, o + k * step) for k in range(a['count'])]); return q if raw or not a.get('normalized') else np.maximum(q / one, -1)
    def clip(s, name): return next((a for a in s.j['animations'] if a['name'] == name), None)
    def drop(s, names): s.j['animations'] = [a for a in s.j['animations'] if a['name'] not in names]
    def put(s, arr, kind):
        while len(s.bin) % 4: s.bin.append(0)
        raw = np.asarray(arr, '<f4').tobytes(); s.j['bufferViews'].append({'buffer': 0, 'byteOffset': len(s.bin), 'byteLength': len(raw)}); s.bin += raw
        a = {'bufferView': len(s.j['bufferViews']) - 1, 'componentType': 5126, 'count': len(arr), 'type': kind}
        if kind == 'SCALAR': a['min'] = [float(np.min(arr))]; a['max'] = [float(np.max(arr))]
        s.j['accessors'].append(a); return len(s.j['accessors']) - 1
    def add(s, name, tracks):   # tracks: {(bone, path): (seconds, values)}
        A = {'name': name, 'channels': [], 'samplers': []}; times = {}
        for (bone, path), (t, v) in tracks.items():
            key = np.asarray(t, '<f4').tobytes(); times.setdefault(key, None)
            if times[key] is None: times[key] = s.put(np.asarray(t).reshape(-1), 'SCALAR')
            A['samplers'].append({'input': times[key], 'output': s.put(v, 'VEC4' if path == 'rotation' else 'VEC3'), 'interpolation': 'LINEAR'}); A['channels'].append({'sampler': len(A['samplers']) - 1, 'target': {'node': s.id[bone], 'path': path}})
        s.j['animations'].append(A)
    def tracks(s, name):
        a = s.clip(name); return {(s.nodes[c['target']['node']]['name'], c['target']['path']): (s.read(a['samplers'][c['sampler']]['input']).reshape(-1), s.read(a['samplers'][c['sampler']]['output'])) for c in a['channels']}
    def tidy(s):   # throws away data nothing points at any more, so writing twice doesn't make the file bigger
        used = set(); J = s.j
        for m in J['meshes']:
            for p in m['primitives']: used |= set(p['attributes'].values()) | ({p['indices']} if 'indices' in p else set()) | {x for t in p.get('targets', []) for x in t.values()}
        for k in J.get('skins', []): used.add(k['inverseBindMatrices'])
        for a in J['animations']:
            for q in a['samplers']: used |= {q['input'], q['output']}
        keep = sorted(used); acc = {o: n for n, o in enumerate(keep)}; J['accessors'] = [J['accessors'][o] for o in keep]
        for m in J['meshes']:
            for p in m['primitives']:
                p['attributes'] = {k: acc[v] for k, v in p['attributes'].items()}
                if 'indices' in p: p['indices'] = acc[p['indices']]
                for t in p.get('targets', []):
                    for k in t: t[k] = acc[t[k]]
        for k in J.get('skins', []): k['inverseBindMatrices'] = acc[k['inverseBindMatrices']]
        for a in J['animations']:
            for q in a['samplers']: q['input'], q['output'] = acc[q['input']], acc[q['output']]
        views = sorted({a['bufferView'] for a in J['accessors'] if 'bufferView' in a} | {i['bufferView'] for i in J.get('images', []) if 'bufferView' in i}); new = {o: n for n, o in enumerate(views)}; out = bytearray(); V = []
        for o in views:
            v = dict(J['bufferViews'][o]); a = v.get('byteOffset', 0)
            while len(out) % 4: out.append(0)
            v['byteOffset'] = len(out); out += s.bin[a:a + v['byteLength']]; V.append(v)
        J['bufferViews'] = V; s.bin = out
        for a in J['accessors']:
            if 'bufferView' in a: a['bufferView'] = new[a['bufferView']]
        for i in J.get('images', []):
            if 'bufferView' in i: i['bufferView'] = new[i['bufferView']]
    def save(s):
        s.tidy()
        while len(s.bin) % 4: s.bin.append(0)
        s.j['buffers'][0]['byteLength'] = len(s.bin); t = json.dumps(s.j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
        open(s.path, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(s.bin)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(s.bin), b'BIN\0') + bytes(s.bin))

def other(n): return n[:-1] + {'L': 'R', 'R': 'L'}[n[-1]] if n[-1] in 'LR' else n
def mirrored(tracks): return {(other(b), p): (t, v if p == 'scale' else v * ([1, -1, -1, 1] if p == 'rotation' else [-1, 1, 1])) for (b, p), (t, v) in tracks.items()}

# ---------- small geometry ----------
def rot(x=0, y=0, z=0):   # degrees; z last, so it is a turn of the whole neck to the side
    a, b, c = R(x), R(y), R(z); X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]]); Z = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]]); return Z @ Y @ X
def quat(m):
    w = np.sqrt(max(0, 1 + m[0, 0] + m[1, 1] + m[2, 2])) / 2; x = np.sqrt(max(0, 1 + m[0, 0] - m[1, 1] - m[2, 2])) / 2; y = np.sqrt(max(0, 1 - m[0, 0] + m[1, 1] - m[2, 2])) / 2; z = np.sqrt(max(0, 1 - m[0, 0] - m[1, 1] + m[2, 2])) / 2
    return np.array([np.copysign(x, m[2, 1] - m[1, 2]), np.copysign(y, m[0, 2] - m[2, 0]), np.copysign(z, m[1, 0] - m[0, 1]), w])
def between(a, b):   # the shortest turn from a to b
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def key(t, *ks):          # a smooth line through all of (second, value), which rests at both ends
    T = [k[0] for k in ks]; V = [np.array(k[1], float) for k in ks]
    if t <= T[0]: return V[0]
    if t >= T[-1]: return V[-1]
    i = next(i for i in range(len(T) - 1) if t <= T[i + 1]); D = lambda j: np.zeros_like(V[0]) if j in (0, len(T) - 1) else np.where((V[j] - V[j - 1]) * (V[j + 1] - V[j]) > 0, (V[j + 1] - V[j - 1]) / (T[j + 1] - T[j - 1]), 0)
    h = T[i + 1] - T[i]; u = (t - T[i]) / h; return (2 * u**3 - 3 * u**2 + 1) * V[i] + (u**3 - 2 * u**2 + u) * h * D(i) + (3 * u**2 - 2 * u**3) * V[i + 1] + (u**3 - u**2) * h * D(i + 1)

# ---------- Mistralune ----------
SWEEP, HIT = 2.5, 1.2     # seconds: the whole clip, and the moment the antlers pass straight in front of him
def sweep(g):
    N = g.nodes; T0 = {n: np.array(N[i].get('translation', [0, 0, 0]), float) for n, i in g.id.items()}; par = lambda n: N[g.up[g.id[n]]]['name']
    bones = [n for n in g.id if n not in ('Rig', 'mistralune', None)]; order = []
    def visit(n): order.append(n); [visit(N[c]['name']) for c in N[g.id[n]].get('children', [])]
    visit('body'); rest = {}
    for n in order: rest[n] = T0[n] + (rest[par(n)] if n != 'body' else 0)
    frames = []
    for f in range(int(SWEEP * FPS) + 1):
        t = f / FPS; Q = {n: np.eye(3) for n in order}; L = {}
        low = key(t, (0, 0), (.55, .06), (.80, -.05), (1.04, -.44), (HIT, -.50), (1.42, -.46), (1.9, -.14), (SWEEP, 0)); fwd = key(t, (0, 0), (.6, .14), (1.04, -.10), (HIT, -.16), (1.42, -.12), (2.0, 0), (SWEEP, 0))
        L['body'] = np.array([key(t, (0, 0), (.6, .07), (1.04, .05), (1.42, -.08), (SWEEP, 0)), fwd, low]); side = lambda a, b: key(t, (0, 0), (.62, a), (.86, a * 1.04), (HIT, 0), (1.42, -b), (1.62, -b * 1.05), (SWEEP, 0))
        Q['body'] = rot(key(t, (0, 0), (.6, -5), (1.04, 9), (HIT, 11), (1.42, 10), (2.0, 3), (SWEEP, 0)), key(t, (0, 0), (.7, -3), (HIT, 0), (1.45, 3), (SWEEP, 0)), side(9, 9)); Q['chest'] = rot(key(t, (0, 0), (.6, -4), (1.04, 9), (HIT, 10), (1.42, 9), (SWEEP, 0)), 0, side(11, 11))
        Q['neck1'] = rot(key(t, (0, 0), (.62, -12), (.80, 6), (1.04, 44), (HIT, 48), (1.42, 45), (1.9, 12), (SWEEP, 0)), 0, side(34, 36))
        Q['neck2'] = rot(key(t, (0, 0), (.62, -8), (.80, 4), (1.04, 27), (HIT, 30), (1.42, 27), (1.9, 8), (SWEEP, 0)), 0, side(12, 10)); Q['head'] = rot(key(t, (0, 0), (.62, 10), (1.04, 14), (HIT, 14), (1.42, 14), (1.9, 6), (SWEEP, 0)), key(t, (0, 0), (.62, -10), (HIT, 0), (1.42, 10), (SWEEP, 0)), side(6, 6))
        lag = lambda *k: key(t - .07, *k); drag = lag((0, 0), (.6, 8), (1.0, -4), (1.3, -20), (1.7, 10), (SWEEP - .1, 0))
        Q['tail1'] = rot(-6 * np.sin(np.pi * t / SWEEP), 0, -side(16, 16)); Q['tail2'] = rot(0, 0, -.8 * side(16, 16)); Q['beard'] = rot(-key(t, (0, 0), (.7, 0), (HIT, 58), (1.42, 54), (2.0, 10), (SWEEP, 0)), drag, 0); Q['jaw'] = rot(key(t, (0, 0), (.7, 2), (1.1, 12), (1.42, 10), (SWEEP, 0)))
        for k, s in (('earL', 1), ('earR', -1)): Q[k] = rot(0, 0, -s * key(t, (0, 0), (.7, 26), (1.4, 34), (SWEEP, 0)))
        for k, w in (('mane_a', .9), ('mane_b', .8), ('mane_c', .55), ('mane_d', .3)): Q[k] = rot(-w * key(t, (0, 0), (.62, -10), (.8, 0), (1.04, 26), (HIT, 38), (1.42, 44), (1.9, 12), (SWEEP, 0)), 0, -w * .5 * drag)   # the mane lies back when his neck goes down
        L['moon'] = T0['moon'] + np.array([0, key(t, (0, 0), (.6, .05), (HIT, -.10), (1.6, .04), (SWEEP, 0)), 0]); Q['orbit'] = rot(0, 0, 0); spin = R(240 * t / SWEEP); Q['orbit'] = np.array([[np.cos(spin), 0, np.sin(spin)], [0, 1, 0], [-np.sin(spin), 0, np.cos(spin)]])
        # legs: the hooves stay where they stand, the front ones set wide for the bow
        W, P = {}, {}
        def go(n):
            p = par(n) if n != 'body' else None; l = L.get(n, T0[n]) if n != 'body' else T0['body'] + L['body']; W[n] = (W[p] if p else np.eye(3)) @ Q[n]; P[n] = l if not p else P[p] + W[p] @ l
        for n in order:
            if n[:2] not in ('fu', 'fl', 'ff', 'hu', 'hl', 'hf'): go(n)
        for a in ('f', 'h'):
            for k, s in (('L', 1), ('R', -1)):
                u, l, h = a + 'u' + k, a + 'l' + k, a + 'f' + k; hoof = rest[h].copy(); A = P[par(u)] + W[par(u)] @ T0[u]
                if a == 'f': st = key(t - (.08 if k == 'L' else 0), (0, 0), (.45, 0), (.80, 1), (1.75, 1), (2.2, 0), (SWEEP, 0)); lift = np.sin(np.pi * np.clip((t - (.08 if k == 'L' else 0) - .45) / .35, 0, 1)) + np.sin(np.pi * np.clip((t - (.08 if k == 'L' else 0) - 1.75) / .45, 0, 1)); hoof += [s * .16 * st, -.10 * st, .16 * lift]
                L1, L2 = np.linalg.norm(T0[l]), np.linalg.norm(T0[h]); d = hoof - A; D = np.clip(np.linalg.norm(d), abs(L1 - L2) + .02, L1 + L2 - .004); n_ = d / np.linalg.norm(d); hoof = A + n_ * D; c = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)
                pole = np.array([s * .3, -1, .05]) if a == 'f' else np.array([s * .2, 1, .1]); pole = pole - n_ * (pole @ n_); pole /= np.linalg.norm(pole); K = A + n_ * L1 * c + pole * L1 * np.sqrt(max(0, 1 - c * c))
                P[u], P[l], P[h] = A, K, hoof; W[u] = between(T0[l], K - A); W[l] = between(T0[h], hoof - K); W[h] = np.eye(3)
                Q[u] = W[par(u)].T @ W[u]; Q[l] = W[u].T @ W[l]; Q[h] = W[l].T
        frames.append((t, {n: quat(Q[n]) for n in order}, {'body': T0['body'] + L['body'], 'moon': L['moon']}, W, P))
    ts = np.array([f[0] for f in frames]); tr = {}
    for n in order:
        q = np.array([f[1][n] for f in frames])
        for i in range(1, len(q)):
            if q[i] @ q[i - 1] < 0: q[i] *= -1
        if n in ('halo',) : continue
        tr[(n, 'rotation')] = (ts, q)
    for n in ('body', 'moon'): tr[(n, 'translation')] = (ts, np.array([f[2][n] for f in frames]))
    return tr, frames, rest

def look(g, frames, rest):   # where his head with the antlers is: across, forward, and how high the lowest point is (his own size, 1 = 2.46 m on Halfstorm)
    p = g.j['meshes'][0]['primitives']; pts = np.concatenate([g.read(q['attributes']['POSITION']) for q in p]); jo = np.concatenate([g.read(q['attributes']['JOINTS_0'], True) for q in p]); we = np.concatenate([g.read(q['attributes']['WEIGHTS_0']) for q in p]); names = [g.nodes[i]['name'] for i in g.j['skins'][0]['joints']]
    top = jo[np.arange(len(jo)), we.argmax(1)]; own = np.array([names[i] for i in top]); print('box', pts.min(0).round(2), pts.max(0).round(2)); up = pts if pts[:, 2].max() > 4 else np.stack([pts[:, 0], -pts[:, 2], pts[:, 1]], 1)
    for t, _, _, W, P in frames[::2]:
        o = []
        for n in ('head', 'moon', 'jaw', 'beard', 'ffL', 'ffR', 'hfL'):
            v = up[own == n]
            if len(v): q = (v - rest[n]) @ W[n].T + P[n]; a = q[-q[:, 1] > np.quantile(-q[:, 1], .9)] if n == 'head' else q; o.append(f'{n} x {a[:, 0].mean():.2f} front {-q[:, 1].min():.2f} low {q[:, 2].min():.2f}')
        print(f'{t:.2f}', ' | '.join(o))

if __name__ == '__main__':
    g = Glb(B + 'mistralune_near.glb'); g.drop(['sweep', 'sweep_back']); tr, frames, rest = sweep(g)
    if 'look' in sys.argv: look(g, frames, rest); sys.exit()
    for f in ('mistralune_near', 'mistralune'): g = Glb(B + f + '.glb'); g.drop(['sweep', 'sweep_back']); tr = sweep(g)[0]; g.add('sweep', tr); g.add('sweep_back', mirrored(tr)); g.save(); print(f, os.path.getsize(g.path))
    g = Glb(B + 'brasscap.glb'); g.drop(['attack_back']); g.add('attack_back', mirrored(g.tracks('attack'))); g.save(); print('brasscap', os.path.getsize(g.path))
