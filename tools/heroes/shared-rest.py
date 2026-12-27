"""THE MASTER'S RESTING POSE for js/sharedMoves/fit.js: how the Warrior (heroSolar), whose moves everybody shares, stands when nothing plays.
Run again only when his body gets new bones or proportions, not for new moves:   python3 tools/heroes/shared-rest.py
Writes js/sharedMoves/masterRest.js: bone -> [x, y, z (meters), quaternion x, y, z, w], as they stand in the world."""
import json, struct
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as R
ROOT = Path(__file__).resolve().parents[2]; b = (ROOT / 'assets/models/hero_solar.glb').read_bytes(); n = struct.unpack('<I', b[12:16])[0]; N = json.loads(b[20:20 + n])['nodes']
par = {c: i for i, x in enumerate(N) for c in x.get('children', [])}
def world(i):
    x = N[i]; p, r = np.array(x.get('translation', [0, 0, 0.])), R.from_quat(x.get('rotation', [0, 0, 0, 1.]))
    if i not in par: return p, r
    P, Q = world(par[i]); return P + Q.apply(p), Q * r
want = json.loads((ROOT / 'assets/models/open/solar_pack.json').read_text())['bones'] + [s + f for s in ('LeftHand', 'RightHand') for f in ('Index1', 'Pinky1')]
at = {x['name'].split('mixamorig')[-1].lstrip(':'): i for i, x in enumerate(N) if 'mixamorig' in x.get('name', '')}; out = {}
for k in want: p, r = world(at[k]); out[k] = [round(float(v), 5) for v in (*p, *r.as_quat())]
(ROOT / 'js/sharedMoves/masterRest.js').write_text('// Written by tools/heroes/shared-rest.py: how the Warrior stands when nothing plays. Don\'t change it by hand.\nexport const REST = {\n' + ''.join(f'  {k}: {json.dumps(v)},\n' for k, v in out.items()) + '};\n'); print(len(out), 'bones')
