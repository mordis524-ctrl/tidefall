"""NOLAN, the new one: lay mended hair (texture, maps, no raised strands) over the finished file without rigging him again.
  python3 tools/blender-heroes/rig/nolan2_hair.py <folder with low1.npz, n_color.png, hair.npy>      (heroes/nolan/part2/ on the branch originals; hairfix.py there makes them)
Then run nolan2_face.py again. Skeleton, skin and clips stay byte for byte. Needs numpy, Pillow."""
import io, json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]; GLB = ROOT / 'assets/models/hero_nolan2_plain.glb'
TYPE = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def hair_maps(folder, base, size=1024):
    """.hair.png (red = hair, green = the cream streak; the blue, his gold lining, stays) and .hair.json"""
    g = np.load(Path(folder) / 'hair.npy').astype(float) / 255; k = len(g) // size; g = g.reshape(size, k, size, k, 2).mean((1, 3))
    old = np.asarray(Image.open(base + '.hair.png').convert('RGB')); Image.fromarray(np.dstack([np.uint8(g * 255 + .5), old[..., 2]])).save(base + '.hair.png', optimize=True)
    im = np.asarray(Image.open(Path(folder) / 'n_color.png').convert('RGB').resize((size, size), Image.LANCZOS), float) / 255; lin = np.where(im <= .04045, im / 12.92, ((im + .055) / 1.055) ** 2.4) @ [.299, .587, .114]
    lum = [round(float(lin[g[..., i] > .9].mean()), 5) for i in (0, 1)]; Path(base + '.hair.json').write_text(json.dumps(dict(lum=lum[0], lum2=lum[1])) + '\n'); print('hair maps', lum)


def main(folder):
    folder = Path(folder); l = np.load(folder / 'low1.npz'); d = GLB.read_bytes(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]
    assert not any(k.get('name') == 'x_jaw' for k in j['nodes']), 'he has his face already (nolan2_face.py): lay the hair on the body without a face, then give him the face again'
    views = [b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for v in j['bufferViews']]; prim = j['meshes'][0]['primitives'][0]
    count = j['accessors'][prim['attributes']['POSITION']]['count']
    if count != len(l['v']):          # the strands are still in the file: keep only the corners that are used
        assert count == l['used'].max() + 1 or count > len(l['v'])
        for a in prim['attributes'].values():
            A = j['accessors'][a]; w = WIDE[A['type']]; x = np.frombuffer(views[A['bufferView']], TYPE[A['componentType']], count * w).reshape(count, w)[l['used']]; views[A['bufferView']] = x.tobytes(); A['count'] = len(x)
            if 'min' in A: A['min'], A['max'] = x.min(0).tolist(), x.max(0).tolist()
    A = j['accessors'][prim['indices']]; views[A['bufferView']] = l['t'].astype(TYPE[A['componentType']]).tobytes(); A['count'] = int(l['t'].size)
    f = io.BytesIO(); Image.open(folder / 'n_color.png').convert('RGB').save(f, 'WEBP', quality=90, method=6); views[j['images'][0]['bufferView']] = f.getvalue()
    body = b''
    for v, x in zip(j['bufferViews'], views): v['byteOffset'] = len(body); v['byteLength'] = len(x); body += x + b'\0' * (-len(x) % 4)
    j['buffers'][0]['byteLength'] = len(body); js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    GLB.write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(body)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(body), 0x004E4942) + body)
    print('triangles', len(l['t']), 'file', round(GLB.stat().st_size / 1e6, 2), 'MB'); hair_maps(folder, str(GLB)[:-4])


if __name__ == '__main__': main(sys.argv[1])
