"""A Meshy model as a body that hangs on one bone, so the face kit can take it: everything belongs to `Head`, the picture is 2048 dots wide.  python3 plain.py <meshy.glb> <out.glb> <height in meters>"""
import sys, io, json, struct
import numpy as np
from PIL import Image
def main(src, out, H):
    b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); B = b[28 + n:]
    def acc(i): a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; return np.frombuffer(B, {5126: '<f4', 5123: '<u2', 5125: '<u4'}[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
    p = J['meshes'][0]['primitives'][0]; at = p['attributes']; P = acc(at['POSITION']).astype(float); lo, hi = P[:, 1].min(), P[:, 1].max(); P = ((P - [0, lo, 0]) * H / (hi - lo)).astype('<f4'); N = acc(at['NORMAL']).astype('<f4'); U = acc(at['TEXCOORD_0']).astype('<f4'); F = acc(p['indices']).astype('<u4')
    im = J['images'][J['textures'][J['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; v = J['bufferViews'][im['bufferView']]; pic = Image.open(io.BytesIO(B[v.get('byteOffset', 0):][:v['byteLength']])).convert('RGB').resize((2048, 2048), Image.LANCZOS); q = io.BytesIO(); pic.save(q, 'PNG')
    W = np.zeros((len(P), 4), '<f4'); W[:, 0] = 1; M = np.eye(4); M[1, 3] = .88 * H; parts = [P, N, U, np.zeros((len(P), 4), 'u1'), W, F, np.linalg.inv(M).T.astype('<f4').reshape(1, 16), np.frombuffer(q.getvalue(), 'u1')]; views, blob = [], b''
    for a in parts: r = a.tobytes(); views.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(r))); blob += r + b'\0' * (-len(r) % 4)
    A = lambda i, c, t, k, **m: dict(bufferView=i, componentType=c, type=t, count=k, **m)
    g = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[0, 1])], nodes=[dict(name='Head', translation=[0, .88 * H, 0]), dict(name='body', mesh=0, skin=0)], skins=[dict(joints=[0], inverseBindMatrices=6)], meshes=[dict(primitives=[dict(attributes=dict(POSITION=0, NORMAL=1, TEXCOORD_0=2, JOINTS_0=3, WEIGHTS_0=4), indices=5, material=0)])], materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0))], textures=[dict(source=0)], images=[dict(bufferView=7, mimeType='image/png')],
        accessors=[A(0, 5126, 'VEC3', len(P), min=P.min(0).tolist(), max=P.max(0).tolist()), A(1, 5126, 'VEC3', len(P)), A(2, 5126, 'VEC2', len(P)), A(3, 5121, 'VEC4', len(P)), A(4, 5126, 'VEC4', len(P)), A(5, 5125, 'SCALAR', F.size), A(6, 5126, 'MAT4', 1)], bufferViews=views, buffers=[dict(byteLength=len(blob))])
    js = json.dumps(g).encode(); js += b' ' * (-len(js) % 4); open(out, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(blob)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(blob), b'BIN\0') + blob)
if __name__ == '__main__': main(sys.argv[1], sys.argv[2], float(sys.argv[3]))
