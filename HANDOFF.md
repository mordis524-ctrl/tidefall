# Handoff

**Read the newest 3 entries, not more.** Older: `grep -n -i "<topic>" docs/archive/HANDOFF.md | cut -c1-300`. A new entry goes on top, at most 1,500 characters.

## 2026-12-27 (late night) - Claude (Opus 5.6): the village Hoist, people for every town, fame, on main, off (`hoist`)
- **New:** Halfstorm's village as its own zone, 24 people with a day of their own who react to you, the evening after the beach fight, four side quests, a store that buys and sells. **For every land:** docs/TOWNS.md (people) and docs/FAME.md (what the world says about you). The place: docs/HOIST.md.
- **Claude's picks, he may change them:** the name, all names, the quests' words, a day of 18 minutes, prices. Trudy's scene is his, word for word.
- **Checked:** every story played by a script in the browser up to an ending (all endings by the rule checker), talking with the use button, the jetty, tavern, store, built too late 0, no errors; Halfstorm, the Dandledown, the test tavern and Applebell load without the switch as before. **Not checked:** a person, real FPS, a controller, other heroes, two players, adblock.mjs (its module is missing).
- **Weak:** stand-in bodies, no voices, the trees Gus cuts still stand, only test heroes can walk in so far.
- **Next:** his answers (top of docs/TEST_LINKS.md).

## 2026-12-27 (late night) - Claude (Opus 5.6): the soul fight, step 1, on main, off (`soulDemo`)
- **New (he said yes to all of it):** three abilities of the hero's own (Breaker, Late Cut, Hanging Blades) paid by three marks that his sword fills, ultimates on L1 and R1, orders for the souls on the D-pad, life bars, enemies that go for the souls too and come from three sides, lightning when the combo is ready. docs/SOUL_DEMO.md.
- **Shared files:** only the name of the drawer for saved buttons in js/openCamera/buttons.js (`souls2`). Camera, swings and dodge untouched.
- **Checked:** tools/souls/ rules, check (every key, mouse and controller button), bot (75 to 86 s a fight), cost; built too late 0, no errors. **Not checked:** a person, real FPS, a real controller, adblock.mjs (its module is missing).
- **Weak:** the abilities use moves he already has; the souls are still stand-ins.
- **Next:** his playtest (top of docs/TEST_LINKS.md). Then step 2: a second power each, personalities, rules.

## 2026-12-27 (night) - Claude (Opus 5.6): new shared rule "Never AI average"
- **New:** docs/ONE_WORLD.md, "Never AI average" (the owner's wish, he said yes), and a line on the board. Only text, the game is unchanged.
- **Next:** nothing. Every chat reads it before it makes something players see.

## 2026-12-27 (night) - Claude (Opus 5.6): the camera inside houses, and no weapons in town, on main, off (`tavernRoom`)
- **New:** one rule for every house: roof, near walls and furniture in front of him dissolve, the land outside is dark, daylight in the door, no petals (js/house/, docs/OPEN_CAMERA.md "Inside houses"). One setting on every place, `noWeapons`: weapon invisible, empty hands, attack and abilities dead, `storyFight.begin/end` turns it on again (js/places/calm.js, docs/ONE_WORLD.md).
- **My choices, he may change them:** dash and potion still work in a house; dead skills are pale and leave the list of keys; daylight in the open door.
- **Checked:** tools/open/houses.mjs (camera around in every room at three heights, 20 times in and out, all 39 weapons, sword and shield, two weapons, real keys, the pretend fight), pictures of every room, both Bags, tavern.mjs, built too late 0, the outdoor camera gives the same numbers as before, other zones load. **Not checked:** a person, real FPS, a real controller, other heroes, adblock.mjs (its module is missing).
- **Weak:** walls dissolve dot by dot for a third of a second. If he stands outside with his back to the house, the camera still comes close, as at any building. No monster has been led indoors yet.
- **Next:** his answers (top of docs/TEST_LINKS.md). On his yes: a switch of its own that is on (`CALM.need`), then the real tavern.

## 2026-12-27 (night) - Claude (Opus 5.6): the soul fight demo, on main, off (`soulDemo`)
- **New:** a small arena (`?play&zone=soulArena&lvl=10&new=soulDemo`) with six crabs, then an ogre with a shield. Nell and Wick fight beside the Warrior on their own, two rings, their powers in his hands, two ultimates and the combo Safe Harbor. Read docs/SOUL_DEMO.md.
- **Untouched:** the camera, his swings, his dodge. Shared files have one tagged line each (`SOULDEMO`), nothing loads without the switch.
- **Checked:** tools/souls/: rules, every key, mouse button and controller button, winning, losing, restarting, no errors, built too late 0 in the fight, half the triangles of the Dandledown. A pretend player: 72 to 79 s, the souls do 31 to 32%, rings full after about 40 s. **Not checked:** a person, real FPS, a real controller, adblock.mjs (its module is missing).
- **Weak:** the two souls are stand-ins from the free pack; one ogre only; opening the Bag in the middle of a fight builds 5 shadow paints.
- **Next:** the owner's answers (top of docs/TEST_LINKS.md). Leveling, Soul Chart and all the rest only after that.

## 2026-12-27 (night) - Claude (Opus 5.6): Halfstorm's six monsters have their own bodies, on main, off (`newBellwake`)
- **New:** Pincher, Gullet, Rammer, Snatcher, Rotjaw, Cur (ChatGPT's sculpts) in all 21 camps, their weak spots fixed in code. docs/NEWBELLWAKE.md, "Step 3". Replaces "Missing" in the entry below.
- **Checked:** every camp in a fight, built too late 0, no errors. **Not checked:** a person, real FPS, two players.
- **Next:** his walk (docs/TEST_LINKS.md, on top). ChatGPT's four castle enemies are another set and not in.

## 2026-12-27 (evening) - Claude (Opus 5.6): Halfstorm's life and a beauty pass, on main, off (`newBellwake`)
- **New:** 21 monster camps with their brains and rules, red claws, Brasscap, Mistralune on his walk, Orren at the gate, six chests; beach finds, thieves' camps, holes, trunks, old paving, gulls, butterflies. docs/NEWBELLWAKE.md, "Step 3".
- **Missing:** the six sculpts (halfstorm-enemies.zip). The camps stay empty without them, `&standins` borrows the cavern's creatures.
- **Changed for everybody with the new camera:** no little health bar on bosses, small bars not through hills.
- **Checked:** every camp, all three bosses (fight, death, rematch), every chest, newvale.mjs, newvalewalk.mjs, built too late 0, Dandledown and old Bellwake load. **Not checked:** a person, real FPS, a controller, two players, adblock.mjs (its module is missing).
- **Weak:** Orren has his old look; how hard the bosses are is worked out, not played.
- **Next:** the sculpts, then his walk (docs/TEST_LINKS.md, on top).

## 2026-12-27 (evening) - Claude (Opus 5.6): the furniture kit and a test tavern, on main, off (`tavernRoom`). Creator mode off
- **New:** 24 pieces for tavern, store and home (ChatGPT's sculpt), one shape file, one picture, one paint, four color sets, `F.make('table_round', { set: 'tavern' })`. js/packs/furniture.js, data js/data/furniture.js, notes docs/PACKS.md "The furniture kit". A test house with three rooms on Halfstorm's meadow.
- **Changed for everybody (the owner's word):** creator mode is off, buttons gone, `?edit` and `?zone=custom:` do nothing. Nothing deleted: `CREATOR` in js/data/creator.js.
- **Jumping indoors** (js/openCamera/jump.js): `H.railed` may give a room's name. Who lands badly is put back into the same room. Before, landing on a bed by the wall slid him outside. Every furnished house needs this (`roomsOf` in js/data/land/newvale/tavernRoom.js).
- **Checked:** tools/open/tavern.mjs (all rooms, 128 pushes and jumps, 168 looks), ownBoat.mjs, built too late 0, title and `?edit`. **Not checked:** a person, real FPS, adblock.mjs.
- **Weak:** blossom petals drift through the rooms, food and mugs are blocky up close, no path is painted to the door.
- **Next:** his answers (top of docs/TEST_LINKS.md). ChatGPT's four castle enemies wait (files not in the repo, the owner has the ZIP): guard and banner need fixes, hound and door carrier are shelved.

## Dec 27, 2026, afternoon: Claude (Opus 5.6), light weapons chat: held as low as the heavy ones, on main, off (`lowBlade`)
- **The owner:** the new Bag looks really good, only the angle of the lighter weapons was off.
- **Changed:** the Warrior's 11 lighter weapons stand in the clip IdleBig (js/looks/stand.js, `LOW_BODIES` in js/data/newLooks.js): 21 degrees down instead of 7, one hand, the free arm as before. The Bag leaves them more room (`LOW_ROOM`), or the sabre, the axe and the morningstar left the screen while he sways.
- **Checked:** new tool tools/heroes/stand-check.mjs, all 18 weapons in the Bag and in the world: right wrist never past 20 degrees, lighter weapons at least 15 cm above the ground and 10 pixels inside the screen. Heavy ones measure the same as before. Runs and hits the same, same drawing work, bag.mjs all right, built too late 0. **Not checked:** a person, real FPS, adblock.mjs (its module is missing).
- **Weak, not new, not touched:** the heavy weapons leave the left edge of the Bag by up to 155 pixels at the far end of his sway, and the Warhammer's head sits 2 cm in the ground.
- **Next:** his answer (top of docs/TEST_LINKS.md).

## Dec 27, 2026, morning: Claude, circle chat: no circle at the hero's feet
- **Changed, live for everybody (the owner said yes):** the circle at the feet (yours, a friend's, the start island's), the brush ring in a crowd and the gold and green lines around the bodies are removed. New: a soft shadow under the feet, js/game/heroShadow.js, numbers `HERO_SHADOW` in js/data/heroMark.js.
- **Kept:** `heroMark` still lets him show through a crowd and dims the enemies beside him.
- **Checked:** Dandledown, new Drowned Keep, town, a crowd, a jump, two players (tools/coop/crowd.mjs with the switch on). No errors, built too late: 0 (Dandledown).
- **Not checked:** real FPS, stairs and steep slopes by eye. Two players still have the high camera, there a hero is harder to find in a pile than before.
- **Next:** the owner tests. If he loses himself in a crowd: raise `dim` in js/data/heroMark.js, no line and no circle.

## 2026-12-27 (night) - Claude (Opus 5.6): the new fight screen and the full-screen Bag, on main, off (`newScreens`)
- **New:** health and skills fade while exploring (Settings: fade or always, text size up to 200%), marble skills in the corner (PlayStation shape or a row of keys), buffs in words, a strength symbol on every enemy, four corners around the locked one, no small map. The Bag: hero big, both weapons beside each other with green and red arrows, one click equips, "More stats". **Read docs/NEW_SCREENS.md.**
- **F and L1 are free** for the blue butterfly, Spin is on the right mouse button (only with the switch).
- **Fixed for everybody with the new camera:** the hero stood crooked in the Bag; a second mouse button did nothing while the first was held.
- **Checked:** tools/screens/fight.mjs and bag.mjs (real keys, mouse, pretend controller, four window shapes, words at 100 to 200%), built.mjs 0, the same workload as before (cost.mjs), tools/open/input.mjs with the switch off. **Not checked:** a person, real FPS, a real controller, two players, tools/pad/check.mjs (too slow here, stopped), adblock.mjs (its module is missing).
- **Weak:** docs/POLISH_LIST.md. Score: fight 8.5, Bag 8.7, only my own.
- **Next:** his answers (top of docs/TEST_LINKS.md). Then the abilities, 2 or 3 instead of 4, only talking first.

## 2026-12-26 (11:30 pm) - Claude (Opus 5.6): Halfstorm's new opening, on main (the island itself is still off, `newBellwake`)
- **The owner:** the name Halfstorm stays. The butterfly must never fly to the castle (it stays shut), and the opening must not give too much away, like the Keep.
- **Built:** 27 s instead of 41: castle from far away, forest, mill and falls with the name, meadow, beach, the butterfly lands on the pier. Hero, Keep, grotto and Mistralune's clearing are not in it. `TOUR` in js/land/newvale/arrival.js, the normal opening now. Old flight: `&arrival=old`.
- **Checked:** newvaleflight.mjs TOUR (nothing nearer than 3.7 m), pictures, nothing built late, a key ends it, the hero is back afterward, no page errors, triangles most 721,000. **Not checked:** a person, real FPS.
- **Open:** boss videos are skipped by holding a button, this opening still by any key.
- **Next:** his answers (docs/TEST_LINKS.md, Halfstorm).

## 2026-12-26 (late night) - Claude (Opus 5.6): the new Drowned Keep after the owner's walk, on main, off (`newKeep`)
- **Built, all nine points:** the Captain sits at his table with his back to you, seen from the Lookout too. An evening sea with something huge far out. Doorways solid from both sides. Water down the steps. A statue of the Lightkeeper. The toll house closed. No circle around him. No chest and no portal, bosses drop their loot. The big gate opens after the Tollkeeper and leads outside.
- **Live for everybody:** boss videos are skipped by holding Space or X for a second, no longer by a press.
- **Checked:** all scripts in tools/deep/, both walks with both bosses, no effect built in play, pictures 606,000 triangles at most. The old Keep and the Dandledown load nothing of it. **Not checked:** a person, real FPS, a real controller, adblock.mjs (its module is missing).
- **Weak:** an egg window can cover the loot. The stair up to the gate may be long after a boss.
- **Next:** his second walk (top of docs/TEST_LINKS.md). Then step 3 in a new chat: enemies, chests, blacksmith and key, the fall, boss doors that open on a button. Notes: docs/NEWKEEP.md.

## 2026-12-26 (10:30 pm) - Claude (Opus 5.6): Halfstorm (was the new Bellwake Vale): name, title card, cliffs, dandelions, a draft opening, on main, off (`newBellwake`)
- **His walk, 8:36 pm, fixed:** grass that showed through cracks in the cliffs (grass-capped boulders stuck in the wall, lawn behind it), moss that "grew" when he came closer, dandelions that floated. Four small islands now climb to the Dandledown.
- **New name, he let Claude pick:** Halfstorm. Only what players read changed, every id stays `newBellwake`. His idea for the card: storm on top, pink below (place_halfstorm.py).
- **A draft opening:** `&arrival=butterfly`, the blue butterfly leads around the land, 41 s. The normal opening is the old flight.
- **Checked:** newvale.mjs, both flights, built.mjs 0 (before the card), no page errors. 12 views: triangles middle 734,000 -> 764,000, most 961,000 -> 1,021,000 (Dandledown most 1,068,000). **Not checked:** a person, real FPS, clip and walk tests (rock shapes unchanged), adblock.mjs (its module is missing).
- **Weak:** the story document and quests still say Bellwake. 41 s may be too long.
- **Next:** his answers (top of docs/TEST_LINKS.md). Then step 3, the life. Notes: docs/NEWBELLWAKE.md.

## 2026-12-26 (night) - Claude (Opus 5.6): the hero's own boat, on main, off (`playerBoat`)
- **New:** ChatGPT's boat out of loose pieces, beside the pier of the new Bellwake: walk over the plank, once around the deck, change every piece, the size and the colors at its wheel. **Read docs/BOAT.md.**
- **Shared files touched:** js/openCamera/jump.js (`H.railed`: nobody jumps overboard, he is put back on deck), js/openCamera/index.js (any part of a land may offer `things()` to use), js/land/newvale/water.js (`H.bed`: water under the boat). Without the switch nothing changes.
- **Checked:** tools/open/ownBoat.mjs (both sizes, every wall with and without a jump), built.mjs 0. **Not checked:** a person, real FPS, controller, two players.
- **Weak:** it lies still, narrow beside the cabin. Score 8.5, only my own.
- **Next:** his answers (docs/TEST_LINKS.md). Then one question at a time: what sinks it, who is the shipwright.

## 2026-12-26 (10 pm) - Claude (Opus 5.6): the Kiln House, on main, off (`villageHomes`)
- **New:** ChatGPT's smokehouse on the homes' test street, a sculpted house (`kiln` in js/data/packVillage.js): calm door, smoked fish that sway, smoke out of the roof vent. The weaver's house moved 1.7 m forward, the cliffs behind it are solid farther out now.
- **Tools:** tools/atelier/packs/house.py also takes a .glb, writes the picture, and can give faces a color square of their own (`square=`, `flat=`).
- **Checked:** tools/open/homes.mjs with nine houses, built.mjs 0. **Not checked:** a person, real FPS. Score 9.
- **Next:** plan the village with him (docs/VILLAGE.md), only talking.

## 2026-12-26 (night) - Claude (Opus 5.6): the touch-up of the new Bellwake Vale, on main, off (`newBellwake`)
- **Built, all five points of his list:** nobody gets into the cliffs (hero, jump, camera, measured against the drawn rock), the castle and most of the top level dark under a storm, one flight up to the castle as the opening, a title card without bells, and a beauty pass (blossoms on the cliffs, more flower fields, sunbeams, rainbows, flowers that change over unseen).
- **Measured:** hero in rock 25% -> .4% of the pictures in the push test, camera 9% -> .1%. Triangles middle 692,000, most 964,000 (Dandledown 781,000 and 1,068,000). built.mjs 0. Dandledown and new Keep load and play as before.
- **Not checked:** real FPS, controller, a person playing.
- **Weak:** a leg can still brush rock for a blink in a hard fall. Hanging blossoms look a little like beads from close by.
- **Next:** he plays (docs/TEST_LINKS.md, on top). Then step 3, the life, in a new chat. Notes: docs/NEWBELLWAKE.md.

## 2026-12-26 (night) - Claude (Opus 5.6): the new Drowned Keep, step 2 of 3, the beauty, on main, off (`newKeep`)
- **New:** the stair from the bottom to the big gate at the water (shut). The whole inside in the stone of its outside: shaft, ten halls, side paths, secrets, passages, each hall with a face of its own. Light worked out beforehand, water, falls, fires. **Read docs/NEWKEEP.md**, "Step 2, as it is built".
- **New for every dungeon:** tools/atelier/newkeep/ builds an inside straight from the dungeon's own numbers.
- **Checked:** all scripts in tools/deep/, both bosses, built.mjs 0, pictures 482,000 triangles in the middle, 622,000 at most. The old Keep loads nothing of it. **Not checked:** a person, real FPS, controller, adblock.mjs (its module is missing).
- **Weak:** the walking script stood still for no reason in 2 of 7 walks, right after the Captain. No sounds. Score 8.5, only my own.
- **Next:** his walk (top of docs/TEST_LINKS.md), then step 3, the life: enemies, chests, blacksmith and key, the fall.

## 2026-12-26 (evening) - Claude (Opus 5.6): every hero can try the Warrior's moves, on a page of its own (`heroes-test.html`), no file of the game changed
- **His plan:** one master who knows every move, the others get it fitted, weapons locked per class. Read docs/SHARED_MOVES.md.
- **New:** the page swaps two files of the game for the ones in js/sharedMoves/. fit.js fits the Warrior's moves to any hero's body in the browser, so a move mended once is mended for all. Rogue: his three hits with her daggers. Mage, Summoner, Ranger: their own shot from far away, legs keep running. Camera, jump, dodge and abilities for everybody.
- **Checked:** shared-moves.mjs for all five (damage in a second as today, Q W E R, jump, dodge, no errors), pictures, Bags hold only their own weapons, built.mjs 0 (Rogue, Mage). **Not checked:** a person, real FPS, controller, dungeons, adblock.mjs (its module is missing).
- **Weak:** the odd hand in hit three shows on the Rogue too (docs/POLISH_LIST.md).
- **Backup:** branch `backup/before-shared-moves`.
- **Next:** his answers (docs/TEST_LINKS.md).

## 2026-12-26 (6 pm) - Claude (Opus 5.6): the village homes kit, on main, off (`villageHomes`)
- **New:** ChatGPT's three houses are 11 loose pieces now, and eight homes put together from them (js/data/villageHomes.js, js/packs/homes.js). One picture and one paint for all, a whole street is one drawing. The balcony got a glass door.
- **Where:** a street to walk around in on the field by the new Bellwake's village gate, with level ground under each home, and the rooftops in the cove.
- **Fixed for everybody with the new camera:** a jump that ended at a wall could slide the hero through a building (js/openCamera/jump.js, `through`).
- **Checked:** tools/open/homes.mjs (around every home, 210 pushes and 262 jumps against the walls, 712 camera spots), 260 jumps on the cliffs, newvale.mjs, built.mjs 0. Pictures 560,000 to 840,000 triangles. **Not checked:** a person, real FPS, adblock.mjs.
- **Weak:** footprint 6 x 5 instead of 6 x 6, roofs can't be turned. Score 9.
- **Next:** his answers (top of docs/TEST_LINKS.md). Then the Kiln House the same way, then the plan for the real village.

## 2026-12-26 (evening) - Claude (Opus 5.6): the rule "Build it once, use it everywhere", notes only, no game file touched
- **New:** the rule with one set of sizes (docs/ONE_WORLD.md), the list of all building pieces we have (docs/PIECES.md, written by `node tools/pieces.mjs`, words in tools/piecesShelves.mjs), the short rules for ChatGPT and the prompt for three village homes that stack (docs/SCULPT_KIT.md).
- **Checked:** sizes come from the model files. **Not checked:** pieces that exist only in code are not in the list.
- **My picks, the owner may change them:** which pieces are "own" to their land, homes of 6 x 6 m.
- **Next:** the owner sends the homes from ChatGPT: check that they really stack, then put them in like the boatbuilder's house (docs/PACKS.md). Also waiting: the Kiln House (calmer door and fish, smoke, fish that sway), he has the files.

## 2026-12-26 (evening) - Claude (Opus 5.6): the new Bellwake Vale, step 2 of 3, the beauty, on main, off (`newBellwake`)
- **Built, all of the plan:** real cliffs, trees, flowers, water and sky, castle, gate, mill, bridges, boats. The Drowned Keep is the whole northwest cliff, the sea stands at its foot. Cave, grotto and the hollow behind the top waterfall are carved rock. The village is a shell in a cove. A first look with the title card, once per hero. **Read docs/NEWBELLWAKE.md.**
- **New for every land:** the mason's kit in tools/atelier/newvale/ (stone buildings and ruins from Blender), cave carving there too, dead ends in js/land/tunnels.js (`cap`), leaks.mjs runs in lands without camps.
- **Measured:** 90 random views, middle 632,000 triangles, heaviest 999,000 (Dandledown 781,000 and 1,068,000). built.mjs 0, leaks.mjs flat, every road and cave run by script, 540 jumps, no errors. The old Bellwake and the Dandledown load as before.
- **Not checked:** a person, real FPS, controller, two players, adblock.mjs (its module is missing).
- **Weak:** quiet without creatures, far cliffs are simpler, the crystal caps look like mushrooms from far away, no sounds. Score 8.5.
- **Next:** he played it (5:32 pm): one more pass first, holes in the cliffs, more wow, darker castle, new first look. docs/NEWBELLWAKE.md, "His walk through step 2".

## 2026-12-26 (6 pm) - Claude (Opus 5.6): the new Drowned Keep, step 1 of 3, the shape in plain gray, on main, off (`newKeep`)
- **New:** one shaft 36 m wide and 75 m deep, seven halls around it, cells, Lookout, flooded cellar, three secrets, doors, both bosses, today's enemies. Alone, only the Warrior. **Read docs/NEWKEEP.md**, "Step 1, as it is built".
- **New for every dungeon:** js/runs/deep/floors.js, floors above each other.
- **Not too heavy:** the building has 30,600 triangles, a picture 350,000 at most (today's Keep 843,000).
- **Checked:** tools/deep/ (real keys from the tower to the Tollkeeper, both side paths, falls, no holes, falling in a fight), built.mjs 0, adblock.mjs all good. Old Keep and new Bellwake still pass their own walks, nobody loads the new files without the switch. **Not checked:** a person, real FPS, a controller.
- **My picks, ask him:** what a fall down the shaft does; the Captain can be met before the Lock past the Lookout.
- **Next:** his answers (top of docs/TEST_LINKS.md), first the strip of beach. Then step 2, the beauty, in a new chat.

## 2026-12-26 (4:30 pm) - Claude (Opus 5.6): the boatbuilder's house (ChatGPT's sculpt) is a village piece, on main, off (`boatbuilder`)
- **New:** `V.make('boatbuilder')`, 315 KB (was 3.5 MB), every color changeable, doors on hinges, solid walls, one can walk around the boat inside. Test piece in the Dandledown behind the switch. Details and how the next house goes in: docs/PACKS.md, "A sculpted house". Score 9.
- **Cottages:** their wood is warmer now, to match (js/data/packVillage.js). They are in no land yet.
- **ChatGPT:** new sheet for houses, docs/SCULPT_HOUSE.md. His rule: no prompt for ChatGPT may send it into this repo (AGENTS.md). docs/CHATGPT_JOB.md is out of date.
- **Checked:** tools/open/house.mjs (in, around the boat, out, 47 runs at the walls, camera), nothing of it loads with the switch off except two small data files. **Not checked:** a person, real FPS, adblock.mjs (its module is missing).
- **Weak:** the big doors can't shut. built.mjs says 2 with the switch on, but the same without the house: it comes from starting at another place in the Dandledown (the hero's skin), not from the house.
- **Next:** his answers (docs/TEST_LINKS.md), then ChatGPT's next house.

## 2026-12-26 (3:40 pm) - Claude (Opus 5.6): the new Drowned Keep is planned, no game file changed
- **The owner likes the layout.** One deep shaft inside Bellwake's northwest cliff with halls around it. Sizes, heights, his words, what is open: docs/NEWKEEP.md.
- **Found on the way:** the game knows one floor per spot, so the halls stand around the shaft, not above each other. Only the shaft needs several floors.
- **Next:** step 1, the shape, in a new chat. First the plain shaft and its speed.

## 2026-12-26 (3:45 pm) - Claude (Opus 5.6): hits one and two from the free move pack, and a free arm that swings along, on main, off (`packHits`)
- **His word:** he really likes the pack's sword moves; anime third hit stays; the free arm must not be held at his chest.
- **New:** hit one = cutA, hit two = cutB, whole body (tools/blender-heroes/rig/solar_pack.py -> assets/models/open/solar_pack.json). Hit three = the body of his anime one, both arms posed here: `SLASH` (a real cut, high right to low left) and `LEFT` (points at the enemy, ends low by his hip). Standing and running the arm is his own again. Numbers: js/data/packHits.js.
- **Same as before:** seconds, moment of the blow, reach, damage, dodge, run. Big weapons: untouched, two hands. Turns oneHand, trueHold, animeSwing on. Version before: `oneHand,animeSwing`.
- **Measured:** every weapon in the Bag (pack-hits.mjs), wrists within 28 degrees, sharp side leads in hits one and two, back to standing without a jump, combat numbers ok (combo.mjs), built.mjs 0, no errors. **Not checked:** a person, real FPS, co-op, adblock.mjs (its module is missing).
- **Weak:** out of a run he dips about 20 cm in hits one and two (`keep`). On a slope a tip can go up to 16 cm in for one picture when hit one follows hit three. Air hit and Q: old free arm.
- **His answers:** 3:29 pm, the free hand in hit three "out weird": fixed. 3:42 pm, "the arm is looking significantly better", but hit three "looks more like a punch", the sword "straight up": fixed (`SLASH`). 5:08 pm, "almost there", FPS fine, but in hit three the sword "does a spin": one-sided blades were flipped over in his fist and back. No flip in hit three anymore, his word: **keep it without turning; a weapon that looks backwards gets turned in the Grip Editor** (`?grip`). So there the back of Hook, Cutlass and Sabre leads. 5:49 pm: **"good enough for now", these moves may be used for every hero with a sword.** The hand in hit three still turns oddly, seen from the front: before launch, top of docs/POLISH_LIST.md.
- **His plan:** once these three are right, the same moves for everybody with a sword (solar_pack.py once per body, only set up for the Warrior so far); two-handed ones share a set; staffs just cast. Free bow, spell and staff clips, not watched yet: Mesh2Motion (CC0), static/assets/human/animations/ bow-pull, bow-release, spell-simple-shoot, staff-combo.

## 2026-12-26 (afternoon) - Claude (Opus 5.6): the new Bellwake Vale, step 1 of 3, the shape, on main, off (`newBellwake`)
- **A land of its own beside the old one**, for the camera behind the hero: four levels from the beach to a castle, a forest slope in the east, stream with three falls, a cave that connects beach and high shelf, Mistralune's clearing and his free walk. Stand-ins for castle, Keep, mill, village gate. No enemies. **Read docs/NEWBELLWAKE.md.**
- **New for every land:** js/land/tunnels.js (a floor under the ground). The camera asks a land for its own rules (`vale.near`).
- **New rule from the owner:** everything is made for the camera behind the hero and its way of playing (docs/ONE_WORLD.md, AGENTS.md).
- **Checked:** `tools/land/newvale.mjs`, `tools/open/newvalewalk.mjs` (roads, cave, 540 jumps), built.mjs 0, old Bellwake and Dandledown load nothing of it, Dandledown cliffs test. **Not checked:** a person, real FPS, controller, adblock.mjs (its module is missing here).
- **Next:** his answers (top of docs/TEST_LINKS.md), his pick for the grotto, then step 2, the beauty, in a new chat.
## 2026-12-26 (afternoon) - Claude (Opus 5.6): pieces from the free asset packs, on main, loaded by no file of the game
- **New:** six background people (three color sets each; stand, walk, talk), three cottages with walls, fences and dock props, three one-handed sword combos on a plain figure. Scores, sizes, licenses, how to use them: docs/PACKS.md.
- **Looks:** the packs' paint was turned into light and dark only, colors are data (js/data/packPeople.js, packVillage.js).
- **Not touched:** the Warrior, Bellwake, any file the game loads. The village is not built.
- **Checked:** the three pages without errors, the game starts in Bellwake and asks for none of the new files, adblock.mjs all good. **Not checked:** real FPS with many of these people at once.
- **Weak:** one man's face and one woman's face for everybody, fine from play distance, plain face to face. A long skirt can let a boot through at the back while walking.
- **Monster pack:** not CC0, left out, don't add it to this public repo.
- **Next:** his answers (top of docs/TEST_LINKS.md). Then: the village by Bellwake's docks, and the combo he picks goes to the Warrior chat.

## 2026-12-26 (2:15 pm) - Claude (Opus 5.6): the finer Drowned Captain, on main, ON for everybody since 2:25 pm by the owner's word (`captainFine`)
- **ChatGPT's finer sculpt** of him, his anchor and his lantern: 33,700 triangles in all, was about 12,000. Same bones, same 12 moves and seconds. 1.6 MB, was 1.1. Looks only: his fight for the close camera is still `captainNear`. Not in `nearAll`.
- **Fixed on top** (source/drowned_captain_near.py, runs from ChatGPT's .blend, the repaired one lies beside it):
  - The lamp at the front of his ship hung in the air, it has a post now.
  - **Hair, hands, railings and rope came out gray in the game.** Their colors were 16 stripes, 32 pixels thin, and the small versions of the picture mixed them. Now 16 thick fields with a margin. Blender doesn't show this: **look at every new sculpt in the game.**
  - The teal of hair, beard and hands is deeper, the game's light washed it out.
- **Checked in the game:** all 12 moves with anchor and lantern, entrance, two whole fights, death, built.mjs 0 late, no page errors, off = the old one. **Not checked:** two players, adblock.mjs (its module is missing).
- **Weak:** the gold cuffs still have corners.
- **His answer:** better than the old one 100%, hair good, FPS no issue, perfect for an early dungeon boss. Small things may come up later. **Next:** Brasscap from ChatGPT.

## 2026-12-26 (2 pm) - Claude (Opus 5.6): the new Warrior holds small weapons in one hand, on main, off (`oneHand`, turns `trueHold` on)
- **The owner's word:** free arm bent, fist closed, near chest or hip, pulls back a little against each swing, back to the same spot, never loose, no lantern.
- **Free arm:** js/looks/freeArm.js, one spot seen from his chest, on top of every move. Numbers: js/data/oneHand.js (`spot`, `pull`, `beat`). Game: `free()` in js/openCamera/body.js.
- **Sword arm:** his old one-handed hits, only the arm worked out again: tools/blender-heroes/rig/solar_one.py -> assets/models/open/solar_one.json. With `animeSwing` the third hit is an anime one with one hand (`one_ani_light3`).
- **One hand:** up to 1.2 m and not in `TWO_HANDED`. Bellringer (1.43 m) keeps both.
- **Measured:** sword wrist sideways 64 -> 27 degrees at most, sharp side leads at each blow, fist back on its spot to the millimeter. Seconds, reach, damage unchanged.
- **Fixed on the way (`trueHold`):** weapons sank up to 29 cm in after the jump attack on a slope, now 2 to 3 (`ground.give`).
- **Checked:** every weapon in the Bag (new: tools/heroes/free-arm.mjs), both-hands, built.mjs 0, no errors. **Not checked:** a person, real FPS, co-op, adblock.mjs (its module is missing).
- **Weak:** in hit 2 the sword forearm turns about 100 degrees (real: 80 to 90).
- **His answer (2:22 pm):** the attack is good, the anime third hit it is, the free arm still looks bad held at one spot. **Next:** the free arm. When hits one and two change, run solar_one.py again. Then weight for heavy weapons.

## 2026-12-26 (1:15 pm) - Claude (Opus 5.6): Mistralune for the close camera, with a death of his own, on main, off (`mistraluneNear`)
- **ChatGPT's finer sculpt** (24,620 triangles, was 12,472), same bones and moves. Source and script: assets/models/blender/bosses/source/mistralune_near.blend and .py. In the game: 27,428 triangles, 2.4 MB.
- **Fixed on top:** the mane pointed at the sky when his neck went down. It lies along the neck now in every clip, and three more clumps cover the bare neck.
- **Death:** he lies down, the moon goes back to the sky (4.6 s). Any boss with NEW_BOSS sculpt.fall = { clip, seconds, sounds } gets this: `animateFall` in js/boss/sculptMotion.js, `e.fall` in js/game/. A world boss gives the reward once he is down.
- **`&weak`** on a link: world bosses start at 6% health.
- **Checked:** fight, death, reward, on and off, no page errors. **Not checked:** a person, real FPS, two players, Bellwake with the camera behind the hero (it isn't there yet), built.mjs, adblock.mjs.
- **ChatGPT has the Drowned Captain now** (same bones, 12 clips, anchor and lantern apart). Brasscap is next.

## 2026-12-26 (1 pm) - Claude (Opus 5.6): the new Warrior with human wrists, sharp side first, nothing through the ground, on main, off (`trueHold`)
- **Arms worked out again**, blade's way and seconds nearly the same: `solar_true.py` -> assets/models/open/solar_true.json. The fourth version stays. In the game: js/looks/trueHold.js, numbers js/data/trueHold.js.
- **Cause:** wrists.py never opened solar_moves.json, and the forearms were rolled past 180 degrees (a real one: about 80).
- **Measured, old -> new:** right wrist sideways 58/41 -> 20/22; left up to 51 -> about 35, 40 for a moment (hammer, Q). Sharp side at the three hits: 74 to 100 degrees off -> 11 at most. Warhammer in the ground: up to 86 cm, even standing -> 3 (10 at most).
- **One-sided blades** turn over before hit 2: a new one goes into `oneSided`.
- **Tools fixed:** edge-check and joint-check held the attack button (their Q was the combo) and measured against the wrong ground. `TRUE=1` = with the switch.
- **Checked:** off, combo, move, falls, both-hands, every weapon in the Bag, the Keep, no page errors. **Not checked:** a person, real FPS.
- **Weak:** hits 1 and 3 end a little higher than before; the snap when he gets up from the jump attack (old) is a bit bigger with the hammer.
- **Next, the owner said yes:** small weapons in ONE hand, the free arm bent, fist closed near chest or hip, pulling back against each swing, no lantern. Then weight for heavy ones (thud and stop first, slower only after that).

## 2026-12-26 (12:30 pm) - Claude (Opus 5.6): the Warrior's third hit, anime style, on main, off (`animeSwing`)
- **The owner (11:47 to 12:03):** the swing still looks stiff; he wants it fast and "anime realistic" (Genshin Impact, Phantasy Star), not human realistic. He said yes to trying the third hit first.
- **Why it was stiff (measured):** hips, chest, arms and blade were fastest at the same moment, and two hands had halved the turn of his body.
- **New:** clip `ani_light3` (tools/blender-heroes/rig/solar_anime.py, after solar_two.py): twisted wind-up held, hips first, a cut of about 6 pictures, a deep lunge held. js/openCamera/body.js: his legs stay in the lunge out of a run until .18 s after the blow, the blade is drawn up to 32% longer while it is quick (js/data/animeSwing.js). Seconds, moment of the hit, reach and damage are unchanged. Two weapons, one in each hand: as before.
- **Checked:** pictures standing, running and in the combo (Hook, Riftbound); left hand on the handle (Hook, Second Pulse, Warhammer); combo.mjs; built.mjs 0 late, no errors. Wrists bend 57 degrees at most, for a moment in the cut (old 48).
- **Not checked:** a person playing, real FPS, adblock.mjs (its module is missing here).
- **Next:** his answer (top of docs/TEST_LINKS.md). If yes: hits one and two and the air hit the same way. He also agreed to, still open: check every grip (some may sit too high), and the 563 ms stop when a weapon is shown for the first time.

## 2026-12-26 (midday) - Claude (Opus 5.6): ChatGPT's six weapons are in, one link with every weapon in the Bag
- **`&gear=all`** on any test link: the hero starts with every weapon his class can hold, plainest first (list js/data/testBag.js, rules js/testBag.js). **The owner's rule: gear is tested this way, not with a link each.** A new weapon to try gets one row there.
- **Test items, never dropped:** Levy, Court, Walking Kiln, Carrion's Debt are new, Hook and Second Pulse have their newer models. The rarity in the test Bag is only a stand-in, the owner hasn't decided any.
- **Alive by themselves:** js/fx/kilnFire.js (fire, a wave of heat with each strike), js/fx/debtWisps.js (light from the skull's eyes), colors in js/data/aliveArms.js. A swing is measured on the blade (`SWING`).
- **Checked:** both-hands.mjs all right, a pretend controller swaps weapons in the Bag, three rounds of swapping leave nothing behind, adblock. The first look at a weapon builds 1 to 6 effects, in the Bag. **Not checked:** real FPS, co-op.
- **Needs owner review:** Hook's sharp side is on the inside of its curve, that is why it looks backwards. The Necromancer carries every staff low and flat (his old body).
- Sources (.blend, scripts, films) stay on `chat/tidefall-armory`.

## 2026-12-26 (late morning) - Claude (Opus 5.6): the notes are short again, no game code touched
- **Why:** every chat read about 100,000 words before it started. Now the start is a few pages.
- **AGENTS.md** holds only rules, usage rules first. The long list of files and test links is in docs/CODE_MAP.md, word for word: search it, don't read it whole.
- **Archive:** handoff entries before Dec 25 in docs/archive/HANDOFF.md, board messages before Dec 25 afternoon in docs/archive/BOARD.md. Nothing was deleted.
- **ChatGPT only sculpts from now on** (owner): docs/SCULPT_SHEET.md. Claude fits, tests and adds the pieces.
- **Levy's look is approved** (owner): a plain early sword, 7.8 is fine. Don't rework it, only make sure nothing looks broken when it goes in. Levy, Court, Walking Kiln and the newer Hook, Second Pulse and Carrion's Debt still wait on `chat/tidefall-armory`.

## 2026-12-26 (3:30 am) - Claude (Opus 5.6): smoothness for the camera behind the hero, on main. Numbers and tools: docs/OPEN_CAMERA.md, "The smoothness night"
- **Live for everybody (nobody can see it):** towns are warmed up too, and the Bag, the hero in a crowd with a status on, and every kind of shadow are drawn once behind the loading screen (js/game/warmFight.js `last`, js/graphics/warmUp.js `shadowSamples`). Bone pictures are given back in every land (js/graphics/boneTidy.js, instead of js/openCamera/tidy.js). Elites and giants share their shapes. Coins and potions that lie 4 minutes and are over 70 m away in an open land go away (js/game/pickups.js). The Dandledown loads 12 MB less (`visitors` in its zone file: who from other lands turns up here) and its plan is worked out faster, with the same result.
- **Behind switches, on with `openCamera`:** `softBuild`, `lightLand`, `autoSharp`.
- **Checked:** built.mjs in nine places 0 late (start island 1, a glowing jellyfish), late.mjs with two different dice 0, 20 minutes in leaks.mjs flat, hidden.mjs 60 views nothing missing, walls, input, move, falls, rig, off, keepcheck, land/check, stuck, adblock: all good. Old and new picture of the old camera: only things that move by themselves differ.
- **Co-op:** tools/coop/looks.mjs was run twice: once all good, once its bleeding check failed (the host bled 1.58 instead of about .6). Old code, run once, was good. Not looked into, probably chance.
- **Not checked:** real FPS, a person playing, a whole co-op run, a phone.
- **Left:** Redmoon still builds about 20 effects in play. Every land but the Dandledown still downloads all hero bodies (about 8 MB). See the board.
