# The big rock crab (first boss, the cove on Nolan's island)
**State, Dec 30, 2026: the body is done and lies in the project. Nothing in the game loads it yet. The fight is the next job, the plan has the owner's yes (Dec 30, 10:37 pm).** Best with Opus 5.6, high.

**In one sentence:** the boulder one has walked past for days, and one only really hurts him from behind while Minnow keeps him looking at her.

## The body
- **File:** assets/models/blender/bosses/rockcrab.glb (1.4 MB, 24,129 triangles, 46 bones, one mesh, one picture). 5.9 m wide, 3.6 m tall. Already in meters, faces +z.
- **Made by:** tools/atelier/rockcrab/ (build.py says how; then tools/atelier/glassmaw/shrink.mjs). Original: branch `originals`, bosses/rockcrab/.
- **The owner's wish:** no round soft spot low on his back end. Never bring it back. Instead a jagged crack high across the back of the shell, soft blue inside.
- **Two stones break off:** bones `chunk1` (below the crack, first) and `chunk2` (above it). No clip moves them. The game shrinks the bone to almost 0 and throws a stone of its own. After both, the wound is wide open.
- **Score: 9** in the browser from 8 m. Not seen yet: the game's own light and toon paint.

## Clips (seconds)
| Clip | Length | What |
|---|---|---|
| idle, walk, stunned | 3.2, 1.0, 1.8 | loops. Walk covers 1.75 m a second |
| rise | 4.6 | the entrance: a rock, one eye opens at .4, shakes at 1.5, legs come out one side after the other, roar at 3.3 |
| roar | 1.7 | peak at .4 |
| slam | 4.3 | big claw up, **lands at 1.10, stuck from 1.15 to 3.35** (the opening), torn out |
| snap | 1.25 | quick pinch with the small claw, lands at .52 |
| rushWind, rush, rushEnd | .95, .46 (loop), 1.5 | sideways to **his own right**, the big claw first. 7.2 m a second. rushEnd = he sways, short opening |
| fold, folded, unfold | .75, 2.4 (loop), .9 | he is a rock and hits bounce off. Hard from .5, open again at .45 of unfold |
| hurt, crack | .5, 2.4 | crack = a stone breaks off, at .12 |
| fall | 3.4 | the end, he sits down in the sand at 1.35. Then the tide drags him out (the game moves him) |

**He goes down into the ground** in fold, folded, rise and slam. The sand must hide it, so he only folds on flat ground, with a burst of sand.

## The fight (to build)
- Claw slam, sideways rush, rock fold. Minnow throws stones: he turns to her, and she makes him open up when he is folded.
- At two thirds and one third of his health: `crack`, a stone flies off, the wound takes more damage.
- Easy, level 1 or 2. He can't leave the cove: the arch is 5.6 m wide.
- **Only Minnow's approved lines,** they are in the story document (private, never copied into this project). As text, no voice yet.
- Its own switch, off, and one test link. Day three hooks it in when that day is built (docs/NORTHLAND.md, "Step 3").
