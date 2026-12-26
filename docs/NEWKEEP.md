# The new Drowned Keep

A full redesign of the inside, for the camera behind the hero. **Nothing is built yet.** Switch: `newKeep` (to be made, **off for everybody**). The old Keep, `demoKeep` and `openKeep` stay exactly as they are, the demo uses them. The outside (cliff, tower, locked door) belongs to the New Bellwake chat: docs/NEWBELLWAKE.md.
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
- **Three secrets:** beside the Lookout, behind the Lock, under the altar. What they hold is his choice.
- **Gone:** Beach of Bells, Long Causeway (open sea). The coins of the Unpaid Toll become one of the secrets. The altar's bell puzzle needs a new clue, its old one lay on the beach.
- About 9,000 square meters of floor (estimate), today's rooms have 6,000.

## Read this before you build: two problems
1. **The game knows one floor for each spot.** `floorAt` in js/runs/mapLayout.js gives one height per (x, z), bridges and js/land/tunnels.js give two in narrow places. The drawing shows halls right above each other, because it is a cut. **So the halls stand around the shaft like petals,** each in its own direction and at its own height, set back by a walled passage of about 8 to 10 m (closer they bump into each other). From inside it looks as drawn, and closed passages hide rooms nobody is in. **Only the shaft itself needs several floors:** bottom, bridge, balconies, stairs. Let some of the way down run through the passages, so the stairs pass over themselves as little as possible.
2. **Speed.** A shaft 36 m wide and 75 m deep shows a lot at once. Build it first, plain, with stairs and moving enemies, and count triangles and draw calls. Too heavy: mist hides the bottom.

Also: falling is real here. 75 m would kill. Suggestion, ask him: you land in the water and climb out at the last safe place with a little less health, like over today's kerbs (`FALL.sea`). Water one walks in is at most .7 m deep. Two players: the halls hang on `openKeep`'s camera, which is off in co-op today.

## Three steps, he plays after each
1. **The shape, plain gray:** first the shaft alone (speed, stairs, falling, camera), then halls, passages, side paths, secrets, doors, with today's enemies standing in. A script walks every way. Test link in docs/TEST_LINKS.md.
2. **The beauty:** stone, light, water, things that tell a story. Look at free ruin and dungeon packs first (docs/PACKS.md for the license rules, he uploads them).
3. **The life:** cleaner Sailor, Gunner, Crab and Skeleton (new paint, thin line, same bones, as `nearFoes` did in the Dandledown), the Tollkeeper's look and his fight for this camera, blows one can read from the front, chests, secrets.

## Open, waits for his word
- **The strip of beach outside.** The Keep's cliff stands behind about 20 m of beach, so it doesn't look drowned. Suggestion: take that piece out, so the sea hits the wall, shallow enough to wade past. Asked twice, not answered. Don't change it before he says yes.
- What the three secrets hold. What happens when you fall down the shaft.
