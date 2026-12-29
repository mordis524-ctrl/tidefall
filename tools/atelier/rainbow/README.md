# How the two rainbow portal bosses were made
Raw models, pictures, both `.blend` files and the working files: branch `originals`, bosses/rainbow-unicorn/ (JOB.md there says what is what). The scripts expect the working files in /home/claude/work and this project in /home/claude/tidefall.

**To change a move:** put these scripts and the files of `work/` from the branch into /home/claude/work, change the numbers in `moves.py`, then `bash all.sh r` (first form), `u` (demon) or `ru`. It bakes the moves, builds the `.blend` and the game file. `view`: `node shots.mjs out.jpg 4 600 520 plain unwrapped:bite:.89:60:0:3:1.9:1.5` (form, move, second, angle, tilt, distance, height, forward).

| Step | Script |
|---|---|
| Unpack, turn to the front | load.py, prep.py |
| Measure wheels and one chassis | feet.py, chas.py |
| Light body (keeps teeth, eyes, edges) | low.py |
| New wheels and chassis, all 16 loose | parts.py |
| Fine detail baked on | bake.py |
| Colors, ember cracks, glow, eyes | paint.py, eyes.py (`bash all.sh ru paint` after a change) |
| 70 bones and who follows which bone | skel.py, checked by odd.py (names the worst stretches) |
| How a pose is written, legs, swinging hair | pose.py |
| Every move | moves.py |
| Blender: .blend and game file | build.py, light.mjs (stores numbers smaller; needs @gltf-transform/core, extensions, functions) |

Needs: `pip install bpy pymeshlab xatlas embreex trimesh opencv-python-headless mapbox_earcut shapely`, `apt install libopengl0`.
