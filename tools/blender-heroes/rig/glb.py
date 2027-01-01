"""Read the owner's raw hero models and the Meshy skeleton; write a finished, animated GLB. numpy only."""
import io, json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
from dyemap import read_glb, accessor, base_texture   # noqa: E402

FILES = {'rogue': 'rogue_nightstride', 'mage': 'mage_starweaver', 'ranger': 'ranger_verdant', 'dawnguard': 'warrior_dawnguard', 'solar': 'warrior_solar', 'nell': 'nell_body'}
UNIT = {'dawnguard', 'solar', 'nell'}      # raw models that are not exactly one unit tall: scaled so the soles are at -.5 and the hair at .5
MODELS = ROOT / 'assets/models'


def bare(name): return name.replace('mixamorig:', '').replace('mixamorig', '')


def raw(folder, hero):
    """The untouched model. Vertices are split at the UV seams; u / inv / T are the same mesh welded."""
    j, b, s = read_glb(str(Path(folder) / (FILES[hero] + '.glb')))
    p = j['meshes'][0]['primitives'][0]; at = p['attributes']
    v, uv, n = (accessor(j, b, s, at[k]) for k in ('POSITION', 'TEXCOORD_0', 'NORMAL'))
    t = accessor(j, b, s, p['indices']).astype(int).reshape(-1, 3)
    if hero in UNIT: v = v / np.ptp(v[:, 1]); v[:, 1] -= v[:, 1].min() + .5
    u, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); inv = inv.ravel()
    tex = base_texture(j, b, s, p); im = np.asarray(tex)
    h, w = im.shape[:2]
    c = im[np.clip((uv[:, 1] * h).astype(int), 0, h - 1), np.clip((uv[:, 0] * w).astype(int), 0, w - 1)] / 255.
    return dict(v=v, uv=uv, n=n, t=t, u=u, inv=inv, T=inv[t], tex=tex, color=c)


def quat_mat(q):
    q = q / np.linalg.norm(q, axis=-1, keepdims=True); x, y, z, w = np.moveaxis(q, -1, 0)
    return np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
                     2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
                     2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1).reshape(q.shape[:-1] + (3, 3))


def mat_quat(m):
    """Rotation matrices (n,3,3) -> xyzw quaternions, neighbours on the same side."""
    m = np.asarray(m); K = np.empty(m.shape[:-2] + (4, 4)); a = m
    t = [a[..., 0, 0], a[..., 1, 1], a[..., 2, 2]]
    K[..., 0, 0] = t[0] - t[1] - t[2]; K[..., 1, 1] = t[1] - t[0] - t[2]; K[..., 2, 2] = t[2] - t[0] - t[1]; K[..., 3, 3] = t[0] + t[1] + t[2]
    K[..., 0, 1] = K[..., 1, 0] = a[..., 0, 1] + a[..., 1, 0]; K[..., 0, 2] = K[..., 2, 0] = a[..., 0, 2] + a[..., 2, 0]
    K[..., 1, 2] = K[..., 2, 1] = a[..., 1, 2] + a[..., 2, 1]
    K[..., 0, 3] = K[..., 3, 0] = a[..., 2, 1] - a[..., 1, 2]; K[..., 1, 3] = K[..., 3, 1] = a[..., 0, 2] - a[..., 2, 0]
    K[..., 2, 3] = K[..., 3, 2] = a[..., 1, 0] - a[..., 0, 1]
    q = np.linalg.eigh(K)[1][..., -1]
    q = np.where(q[..., 3:] < 0, -q, q)
    if q.ndim == 2:
        for i in range(1, len(q)):
            if q[i] @ q[i - 1] < 0: q[i] = -q[i]
    return q


def skeleton(name):
    """Joints of a hero that is already in the game: names, parents, resting world matrices, and its clips
    as local rotations per frame (30 a second) plus the hips' path."""
    j, b, s = read_glb(str(MODELS / f'{name}.glb')); sk = j['skins'][0]
    ibm = accessor(j, b, s, sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
    node = {n: bare(j['nodes'][n]['name']) for n in sk['joints']}
    names = [node[n] for n in sk['joints']]
    up = {c: i for i, n in enumerate(j['nodes']) for c in n.get('children', [])}
    parent = {node[n]: node.get(up.get(n)) for n in sk['joints']}
    world = {n: np.linalg.inv(m) for n, m in zip(names, ibm)}
    clips = {}
    for a in j['animations']:
        rot, hips, N = {}, None, 0
        for c in a['channels']:
            n = node.get(c['target']['node']); sa = a['samplers'][c['sampler']]
            if n is None or c['target']['path'] == 'scale' or (c['target']['path'] == 'translation' and n != 'Hips'): continue
            t = accessor(j, b, s, sa['input'])[:, 0]; v = accessor(j, b, s, sa['output'])
            N = max(N, int(round(t[-1] * 30)) + 1); at = np.arange(int(round(t[-1] * 30)) + 1) / 30
            if c['target']['path'] == 'rotation':
                v = v.copy()
                for i in range(1, len(v)):
                    if v[i] @ v[i - 1] < 0: v[i] = -v[i]
            o = np.stack([np.interp(at, t, v[:, k]) for k in range(v.shape[1])], 1)
            if c['target']['path'] == 'rotation': rot[n] = quat_mat(o)
            else: hips = o
        rot = {k: (v if len(v) == N else np.repeat(v[:1], N, 0)) for k, v in rot.items()}
        clips[a['name']] = dict(rot=rot, hips=hips if len(hips) == N else np.repeat(hips[:1], N, 0), n=N)
    return names, parent, world, clips


def write(path, mesh, joints, parent, rest, clips, texture, name, size=1024, quality=92):
    """mesh: v, n, uv, t, J (4 joint ids), W (4 weights). rest: name -> 4x4 world. clips: name -> dict(rot, hips, n, step)."""
    data = bytearray(); doc = dict(asset=dict(version='2.0', generator='Tidefall tools/blender-heroes/rig'), bufferViews=[], accessors=[], extensionsUsed=['EXT_texture_webp'], extensionsRequired=['EXT_texture_webp'])

    def view(raw_bytes):
        data.extend(bytes(-len(data) % 4)); o = len(data); data.extend(raw_bytes)
        doc['bufferViews'].append(dict(buffer=0, byteOffset=o, byteLength=len(raw_bytes))); return len(doc['bufferViews']) - 1

    def acc(a, kind, dtype='<f4', bounds=False, norm=False):
        a = np.asarray(a, dtype=dtype)
        f = dict(bufferView=view(a.tobytes()), count=len(a), type=kind, componentType={'<f4': 5126, '<u2': 5123, 'u1': 5121, '<i2': 5122}[dtype])
        if norm: f['normalized'] = True
        if bounds: f.update(min=np.atleast_1d(a.min(0)).tolist(), max=np.atleast_1d(a.max(0)).tolist())
        doc['accessors'].append(f); return len(doc['accessors']) - 1
    ids = {n: i for i, n in enumerate(joints)}
    nodes = []
    for n in joints:
        p = parent.get(n); m = rest[n] if p is None else np.linalg.inv(rest[p]) @ rest[n]
        nodes.append(dict(name=('mixamorig:' if not n.startswith('x_') else '') + n, translation=m[:3, 3].tolist(), rotation=mat_quat(m[:3, :3]).tolist()))
    for n in joints:
        if parent.get(n) is not None: nodes[ids[parent[n]]].setdefault('children', []).append(ids[n])
    nodes.append(dict(name='Mesh_0', mesh=0, skin=0)); nodes.append(dict(name='Rig', children=[ids[n] for n in joints if parent.get(n) is None]))
    ibm = np.stack([np.linalg.inv(rest[n]).T for n in joints])
    doc['nodes'] = nodes; doc['scenes'] = [dict(nodes=[len(nodes) - 2, len(nodes) - 1])]; doc['scene'] = 0
    doc['skins'] = [dict(joints=list(range(len(joints))), inverseBindMatrices=acc(ibm.reshape(-1, 16), 'MAT4'), skeleton=ids['Hips'])]
    prim = dict(attributes=dict(POSITION=acc(mesh['v'], 'VEC3', bounds=True), NORMAL=acc(mesh['n'], 'VEC3'), TEXCOORD_0=acc(mesh['uv'], 'VEC2'),
                                JOINTS_0=acc(mesh['J'], 'VEC4', 'u1'), WEIGHTS_0=acc(mesh['W'], 'VEC4')), indices=acc(mesh['t'].reshape(-1, 1), 'SCALAR', '<u2'), material=0)
    for name2, m2 in mesh.get('more', {}).items():          # pieces of their own on the same bones (a bracelet): they can be switched off
        doc['meshes'] = doc.get('meshes', []) + [dict(name=name2, primitives=[dict(attributes=dict(POSITION=acc(m2['v'], 'VEC3', bounds=True), NORMAL=acc(m2['n'], 'VEC3'), TEXCOORD_0=acc(m2['uv'], 'VEC2'), JOINTS_0=acc(m2['J'], 'VEC4', 'u1'), WEIGHTS_0=acc(m2['W'], 'VEC4')), indices=acc(m2['t'].reshape(-1, 1), 'SCALAR', '<u2'), material=0)])]; nodes.append(dict(name=name2, mesh=len(doc['meshes']), skin=0)); doc['scenes'][0]['nodes'].append(len(nodes) - 1)
    for k, a in mesh.get('extra', {}).items(): prim['attributes'][k] = acc(a, {1: 'SCALAR', 2: 'VEC2', 3: 'VEC3', 4: 'VEC4'}[a.shape[1]])          # numbers of our own for every corner, their names begin with _
    doc['meshes'] = [dict(name=name, primitives=[prim])] + doc.get('meshes', [])
    doc['materials'] = [dict(name=name, doubleSided=True, pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=.8))]
    buf = io.BytesIO(); texture.resize((size, size), Image.LANCZOS).save(buf, 'WEBP', quality=quality, method=6)
    doc['images'] = [dict(mimeType='image/webp', bufferView=view(buf.getvalue()))]; doc['textures'] = [dict(extensions=dict(EXT_texture_webp=dict(source=0)))]
    doc['animations'] = []; times = {}
    for cn, c in clips.items():
        an = dict(name=cn, channels=[], samplers=[]); keep = np.unique(np.r_[np.arange(0, c['n'], c.get('step', 1)), c['n'] - 1]); key = tuple(keep)
        if key not in times: times[key] = acc((keep / 30)[:, None], 'SCALAR', bounds=True)

        def chan(n, path, a, kind, dt='<f4'):
            t = times[key]
            if np.ptp(a, axis=0).max() <= (3 if dt == '<i2' else 1e-4):   # it never moves: one key is enough
                a = a[:1]
                if 'still' not in times: times['still'] = acc([[0.]], 'SCALAR', bounds=True)
                t = times['still']
            an['samplers'].append(dict(input=t, output=acc(a, kind, dt, norm=dt == '<i2')))
            an['channels'].append(dict(sampler=len(an['samplers']) - 1, target=dict(node=ids[n], path=path)))
        for n in joints:
            if n in c['rot']:
                q = mat_quat(c['rot'][n])[keep]; chan(n, 'rotation', np.round(q * 32767), 'VEC4', '<i2')
        chan('Hips', 'translation', c['hips'][keep], 'VEC3'); doc['animations'].append(an)
    data.extend(bytes(-len(data) % 4)); doc['buffers'] = [dict(byteLength=len(data))]
    js = json.dumps(doc, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    Path(path).write_bytes(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(js) + len(data), len(js), b'JSON') + js + struct.pack('<I4s', len(data), b'BIN\0') + data)
    print(path, Path(path).stat().st_size, 'bytes', len(mesh['v']), 'vertices', len(joints), 'joints')
