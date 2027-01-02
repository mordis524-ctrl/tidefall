# The crab fight on Nolan's island (switch `rockCrab`, its own link only)
**State, Jan 1, 2027, evening: played by the owner once ("felt okay"), changed after his notes, played again, and mended again the same evening (see "After his second playtest").** From the fire by the lighthouse down to the raft beach, before sunrise, with the big rock crab at its end. Only the fight: no talking, no rain, nothing saved. The place is the **raft beach**, no longer the cove. Minnow throws a rock now and then, nobody goes for her.
**In one sentence:** the boulder beside the raft stands up, and one only really hurts him in the crack on his back while his own claw holds him in the sand.

**To play, the whole way:** https://mordis524-ctrl.github.io/tidefall/?play&zone=homeIsland&lvl=1&evershore&new=rockCrab&fps
**Only the beach:** https://mordis524-ctrl.github.io/tidefall/?play&zone=homeIsland&lvl=1&evershore&new=rockCrab&fps&crab=beach   **Only the big one:** https://mordis524-ctrl.github.io/tidefall/?play&zone=homeIsland&lvl=1&evershore&new=rockCrab&fps&crab=big

## What is where
| What | Where |
|---|---|
| Every number, place, word and color | js/data/rockCrab.js |
| The way, the stages, losing, the two short films | js/evershore/crabFight/index.js |
| How the small ones think | js/evershore/crabFight/crabs.js |
| The big one: moves, openings, stones, his end | js/boss/rockCrab.js |
| Signs that teach, with the player's own button | js/evershore/crabFight/signs.js, css/crabFight.css |
| Minnow close behind him, and her rocks | js/evershore/crabFight/kid.js (when), throw.js (her arm, the stone) |
| The butterfly that shows the way | js/evershore/crabFight/guide.js, numbers `GUIDE` |
| The hour, from dark to sunrise | js/evershore/crabFight/light.js |
| The raft, whole and broken | js/evershore/crabFight/raft.js |
| His warnings: slabs that break open, orange light in the cracks | `rock` in js/data/bossSigns.js, art 5 in js/fx/bossSigns.js |
| By script | tools/open/crabFight.mjs (steps at its top, `bot:seconds,skill` plays by itself) |

## For whoever builds day two around it
`createCrabFight(...)` in js/land/northland/index.js gives back: `start('way' | 'beach' | 'big')`, `onEnd` (the sea has him, the sun is up), `kid`, `light`, `raft`, `sign`, `at` (way, ready, rise, big, fall, after). Today it stands alone: with the switch on there is no boat, no quest and no day one. **The switch must not be turned on in the demo before that.** `&crab=` goes then. With the switch on, the half raft isn't drawn by js/land/northland/pieces.js, and the sea chest and two crab traps lie a few meters to the side (js/data/land/northland/camp.js).

## The fight
- **Small ones:** three sizes of Halfstorm's beach crab, 17 on the way in six groups, 6 on the beach pulling at the raft. Claw up (a light grows, a white flash), slam, stuck for a moment. **The very first blow takes 1.9 s, and the sign "Dodge" stays until the player has dodged once.** No red shapes, as for every ordinary creature.
- **Big one, 3,000 health:** blows from the front do 35%. **Slam:** stuck for 2.5 s, run around him, the crack takes 1.7 times (2.0, 2.4 in later phases). **Snap:** quick, small. **Rush:** sideways to his own right; if he hits nobody he is dizzy for 2.7 s, every side open. **Rock:** nothing hurts him, then he bursts open (ring of 5.3 m, a jump clears it) and is dizzy. At two thirds and one third a stone breaks off; from then on two rushes may follow each other.
- His blows take a share of the hero's full life (12 to 20%), so he is as easy at any level. Lost to him: again at the top of the beach, without the film. Lost on the way: again at the last group. One potion lies there before he wakes.
- **His end:** he has had enough, sways, walks off sideways right through the raft (it breaks in two) and down into the sea until the water covers him. The other crabs run into the water, the sun comes up. Numbers: `BIG.leave`.

## After his third playtest (Jan 1, 2027, 7:13 pm): "felt pretty good", two small things, mended 9 pm after his go
His words: "before he attacks, if you dash through him to attack from behind, you see a character fully through him still. That's kind of odd. I don't know if the camera should just move with you, try to keep at your back during that." / "A little bit of clipping through trees and walking through trees, nothing major there."
**Leave alone:** everything else, he likes it. The shaking, the butterfly and the raft didn't come up again.
| What | Cause | Plan |
|---|---|---|
| Nolan shines through the crab after a dash | On purpose: bosses are never see-through, so a covered hero shows through them (js/fx/heroMark.js, js/game/heroMark.js). After the dash the crab stands between him and the camera, and only a locked on camera turns by itself (`foe` in js/openCamera/index.js, line 102) | After a dash that ends on the far side of an enemy who covers him, the camera swings around by itself, **only as far as it takes until the enemy no longer covers him**, not a full half turn (that could make one dizzy). Mouse or stick always win. Numbers in js/data/openCamera.js. Only for enemies big enough to cover him, in every land. The hero still shows through for the moment in between |
| Clipping through trees | Measured on three trees: nobody gets through the middle, walking or dashing, he stops 1.0 m (old trees) and .8 m (tall tree) from it. But the block is a straight round post, and the drawn trunk leans (`bent` in js/data/land/newvale/trees.js) and has roots. Crabs count only with their middle: .77 m from a trunk with claws wider than that | The block follows the drawn trunk at the height of a body, roots too, one rule for every tree of this kind. Whoever is wide keeps more distance. Then look at it from behind the hero at all ten trees of the island. Not looked at yet: whether the camera itself goes through a trunk |

**Done (Jan 1, 9 pm), in every land, no switch:**
- **The view swings aside** (js/openCamera/aside.js, `ASIDE` in js/data/openCamera.js): .6 to .8 s, 39 to 90 degrees, only until the enemy is out of the way. Turning the view by more than 3 degrees stops it. Locked on, the old rule turns to the enemy. An enemy's real half width: `half` in its row. Check: tools/open/aside.mjs.
- **Trunks** (js/data/land/newvale/trunk.js): one rule for how thick the wood is, used by the picture, the feet, jumps, wide bodies and the camera. **The cause was the roots, not the lean:** a trunk is straight up to the height of a head, but the roots reach up to 1.6 m out. Measured: his knees were .28 m inside the roots, on Halfstorm up to 2 m, now at least .25 m of air. The line is tight around the roots without notches, so he slides along it and never gets caught. **Found on the way: in the air nothing stopped him,** he could jump right into a trunk. Mended.
- **The camera never stood inside a trunk, but it jumped** up to 1.7 m from one picture to the next to get past one. Now it slides around it (js/openCamera/aroundTrunks.js), .7 m at most at 30 pictures a second. Check: tools/open/trunks.mjs (home, vale). **Not touched:** beside a rock wall it can still jump closer, as before.

## After his second playtest (Jan 1, 2027, 6:04 pm), mended 6:50 pm
His words: "you have blue flying over to the spot you're supposed to go and showing it off, which is great. But then there's another blue hanging out behind you still, so you see two butterflies." / "The crabs still shake, like when they're coming towards you ... they still shake weirdly ... this is something I know is somewhat low quality. People see this and hate it already." / "you can click the raft to fight the crab again. That shouldn't be there."
| What | Cause | Done |
|---|---|---|
| Two butterflies | The old secret butterfly of fight zones, 1 in 6 starts | It never comes to Nolan's island any more (js/game/bagScreen.js), the story there has its own. **For day two:** Blue of day one (`day:blue`) and the guide must never be seen together. Today they can't be, `rockCrab` switches day one off |
| Crabs shake, 1: the body | `t * speed`: whenever the speed changed a little, all the time since the start was counted again | The beat is added up frame by frame (`beat` in js/land/foes/valeBodies.js). The same mistake sat in five other animals (Meadowback, Tiptoe, Downspout, Stack, Blowball): `b.beats()` in js/dungeons/checkBodies.js |
| Crabs shake, 2: the legs, found while measuring | `swing()` makes the steps wider. Where a clip holds a bone still, the mixer doesn't write it again, and the swing was counted twice | `unswing()` takes it back before every frame |
| Crabs shake, 3: before a blow | A tremble of 1.6 degrees, left and right from frame to frame (js/land/foes/tells.js) | Off for these bodies (`steady`). Leaning back, growing, glint and flash still warn |
| "Fight him again" | Only for testing | Out. `&crab=big` stays for tests |

**Measured** with `tools/open/shake.mjs` (`crab` or `vale`, minutes to play first). Frames in which the body jerked while a small crab walked, in 30 s: 1,043 before, **0** now. After ten real minutes of play: 1,516 before, **0** now. Most tilt in one frame 14 degrees before, 2.6 now. Most a leg turned in one frame at a steady speed: 77 before, 16 now (a fast run). Halfstorm's crabs, gullets, rams, thieves, rotjaws and curs: 0 while walking. Quick jerks are left only in the blows themselves. One butterfly in 20 starts of 20.
**Rule for every new body: never `time * speed` inside a sine.** Add it up frame by frame.

## After his playtest (Jan 1, 2027, 4:42 pm)
| He said | Done | Where |
|---|---|---|
| The crabs "start shaking really bad", "like they don't know what to do" | Two causes, both in the shared rules for crowds. They walked toward him while another rule pushed them back: 20 jerks a second for each crab, now 0. And only two may strike at once, but crabs that couldn't get near him kept those turns: in one place 0 attacks in 20 seconds, now 14 | `room()` in js/openCamera/fight.js, `SPREAD` in js/data/openCombat.js |
| Minnow should throw rocks every so often | Every 6 to 8 seconds, 3 health from a small one, 8 from the big one, never the last blow. She aims at the crack when it is open | `KID.rock` |
| Show better where to go | The blue butterfly flies ahead and waits. "Get down to the raft" stays small at the top | `GUIDE`, `sign.goal` |
| The big blue square of the lock on looks bad | A blue arrow over the head, in the whole game (`lockArrow`, before: `&old=lockArrow`) | js/screens/lockArrow.js, `ARROW` in js/data/newScreens.js |
| Say that one can dodge through attacks | "Dodge right through his claw. Nothing can hit you while you dodge." | `SIGNS.dodge` |
| He shouldn't die and slide into the sea, he should walk off and smash the raft | So it is | `ending()` in js/boss/rockCrab.js |
**Left alone:** the big one's moves and numbers ("felt okay"). **Found on the way:** the game stopped with an error when Minnow walked into a cave mouth (js/land/tunnels.js), mended.
**Whoever builds day two:** the butterfly is in it now, as a guide only. If the story has it somewhere else that day, `guide.update(dt, null)` sends it away.

## Checked by script
The whole way down to the end (a bot that dodges every second blow: 157 s, never under 78% life), losing on the way and to him, all moves and phases from behind the hero, both films. **Built too late: 0,** and 245 programs before and after the whole fight. Day one (`threeDays`), the island without the switch and Halfstorm load as before.
**Score: 9** (fight, entrance, end), small crabs 8.7. **Not checked:** a person, a controller, real FPS, the sounds (they are the Lighthouse Crab's). **Maybe too easy:** `hp`, `hurt` and `rest` in js/data/rockCrab.js.
**Weak:** the small ones have only one blow; Minnow's run is a bit sporty (docs/MINNOW.md); nobody under his feet is pushed away while he turns.

## The body
- **File:** assets/models/blender/bosses/rockcrab.glb (1.4 MB, 24,129 triangles, 46 bones, one mesh, one picture). 5.9 m wide, 3.6 m tall. Already in meters, faces +z.
- **Made by:** tools/atelier/rockcrab/ (build.py says how; then tools/atelier/glassmaw/shrink.mjs). Original: branch `originals`, bosses/rockcrab/.
- **The owner's wish:** no round soft spot low on his back end. Never bring it back. Instead a jagged crack high across the back of the shell, soft blue inside.
- **Two stones break off:** bones `chunk1` (below the crack, first) and `chunk2` (above it). No clip moves them. The game shrinks the bone to almost 0 and throws a stone of its own. After both, the wound is wide open.
- **Score: 9** in the browser from 8 m. In the game's own light and paint since Jan 1, 2027: still 9.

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
| fall (not used any more) | 3.4 | the end, he sits down in the sand at 1.35. Then the tide drags him out (the game moves him) |

**He goes down into the ground** in fold, folded, rise and slam. The sand must hide it, so he only folds on flat ground, with a burst of sand.
