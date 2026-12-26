"""Calm wrists: no hand bends further sideways than a real one.

python3 tools/blender-heroes/rig/wrists.py            every body in FILES, in place (safe to run twice); a word after it = only files with that word
python3 tools/blender-heroes/rig/wrists.py --check    only prints the largest bends

The arm solver (body.py) lets the blade win and bends the hand sideways up to 50 degrees for it. A real wrist does about 30 toward the
little finger and 20 toward the thumb, so past that it looks broken (the owner, Dec 24, 8:33 pm). This turns the hand back in every
key of every clip, softly, so nothing jumps. The weapon keeps its aim with `lean` in js/data/grips.js: the handle runs a little
diagonally through the fist, as people really hold a sword. RUN THIS AGAIN after build.py or dualwield.py."""
import json, struct, sys
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as Q
ROOT = Path(__file__).resolve().parents[3]; M = ROOT / 'assets/models'
LITTLE, THUMB = 22, 18                       # degrees: toward the little finger, toward the thumb
# file -> (the file with that body's bones, {side: its own limit toward the little finger})
EMPTY = dict(Left=12)                        # the Warrior's left hand holds nothing in these clips
FILES = {'hero_rogue.glb': ('hero_rogue.glb', {}), 'dual/heroRogue.glb': ('hero_rogue.glb', {}),
         'hero_dawnguard.glb': ('hero_dawnguard.glb', EMPTY), 'dual/heroDawnguard.glb': ('hero_dawnguard.glb', {}),
         'hero_solar.glb': ('hero_solar.glb', EMPTY), 'dual/heroSolar.glb': ('hero_solar.glb', {})}
KIND = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
unit = lambda v: v / np.linalg.norm(v)


def read(path):
    b = Path(path).read_bytes(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), bytearray(b), 28 + n


def soft(a, most):
    """angles up to half of `most` stay; beyond that they close in on it and never pass it"""
    k = most * .5; return np.where(a <= k, a, k + (most - k) * np.tanh((a - k) / (most - k)))


def bones(path):
    g, _, _ = read(path); at = {n.get('name', '').replace('mixamorig:', '').replace('mixamorig', ''): np.array(n.get('translation', [0, 0, 0.])) for n in g['nodes']}
    out = {}
    for s in ('Left', 'Right'):
        al = unit(at[s + 'HandMiddle1']); ac = at[s + 'HandIndex1'] - at[s + 'HandPinky1']; ac = unit(ac - (ac @ al) * al); out[s] = (unit(at[s + 'Hand']), al, ac)
    return out


def bend(q, B):
    """degrees sideways, + = toward the little finger"""
    f = q.inv().apply(B[0]); return np.degrees(np.arctan2(f @ B[2], f @ B[1]))


def calm(path, body, limit, check=False):
    g, b, start = read(path); B = bones(body); worst = {}
    for a in g['animations']:
        for c in a['channels']:
            n = g['nodes'][c['target']['node']].get('name', '').replace('mixamorig:', '').replace('mixamorig', '')
            if c['target']['path'] != 'rotation' or n not in ('LeftHand', 'RightHand'): continue
            s = n[:-4]; x = g['accessors'][a['samplers'][c['sampler']]['output']]; v = g['bufferViews'][x['bufferView']]; d = np.dtype(KIND[x['componentType']]); norm = x.get('normalized')
            o = start + v.get('byteOffset', 0) + x.get('byteOffset', 0); raw = np.frombuffer(bytes(b[o:o + x['count'] * 4 * d.itemsize]), d).reshape(-1, 4).astype(float)
            q0 = raw / (32767 if norm else 1); q = Q.from_quat(q0); now = bend(q, B[s]); most = limit.get(s, LITTLE)
            new = np.where(now > most + .5, soft(now, most), np.where(now < -THUMB - .5, -soft(-now, THUMB), now))
            if now.max() > most + .5 or now.min() < -THUMB - .5: new = np.where(now >= 0, soft(now, most), -soft(-now, THUMB))   # the whole move gets the same softening, so nothing jumps
            k = worst.setdefault(s, [0, 0]); k[0] = max(k[0], np.abs(now).max()); k[1] = max(k[1], np.abs(new).max())
            if check or np.allclose(now, new): continue
            r = (q * Q.from_rotvec(np.radians(now - new)[:, None] * np.cross(B[s][1], B[s][2]))).as_quat(); r *= np.sign((r * q0).sum(1, keepdims=True))
            b[o:o + x['count'] * 4 * d.itemsize] = (np.round(r * 32767) if norm else r).astype(d).tobytes()
    if not check: Path(path).write_bytes(bytes(b))
    print(f'{Path(path).relative_to(M)!s:26}', {s: f'{k[0]:.0f} -> {k[0 if check else 1]:.0f}' for s, k in worst.items()})


if __name__ == '__main__':
    only = [x for x in sys.argv[1:] if not x.startswith('-')]                 # e.g. solar = only the files with that word in their name
    for f, (body, limit) in FILES.items():
        if only and not any(x.lower() in f.lower() for x in only): continue
        calm(M / f, M / body, limit, '--check' in sys.argv)
