# The new Drowned Keep

A full redesign of the inside, for the camera behind the hero. **Step 1, the shape in plain gray, is built** (Dec 26, 6 pm), switch `newKeep`, **off for everybody**. Step 2 waits for his answers. The old Keep, `demoKeep` and `openKeep` stay exactly as they are, the demo uses them. The outside (cliff, tower, locked door) belongs to the New Bellwake chat: docs/NEWBELLWAKE.md.
**The drawing:** https://claude.ai/artifact/CUma2tkKPNeJMjauqdwNQt . He may draw on it, so look at it again before you build.

## What the owner said (Dec 26)
- Real walls, so it feels like a keep. Not ocean everywhere. Less cartoony, but still his world.
- You go in at the top and climb down into flooded halls. Every boss room is wide and open, for several players. Fixed rooms, with secrets.
- He asked if there is enough room for the feel he wants, so the halls and the shaft grew and two side paths came in. **3:36 pm: "I like this."** That is a yes to the layout as a whole. The ideas marked (idea) below were on the same board, he didn't talk about them one by one.
- Enemy models need to be cleaner, like in the Dandledown, and the fights change with them. Probably the first dungeon to be finished: it should be really cool.
- The blacksmith is freed here, the boat's iron comes from here. The Captain's fight was really fun: keep it, floor size included.

## The layout (floor = meters above the sea, sizes in meters)
| # | Place | Floor | Size, height | What |
|---|---|---|---|---|
| 1 | Broken tower | +47 | the way in | a stair winds down into the dark |
| | **The shaft** | +47 to -28 | 36 across | the heart: every hall opens onto it, you see how far down it still goes. Ring balconies, eleven ropes hang all the way down |
| 2 | Toll Gate | +29 | 30 x 25, 10 | first fight |
| 3 | Drying Room | +24 | 30 x 25, 10 | coats on lines, some aren't empty |
| 4 | Landing | +19 | bridge across the shaft | safe place with a fire |
| 5 | The Lock | +8 | 30 x 25, 10 | a great wheel lets the water out of the lower halls (idea: replaces the tide that comes by itself) |
| 6 | Captain's Table | +1 | 35 x 35, 16 | the Captain. A hole in the outer wall: the only view of the sea |
| 7 | Drowned Chapel | -14 | 30 x 25, 10 | quiet, water on the floor |
| 8 | Cells | -14 | 12 x 12 | behind the chapel: blacksmith and iron (idea: the Captain has the key) |
| 9 | Eleven Ropes | -28 | the bottom of the shaft | the hardest fight |
| 10 | Toll House | -28 | 40 x 40, 17 | the Tollkeeper (idea: when he falls the sea breaks in and lifts you up the shaft to the tower) |

- **Side path, the Lookout:** from the Toll Gate past a secret to a balcony high over the Captain's room, then down to it.
- **Side path, the flooded cellar:** from the Lock past a secret down into the back of the chapel.
- **Three secrets:** beside the Lookout, behind the Lock, under the altar. **What they hold (his yes, Dec 26, 6:05 pm, "that sounds perfect"):** beside the Lookout the coins of the Unpaid Toll, behind the Lock a Tidestone, under the altar (the hard fight) the soul of somebody who drowned here, with an echo that tells their story. Whose soul: open. Comes in step 3.
- **Gone:** Beach of Bells, Long Causeway (open sea). The coins of the Unpaid Toll become one of the secrets. The altar's bell puzzle needs a new clue, its old one lay on the beach.
- About 9,000 square meters of floor (estimate), today's rooms have 6,000.

## Step 1, as it is built (Dec 26)
**To play:** `?play&zone=drownedKeep&lvl=6&new=nearAll,newKeep`. `&room=5` starts at the door of place 5 (1 to 10). Alone and only the Warrior: co-op and the demo turn the switch off.
| What | Where |
|---|---|
| All places, ways, sizes, heights, doors, words | `js/data/dungeons/newKeep.js`. x east, z south, heights above the sea. The Captain stays at 0, 0, the shaft stands at 45.3, 0 |
| **Floors above each other** (pure) | `js/runs/deep/floors.js`: the building is a list of surfaces, every question is answered from the height of the one who asks. Enemies stand on the lowest floor of a spot, never on stairs |
| Heights in the game | the game stays flat, `js/land/lift.js` raises it like in the Dandledown. `js/openCamera/deepKeep.js` = camera, falling, what isn't drawn. `js/zones/maps/newKeep.js` = the zone |
| Doors, altar | `js/runs/deep/rules.js`, on top of `js/runs/mapDirector.js` |
| The gray picture | `js/kit/deep/gray.js`, `props.js`, tones `js/data/deepLooks.js`. **Step 2 replaces these.** One mesh for each hall or passage, `sees` in deepKeep.js hides what is more than 4 doors away |

- **Measured:** building 30,600 triangles. A picture has 295,000 to 350,000 in all (nearly all of it hero and effects), 63 to 223 drawings. Today's finished Keep: middle 490,000, most 843,000. 40 moving enemies at the bottom: about 1 million. So the shaft is not too heavy, no mist needed. Real FPS: only he can tell.
- **Floor:** halls 7,500 m², passages 1,600, stairs and landings 1,900.
- **Order of the doors:** Toll Gate opens the next stair, the Lock the stair to the Captain, Lock and Captain together the way to the chapel and the bottom, the Captain the cells, Eleven Ropes the last door. Past the Lookout one meets the Captain before the Lock: then one goes up to the Lock afterwards. Out of the cellar one gets up to the Captain, not past him.
- **Falling (Claude's pick, ask him):** up to 14 m like everywhere, it hurts. Deeper, or past a shut gate: the picture goes dark and he stands where he last stood safely, 8 % of his health gone.
- **Checks:** `node tools/deep/check.mjs` (every way, no browser), `walk.mjs main` and `walk.mjs side` (real keys, every fight and door, both bosses), `falls.mjs`, `holes.mjs` (no gap in any wall), `doors.mjs` (falls in a fight, `&room=`, nobody loads it without the switch), `look.mjs <folder>` (pictures and price).
- **Weak:** the camera can stand in one of the Captain's columns when he raises one right behind the hero. No arrows yet on a way that opens. Stand-ins for chests in the secrets. The ropes hang close to the camera at the bottom.

## Read this before you build: two problems (both solved in step 1, kept for the reasons)
1. **The game knows one floor for each spot.** `floorAt` in js/runs/mapLayout.js gives one height per (x, z), bridges and js/land/tunnels.js give two in narrow places. The drawing shows halls right above each other, because it is a cut. **So the halls stand around the shaft like petals,** each in its own direction and at its own height, set back by a walled passage of about 8 to 10 m (closer they bump into each other). From inside it looks as drawn, and closed passages hide rooms nobody is in. **Only the shaft itself needs several floors:** bottom, bridge, balconies, stairs. Let some of the way down run through the passages, so the stairs pass over themselves as little as possible.
2. **Speed.** A shaft 36 m wide and 75 m deep shows a lot at once. Build it first, plain, with stairs and moving enemies, and count triangles and draw calls. Too heavy: mist hides the bottom.

Also: falling is real here. 75 m would kill. Suggestion, ask him: you land in the water and climb out at the last safe place with a little less health, like over today's kerbs (`FALL.sea`). Water one walks in is at most .7 m deep. Two players: the halls hang on `openKeep`'s camera, which is off in co-op today.

## Three steps, he plays after each
1. **The shape, plain gray:** first the shaft alone (speed, stairs, falling, camera), then halls, passages, side paths, secrets, doors, with today's enemies standing in. A script walks every way. Test link in docs/TEST_LINKS.md.
2. **The beauty:** stone, light, water, things that tell a story. Look at free ruin and dungeon packs first (docs/PACKS.md for the license rules, he uploads them).
3. **The life:** cleaner Sailor, Gunner, Crab and Skeleton (new paint, thin line, same bones, as `nearFoes` did in the Dandledown), the Tollkeeper's look and his fight for this camera, blows one can read from the front, chests, secrets.

## Open, waits for his word
- **The strip of beach outside: settled.** His yes on Dec 26, 5:19 pm ("as long as you can still find a good way to do it"). It was already done in step 2 of the new Bellwake: the sea stands .42 m deep at the foot of the cliff and gets deeper after about 20 m (`KEEPAT` in js/data/land/newvale/shape.js).
- **Two ways in, the owner's idea (Dec 26, 5:51 pm). Not built yet.** One starts at the tower on top. The big gate at the water is locked for whoever comes there first. **The blacksmith gives you the key** (6:03 pm: "If we're going to save the blacksmith in the drowned keep, then he could give it to you"; saving him here is decided in the story document). With it the gate opens for good: one leaves through the bottom, and can come back in there and start in the bottom room.
  - **Mind the heights:** the gate stands at sea level, the Toll House 28 m below. Claude's proposal: when the Tollkeeper falls, the sea breaks in and lifts you up to the gate instead of all the way to the tower, and behind the gate a stair leads down to the bottom. The gate is on the same height as the Captain's Table (+1), so its stair must not be a way around him while it is locked.
  - **The key comes before the last boss** (the cells open after the Captain). So the stair behind the gate ends outside the Toll House, and that door still needs Eleven Ropes. Nobody skips a fight.
  - **Claude's pick:** freeing him is a must, the last stairs open only after that. Otherwise somebody beats the Tollkeeper and stands at a locked gate without a key. No change of morality.
  - **What he saw (5:43 pm):** the tower on top looks like "a room up top, but that's not the keep". Up there the game says "The high shelf", at the water "The beach". Both places have to say The Drowned Keep. That belongs to the New Bellwake chat.
- What happens when you fall down the shaft (Claude's pick is in, see step 1).
