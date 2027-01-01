# Halfstorm (was: the new Bellwake Vale)

**The name (Dec 26, 9:53 pm):** the owner wants another one, because there are no bells and no wake any more: "If you come up with a cool one, just create it." Claude's pick: **Halfstorm**, half the island lies under the castle's storm, half is in bloom. **He said yes** (11:13 pm). Only what players read is changed (`name` in land.js, `newBellwake` in js/data/zoneTitles.js). **Every id, switch, file and folder stays `newBellwake` / newvale.** The old zone `bellwake` is still called Bellwake Vale. Not renamed yet: the story document and quests that say Bellwake.
**The card:** his idea, dark and cloudy on top, pink and beautiful below. tools/atelier/zone_titles/place_halfstorm.py (`make.py halfstorm`), the castle in it is the real model (unpack.mjs).

A full redesign of the first land, made for the camera behind the hero. Switch `newBellwake`, **off for everybody**. The old Bellwake (`js/zones/bellwake.js`) stays exactly as it is. Zone id `newBellwake`, code word in shared files `NEWVALE`.
**Status: step 1 (shape), step 2 (beauty), the touch-up and step 3 (life) are built, with the six monsters' own bodies. Everything waits for his walk.**
**To play:** `?play&zone=newBellwake&lvl=10&new=nearAll,newBellwake`. `&spot=<id>` starts somewhere else (ids: `spots` in land.js, for example `cave`, `inCave`, `clearing`, `castle`, `keep`, `keepShore`, `mill`, `inGrotto`, `hollow`).

## The owner's words (Dec 26)
"A beautiful world of adventure, like Xenoblade Chronicles mixed with One Piece." It climbs from the beach to a castle, so there is always something above you to walk toward, and you can look back down. Large and in charge. If a part feels empty, make the land smaller. No lines on the ground. Three steps, he plays after each one: **1 the shape, 2 the beauty, 3 the life.**
**For everything from now on (Dec 26, 1:08 pm):** plan with the camera behind the hero and its way of playing.

## Where things are (meters, x east, z south, north is up the hill)
| Level | Height | What |
|---|---|---|
| Beach | 1 to 5 | Pier and landing [30, 214]. Free room for the wreck beside it, around [72, 176]: nothing stands there on purpose, the story isn't decided. Village gate [-186, 150], behind it the village as a shell in a rocky cove [-221, 160] (`COVE`, village.js), nobody gets in. Narrow strand all around the island |
| Meadow | 15 to 24 | Saffron Mill [-78, 58] |
| High shelf | 39 to 47 | Brasscap's field [-35, -30], free to 25 m. **The Drowned Keep** is the whole northwest cliff (`KEEPAT` [-190, -148]): broken tower and shut door on top, door at [-179, -136], height 47, looking southeast. Its lower halls stand in .42 m of sea, one can wade up to them from the strand (`keepShore`). [-166, -114] is open ground, an event comes there one day. Behind the top waterfall: the hollow (`HOLLOW` [-91, -102]), an empty flat stone at [-98.4, -125.7] for a chest |
| Castle | 68 | Castle [0, -174], Orren's court in front of the gate [0, -125], free to 19 m. The closed way to the Dandledown [136, -182] |
| Forest | 6 to 45, a slope along the east side | Path in from the beach [196, 112] and out on the shelf. Mistralune's clearing [205, -28], free to 29 m, ring of old trees |

- **The road** from the boat to the castle gate: 700 m, about 90 seconds at a run.
- **The cave** (`CAVE`): from the western strand [-246, 38] under the meadow, through a high hall, out on a ledge over the sea beside the Keep [-207, -62]. 36 m up, 38 seconds.
- **The stream:** pond by the castle, three falls, past the mill, into the sea. Three bridges.
- **Mistralune's walk** (`ROUTE`): 680 m, no trunk nearer than 12 m and no leaf nearer than 6.8 m to his middle.
- **Four hiding places** (`hideWest`, `hideNorth`, `hideEast`, `hideSouth`): only the ground is shaped, chests come in step 3.
- **The grotto** (`GROTTOCAVE`): a cavern under the castle level, walked into from the forest at [140, -121], no loading screen. A round floor with gold rings, a turquoise pool. The middle is free. **Since Dec 27: a waterfall comes down a staircase of five giant glowing mushrooms, each cap lights up where the water lands.** No crystals in here (a crystal cavern comes in another land). Parts: rock, mushrooms and water in `grotto.glb` (its own file now, `caves.glb` holds only the long cave and the hollow), made by tools/atelier/newvale/grottoCaps.py (its top line says how to rebuild). Picture js/land/newvale/grotto.js (mushrooms, they wake near the hero), grottoFall.js (water, mist, drops, spores), grottoGlow.js (the colored light: a small box of colors, no real lights), fallSound.js and fallNoise.js (plain rushing noise, nothing with a pitch: bubbles sounded like a spaceship to him; measure with tools/open/fallsound.mjs). Colors `GROTTOLOOK` in colors.js. Test: `node tools/open/grotto.mjs <folder>`. **The pool is no way in** (his walk, Dec 28): a hedge of mushrooms stands where the hero is stopped, the water behind it is deep blue, the falls are heavy enough that nobody looks for a path behind them.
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
- **The Drowned Keep moves** (his yes, 3 pm) into the northwest cliff between the two treasure places, around [-200, -150]. The cliff is about 43 m tall there, from the shelf (47) to the shore (3). The whole cliff is the Keep: its broken tower stands out on top, its lower halls sit half in the water. The door stays at the top, locked: one climbs down inside later. Its old place [-166, -114] stays open ground, an event comes there one day.

## Step 2, the beauty: the plan
Shown to him on Dec 26, 3 pm. **He gives his go by pasting the start text into a new chat, so that chat doesn't stop and ask again.** What he hasn't answered yet is marked (Claude's pick): build it, and say so when you hand it over.
1. **Changes to the shape first,** then `node tools/land/newvale.mjs` and `node tools/open/newvalewalk.mjs`:
   - the Keep into the northwest cliff, as above
   - the lookout and its path go. The rock itself may stay, as plain ground
   - a hidden hollow behind the top waterfall [-91, -98] (a chest comes in step 3). The falls thicker at the top, thinner on the way down
   - the grotto (Claude's pick): one medium cavern under the castle level, walked into from the forest at [138, -122], no loading screen (js/land/tunnels.js). It wears the look of the old Vale's cavern, he asked for that look by name. This replaces the hanging pool and the white quarry
   - the village (Claude's pick): a small rocky cove behind the gate, with simple rooftops, chimney smoke and boat masts one sees from above. Only a shell, nobody gets in, the real village is a zone of its own. Pieces: js/packs/village.js, docs/PACKS.md. This can become the rule for every town
   - at least 50 m of clean ground in front of the castle gate
2. **The beauty, at the level of the Dandledown:** cliffs with real relief instead of painted walls, trees, bushes, flowers and grass, painted ground, sea, stream and falls, light and sky, castle, Keep, mill, bridges, pier, gate, the inside of the cave. Bellwake's own colors, its best trees and buildings. Good things around the mill.
3. **The first look:** a scene over the land with the old title card. It plays only the first time a hero enters, any key ends it.
4. **Smooth:** no more triangles than the Dandledown (middle of many views 781,000, heaviest 1,068,000), built.mjs 0, leaves never lower than 6.5 m over a path, no tree pops or vanishes.
**Not in step 2:** creatures, bosses, chests, quests, dialogue, the wreck or any hint of it.

## His walk through step 2 (Dec 26, 5:32 pm): one more pass before the life
**Good:** "pretty happy with most of that", no lag, "FPS stayed really high". The Keep by the water: "absolutely amazing. I love that." **Leave the Keep's look alone.** He didn't get to every place. Creatures come later: "We want zones to run ready first."
**To do, his words:**
1. **Holes:** "in some areas you see through the earth", and "when you get close to the mountainside, you can clip through them completely". He named no spots. What the code shows: the camera only learns the simple far cliffs (`ROCK` in js/openCamera/index.js knows `nv:cliffsFar`, not `nv:cliffs`), the hero is only stopped by the heights and not by the drawn rock, and the old tests ran mostly along roads. So: a test that pushes hero and camera against every cliff, from below, from above and with jumps, and measures against the rock that is DRAWN. Four pieces one can walk .7 to 1.3 m into: [65, -219], [-112, 133], [-39, -228], [-149, -130].
2. **Another pass to make it prettier.**
3. **A bigger wow, like the Dandledown's.** His idea: the castle. "It's the Castle of the Mad King", so "a little bit more dark and menacing". **Players never read or hear "Mad King"**, that sounds like Game of Thrones. The name isn't in the story document yet, how the castle and Orren fit it is open.
4. **The first look, new:** one way instead of four shots. The camera starts down at the bottom, works its way up to the castle, and the name comes at the castle.
5. **The title card:** it may stay, but the bells go ("we don't really have any bells"). They hang left and right of the letters and in the pavilions behind (assets/art/titles/bellwake*.webp). The old Bellwake keeps its own card, the new one gets a file of its own.
**Claude's pick for the wow (9 out of 10, he hasn't answered):** the contrast. The Vale stays bright and pink, and above it stands a dark castle under its own storm cloud, one lit window, seen from nearly everywhere. The higher one climbs, the colder the light gets. Change light, color, sky and torn cloth first, not the building's shape.
**Also seen:** he notices how things change size with distance. Those are the flowers: the far clumps shrink away between 25 and 18 m while the real ones grow between 27 and 21 m (js/land/bloom/coverNear.js). It saves drawing, not memory. Make the change harder to see.

**His answer on the castle (Dec 26, 5:45 pm):** dark and menacing (dark stone, its own storm cloud with lightning now and then, one lit window, torn cloth, all detail still readable). **And not only the castle: most of the top level** becomes the one scary place, "a very creepy bad feel when you go up there". The world around it changes with it, trees and flowers too. The Vale below stays bright and pink.

**The village homes (Dec 26, 6 pm, switch `villageHomes`, off):** a street of eight homes on the field in front of the gate [-146, 142], only to try them, and the same homes as rooftops in the cove. Data js/data/land/newvale/homes.js, picture js/land/newvale/homes.js. When he likes them: they become the cove's roofs for good, the street goes away, and they wait for the real village.

## His walk through the touch-up (Dec 26, 8:36 pm)
1. **"It looks like you can see behind the rock."** Those were boulders with a grass cap stuck in the cliff, and lawn behind the pieces. Now: whatever is stuck in a wall is bare rock (`bald` in cliffs.js), ground behind a wall is painted as rock and nothing grows there (walled.js). Test for windows like that: `WINDOWS=1 node tools/open/newvaleholes.mjs` (flat grassy ledges are counted too, look at the pictures).
2. **"When you take a few steps, all the moss grows."** The far cliffs have the same moss at the same places now, and near turns into far dot by dot between 38 and 50 m (`SWAP` in rock.js).
3. **Dandelions floating in the air:** they stand on their islands now, and four small islands climb from the closed way behind the castle up to the Dandledown (flowerland.js: `STEPS`, `CLOCKS`; every foot is asked from the island's shape).
4. **The opening** "doesn't show off enough stuff". **Decided (11:13 pm):** the butterfly never flies up to the castle ("people will think that is where they should" go), and the Keep isn't shown off. Built: `TOUR` in arrival.js, 27 s, the normal opening now: castle under the storm from far away with one lightning, then the butterfly leads over the forest, mill and falls with the name, meadow, beach, and lands on the pier where the hero starts, the shore toward the village behind it. Not in the picture, on purpose: Keep, grotto, Mistralune's clearing, the hero. The old flight: `&arrival=old`.

## Step 3, the life: built Dec 27, evening (switch `valeLife`, comes on with `newBellwake`, `&old=valeLife` = without)
**The six sculpts are in** (Dec 27, night; ChatGPT's, assets/models/blender/newvale/foes/, 250 to 375 KB each). Fixed in code, by numbers in `VALE_BODIES`: legs swing farther (`stride`), a bob and a lean in every run, the crab ends on its back, the pelican's stone only shows when it flies, Rotjaw tucks in head, tail and legs and sinks until only the log is seen (`tuck`), the Cur is brighter with a pale edge and red eyes (`paint`). To look at them: halfstorm-creatures-test.html?look, pictures: tools/open/valelook.mjs. Another sculpt: tools/land/foePack.mjs. `&standins` still borrows the cavern's creatures.
| What | Where |
|---|---|
| Who lives where, levels, who is peaceful | js/data/land/newvale/camps.js (camps themselves: js/land/camps.js) |
| Numbers, moves, bodies | js/data/land/newvale/foes.js. Brains js/land/foes/valeBrains.js, bodies with clips js/land/foes/valeBodies.js, how they announce a blow js/data/blows.js |
| Peaceful ones graze, one has to hit them first | js/land/newvale/grazing.js, js/peace/. With the camera behind the hero a swing straight at one starts it (js/openCamera/fight.js) |
| The level over everybody's head, the red claw | js/marks/levels.js, js/marks/claws.js (numbers: `LEVELS` in js/data/bossMarks.js, `CLAW`) |
| Brasscap (level 8), Mistralune (level 25, far too strong for the demo on purpose; both the owner's, Dec 31; 15 m tall since Dec 28, walks `ROUTE`, rests in his clearing) | js/data/land/newvale/giants.js, js/boss/halfstormGiants.js. They never start. Beaten: a tombstone calls them back |
| Orren at the gate, level 30, only wakes if one wants it | js/data/duskGuardian.js moves his places here, js/bellwake/duskGate.js (`bare`). **The new body and fight are built: switch `newOrren`, off, docs/NEWORREN.md.** Without it his old look and fight, the new model is in the owner's Meshy account |
| Six chests, only the thief leader's is guarded | js/data/land/newvale/chests.js, js/land/newvale/treasures.js |
| Beauty pass: beach finds, dune grass, tents and fires, Brasscap's holes, fallen trunks, the court's paving, gulls, butterflies | js/data/land/newvale/dress.js, js/land/newvale/dress.js, critters.js, `paved` in flora.js |
**Not built:** sparing Mistralune at the end (approved in the story document), the thief leader's own look, quests, map marks for chests, the crab wedding.
**Checks:** tools/open/valelife.mjs, valeboss.mjs, valeorren.mjs.

## After his walk (Dec 27, 9:30 pm): what he said and what was done
- **Levels and symbols:** a number over every enemy, elites and rares have it in their name. A boss's seal is about as big as anybody's and comes up at 48 m. The clouds were drawn over all of it (`renderOrder` 795 in sky.js), now they come before names, bars and blows (6.5).
- **Whoever lies in hiding** has no claw and no number until he jumps out, then the claw pops up.
- **Ordinary enemies are smoke at once**, in every land (`GONE`, `smoke` in js/land/foes/foes.js). Bosses keep their deaths.
- **Brasscap's Long Rumble** (second half): since Dec 28 three rings that run outward from him (`rings` in js/boss/valeGiants.js).
- **Swings** (switch `giantSwings`, Dec 29): both bosses have a plain blow between two big moves, one or two, in the second half up to three, half as hard as a big one, then a pause to hit back. Numbers: `SWINGS` in js/data/land/newvale/giants.js. Brain: `basic` in js/boss/valeGiants.js. Look: `giantSwipe`. Clips: tools/atelier/giants/swings.py (Mistralune's bow is new, Brasscap's swipe was lying there unused). Check: `node tools/open/giantSwings.mjs`.
- **He thought the spin takes no damage. It does**, 11 blows in 30 seconds beside Brasscap, the same as standing still. Nothing was changed.
- **Cliffs:** a piece was only a front. Now it has two sides that reach into the hill, and the turf on its ledges has blades (tools/atelier/newvale/cliffs.py). About 7 to 12% more triangles near a wall.
- **Pond on top:** no invisible wall and no ring of earth in it any more.
- **Caves:** the grass outside is there while he is still inside (`out` in cover.js), and a strip of ground lies under the crack at every mouth (`sill` in index.js).
- **Packs:** 21 camps became 29, 62 enemies became 97.

## Step 3, the enemies: what was decided before building (Dec 27, morning)
**Decided by the owner**
- **Order:** the fire island waits until people can walk through Halfstorm and the Dandledown.
- **Who does what:** ChatGPT sculpts pieces in Blender. Claude does the ground, grass, water, light and placing.
- **Where enemies stand:** easy crabs on the beach, small groups off the road in the meadow, surprise attacks in the forest, tougher groups on the high shelf, few but dangerous ones by the castle.
- **Chests:** only 1 or 2 hidden chests have enemies around them.

**Claude's ideas, NOT decided**
- Brasscap gets a close-up touch-up, not a redo.
- Drowned Keep: repaint the Sailor, Gunner and Crab, redesign the Skeleton, update the Tollkeeper for the new camera.

**ChatGPT's six enemies, Claude's check** (halfstorm-enemies.zip, sent by the owner in chat; not in this repo yet). All: 6,600 to 9,700 triangles, about 1 MB, one texture, rigged, own clips. Seen in a plain viewer with the hero beside them, not in the game.
| Enemy | Score | To fix |
|---|---|---|
| Pincher (crab) | 8.5 | Death barely moves: flip it on its back |
| Gullet (pelican, spits stones) | 8.5 | The stone lies by its foot in every clip: hide it until the spit, then throw it by code |
| Rammer (boar) | 8.5 | Little. Paws instead of hooves |
| Snatcher (thief) | 8 | Runs stiff |
| Rotjaw (log lizard) | 7.5 | `hidden` doesn't hide: head, teeth and legs still show. Sink it so only the log is seen |
| Cur (chained hound) | 7 | Too dark to read, stiff for the most dangerous one. Lighter edges, brighter eyes, better run |

For all: runs are stiff (the body moves only 2 cm up and down), hit and death share one template.

## The attack on the village: built Dec 28 (switch `villageRaid`, off, turns on `newBellwake`)
**To play:** `?play&zone=newBellwake&lvl=5&new=nearAll,packHits,lowBlade,villageRaid&spot=raid&raid=now&noarrival`. `&raid=off` = only the beach, `&raid=grab` = the Hauler comes, `&raid=won` = afterwards. In play it starts from level 4 on, as soon as one comes near the gate. Alone only.
1. **Evening falls, then the owner's cutscene** (11.5 s, `CLIP`, raid/clip.js, once per hero, hold Space or X to skip, it can be paused). In the black at its end the hero is put on the beach (`RAID.beach`), and the first three are wading ashore. How to make the next one: branch `originals`, cutscenes/village-attack/JOB.md.
2. **Four groups, a small horde** (6, 7, 8, 9; `CREW`, `WAVES`, `RISE`): Table Boys, then Cooks and Harpooners among them. The next group comes when three are left, or after 34 s at level 5 (18 s at level 9). Up to 11 on the sand at once. All XP together stays `RAID.xp` (620), however many there are.
3. **The villagers** up on the gate's shoulders throw rocks (they knock a blow out of a raider's hands) and nets (a green ring shows where; 3.6 s, every hit x1.5). `HELP`.
4. **The Hauler and Tess:** he comes last, there is only one. Nothing hurts him (`e.proof`), he goes through the middle barricade and stops 10 m from the wall. The drowned can't climb, so he swings a hooked rope over his head and throws it up at her. It goes tight, she fights it, he pulls twice, then yanks her off (raid/catch.js, 5.5 s, times in `CATCH`; the rope raid/tow.js; his arms are set by hand, js/land/foes/mould.js). From then on he can be hurt. He drags her to the sea on the rope, the mark on his bar says when he lets go, then it falls off her. Too late, or the hero falls: dark, and again from that group (5 = the Hauler, 6 = he has Tess).
5. **It is over:** they put down the food, turn around and walk into the sea. The drawbridge comes down. 620 XP altogether, a rare weapon, `hero.halfstorm.raid`, `story.done['hoist.gate']`.

| What | Where |
|---|---|
| Plan, places, numbers | js/data/land/newvale/raid.js |
| Who does what and when | js/land/newvale/raid/index.js; evening.js light, tide.js ripples, clip.js the cutscene, beach.js pieces and street, village.js the people, stage.js film and dark |
| The crew | docs/RAIDERS.md |
| The five beach pieces | `raidBeach.glb` (tools/land/raidPack.mjs) |
| The gate in moving parts | `gateOpen.glb`: `python3 tools/atelier/newvale/gate.py open` |

- **It is a plain drawbridge now** (the owner, Dec 29: shops and plants on it make no sense): planks, side beams, iron bands. In the code it is still called street. Its planks lie 6 to 9 cm over the ground of the cut: lower, and grass shows through.
- **A raider with `e.staged` is played by raid/index.js** (`e.mdl.play`): the game itself leaves such a body alone. Until Dec 29 nobody did, so they came out of the sea stiff as statues.
- **The drawbridge folds down INTO the village,** not out onto the beach: its paving looks out while it hangs, so it can only lie down backwards. For that there is a level cut through the rim of the cove (`cut`, `openStreet`), walls on both sides and a shut door at the end. With `hoist` on, that door is the way into the village, once the attack is won. Four cottages of the empty shell had to go for it.
- **The sea is murky in the evening** (`murk` in water.js), so one only sees what comes out of it.
- **Checks:** `node tools/open/valeraid.mjs [fights] [skill]` plays it, `WALK=1` presses the hero against every piece, `BUILT=1` looks for late builds.

## Orison, the giant in the sky (Jan 1, 2027, switch `newOrison`, on)
- **Who:** the owner's own Meshy model, untouched on the branch `originals`, bosses/orison/. In the place of the old flying whale (`&old=newOrison`). He only flies: no fight, no riding, no lines. His story is private: nothing of it goes into public files.
- **Body:** `python3 tools/atelier/orison/build.py <orison_meshy.glb>` does everything in a minute: shape.py lays both wings flat, paint.py mends the small pink scars and paints one big old bite around the root of the built wing, build.py gives him 16 bones, takes 51,058 triangles down to 24,000 (fewer taken from his face) and 30 MB down to 1.5.
- **Moves:** js/land/newvale/orison.js, all numbers in js/data/land/newvale/orison.js. Worked out from the clock alone. One big beat about every 15 seconds, the built wing comes later and bends hardly at all, so he leans to that side and circles to that side. Every 23 seconds he turns his head, toward whoever looks up at him when that is not too far round. Ears hang straight down whatever the head does.
- **His round:** middle [-90, 122], radius 98, low over the bay (56 m), high over the edge of the shelf (100 m), 104 seconds. **Nearest ever:** 12 m over the trees, 15 m over the village gate, 5 m beside the rim of the storm, 247 m from the floating islands. **After a change of his round, or of trees and buildings under it:** `node tools/open/orison.mjs <folder>`.
- **Shadow:** `tfGiant` in js/land/newvale/shade.js, drawn by ground, grass, flowers and rock themselves, where the sun really throws it. Warmer under the real wing. Trees, houses and people stay bright in it, as under the clouds' shadows.
- **Elsewhere:** from Hoist he is seen far out, without a shadow. On Nolan's island he isn't even loaded. The old Bellwake keeps its whale.
- **Links:** `&orisonAt=<seconds>` puts him ahead on his round and turns the camera to him once.
- **Cost:** 24,000 triangles where the whale had 2,500, about 2% of a picture, none when he is out of the picture. built.mjs 0.

## How it hangs together
| What | Where |
|---|---|
| Shape, all in numbers | `js/data/land/newvale/shape.js` (outlines, heights, `RAMPS`, `STREAM`, `TUNNELS`, `MOUTHS`, `KEEPAT`, `COVE`, `PADS`) |
| Roads, spots, regions, solids | `land.js` there. Colors: `colors.js`. Trees: `grove.js` (where), `trees.js` (kinds). Small things and boulders: `things.js`. Flowers and grass: `flora.js`. Village: `village.js`. Buildings: `buildings.js` |
| Baked, never by hand | `rocks.js` (`node tools/land/bakeVale.mjs` **after every change of the shape**, `check` tells whether it fits), `cavePlants.js` |
| The picture | `js/land/newvale/`: index (loop, what is hidden behind hills), ground, water, cliffs, rock (paint), cover (flowers, grass), shade, forest, crown, leafPaint, bushes, buildings, village, masonry (paint), sky, arrival (the first look), cave, cavePaint, caveThings, solid (what the camera must not go through) |
| Models | `assets/models/blender/newvale/`, 6.7 MB, made by `tools/atelier/newvale/*.py` (Blender as a Python module, `python3 castle.py near far`), packed by `pack.mjs`. The mason's kit: kit.py, ruin.py, mason.py |
| New caves after a change of `TUNNELS` or `MOUTHS` | in `tools/atelier/newvale/`, in this order, each with the same empty folder behind it: `node caveShape.mjs`, `python3 caves.py`, `python3 caveThings.py`, `node cavesPack.mjs`. 3 minutes |
| Pages to look at single pieces | newvale-pieces-test.html, newvale-trees-test.html, newvale-caves-test.html |
| **A floor under the ground** | `js/land/tunnels.js`, for any land: `withTunnels(bakeHeights(land), [line])`. `cap: true` = a dead end. Can't be mixed with real bridges: here brooks are crossed on raised ground |
| **The first look** | `arrival.js`: `TOUR`, 27 seconds (see above). Then dark for a moment, and the hero stands on the pier. Once per hero (`hero.vale.seen`), any key or click ends it. `&arrival` = always, `&noarrival` = never. After a change: `node tools/land/newvaleflight.mjs TOUR`, pictures: tools/open/newvalefilm.mjs |
| **Where rock is solid** | `js/land/newvale/rockSolid.js`: every cliff piece and rock exactly as drawn, asked by walking (`shutRock`), jumping (`blocked`, `nudge`, `around` in jump.js) and the camera (solid.js). Its small pictures of depth: `rockShapes.js`, written by `node tools/land/bakeRockShapes.mjs` **after every change of cliffs.glb, rocks.glb or a building** |
| **The bad place on top** | `gloom.js` (storm, lightning, one lit window, rags, mist, light and air on the way up), `tfGloom` in shade.js (where it lies on ground, rock and flowers), numbers `GLOOM` in colors.js, the castle's stone `CASTLE.tints`, `POLES`, `BANNERS` in buildings.js, dead trees: `BAD` in grove.js, `bare` in trees.js, makeBare in crown.js |
| **What blooms** | `beauty.js`: blossoms down the bright cliffs, light between the trees, two rainbows. Flowers change over head by head: `melt` in js/land/bloom/coverNear.js |
| Shared files, tagged `NEWVALE` | world.js, start.js, lift.js (`H.low`), models.js, newLooks.js, js/openCamera/index.js (`vale.near`, `ROCK`), jump.js (`forHero`), js/zoneTitle/zoneTitle.js (`art`), js/data/zoneTitles.js, js/land/bloom/shade.js (`shadeGLSL`) |

- **Trees never vanish.** The lowest leaves hang 6.5 m up or more, and the camera stays below them (solid.js). Keep `clear` in trees.js when real trees come.
- **At the sea:** one wades to about .75 m deep, the rest is shut. Nobody falls off the world.
- **Falls:** real. The beach cliff hurts badly (12 m), a whole level higher up is death. Many cliffs have a ledge halfway.

## Checks
- `node tools/land/newvale.mjs`: size, every place can be reached, no spot without a way out, roads, cave, Mistralune's walk. **Run it after every change of the shape.**
- `node tools/open/newvalewalk.mjs [roads,cave,jumps,sea,fall]`: the real game, played by a script.
- `node tools/open/newvale.mjs <folder> <names or x_z_yaw_pitch[_1 in the cave]>`: pictures.
- `node tools/land/bakeVale.mjs check`: do cliffs and rocks still fit the shape.
- `node tools/open/newvaleclip.mjs [stand,push,look] [every]`: runs, jumps and turns the camera at every cliff and measures against the drawn triangles. Grazes of a blink are left (see Status), more than .5% is a new mistake.
- `node tools/open/newvaleholes.mjs [every] <folder>`: can one see through the earth? Look at the pictures of what it reports: sky under a bridge or behind the gate counts too.
- `node tools/open/newvalefilm.mjs <folder> <seconds>`: pictures out of the first look. `node tools/open/newvalecost.mjs`: triangles on random views, `REPO=` compares another checkout.
- `node tools/open/newcaves.mjs <folder> name:x,z,yaw,pitch`: pictures inside the caves, in seconds.
- `node tools/speed/built.mjs '?play&zone=newBellwake&lvl=10&new=nearAll,newBellwake'` must say 0.

## Status
**The touch-up: done, waits for the owner (Dec 26, night). Claude's score 8.7 out of 10.**
- **Holes:** in the version he played, the hero stood in rock in 25% of the pictures of the push test and the camera in 9%. Now .4% and .1%, a leg or a shoulder for a blink during a hard fall. The backs of the cliff pieces are drawn, so nobody looks through them. All ways still open, 75 ledges, none without a way out.
- **Castle:** his word was the first pick, for most of the top level: storm, lightning, one lit window, torn cloth, dead trees, poppies dark as blood, mist, cold light. The land below is as bright as before. The Keep's look is untouched.
- **First look, card without bells** (assets/art/titles/newBellwake*.webp, tools/atelier/zone_titles/place_newvale.py), **flowers that melt into each other, blossoms on the cliffs, more flower fields, sunbeams, rainbows.**
- **The tower on top and the halls at the water both say The Drowned Keep** (his word from the Keep chat, 5:43 pm).
- **Measured:** 60 views, triangles middle 692,000 (631,000 before), most 964,000 (936,000 before), Dandledown 781,000 and 1,068,000. built.mjs 0. The storm and the mist cost nothing one can measure here.
- **Weak:** real FPS is not known, only he can see it. Hanging blossoms look a little like strings of beads from close by. Without creatures the shelf is still quiet. No sounds of its own except wind and thunder. Dying anywhere puts one back on the pier.
- **Not checked:** a person playing, controller, two players, adblock.mjs (its module is missing).

**For step 3:** creatures and camps (crabs on the western beach), Brasscap, Orren, Mistralune, the crab wedding, chests in the four hiding places and on the flat stone in the hollow, dialogue, map marks. Room left: about 100,000 to 350,000 triangles a picture.
