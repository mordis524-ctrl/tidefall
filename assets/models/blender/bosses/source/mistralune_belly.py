# MISTRALUNE'S BELLY (the owner, Dec 29: "it almost looks like he has testicles"): his trunk had a round lump of its own under each hip and shoulder. When a leg swings away, the lumps hung out below his belly.
# Lifts the underside of the trunk to one smooth line from the ribs up to the flanks. Legs, paint, bones and moves stay as they are. Works on the finished file, in place, last of all:
#   python3 mistralune_belly.py ../mistralune_near.glb      (and ../mistralune.glb, the older body)
import json, struct, sys
import numpy as np
f = sys.argv[1]; b = bytearray(open(f, 'rb').read()); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); base = 28 + n; done = 0
LINE = ((-1.3, 1.62), (-1.15, 1.42), (-.85, 1.28), (-.55, 1.20), (-.25, 1.15), (0, 1.13), (.25, 1.12), (.55, 1.12), (.85, 1.16), (1.1, 1.30))          # (along his body, tail first; how low the trunk may hang), meters on the model
if g['asset'].get('extras', {}).get('belly'): sys.exit('already smooth')
TYPE = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4', 5122: '<i2', 5120: 'i1'}
def view(i, c): a = g['accessors'][i]; t = TYPE[a['componentType']]; v = g['bufferViews'][a['bufferView']]; return np.ndarray((a['count'], c), t, b, base + v.get('byteOffset', 0) + a.get('byteOffset', 0), (v.get('byteStride') or np.dtype(t).itemsize * c, np.dtype(t).itemsize))
names = [g['nodes'][j]['name'] for j in g['skins'][0]['joints']]; A = g['meshes'][0]['primitives'][0]['attributes']; P, N, J, W = view(A['POSITION'], 3), view(A['NORMAL'], 3), view(A['JOINTS_0'], 4), view(A['WEIGHTS_0'], 4); I = view(g['meshes'][0]['primitives'][0]['indices'], 1).reshape(-1, 3)
full = W[0].astype(float).sum(); legs = sum(W[:, k] * np.isin(np.array(names)[J[:, k]], [x for x in names if x[:2] in ('hu', 'hl', 'hf', 'fu', 'fl', 'ff')]) for k in range(4)) / full; trunk = legs < .5
z, y = zip(*LINE); low = np.interp(P[:, 2], z, y); under = trunk & (P[:, 1] < low + .10) & (P[:, 2] < 1.0) & (P[:, 2] > -1.5); d = low[under] + .10 - P[under, 1]          # a soft floor: what was far below it ends just under it
fade = np.clip((1.0 - P[under, 2]) / .2, 0, 1); up = d - .10 * (1 - np.exp(-d / .10)); P[under, 1] += up * fade; done = int((up * fade > .002).sum())
# new normals where it moved
u, inv = np.unique(np.round(P, 4), axis=0, return_inverse=True); inv = inv.ravel(); T = inv[I]; fn = np.cross(u[T[:, 1]] - u[T[:, 0]], u[T[:, 2]] - u[T[:, 0]]); vn = np.zeros_like(u, float)
for k in range(3): np.add.at(vn, T[:, k], fn)
vn /= np.linalg.norm(vn, axis=1, keepdims=True) + 1e-12; N[under] = vn[inv][under] * (1 if N.dtype.kind == 'f' else np.iinfo(N.dtype).max)
a = g['accessors'][A['POSITION']]; a['min'], a['max'] = P.min(0).tolist(), P.max(0).tolist(); g['asset'].setdefault('extras', {})['belly'] = True
j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); rest = bytes(b[20 + n:]); out = b'glTF' + struct.pack('<II', 2, 20 + len(j) + len(rest)) + struct.pack('<I', len(j)) + b'JSON' + j + rest; open(f, 'wb').write(out); print('lifted', done, 'corners, most', round(float((up * fade).max()), 3), 'm')
