# Handoff

**Read the newest 3 entries, not more.** Older: `grep -n -i "<topic>" docs/archive/HANDOFF.md | cut -c1-300`. A new entry goes on top, at most 1,500 characters.

## 2026-12-31 (9:50 pm) - Claude (Opus 5.6): Glassmaw has his Meshy body, all nine moves, on the test page only
- **The owner's go, 9:26 pm.** His Meshy model (992,108 triangles) is saved on branch `originals`, bosses/glassmaw/meshy/, with the finished .blend and working files beside it.
- **New:** assets/models/blender/bosses/glassmaw2.glb (36,117 triangles, 3.8 MB, 40 bones), tools/atelier/glassmaw2/ (README.md: how to change a move, and what a fight needs). Dark rock, glowing belly, mouth and cracks, crystals lit from inside, sword, wheel and crown on both sides.
- **Changed:** js/boss/glassmaw/testPage.js shows new body, old body or both. His fire is set by code there (dark while he hides, flares in the slam, out when he dies).
- **Nothing in the game loads him.** No place, no story, no fight.
- **Checked by script and by eye:** every button, both bodies, no errors; stills of all nine moves; planted feet don't slide in the walk. **Not checked:** how the moves feel at full speed, real FPS, the game's own toon paint and light.
- **Weak:** the crystals that come out of the ground in the slam are plain (8). One front foot slides a little in the tail swipe.
- **Next:** his look (docs/TEST_LINKS.md, top). Main boss or mini boss of the fire island is his call.

## 2026-12-31 (9:15 pm) - Claude: the screen is clean in every boss scene, live in the game and the demo
- **The owner, 8:37 pm:** the golden circles of the abilities stayed on the screen in a boss's death scene.
- **Cause:** the "ready" ring said `visibility:visible`, which shows it even on a hidden button. It is `inherit` now (css/readyRing.css), so every scene that hides the buttons hides the rings. **Also found:** Nell's whole panel stayed in the same scenes, and "Memory found" could. Both hide now (css/nellCall.css, css/memories.css), her panel also at the demo's thank-you, in films and on lookouts.
- **For new signs on the fight screen:** never write `visibility:visible`, and add them to the list in css/bossScene.css.
- **Checked by script:** new tools/screens/sceneClean.mjs, the Captain and the Tollkeeper, coming and dying, everything back after the Captain, no errors. **Not checked:** other bosses one by one (same rule), a real co-op game.
- **Next:** his look at it (docs/TEST_LINKS.md, top).

## 2026-12-31 (9 pm) - Claude (Opus 5.6): no stones in the game for now (`noStones`, ON everywhere)
- **The owner, 8:21 pm:** no Tidestones and no stonewords, "at least not yet", they make him too strong. Souls are the main thing. docs/NO_STONES.md, with his idea to equip souls instead.
- **Out:** drops, shops, effects, tab, sockets, Stonecutter, stones column. All code and what a hero owns stay. New places call `dropStone`, never `giveStone`.
- **Checked by script:** the Keep with both bosses to the thank-you, both field bosses, 24 elites, a chest, the Bag, the Stats page: no stone, no word about one, no errors. **Not checked:** a person, how hard the Keep feels now.
- **Next:** he plays it. If the Keep is too hard, that's the numbers of the Keep, not stones.

## 2026-12-31 (8 pm) - Claude (Opus 5.6): seven fixes after his memories test, live in the game and the demo
- **His yes, 7:48 pm:** "I liked the memories". `memories` is on in the whole game too. He hasn't found the hidden one yet.
- **The invisible cone in the chapel:** the chest of the secret room below blocked on every floor. Every chest and door of the new Keep knows its own floor now (js/runs/mapDirector.js).
- **Nell's big wave** goes where Nolan faces or at the locked enemy. She comes from behind, past his shoulder, and stops in front (`SURGE` in js/data/nellCall.js).
- **Names of drops** hide behind walls. **Heals** are whole numbers, rounded up (js/roundUp.js), also in co-op, Undying Tide and vampiric enemies.
- **Chapel:** candles under both floating fires, calm water on all running stairs (js/kit/deep/life.js). hallsDress, shaftDress and thingsDress built again.
- **Checked by script:** new tools/deep/aisle.mjs, doors.mjs, memories/check.mjs, the wave, heals, the demo starts, built late 0. **Not checked:** a controller, real FPS, a real co-op game, ad blockers (that script needs a missing package).
- **Next:** his test (docs/TEST_LINKS.md, top).

## 2026-12-31 (night) - Claude (Opus 5.6): photo mode, step 1, and the picture key F9
- **New:** `?photo` opens a flying camera (no hero, nobody fights, freeze, zoom, jump list). F9 saves the picture at full size in three shapes without any sign in it, also in normal play. docs/PHOTO.md, files js/photo/, js/data/photo.js.
- **Shared files touched:** start.js, enemyUpdate.js, camps.js, post.js, and one mark on every floating sign. Nothing of it changes the normal game: same place and camera as main, built late 0.
- **Checked by script and by eye:** pictures in photo mode and in a fight, freezing, all five places, ad blockers. **Not checked:** a real mouse, a real controller, real FPS, the full size on a real graphics card.
- **Weak:** the Keep is empty in photo mode, its enemies only come with a fight.
- **Next:** his test (docs/TEST_LINKS.md). Step 2 (enemy attacks) only after his go.

## 2026-12-31 (night) - Claude (Opus 5.6): the owner's list for the demo is in and ON
- **His words, 7:13 to 7:30 pm:** docs/EVERSHORE.md "His answers".
- **On in the demo:** Tess's sword (lines as they are), the three memories (built by the memories chat). I had built memories too, in the same hour: mine are thrown away, theirs is better.
- **Whole game:** stonewords are out (`noStonewords`, `wordOn` says null, no tab, no book; stones alone work, saves untouched). Brasscap 8, Mistralune 25 (health 12,670 to 22,120, blow 62 to 98). Nell has four "too early" lines.
- **Demo only:** new lines for Wendell, Arlo and the old people of Hoist.
- **Checked by script:** the whole demo from New Hero to the thank-you, both bosses, no errors (after the merge again from Hoist on); nothing built in play in the Keep (before the merge). tools/deep/walk.mjs closes the memory pop-up now.
- **Not checked:** a person, a real controller, real FPS, ad blockers, sounds by ear.
- **Next:** he plays it once from start to finish (docs/TEST_LINKS.md, top), his fixes, then the speed pass, then the demo's own link. A second soul is for the big demo.

## 2026-12-31 (night) - Claude (Opus 5.6): memories to find, on main, on in the demo since his go (`memories`)
- **New:** three golden drops in the Drowned Keep that buy Nell's upgrades: the Captain's, one under the altar, the Tollkeeper's. The first one is explained, with a button to the Souls page. docs/MEMORIES.md.
- **The owner, 6:56 to 7:14 pm:** characters were getting strong far too fast. 3 in the demo instead of 9, 6 in the first set of islands instead of 15, none before one has used Nell's powers.
- **Shared files:** one line each in js/game/start.js and js/openCamera/index.js.
- **Checked by script:** all three, the pop-up, the board, nothing twice, switch off as before, no effect built in play. **Not checked:** sounds by ear, real FPS, a controller, ad blockers.
- **Weak:** the Captain's loot lies right beside the drop, it's busy there. Score 8.8.
- **Next:** his test (docs/TEST_LINKS.md, top). On his yes: `memories: true` in js/data/newLooks.js. Later, a talk about every fight and secret (docs/NEXT_PLAN.md).

## 2026-12-31 (7 pm) - Claude (Opus 5.6): the demo without the island story, two lines changed
- **The owner:** no Minnow and no island story in the demo. Day one is thought through again from zero for the launch. Wendell stays in the village to talk to.
- **Changed:** Patty and Trudy no longer say Wendell found him, in the demo only (js/data/quests/hoist/demo.js). Checked in the game: demo new, full story as before.
- **Next:** his answers to the list in docs/EVERSHORE.md "No island story in the demo", first of all his yes to `tessSword`.

## 2026-12-31 (night) - Claude (Opus 5.6): a second, longer film of the fishing, `&film=long` (`threeDays` stays OFF). He picks one of the two
- **Two chats built the same scene in the same hour.** The short one (8 s, entry below) plays as before, nothing of it is changed. This one only with `&film=long`.
- **New:** 15 seconds, nine cameras. He has the rod in his hands, casts, waits, fights the fish, catches it, holds it over his head, the crab jumps and takes it. His eyes, lids, mouth, brows and fingers move. docs/FILMS.md. 0 Meshy credits.
- **Checked by script:** picture by picture, dyed colors, skipping, the whole day, ad blockers, built late 0; after the merge both films once more. **Not checked:** real FPS, sounds by ear, a person.
- **My score, alone: 8.8.** Weak: the fish is a simple shape, the crab's claw doesn't close on it.
- **For the short one:** its float sits at `land.water`, but the open sea lies at height 0, so it is under water.
- **Next:** his pick (docs/TEST_LINKS.md), then the other film goes. Then Minnow the same way.

## 2026-12-31 (evening) - Claude (Opus 5.6): the fishing scene of day one, made in Blender, on main, still OFF (`threeDays`)
- **The owner, 5:50 pm:** the Meshy motion looked terrible, do it in Blender, and look at the scene first. So: one move of 7.9 seconds by hand, both hands on the pole, the fish in his arms, the crab jumps for it. No credits. docs/NORTHLAND.md "The fishing is DONE in a new way".
- **New files:** js/evershore/dayOne/acting.js, assets/models/open/nolan_fishing.json, tools/blender-heroes/film/fishing.py, tools/evershore/filmBody.mjs. Changed: `fishing()` in index.js, the rod in things.js, two places in story.js.
- **Checked by script and picture:** the whole scene, skipping it, the chase after it, the switch off, no errors. **Not checked:** a person, the sounds by ear, real FPS.
- **Weak:** his eyes and face don't move (the film body could do that later).
- **My score:** 9, from pictures.
- **Next:** his test (docs/TEST_LINKS.md, "Day one"). If he likes it, the other stiff moments of day one the same way: barrel, taking the sword, sitting by the fire, and a new skeleton for Minnow.

## 2026-12-31 (evening) - Claude (Opus 5.6): the film body for the fishing scene, on main, not used by any scene yet (`threeDays` stays OFF)
- **New:** a copy of Nolan for films: moving eyes, lids, brows, mouth, every finger, handles for hands, feet, hips, spine and head in Blender. docs/FILMS.md. The rod comes out of its stand, and both hands really close around it.
- **Camera: decided, it stays at 8 m.** docs/CAST_LOOK.md. Don't ask again.
- **Checked by eye in the game:** all expressions, two old Meshy moves on him, the grip. **Not checked:** speed, ad blockers, his dyed colors on the copy.
- **Broken:** nothing known. The old fishing film still plays as before.
- **Next:** he hands over two Meshy motions as files (cast, wait, bite, pull; catch, happy, startled). Then tools/films/fishing.py, a new `fishing()` in js/evershore/dayOne/index.js, frame by frame, one test link and a score.
## 2026-12-31 (6 pm) - Claude (Opus 5.6): Nell is ON, in the game and the demo (`nellCall`)
- **The owner's word, 6:01 pm,** after her second test: the big wave hits really well, he sees what is ready, he hears the bells, "seems like a success for me". Before: `&old=nellCall`.
- **Changed:** only the switch (js/data/newLooks.js, ASKED in js/data/evershore.js) and the notes.
- **Checked by script:** the demo with a new hero (meeting her, the pop-up, calling her, closing and coming back), the old town, the Dandledown and the Keep load without errors. **Not checked:** real FPS with her on.
- **Still open:** his yes to the four "too early" lines (docs/SOUL_CALL.md), her voice, a real controller's rumble.
- **Next:** memories to find, so her upgrades can be bought: "Next" 4 in docs/SOUL_BOARD.md.

## 2026-12-31 (evening) - Claude (Opus 5.6): Nell after his first test ("felt pretty good"), on main, still OFF (`nellCall`)
- **New:** Tidal Surge lands harder (the fight stands still .12 s, boom, shake, rumble, more water; same damage, the camera never stops). One gold outline for every ready ability, hers and Nolan's. Two bells when her flame is full. docs/SOUL_CALL.md.
- **Shared files:** js/game/start.js runs the fight on `w`, the picture on `dt` (the same number unless her wave lands). `feelHit` has a third argument.
- **Checked by script:** the freeze with the camera turning in it, damage as before, the outline on and off, her rules, no errors with the switch off, ad blockers.
- **Not checked:** the sounds by ear, a real controller's rumble, real FPS, the Keep.
- **Next:** his test (docs/TEST_LINKS.md, top) and his yes to the four "too early" lines. When he says yes to her: `nellCall: true` in ASKED (js/data/evershore.js).

## 2026-12-31 (evening) - Claude (Opus 5.6): Nolan's broader body is ON (`sturdyNolan`), game and demo
- **His word, 5:09 pm:** body 2. Chest 15%, arms 17%, legs 12% broader, same height, face, hands. Before: `&old=sturdyNolan`. docs/CAST_LOOK.md.
- **Checked by script:** on in the demo and on the home island, other heroes as before, no errors. **Not checked:** real FPS, every weapon's grip, the Bag's picture.
- **Open:** is the camera too far away? Compared with four games, docs/CAST_LOOK.md. Claude's advice 6.5 m instead of 8. Nothing changed, he tries it in Settings first.
- **Next:** his number for the camera. Then the fishing scene of day one: docs/NORTHLAND.md, "His first test"; his go for the 26 Meshy credits (at most 39) is still open.

## 2026-12-31 (afternoon) - Claude (Opus 5.6): Nell joins and comes when he calls, on main, OFF (`nellCall`), waits for his test
- **New:** she sits on her old rowboat beside the road to Hoist. The owner's five lines, she flies to him as a flame, his pop-up, then she is on the soul board. In a fight: Healing Wave (left on the cross, 3), Tidal Surge (L1, 4), a soaked sword, a splash on his third hit. All her upgrades count, also the third row. docs/SOUL_CALL.md.
- **ON since his yes:** the old soul orbs, boss tokens and altar bonuses are gone (`noOldSouls`).
- **Demo copy** (tools/evershore/copy.mjs): it didn't let Nolan's island in, New Hero would never have started. Fixed. How far the copy was played: docs/EVERSHORE.md, "What is left" 4.
- **Checked by script:** the whole demo with her, New Hero to the thank-you; meeting her with keys and with a make-believe controller; every upgrade's number on real enemies; the attack; a hall in the Keep. No errors.
- **Not checked:** a person, a real controller, real FPS, the sounds by ear. Built too late: 0.
- **My scores (alone, from still pictures):** meeting her 9, Tidal Surge 9, Healing Wave 8.5, splash 8.5.
- **Next:** his test (docs/TEST_LINKS.md, top). When he says yes: `nellCall: true` in ASKED (js/data/evershore.js) right away. Then memories to find.

## 2026-12-31 (12:30 am) - Claude (Opus 5.6): the soul board is ON, in the game and the demo (`soulBoard`)
- **The owner's word, 12:10 am.** Back: `&old=soulBoard`. His test link no longer needs `&new=`: `?play&zone=homeIsland&lvl=5&soulTest`.
- **Checked by script:** a new and an old demo save, closed and back, the old town, no errors.
- **Known:** nobody can join yet, so players see "No souls yet". The old soul orbs still drop and still say "Soul Altar"; he was told, not asked yet: the next chat asks whether they go.
- **Next:** Nell joins on the road to Hoist and can be called in a fight: "Next" 3 in docs/SOUL_BOARD.md.

## 2026-12-31 (after midnight) - Claude (Opus 5.6): the soul board has a third row of upgrades, on main, still OFF (`soulBoard`)
- **New:** every upgrade leads to one more, a few to two; room for 7 circles on each power; prices 2, 3, 4 (a full soul = 15); numbers on everything that deals damage, heals or blocks. From his third test, 11:40 pm.
- **For the fight:** `upgraded(board, 'nell', 'drag')` and `numbersOf('nell', 'rough')` in js/soulBoard/rules.js. The save has `last` beside `filled`.
- **New pictures:** 24 marbles more in assets/icons/soul/ (tools/soulBoard/marbles.py).
- **Changed:** memories in the first set of islands about 15, not 9 (his yes).
- **Checked by script:** bag.mjs, save.mjs, built too late 0, letters at 150 %. **Not checked:** a person, a real controller, real FPS. **No number was tried in a fight yet.**
- **My score:** 9.
- **Next:** his fourth test (docs/TEST_LINKS.md, top), then "Next" in docs/SOUL_BOARD.md.


## 2026-12-30 (midnight) - Claude (Opus 5.6): the marble library is here, 36 of them are the symbols on the soul board, on main, still OFF (`soulBoard`)
- **New:** assets/icons/soul/, a marble for every power and upgrade of the four souls, in glass of the soul's color, 256 pixels, 560 KB together. In use since his yes, 11:38 pm: `icon: 'soul/splash_blue'` in js/data/soulBoard.js. Which one for which power: docs/SOUL_BOARD.md, "The symbols".
- **All 150:** branch `originals`, ui/marbles/, read JOB.md there first. Any of them in blue, red, green, white or gold glass: tools/soulBoard/marbles.py, no Blender needed.
- **Eight weak ones sculpted again by Claude** (the owner's go), among them Nell's Warm Water and Rough Water.
- **My scores:** the pack 8.5, the eight now 8.3 to 9. Nell's nine fit exactly. Weakest matches: the Tollkeeper's Three Chains (three linked balls) and Bigger Bell (cracked ground).
- **Checked by script:** the skill trees of all four souls on the test page, 9 pictures each, none missing. **Not checked:** in the Bag, a person, real FPS.
- **Next:** his third test (docs/TEST_LINKS.md, top). When he likes them: take the drawn stand-ins out of js/soulBoard/symbols.js, nobody uses them now.

## 2026-12-30 (11 pm) - Claude (Opus 5.6): the soul board's skill page is a skill tree, on main, still OFF (`soulBoard`)
- **New:** three circles with symbols, each branches into its two upgrades; only the one he is on is explained ("Now", "With this"); calmer letters; the ring only with all the souls and only on a controller. From his second test, 10:33 pm.
- **New files:** js/soulBoard/tree.js, js/soulBoard/symbols.js.
- **Stand-ins:** Nell's nine symbols. ChatGPT gets a job for 150 marbles; what to do with the zip: "The symbols" in docs/SOUL_BOARD.md.
- **Checked by script:** bag.mjs (keys, mouse, pretend controller), save.mjs, built too late 0, letters at 200 %, a 1024 x 768 window. **Not checked:** a person, a real controller, real FPS.
- **My score:** the tree 9, the stand-in symbols 7.5.
- **Next:** his third test (docs/TEST_LINKS.md, top).

## 2026-12-30 (night) - Claude (Opus 5.6): Tess's sword, on main, OFF (`tessSword`)
- **New:** his sword breaks on the last blow on the beach, only fists (three real punches, 1 damage, no skills, no other weapon) until Tess shapes a new one that night. Quiet supper, the ore, a violet sword, a chain on the Keep's door that only it cuts, Hank in his cell. docs/EVERSHORE.md "Tess's sword".
- **Without the switch nothing changed** for players. Shared files touched in one or two places: combat.js, heroMoves.js, start.js, rarities.js, townCalm.js, bagUi.js, tradeRules.js, openCamera/fight.js, body.js, hands.js, town.js.
- **His answers, Dec 30, 9:45 pm:** no skills and no other weapon before hers; the fist rumor is for before launch, not the demo.
- **Checked by script:** the whole demo from New Hero to the thank-you, with the switch; without it up to the Keep. Three punches = 3 damage. Built too late on the beach: 0. No errors.
- **Not checked:** a person, a real controller, real FPS, the sounds by ear.
- **Scores (Claude alone, from still pictures):** 8.8, the punches 8.8, the chain 9.
- **Next:** his yes to the lines and his test (docs/TEST_LINKS.md, top). Then the switch goes on in the demo (`ASKED`, js/data/evershore.js). After that, in a new chat: the party after the rescue, and Tess leaving.

## 2026-12-30 (late night) - Claude (Opus 5.6): day one on Nolan's island, on main, OFF (`threeDays`), waits for his test
- **New:** New Hero is Nolan at once (no name, no character maker). He wakes in his room, picks his colors in the rain barrel, sees somebody from the top of the lighthouse, finds Minnow, a crab comes, he takes the sword from a wreck, the first fight, he fishes, a small crab runs off with the fish, the fire, the promise (`hero.story.picks['dayOne.promise']`: promise or try), the next morning. The stand-in boat works all the time.
- **Where:** js/evershore/dayOne/, js/data/dayOne/, css/dayOne.css; docs/NORTHLAND.md, "Day one".
- **Checked by script** (`tools/evershore/dayOne.mjs`): the whole day with a saved hero, the browser closed at five places, losing the fight, both answers, the boat on the first morning and after the day. The colors with a make-believe controller. Without the switch: as before.
- **Not checked:** a person, a controller, real FPS, the sounds by ear.
- **Weak:** the wreck is put together from loose planks and the fishing boat, only the sword is in it. Voices: none recorded. He may give Nolan a real voice in the demo.
- **When he says yes:** `threeDays: true` in ASKED (js/data/evershore.js) right away. **He played it, 11:16 pm: no.** Stiff, choppy. **Next:** day one again in a new chat, docs/NORTHLAND.md, "His first test".

## 2026-12-30 (late) - Claude (Opus 5.6): the big rock crab has bones and moves, on main, nothing in the game loads him yet
- **New:** ChatGPT's sculpt as a game file: assets/models/blender/bosses/rockcrab.glb, 46 bones, 16 clips (entrance out of the sand, claw slam that gets stuck, sideways rush, rock fold, a stone breaking off, the end). Untouched original on `originals`, bosses/rockcrab/.
- **Changed on the sculpt, the owner's wish:** the round blue spot low on his back end is gone. A jagged crack across the shell instead, two stones can break off (`chunk1`, `chunk2`).
- **Checked by script:** loads in a browser, every clip there, feet stay on the ground, no leg whips around. **Not checked:** the game's own light, FPS, a person.
- **My score:** 9.
- **Next, his yes to the plan is given (Dec 30, 10:37 pm):** the fight in the cove, in a new chat, Opus 5.6 high. Everything for it: docs/ROCKCRAB.md.

## 2026-12-30 (late) - Claude (Opus 5.6): the soul board after his first test, on main, still OFF (`soulBoard`)
- **New:** a ring on the left stick (X clicks, the cross still steps, the water moves along with many souls), one bright plate on whatever he is on, dark ground and bigger words, and a page that says why if the board can't be built.
- **Old fault gone:** the panel faded in again with every step.
- **Checked by script:** bag.mjs (keys, mouse, pretend controller, the ring), fail.mjs, 40 souls on pictures of couch size, built too late 0. **Not checked:** a person, a real controller (the ring's speed: `SPEED`, `SLOW` in js/soulBoard/padRing.js), real FPS, tools/speed/adblock.mjs.
- **My score:** 9.
- **Open:** what his private Chrome window showed.
- **Next:** his second test (docs/TEST_LINKS.md, top), then "Next" in docs/SOUL_BOARD.md.

## 2026-12-30 (night) - Claude (Opus 5.6): the soul board, steps 2 and 3: in the Bag, on main, OFF (`soulBoard`)
- **New:** the Souls page of the Bag is the soul board. Two upgrades in every spot, memories back out for free only on his boat (a note before the first one), colors with a word (Magic, Attacker, Support, Protector, Ultimate), prices of its own for a soul or a spot, saved with the hero. All from his answers of Dec 30, 8:22 to 8:32 pm.
- **Without the switch nothing changed.** Shared files, one line each: js/game/start.js, js/game/hubScreens.js, js/save.js, js/controls/pad.js, padRun.js.
- **Checked by script:** keys, mouse, a pretend controller, old saves with and without the switch, big letters, 4 window shapes, built too late 0, no errors. **Not checked:** a person, a real controller, real FPS, the sounds by ear, tools/speed/adblock.mjs (its package isn't here).
- **My score:** 9.
- **What isn't there:** a soul to get, memories to find, Nell's powers in a fight. The picks change nothing yet.
- **Next:** his test (docs/TEST_LINKS.md, top), then a new chat for Nell: "Next" in docs/SOUL_BOARD.md.

## 2026-12-30 (evening) - Claude (Opus 5.6): ChatGPT's 51 fire island pieces checked and saved, nothing in the game changed
- **Where:** branch `originals`, folder fireisland/, untouched. **Read fireisland/JOB.md first:** score of each piece, what to clean, what not to use.
- **Pack: 7.** 16 ready with small fixes (Ship in Glass 9, the town pieces, Flame Bud, props), 25 to clean up (Great Wave 7.5, curls, arches, crowns, trees, plants, steps, shore), 10 not to use (lava, rivers, cliffs, two rocks, vine): Claude makes the lava and the cliffs in the game.
- **Checked:** from all sides beside Nolan, and set up like the boat picture: from the boat it works. No holes, one shared picture. **Not checked:** the game's own light.
- **Missing:** homes and a dock.
- **Decided by him:** Claude cleans up and builds the island when its turn comes. **Next:** nothing now. Then: a plan, his go, the Great Wave group first.

## 2026-12-30 (midday) - Claude (Opus 5.6): the soul board, step 1: the look, on a test page only
- **New:** a page to click through with 1, 3, 12 and 40 souls: flames on black water, the person under it clearer with every memory, threads between partners, a soul joining (a star falls), a memory going in. docs/SOUL_BOARD.md. Folder js/soulBoard/, data js/data/soulBoard.js, pictures from our own models.
- **Nothing in the game leads to it, nothing in the game was changed.**
- **My scores:** Nell alone 9, 3 souls 9, 12 and 40 souls 8.8, joining 9, memory 9.
- **Checked by script:** keyboard and a pretend controller, all moves, prices, no errors. **Not checked:** real FPS, a real controller, the sounds by ear.
- **Examples, not decided:** partners, fused ultimates, the powers of the Tollkeeper, Mistralune and Orren, what the spots do.
- **His yes to the look: Dec 30, 3:45 pm.** **Next:** "Next" in docs/SOUL_BOARD.md, in a new chat: four questions, one at a time, colors with a meaning, then step 2 and 3.

## 2026-12-30 (midday) - Claude (Opus 5.6): the demo begins on Nolan's island, on main, ON in the demo since 4 pm (`homeStart`)
- **New:** New Hero starts at the lighthouse door. One line in the corner ("There's a boat down on the big beach."), a stand-in boat on that beach (Redmoon's little fishing boat), button "Take the boat", the screen goes dark, Halfstorm's pier with its opening. One way only. Heroes saved before stay where they are.
- **Where:** words and places `HOME` in js/data/evershore.js, code js/evershore/home.js. The island has the towns' corner line and journal now, with nobody in it (only with the switch).
- **Checked by script:** `node tools/evershore/home.mjs <folder>`: the whole way on foot (14 seconds from door to boat), pushing and jumping at the boat, the browser closed on the island and on the pier, no errors. Built too late: 0. Without the switch: New Hero on Halfstorm as before.
- **Not checked:** a person, a controller, real FPS.
- **On since his word, 3:37 pm:** he hasn't walked it yet, he looks at it when he plays the whole demo and says then what to fix. Back: `&old=homeStart`. tools/evershore/path.mjs goes through the island now (stages new and raid checked).
- **Next:** the three days. The plan has his yes (Dec 30, 6:03 pm): docs/NORTHLAND.md, "Step 3". One day at a time, day one first, in a new chat. Souls after that, in a chat of their own.

## 2026-12-30 (noon) - Claude (Opus 5.6): the new crew is on everywhere (`newCrew`)
- **His word:** "The new crew is a yes." The new Table Boy, Cook and Harpooner are in the village attack and the new Keep, in the game and the demo. Back: `&old=newCrew`.
- **Checked by script:** the demo's village attack and the new Keep load with all four new bodies, `&old=newCrew` brings the first ones back, no errors.
- **Not checked:** real FPS, a person playing a whole fight in the Keep.

## 2026-12-30 (night) - Claude (Opus 5.6): second bodies for the Table Boy, Cook and Harpooner, on main, OFF (`newCrew`)
- **New:** ChatGPT's three sculpts of Dec 30, made to match the new Hauler. Doll wrists closed, Harpooner's waist and Cook's shoulders smoothed, Table Boy thinner and hunched, folds and shade painted into the color sheet, new skeletons (fingers, hair, coat, cape, apron, sack), all moves of the first bodies carried over. 8,500 to 12,300 triangles, 640 to 780 KB. `tools/atelier/raiders/crew2.py`, docs/RAIDERS.md. Originals: branch `originals`, raiders/*_v2.*.
- **Scores:** Harpooner 8.6, Cook 8.6, Table Boy 8.3.
- **Checked:** the whole village attack played by script with them, no errors, nothing built too late; the Cook still drops his sack; the new Keep loads with them (room 3).
- **Not checked:** real FPS, a whole fight in the Keep, a person playing. They have more triangles than the first bodies (Table Boy 42 %, Cook 74 %, Harpooner 29 %).
- **Keep the first files** (crew/tableboy.glb, cook.glb, harpooner.glb): the moves come from there.
- **Next:** his yes. Then `newCrew: true` in js/data/newLooks.js, that is all (the demo follows). Links: top of docs/TEST_LINKS.md.

## 2026-12-30 (night) - Claude (Opus 5.6): Nolan's island blooms, on by the owner's word (`islandBeauty`)
- **New:** grass, a river of white flowers along the old stones out to sea, blossoms on the cliffs, his whole camp (kitchen, fish rack, food store, washing, spinners), shells, driftwood, crab traps, gulls. docs/NORTHLAND.md, "Step 2".
- **Live:** the far rocks' feet no longer show through the shallow water of that island.
- **Shared files touched:** cover.js, critters.js, dress.js, beauty.js in js/land/newvale/ take another land's rules. Halfstorm checked: same number of plants, no errors.
- **Checked by script:** walking test, nobody stuck, nothing new built late. **Not checked:** a person, a controller, real FPS (a third more triangles than before, fewer than Hoist).
- **On since 0:47 am, his yes** ("Yes, turn it on"), in the demo too as soon as the demo leads to the island. Back: `&old=islandBeauty`. **Next:** the way in and out, in the chat he has already opened.

## 2026-12-30 (after midnight) - Claude (Opus 5.6): no more effects built in the middle of the demo, live (no switch, nothing looks different)
- **Ready behind the loading screen now:** the Bag's four effects (they were built again at EVERY opening: its stage is kept, `rest` and `prepare` in js/items3d/bagStage.js), glow and drag dust of a found weapon, pets out of an egg, Nolan in his spin, a rare that burns, the lawn, the glow when Low is switched to High, Orren's entrance, the mark "Left Behind".
- **"Loading a picture":** ground squares and weapon pictures go to the graphics card in strips, one a frame (js/graphics/sendSoon.js). Dot for dot the same: `node tools/speed/strips.mjs`.
- **Checked by script on High and Low, with the second batch on:** the whole demo, walks, fights, giants, Orren, loot, twelve weapons, pets, Bag, menus: built too late 0 (was up to 13 in one run). Loading: about the same (30 small effects more).
- **Not checked:** real hiccups on a real computer. Two players.
- **For the next check:** a hand-written paint keeps its first program. For the light of the Bag's stage it needs `needsUpdate` (`blade.anew`, js/game/warmFight.js).
- **Next:** his meter and the laptop's (top of docs/TEST_LINKS.md). The big speed pass waits until the game is done.

## 2026-12-30 (just after midnight) - Claude (Opus 5.6): the new dash is on everywhere (`dashFeel`)
- **His word:** "All of it feels good. Please let it go live." On in the demo (`ASKED`) and wherever the camera is behind the hero, like `dashHit`. Back: `&old=dashFeel`.
- **Checked by script:** dashHit.mjs all ok, the demo loads with it on, no new errors. **Not checked:** a controller.
- **Next:** job 2, Nolan's island: the beauty outside, the way in and out, then a plan for the three days. Waits for his go. Souls after that, in a chat of their own.

## 2026-12-30 (1 am) - Claude (Opus 5.6): nobody turns because you walk by, live for every land
- **His words:** people on benches turned their whole body and clipped through things; and why would everybody look at him only because he walks past.
- **Now:** walking by does nothing. Whoever sits or works only turns his head in a talk (up to 66 degrees, with a little shoulder) and stays seated. Whoever stands turns his body only as far as his head needs. Two who gossip still go quiet and look, and somebody who says something to you in passing looks at you while he says it.
- **Where:** `people` and `frame` in js/quests/world.js (`faces`, `lean`, `gaze`, `seen` from js/town/town.js), js/town/bodies.js, js/town/react.js. The talk camera comes around to the face when it would see the back of a head, and house walls follow that camera (`talkEye`, js/house/indoors.js).
- **Rosa's skirt:** the boot no longer pokes through (`SWING.wide`, js/packs/people.js).
- **Checked by script:** tools/open/villagersTalk.mjs, new: 17 people in Hoist at 10:00 and 20:00, hero in front, beside, behind, walking by and talking. Also Halfstorm, Hoist in the demo, the attack (0 built late), Redmoon opens. No errors.
- **Not checked:** a person, a controller, real FPS. From more than 15 m an apron on a lap looks torn (the light version of the body). A passer-by can stand in front of the talk camera.
- **Next:** his test (top of docs/TEST_LINKS.md).

## 2026-12-29 (late night) - Claude (Opus 5.6): the new townspeople are on for everybody (`newFolk`), skirts work sitting down
- **His word:** "we want them both switched on", and "if I say they're finished, we want them switched on" (now a rule in AGENTS.md). Two chats did this job at once. Kept: `FOLK` and the sitting height of the demo chat. Added here: the rest.
- **Skirts:** eight bones instead of four, so the cloth lies on her lap and falls from the knees. Trudy, Rosa and Doreen have skirts again. Hands rest on the lap (js/town/poses.js, for everybody who sits).
- **Bar stools** are .8 m high in the data now. Curt has his own look (`OWN`, js/data/packPeople.js).
- **Checked by script:** all 24 standing and sitting, four of them at their real places in Hoist, Halfstorm, the attack (0 built late), no errors. Hoist: 4 built late, the same with the old bodies.
- **Not checked:** a person, real FPS. Close up, Rosa's skirt shows a small dark spot at the calf on the bench.
- **Next:** his test (top of docs/TEST_LINKS.md). Children still have the old bodies.

## 2026-12-29 (late night) - Claude (Opus 5.6): his playtest fixes on Halfstorm: fireball and cliff live, a dash one can feel, off (`dashFeel`)
- **Fireball, live for every land:** it was the glow behind an elite (orange = Molten). It stands a step behind him, and beside a cliff the ground there is the top of the wall: it hung meters over him. Now it takes HIS height (js/elites.js, `heightOn`). Not the stonewords. Also: a campfire's flames no longer show without their logs from 120 to 140 m.
- **Cliff on the shelf road, live:** what he saw was the old cliffs, `softCliffs` came on 20 minutes later. Still wrong were flat green tufts on every wall (out, tools/atelier/softcliffs.py), a huge rock over the road and three green steps at the wall's end (by hand, also in tools/land/bakeVale.mjs).
- **Dash, why nobody felt it:** the camera was nailed to him, so he stayed on the same spot of the picture, and it was over in .1 to .2 s. `dashFeel`: the camera hangs back and catches up, the view opens a bit, 17 m/s instead of 24, longer trail, the first blow lands like a heavy one. Same distance and damage. Numbers `DASHFEEL`, js/data/openCombat.js.
- **Checked by script:** dashHit.mjs 23 of 23 with and without, the ram beside the cliff before and after, pictures, no errors.
- **Not checked:** a person, a controller, real FPS, Hoist's cliffs (same pieces). The Dandledown still has such tufts.
- **Next:** his test (top of docs/TEST_LINKS.md). Then job 2, Nolan's island, in a new chat.

## 2026-12-29 (midnight) - Claude (Opus 5.6): the owner's second batch is on in the demo
- **His go, 11:07 pm:** new townspeople (`newFolk`, new), basic attacks of Brasscap and Mistralune (`giantSwings`), new look of Nolan and Minnow (`castLook`), the new Orren. All in `ASKED`, js/data/evershore.js.
- **`newFolk`:** every grown-up of Hoist, Halfstorm and the village attack wears one of 25 looks out of the two new bodies (`FOLK`, js/data/packPeople.js; swapped in js/town/bodies.js). The three children keep the old bodies.
- **Nell has no green edge any more, anywhere** (`calmEdge` on). Back: `&old=calmEdge`.
- **Sitting mended:** everybody sat about 35 cm too high, for every body in the game. A skirt opens in front when she sits, so the three women who sit wear pants.
- **Checked by script:** the whole demo from title to thank-you before merging with Orren's chat, no errors. After it: both giants' swings, and the castle and the arena load in the demo. Hoist draws 1.32 million triangles instead of 1.50.
- **Not checked:** a person, real FPS, Orren's whole fight in the demo again, faces of people inside houses.
- **Next:** docs/EVERSHORE.md, "Left before the demo".

## 2026-12-29 (11:30 pm) - Claude (Opus 5.6): the new Orren is in the demo, by the owner's word
- **Changed:** `newOrren` in `ASKED`, js/data/evershore.js. Off outside the demo. The old one: `&old=newOrren`.
- **Checked by script in the demo (?evershore), level 30:** asleep, waking, two of his moves, his end, no errors. One effect is built late, during his fight or end.
- **Not checked:** a person, real FPS in the demo, a new hero walking there from the pier.

## 2026-12-29 (11 pm) - Claude (Opus 5.6): Orren's five new lines are on (`newOrren` itself stays off)
- **His test:** "absolutely crazy and amazing", the five lines approved. `SAID` in js/data/orrenNew.js is true.
- **Fixed:** three of the five never showed on Halfstorm (only the old Bellwake had a box for them). Now they do, only with `newOrren`. The lines stay up 4 to 5 seconds instead of 1.6.
- **Checked by script:** all five on Halfstorm, the old Orren unchanged without the switch. **Not checked:** a person, a controller.
- **Waits for his yes:** potions during hard fights (docs/NEWORREN.md).

## 2026-12-29 (late night) - Claude (Opus 5.6): the townswoman and four women out of her, on main, off (`newTownswomen`)
- **New:** the owner's Meshy townswoman, 1.68 m, rigged with the pack people's bones, in Nell's paint, every part another color. Four kinds of hair, vest, skirt, apron, bib and shawl as pieces of their own. docs/PACKS.md, "The townswoman". No Meshy credits spent. Original on `originals`, people/townswoman/.
- **Skirts:** four bones of their own, turned in js/packs/people.js `skirt`.
- **Test:** top of docs/TEST_LINKS.md: ten in a row in Hoist, key 9 = talk, wave, walk. Nobody of the village has changed.
- **Score:** 8.6 beside the townsmen, Nolan and Nell in Hoist (9 from the game's distance, 8.3 face to face). No blind second scorer yet.
- **Shared files touched:** js/packs/people.js, js/data/packPeople.js, js/data/newLooks.js, js/looks/townShow.js, tools/atelier/packs/townsman2.mjs (packs both bodies).
- **Checked by script:** moves, no errors, the townsmen's row alone still works, with the switch off nothing of her is fetched. Built too late: 7 in the Bag, the same 7 without her.
- **Not checked:** a person, real FPS, sitting in a skirt.
- **Weak:** one young face, stiff loose hair.
- **Next:** his answer. Then men and women can take the places in Hoist.

## 2026-12-29 (late night) - Claude (Opus 5.6): the new Orren, on main, off (`newOrren`)
- **New:** the owner's Meshy body at the castle gate, rigged here: a real cage in his chest with sky, sun and moving birds, two swords, no legs, living robes. His own fight without a clock, entrance, death, 22 sounds in code, his name and health bar. Place, level 30, health, damage, story as before. The old Orren stays without the switch. No Meshy or ElevenLabs credits.
- **Where:** docs/NEWORREN.md. Untouched model: branch `originals`, bosses/orren/.
- **Found:** js/openCamera takes the camera back in every boss scene on Halfstorm. js/game/start.js repairs it for `newOrren` only; js/openCamera and js/land were not touched.
- **Checked by script:** on Halfstorm asleep, entrance, all moves in three phases, death, losing and fighting again, 1,500 steps with his AI, no errors. Switch off: the old Orren as before. ?bossTest=orren opens and fights.
- **Not checked:** a person, a controller, two players, real FPS; nobody has heard the sounds. tools/bots/bot.js knows only the old fight.
- **Needs owner review:** five new lines wait for his yes (`ORREN_NEW_WORDS`, `SAID` in js/data/orrenNew.js), until then they are not shown.
- **Next:** his test (top of docs/TEST_LINKS.md).

