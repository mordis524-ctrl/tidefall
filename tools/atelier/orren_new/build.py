"""THE NEW ORREN: the owner's raw Meshy body -> the game's files.   RAW=<orren_body.glb from the branch originals> python3 build.py
Weights as colors: rig.py <out.jpg>. The body as it stands: look.py. Poses: view.py (delete /tmp/orren_mesh.pkl after a change of rig, parts or paint). Needs numpy, SciPy, Pillow, numba."""
import io, json, os, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image
HERE = Path(__file__).resolve().parent
from rig import *; import rig
RAWM = load(os.environ['RAW'])
from clips import FPS, NAMES, PAR, P as REST_P, HAND
import moves, paint, parts
OUT = HERE.parents[2] / 'assets/models/blender/bosses'
def quats(m):
    from scipy.spatial.transform import Rotation as Ro; q = Ro.from_matrix(np.asarray(m)).as_quat(); [q.__setitem__(i, -q[i]) for i in range(1, len(q)) if q[i] @ q[i - 1] < 0]; return q
def thin(v, tol):                          # keep only the keys a straight line cannot rebuild
    n = len(v); keep = np.zeros(n, bool); keep[[0, n - 1]] = True; st = [(0, n - 1)]
    while st:
        a, b = st.pop()
        if b - a < 2: continue
        t = (np.arange(a + 1, b) - a)[:, None] / (b - a); e = np.abs(v[a + 1:b] - (v[a] * (1 - t) + v[b] * t)).max(1); i = e.argmax()
        if e[i] > tol: k = a + 1 + i; keep[k] = True; st += [(a, k), (k, b)]
    return np.nonzero(keep)[0]
class Glb:
    def __init__(s): s.data = bytearray(); s.doc = dict(asset=dict(version='2.0', generator='Tidefall tools/atelier/orren_new'), bufferViews=[], accessors=[], meshes=[], materials=[], images=[], textures=[], extensionsUsed=['EXT_texture_webp'], extensionsRequired=['EXT_texture_webp']); s.tc = {}
    def view(s, b): s.data.extend(bytes(-len(s.data) % 4)); o = len(s.data); s.data.extend(b); s.doc['bufferViews'].append(dict(buffer=0, byteOffset=o, byteLength=len(b))); return len(s.doc['bufferViews']) - 1
    def acc(s, a, kind, dt='<f4', bounds=False, norm=False):
        a = np.asarray(a).astype(dt); f = dict(bufferView=s.view(a.tobytes()), count=len(a), type=kind, componentType={'<f4': 5126, '<u2': 5123, 'u1': 5121, '<i2': 5122}[dt])
        if norm: f['normalized'] = True
        if bounds: f.update(min=np.atleast_1d(a.min(0)).tolist(), max=np.atleast_1d(a.max(0)).tolist())
        s.doc['accessors'].append(f); return len(s.doc['accessors']) - 1
    def mesh(s, name, v, n, uv, t, im, size, q, W=None):
        b = io.BytesIO(); im.convert('RGB').resize((size, size), Image.LANCZOS).save(b, 'WEBP', quality=q, method=6); d = s.doc; d['images'].append(dict(mimeType='image/webp', bufferView=s.view(b.getvalue()))); d['textures'].append(dict(extensions=dict(EXT_texture_webp=dict(source=len(d['images']) - 1)))); d['materials'].append(dict(name=name, doubleSided=True, pbrMetallicRoughness=dict(baseColorTexture=dict(index=len(d['textures']) - 1), metallicFactor=0, roughnessFactor=.8)))
        used = np.unique(t); re = np.full(len(v), -1); re[used] = np.arange(len(used)); t = re[t]; v, n, uv = v[used], n[used], uv[used]; n = n / (np.linalg.norm(n, axis=1)[:, None] + 1e-9); at = dict(POSITION=s.acc(v, 'VEC3', bounds=True), NORMAL=s.acc(n, 'VEC3'), TEXCOORD_0=s.acc(uv, 'VEC2'))
        if W is not None: W = W[used]; J = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, J, 1); w /= w.sum(1, keepdims=True); w = np.round(w * 255).astype(int); w[:, 0] += 255 - w.sum(1); J[w == 0] = 0; at.update(JOINTS_0=s.acc(J, 'VEC4', 'u1'), WEIGHTS_0=s.acc(w, 'VEC4', 'u1', norm=True))
        assert len(v) < 65536; d['meshes'].append(dict(name=name, primitives=[dict(attributes=at, indices=s.acc(t.reshape(-1, 1), 'SCALAR', '<u2'), material=len(d['materials']) - 1)])); print(name, len(t), 'triangles', len(b.getvalue()) // 1024, 'KB picture'); return len(d['meshes']) - 1
    def write(s, path):
        s.data.extend(bytes(-len(s.data) % 4)); s.doc['buffers'] = [dict(byteLength=len(s.data))]; js = json.dumps(s.doc, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); open(path, 'wb').write(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(js) + len(s.data), len(js), b'JSON') + js + struct.pack('<I4s', len(s.data), b'BIN\0') + s.data); print(path, os.path.getsize(path) // 1024, 'KB')


def body():
    m = RAWM; k = skin(m); q = parts.cage(k['names']); names, par, P = k['names'], k['par'], k['P']; ids = {n: i for i, n in enumerate(names)}; g = Glb()
    g.mesh('orren', (m['v'] - V(0, F0, 0)) * S, m['n'], m['uv'] % 1, m['t'], paint.paint(m), 2048, 86, k['W']); g.mesh('orren_cage', q['v'], q['n'], q['uv'], q['t'], parts.atlas(), 512, 90, q['W'])
    nodes = [dict(name=n, translation=(P[n] - (P[par[n]] if par[n] else 0)).tolist()) for n in names]; [nodes[ids[par[n]]].setdefault('children', []).append(ids[n]) for n in names if par[n]]
    ibm = np.repeat(np.eye(4)[None], len(names), 0); ibm[:, 3, :3] = -np.stack([P[n] for n in names]); s0 = len(nodes); nodes += [dict(name='orren', mesh=0, skin=0), dict(name='orren_cage', mesh=1, skin=0), dict(name='Rig', children=[0])]
    g.doc.update(nodes=nodes, scenes=[dict(nodes=[s0, s0 + 1, s0 + 2])], scene=0, skins=[dict(joints=list(range(len(names))), inverseBindMatrices=g.acc(ibm.reshape(-1, 16), 'MAT4'), skeleton=0)], animations=[]); g.tc = {}; info = {}
    for cn, f in moves.ALL.items():
        c = f(); an = dict(name=cn, channels=[], samplers=[]); T = np.arange(c['n']) / FPS
        def chan(n, path, a, kind, tol, dt='<f4'):
            idx = thin(a, tol) if np.ptp(a, axis=0).max() > tol else np.array([0]); idx = idx if len(idx) > 1 or n != 'pelvis' else np.array([0, len(a) - 1]); key = tuple(idx)          # the hips always have a last key: a clip is as long as it says
            if key not in g.tc: g.tc[key] = g.acc(T[idx][:, None], 'SCALAR', bounds=True)
            v = a[idx]; an['samplers'].append(dict(input=g.tc[key], output=g.acc(np.round(v * 32767) if dt == '<i2' else v, kind, dt, norm=dt == '<i2'))); an['channels'].append(dict(sampler=len(an['samplers']) - 1, target=dict(node=ids[n], path=path)))
        for n in NAMES: chan(n, 'rotation', quats(c['rot'][n]), 'VEC4', .0022, '<i2')
        chan('pelvis', 'translation', c['hips'], 'VEC3', .004); g.doc['animations'].append(an); info[cn] = round((c['n'] - 1) / FPS, 2)
    print(info); print(len(names), 'bones'); g.write(OUT / 'orren_new.glb')
def swords():
    for (name, w), s in zip(parts.swords().items(), 'RL'):
        g = Glb(); b, e = w['body'], w['glow']; g.mesh('orren_sword', b['v'], b['n'], b['uv'], b['t'], parts.atlas(), 512, 90); g.mesh('orren_sword_light', e['v'], e['n'], e['uv'], e['t'], parts.atlas(), 16, 60); g.doc['materials'][1]['name'] = 'glow_dawn'
        g.doc.update(nodes=[dict(name='orren_sword', mesh=0), dict(name='orren_sword_light', mesh=1)], scenes=[dict(nodes=[0, 1])], scene=0); g.write(OUT / f'orren_new_{name}.glb'); print(name, 'length', round(w['length'], 3), 'grip', round(w['grip'], 4), 'dir', np.round(HAND[s]['d'], 4).tolist(), 'face', np.round(HAND[s]['f'], 4).tolist())
if __name__ == '__main__': body(); swords()
