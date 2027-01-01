# Glassmaw, the Meshy body: how the game copy is made
From the owner's Meshy body (branch `originals`, bosses/glassmaw/meshy/glassmaw_body.glb, 992,108 triangles) to assets/models/blender/bosses/glassmaw2.glb (36,117 triangles, 3.8 MB, 40 bones, nine moves). The scripts expect to lie in /home/claude/croc with this project in /home/claude/tidefall.

**To change a move or the paint:** copy these scripts there, with everything from bosses/glassmaw/meshy/work/ on that branch. Change numbers in `moves.py`, then `bash all.sh` (moves, Blender, game file). `bash all.sh paint` or `skel` needs the steps below once.

| Step | Script |
|---|---|
| Unpack, find gold and crystals by color | prep.py glassmaw_body.glb (seg.py = shared helpers) |
| Sword and wheel for his right side, the left ones mirrored | fit.py |
| Light body, more triangles on face, teeth, claws, treasures | low.py |
| Color, fine detail, folds, how thick each crystal is | bake.py |
| Dark rock, lava, glass lit where it is thin, gold | paint.py |
| Bones, and who follows which bone | skel.py |
| The nine moves. Feet stay planted, tail and head never sink in | moves.py |
| Blender: .blend and raw file. `BIG` = his size. The ground crystals of the slam are made here (bones shard1 to 7) | build.py |
| Small game file | light.mjs |
| Pictures of any moment, and pressing every button on the page | shots.mjs, live.mjs, view.py |

Needs: `pip install bpy pymeshlab xatlas embreex trimesh opencv-python-headless scipy pillow`, `apt install libopengl0`, and in `npm/`: three@0.170.0, @gltf-transform core, extensions, functions (4), sharp.

**For whoever builds the fight**
- Meters, faces +z, 8.7 long, 2.8 high. Walk covers 1.1 m a second. Same nine names as the old body: Idle, Walk, Attack1 (bite, closes at .90 s), Attack2 (tail swipe to his left, goes through at .95 to 1.3), Attack3 (slam, lands at 1.17, ground crystals 1.2 to 2.3), Hit, Hidden, Entrance (roar 2.5 to 3.4), Death.
- **His fire is not in the clips.** The game sets `emissiveIntensity` of his two materials: dark while hidden, bright at the slam, out when dead. Numbers: `BODIES` and `FLARE` in js/boss/glassmaw/testPage.js.
- "Lit glass" is its own see-through material, drawn after the body.
- He turns up to 32 degrees in the swipe (bone `root`), the blow must follow his tail.
