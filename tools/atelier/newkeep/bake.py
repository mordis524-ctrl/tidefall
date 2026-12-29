# The light inside the new Drowned Keep, worked out once and kept in every corner of the stones: daylight through the broken tower, the sun's beam, the Captain's window, fires, cold light off the water,
# and what the walls hand on to each other. Colors and strengths: LIGHT below. Rays: embreex (pip install embreex). Called by build.py.
import numpy as np, json, os, subprocess, math, time
from embreex import rtcore_scene as rtcs; from embreex.mesh_construction import TriangleMesh
from plan import S, SX, SZ, R, BOT, BY, LIST, SLOTS, KEEPDIR
OUT = os.path.abspath(os.path.join(KEEPDIR, '../../../assets/models/blender/newkeep'))
hx = lambda h: (np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255) ** 2.2
LIGHT = dict(sky=hx('#e2e4ee') * .8, sun=hx('#ffd3a0') * .8, sunAt=(248, 43), window=hx('#bfe4ff') * 3.4, fire=hx('#ffa558') * 4.2, water=hx('#4fd6d8') * .62,
             high=hx('#c8c8d6') * .34, mid=hx('#a4a9c8') * .36, low=hx('#6a9ab8') * .42)          # the last three: what is left in the darkest corner, by depth, so that a blow can always be read
PANE = dict(deep=hx('#7ff0e2') * 2.6, day=hx('#ffe2b0') * 2.6, dusk=hx('#ffa565') * 8.5, abyss=hx('#5fe6e0') * 4.6)          # dusk, abyss: the windows of KEEPDRESS, above and below the sea
def palette():
    js = f"import('file://{os.path.abspath(os.path.join(KEEPDIR, '../../../js/data/land/newvale/buildings.js'))}').then(m=>console.log(JSON.stringify({{...m.TINTS,...m.KEEP.tints}})))"; T = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js])); return np.array([hx(T[s]) for s in SLOTS])
def fib(n, turn=0): i = np.arange(n) + .5; y = 1 - i / n; a = i * 2.399963 + turn; r = np.sqrt(1 - y * y); return np.stack([np.cos(a) * r, y, np.sin(a) * r], 1)          # directions over a half ball around +y
def basis(N):
    a = np.where(np.abs(N[:, 1:2]) < .9, np.array([[0, 1, 0.]]), np.array([[1, 0, 0.]])); T = np.cross(a, N); T /= np.maximum(1e-9, np.linalg.norm(T, axis=1, keepdims=True)); return T, np.cross(N, T)

def run(kits, want, fast=False, things_file='things.json'):
    t0 = time.time(); PAL = palette(); P, N, C, TRI, KIT, FACE = [], [], [], [], [], []; base = 0
    for kn, (name, k) in enumerate(kits.items()):
        P.append(np.array([tuple(p) for p in k.P], np.float32)); N.append(np.array([tuple(n) for n in k.N], np.float32)); C.append(np.array(k.C, np.float32))
        for fi, f in enumerate(k.F):
            for i in range(1, len(f) - 1): TRI.append((f[0] + base, f[i] + base, f[i + 1] + base)); KIT.append(kn); FACE.append(fi)
        base += len(k.P)
    P, N, C = np.concatenate(P), np.concatenate(N), np.concatenate(C); TRI, KIT, FACE = np.array(TRI), np.array(KIT), np.array(FACE); N /= np.maximum(1e-6, np.linalg.norm(N, axis=1, keepdims=True))
    scene = rtcs.EmbreeScene(); mesh = TriangleMesh(scene, P[TRI].astype(np.float32)); slot = np.clip((C[:, 1] * 255 / 8).astype(int), 0, len(SLOTS) - 1)
    def far(O, D, most=1e5):
        out = np.empty(len(O), np.float32); B = 2_000_000
        for i in range(0, len(O), B): out[i:i + B] = scene.run(O[i:i + B].astype(np.float32), D[i:i + B].astype(np.float32), dists=np.full(len(O[i:i + B]), most, np.float32), query='DISTANCE')
        return out
    # faces that nobody can ever see: from their middle and corners every way out ends after a hand's width
    a, b, c = P[TRI[:, 0]], P[TRI[:, 1]], P[TRI[:, 2]]; G = np.cross(b - a, c - a); area = np.linalg.norm(G, axis=1) / 2; ok = area > 1e-6; G /= np.maximum(1e-9, 2 * area[:, None]); D0 = fib(14); T, B = basis(G); seen = np.zeros(len(TRI), bool)
    for w in ((1 / 3, 1 / 3, 1 / 3), (.8, .1, .1), (.1, .8, .1), (.1, .1, .8), (.45, .45, .1), (.1, .45, .45), (.45, .1, .45)):
        o = a * w[0] + b * w[1] + c * w[2] + G * .012
        for d in D0:
            todo = np.nonzero(ok & ~seen)[0]
            if not len(todo): break
            v = T[todo] * d[0] + G[todo] * d[1] + B[todo] * d[2]; seen[todo[far(o[todo], v, 50) > .9]] = True
    print('hidden', int((~seen).sum()), 'of', len(TRI), f'{time.time() - t0:.0f}s', flush=True)
    # one answer for corners that share a place and a direction
    key = np.concatenate([np.round(P / .03), np.round(N * 4)], 1).astype(np.int32); _, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True); back = back.ravel()
    o, n = P[first] + N[first] * .05, N[first]; M = len(first); L = np.zeros((M, 3)); T, B = basis(n); rng = np.random.default_rng(4)
    # slide the eye of a corner a little into its own face, so it doesn't start inside the stone next to it
    acc = np.zeros((len(P), 3)); cnt = np.zeros(len(P)); mid = (a + b + c) / 3
    for i in range(3): np.add.at(acc, TRI[:, i], mid); np.add.at(cnt, TRI[:, i], 1)
    toward = (acc / np.maximum(1, cnt)[:, None] - P); ln = np.linalg.norm(toward, axis=1, keepdims=True); toward = toward / np.maximum(1e-6, ln) * np.minimum(ln * .3, .12); o = o + toward[first]
    ND = 24 if fast else 56; dirs = fib(ND); reach = 3.4; ao = np.zeros(M); wsum = 0
    for d in dirs: v = T * d[0] + n * d[1] + B * d[2]; h = far(o, v, 60); wsum += d[1]; ao += d[1] * np.clip(h / reach, 0, 1) ** .8
    ao /= wsum
    # daylight: the open top as one round lamp
    ns = 12 if fast else 36; top = 59.5
    def lamp(points, down, color, mask):
        I = np.nonzero(mask)[0]
        for q, A in points:
            v = q - o[I]; d2 = (v * v).sum(1); d = np.sqrt(d2); v /= d[:, None]; cos = (v * n[I]).sum(1); cs = -(v @ down); g = np.maximum(0, cos) * np.maximum(0, cs) / d2 * A / math.pi; u = np.nonzero(g > 1e-6)[0]
            if not len(u): continue
            free = far(o[I][u], v[u], 1e4) > d[u] - .1; L[I[u]] += (g[u] * free)[:, None] * color
    pts = [(np.array([SX + math.sqrt((i + .5) / ns) * 17.5 * math.cos(i * 2.4), top, SZ + math.sqrt((i + .5) / ns) * 17.5 * math.sin(i * 2.4)]), math.pi * 17.5 ** 2 / ns) for i in range(ns)]
    inner = (np.hypot(o[:, 0] - SX, o[:, 2] - SZ) < R + 17); lamp(pts, np.array([0, -1., 0]), LIGHT['sky'] * 1.7, inner)
    # the Captain's window
    h = BY['table']['hole']; z0, z1 = h['z']; y0, y1 = h['y']; nn = 3 if fast else 5; pts = [(np.array([h['x'] - 1.0, y0 + (y1 - y0) * (j + .5) / nn, z0 + (z1 - z0) * (i + .5) / nn]), (y1 - y0) * (z1 - z0) / nn ** 2) for i in range(nn) for j in range(nn)]; lamp(pts, np.array([1., 0, 0]), LIGHT['window'] * 2.2, (np.abs(o[:, 0]) < 24) & (np.abs(o[:, 2]) < 24) & (o[:, 1] > .5) & (o[:, 1] < 18))
    # windows with light behind them, and their glass
    for k in kits.values():
        for q, nr, side, w, hh, tone in getattr(k, 'panes', []):
            q, nr, side = (np.array(tuple(v)) for v in (q, nr, side)); pts = [(q + side * w * (i - .5) * .6 + np.array([0, hh * (j - 1) * .3, 0]), w * hh / 6) for i in (0, 1) for j in range(3)]; lamp(pts, nr, PANE[tone] * 1.5, ((o - q) ** 2).sum(1) < 30 ** 2)
    # the sun
    az, el = [v * math.pi / 180 for v in LIGHT['sunAt']]; sd = np.array([math.sin(az) * math.cos(el), math.sin(el), -math.cos(az) * math.cos(el)]); cos = n @ sd; I = np.nonzero((cos > .02) & ((o[:, 1] > 5) & inner | (np.abs(o[:, 0]) < 18.5) & (np.abs(o[:, 2]) < 18.5) & (o[:, 1] > .5) & (o[:, 1] < 18)))[0]; s = np.zeros(len(I))
    for j in range(3): dd = sd + rng.normal(0, .012, 3); dd /= np.linalg.norm(dd); s += far(o[I], np.repeat(dd[None], len(I), 0), 1e4) > 5e3
    L[I] += (cos[I] * s / 3)[:, None] * LIGHT['sun']
    # fires: a few points in each flame, so shadows get soft
    FIRES = [(kn, i, np.array(tuple(p)), size, power) for kn, k in enumerate(kits.values()) for i, p, size, power in k.fires]
    for kn, i, p, size, power in FIRES:
        near = np.nonzero(((o - p) ** 2).sum(1) < (15 * math.sqrt(power)) ** 2)[0]; q = 2 if fast else 4
        for j in range(q):
            f = p + np.array([math.cos(j * 2.4) * size * .22, size * (.35 + .3 * j / q), math.sin(j * 2.4) * size * .22]); v = f - o[near]; d = np.sqrt((v * v).sum(1)); v /= d[:, None]; cos = (v * n[near]).sum(1); g = np.maximum(0, cos * .85 + .15) * (cos > -.05) * power / (d * d + 1.6) * np.clip(1 - (d / (15 * math.sqrt(power))) ** 2, 0, 1); u = np.nonzero(g > 1e-3)[0]
            free = far(o[near][u], v[u], 100) > d[u] - .55 * size; L[near[u]] += (g[u] * free / q)[:, None] * LIGHT['fire']
    # cold light off the water
    wet = np.zeros(M)
    for s in LIST:
        if not s.get('water'): continue
        w = s['y'] + s['water']; bx = s['box'] if s['id'] != 'ropes' else [SX - R - 6, SZ - R - 6, SX + R + 6, SZ + R + 6]; m = (o[:, 0] > bx[0] - 3) & (o[:, 0] < bx[2] + 3) & (o[:, 2] > bx[1] - 3) & (o[:, 2] < bx[3] + 3) & (o[:, 1] > w - 1) & (o[:, 1] < w + 16)
        wet[m] = np.maximum(wet[m], np.exp(-np.maximum(0, o[m, 1] - w) / 3.2) * (.25 + .75 * ao[m]))
        L[m] += (np.exp(-np.maximum(0, o[m, 1] - w) / (6.5 if s['id'] in ('ropes', 'end') else 4)) * (.62 - .38 * n[m, 1]) * (.35 + .65 * ao[m]))[:, None] * LIGHT['water']
    # what the walls hand on
    alb = PAL[slot] * .82; direct = L.copy(); tot = L.copy(); nb = 20 if fast else 44
    def shoot(E):
        VE = E[back]; TE = (VE[TRI] * alb[TRI]).mean(1); out = np.zeros((M, 3)); ws = 0; D = fib(nb, 1.1)
        for d in D:
            v = (T * d[0] + n * d[1] + B * d[2]).astype(np.float32); hit = np.concatenate([scene.run(o[i:i + 2_000_000].astype(np.float32), v[i:i + 2_000_000], query='INTERSECT') for i in range(0, M, 2_000_000)]); ws += d[1]; g = hit >= 0; out[g] += TE[hit[g]] * d[1]
        return out / ws
    e = direct
    for _ in range(1 if fast else 2): e = shoot(np.minimum(e, 3)); tot += e
    y = o[:, 1]; k1 = np.clip((y + 28) / 32, 0, 1)[:, None]; k2 = np.clip((y - 4) / 40, 0, 1)[:, None]; amb = (LIGHT['low'] * (1 - k1) + LIGHT['mid'] * k1) * (1 - k2) + LIGHT['high'] * k2; amb = amb * np.where((np.hypot(o[:, 0] - SX, o[:, 2] - SZ) > R + .8)[:, None], 1.7, 1.0); tot += amb * (ao * (.72 + .28 * n[:, 1]))[:, None]
    g = slot[first] == SLOTS.index('glass'); tot[g] = np.where((P[first][g][:, 0:1] < -5), PANE['day'] * .7, PANE['deep'] * .24)
    if things_file != 'things.json': up = P[first][g]; glow = (.62 + .30 * np.sin(up[:, 0] * 1.9 + up[:, 1] * 1.3) * np.sin(up[:, 2] * 1.7 - up[:, 1] * .9))[:, None]; tot[g] = np.where(up[:, 1:2] > 0, np.where(up[:, 0:1] < -25.5, tot[g], PANE['dusk'] * .27 * glow), np.where(up[:, 1:2] < -5, PANE['abyss'] * .20 * glow, tot[g]))          # KEEPDRESS
    lum = tot.mean(1); print('light', M, 'corners, mean', lum.mean().round(3), 'high', np.percentile(lum, 97).round(2), f'{time.time() - t0:.0f}s', flush=True)
    code = np.clip(np.sqrt(np.clip(tot, 0, 4) / 4) * 255 + .5, 0, 255).astype(np.uint8)[back]; WET = np.clip(wet[back] * 255, 0, 255).astype(np.uint8); C[:, 0] = .45 + .55 * ao[back]; COL = np.clip(C * 255 + .5, 0, 255).astype(np.uint8); COL[:, 1] = (slot * 8 + 4); os.makedirs(OUT, exist_ok=True); base = 0; things = {'fires': [], 'falls': [], 'solid': [], 'pools': []}
    for kn, (name, k) in enumerate(kits.items()):
        parts = k.parts + [(1 << 30, None)]; starts = np.array([p[0] for p in k.parts]); names = [p[1] for p in k.parts]; mine = (KIT == kn) & seen; which = np.searchsorted(starts, FACE, side='right') - 1; UV = np.array([tuple(u)[:2] for u in k.UV], np.float32); G_ = {}
        for i, p in enumerate(names): G_.setdefault(p, []).append(i)
        things['fires'] += [dict(part=names[max(0, int(np.searchsorted(starts, np.searchsorted([f[0] for f in k.F], i, side='right'), side='right') - 1))], at=[round(float(v), 2) for v in p], size=round(s, 2)) for i, p, s, w in k.fires]; things['falls'] += [list(f) for f in k.falls]; things['solid'] += getattr(k, 'solid', []); things.setdefault('puddles', []).extend(getattr(k, 'puddles', [])); things['pools'] += getattr(k, 'pools', [])
        if name in want:
            meshes = []
            for p, ids in G_.items():
                t = TRI[mine & np.isin(which, ids)]
                if not len(t): continue
                idx = t.ravel(); row = np.concatenate([np.round(P[idx] * 500), np.round(N[idx] * 60), np.round(UV[idx - base] * 250), COL[idx], code[idx], WET[idx][:, None]], 1).astype(np.int32); _, f1, bk = np.unique(row, axis=0, return_index=True, return_inverse=True); v = idx[f1]
                L4 = np.concatenate([code[v], WET[v][:, None]], 1); meshes.append((p.replace(':', '_'), P[v], N[v], UV[v - base], COL[v], L4, bk.ravel().astype(np.uint32)))
            glb(name, meshes)
        base += len(k.P)
    json.dump(things, open(os.path.join(OUT, things_file), 'w'), separators=(',', ':'))

def glb(name, meshes):          # a plain .glb with the corners' light as `_LIGHT`, then made small by pack.mjs
    buf = bytearray(); J = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=list(range(len(meshes))))], nodes=[], meshes=[], accessors=[], bufferViews=[], buffers=[])
    def add(a, comp, typ, norm=False, target=34962, box=False):
        b = np.ascontiguousarray(a).tobytes(); J['bufferViews'].append(dict(buffer=0, byteOffset=len(buf), byteLength=len(b), target=target)); buf.extend(b); buf.extend(b'\0' * (-len(buf) % 4)); q = dict(bufferView=len(J['bufferViews']) - 1, componentType=comp, count=len(a), type=typ)
        if norm: q['normalized'] = True
        if box: q['min'] = [float(v) for v in a.min(0)]; q['max'] = [float(v) for v in a.max(0)]
        J['accessors'].append(q); return len(J['accessors']) - 1
    for n, p, no, uv, c, l, i in meshes:
        J['nodes'].append(dict(name=n, mesh=len(J['meshes']))); J['meshes'].append(dict(name=n, primitives=[dict(attributes=dict(POSITION=add(p.astype('<f4'), 5126, 'VEC3', box=True), NORMAL=add(no.astype('<f4'), 5126, 'VEC3'), _WALL=add(np.clip((uv + 128) / 512 * 65535 + .5, 0, 65535).astype('<u2'), 5123, 'VEC2', True), COLOR_0=add(c, 5121, 'VEC4', True), _LIGHT=add(l, 5121, 'VEC4', True)), indices=add(i.astype('<u4').reshape(-1), 5125, 'SCALAR', target=34963))]))
    J['buffers'] = [dict(byteLength=len(buf))]; js = json.dumps(J).encode(); js += b' ' * (-len(js) % 4); raw = f'/tmp/keep_{name}.raw.glb'
    with open(raw, 'wb') as f: f.write(b'glTF' + (2).to_bytes(4, 'little') + (28 + len(js) + len(buf)).to_bytes(4, 'little') + len(js).to_bytes(4, 'little') + b'JSON' + js + len(buf).to_bytes(4, 'little') + b'BIN\0' + bytes(buf))
    subprocess.check_call(['node', os.path.join(KEEPDIR, 'pack.mjs'), raw, os.path.join(OUT, name + '.glb')])
