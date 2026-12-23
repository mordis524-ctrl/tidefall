"""THE TOLLKEEPER: raw model -> skeleton, clips, painted picture -> the game's files.
  TOLL_RAW=<folder with tollkeeper_body_30k.glb and tollkeeper_club_6k.glb (branch claude/final-bosses)> python3 paint.py     once, pictures
  TOLL_RAW=... python3 build.py                                                                                               model and clips
Look at poses without the game: view.py. Check that the clapper touches the bell: touch.py. numpy, OpenCV, Pillow, SciPy; Blender only for the shade."""
import io, json, os, struct, sys
import numpy as np
from PIL import Image
from rig import load, skin, ROOT, V, bones
from clips import CLUB, HOLD, FPS
import moves

RAW, OUT = os.environ['TOLL_RAW'], ROOT / 'assets/models/blender/bosses'
call = lambda n: 'pelvis' if n == 'hips' else n            # the loader pins anything called hips to the spot

def quats(m):
    m = np.asarray(m); w = np.sqrt(np.maximum(0, 1 + m[:, 0, 0] + m[:, 1, 1] + m[:, 2, 2])) / 2; x = np.sqrt(np.maximum(0, 1 + m[:, 0, 0] - m[:, 1, 1] - m[:, 2, 2])) / 2; y = np.sqrt(np.maximum(0, 1 - m[:, 0, 0] + m[:, 1, 1] - m[:, 2, 2])) / 2; z = np.sqrt(np.maximum(0, 1 - m[:, 0, 0] - m[:, 1, 1] + m[:, 2, 2])) / 2
    q = np.stack([x, y, z, w], 1); b = q.argmax(1); out = np.empty_like(q)
    for i in range(len(q)):
        M = m[i]; k = b[i]; s = 4 * q[i, k]
        out[i] = [(s / 4, (M[0, 1] + M[1, 0]) / s, (M[0, 2] + M[2, 0]) / s, (M[2, 1] - M[1, 2]) / s), ((M[0, 1] + M[1, 0]) / s, s / 4, (M[1, 2] + M[2, 1]) / s, (M[0, 2] - M[2, 0]) / s),
                  ((M[0, 2] + M[2, 0]) / s, (M[1, 2] + M[2, 1]) / s, s / 4, (M[1, 0] - M[0, 1]) / s), ((M[2, 1] - M[1, 2]) / s, (M[0, 2] - M[2, 0]) / s, (M[1, 0] - M[0, 1]) / s, s / 4)][k]
        if i and out[i] @ out[i - 1] < 0: out[i] = -out[i]
    return out

class Glb:
    def __init__(s): s.data = bytearray(); s.doc = dict(asset=dict(version='2.0', generator='Tidefall tools/atelier/tollkeeper'), bufferViews=[], accessors=[], extensionsUsed=['EXT_texture_webp'], extensionsRequired=['EXT_texture_webp'])
    def view(s, b): s.data.extend(bytes(-len(s.data) % 4)); o = len(s.data); s.data.extend(b); s.doc['bufferViews'].append(dict(buffer=0, byteOffset=o, byteLength=len(b))); return len(s.doc['bufferViews']) - 1
    def acc(s, a, kind, dt='<f4', bounds=False, norm=False):
        a = np.asarray(a).astype(dt); f = dict(bufferView=s.view(a.tobytes()), count=len(a), type=kind, componentType={'<f4': 5126, '<u2': 5123, 'u1': 5121, '<i2': 5122}[dt])
        if norm: f['normalized'] = True
        if bounds: f.update(min=np.atleast_1d(a.min(0)).tolist(), max=np.atleast_1d(a.max(0)).tolist())
        s.doc['accessors'].append(f); return len(s.doc['accessors']) - 1
    def picture(s, path, size, q):
        b = io.BytesIO(); Image.open(path).convert('RGB').resize((size, size), Image.LANCZOS).save(b, 'WEBP', quality=q, method=6); s.doc['images'] = [dict(mimeType='image/webp', bufferView=s.view(b.getvalue()))]; s.doc['textures'] = [dict(extensions=dict(EXT_texture_webp=dict(source=0)))]
    def mesh(s, name, v, n, uv, t, more={}):
        n = n / (np.linalg.norm(n, axis=1)[:, None] + 1e-9); at = dict(POSITION=s.acc(v, 'VEC3', bounds=True), NORMAL=s.acc(n, 'VEC3'), TEXCOORD_0=s.acc(uv, 'VEC2'), **{k: s.acc(a, 'VEC4', d) for k, (a, d) in more.items()})
        s.doc['meshes'] = [dict(name=name, primitives=[dict(attributes=at, indices=s.acc(t.reshape(-1, 1), 'SCALAR', '<u2'), material=0)])]; s.doc['materials'] = [dict(name=name, doubleSided=True, pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=.8))]
    def write(s, path):
        s.data.extend(bytes(-len(s.data) % 4)); s.doc['buffers'] = [dict(byteLength=len(s.data))]; js = json.dumps(s.doc, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
        open(path, 'wb').write(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(js) + len(s.data), len(js), b'JSON') + js + struct.pack('<I4s', len(s.data), b'BIN\0') + s.data); print(path, os.path.getsize(path) // 1024, 'KB')

def body():
    M = skin(load(f'{RAW}/tollkeeper_body_30k.glb')); W = M['W']; Jn = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, Jn, 1); w[w < .01] = 0; w /= w.sum(1, keepdims=True); Jn[w == 0] = 0
    g = Glb(); names, par, P = M['names'], M['par'], M['P']; ids = {n: i for i, n in enumerate(names)}; g.mesh('tollkeeper', M['v'], M['n'], M['uv'], M['t'], dict(JOINTS_0=(Jn, 'u1'), WEIGHTS_0=(w, '<f4'))); g.picture(f'{RAW}/tollkeeper_body_30k.paint.png', 2048, 86)
    nodes = [dict(name=call(n), translation=(P[n] - (P[par[n]] if par[n] else 0)).tolist()) for n in names]
    for n in names:
        if par[n]: nodes[ids[par[n]]].setdefault('children', []).append(ids[n])
    nodes += [dict(name='tollkeeper', mesh=0, skin=0), dict(name='Rig', children=[0])]; ibm = np.repeat(np.eye(4)[None], len(names), 0); ibm[:, 3, :3] = -np.stack([P[n] for n in names])
    g.doc.update(nodes=nodes, scenes=[dict(nodes=[len(nodes) - 2, len(nodes) - 1])], scene=0, skins=[dict(joints=list(range(len(names))), inverseBindMatrices=g.acc(ibm.reshape(-1, 16), 'MAT4'), skeleton=0)], animations=[]); times = {}
    for cn, f in moves.ALL.items():
        c = f(); keep = np.unique(np.r_[np.arange(0, c['n'], c['step']), c['n'] - 1]); an = dict(name=cn, channels=[], samplers=[])
        def tm(k):
            if k not in times: times[k] = g.acc((np.array(k) / FPS)[:, None], 'SCALAR', bounds=True)
            return times[k]
        def chan(n, path, a, kind, dt='<f4'):
            still = np.ptp(a, axis=0).max() <= (4 if dt == '<i2' else 2e-4); a = a[:1] if still else a; an['samplers'].append(dict(input=tm((0,) if still else tuple(keep)), output=g.acc(a, kind, dt, norm=dt == '<i2'))); an['channels'].append(dict(sampler=len(an['samplers']) - 1, target=dict(node=ids[n], path=path)))
        for n in names: chan(n, 'rotation', np.round(quats(c['rot'][n])[keep] * 32767), 'VEC4', '<i2')
        chan('hips', 'translation', c['hips'][keep], 'VEC3'); chan('weapon', 'translation', c['slide'][keep], 'VEC3'); g.doc['animations'].append(an); print(cn, round((c['n'] - 1) / FPS, 2), 's, ball never lower than', round(c['low'], 2))
    g.write(OUT / 'tollkeeper.glb')

def club():
    m = load(f'{RAW}/tollkeeper_club_6k.glb'); g = Glb(); k = 1 / np.ptp(m['v'][:, 1]); v = (m['v'] - V(0, (m['v'][:, 1].max() + m['v'][:, 1].min()) / 2, 0)) * k; g.mesh('tollkeeper_club', v, m['n'], m['uv'], m['t']); g.picture(f'{RAW}/tollkeeper_club_6k.paint.png', 1024, 88); g.doc.update(nodes=[dict(name='tollkeeper_club', mesh=0)], scenes=[dict(nodes=[0])], scene=0); g.write(OUT / 'tollkeeper_club.glb')

if __name__ == '__main__':
    body(); club(); Image.open(f'{RAW}/tollkeeper_body_30k.glow.png').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(OUT / 'tollkeeper_glow.webp', quality=88, method=6)
    print('club: length', CLUB, 'of a body 1.9 tall, held at', HOLD)
