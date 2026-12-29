"""The new Warrior climbs onto a low rock and slides down a steep one (switch `cleanFalls`, Dec 29): two moves of the free pack on his own bones.

git fetch --depth 1 origin originals, then moves/UAL2_Standard.zip (unzip outside the repo) and heroes/solar_moves.glb
node tools/heroes/pack-dump.mjs /tmp/pack.json --glb=<UAL2_Standard.glb> ClimbUp_1m Slide_Loop
node tools/heroes/arm-dump.mjs /tmp/arms.json python3 tools/blender-heroes/rig/solar_clean.py <folder with solar_moves.glb> /tmp/pack.jsonpython3 tools/blender-heroes/rig/solar_clean.py <folder with solar_moves.glb> /tmp/pack.json python3 tools/blender-heroes/rig/solar_clean.py /tmp/arms.json <folder with solar_moves.glb> /tmp/pack.json

Quaternius, Universal Animation Library 2, CC0. Every bone turns in the world as the plain figure's does, from his own resting pose (solar_pack.py, `take`). His hips keep the height they have in the pack:
the game moves him up the rock and down the slope (js/openCamera/clean.js). Writes assets/models/open/solar_clean.json."""
import json, sys
from pathlib import Path
import numpy as np
import solar_pack as K
import solar_true as T
from solar_moves import Hero
# our name: his clip, [(second in the pack's clip, second in ours)...]
K.TIME.update(climb=('ClimbUp_1m', [(0, 0), (.24, .20), (.50, .40), (.664, .55)]), slide=('Slide_Loop', [(0, 0), (1.98, 1.98)]))


def main():
    H = Hero(sys.argv[2]); D = json.loads(Path(sys.argv[3]).read_text()); H.ground = lambda c, most=None: c; out = {}
    K.TIME = {n: (c, [(b, a) for a, b in k]) for n, (c, k) in K.TIME.items() if n in ('climb', 'slide')}
    for n in K.TIME: a, q, h = K.packed(H, K.take(H, D, n)); out[n] = K.write(a, q, h)
    f = T.OPEN / 'solar_clean.json'; f.write_text(json.dumps(dict(fps=60, bones=T.NM, clips=out))); print(f, f.stat().st_size // 1024, 'KB')


main()
