# Nolan, the main hero

## LOCKED IN (Jan 1, 2027): `nolan_meshy_locked.glb` is the new Nolan
The owner's Meshy model "Young Adventurer in Blue Vest" (task 01a2d252-81db-7723-b948-9d9e02197406), untouched, 809,074 triangles. Picture: `nolan_meshy_locked.png`.
Build the next game Nolan from this file. Everything below is the history of the earlier one, its files stay.


**His look was locked in by the owner on Dec 28, night. Use these two pictures:**
- `nolan_v2_front.png` and `nolan_v2_back.png`: new hair and face, big collar, clean coat (ChatGPT, from Meshy's agent picture).

Old, don't build with these:
- `nolan_front_picture.png` and `nolan_meshy_1.glb`: his first picture and Meshy model. The owner does not like the hair ("a flock of seagulls", "an 80s rock band" from the side).

**State (Dec 29, afternoon): FINISHED, RIGGED AND IN THE GAME, off (switch `nolan`). Waits for the owner's test.** The owner said yes to part 1. Everything about the finished hero is in docs/NOLAN.md on main: what is where, numbers, checks, weak spots, the test link is on top of docs/TEST_LINKS.md.

**What is still open here:** the lantern and the loose rope ends (a job of their own, see Rules). The lantern hangs on the empty bone `x_lantern` on his left hip.

**Part 1, what he was made from:**
- `part1/nolan_low.glb`: 29,828 triangles, 1.75 m tall, feet on the ground, front = +z, A-pose, no bones. Two objects: `body` and `knot` (bun, hair tie, loose ends), so the knot can have its own joint.
- `part1/nolan_dye.png`: red = blue cloth, green = rope trim and rope belt, blue = brass buckles. `part1/nolan_dye_lining.png`: gold lining and cuff. The game's dye shader (js/looks/dye.js) knows three zones, the lining needs a fourth. The two patches and the shoulder stitches are in no zone on purpose.
- `part1/scripts/`: how it was made, from nolan_meshy_3.glb. Order: load, classify, edit (lock, clean-up), slim, uvbake (needs knot), dye, final, pack. All in one folder with src/ beside them. Needs bpy, trimesh, embreex, pymeshlab (apt: libopengl0), xatlas, scipy, Pillow, matplotlib.
- The knot stands 2.1 cm clear of the collar. When he looks up it can still meet it: part 2 has to test that.
- (Tested in part 2: the knot stays clear, the collar leans with his head.)
- The loose front strands are still one piece with the hair at their roots, but hang free of the face, so joints can move them without a cut.
- Small things left: tiny dark specks where hair and collar meet in front, gold edge under the boot cuffs (came with the Meshy model).

**Part 2, done:** `tools/blender-heroes/rig/nolan.py <this part1 folder>` on main makes the finished file from `nolan_low.glb`, the two dye maps and `nolan_marks.npz` (which corners are loose hair and knot).

**Before (Dec 29):** **`nolan_meshy_3.glb` is Nolan, locked in by the owner.** No new Meshy model. The hair in back gets finished in Blender, for no credits. Not rigged. 1,061,616 triangles, so it has to be slimmed down (the other heroes have about 30,000).
- Good: face, side of the head, collar, coat, arms, pants, boots. The back of the coat is plain.
- Missing on the hair, compared with `nolan_v2_back.png`: the low knot, and the cream lock, which stops at his temple and has to run back into the knot.
- An earlier Smart Topology try (Dec 29, only on his Meshy account, "Rogue Tide Adventurer") is worse: hook-shaped front lock, angry face, no knot.

## Rules
- **The owner does not rig him on the Meshy website.** Claude rigs him in Blender (AGENTS.md, "Characters"), on the heroes' 52 bones with fingers, so he can use the shared moves.
- His face must not look like a Disney character, and not like a photo.
- Hair: dark brown, small low knot just above the collar, one thick cream lock from above his left eye back into the knot. The loose front pieces and the knot get their own joints. Nothing may clip the collar.
- The lantern and the loose rope ends are separate pieces with their own swing, and collision that keeps them off his legs.
- His left arm has the sleeve with the gold cuff. His right arm is bare with the wrapped forearm.
- Height: 1.75 meters.

## Was to fix, done Dec 29
- Eyes a little more sea-green, less blue.
- The rope belt is missing in the back picture. It goes all the way around him.
- The back of the coat stays plain blue, for a symbol.
- Keep the dye areas apart: blue cloth, rope trim, gold lining, brass.
