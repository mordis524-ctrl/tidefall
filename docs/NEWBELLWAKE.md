# The new Bellwake Vale

A full redesign of the first land, made for the camera behind the hero. Switch `newBellwake`, **off for everybody**. The old Bellwake (`js/zones/bellwake.js`) stays exactly as it is. Zone id `newBellwake`, code word in shared files `NEWVALE`.
**To play:** `?play&zone=newBellwake&lvl=10&new=nearAll,newBellwake`. `&spot=<id>` starts somewhere else (ids: `spots` in land.js, for example `cave`, `inCave`, `clearing`, `lookout`, `castle`, `keep`, `mill`).

## The owner's words (Dec 26)
"A beautiful world of adventure, like Xenoblade Chronicles mixed with One Piece." It climbs from the beach to a castle, so there is always something above you to walk toward, and you can look back down. Large and in charge. If a part feels empty, make the land smaller. No lines on the ground. Three steps, he plays after each one: **1 the shape, 2 the beauty, 3 the life.**
**For everything from now on (Dec 26, 1:08 pm):** plan with the camera behind the hero and its way of playing.

## Where things are (meters, x east, z south, north is up the hill)
| Level | Height | What |
|---|---|---|
| Beach | 1 to 5 | Pier and landing [30, 214]. Free room for the wreck beside it, around [72, 176]: nothing stands there on purpose, the story isn't decided. Village gate [-186, 150]. Narrow strand all around the island |
| Meadow | 15 to 24 | Saffron Mill [-78, 58] |
| High shelf | 39 to 47 | Brasscap's field [-35, -30], free to 25 m. The Drowned Keep on the west cliff [-166, -114], door on its east side |
| Castle | 68 | Castle [0, -174], Orren's court in front of the gate [0, -125], free to 19 m. The one lookout [-32, -75]. The closed way to the Dandledown [136, -182] |
| Forest | 6 to 45, a slope along the east side | Path in from the beach [196, 112] and out on the shelf. Mistralune's clearing [205, -28], free to 29 m, ring of old trees |

- **The road** from the boat to the castle gate: 700 m, about 90 seconds at a run.
- **The cave** (`CAVE`): from the western strand [-246, 38] under the meadow, through a high hall, out on a ledge over the sea beside the Keep [-207, -62]. 36 m up, 38 seconds.
- **The stream:** pond by the castle, three falls, past the mill, into the sea. Three bridges.
- **Mistralune's walk** (`ROUTE`): 680 m, no trunk nearer than 8 m to his middle.
- **Four hiding places** (`hideWest`, `hideNorth`, `hideEast`, `hideSouth`): only the ground is shaped, chests come in step 3.
- **The grotto** [138, -122]: an empty hollow with a narrow way in from the forest. **Don't build it before he has picked one of the two ideas.** Both were given to him on Dec 26 when step 1 was done: **(A) the hanging pool,** 9 out of 10: the water runs up the walls and gathers in a still pool on the ceiling, fish swim over your head, the floor is dry. Reason: a boat piece is stuck up there, and he brings it down with a jump attack. **(B) the white quarry,** 7.5 out of 10: bare chalk white, where the castle's stone was cut, with a giant king lying half carved in the rock. Reason: his closed stone hand holds a soul.
- **Village gate:** the village's own street, hoisted upright on ropes. It folds down one day and one walks over it. Shut.

## His walk through step 1 (Dec 26, 2:47 pm), by the numbers on his map
**The layout is right** ("a really good layout"). Good as they are: landing, room for the wreck, beach road, mill (put good things around it), both meadows, shelf road, Brasscap's field, castle road, castle, forest path, Mistralune's clearing, cave, all four treasure places.
**Decided**
- **No lookout as a thing of its own.** The big beautiful view of a land is a scene that plays the first time a hero enters it, never again.
- **Something hidden behind a waterfall,** at least one of the three.
- **Waterfalls:** beautiful; a little thicker at the top, thinner on the way down.
- **Crabs on the western beach** in front of the cave, a place to level.
- **The castle court is a boss place:** make sure there is room. (Measured: 60 m of free ground across, 38 m kept clean in front of the gate. Keep at least 50 m clean.)
- **The castle is not entered from here,** it becomes a zone of its own.
**Open, waits for his word** (don't build)
- **The Drowned Keep** may move to the northwest shore between the two treasures [-215, -145], built into the cliff, so nobody sees how big it is and it looks drowned. Its old place would get something else.
- **The village:** how a town is seen from higher up, for every town in the game.
- **The grotto:** he wants the look of the old Vale's cavern ([-202, 0] in js/zones/bellwake.js), and asks: small, or larger with a loading screen?
- **The way up to the Dandledown** [136, -182] and Orison's part in it.

## How it hangs together
| What | Where |
|---|---|
| Shape, all in numbers | `js/data/land/newvale/shape.js` (outlines, heights, `RAMPS`, `STREAM`, `CAVE`, flat places `PADS`) |
| Roads, trees, spots, regions | `land.js` there, colors `colors.js`, buildings and what nobody walks through `buildings.js`, tree sizes `trees.js` |
| The picture | `js/land/newvale/`: index (loop), ground, water, cave, forest, buildings, sky, solid (what the camera must not go through) |
| **A floor under the ground** | `js/land/tunnels.js`, for any land: `withTunnels(bakeHeights(land), [line])`. The hill above stays walkable. Can't be mixed with real bridges yet: here brooks are crossed on raised ground |
| Shared files, one tagged line each | world.js, start.js, lift.js (`H.low`), models.js, newLooks.js, js/openCamera/index.js (`vale.near`), jump.js (`forHero`: in a cave its floor counts) |

- **Trees never vanish.** The lowest leaves hang 6.5 m up or more, and the camera stays below them (solid.js). Keep `clear` in trees.js when real trees come.
- **At the sea:** one wades to about .75 m deep, the rest is shut. Nobody falls off the world.
- **Falls:** real. The beach cliff hurts badly (12 m), a whole level higher up is death. Many cliffs have a ledge halfway.

## Checks
- `node tools/land/newvale.mjs`: size, every place can be reached, no spot without a way out, roads, cave, Mistralune's walk. **Run it after every change of the shape.**
- `node tools/open/newvalewalk.mjs [roads,cave,jumps,sea,fall]`: the real game, played by a script.
- `node tools/open/newvale.mjs <folder> <names or x_z_yaw_pitch[_1 in the cave]>`: pictures.

## Status
**Step 1, the shape: done, waits for the owner (Dec 26). Claude's score 8 out of 10** (a fresh helper gave 7 before the last fixes: waterfall tops, both cave mouths and the camera under the cave roof were repaired after that).
- 167,000 square meters to walk on (215% of the Dandledown), 535 x 435 m, castle level 65 m above the beach, 444 trees.
- 370,000 to 590,000 triangles a picture at the heaviest places, 0 effects built late. **No real FPS yet.**
- Played by script: every road, the cave both ways, 540 jumps along cliffs, in the cave and at the sea. Nobody stuck, nobody out of the world.
- **Weak:** cliffs are painted walls without relief, the west of the meadow and the middle of the shelf feel empty without creatures, the hiding place in the northeast is only open beach, dying anywhere puts one back on the pier.
- **Not checked:** a person playing, real FPS, controller, two players, sounds (there are none of its own).

**For step 2:** everything drawn is a stand-in. Real trees, cliffs from pieces like the Dandledown's, painted flowers and grass, the real castle, Keep and mill, Orison's real model, light. Room left: 200,000 to 650,000 triangles a picture now, the Dandledown has about 780,000.
**For step 3:** creatures and camps, Brasscap, Orren, Mistralune, the crab wedding, chests, the old title card (it is only tied to the id `bellwake` today), map marks.
