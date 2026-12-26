# The windmill for the camera behind the hero: the same file with its three pictures already as small as js/openCamera/lighter.js would make them while loading.
#   python3 tools/open/mill-small.py      writes assets/models/light/mill.glb (needs Pillow). Run it again (and mill-light.mjs) when mill.glb changes.
import json, struct, io, sys
from PIL import Image
src, out, MOST, ROOM = 'assets/models/blender/bloomland/mill.glb', 'assets/models/light/mill.glb', 2048, 1024
f = open(src, 'rb').read(); n = struct.unpack('<I', f[12:16])[0]; j = json.loads(f[20:20 + n]); b = f[20 + n + 8:]
room = set()
for node in j['nodes']:
    if 'mesh' not in node: continue
    names = node.get('name', '') + ' ' + j['meshes'][node['mesh']].get('name', '')
    for p in j['meshes'][node['mesh']]['primitives']:
        t = j['materials'][p['material']]['pbrMetallicRoughness'].get('baseColorTexture')
        if t and any(w in names.lower() for w in ('floor', 'room')): tx = j['textures'][t['index']]; room.add(tx.get('extensions', {}).get('EXT_texture_webp', tx).get('source'))
new = {}
for i, im in enumerate(j['images']):
    v = j['bufferViews'][im['bufferView']]; p = Image.open(io.BytesIO(b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])); w = ROOM if i in room else MOST
    size = p.size; q = p if p.width <= w else p.resize((w, round(p.height * w / p.width)), Image.LANCZOS); o = io.BytesIO(); q.save(o, 'WEBP', quality=90, method=6); new[im['bufferView']] = o.getvalue(); print(im['name'], size, '->', q.size, v['byteLength'], '->', len(o.getvalue()))
parts, at = [], 0
def lay(raw):
    global at
    here = at; parts.append(raw + b'\0' * (-len(raw) % 4)); at += len(parts[-1]); return here
for i, v in enumerate(j['bufferViews']):
    e = v.get('extensions', {}).get('EXT_meshopt_compression')
    if i in new: v['byteOffset'] = lay(new[i]); v['byteLength'] = len(new[i])
    elif e: assert e['buffer'] == 0; e['byteOffset'] = lay(b[e.get('byteOffset', 0):e.get('byteOffset', 0) + e['byteLength']])
    else: v['byteOffset'] = lay(b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]); assert v['buffer'] == 0
j['buffers'][0]['byteLength'] = at; t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4); body = b''.join(parts)
open(out, 'wb').write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(t) + 8 + len(body)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(body), b'BIN\0') + body); print(len(f), '->', 28 + len(t) + len(body))
