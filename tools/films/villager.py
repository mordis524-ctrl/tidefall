"""A villager's file, made readable for the motions tool: unpacked (meshopt), only the pieces he wears, every point where it is when he stands at rest, and without the bone `root` above his hips.
  python3 tools/films/villager.py <body.glb> <out.glb> [piece,piece]          motions.py calls it by itself, with the pieces of motions_wear.json
Needs pip install meshoptimizer."""
import json, struct, sys
import numpy as np
KIND = {5126: '<f4', 5125: '<u4', 5123: '<u2', 5122: '<i2', 5121: 'u1', 5120: 'i1'}; WIDE = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4, MAT4=16)

def packed(path): b = open(path, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; return 'EXT_meshopt_compression' in json.loads(b[20:20 + n]).get('extensionsUsed', [])
def plain(path, out, wear=None):
    import meshoptimizer as M
    b = open(path, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + n]); raw = b[28 + n:]
    def view(i):
        v = j['bufferViews'][i]; x = v.get('extensions', {}).get('EXT_meshopt_compression')
        if not x: return raw[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
        data = raw[x.get('byteOffset', 0):x.get('byteOffset', 0) + x['byteLength']]; assert x.get('filter', 'NONE') == 'NONE', x
        if x['mode'] == 'TRIANGLES': return np.ascontiguousarray(M.decode_index_buffer(x['count'], 4, data)).astype('<u2' if x['byteStride'] == 2 else '<u4').tobytes()
        return np.ascontiguousarray(M.decode_vertex_buffer(x['count'], x['byteStride'], data)).tobytes()
    def get(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; d = np.dtype(KIND[a['componentType']]); w = WIDE[a['type']]; item = d.itemsize * w; step = v.get('byteStride') or item; data = np.frombuffer(view(a['bufferView']), 'u1')
        r = np.lib.stride_tricks.as_strided(data[a.get('byteOffset', 0):], (a['count'], item), (step, 1)); r = np.ascontiguousarray(r).view(d).reshape(a['count'], w)
        return r / np.iinfo(d).max if a.get('normalized') else r
    nodes = j['nodes']; node = next(x for x in nodes if 'skin' in x); sk = j['skins'][node['skin']]; p = j['meshes'][node['mesh']]['primitives'][0]; at = p['attributes']; up = {c: i for i, x in enumerate(nodes) for c in x.get('children', [])}
    def local(x):
        q = np.array(x.get('rotation', [0, 0, 0, 1.]), float); q /= np.linalg.norm(q); a, c, d, w = q; m = np.eye(4); m[:3, :3] = np.array([[1 - 2 * (c * c + d * d), 2 * (a * c - d * w), 2 * (a * d + c * w)], [2 * (a * c + d * w), 1 - 2 * (a * a + d * d), 2 * (c * d - a * w)], [2 * (a * d - c * w), 2 * (c * d + a * w), 1 - 2 * (a * a + c * c)]]) * np.array(x.get('scale', [1, 1, 1.])); m[:3, 3] = x.get('translation', [0, 0, 0]); return m
    def world(i): return (world(up[i]) if i in up else np.eye(4)) @ local(nodes[i])
    W = np.stack([world(i) for i in sk['joints']]); ibm = get(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); V, J, K, T = get(at['POSITION']), get(at['JOINTS_0']).astype(int), get(at['WEIGHTS_0']).astype(float), get(p['indices']).astype(int).ravel()
    K /= K.sum(1, keepdims=True); R = W @ ibm; v4 = np.c_[V, np.ones(len(V))]; rest = sum(K[:, i, None] * np.einsum('nij,nj->ni', R[J[:, i]], v4)[:, :3] for i in range(4))
    pieces = (node.get('extras') or {}).get('wear')
    if wear and pieces: T = np.concatenate([T[pieces[w][0]:sum(pieces[w])] for w in wear])
    used, T = np.unique(T, return_inverse=True); rest, J, K = rest[used], J[used], K[used]
    keep = [i for i, n_ in enumerate(sk['joints']) if nodes[n_]['name'] != 'root']; num = np.full(len(sk['joints']), -1); num[keep] = range(len(keep)); hips = [i for i, n_ in enumerate(sk['joints']) if nodes[n_]['name'] == 'pelvis'][0]; num[num < 0] = num[hips]          # what hung on `root` hangs on the hips
    J = num[J]; inv = np.linalg.inv(W[keep]); data, views, acc = bytearray(), [], []
    def add(a, comp, kind):
        while len(data) % 4: data.append(0)
        views.append(dict(buffer=0, byteOffset=len(data), byteLength=a.nbytes)); data.extend(a.tobytes()); acc.append(dict(bufferView=len(views) - 1, componentType=comp, count=len(a), type=kind)); return len(acc) - 1
    prim = dict(attributes=dict(POSITION=add(rest.astype('<f4'), 5126, 'VEC3'), JOINTS_0=add(J.astype('<u2'), 5123, 'VEC4'), WEIGHTS_0=add(K.astype('<f4'), 5126, 'VEC4')), indices=add(T.astype('<u4'), 5125, 'SCALAR'))
    bones = [{k: v for k, v in x.items() if k not in ('mesh', 'skin', 'extras', 'extensions')} for x in nodes]; bones[nodes.index(node)].update(mesh=0, skin=0)
    o = dict(asset=dict(version='2.0'), scene=0, scenes=j['scenes'], nodes=bones, meshes=[dict(primitives=[prim])], skins=[dict(joints=[sk['joints'][i] for i in keep], inverseBindMatrices=add(inv.transpose(0, 2, 1).reshape(-1, 16).astype('<f4'), 5126, 'MAT4'))], accessors=acc, bufferViews=views)
    while len(data) % 4: data.append(0)
    o['buffers'] = [dict(byteLength=len(data))]; t = json.dumps(o, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
    open(out, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(data)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(data), b'BIN\0') + bytes(data)); print('  ', path, len(rest), 'points, rest pose moved by', round(float(np.abs(np.linalg.norm(R[keep][:, :3, :3], axis=1) - np.linalg.norm(R[keep][0, :3, :3], axis=0)).max()), 5), 'tall', round(float(np.ptp(rest[:, 1])), 3))
if __name__ == '__main__': plain(sys.argv[1], sys.argv[2], sys.argv[3].split(',') if len(sys.argv) > 3 else None)
