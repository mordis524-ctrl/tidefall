# Glassmaw, the Meshy body: how the game copy is made
From the owner's Meshy body (branch `originals`, bosses/glassmaw/meshy/glassmaw_body.glb, 992,108 triangles) to assets/models/blender/bosses/glassmaw2.glb (42,533 triangles, 4.3 MB, 40 bones, nine moves). The scripts expect to lie in /home/claude/croc with this project in /home/claude/tidefall.

**To change a move or the paint:** copy these scripts there, with everything from bosses/glassmaw/meshy/work/ on that branch. Change numbers in `moves.py`, then `bash all.sh` (moves, Blender, game file). `bash all.sh paint` or `skel` needs the steps below once.

| Step | Script |
|---|---|
| Unpack, find gold and crystals by color | prep.py glassmaw_body.glb (seg.py = shared helpers) |
| Teeth, eyes, claws by color | who.py |
| Treasures off the outside, the four big crystals cut free along their creases | glass.py |
| Upper and lower teeth apart (Meshy had melted two of them to both jaws) | teeth.py |
| Everything as parts: body, glowing beds, glass shells, whole treasures in the middle of the glass. Then the light version, more triangles on face, teeth, claws | gather.py |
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
- **Four materials.** "Clear glass" (the four big crystals) needs `clearGlass(material)` from js/boss/glassmaw/glass.js and `renderOrder` 2, without it the crystals look like plastic wrap. "Treasure" = the gold inside. "Lit glass" = the small crystals and the ones of the slam, solid. "Hide and lava" = the rest.
- The version with solid crystals and the gold outside: commit ff804b7.
- He turns up to 32 degrees in the swipe (bone `root`), the blow must follow his tail.
