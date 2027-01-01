# The new Drowned Keep

A full redesign of the inside, for the camera behind the hero. **Steps 1 (the shape) and 2 (the beauty) are built** (Dec 26), switch `newKeep`, **off for everybody**. He walked through it (8:54 pm, loves the look), **his fixes are built** ("The fixes after his walk" below) and wait for his second walk, then step 3. The old Keep, `demoKeep` and `openKeep` stay exactly as they are, the demo uses them. The outside (cliff, tower, locked door) belongs to the New Bellwake chat: docs/NEWBELLWAKE.md.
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
| The picture | see "Step 2, as it is built". The gray one is gone |

- **Measured:** building 30,600 triangles. A picture has 295,000 to 350,000 in all (nearly all of it hero and effects), 63 to 223 drawings. Today's finished Keep: middle 490,000, most 843,000. 40 moving enemies at the bottom: about 1 million. So the shaft is not too heavy, no mist needed. Real FPS: only he can tell.
- **Floor:** halls 7,500 m², passages 1,600, stairs and landings 1,900.
- **Order of the doors:** Toll Gate opens the next stair, the Lock the stair to the Captain, Lock and Captain together the way to the chapel and the bottom, the Captain the cells, Eleven Ropes the last door. Past the Lookout one meets the Captain before the Lock: then one goes up to the Lock afterwards. Out of the cellar one gets up to the Captain, not past him.
- **Falling (Claude's pick, ask him):** up to 14 m like everywhere, it hurts. Deeper, or past a shut gate: the picture goes dark and he stands where he last stood safely, 8 % of his health gone.
- **Checks:** `node tools/deep/check.mjs` (every way, no browser), `walk.mjs main` and `walk.mjs side` (real keys, every fight and door, both bosses), `falls.mjs`, `holes.mjs` (no gap in any wall), `doors.mjs` (falls in a fight, `&room=`, nobody loads it without the switch), `look.mjs <folder>` (pictures and price).
- **Weak:** the camera can stand in one of the Captain's columns when he raises one right behind the hero. No arrows yet on a way that opens. Stand-ins for chests in the secrets. The ropes hang close to the camera at the bottom.

## Step 2, as it is built (Dec 26, night)
| What | Where |
|---|---|
| **The stones** | `tools/atelier/newkeep/`, on top of the outside's kit in newvale/: `shape.mjs` (the shape straight from the game), `plan.py` (walls with doors, vaulted passages, arcades, fires), `shaft.py`, `halls.py`, `build.py`. All of it again: `python3 tools/atelier/newkeep/build.py` (45 seconds; needs `pip install bpy embreex` and the npm packages named in pack.mjs). **After any change of the shape in js/data/dungeons/newKeep.js build it again,** or one sees something else than one walks on |
| **The light** | `bake.py`: day through the broken top, the sun's beam, the Captain's window, 71 fires, water, chapel glass, two bounces. Kept in every corner of the stones, costs nothing in play. Strengths: `LIGHT` at its top |
| Files | `assets/models/blender/newkeep/`: shaft.glb 3.4 MB, halls.glb 4.2 MB, things.json (fires, falls, what one can't walk through) |
| In the game | `js/kit/deep/stone.js` (loading, paint = masonry.js + the light), `life.js` (water, falls, fires, beam, dust, coats), `solids.js` (what stops the hero and the camera). Colors, and the light on heroes and haze for each hall: `js/data/deepLooks.js` |
- **New place: the Sea Gate** (+1, west): from the bottom across from the Toll House door a stair of 29 m with two landings leads up to the big gate. Shut. Not on the map yet, like the Lookout. It shuts while Eleven Ropes is fought.
- **Faces:** Toll Gate barrier and toll house · Drying Room coats that swing · Landing fire · Lock wheel, water doors, channels · Captain's roof like a ship upside down, his long table, a compass in the floor, the evening sea behind his window · chapel benches, green glass, drowned statue · cells · Eleven Ropes three falls · Toll House pigeonholes full of coins, broken boats, chains · cellar casks · crypt stone coffins.
- **Measured:** building 329,000 triangles in all. 16 pictures: middle 482,000, most 622,000 (goal 850,000). built.mjs 0. Real FPS: only he can tell.
- **Checks pass:** check, holes (14 of 131,820 rays slip through seams), walk main and side with both bosses, falls, doors. `look.mjs` has more spots now.
- **Weak:** score 8.5 by the builder, nobody else has scored it. Stone right beside the camera is smooth. The Drying Room is the plainest hall, the Lookout is only a balcony. The walking script stood still for no reason in 2 of 7 walks, right after the Captain, and not again with the same steps: watch whether he ever gets stuck there. No sounds of water or fire yet.

## The fixes after his walk (Dec 26, late night)
| His point | Now | Where |
|---|---|---|
| The Captain's entrance | He sits at the head of his long table with his back to you and looks out at the sea. He is there before the fight starts, seen from the door and from the Lookout. His head turns, the chair goes over, he comes toward you. **The table moved to the south half** (z 8 instead of -8), under the Lookout nobody could see it | `js/boss/acts/captainTable.js`, how he sits and the chair `js/boss/captainSeat.js`, the one who only sits there `js/runs/deep/seat.js`. His old entrance (captain.js) is unchanged, the old Keep plays it |
| His window | Evening, sun, clouds, sea, rocks far out, birds, and a very large shape that moves slowly. Never tell more about it, nothing of Vesperlock. The stones hang on the sill now | `js/kit/deep/vista.js`, numbers `DEEP_VISTA` in js/data/deepLooks.js. Drawn first and without depth, or the shade in the corners paints stripes on the sky |
| See-through doorways | Three causes: (1) walls with a door had no back: `backing()`. (2) A round room cut its door into three thin arches (his "weird thin outline"): `round_wall()` gives it one thick portal. (3) **The stairs under the chapel had no opening at all**, because their way passes that wall twice, once far below | `tools/atelier/newkeep/plan.py`. `tools/deep/holes.mjs` finds stones seen from behind now |
| Water | Runs down every step, for each way out of a flooded hall into a lower one | `js/kit/deep/life.js` |
| Statue | The Lightkeeper, no name on it. He holds a flame in his open hand, a mother and her child stand under the other one, his cloak falls like folded wings. No crown of rays and no torch: with them he was the Statue of Liberty | `tools/atelier/newkeep/statue.py` |
| Toll house | Built up to the wall | halls.py |
| Circle around the hero | Gone in the whole game since Dec 27 | js/game/heroBody.js |
| Videos | **Hold Space or X (controller) for one second,** every boss, entrance and death. Pressing does nothing, a button still down from the fight doesn't count | js/boss/entrance.js, js/game/bossScene.js, `SCENE.hold` in js/data/bossEntrances.js |
| After a boss | No chest, no portal. Weapons and Tidestones fly out of him, the gold comes to you. Nothing is lost if one leaves it lying | `drops: true` in the map, `js/game/bossSpoils.js`. Any map may use it |
| The way out | When the Tollkeeper falls, the big gate swings open. One walks out and stands in the water in front of the Keep, on Halfstorm, the new Bellwake (a hero from a test link) or in today's Vale (a saved hero) | `js/runs/deep/seaGate.js`, `wayOut` in js/runs/mapGame.js |

- **Measured:** pictures 406,000 triangles in the middle, 606,000 at most. No effect is built in play. All scripts in tools/deep/ pass, both walks with both bosses. New: `after.mjs` (skipping, loot, gate, toll house), `captain.mjs <folder>` (his entrance in pictures).
- **Claude's picks, he can change them:** one climbs from the Tollkeeper up the stair (29 m). His first idea for it was that the sea lifts you up, that is not built. The gate opens by itself for now: the blacksmith's key comes in step 3.
- **Not checked:** a person, real FPS, a real controller.
- **Weak:** an egg window can pop up right over the loot. (The ring in a crowd is gone since Dec 27.) Score 9, only my own.
- **New wish for step 3** (board, Dec 26): a boss door opens only when he presses the button, not by walking up to it.

## The halls dressed (Dec 28, switch `keepDress`, on in the demo since Dec 29, his yes)
The owner, Dec 28: fill the bare floors and walls. Enemies, bosses and doors untouched. **To see it:** `?play&zone=drownedKeep&lvl=6&new=nearAll,newKeep,keepDress`.
| What | Where |
|---|---|
| Everything that was added | `tools/atelier/newkeep/dress.py`, on top of halls.py. `python3 tools/atelier/newkeep/build.py dress` writes `hallsDress.glb` and `thingsDress.json` with their own light; `halls.glb` stays as it was. **After a change of halls.py build both** |
| One big thing for each hall | Toll Gate: an anchor that nobody paid for, and a heap of luggage. Drying Room: a fishing boat hung up to dry. Lock: a broken gear, weed over the water doors. Captain: a ship's wheel with candles, torn sails. Chapel: candles, corals. Toll House: the great scales, everybody's gold against one small boot |
| Along the walls | kelp from the ledges, coral, shells, drifts of sand, stones, chests, nets. The floor one fights on stays free, `free()` keeps doorways open, whatever is higher than a knee is solid |
| Windows | `glassy` in dress.py: some of the blind arches are windows now, evening light above the sea, green water below it |
| Puddles | `puddle()` in dress.py, drawn by js/kit/deep/life.js with the fires of the hall in them, colors `puddle` in js/data/deepLooks.js |
| Damp and silt on the floors | js/kit/deep/stone.js |
**The shaft and the passages (Dec 29):** `shaft`, `ship` and `ways` in dress.py, `build.py dress` writes `shaftDress.glb` too. **The one big thing:** the flood drove a ship through the wall across from the Landing, her bow hangs over the shaft, torn foresail, anchor on its chain, and somebody keeps her lantern lit. Kelp from every ledge, thicker toward the water, coral on the ledges, nets, and in the passages kelp, coral, shells and small puddles. The camera may not stand in the ship: `ship` in js/data/deepLooks.js, **after moving her (`SHIP`) work the balls out again.** Weak: the passages are still the plainest part. In the wet way to the chapel a pale patch with jagged edges climbs the foot of the wall, it was there before.

## After his memories test (Dec 31, 7:48 pm)
| He said | Now | Where |
|---|---|---|
| Something invisible, like a cone, stops me in the chapel's middle aisle | It was the chest of the secret room right below: chests and most doors blocked on every floor. Now each one knows its own | `y` of `circles` and `box0` in js/runs/mapDirector.js. Check: `node tools/deep/aisle.mjs` (after the Captain, locked on, after both fights; run, dodge, jump) |
| A fire floats by the side stairs | Two did, one at each side: their candles were left out because `free` finds the stairs too close. Three thick candles each, at the pillar's foot | `chapel` in tools/atelier/newkeep/dress.py |
| The water on the side stairs flickers in stripes | The ripples ran over every step's edge, so each edge blinked. One calm current now, and nothing runs below the still water any more. Strongly jumping pixels on the cellar stairs: 3.1 % to 0.03 % | "water that runs down steps" in js/kit/deep/life.js, for every stair |

## Read this before you build: two problems (both solved in step 1, kept for the reasons)
1. **The game knows one floor for each spot.** `floorAt` in js/runs/mapLayout.js gives one height per (x, z), bridges and js/land/tunnels.js give two in narrow places. The drawing shows halls right above each other, because it is a cut. **So the halls stand around the shaft like petals,** each in its own direction and at its own height, set back by a walled passage of about 8 to 10 m (closer they bump into each other). From inside it looks as drawn, and closed passages hide rooms nobody is in. **Only the shaft itself needs several floors:** bottom, bridge, balconies, stairs. Let some of the way down run through the passages, so the stairs pass over themselves as little as possible.
2. **Speed.** A shaft 36 m wide and 75 m deep shows a lot at once. Build it first, plain, with stairs and moving enemies, and count triangles and draw calls. Too heavy: mist hides the bottom.

Also: falling is real here. 75 m would kill. Suggestion, ask him: you land in the water and climb out at the last safe place with a little less health, like over today's kerbs (`FALL.sea`). Water one walks in is at most .7 m deep. Two players: the halls hang on `openKeep`'s camera, which is off in co-op today.

## Three steps, he plays after each
1. **The shape, plain gray:** first the shaft alone (speed, stairs, falling, camera), then halls, passages, side paths, secrets, doors, with today's enemies standing in. A script walks every way. Test link in docs/TEST_LINKS.md.
2. **The beauty:** the plan is the next chapter. He gives his go by pasting the start text into a new chat.
3. **The life:** cleaner Sailor, Gunner, Crab and Skeleton (new paint, thin line, same bones, as `nearFoes` did in the Dandledown), the Tollkeeper's look and his fight for this camera, blows one can read from the front, chests, secrets.

## Step 2, the beauty: the plan it was built from (Dec 26, 6:40 pm)
His word: "lets just keep making it look good". He had not said yet how the gray Keep plays, so look for his answers in docs/TEST_LINKS.md first.
1. **The way out, still in gray:** a stair from the bottom of the shaft, outside the Toll House, up to the big gate at the water (28 m, "Two ways in" below). The gate stays shut in step 2, the blacksmith and his key come in step 3. Then `tools/deep/check.mjs`, `holes.mjs`, `walk.mjs main`.
2. **The shaft first, finished to the last stone,** before any hall. Everything else is measured against it.
3. **The same stone as outside.** He calls the Keep by the water "absolutely amazing". So: the mason's kit in tools/atelier/newvale/ (kit.py, mason.py, ruin.py, keep.py), and docs/PIECES.md before any new piece. New pieces go on that list. Colors come from data.
4. **A face for every hall,** so nobody gets lost: Toll Gate (a real toll house with its barrier), Drying Room (wet coats on lines, wind through them), Landing (the fire, a place to rest), the Lock (the great wheel and its channels), the Captain's Table (the only daylight from the side, sea outside; the middle stays free, 35 x 35), the chapel (benches, altar, water on the floor), cells, Eleven Ropes, the Toll House (the widest and darkest). Lookout, cellar and secrets in the same stone, rougher.
5. **Light tells how deep one is:** daylight falls in through the broken tower and gets less on the way down, fires in the middle, cold water light at the bottom. Never so dark that a blow can't be read.
6. **Water:** down the walls, on the stairs, still and up to .45 m on the floors. Eleven real ropes.
7. **Things that tell a story,** no more than a few for each hall. Less cartoony, but still his world. No bells except the Tollkeeper's own, no new lanterns without asking him.
8. **Speed:** built behind the loading screen (built.mjs 0), rooms behind walls aren't drawn, no picture above 850,000 triangles without a crowd (today's Keep 843,000), middle about 500,000.
9. **Finish line:** 9 out of 10 against the outside of the Keep and the Dandledown, from behind the hero, in every hall. All tests in tools/deep/ still pass. Stop, link, his walk.
**Not in step 2:** the look of the enemies, the Tollkeeper's fight, chests and secrets, the blacksmith, talking, what a fall does.

## Open, waits for his word
- **The strip of beach outside: settled.** His yes on Dec 26, 5:19 pm ("as long as you can still find a good way to do it"). It was already done in step 2 of the new Bellwake: the sea stands .42 m deep at the foot of the cliff and gets deeper after about 20 m (`KEEPAT` in js/data/land/newvale/shape.js).
- **Two ways in, the owner's idea (Dec 26, 5:51 pm). The stair and the shut gate are built, the key is not.** One starts at the tower on top. The big gate at the water is locked for whoever comes there first. **The blacksmith gives you the key** (6:03 pm: "If we're going to save the blacksmith in the drowned keep, then he could give it to you"; saving him here is decided in the story document). With it the gate opens for good: one leaves through the bottom, and can come back in there and start in the bottom room.
  - **Mind the heights:** the gate stands at sea level, the Toll House 28 m below. Claude's proposal: when the Tollkeeper falls, the sea breaks in and lifts you up to the gate instead of all the way to the tower, and behind the gate a stair leads down to the bottom. The gate is on the same height as the Captain's Table (+1), so its stair must not be a way around him while it is locked.
  - **The key comes before the last boss** (the cells open after the Captain). So the stair behind the gate ends outside the Toll House, and that door still needs Eleven Ropes. Nobody skips a fight.
  - **Claude's pick:** freeing him is a must, the last stairs open only after that. Otherwise somebody beats the Tollkeeper and stands at a locked gate without a key. No change of morality.
  - **What he saw (5:43 pm):** the tower on top looks like "a room up top, but that's not the keep". Up there the game says "The high shelf", at the water "The beach". Both places have to say The Drowned Keep. That belongs to the New Bellwake chat.
- What happens when you fall down the shaft: he wants it fixed "at some point", not now (6:35 pm). Until then Claude's pick stays, see step 1.
