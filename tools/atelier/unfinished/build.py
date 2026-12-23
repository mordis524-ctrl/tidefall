"""THE UNFINISHED: raw model -> wide body, skeleton, clips, painted picture -> the game's files.
  BOSS_RAW=<folder with unfinished_body_30k.glb and unfinished_greatsword_6k.glb (branch claude/final-bosses)> python3 paint.py     once, pictures (1.5 minutes)
  BOSS_RAW=... python3 build.py                                                                                                   model and clips
Look at poses without the game: ./poses.sh sheet "raw1 .4,.66,.85 0,1" (TILT=.55 looks from above). numpy, OpenCV, Pillow, SciPy; Blender only for the shade."""
import io, json, os, struct
import numpy as np
from PIL import Image
from rig import load, skin, fire, bones, ROOT, V, RAW as FILES
from clips import FPS
import moves

RAW, OUT = os.environ['BOSS_RAW'], ROOT / 'assets/models/blender/bosses'
call = lambda n: 'pelvis' if n == 'hips' else n            # the loader pins anything called hips to the spot

def quats(m):
    """rotation matrices to quaternions, without jumps from frame to frame"""
    from scipy.spatial.transform import Rotation
    q = Rotation.from_matrix(np.asarray(m)).as_quat()
    for i in range(1, len(q)):
        if q[i] @ q[i - 1] < 0: q[i] = -q[i]
    return q

class Glb:
    def __init__(s): s.data = bytearray(); s.doc = dict(asset=dict(version='2.0', generator='Tidefall tools/atelier/unfinished'), bufferViews=[], accessors=[], meshes=[], extensionsUsed=['EXT_texture_webp'], extensionsRequired=['EXT_texture_webp'])
    def view(s, b): s.data.extend(bytes(-len(s.data) % 4)); o = len(s.data); s.data.extend(b); s.doc['bufferViews'].append(dict(buffer=0, byteOffset=o, byteLength=len(b))); return len(s.doc['bufferViews']) - 1
    def acc(s, a, kind, dt='<f4', bounds=False, norm=False):
        a = np.asarray(a).astype(dt); f = dict(bufferView=s.view(a.tobytes()), count=len(a), type=kind, componentType={'<f4': 5126, '<u2': 5123, 'u1': 5121, '<i2': 5122}[dt])
        if norm: f['normalized'] = True
        if bounds: f.update(min=np.atleast_1d(a.min(0)).tolist(), max=np.atleast_1d(a.max(0)).tolist())
        s.doc['accessors'].append(f); return len(s.doc['accessors']) - 1
    def picture(s, path, size, q):
        b = io.BytesIO(); Image.open(path).convert('RGB').resize((size, size), Image.LANCZOS).save(b, 'WEBP', quality=q, method=6); s.doc['images'] = [dict(mimeType='image/webp', bufferView=s.view(b.getvalue()))]; s.doc['textures'] = [dict(extensions=dict(EXT_texture_webp=dict(source=0)))]
        s.doc['materials'] = [dict(name='Armor', doubleSided=True, pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=.8)), dict(name='Fire', doubleSided=True, pbrMetallicRoughness=dict(baseColorFactor=[1, .4, .1, 1], metallicFactor=0, roughnessFactor=.8))]
    def mesh(s, name, v, n, uv, t, more={}, mat=0):
        n = n / (np.linalg.norm(n, axis=1)[:, None] + 1e-9); at = dict(POSITION=s.acc(v, 'VEC3', bounds=True), NORMAL=s.acc(n, 'VEC3'), TEXCOORD_0=s.acc(uv, 'VEC2'), **{k: s.acc(a, 'VEC4', d) for k, (a, d) in more.items()})
        s.doc['meshes'].append(dict(name=name, primitives=[dict(attributes=at, indices=s.acc(t.reshape(-1, 1), 'SCALAR', '<u2'), material=mat)]))
    def write(s, path):
        s.data.extend(bytes(-len(s.data) % 4)); s.doc['buffers'] = [dict(byteLength=len(s.data))]; js = json.dumps(s.doc, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
        open(path, 'wb').write(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(js) + len(s.data), len(js), b'JSON') + js + struct.pack('<I4s', len(s.data), b'BIN\0') + s.data); print(path, os.path.getsize(path) // 1024, 'KB')

def held(W): Jn = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, Jn, 1); w[w < .01] = 0; w /= w.sum(1, keepdims=True); Jn[w == 0] = 0; return dict(JOINTS_0=(Jn, 'u1'), WEIGHTS_0=(w, '<f4'))

def body():
    M = skin(load(f'{RAW}/{FILES[0]}.glb')); F = fire(); g = Glb(); names, par, P = M['names'], M['par'], M['P']; ids = {n: i for i, n in enumerate(names)}
    g.picture(f'{RAW}/{FILES[0]}.paint.png', 2048, 86); g.mesh('unfinished', M['v'], M['n'], M['uv'], M['t'], held(M['W'])); g.mesh('unfinished_fire', F['v'], F['n'], F['uv'], F['t'], held(F['W']), mat=1)
    nodes = [dict(name=call(n), translation=(P[n] - (P[par[n]] if par[n] else 0)).tolist()) for n in names]
    for n in names:
        if par[n]: nodes[ids[par[n]]].setdefault('children', []).append(ids[n])
    nodes += [dict(name='unfinished', mesh=0, skin=0), dict(name='unfinished_fire', mesh=1, skin=0), dict(name='Rig', children=[0])]; ibm = np.repeat(np.eye(4)[None], len(names), 0); ibm[:, 3, :3] = -np.stack([P[n] for n in names])
    g.doc.update(nodes=nodes, scenes=[dict(nodes=[len(nodes) - 3, len(nodes) - 2, len(nodes) - 1])], scene=0, skins=[dict(joints=list(range(len(names))), inverseBindMatrices=g.acc(ibm.reshape(-1, 16), 'MAT4'), skeleton=0)], animations=[]); times = {}
    for cn, f in moves.ALL.items():
        c = f(); keep = np.unique(np.r_[np.arange(0, c['n'], c['step']), c['n'] - 1]); an = dict(name=cn, channels=[], samplers=[])
        def tm(k):
            if k not in times: times[k] = g.acc((np.array(k) / FPS)[:, None], 'SCALAR', bounds=True)
            return times[k]
        def chan(n, path, a, kind, dt='<f4'):
            still = np.ptp(a, axis=0).max() <= (4 if dt == '<i2' else 2e-4); a = a[:1] if still else a; an['samplers'].append(dict(input=tm((0,) if still else tuple(keep)), output=g.acc(a, kind, dt, norm=dt == '<i2'))); an['channels'].append(dict(sampler=len(an['samplers']) - 1, target=dict(node=ids[n], path=path)))
        for n in names: chan(n, 'rotation', np.round(quats(c['rot'][n])[keep] * 32767), 'VEC4', '<i2')
        chan('hips', 'translation', c['hips'][keep], 'VEC3'); chan('weapon', 'translation', c['slide'][keep], 'VEC3'); g.doc['animations'].append(an); print(cn, round((c['n'] - 1) / FPS, 2), 's')
    g.write(OUT / 'unfinished.glb')

def sword():
    m = load(f'{RAW}/{FILES[1]}.glb'); g = Glb(); g.picture(f'{RAW}/{FILES[1]}.paint.png', 1024, 88); g.doc['materials'] = g.doc['materials'][:1]; g.mesh('unfinished_sword', m['v'], m['n'], m['uv'], m['t']); g.doc.update(nodes=[dict(name='unfinished_sword', mesh=0)], scenes=[dict(nodes=[0])], scene=0); g.write(OUT / 'unfinished_sword.glb')

if __name__ == '__main__':
    body(); sword()
    for f, o, s in ((FILES[0], 'unfinished_glow', 1024), (FILES[1], 'unfinished_sword_glow', 512)): Image.open(f'{RAW}/{f}.glow.png').convert('RGB').resize((s, s), Image.LANCZOS).save(OUT / f'{o}.webp', quality=88, method=6)
