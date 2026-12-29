# Builds the inside of the new Drowned Keep: stones, light, one file.    python3 tools/atelier/newkeep/build.py [shaft] [halls] [fast]
# -> assets/models/blender/newkeep/<name>.glb (one mesh for each part) and things.json (fires, falls). Needs: pip install bpy embreex, npm packages of pack.mjs.
import sys, time, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from plan import *; import bake
DRESS = 'dress' in sys.argv          # KEEPDRESS: the halls with everything the sea left in them (dress.py), as hallsDress.glb and thingsDress.json. The others stay untouched
want = ['hallsDress', 'shaftDress'] if DRESS else [a for a in sys.argv[1:] if a in ('shaft', 'halls')] or ['shaft', 'halls']; fast = 'fast' in sys.argv; t = time.time(); kits = {}
import shaft, halls
k = Keep(5); shaft.build(k, halls.gates); kits['shaftDress' if DRESS else 'shaft'] = k; print('shaft', len(k.P), 'corners', sum(len(f) - 2 for f in k.F), 'triangles', f'{time.time() - t:.0f}s', flush=True)
if DRESS: import dress          # before the walls are laid: it says which arches are windows
k = halls.Hall(9); halls.build(k); kits['hallsDress' if DRESS else 'halls'] = k
if DRESS: dress.build(k); a = sum(len(f) - 2 for f in kits['shaftDress'].F); dress.shaft(kits['shaftDress']); print('   dress shaft', sum(len(f) - 2 for f in kits['shaftDress'].F) - a, flush=True)
print('halls', len(k.P), 'corners', sum(len(f) - 2 for f in k.F), 'triangles', f'{time.time() - t:.0f}s', flush=True)
bake.run(kits, want, fast, 'thingsDress.json' if DRESS else 'things.json'); print(f'{time.time() - t:.0f}s')
