"""THE BIG ROCK CRAB: ChatGPT's sculpt -> the game's file. python3 build.py <RockCrab.blend from the branch originals, bosses/rockcrab/> <out.glb>   (pip install bpy numpy scipy pillow)
shape.py = no soft spot, the crack, two stones that can break off. rig.py = bones. moves.py = every move. view.py = pictures of poses."""
import io, json, struct, sys, os
import numpy as np, bpy
from PIL import Image
from scipy.spatial.transform import Rotation as Ro
from view import load
from rig import NAMES, PAR, WEARS, A
import moves
C = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)      # Blender -> game: y up, he faces +z
def quats(m): q = Ro.from_matrix(np.asarray(m)).as_quat(); [q.__setitem__(i, -q[i]) for i in range(1, len(q)) if q[i] @ q[i - 1] < 0]; return q
def thin(v, tol):                          # keep only the keys a straight line cannot rebuild
    n = len(v); keep = np.zeros(n, bool); keep[[0, n - 1]] = True; st = [(0, n - 1)]
    while st:
        a, b = st.pop()
        if b - a < 2: continue
        t = (np.arange(a + 1, b) - a)[:, None] / (b - a); e = np.abs(v[a + 1:b] - (v[a] * (1 - t) + v[b] * t)).max(1); i = e.argmax()
        if e[i] > tol: k = a + 1 + i; keep[k] = True; st += [(a, k), (k, b)]
    return np.nonzero(keep)[0]
class Glb:
    def __init__(s): s.data = bytearray(); s.tc = {}; s.doc = dict(asset=dict(version='2.0', generator='Tidefall tools/atelier/rockcrab'), bufferViews=[], accessors=[], extensionsUsed=['EXT_texture_webp'], extensionsRequired=['EXT_texture_webp'], animations=[])
    def view(s, b): s.data.extend(bytes(-len(s.data) % 4)); o = len(s.data); s.data.extend(b); s.doc['bufferViews'].append(dict(buffer=0, byteOffset=o, byteLength=len(b))); return len(s.doc['bufferViews']) - 1
    def acc(s, a, kind, dt='<f4', bounds=False, norm=False):
        a = np.asarray(a).astype(dt); f = dict(bufferView=s.view(a.tobytes()), count=len(a), type=kind, componentType={'<f4': 5126, '<u2': 5123, 'u1': 5121, '<i2': 5122}[dt])
        if norm: f['normalized'] = True
        if bounds: f.update(min=np.atleast_1d(a.min(0)).tolist(), max=np.atleast_1d(a.max(0)).tolist())
        s.doc['accessors'].append(f); return len(s.doc['accessors']) - 1
    def write(s, path):
        s.data.extend(bytes(-len(s.data) % 4)); s.doc['buffers'] = [dict(byteLength=len(s.data))]; js = json.dumps(s.doc, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
        open(path, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(s.data)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(s.data), b'BIN\0') + bytes(s.data))
def arrays(out):
    P, N, U, B, T = [], [], [], [], []; n0 = 0
    for k, o in out.items():
        me = o.data; me.calc_loop_triangles(); vi = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
        nn = np.array([c.vector[:] for c in me.corner_normals]); uv = np.empty(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); t = np.array([x.loops[:] for x in me.loop_triangles])
        P.append(co[vi]); N.append(nn); U.append(uv * [1, -1] + [0, 1]); B.append(np.full(len(vi), NAMES.index(WEARS[k]))); T.append(t + n0); n0 += len(vi)
    P, N, U, B, T = map(np.concatenate, (P, N, U, B, T))
    _, spot = np.unique(np.concatenate([P.round(4), U.round(5), B[:, None]], 1), axis=0, return_inverse=True); spot = spot.ravel(); order = np.argsort(spot, kind='stable'); cuts = np.split(order, np.nonzero(np.diff(spot[order]))[0] + 1)
    for g in cuts:                          # normals of one corner that hardly differ become one (hard edges stay)
        left = list(g)
        while left: a = N[left[0]]; same = [i for i in left if N[i] @ a > .90]; m = N[same].sum(0); N[same] = m / np.linalg.norm(m); left = [i for i in left if i not in same]
    key = np.concatenate([P.round(4), N.round(2), U.round(5), B[:, None]], 1); _, i, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); T = inv.ravel()[T]
    ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); return P[i] @ C.T, N[i] @ C.T, U[i], B[i], T[ok]
def picture(img, size, q):
    w, h = img.size; a = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(a); im = Image.fromarray((np.clip(a.reshape(h, w, 4)[::-1, :, :3], 0, 1) * 255 + .5).astype('u1')).resize((size, size), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return b.getvalue()
def main(src, dst, size=2048):
    out, rig = load(src); p, n, u, b, t = arrays(out); g = Glb(); d = g.doc; pic = picture(bpy.data.images['Tidepool.png'], size, 86); assert len(p) < 65536
    d['images'] = [dict(mimeType='image/webp', bufferView=g.view(pic))]; d['textures'] = [dict(extensions=dict(EXT_texture_webp=dict(source=0)))]; d['materials'] = [dict(name='rockcrab', pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=.9))]
    J = np.zeros((len(p), 4), int); J[:, 0] = b; W = np.zeros((len(p), 4), int); W[:, 0] = 255
    d['meshes'] = [dict(name='rockcrab', primitives=[dict(attributes=dict(POSITION=g.acc(p, 'VEC3', bounds=True), NORMAL=g.acc(n, 'VEC3'), TEXCOORD_0=g.acc(u, 'VEC2'), JOINTS_0=g.acc(J, 'VEC4', 'u1'), WEIGHTS_0=g.acc(W, 'VEC4', 'u1', norm=True)), indices=g.acc(t.reshape(-1, 1), 'SCALAR', '<u2'), material=0)])]
    Q = {k: C @ rig.J[k] for k in NAMES}; ids = {k: i for i, k in enumerate(NAMES)}; nodes = [dict(name=k, translation=(Q[k] - (Q[PAR[k]] if PAR[k] else 0)).tolist()) for k in NAMES]; [nodes[ids[PAR[k]]].setdefault('children', []).append(ids[k]) for k in NAMES if PAR[k]]
    m = len(nodes); nodes += [dict(name='rockcrab', mesh=0, skin=0), dict(name='Rig', children=[0])]; ibm = np.repeat(np.eye(4)[None], len(NAMES), 0); ibm[:, 3, :3] = -np.stack([Q[k] for k in NAMES])
    d.update(nodes=nodes, scenes=[dict(nodes=[m, m + 1])], scene=0, skins=[dict(joints=list(range(len(NAMES))), inverseBindMatrices=g.acc(ibm.reshape(-1, 16), 'MAT4'), skeleton=0)]); info = {}
    for cn, make in moves.ALL.items():
        T, f, about = make(rig); k = int(round(T * moves.FPS)) + 1; times = np.linspace(0, T, k); rot = {q: [] for q in NAMES}; at, sit, miss = [], [], 0
        for x in times: pose, F = f(float(x)); R, L, _ = rig.solve(pose, F); [rot[q].append(C @ L[q] @ C.T) for q in NAMES]; at.append(C @ pose.get('at', A(0, 0, 0))); sit.append(C @ pose.get('sit', A(0, 0, 0))); miss = max(miss, *rig.reach.values())
        an = dict(name=cn, channels=[], samplers=[])
        def chan(q, path, a, kind, tol, dt='<f4'):
            i = thin(a, tol) if np.ptp(a, axis=0).max() > tol else np.array([0, len(a) - 1]); key = (cn, tuple(i))
            if key not in g.tc: g.tc[key] = g.acc(times[i][:, None], 'SCALAR', bounds=True)
            v = a[i]; an['samplers'].append(dict(input=g.tc[key], output=g.acc(np.round(v * 32767) if dt == '<i2' else v, kind, dt, norm=dt == '<i2'))); an['channels'].append(dict(sampler=len(an['samplers']) - 1, target=dict(node=ids[q], path=path)))
        for q in NAMES:
            if q not in ('root', 'chunk1', 'chunk2'): chan(q, 'rotation', quats(rot[q]), 'VEC4', .0025, '<i2')     # the two stones belong to the game: it hides them and throws them
        chan('body', 'translation', np.array(at) + nodes[ids['body']]['translation'], 'VEC3', .003); chan('shell', 'translation', np.array(sit) + nodes[ids['shell']]['translation'], 'VEC3', .003); d['animations'].append(an)
        jump = max(np.degrees(max(Ro.from_matrix(rot[q][i].T @ rot[q][i + 1]).magnitude() for i in range(k - 1))) for q in NAMES if q.startswith('leg')); info[cn] = (round(T, 2), about); print(cn, round(T, 2), about, 'toe misses by', round(miss, 2), 'fastest leg turn per picture', round(jump))
    g.write(dst); print(len(t), 'triangles', len(p), 'corners', len(NAMES), 'bones', len(pic) // 1024, 'KB picture', os.path.getsize(dst) // 1024, 'KB file')
if __name__ == '__main__': main(*sys.argv[1:3])
