"""One name for every bone, whichever of our two skeletons a body has. The list is js/data/boneNames.js, the same one the game reads."""
import json, re
from pathlib import Path
LIST = json.loads(re.search(r'/\*json\*/(.*)/\*end\*/', (Path(__file__).resolve().parents[2] / 'js/data/boneNames.js').read_text(), re.S).group(1))
NAMES = dict(LIST['both'])
for s, side in (('l', 'Left'), ('r', 'Right')):
    NAMES.update({n[:-1] + s: side + to for n, to in LIST['left'].items()}); NAMES.update({f'{f}_0{i}_{s}': f'{side}Hand{to}{i}' for f, to in LIST['fingers'].items() for i in (1, 2, 3)})
def usual(name): return NAMES.get(name) or name.replace('mixamorig:', '').replace('mixamorig', '')
