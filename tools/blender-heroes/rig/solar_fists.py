"""Three punches for a hero without a weapon (switch `tessSword`, the owner, Dec 30): out of the free move pack, carried over to the Warrior's body like hits one and two (solar_pack.py). Both arms stay the pack's.

node tools/heroes/pack-dump.mjs /tmp/p1.json Punch_Jab Punch_Cross --glb=<UAL1_Standard.glb>      node tools/heroes/pack-dump.mjs /tmp/p2.json Melee_Hook --glb=<UAL2_Standard.glb>
node tools/heroes/arm-dump.mjs /tmp/arms.json      (packs: moves/ on the branch originals; solar_moves.glb: heroes/ there)
python3 tools/blender-heroes/rig/solar_fists.py /tmp/arms.json <folder with solar_moves.glb> /tmp/p1.json /tmp/p2.json
Writes assets/models/open/solar_fists.json. Played by js/openCamera/body.js."""
import json, sys
from pathlib import Path
import solar_pack as P
import solar_true as T
from solar_moves import Hero

# (second in his hit, second in the pack's clip). The blow stays where the game has it: .15, .15, .24 (SWINGS in js/data/openCombat.js)
P.TIME.update({
    'light1': ('Punch_Jab', [(0, 0), (.06, .075), (.10, .12), (.15, .21), (.21, .30), (.30, .46), (.42, .62), (.55, .75)]),
    'light2': ('Punch_Cross', [(0, .08), (.06, .17), (.10, .22), (.15, .30), (.22, .42), (.31, .62), (.42, .80), (.55, .95)]),
    'light3': ('Melee_Hook', [(0, 0), (.09, .10), (.17, .175), (.205, .215), (.24, .262), (.30, .32), (.40, .38), (.55, .43), (.72, .455)])})
D = [json.loads(Path(f).read_text()) for f in sys.argv[3:5]]
H = Hero(sys.argv[2]); out = {}
for n in ('light1', 'light2', 'light3'): d = next(d for d in D if P.TIME[n][0] in d['clips']); out[n] = P.write(*P.packed(H, P.take(H, d, n)))
f = T.OPEN / 'solar_fists.json'; f.write_text(json.dumps(dict(fps=60, bones=T.NM, clips=out))); print(f, f.stat().st_size // 1024, 'KB')
