"""The thin line between the Rogue's eyebrows (the owner, Dec 24, 8:33 pm): her face is painted in patches, and the leather patch above
one of them leaked into its top edge. This paints that edge with the skin just below it, and gives every face patch a margin of its own
color in the unused pixels around it, so nothing leaks in when the picture is made smaller.

python3 tools/blender-heroes/rig/face_seams.py       in place, safe to run twice. RUN IT AGAIN after build.py rogue"""
import io, json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(ROOT / 'tools'))
from dyemap import read_glb, accessor   # noqa: E402
FILE = ROOT / 'assets/models/hero_rogue.glb'
EDGE = (983, 986, 346, 372)              # rows from, to and columns of the patch's top edge between the brows (1024 px picture)


def main():
    b = FILE.read_bytes(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bv = g['bufferViews'][g['images'][0]['bufferView']]; o = 28 + n + bv.get('byteOffset', 0)
    im = np.asarray(Image.open(io.BytesIO(b[o:o + bv['byteLength']])).convert('RGB')).astype(np.float32).copy(); S = im.shape[0]
    j, d, s = read_glb(str(FILE)); p = j['meshes'][0]['primitives'][0]; v, uv = accessor(j, d, s, p['attributes']['POSITION']), accessor(j, d, s, p['attributes']['TEXCOORD_0']); t = accessor(j, d, s, p['indices']).astype(int).reshape(-1, 3)
    c = v[t].mean(1); H = v[:, 1].max(); face = (c[:, 1] > H - .30) & (c[:, 2] > 0) & (np.abs(c[:, 0]) < .12); used = np.zeros((2, S, S), bool)
    for f, on in enumerate(face):
        q = uv[t[f]] * S - .5; x0, y0 = np.floor(q.min(0)).astype(int); x1, y1 = np.ceil(q.max(0)).astype(int) + 1; X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); A = np.vstack([q.T, [1, 1, 1]])
        if abs(np.linalg.det(A)) < 1e-9: continue
        w = np.linalg.inv(A) @ np.stack([X.ravel(), Y.ravel(), np.ones(X.size)]); ok = (w > -.02).all(0); used[int(on), Y.ravel()[ok].clip(0, S - 1), X.ravel()[ok].clip(0, S - 1)] = True
    r0, r1, a, z = EDGE; skin = np.array([225, 165, 130.])
    for x in range(a, z):
        good = im[r1 + 1, x]
        if np.abs(good - skin).max() < 45: im[r0:r1 + 1, x] = good      # only where there is skin right below: the brows stay
    i = ndimage.distance_transform_edt(~used[1], return_indices=True); near = (i[0] > 0) & (i[0] <= 5) & ~ndimage.binary_dilation(used[0])
    im[near] = im[i[1][0][near], i[1][1][near]]
    buf = io.BytesIO(); Image.fromarray(im.round().astype(np.uint8)).save(buf, 'WEBP', quality=95, method=6); new = buf.getvalue(); pad = bytes(-len(new) % 4)
    # put the picture back and move everything behind it
    at = bv.get('byteOffset', 0); old_end = min([q.get('byteOffset', 0) for q in g['bufferViews'] if q.get('byteOffset', 0) > at] or [g['buffers'][0]['byteLength']]); shift = at + len(new) + len(pad) - old_end; body = b[28 + n:]
    body = body[:at] + new + pad + body[old_end:g['buffers'][0]['byteLength']]
    for q in g['bufferViews']:
        if q.get('byteOffset', 0) > at: q['byteOffset'] += shift
    bv['byteLength'] = len(new); g['buffers'][0]['byteLength'] = len(body); js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    FILE.write_bytes(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(js) + len(body), len(js), b'JSON') + js + struct.pack('<I4s', len(body), b'BIN\0') + body); print(FILE.name, len(b), '->', FILE.stat().st_size, 'margin', int(near.sum()))


if __name__ == '__main__': main()
