# The Winged One: rebuild or change her
A test: how far can a finished Meshy sculpture go when it is one solid piece, in a flying pose, with cape, wings and swords stuck to it? Source: `bosses/seraph_community.glb` on the branch `originals`, from the Meshy community page, CC0 (the owner checked her page, Dec 23). Look at her: `seraph-test.html?look`. State and plan: `docs/handover/seraph.md`.

    pip install bpy trimesh scikit-image xatlas opencv-python-headless scipy meshoptimizer
    export WK=/tmp/sw/ && mkdir -p $WK && cd tools/atelier/seraph && gcc -O3 -march=native -ffast-math -fno-finite-math-only -shared -fPIC -o $WK/ras.so ras.c -lm
    python3 cut.py <original.glb>     cuts her into armor, wings, swords by material (1 min)
    python3 cloak.py                  her own torn cape as a flat picture for the moving strips
    python3 make.py                   fewer triangles, helm, detail baked into pictures (30 s)
    python3 ship.py 1                 bones, clips, pictures into assets/models/seraph/ (leave the 1 out after a change in clips.py only). Also says what is stretched

| File | What |
|---|---|
| `bones.py` | where the joints are, which bone holds what, the fan of the feathers |
| `helm.py` | feather helm and the dark suit under the armor (both new, not in the sculpture) |
| `clips.py` | how she moves |
| `look.py`, `ras.c` | a small fast viewer for checks |
| `js/data/seraph.js` | every color. The pictures only say how light a place is, what is gold and what glows |
| `js/boss/seraph/body.js`, `cloak.js` | paint and light, moving cloak |

Good to know
- Only her right half is baked. The left is the mirror, so every picture is twice as sharp. Her left leg was half hidden, it is the right one mirrored.
- The metal picture of a Meshy model tells armor from cloth. That is what made the cutting possible.
- The swords lead and the hands follow (`sword*.w`, `sword*.d`). What her arms can't reach, ship.py puts right.
- Shoulder plates are cut loose from the arms. Otherwise they stretch when she lifts the swords.
