# The free asset packs: what we took, what we left
Dec 26, 2026, Claude (Opus 5.6). Branch `asset-packs`. **Nothing here is in the game yet:** no file of the game loads any of it, so the game's download grows by 0 until somebody puts a piece in. Test links: top of docs/TEST_LINKS.md.

## Licenses
| Pack (all by Quaternius, free versions) | License | Used |
|---|---|---|
| Modular Character Outfits, Universal Base Characters | CC0 | yes |
| Universal Animation Library 1 and 2 | CC0 | yes |
| Medieval Village MegaKit, Fantasy Props MegaKit | CC0 | yes |
| **Bestiary, Dungeon Monsters Kit** | **not CC0** (Quaternius Asset License 1.0): fine inside a game we sell, but the model files may not be passed on. This repo is public, so don't put them here | **no** |

The packs themselves never go on main, only finished pieces. **The two animation libraries are kept whole on the branch `originals`** (the owner, Dec 28): 84 moves for people, every one by name in `moves/LIST.md` there (`git fetch --depth 1 origin originals && git show FETCH_HEAD:moves/LIST.md`). **Look there first when a character needs a new move,** Meshy credits only for what it doesn't have.

## What was added, and how big it is
| Group | Files | Download when used |
|---|---|---|
| 6 background people | assets/models/packs/people/ | 2.6 MB for all six (0.4 MB each), 0.09 MB for the moves they share. More color sets cost nothing |
| Village | assets/models/packs/village/ | 1.2 MB for everything: cottages 0.13 to 0.22 each, dock props 0.45, loose walls 0.1, shared paint 0.12 |
| Sword combos | sword_moves.glb, test_figure.glb | 0.3 MB, test page only |

A body has about 10,500 triangles, a cottage 4,500 to 8,500.

## Scores: how well it fits our look
**People**
| Piece | Score | Note |
|---|---|---|
| Six people as a crowd, repainted | 7.5 | They stand next to the Warrior without looking out of place |
| The same people face to face | 6 | One man's face and one woman's face for everybody, more serious and less anime than our heroes. No moving mouths. Not for anyone who matters |
| Farmer clothes | 8 | Ranger clothes 7 |
| Real old or very young bodies | 0 | The packs have none. Old = gray hair, painted wrinkles, bent back, smaller, slower. There are no children |

**Village**
| Piece | Score | Note |
|---|---|---|
| Three cottages | 8.5 | Put together from about 30 parts each, with a hanging ridge and a slight lean, so they don't look like a building kit |
| Dock props (barrel, crate, fish crate, rope, stall, bench, cart, sack, bucket) | 8 | The fish were made by hand, the packs have nothing from the sea |
| Loose walls, porch roof, fences, stairs | 7 | For more houses |
| Chain, barrel rack, workbench | 6.5 | Fine as filling |

**Left out:** wall lanterns, torches and candles (the owner is asked first), banners, metal fences, floors (they shine through the ground), lattice walls (see-through), books, coins, keys and potions (in the game since Dec 18, docs/ASSET_QUEUE.md), food, table things, bronze weapons. Boats, nets and docks: the packs have none, ours are in assets/models/blender/shore/.

**Moves**
| Kind | Best ones |
|---|---|
| Sword | Sword_Regular_A and B 8.5 (quick, low, the free arm works with the body), Sword_Dash 8.5 (three meters forward), Sword_Regular_C 8, Sword_Heavy_Combo 7.5 (four blows, slow as it comes, good when sped up), Sword_Attack 7 |
| Dodge | Roll 6 (long, 1.5 s, more Souls than anime), Slide 6. No quick side step. **Our own dodge is better, keep it** |
| Run | Sprint 7.5, Jog 7. Both without a weapon in mind |
| People | Talking 8, standing 7.5 (feet too wide, brought closer in code), arms crossed 7.5, walk 7.5, Walk_Formal 7 |

**The finding that matters most:** these are one-handed swings in which the free arm does something in every picture: it counters, reaches for the ground, swings back. The Warrior's new `oneHand` (same day, another chat) keeps that arm still at his chest: two ways, the owner can compare them. The packs' bones are named differently from his (`upperarm_r` = `RightArm`), so his chat would have to carry the turns over. **Done (Dec 26, 3:45 pm):** hits one and two are his now, switch `packHits`, off.

## The three combos (js/data/packCombos.js)
Each blow lands at .14 to .28 s, close to the Warrior's numbers in js/data/openCombat.js. The clips are not played as they come: a short held wind-up, a cut within about 5 pictures, a held end pose.
1. **Quick three** (1.3 s): Regular_A, Regular_B, the chop out of Regular_C.
2. **Dash through** (1.4 s): Sword_Dash, Regular_B, Sword_Attack.
3. **Whirl and slam** (1.8 s): the four blows of Heavy_Combo without its pauses.

## Monsters that could be basic minions (only a list, none added)
The free version has 2 of its 7 monsters, both without any moves. **Puglin 7** (small pig goblin, 7,500 triangles, good for groups), **Imp 6** (15,000 triangles, plain red devil, we have a Snowglobe Imp). Not before the license question is solved.

## Did it save time?
Village: yes, a lot. People for the crowd: yes. Sword moves: yes, as a base for swings. Dodges, runs, monsters: no.

## The furniture kit
ChatGPT's sculpt, Dec 27 (his file: branch `chat-upload-furniture`, folder inbox/village-furniture). 27,824 triangles in all, 643 KB + a 20 KB picture. Score 8 as it came, 8.5 in the game.
- `const F = await loadFurniture(); F.make('chest', { set: 'home' })` in js/packs/furniture.js. Names, sizes, colors: js/data/furniture.js. Sets: tavern, store, home, old. A single color: `colors: { cloth: '#a33' }`.
- `F.melt([...])` makes a whole room one drawing. `F.open(chest, 0..1)` lifts the lid, the wardrobe has two doors. `F.wicks('candle')` says where flames sit. `F.box(...)` = a plain block in the same paint, for walls and floors.
- Bottles and jars get six colors by themselves (`BOTTLES`), ChatGPT had them all blue. The wood is less orange than his.
- Bars join: straight pieces every 2 m, the corner is .8 x .8.
- Weak: mugs and food are blocky up close.
- Made by `node tools/atelier/packs/pack.mjs furniture <his folder> <node_modules folder>`. Test: tools/open/tavern.mjs, switch `tavernRoom`.

## The new townsman (use this one)
The owner's Meshy model from his Flow picture, Dec 29 (original: branch `originals`, people/townsman_v2/). **In the village for everybody since Dec 29 (`newFolk`).** The test row `newTownsmen` stays off. One body, many townspeople: 831 KB for all of them together, about 13,000 triangles dressed (up to 14,000 with hat and beard), 3,000 from 15 m on. **8.7 out of 10, scored beside Nolan and Nell in Hoist** (9 from the game's distance, 8.3 face to face).
- **A new townsman = one more line** in `townsman2.sets`, js/data/packPeople.js: what he wears, his colors, `face` (jaw, nose, chin, width), `size`, `broad`, `how` (stoop, pace, arms crossed). In a town: `look: 'townsman2', set: 1`. All moves and all poses of js/town/poses.js fit, he has the bones of the pack people.
- **To wear:** `hair`, `hairFlip`, `hairBack`, `hairShort`, or no hair (short hair is painted on his skull, that is what goes under a hat). `beard`, `longBeard`, `mustache`: made out of his own jaw, so they always fit. `strawHat`, `watchCap`, `flatCap`, `scarf`, `apron`: the first townsman's, made smaller.
- **Left out:** the first townsman's hair and beards (too rough beside this face).
- **Nell's paint** comes from `cast: true` in his line (js/looks/castPaint.js), without an ink line.
- **He blinks with real lids** (`x_lids`) and his mouth is cut open, dark inside.
- **Weak:** the vest is part of him, it only changes color. Same face shape for everybody, only wider, longer, other nose and jaw. An arm lifted straight up pinches at the shoulder (waving no longer does that). The knitted cap is a little angular up close. Women: "The townswoman". No children, nobody fat.
- **Test:** four of them in a row with Nolan and Nell: `newTownsmen` in Hoist (js/looks/townShow.js), key 9 = stand, talk, wave, walk. By script: tools/open/townsmen.mjs.
- **Made again with:** tools/atelier/packs/townsman2.py (paint: townsman2_paint.py), then townsman2.mjs.

## The townswoman (use this one)
The owner's Meshy model from his Flow picture, Dec 29 (original: branch `originals`, people/townswoman/). **In the village for everybody since Dec 29 (`newFolk`).** The test row `newTownswomen` stays off. One body, many townswomen, 1.68 m: 840 KB for all of them together, 12,000 to 18,000 triangles dressed (loose hair, vest, skirt and apron is the most), 3,500 from 15 m on. **8.6 out of 10, scored by Claude beside the townsmen, Nolan and Nell in Hoist** (9 from the game's distance, 8.3 face to face). No blind second scorer yet.
- **A new townswoman = one more line** in `townswoman.sets`, js/data/packPeople.js, as for the townsman. In a town: `look: 'townswoman', set: 1` to `4` (market seller, net mender, baker, older woman; 0 = as she was modeled). Same bones and moves, all poses of js/town/poses.js, Nell's paint by `cast: true`.
- **Hair (one of them):** `hair` (her own low bun), `hairLoose` (to the shoulders, a twisted strand around the back), `hairBraid` (over her left shoulder), `hairHigh` (bun on the crown).
- **Clothes:** `shirtIn`, or `vest` with `laces` (never both: under a vest that piece of shirt is gone). `pants`, or `skirt` with `stockings`. `belt`, or `apron` (has its own band and bow), `bib` only with `apron`. `shawl` over `shirtIn`. With skirt and belt give `trousers` the skirt's color, the loops on the belt are painted with it.
- **The skirt has eight bones of its own** (`x_skirt_f`, `_b`, `_l`, `_r`, and the same with a `2` from the knees down), turned in js/packs/people.js `skirt`: it hangs straight, swings a little, gives way before a leg reaches the cloth, and lies on her lap when she sits. Any new body with these bones gets it for free. Numbers: `SWING`.
- **She blinks with real lids** (`x_lids`), her mouth is cut open, her brows are raised pieces with a bone.
- **Mended on Meshy's model:** two holes in the forehead, white of the eye on the lower lids, wisps painted on cheek and ears.
- **Weak:** one young face for everybody, so the older woman lives from gray hair, stoop and shawl. Loose hair is stiff and its locks look like cords up close. Crossed arms pull the shawl, let her stand with `idle: 'stand'`. No children, nobody fat.
- **Test:** `newTownswomen` in Hoist (js/looks/townShow.js), key 9 = stand, talk, wave, walk. By script: tools/open/townswomen.mjs.
- **Made again with:** tools/atelier/packs/townswoman.py (paint: townswoman_paint.py), then townsman2.mjs with `townswoman` at the end.

## Old Wendell
The owner's Meshy model (Jan 1, 2027; original: branch `originals`, people/wendell/). **In Hoist for everybody since Jan 1, 1:48 pm, his word (`newWendell`, before: `&old=newWendell`)** (`WAITING` in js/data/packPeople.js says whose place he takes). One man, 1.78 m with his hat, 25,400 triangles, 4,400 from 15 m on, 1,045 KB. **Claude's score beside Nolan and Nell in Hoist: 9 from the game's distance, 8.7 face to face.** No blind second scorer yet.
- Same bones, moves and poses as all background people, Nell's paint (`cast`), blinks with real lids, mouth opens, dark inside. **The ends of his rope belt swing** on a bone of their own (`x_rope`, `rope` in js/packs/people.js; any body with that bone gets it).
- **Every part takes another color:** hair with beard, brows, eyes, sweater, vest, trousers, socks, boots, soles, belt, hat, its clips. Unlike the townsmen his paint keeps small differences of color, so patches stay patches. The hooks keep their own.
- **Hat and hooks come off** (`hat`, `lures` in `wear`): under it he is bald with white hair around.
- **Mended on Meshy's model:** hooks and threads that floated in the air are gone, smears on the hat, its sewn lines drawn anew, front of the brim 2 cm up so one sees his brows, eyes opened wider with new eyeballs, two raised brows, the open back of the sweater closed (one saw through the armholes), black smears on the collar.
- **Weak:** his face has more wrinkles than anybody's. Hands rest a little above his knees when he sits, as with the townsman. His old stand-ins elsewhere are not touched (the boat trip, the three days, Redmoon).
- **Look at him:** `?wendellShow` in Hoist, key 9. By script: tools/open/wendell.mjs; at his stool in the tavern: `NEW=newWendell node tools/open/villagersHome.mjs <folder> hoist.wendell@20`.
- **Made again with:** tools/atelier/packs/wendell.py (paint: wendell_paint.py), then townsman2.mjs with `wendell` at the end.

## Tess
The owner's Meshy model (Jan 1, 2027; original: branch `originals`, people/tess/). **In Hoist, on the gate and in the big talks since Jan 2 (`newTess`, before: `&old=newTess`).** One woman, 1.78 m with her bun, 20,000 triangles, 3,300 from 15 m on, 740 KB. **Claude's score beside Nolan and Nell in Hoist: 9 from the game's distance, 9 face to face.** No blind second scorer.
- **A face that lives,** from the face kit (docs/FACEKIT.md): the first background person who has one. js/packs/people.js sees the row in js/data/faces.js and uses it instead of the simple blink.
- Same bones, moves and poses as all background people, motions of the townswoman. **Her apron hangs on the skirt bones:** it gives way to her legs and lies on her lap when she sits.
- **Every part takes another color:** skin, hair, brows, eyes, shirt, apron with its strap, trousers, boots, `band` = her one glove (left hand), `metal` = the nail in her hair and the buckle.
- **Mended:** the shirt and the apron were one piece with one paint, the strap's shadow lay in dark crumbs on her collar, old painted eyes gone.
- **Look at her:** `?tessShow` in Hoist, key 9. By script: `node tools/open/tess.mjs <folder>` (its "she blinks" says FAIL, because the script runs faster than her clock; she does blink).
- **Made again with:** `python3 tools/atelier/packs/tess.py <tess_meshy.glb> <raw folder>`, then `node tools/atelier/packs/townsman2.mjs <raw folder> <folder with node_modules> tess`.

## The first townsman (ChatGPT's, not good enough, replaced)
ChatGPT's sculpt from the owner's Flow picture, Dec 29 (original: branch `originals`, people/townsman/). **One body, many townspeople.** **Score corrected the same evening, beside Nolan in the real village: 7 from far, 5.5 close up. Not good enough, he stays out of the game.** Head, hands and boots too big, thick arms and legs, a soft cartoon face with sad eyes and wrinkles against Nolan's sharp anime face, and his skin turns pink in the village light where Nolan's does not. The first score came from a test page without a fair Nolan. Next body: a picture first. Claude's advice after standing Nell, Nolan and Minnow side by side (Dec 29, the owner hasn't decided): **Nell is the style to match** for faces and paint (bold brows, big clear eyes, painted cloth), Nolan's and Nell's slim build for the body. Bones, moves, colors, far version and pieces to wear can be used again. 551 KB for all of them together, 13,600 triangles dressed, 3,800 from 15 m on (by itself). **Not in the game yet, the owner decides.** Test page: townsmen-test.html.
- **A new townsman = one more line** in `townsman.sets`, js/data/packPeople.js: what he wears, his colors, `face` (jaw, nose, chin, brows, width), `size`, `broad`, `how` (stoop, pace, arms crossed). No new file. In a town: `look: 'townsman', set: 3`, like any other body. All poses of js/town/poses.js fit.
- **He blinks, and his mouth moves while he talks,** by himself (js/packs/people.js `alive`). Bones for it: x_eyes, x_mouth, x_jaw, x_nose, x_brow. Everything else is the skeleton of the pack people, fingers too.
- **Mended on the sculpt:** collar close to the neck, collar points on the vest, no collar under the scarf, a chin, all strands of the swept hair new, tighter belt without a vest, no skin under clothes.
- **Weak:** everybody has a patch on the same knee. No women, no children, nobody fat. One beard shape in two lengths.
- **Sitting: mended Dec 29.** js/town/bodies.js sinks everybody by his own hip height. Skirts work sitting down too. Seats: benches and stools .5 m, bar stools .8 m (`y` in js/data/town/hoist.js).
- **In the village since Dec 29, his yes (`newFolk`, on for everybody; before: `&old=newFolk`):** `FOLK` in js/data/packPeople.js says who gets which, `OWN` gives one person by name his own look (Curt). No child yet. Look at all of them: tools/open/villagers.mjs (in rows) and tools/open/villagersHome.mjs (at their places, by the hour).
- **Made again with:** tools/atelier/packs/townsman.py, then townsman.mjs.

## Using a piece
- **People:** `createPackPeople` in js/packs/people.js. A new villager = one more color set in js/data/packPeople.js. Before it goes live: build it behind the loading screen (`node tools/speed/built.mjs`), and let people far away move less often.
- **Village:** `loadVillage` in js/packs/village.js, colors js/data/packVillage.js. Houses have no walls to bump into yet: whoever places them adds that.
- **A sculpted house** (first one: the boatbuilder's, ChatGPT, Dec 26, **9 out of 10**, 10,386 triangles, 315 KB with its picture, was 3.5 MB):
  - `V.make('boatbuilder', { colors: { roofA: '#a33' }, lit: true })` like any other piece. Every square of its color picture can take another color. All its numbers: `HOUSES` in js/data/packVillage.js, paint js/packs/houses.js.
  - **Solid:** `houseWalls(name, [x, z], yaw)` in js/packs/houseWalls.js, for `land.solids` or `H.block`. The camera learns the walls from the house's name (`ROCK` in js/openCamera/index.js). Example: `boatbuilder` in js/zones/bloomland.js and js/land/bloom/house.js.
  - **Changed on ChatGPT's file:** curves shaded soft, the two big doors cut apart, all three doors turn on their hinges, the boat moved 1.6 m back so one can walk all around it.
  - **Weak:** the big doors are too short to shut (1.5 m each, the way in is 5.8 m), so the shop stands open. Nobody can climb the stairs, and behind the red door is only wall.
  - **The next one:** `python3 -I tools/atelier/packs/house.py`, then `node tools/atelier/packs/pack.mjs house:<name>`, both explain themselves at the top. The prompt for ChatGPT: docs/SCULPT_HOUSE.md. Its .blend goes to the branch `originals`, folder houses/.
- **The Kiln House** (ChatGPT, Dec 26, **9 out of 10** in the game, 9,976 triangles, 247 KB, was 1.28 MB): `V.make('kiln')`, a sculpted house like the boatbuilder's. `parts`: door and four fish that turn around their strings. `vents` = where smoke comes out (js/land/newvale/chimneySmoke.js). Its `walls` have a `high`, give `top`: `KILN` in js/data/land/newvale/homes.js shows it. Changed on ChatGPT's file: calm door (was bright yellow), smoked fish with two squares of their own (were the blue of the glass), wood a little less orange. **Weak:** nothing behind the door, 6 drawings instead of 1.
- **The village homes kit** (ChatGPT's three houses, Dec 26, **9 out of 10** in the game; 11 pieces, 498 KB with the picture, was 4.4 MB):
  - `const K = await loadHomes(); K.make('fisher')` in js/packs/homes.js. Eight homes: `HOMES` in js/data/villageHomes.js. A new home = one more row there: floors from the ground up, a roof, extras, colors. `lit: true` = light in the windows, `home.door` turns on its hinge.
  - **All homes share one picture and one paint.** Colors sit in the points of the shape, so a whole street melts into ONE drawing (`melt: true`, js/land/newvale/homes.js). 5,500 to 10,100 triangles each.
  - **Solid:** `homeWalls(name, [x, z], yaw)`, give each box `top`. Every block has a core and a wider `slim` box: feet have to stop before the core, or a jump at the wall takes him for standing on the roof.
  - **They need level ground:** `padded` in js/data/land/newvale/homes.js shows how a land gets it.
  - **Changed on ChatGPT's file:** a glass door on the balcony (it stands in front of the window), one picture of grain only, the plank walls of house 3 got a square of their own.
  - **Weak:** the footprint is 6 x 5, not 6 x 6 as asked, so roofs can't be turned. Upper floors are 2.7 tall, not 3.0. Only one of porch and balcony over a door. The crate in the shed is plain. Every home has the same door and window shapes.
  - Again: tools/atelier/packs/homes.py, then `pack.mjs homes`. Test: `node tools/open/homes.mjs`.
- **The hero's own boat** (ChatGPT, Dec 26; js/packs/playerBoat.js, js/data/playerBoat.js): docs/BOAT.md.
- **Made again with:** tools/atelier/packs/ (people.py, village.py, moves.json, pack.mjs; how to call them stands at the top of each).
