"""Tess's First in the colors of the crystal cavern (switch `tessSword`): only the painted squares of its steel change, the shape stays. python3 tools/atelier/arms/tess_sky.py
The blade gets the ore's grain, "like wood": the streaks of the handle's own wood square, softly. Colors: SKY. Reads tessFirst.glb, writes tessSky.glb beside it."""
import io, json, struct
from pathlib import Path
import numpy as np
from PIL import Image
D = Path(__file__).resolve().parents[3] / 'assets/models/armory'; b = (D / 'tessFirst.glb').read_bytes(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); data = b[20 + n + 8:]
SKY = {(0, 3): '#8d80f2', (1, 3): '#c4f3ff', (2, 3): '#4a3da6', (3, 3): '#6c5edc'}          # square (column, row): blade, edge, groove, back
at = j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']; img = j['textures'][at]['source'] if 'source' in j['textures'][at] else next(iter(j['textures'][at]['extensions'].values()))['source']
views = [data[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for v in j['bufferViews']]; k = j['images'][img]['bufferView']; A = np.asarray(Image.open(io.BytesIO(views[k])).convert('RGB')).astype(float).copy()
H, W = A.shape[:2]; w, h = W // 4, H // 5; box = lambda c, r: (slice(round(r * H / 5), round((r + 1) * H / 5)), slice(c * w, (c + 1) * w)); lum = lambda a: a @ [.3, .59, .11]
print('picture', W, H); wood = lum(A[box(0, 2)]); wood = np.clip(wood / wood.mean(), .6, 1.5)
for (c, r), hexa in SKY.items():
    r += 1; q = A[box(c, r)]; own = lum(q) / lum(q).mean(); grain = np.array(Image.fromarray((wood * 128).clip(0, 255).astype('uint8')).resize((q.shape[1], q.shape[0]))) / 128.; tone = np.array([int(hexa[i:i + 2], 16) for i in (1, 3, 5)]); A[box(c, r)] = np.clip(tone * (own ** .7 * grain ** .38)[..., None], 0, 255)
o = io.BytesIO(); Image.fromarray(A.astype('uint8')).save(o, 'JPEG', quality=92); views[k] = o.getvalue(); j['images'][img]['mimeType'] = 'image/jpeg'
out = b''
for v, raw in zip(j['bufferViews'], views): out += b'\0' * (-len(out) % 4); v['byteOffset'] = len(out); v['byteLength'] = len(raw); out += raw
out += b'\0' * (-len(out) % 4); j['buffers'][0]['byteLength'] = len(out); t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
f = D / 'tessSky.glb'; f.write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(out)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(out), b'BIN\0') + out); Image.fromarray(A.astype('uint8')).resize((640, 640)).save('/tmp/m.jpg'); print(f, f.stat().st_size // 1024, 'KB')
