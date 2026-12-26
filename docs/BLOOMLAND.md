# The first new land attached to Bellwake Vale: The Dandledown

Working name, and so is every other name here. Id in the code: `bloomland`. Branch `tonight/new-land`, started Dec 24 2026, evening. The owner's decisions: top of docs/NEXT_PLAN.md.
On your own machine: `?play&zone=bloomland&lvl=14` (`&gray` = the plain shapes, `&spot=<id>` = start at a place). Lines in shared files are tagged `BLOOM:`.

## The idea
**High, windy, sunny flower hills above a sea of clouds.** Bellwake is a shady candy-colored forest on flat teal grass, Redmoon a red night on honey stone. This land is open sky and big light: butter-yellow and spring-green hills, cliffs in warm coral and peach with cream bands, whole hillsides striped with flowers like ribbons, and instead of round trees **dandelion trees**: giant white-gold puffs that glow and let go of seeds in every gust. Everything here belongs to the wind.

| | Colors |
|---|---|
| Grass | spring green `#9fd65a`, butter `#f2e27a`, shade `#4fa56a` (never teal: that is Bellwake) |
| Cliffs | coral `#f08a6a`, peach `#ffc79a`, cream `#fff0d2`, shade plum-rose `#a8506a` (never violet) |
| Flowers | poppy red `#ff4f4a`, tangerine `#ff9a3c`, white, cornflower blue `#4f8cff`, magenta `#ff4fa0` |
| Puffs, seeds | cream white `#fffbe8`, gold heart `#ffcf4a` |
| Sky, water | clear blue `#4fb4ff`, turquoise `#35d0d8` |
| The cavern's glow | violet and ice blue `#8a7bff` `#9ff2ff`, only there |
| The bare hill (the strong boss) | everything warm is gone: ash `#8a8078`, black wine `#2a0f22`, one red `#ff2f4f` |

## The map
Meters, x east, z south, north is up the hill. Heights in brackets.

| Part | Where | What | Level |
|---|---|---|---|
| The Squeeze (14) | x -14 to -2, z 112 to 148 | The narrow pass from Bellwake. You come out on a balcony | |
| First Look (15) | [-8, 104] | Lookout 1: the whole land at once | |
| The Ribbons (3 to 8) | z 30 to 95, middle | Striped flower hills, two ways down from the balcony | 10 to 12 |
| The Dawdle (1 to 2) | from the north-east falls to a small lake in the west | A brook in no hurry, three bridges | |
| The Puffwoods (4 to 10) | x -170 to -70, z -20 to 80 | Groves of dandelion trees, the lake | 11 to 14 |
| The Humming Hollow (-6) | [-140, 8] | The sealed way down to the crystal cavern | 13 |
| The Shelves (6 to 26) | x 75 to 170, z -50 to 80 | Coral cliffs in steps, goat paths, a natural arch, high ledges | 13 to 16 |
| Millstone Hill (34) | [8, -58] | The highest round hill, clear, seen from everywhere. The giant windmill (switch `windmill`), without the switch a stand-in | |
| Clockmane's Knoll (24) | [-96, -78], r 20 | Boss 1 | 17 |
| The Brink (28 to 32) | z -200 to -140 | The edge of the world: cliffs over a sea of clouds | 16 to 18 |
| The Bare Hill (36) | [114, -130], r 24 | Boss 2, on a hill of its own, one land bridge leads there | 34 |

## Creatures (data: js/data/land/bloomFoes.js)
Made for this land, nobody from another land comes in. Funny in the low meadows, less so on the way up.
| Id | Name | Place of | What he is and his trick |
|---|---|---|---|
| `blowball` | Blowball | swarm, 3 to 5 | A dandelion clock on root legs. Holds its breath, then blows its seeds off in a ring. Then it is bald, embarrassed and runs from you until the fluff grows back |
| `twolip` | Two-Lips | runner | A closed tulip bud on a springy stem. It opens into a mouth and snaps in a line. Misses: teeth stuck in the ground |
| `looseKite` | Loose Kite | shooter / diver | A torn kite nobody holds anymore, a stitched face, a long ribbon tail. Circles above you, then dives along a line. If the dive misses, its tail is tangled on the ground: hit it |
| `haymaker` | Haymaker | big one | A stack of hay with a round bale for each fist. Slow, heavy one-two, then a haymaker. Fire from any hero makes him light up, hurt and dangerous |

## Bosses
| Id | Name | Level | What he is |
|---|---|---|---|
| `clockmane` | Clockmane | 17 | A lion as big as a barn whose mane is a dandelion. First gold petals, then a white clock. Children tell the time by blowing a dandelion: his mane counts. Twelve tufts leave it one by one, and when the last one goes he strikes the hour |
| `pickmenot` | The Pick-Me-Not | 34 | A black flower, fourteen meters tall, alone on a hill where nothing else grows. It only stands there. When you come too close the stalk bends down, the petals touch the ground, and it gets up and walks on them |

## Shapes shared by everybody
Everything in docs/NEWLAND.md ("How real heights work", "A model piece") holds. Models: `assets/models/blender/bloomland/<id>.glb` + `.json`, scripts in `tools/atelier/bloomland/`.

## The look since the night of Dec 25 (branch `night/dandledown`)
**Built for the feeling of a first step into a land.** Everything below is in js/land/bloom/ unless it says otherwise, colors stand in js/data/land/bloomColors.js.

| What | Where | Good to know |
|---|---|---|
| Tall dandelions, yellow flowers, giant poppies, their stalks and leaves | `puffs.js`, places in js/data/land/bloomPlants.js (`grow`) | The white heads are one sorted draw of one picture (assets/models/blender/bloomland/puff.webp, made by tools/atelier/bloomland/puff_art.py), lit in the shader. **Nothing turns see-through:** what hangs between the camera and the hero leans aside on its stalk (`bow`). `hides` keeps heads away from the line between camera and path |
| Cliffs | `cliffs.js`, shapes tools/atelier/bloomland/cliffs.py, places js/data/land/bloomCliffs.js | Pieces of Blender rock along every steep edge. **The places are baked: after any change to heights, paths, ramps or bridges run `node tools/land/bakeCliffs.mjs`** (`check` says whether they still fit) |
| Rocks, wet rocks at the falls, the turf lip round the edge of the world | `rocks.js` (`rockPaint`), rocks.py | |
| The skin of all rock, near and far | `rock.js` (`tfSkin`, `tfSkinFar`), picture stone.webp, made by tools/atelier/bloomland/stone_tex.py | Hewn stone with relief, laid on from three sides so nothing stretches. Far away big broken forms take over, or a wall looks like masonry |
| Shade | `shade.js` | Cloud shadows, the soft shade of the big white heads and the blue air over deep drops, one rule for ground, grass, flowers and rock. The first steps out of the pass lie in the shade of its wall |
| Small flowers and grass | `cover.js` | Grass takes its color from the painted ground. Twelve kinds at most (`SMALL`). The ribbons come in chords of three (`CHORDS` in bloomPlants.js) with a wide band of grass between |
| The far world | `farWorld.js`, js/data/land/bloomFar.js, farworld.py | A stone arch as big as a mountain, islands in the sky with water falling off them |
| Sky and clouds | `sky.js`, clouds.py | |
| Water | `water.js` | One surface with real shores; the falls in four sheets with mist |
| The black flower's hill | `bareHill.js`, the cracks in `ground.js`, bare.py | Seen from far away ash winds up from it, so everybody knows where not to go yet |
| The light of each place | `mood.js`, `MOODS` | |
| The first look | `arrival.js` | The first time a hero comes out of the pass, the camera flies out over the land for 13 seconds and its name appears. Once per hero, any key or click ends it. `&arrival` shows it again, `&noarrival` leaves it out |
| Two more lookouts | `overlooks` in bloomland.js | Into the Puffwoods [-71, 52], over the lake [-95, 71] |

**A mistake found on the way:** the formula of Millstone Hill had pressed the whole land down to 8 meters and filled up Napwater. The heights of the map above hold again, and the lake is there.

**Tools:** `node tools/land/beauty.mjs <folder> [shot,shot]` takes real pictures from the game camera and the lookouts (twenty of them, or any spot as `x_z`). Let somebody who hasn't seen earlier scores judge them.

**Measured (no graphics card here):** 550,000 to 850,000 triangles and 130 to 200 draw calls while playing, up to 1.1 million and 350 at the first look, where nobody fights (Redmoon's city: 830,000). No program is built in play. **Nobody has seen its frame rate on a real computer yet.** If it is slow: the distance in `cliffs.js` (56), `fields` in cover.js, how many flowers are near in puffs.js (27).

## Status (Dec 24, 9 pm): the whole land stands, switch `bloomland`, off
**In:** the pass and the way back, the whole land with real heights (about 78,000 square meters to walk on), four lookouts, twelve finds, four seed rides, four creatures in nineteen camps (levels 10 to 18), both bosses, the sealed cavern with its glow and hum, the gray windmill stand-in, names on the map.

**Files:** shape `js/data/land/bloomland.js`, colors `bloomColors.js`, what grows `bloomPlants.js`, finds and rides `bloomFinds.js`, the pass in numbers `bloomPass.js`. Code: `js/land/bloom/` (ground, flora, cover = small plants near the hero and flower fields far away, sky, water, places, finds, rides, sounds) and `js/bellwake/pass.js`. Creatures: `js/data/land/bloomFoes.js`, `js/land/foes/bloom*.js`. Bosses: `js/data/land/bloomGiants.js`, `js/boss/clockmane.js`, `js/boss/pickMeNot.js`.

**Good to know**
- **The windmill stands** (switch `windmill`, off, Dec 25). See "The windmill and the pass" below.
- **The cavern:** `HOLLOW` and `cave` in js/land/bloom/places.js, the crystals' colors in `CAVERN` (bloomColors.js). The door is only a picture and a sound; nothing is behind it.
- **Names** are working names: all of them stand in `spots`, `finds` and the two foe tables.
- **After a change of the shape** run `node tools/land/bakeCliffs.mjs`, then `node tools/land/check.mjs bloomland`.

**Not there yet:** music of its own, orange weapons for the two bosses, a loading picture. The pass has a loading screen in its middle, because the land is a page of its own. After a boss win his hill is empty until the rematch.

## The windmill and the pass (Dec 25, branch `night/windmill-pass`, switches `windmill` and `squeeze`, both off)
**The windmill** has a chapter of its own at the end: "The windmill, second version".

**The pass** is in the next chapter.

**Checked:** no new shader is built during the waking, the run or the flight (337, 286 and 340 before and after), `hitches.mjs . bloomland` programs 0, `check.mjs bloomland` all good, ad-blocker check good, the trip from Bellwake over the loading screen, a later visit, and the pages of Bellwake, the Dandledown, the Keep, the demo and the title with everything off: no errors.
**Not checked:** real frames per second (no graphics card here), sounds by ear, two players in the pass, the way back by hand, touch and pad. New downloads, only with the switches on: windmill 3.7 MB, the pass 4.4 and 4.6 MB.

## The pass, second version (Dec 25, midday, branch `pass-2`, switch `squeeze`, off)
Rock walls on both sides, violet turns to coral on the way. In front of the crack the hero runs on by himself (js/land/bloom/squeeze.js, `createLead`), the camera sinks behind him, and the next page loads in the light at the end. The loading screen shows the exact picture the game opens with (assets/art/loading_pass.webp), so there is no cut. The first time he comes out he runs out onto a ledge, and the camera flies out beside him over the drop (11 seconds, once per hero, `hero.bloom.arrived`, any key ends it).

**Blind scores, a fresh helper for each of the three passes, the same 14 places:** 7.1, 7.2, 7.4. The 9 was not reached.
| | Pass 1 | Pass 2 | Pass 3 |
|---|---|---|---|
| Rock | 7.2 | 7.5 | 7.2 |
| Plants | 7.0 | 7.7 | 7.6 |
| The way in | 7.0 | 7.7 | 7.5 |
| The run | 7.2 | 7.7 | 7.3 |
| Coming out | 7.2 | 6.9 | 7.5 (the ledge from the side 8.1 and 8.2) |
| Game camera in the pass | 6.4 | 5.7 | 7.0 |

Different judges, so half a point up or down is noise. The helper of pass 2 said that his start text had named the older score (7.2) and the goal. After pass 3 a few small faults were repaired (loose buds, leaves in front of the lens, the hard line where the path ends, pebbles); nobody has scored that.

**What is new**
- **Rock, crag.py:** every stone is a solid cut out of planes with a narrow side along each edge. Great masses share one face and are split into smaller stones. No baked pictures any more: corners carry the color and how dark it is there, js/land/bloom/crag.js lays one painted square (pass_stone.webp, made by stone_paint.py) on from three sides, large and small, so it is sharp at any distance. The bright worn edge is found by the shader: where two planes meet, the mixed normal is shorter than 1.
- **Plants:** groups sit on real ledges and in real gaps (the script measures the wall for them): a cushion of leaves, stems that follow the rock down, big blossoms in the middle, small ones and buds at the ends. Blossoms have real petals (`petals` in crag.js). Colors: `BLOSSOM`. `lane` in crag.py keeps them out of the camera's way.
- **The way in:** a crag with a leaning stone over the crack, the light lies behind it, old slabs lead there from the meadow, and the game camera steps back and looks north as he comes near (`GATE`). The crag can't be walked through (`inCrag` in bloomPass.js).
- **The ledge** (`LEDGE` in bloomSqueeze.js): for the walking rules a bridge that leads nowhere, only added while `squeeze` is on (js/zones/bloomland.js). The ground itself is unchanged.
- **High camera in the pass:** whole stones between camera and hero go away (`mid` = the middle of the stone a corner belongs to), never cut through.
- **Found and fixed:** at the end of the film the camera jumped to the middle of the world for a moment. That was in the first version too.

**How to work on it**
- `bash tools/atelier/bloomland/pass/build.sh <folder with @gltf-transform/cli> [vale|dandle]`, about a minute for both. Run it again after a change to the ground there. It needs `pip install bpy scipy`.
- Pictures: `node tools/land/pass.mjs <folder> [vale|dandle|both]`. Numbers of the film, camera and colors: js/data/land/bloomSqueeze.js.
- A new loading picture after changes to the rock: `&spot=arrive`, first frame, without the hero, 1600 x 900.
- Test: `&spot=arrive` with `&flight` (as if for the first time) or `&again` (a later visit).

**Cost:** downloads 6.1 MB instead of 9 for both halves. Triangles: about 735,000 in front of the crack (456,000 before), 530,000 to 690,000 in the run (350,000 to 430,000), 1.3 to 1.9 million coming out (1.0 to 1.6). No program is built during the run or the film. If it is slow on his PC: fewer small stones (`throw` in crag.py), fewer leaves (`group`).
**Checked:** the whole trip from Bellwake over the loading screen, the film to its end, walking out onto the ledge and back (nobody falls off, nothing else on the map changed), `check.mjs bloomland`, `hitches.mjs . bloomland` programs 0, ad blocker lists, and with the switch off the title, Bellwake, the old pass, the Dandledown, the Keep and the demo side by side with `main`: the same pictures, no errors.
**Not checked:** real frames per second (no graphics card here), sounds by ear, a person playing, touch and pad, two players (read only, see the message board).
**What is missing for more:** docs/POLISH_LIST.md.

## The windmill, second version (Dec 25, midday, branch `windmill-2`, switch `windmill`, off)
A Blender model, 1.3 times bigger than drawn, seen from everywhere. Asleep: closed eyelids with lashes, rolled sails, vines hold the wheel. Awake: eight golden sails, big eyes, ivy that stays on the walls, its shadow turns over the hill.

**Blind scores, a fresh helper for each of the three passes, the same 25 pictures, nobody was told an older score:** 7.7, 7.8, 7.9 (the first version had 7.3). **The 9 was not reached.** It went up by a tenth each time, so I stopped.
| | First version | Pass 1 | Pass 2 | Pass 3 |
|---|---|---|---|---|
| Asleep | 7.5 | 7.6 | 7.9 | 8.0 |
| Awake | 7.9 | 8.0 | 7.9 | 8.0 |
| From far away | 8.4 | 8.8 | 8.6 | 8.6 |
| The waking film | 7.0 | 7.7 | 7.7 | 7.9 |
| Game camera near it | 6.3 | 7.0 | 7.3 | 7.4 |
| The cut-open room | not scored alone | 7.6 | 7.7 | 8.1 |
| The vines | not scored alone | 6.6 | 7.2 | 7.1 |

Different judges, so a few tenths up or down are noise. After pass 3 three small faults were repaired that nobody has scored: tendrils that looked like black scribble, the sails' shadow on the floor of the room, and the loose upper end of the thick vine.

**What is new**
- **The eyes** stick out like barrels right under the roof. The petals of the sails begin further out (`bare` in mill.json), so only thin spars pass there. In the last picture both eyes show, the lowest spar hangs between them like a nose. `wheel` in `WAKE` places the wheel at two cuts of the film, where nobody can see it jump.
- **The camera** (`MILL_NEAR`): in front of the mill it sinks, steps back and looks up. How far is worked out every moment, so that the hero stands 14.6 degrees below the middle and the hub or the roof 21.6 above it. It is the game's real camera (`sway` in mill.js, called by js/game/view.js), so clicks stay true. A click on the wall sends him to the foot of the wall. While somebody attacks, only a quarter of it is left (`calm`).
- **The vines:** ivy, wound stems and small tendrils (tools/atelier/bloomland/mill/vines.py). Four free ropes between the rail and the wheel are simulated in the game (js/land/bloom/millRopes.js, `ROPES`): in the film the thick one is pulled straight, gets thin and pale, loses two strands and tears into fibers, in slow motion (`slow`), while the mill squints.
- **The room** (room.py): bed with a sleeping cat, table with bread and cheese, stove, shelf, sacks, steps, and a machine that turns while the mill is awake. The camera steps back so the whole room is in the picture (`MILL_ROOM`).

**How to work on it**
- `bash tools/atelier/bloomland/mill/build.sh <folder with @gltf-transform/cli>`, about 6 minutes (`pip install bpy`). Every number, color, word and camera picture: js/data/land/bloomMill.js.
- Pictures: `node tools/land/mill.mjs <folder> [front,behind,t7.2,...] [--mill ready|awake|asleep] [--hud]`.
- Test: `&mill=ready` (walk to the brake with the red knob), `&mill=awake`. **Nothing in the game wakes it yet**, that will be a quest: `tfLand.act('mill:wake')` or the wake's `start()`, remembered in `hero.bloom.mill`. Any key after the first second skips the film.

**Checked:** no new shader during the film (353 before and after), clicks on the ground, the door and into the sky, one walk all the way around, `check.mjs bloomland` all good, ad-blocker check good, and with the switch off, after merging the newest `main`: title, Applebell, Keep, Bellwake, Redmoon, demo, Dandledown, no errors, none of the mill's files loaded.
**Not checked:** real FPS, a person playing, a fight right in front of the mill, sounds by ear, two players, touch and pad.
**Good to know:** near the mill the game draws 1.1 to 1.2 million triangles (first version up to 1.0, here on High). If it is slow: `cast` of the vines in mill.js, then the leaves in vines.py. The model grew from 3.7 to 5.3 MB, only loaded with the switch on. With the camera low the upper half of the picture is sky: a click there does nothing.

## Looking out, hills that give way, a title card (Dec 25, afternoon, branch `dandle/look-out`, switches `softHills` and `butterflyView`, both off)
From the owner's first walk: the seed at the entrance took him along at once, the mountain on the left hid everything and swallowed his clicks, some dandelions blinked, and one can't look ahead.

| What was wrong | Why | Now |
|---|---|---|
| The entrance seed takes him along | Walking within a meter was enough | Only a click on it does (`clickAt` in rides.js) |
| The mountain on the left | On the south shelf the camera stood **inside** the hill: a white hole in the picture, and every click landed on the camera | Clicks leave the hill first (`outOfHills` in js/land/lift.js, always on here). With `softHills` the hill turns to mist around him and the ground goes on inside it (veil.js, numbers js/data/land/bloomVeil.js) |
| Blinking dandelions | One of the head pictures is number 2. On its way through the graphics card it sometimes arrived as 1.9999, and then the head was gone for one frame | Rounded, puffs.js |
| He stood behind the ability bar on the balcony | The camera looked 6.5 m ahead | 3.5 m |

- **The mist** (`softHills`): the land is drawn with a soft hole and a thin second picture of the same hill lies in it (22%). Every spot works out for itself, from the real heights, whether open ground is hidden behind it. Nothing pops, nothing is dotted, tall dandelions, enemies and everything north of him are never touched. What is mist lets clicks through. New rock in this land goes through `veil.paint(material, 'hole')` and `veil.twin`.
- **Where it is needed:** `node tools/land/blocked.mjs bloomland` (about 1,550 of 77,800 square meters, nearly all along the south wall, at the entrance). **Does it work:** `node tools/land/veil.mjs 80`: hero in sight on 80 of 80 hidden spots, 1,358 of 1,364 clicks right.
- **The butterfly's view** (`butterflyView`, B or the button under the small map): butterflyView.js, numbers and words js/data/land/bloomView.js. Drag turns, the wheel goes higher, B, Esc or any ability key comes down, a hit brings him down at once, never in a fight. In the forest it rises over the heads. `met` is the place for "only after he has met the butterfly".
- **A lower camera, to try:** `&tilt` (45 degrees instead of 52.8) or `&tilt=48`.
- **Title card:** tools/atelier/zone_titles/place_dandle.py. The word is one dandelion: yellow petals, then white down, and at the end the seeds fly off.
- **Viewpoints (his idea, not built):** finding all of a zone's viewpoints unlocks something that belongs to that zone, a cosmetic or a menu look, once for all heroes. They never make the butterfly better, because nobody should have to do them again on every hero.
- **Cost:** in the game's own view up to 12 more draws and 30,000 more triangles while a hill gives way, nothing otherwise. Up with the butterfly 0.5 to 1.0 million triangles, like the lookouts. Nothing new is built in play.
- **Not checked:** real FPS (no graphics card here), sounds by ear, two players, the ad-blocker lists (not reachable from here; new files: veil.js, butterflyView.js, bloomVeil.js, bloomView.js, lookOut.css), touch and pad (a controller can't click a seed yet), a long fight beside a hill of mist.

## Up close, for the camera behind the hero (Dec 25, night, branch `night/bloom-near`, switch `nearBloom`, off)
Try it together with the camera: `&new=openCamera,nearBloom`. Off = every shader and every plant as before.

| What | Where | Good to know |
|---|---|---|
| **Small flowers** | js/land/bloom/coverNear.js, picture flowers.webp, made by tools/atelier/bloomland/small_flowers.py | Every kind is built from real cupped petals in Blender and photographed from five sides (0, 22.5, 45, 67.5 and 90 degrees). A head is still one square: the shader takes the two photos that fit the way the camera looks at it and mixes them. Near the hero every head has a stem, heads point different ways, and some plants carry fewer. One kind changed = that flower changed in the whole land |
| **Grass** | the same file, numbers `NEARCOVER` in bloomColors.js | From the color of the ground, a little darker, at the foot to a light tip. Blades lean away from a camera that looks down, so one sees them from the side. Close by the ground keeps the colors of the painting but not its brush strokes. The lion's hill has a short lawn |
| **Rock** | `tfCalm` in rock.js, picture stone_near.webp, made by stone_near.py, numbers `NEARROCK` | One rule for the color of cliffs, loose rocks and steep ground, by the true height, so no piece of wall has a color of its own any more. Layers melt into each other |
| **Foot of the rock** | `FOOT` in cover.js | One kind of small flower for each part of the land gathers there. No new props |

- **New flower or color:** change `SMALL`, run `python3 tools/atelier/bloomland/small_flowers.py <kind>` (all twelve: about 4 minutes, `pip install bpy opencv-python-headless pillow`). `... pack` only puts the sheet together again.
- **A trap:** the land moves up and down with the hero (`root.position.y`). Shade, depth and the heads' shadows want the land's own heights, `instanceMatrix[3].xyz`, never the world's.
- **Pictures and cost:** `node tools/open/near.mjs <folder> openCamera,nearBloom [ribbons,shelf,...]` and `node tools/open/cost.mjs --new nearBloom`; `NEW=nearBloom node tools/open/late.mjs`.
- **Still weak:** from the high camera the flower bands are thinner than the old ones.

### Second pass (Dec 26, night, branch `night/second-pass`, switches `nearFoes` and `nearBloom`, both off)
| What | Where | Good to know |
|---|---|---|
| **The four small creatures** | bloom_*_near.glb by tools/atelier/bloomland/bloom_bodies_near.py, one picture bloom_near.webp by bloom_paint_near.py | Same bones and poses as the old ones (bloomBodies.js moves both). The picture has real drawing and an alpha channel. Loose ends are cut in the shader (`CUT` in js/fx/nearFoes.js), not with `alphaTest`, so no shadow program is added; their shadows therefore have no gaps. The old files stay for the switch off |
| **Loose seeds** | `softSeed`, `seedPaint` in js/fx/nearFoes.js | One painted seed for the Blowball's breath, Clockmane's tufts and his white mane (`softMane`: each star on the outside becomes a seed on the same bone) |
| **Clockmane's still copy** | clockmane_far_near.glb by clockmane_far_near.py | Made from the finished lion and his second picture. Run it again after clockmane_near.py, a new `asleep` clip or another `face` in js/data/nearFoes.js |
| **Cliffs** | `neighbors` in cliffs.js, `ENDS` in rocks.js, `tfTwo` and `tfCalm` in rock.js, numbers `NEARROCK` | Each piece knows how far its neighbors are turned and leans its light to the middle. The stone picture lies in one of eight places. `vary`, `stain`, `fade` |

**Still weak:** a real corner in the cliffs still shows as an edge, 71 of 1,018 piece ends have no neighbor; the still lion has no whiskers and a rough face; the Two-Lips' stem has corners from very close.
