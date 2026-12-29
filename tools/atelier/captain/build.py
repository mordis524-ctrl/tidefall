"""THE DROWNED CAPTAIN: the owner's raw Meshy body -> the game's files.   RAW=<captain_body.glb from the branch originals> python3 build.py
Look at poses without the game: view.py. Weights as colors: python3 rig.py <out.jpg>. Needs numpy, SciPy, Pillow, OpenCV, numba (RAS=<folder with ras.py>, tools/atelier/captain/ras.py)."""
import io, json, os, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image
HERE = Path(__file__).resolve().parent; os.environ.setdefault('RAS', str(HERE))
from rig import load, crown, skin, V, S, F0, MEDALS, bones, CANDLES
from clips import FPS, NAMES, PAR, AL, D0, E0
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
    def __init__(s): s.data = bytearray(); s.doc = dict(asset=dict(version='2.0', generator='Tidefall tools/atelier/captain'), bufferViews=[], accessors=[], meshes=[], materials=[], images=[], textures=[], extensionsUsed=['EXT_texture_webp'], extensionsRequired=['EXT_texture_webp']); s.tc = {}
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
    m = load(os.environ['RAW']); crown(m); k = skin(m); im = paint.paint(m); q = parts.build(m, k['W'], k['names']); names, par, P = k['names'], k['par'], k['P']; ids = {n: i for i, n in enumerate(names)}; g = Glb()
    keep = ~np.isin(m['part'][m['t'][:, 0]], MEDALS); W = k['W']; g.mesh('captain', (m['v'] - V(0, F0, 0)) * S, m['n'], m['uv'] % 1, m['t'][keep], im, 2048, 86, W); g.mesh('captain_cloth', q['v'], q['n'], q['uv'], q['t'], parts.atlas(), 1024, 88, q['W'])
    nodes = [dict(name=n, translation=(P[n] - (P[par[n]] if par[n] else 0)).tolist()) for n in names]; [nodes[ids[par[n]]].setdefault('children', []).append(ids[n]) for n in names if par[n]]
    # where his flames burn (the tips of the seven wicks, the front one first) and where the anchor's chain leaves his arm
    tips = [];
    for p in (28, 38, 42, 27, 21, 9, 22): c = m['v'][m['part'] == p]; tips.append((c[c[:, 1].argmax()] - V(0, F0, 0)) * S)
    for i, t in enumerate(tips): nodes.append(dict(name=f'flame{i}', translation=(t - P['head']).tolist())); nodes[ids['head']].setdefault('children', []).append(len(nodes) - 1)
    a = P['foreR'] * .52 + P['handR'] * .48 + V(0, -.13, 0); nodes.append(dict(name='chainArm', translation=(a - P['foreR']).tolist())); nodes[ids['foreR']]['children'].append(len(nodes) - 1)
    skin_ = len(nodes); nodes += [dict(name='captain', mesh=0, skin=0), dict(name='captain_cloth', mesh=1, skin=0), dict(name='Rig', children=[0])]; ibm = np.repeat(np.eye(4)[None], len(names), 0); ibm[:, 3, :3] = -np.stack([P[n] for n in names])
    g.doc.update(nodes=nodes, scenes=[dict(nodes=[skin_, skin_ + 1, skin_ + 2])], scene=0, skins=[dict(joints=list(range(len(names))), inverseBindMatrices=g.acc(ibm.reshape(-1, 16), 'MAT4'), skeleton=0)], animations=[]); info = {}
    for cn, f in moves.ALL.items():
        c = f(); an = dict(name=cn, channels=[], samplers=[]); T = np.arange(c['n']) / FPS
        def chan(n, path, a, kind, tol, dt='<f4'):
            idx = thin(a, tol) if np.ptp(a, axis=0).max() > tol else np.array([0]); key = tuple(idx)
            if key not in g.tc: g.tc[key] = g.acc(T[idx][:, None], 'SCALAR', bounds=True)
            v = a[idx]; an['samplers'].append(dict(input=g.tc[key], output=g.acc(np.round(v * 32767) if dt == '<i2' else v, kind, dt, norm=dt == '<i2'))); an['channels'].append(dict(sampler=len(an['samplers']) - 1, target=dict(node=ids[n], path=path)))
        for n in NAMES: chan(n, 'rotation', quats(c['rot'][n]), 'VEC4', .0022, '<i2')
        chan('pelvis', 'translation', c['hips'], 'VEC3', .003); chan('weapon', 'translation', c['slide'], 'VEC3', .003); g.doc['animations'].append(an); info[cn] = round((c['n'] - 1) / FPS, 2)
    for d in g.doc['animations']:           # every clip is as long as it says, whatever its last key is
        pass
    print(info); g.write(OUT / 'captain_new.glb')
def anchor():
    g = Glb(); v, n, t = parts.anchor(); im, v, n, uv, t = parts.anchor_picture(v, n, t); g.mesh('captain_anchor', v, n, uv, t, im, 512, 88); g.doc.update(nodes=[dict(name='captain_anchor', mesh=0)], scenes=[dict(nodes=[0])], scene=0); g.write(OUT / 'captain_new_anchor.glb')
    print('in js/data/newLooks.js: length', AL, 'grip -.16 dir', np.round(D0, 4).tolist(), 'face', np.round(E0, 4).tolist())
def chair():
    g = Glb(); q = parts.chair(); u = q['uv'] * V(1, 1); u[:, 0] = (u[:, 0] - parts.CW) / (1 - parts.CW); im = parts.atlas(); im = im.crop((int(im.width * parts.CW), 0, im.width, im.height)); g.mesh('captain_chair', q['v'], q['n'], u, q['t'], im, 256, 92); g.doc.update(nodes=[dict(name='captain_chair', mesh=0)], scenes=[dict(nodes=[0])], scene=0); g.write(OUT / 'captain_new_chair.glb')
if __name__ == '__main__': body(); anchor(); chair()
