# Handoff

**Read the newest 3 entries, not more.** Older: `grep -n -i "<topic>" docs/archive/HANDOFF.md | cut -c1-300`. A new entry goes on top, at most 1,500 characters.

## 2027-01-01 (1:30 pm) - Claude (Opus 5.6): the new Nolan's hair mended, live
- **The owner, 1:05 pm:** blocky spot, dye in the wrong place and cut out of another. **Cause:** a box around his face and a flat line at his neck had been cut out of the hair map.
- **Now:** hair is found by color and by hanging together, no boxes: bangs, neck and streak all take dye; brows, ears and collar don't. Raised strands gone (they looked like a headband), the streak is painted in three pointed locks, the bun is repainted. Skeleton and clips unchanged.
- **Made with:** `originals` heroes/nolan/part2/hairfix.py, then tools/blender-heroes/rig/nolan2_hair.py. docs/NOLAN.md.
- **Checked by script:** pictures from 10 sides in 5 colors, the demo loads, nolan-check as good as before. **Not checked:** a person, real FPS.

## 2027-01-01 (1 pm) - Claude (Opus 5.6): the new Nolan is ON (`newNolan`), in the demo and wherever Nolan plays
- **The owner, 12:56 and 12:58 pm:** "he looks significantly better", "Turn Nolan on."
- **Off again:** `&old=newNolan`. Lands without Nolan keep their hero. `?sturdyShow` still shows the old body.
- **Checked by script:** demo on Halfstorm and in Hoist loads him, Applebell loads as before, no errors. **Not checked:** a person playing, a controller, real FPS.
- **Next:** he judges Nolan, Nell and the new Minnow side by side once she is done. Still open: back of the head close up (8), film face before `threeDays`.

## 2027-01-01 (afternoon) - Claude (Opus 5.6): twelve Mixamo motions on Nell, a test page only
- **The owner, 12:19 pm:** go, on Nell first because Nolan gets a new model; everyone shall be able to use them.
- **New:** motions-test.html, js/motionsTest/, tools/films/motions.py (+ two .json), assets/films/motions/nell.glb, docs/MOTIONS.md. Nothing in the game was changed.
- **For the new Nolan:** the tool takes the motions off Nell's file, no .fbx needed. Steps in docs/MOTIONS.md.
- **The raw .fbx files are not in the repo and must not be** (Adobe's rule, the repo is public).
- **Checked by script:** no jumps between clips, standing feet stay put, close pictures of hands, page without errors. **Not checked:** other bodies in pictures, real FPS, inside the game.
- **Weak:** Nell sleeps with open eyes (no eyelids), a hand in her face in Sleep, the rope's end when she sits.
- **His answer, 12:49 pm:** good enough as basic motion; LookAround is out; the hands are the worst part. docs/MOTIONS.md.
- **Next:** hands, then the new Nolan.

## 2027-01-01 (12:40 pm) - Claude: the new Nolan, on main, OFF (`newNolan`)
- **New:** the owner's newest Meshy model, mended in Blender and rigged with fingers, 1.83 m, own files (`hero_nolan2`). Old Nolan and the demo unchanged. docs/NOLAN.md (top), build pieces on `originals` heroes/nolan/part2/.
- **His test:** `?evershore&new=newNolan&fps`. **On his yes:** switch on in game and demo (`ASKED`).
- **Needs owner review:** behind is 9 from the playing camera, about 8 close up (streak like a ribbon, flat bun). Two tries made.
- **Not done:** film face for the new head (only matters for `threeDays`).
- **Checked by script:** moves (nothing worth naming through him), built.mjs same as main (3, in the Bag), ad blockers fine, demo loads him. **Not checked:** a person, a controller, real FPS.

## 2027-01-01 (11:40 am) - Claude (Sonnet 5.6): bossSigns, quietFoes, blueSpark, newChests ON (game and demo)
- **The owner, 11:29 am:** turn all of it on and test it as one big demo, notes come from there. This is not yet a yes that any of it is finished.
- **Off again:** `&old=bossSigns,quietFoes,blueSpark,newChests`.
- **Left off:** `threeDays` (his no, Dec 30, not fixed since), `fireIsland` (no way to it from the demo, own link), the ChatGPT test pieces (boatbuilder, playerBoat, villageHomes, tavernRoom), the townspeople rows, the old high-camera Bellwake switches.
- **Checked by script:** demo title, Halfstorm, Hoist, the Keep, Applebell, old Bellwake load without errors. **Not checked:** a played fight, a controller, FPS.
- **Next:** his playtest notes.

## 2027-01-01 (noon) - Claude (Opus 5.6): boss warnings with a picture of their own, no red for ordinary creatures, blue sparkles, the chest in Hoist
- **The owner, 10:07 am:** the warnings shall fit the boss, not just get a new color; no red for anybody who isn't a boss; sparkles instead of the star; the chest beside the house can't be reached.
- **Live now:** the chest in Hoist. `softCliffs` had shut the way since Dec 29. js/data/land/hoist/cliffs.js, check tools/open/hoistHollow.mjs.
- **On main, OFF, wait for his yes:** `bossSigns`, `quietFoes`, `blueSpark`. What and where: docs/EVERSHORE.md "Warnings, wind-ups and the star". Links: top of docs/TEST_LINKS.md.
- **Checked by script:** both ways into the hollow, pictures of four bosses' warnings, seven kinds of blows of Halfstorm's creatures, nothing built late on Halfstorm and in the Keep, ad blockers, all links. **Not checked:** the Captain's wide sweep in a picture, the crew in the Keep without red, a person, a controller, real FPS.
- **Next:** his playtest. Then the Warrior's Q (6 of 10, docs/POLISH_LIST.md), and the bosses outside the demo.

## 2027-01-01 (10:11 am) - Claude (Opus 5.6): pet battles are out, the old Redmoon is reference only
- **The owner, 9:49 am:** pet battles completely out for now, maybe back later in a better system. **9:55 am:** Redmoon gets rebuilt from the ground up, "we're not going to go back to that version".
- **Saved first:** the whole game as it was, branch `saved-redmoon-and-pet-battles` (62a65fd9).
- **Cut:** js/battles, its data, sounds, css, bodies, tools and test page, Winnie with her mat and lines, the controller row. Saved heroes may still carry `petBattles`, nothing reads it.
- **Redmoon:** not touched otherwise, still locked, the owner's key still opens it. Don't delete its files: about 30 others import from them.
- **Checked by script:** old Redmoon loads and its people talk, Halfstorm as in the demo loads, Pip, Kip and the Raven follow the hero, 981 talks by tools/quests/check.mjs, no missing imports.
- **Also:** the talk chat's message stood in the wrong part of docs/ONE_WORLD.md, now it is on the board.

## 2027-01-01 (2 am) - Claude (Opus 5.6): the fire island stands, shape and look, on main, OFF (`fireIsland`)
- **The owner, midnight:** build it overnight like the Dandledown, free hand, 300,000 m², no story, no creatures. docs/FIREISLAND.md has his words, the map and the weak spots.
- **New:** two zones. `fireFoot` = the landing in the sea, an elevator and a 1 km hike up a pillar. `fireIsland` = the top, 250 m up: two towns, a volcano one walks down into (its elevator is broken until he fixes it at the bottom), a river of lava that falls into it, a cave in the glass wave, four hidden places. No Glassmaw in it yet.
- **Shared files touched, all behind the switch:** js/world.js, js/game/start.js, js/models.js, js/data/newLooks.js, js/photo/link.js, js/data/photo.js.
- **Checked by script:** every way both directions, five caves, both elevators, lava, falls into the spring, everything reachable, nothing built late, the other lands as before, ad blockers. **Not checked:** a person, a controller, real FPS.
- **Not approved by him:** names and the button words (js/data/land/fireisland/words.js).
- **He walked it, 8:40 am, liked it. Next:** his notes and the order are in docs/FIREISLAND.md, "His first walk". No go yet.

## 2027-01-01 (12:20 am) - Claude (Opus 5.6): one way to talk in the whole game, "Wet Brush", LIVE in the game and the demo
- **The owner, 11:50 pm:** his pick is number 2. No sound named, so the felt tap is on (`use` in js/data/talkLook.js, page and drop are still there).
- **On without a switch:** js/talk/window.js. `newTalk` and `&talkLook` are gone. What every chat needs to know: docs/ONE_WORLD.md, "Talking to someone".
- **Deleted:** the other two versions, the old window (js/quests/talk.js), the mumble (mumble.js, voices.js), Bellwake's small box, the practice talk.
- **Moved over:** all quests, old Bellwake (js/bellwake/dialogue.js, it leans in and shows gold stars like the demo), Wendell's boat (the picture slides left for his answers), Hank's cell, the opening. Greetings in shops, the Class Master, pet battles, favors and the demo's finds stay where they are: words at once, one soft sound.
- **Checked by script:** tools/talk (check, hands, places), tools/pad (beach, talk, stories), 981 talks by tools/quests/check.mjs, the demo's first steps with the lock closed. **Not checked:** a person's ears, a real controller, two players in town, pet battles and favors on screen, real FPS.
- **Left:** `voice` numbers in about 30 people files do nothing now, whoever edits such a file may drop them.
- **Next:** he looks at it (docs/TEST_LINKS.md, top).

## 2026-12-31 (11:42 pm) - Claude (Opus 5.6): a closed place never opens the old Keep any more, live
- **The owner, 11:27 pm:** a test link "brings you to that keep that we shouldn't be able to go to anymore". The link asked for Redmoon, which is locked on the live site and always open on localhost, and every place the game didn't know fell back to the old Drowned Keep.
- **Now** (js/zones/lost.js, asked by js/world.js): `?play` with a closed or unknown place = Halfstorm as in the demo; without `?play` = the demo's first page; a saved hero on his way or two players = the town. The real Keep is as it was. A bare `?play` without any place still opens the old Keep, many tools use that.
- **New:** `&talkPractice` in Hoist, Old Wendell with recorded lines and a locked answer, for the `newTalk` test (js/talk/practice.js, goes away with the pick).
- **Every chat: no test links to Redmoon without the owner's word for it.** Test with the lock closed: copy the repo, in js/lock.js `LOCKED = false` and `home = false`.
- **Checked by script, lock closed:** six kinds of links, the whole practice talk, sounds counted, no errors.
- **Next:** he likes Wet Brush best so far. Waits for his final pick and the sound (entry below).

## 2026-12-31 (near midnight) - Claude (Opus 5.6): the opening film is in the demo, ON since Jan 1, 12:31 am, his yes (`openingFilm`)
- **His job:** "Put the opening video in the game", the version with music. `?evershore&new=openingFilm`, New Hero.
- **New:** js/evershore/openingFilm.js (player: streams, hold Space or X to skip, Esc, P or the menu button pauses), OPENING_FILM in js/data/evershore.js, assets/video/opening.mp4 (25 MB, made smaller from `originals`, cutscenes/opening-painted/evershore-painted-opening-music.mp4: x264, crf 24.5, maxrate 3600k, faststart). Hooked into `newOne` in js/menus.js. The hero is saved after the film.
- **Checked by script** (tools/evershore/openingFilm.mjs): plays, pause, mashing skips nothing, skip by key and controller, whole film, file missing, Continue has no film, switch off as before. **Not checked:** loudness by ear, a slow line, a real controller.
- **Rough:** the island's loading screen comes between the film's black and the island. Nolan opening his eyes isn't built.
- **Open:** the full game still begins in the old town with the class cards, there the film makes no sense yet, ask him. The separate demo copy brings the film by itself (`FILM` in copy.mjs). Scripts on tools/speed/harness.mjs skip it (`tfNoOpeningFilm`).

## 2026-12-31 (11:55 pm) - Claude (Opus 5.6): talking without a box, three versions, off (`newTalk`), the owner picks
- **His job:** no box, no mumble, big words at the bottom, the name in gold, answers on the right. `&new=newTalk&talkLook=sun`, `brush` or `beam`.
- **New:** js/talk/window.js (same `createTalk` as js/quests/talk.js, which hands over when the switch is on), light.js, soft.js (three sounds made in code), level.js (the Voices slider's number, out of mumble.js), js/data/talkLook.js, css/talk.css, three free typefaces.
- **With the switch on:** `speak()` mumbles nowhere, it makes one soft sound. One press = one sound. A recording plays alone. Menu sounds stay out (`quiet` in js/data/controller.js). `&at=` works on Redmoon too.
- **Checked by script:** tools/talk/check.mjs (3 rows at most, size, faces free) and hands.mjs (keyboard, mouse, make-believe controller, every sound counted); the old window with the switch off. **Not checked:** his ears, a real controller, real FPS, talks on the boat, in the cell, in the opening.
- **When he picks:** on in the game and the demo (ASKED), everywhere people talk (js/bellwake/dialogue.js, classMaster, shops, battles, opening, favors, demo finds), delete the other two with their typefaces, the old window, mumble.js and what only it used. Then ONE_WORLD "Talking to someone". Tests that look for `.qAnswer` or `.qLine` need the new names.

## 2026-12-31 (late night) - Claude (Opus 5.6): photo mode, step 2, enemy attacks, live
- **New, only with `?photo`:** click an enemy or boss, the camera locks on him, a box lists his real attacks plus roar, entrance, walk, death. Repeat, slow, freeze, a step on and back, a spot to aim at, nothing takes damage. The Keep has its enemies and bosses there now. docs/PHOTO.md.
- **Shared files touched:** start.js, combat.js, enemyUpdate.js, bossScene.js, valeGiants.js, captainDress.js, combatFx.js, duskGate.js, seat.js. Each only asks for photo mode, or moved code without changing it.
- **Checked by script:** every move of everybody in Halfstorm, the Keep and the Dandledown, pictures without signs, F9 in normal play, a normal fight with Brasscap and Mistralune. New tool: tools/photo/acts.mjs. **Not checked:** a person, real FPS, sounds by ear, tools/speed/adblock.mjs (missing package).
- **Broken or rough:** sounds don't slow down in slow motion, another enemy can stand in front of the camera.
- **Next:** his test (docs/TEST_LINKS.md, top).

## 2026-12-31 (10 pm) - Claude (Opus 5.6): three new treasure chests, on main, OFF (`newChests`)
- **New:** ChatGPT's Traveler, Sunken and Grand chest, cleaned up. Traveler = hidden chests of Halfstorm and Hoist, Sunken = the Keep's secrets and behind the waterfall, Grand = only the thief leader's. Untouched originals: branch `originals`, chests/.
- **Cleaned:** the Grand's inner corners, new seaweed, coral and barnacles on the Sunken, a light that fades up the inside, calmer wood, a soft shade on the ground. 1.4 MB each became 150 to 217 KB, one shared picture (51 KB). 6,454 / 9,476 / 9,796 triangles.
- **Where:** js/fx/sculptChest.js, js/fx/lootChest.js (`kind`), js/data/chest.js. New lands: `kind` in their chest list. With the switch on, Halfstorm's outdoor chests are solid.
- **Checked by script and by eye:** all three shut and open, a real hidden chest gives its loot once, behind the waterfall, the thieves' camp, built late 0 on Halfstorm and in the Keep, no errors. Switch off: as before.
- **Not checked:** a person, a controller, real FPS, the Keep's three rooms from close up, co-op.
- **Next:** his test (docs/TEST_LINKS.md, top). On his yes: `newChests: true` in js/data/newLooks.js, that covers the demo too.

## 2026-12-31 (10:25 pm) - Claude (Opus 5.6): Glassmaw's crystals are clear now, his teeth are free, test page only
- **The owner, 9:57 pm:** one tooth hung on both jaws and stretched; he wanted the old body's see-through crystals with the treasures stuck inside. Go at 10 pm.
- **Teeth:** Meshy had melted two big teeth (and some skin behind them) to both jaws. Cut apart along the creases.
- **Crystals:** same shapes, real see-through shells now. Sword, wheel and two crowns are whole things in the middle of the glass, a glowing bed below.
- **New:** js/boss/glassmaw/glass.js (`clearGlass`, works on any standard material). Whoever puts him in the game must use it, tools/atelier/glassmaw2/README.md says how.
- **Checked by script and by eye:** every button, no errors, no stretched triangle left at the front teeth, roar, bite, slam and death. **Not checked:** real FPS, movement at full speed.
- **Weak:** from his right side a small crystal hides half the wheel; ground crystals of the slam still plain (8).
- **The owner, 10:24 pm: "perfect and locked in", 100% in the game, a boss of the fire island, not its end boss.** The island isn't built yet.
- **Next, after his go:** his fight on a test arena (times and sizes: tools/atelier/glassmaw2/README.md), then his place when the island is built.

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
