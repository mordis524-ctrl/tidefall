# Hoist, the fishing village of Halfstorm (switch `hoist`, off)

**In one sentence:** a village that hauls its only street up on ropes every night, because the drowned come ashore looking for dinner guests, and they can't climb.

Claude's proposal of Dec 27, the owner said go (10:07 pm): lively like Fable but not as goofy, people react to what you do, a crew that becomes famous. **He hasn't seen it yet.** Name, look, people, quests are Claude's picks, he may change all of it. The only words that are his: Trudy's scene in js/data/quests/hoist/welcome.js. Don't touch them.

Test: `?play&zone=hoist&lvl=6&new=nearAll,packHits,lowBlade,hoist&noarrival&fps`. More of the address: `&hour=21`, `&spot=tavern|quay|store|forge|jetty|top|yard`, and a past for the test hero: `&at=hoist.joan:hide` (in the middle of a story), `&deeds=captain,crabs` (js/town/testPast.js). A test hero keeps what he did when he walks between Hoist and Halfstorm (js/town/carry.js, this tab only).

## The place
Three steps around a harbor: quay (forge, Marge's store, boatyard, two jetties, harbor steps), market (Patty's tavern, stalls, homes, the big wheel), upper street. In the east the street over a gap in the rock, behind it the tunnel to Halfstorm. Up at 9 pm, down at 6 am, four people push the wheel; at night one leaves by basket.
- **Shape and things (pure data):** js/data/land/hoist/ (shape.js, town.js, rooms.js, look.js, land.js). Everything is told in circles: `at(angle, meters from the harbor's middle)`.
- **Drawn by:** js/land/hoist/ (index.js names every part). Sky, sea, rock and trees are Halfstorm's own files.
- **Two houses one walks into:** js/house/room.js, a furnished room from data that any land may use.
- **What the place shows of its stories:** js/land/hoist/tales.js (forge lit again, plate on the steps, nailed steps, table on the far rocks, story ropes) and js/land/newvale/hoistTales.js (cloth, stopped mill, three logs, trap).
- **The owner's tavern, store and forge from ChatGPT** are on the branch `originals`, hoist/buildings/, since Dec 28 (with a fish rack and a boat ramp). These here are built from the kits. His can take their place: keep the spots in rooms.js and `FORGE`.

## The end of the village, roofs, doors (after his first walk, Dec 28)
- **What is solid:** the cliffs exactly as drawn (js/data/land/hoist/cliffs.js, one list for the picture and the rules) and everything outside of what one reaches on foot from the gate (js/land/hoist/edge.js, `H.fence`). The sea is behind it.
- **Roofs:** js/land/roofs.js reads their shape once behind the loading screen. js/openCamera/jump.js `onRoof`. **Doors:** js/house/doors.js (how they behave now: next chapter).
- **After moving a house or a cliff:** `node tools/open/hoistRock.mjs` (moves cliffs out of houses, writes cliffsBack.js), then `node tools/open/hoistWalls.mjs` (830 runs and jumps, must say all good; SOFT=1, HOUR=22).
- **Weak:** no attack on a roof. From far off the end of the market in the west one lands behind the boathouse and slides out slowly.

## After his second walk (Dec 29)
- **The water:** he just stops, on foot and in the air. `H.brink` in js/land/hoist/edge.js, asked by js/openCamera/jump.js. **Any land by the water gets it:** give its H a `brink(x, z)`. `H.bar(x, z, y, floor)` = shut at the height of a body (the red rope, `barsOf` in town.js, and the drawn hillside).
- **Docks:** a bridge with `dock: true` (js/land/heights.js) has rails on three sides. `onDock` in the zone file keeps him from shaking in its corners.
- **Never shot up again:** whoever comes down inside something tall stays down (`LIFT` in jump.js, for every land).
- **Doors:** stand open while he is outside, shut once he is in, open again when he walks up to one from inside (js/house/doors.js, for every house with real doors). The lanterns stay as decoration.
- **Baskets:** three ropes end at a house now, at an open window or a balcony (`home`, `hook`, `window` in LINES, drawn by js/land/hoist/baskets.js). After moving a house, a line or a lamp string: `node tools/open/hoistBaskets.mjs`.
- **The hollow, a secret:** behind the last house of the upper street in the west a cleft leads into the hill, with a chest at its end (`HOLLOW` in shape.js, its walls in cliffs.js, chests.js). Nobody points at it. **Jan 1: it was shut since `softCliffs` went on** (the newer rocks are fuller), now wide open again. After any change of the cliffs: `node tools/open/hoistHollow.mjs`. His idea for later, not before the demo: tunnels under the village (a sewer) with something to fight.
- **Checks:** hoistWalls.mjs (now also water, docks, rope, hillside), hoistDoors.mjs, hoistBaskets.mjs.
- **Seen, his call:** Patty's and Marge's walls look flatter than ChatGPT's homes beside them.

## His small pieces (switch `hoistPieces`, on in the demo)
ChatGPT's sculpts, put in on Dec 28: big wheel, rope basket (four lines), fish, food and sea stall, flower tubs A, B and C (eleven of them beside doors). **9 out of 10 in the game.** 14 MB became 1 MB, no triangle was taken away (25,652 for all eight), four drawings more than the stand-ins.
- **Data:** js/data/land/hoist/pieces.js (where the tubs stand, which stall is which, colors). **Drawn by:** js/land/hoist/pieces.js, streets.js, ropes.js. If the file doesn't load, the stand-ins come back by themselves.
- **Colors:** `RECOLOR` changes one field of a piece's paint card (the fish stall's loud blue is sea green and deep sea now, the reds are coral), then `node tools/atelier/packs/hoist.mjs <folder with the originals> <folder with node_modules>`.
- **The wheel:** Base stands still, Turn goes around, 12 radians for one way of the street (the stand-in's 21 was faster than its crew can walk). The crew walks right behind the handles, going down on their other side.
- **Weak:** one walks through the handles, only the drum is solid. The tavern's window boxes are still plain cubes. The tubs stand still in the wind.
- **Check:** `node tools/open/hoistPieces.mjs`.

## The stories (js/data/quests/hoist/, one file each)
| Story | How it plays | What stays afterwards | Hidden morality |
|---|---|---|---|
| The Night After (big one) | Party, Trudy, Arlo's boat needs planks, sail and iron, Tess at the cold forge, waits until the Drowned Captain is beaten | Hank is home, the forge is lit, he looks after weapons | none |
| A Place Set for Company | Hide after ten and watch who feeds the drowned | told: steps nailed shut, Joan shut in. kept: Dale is taken the next morning, for good. moved: she rows to the far rocks every evening | told + a little, kept - a good chunk, moved + |
| She Doesn't Let It Stop | Carry words between a mother and a son who can't meet | lie: the mill turns, a sail of flour sacks. truth: it stops, she is with him at the castle, bread is dearer. taken: it stops, town goes cold | lie 0, truth + a little, taken - a good chunk |
| Good Straight Wood | Look for three fallen trees nobody shows you, find a trap | cut, storm, gone (Gus leaves), share (you take his money) | cut -, storm 0, gone + a little, share - a good chunk |
| Please Don't Vote for Me | Hear five people, break the tie | Vern: prices up a little. Doreen: Clyde moves away. Ruth: Marge charges and pays more | none, on purpose |

Morality isn't counted anywhere yet (nobody has built it). Every choice is saved in `hero.story.picks`, so it can be counted later from there.

## For the chat that builds the attack on the beach
- When the fight is won set `storyState(hero).done['hoist.gate'] = 1`. Hoist sets it itself for whoever gets in, so nothing breaks before you are done.
- The first evening in Hoist is the evening after your fight: the clock stands at 19.3 to 20.3 until Trudy has talked. Hank is the one they took, sitting on a chair. Tess was in the coal bin.
- The way in: `[-166, 157]` on Halfstorm (js/land/newvale/hoistTales.js).

## Weak, or not done
Stand-in bodies from the free pack. No voices. The ring of old trees doesn't disappear when Gus cuts it. No boat gets built yet. A real (saved) hero can't walk in yet: there is no portal, and coming from Halfstorm he always starts at the gate. Not made for two players. The window boxes are plain cubes.

Checks: `node tools/check-town.mjs`, `node tools/check-fame.mjs`, `node tools/quests/check.mjs hoist`.
