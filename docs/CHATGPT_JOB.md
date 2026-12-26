# ChatGPT's job: the island kit in Blender

**Out of date (Dec 26), don't give this to ChatGPT.** It sends it into this repo, and the owner doesn't want that anymore. New jobs: docs/SCULPT_SHEET.md and docs/SCULPT_HOUSE.md.

Written Dec 22 (night) by Claude with the owner. This runs at the same time as Claude's big job, so the limits below matter.

## Limits
- New branch `chat/island-kit` from the newest `main`. Don't merge it. Claude reviews it first.
- Only touch: `assets/models/blender/island/`, `tools/atelier/island/`, the four shore pieces named in part 1 (their GLB, JSON and script), and ONE entry at the top of `HANDOFF.md` on your branch.
- No game code, no css, nothing placed in the game, no paid services, no Meshy.
- Claude is making these right now, so don't make them: the title screen (castle, lighthouse, cliffs), the health bar and Bag, boss health bars and fights, zone titles, Keep walls and floors.
- Two tries per piece at most. If it is still under 9, write down why and go on.
- Commit and push after every finished piece. Stop when about 3% of your weekly usage is left, and use that for the handoff entry.

## Read first
`AGENTS.md`, `docs/LOOK_STANDARD.md`, and the two shore kit entries near the top of `HANDOFF.md` (yours, and Claude's review with scores). Use the same paint and forge helpers in `tools/atelier/` as the shore kit. Your boat, dock lantern and manta are the level to match.

## Part 1: finish the shore kit
1. `net_rack` (8.8): thicker cords that still show from the game camera.
2. `driftwood_arch` (8.8): the hanging glass charms must show from above. Hang them lower and outside the crown.
3. `garden_turtle` (8.8): the tree on its back reads as lumps. Give it full, layered pink blossoms: wine dark underneath, pale pink on top.
4. `lantern_jelly` (8.6): the game camera only sees the bell. Make the bell itself beautiful from above, and let the lights spread out past its edge.
5. New `dock_board` (in `island/`): a straight dock piece like `dock_straight`, with one long side open for stepping into the boat, and a low step, because the boat's deck is 0.39 m lower.

## Part 2: three small workplaces for the island
The island starts almost empty and people move in as the story goes. Each building belongs to one person and must be recognized at a glance from above. Make them in this order.
1. `island_forge`, the blacksmith: open front, stone hearth with glowing coals, anvil, water barrel, tool rack, crooked chimney. Colors: brick red, dark iron, warm orange glow. One loop, `idle`: the coals pulse and the bellows breathe.
2. `stonecutter_hut`, the person who cuts Tidestones: a small round hut with a big crystal growing through the roof, a workbench with a grinding wheel, and trays of teal, pink, gold and purple gems. Colors: slate blue, tan, brass, teal glow. One loop, `idle`: the wheel turns and the crystal glows softly.
3. `class_master_pavilion`, the person who teaches heroes: an open pavilion of pale wood with a deep red roof, a round floor with five plain symbols (sword, dagger, bow, star, paw), and hanging lanterns. Colors: ivory, deep red, gold. One loop, `idle`: the lanterns sway.

## Part 3: only if usage is left
4. `wreck_bow`: the broken front of a ship half sunk in the sand, with soft moss, shells and one lantern still lit. It is the landmark where the hero wakes up.
5. `beach_fire`: a small campfire with driftwood seats. One loop, `idle`.

## Size and format
- Meters, Y up, front faces +Z, stands on local Y 0. A hero is 1.9 m tall. Doorways are at least 2.6 m tall.
- Buildings fit in 6 x 5 m. The camera looks down from the front, so keep the front open and never let the roof hide the person or the workbench.
- Up to 15,000 triangles and 1 MB each for buildings, 6,000 and 400 KB for the rest. One embedded 1024 x 1024 WebP, plus a separate glow picture where it glows.
- No letters or words on signs. Use a picture. File names and text never say "ferry" or "ferryman".
- Colors must be easy to change later: keep each main color in its own clear area.
- A JSON beside each GLB: `clips` as in the shore kit, `stand: [x, z]` (where the person stands), and `blocks`: a list of `[x, z, width, depth]` boxes players can't walk through.

## Done means
- Every piece was looked at beside the Warrior, close up and at the game's camera distance, and you gave it an honest score out of 10.
- Loops start and end on the same pose.
- The handoff entry has a table: piece, size, triangles, score, clip lengths, anything still weak, and which parts of this list you didn't reach.
