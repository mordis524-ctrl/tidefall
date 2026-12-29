# Handoff

**Read the newest 3 entries, not more.** Older: `grep -n -i "<topic>" docs/archive/HANDOFF.md | cut -c1-300`. A new entry goes on top, at most 1,500 characters.

## 2026-12-29 (afternoon) - Claude (Opus 5.6): more ruins on the home island, the landing at the lamp, on main, off (`homeIsland`)
- **His walk:** loves the look, wants a few more ruins, also out where it fell. At the top of the stair he stood in the air.
- **Done:** the landing is a straight strip now, as it is drawn (`side` in js/data/land/northland/tower.js; before, 43 of 1,728 measured spots had no floor, now 0). 6 more old walls, 4 curved pieces of tower, one a ring to walk through, 16 loose blocks (fallen.js in js/data/land/northland/ and js/land/northland/).
- **Checked by script:** every way on foot, 488 runs with and without a jump: nobody stuck; new stone solid everywhere at foot height; ten runs and jumps at the landing's rail; no errors; built too late 4, the Bag's, as before. Triangles at most 8% more in the views compared.
- **Not touched:** js/openCamera/jump.js. Whoever jumps onto a wall still slides off.
- **Not checked:** a person, a controller, real FPS.
- **Next:** his look, then step 2 of the island.
## 2026-12-29 (afternoon) - Claude (Opus 5.6): the new Captain after the owner's test, on main, still off (`newCaptain`)
- **His test:** likes him and the candles. Too stiff, the hand in his death scene is bent wrong, he walked through the table, wants his own attacks and other pillars.
- **Done:** candles go out one by one with his health, with smoke and a sound, and never light up again (js/boss/captainHost.js `burning`, `CANDLES.fades`); his way leads around the table (js/boss/acts/captainHost.js). **His entrance is now a film of 12 s** from the owner's two Flow clips (js/boss/captainFilm.js, docs/NEWCAPTAIN.md), first meeting only.
- **Checked by script:** 7, 6, 5, 3, 2, 1 candles at the right health, one left in his end; the film plays, can be skipped, and without the file his old entrance plays; no errors.
- **Not checked:** a person, real FPS.
- **Next:** his test of the film; in a new chat his new attacks, moves, end and pillars (board in docs/ONE_WORLD.md).
## 2026-12-29 (2 pm) - Claude (Opus 5.6): new old walls and steps on the home island, on main, off (`homeIsland`)
- **His go.** ChatGPT sculpted OldWall_A to F and OldStep_A to C again: broken masonry instead of boulders. Originals on branch `originals`, startisland/northland/ (same names, replaced).
- **In the game:** same places and sizes. Fewer arches, half the walls mirrored, cream edges no longer washed out, solid shapes measured on the new pieces. docs/NORTHLAND.md, "Weak" says where.
- **Checked by script:** every way on foot, 690 runs at the walls: on foot nobody gets inside, nobody gets stuck; no errors; built too late 4, the Bag's, as before. Heaviest view +3%, the end of the long sand +15%.
- **Not checked:** a person, a controller, real FPS.
- **Weak:** who jumps onto a wall slides off through the stone, an old rule of js/openCamera/jump.js for every rock.
- **Repaired:** docs/TEST_LINKS.md had a half finished merge at the top.
- **Next:** his walk, then step 2 of the island.
## 2026-12-29 (midday) - Claude (Opus 5.6): Nolan, the main hero, on main, off (`nolan`)
- **His go:** finish Nolan's locked-in model in Blender, rig him, put him in the game. docs/NOLAN.md says what is where.
- **In:** knot, cream lock into the knot, sea-green eyes, 30,388 triangles, 1.75 m, the heroes' 52 bones with fingers, joints for knot, front hair and the tall collar, an empty spot for the lantern on his left hip. He uses the Warrior's moves, fitted to his body.
- **For any model:** a fourth dye, `lining`. `movesOf` in js/models.js: a body that moves like another one, no copies.
- **Checked by script:** every picture of running, dodging, jumping, hits and four abilities with a small and a big weapon, the four dyes, built too late 4 with and without him. With the switch off: same Warrior, his file isn't loaded, no new errors.
- **Not checked:** a person, a controller, real FPS, two players, cutscenes with him.
- **Weak:** shoulder stitches stretch when he lifts the bare arm. In the hardest hits the back of his head comes up to 3.8 cm into the inside of the collar, not seen in the pictures.
- **Next:** his test (docs/TEST_LINKS.md). Then the lantern and the loose rope ends.
## 2026-12-29 (afternoon) - Claude (Opus 5.6): ChatGPT's ten swords, on main, as test items
- **His go.** Tess's First, Lion's Tooth, The Carving Knife, Black Petal, Struck Twice (one hand), Moon Antler, Unpaid Toll, Stolen Morning, Honey Stinger, Drillhead (two hands). They never drop. `&gear=all` has them first in the Warrior's Bag; colors and damage there are only for the test.
- **Where:** rows in `NEW_ARMS`, moving parts js/fx/tenSwords.js, numbers `TEN` in js/data/aliveArms.js, originals on branch `originals`, swords/ten/, light copies by tools/atelier/arms/ten.mjs (24 MB down to 5.5).
- **New for any weapon row:** `low` (how far down the handle is slim), `noInk` (parts without a dark line); see-through paint now stays see-through (js/fx/metal.js).
- **Repaired:** tools/open/weapons.mjs photographed the weapon before the one asked for.
- **Checked by script:** all ten in his hand in the Bag and in play, every moving part measured, no errors, built too late 4, the same as without them.
- **Not checked:** a person, a controller, real FPS, other heroes.
- **Next:** his test (docs/TEST_LINKS.md). The Bag holds 20, so the last ordinary weapons don't fit in the test Bag anymore.
## 2026-12-29 (early morning) - Claude (Opus 5.6): the new Drowned Captain, on main, off (`newCaptain`)
- **His go:** rig, dress and animate his Meshy Captain. docs/NEWCAPTAIN.md says what is where.
- **In:** 123 bones with fingers, live tablecloth cape and coat, seven flames, chain, new anchor and chair, 21 clips, a new entrance and a bow at the end. The fight and its numbers are the old ones.
- **Checked by script:** 8 whole fights with him (7 won, 1 lost), 7 with the old one (7 won), 86 to 100 s with either; every move, entrance and end in pictures; built too late 4, the same as without him. No new errors.
- **Not checked:** a person, a controller, real FPS, two players.
- **Found, not fixed:** tools/deep/after.mjs fails at the Tollkeeper's door, also without this work (board). The old Captain throws a black stand-in anchor when the fight was warmed up under the loading screen; only the new one is repaired.
- **Next:** his test (docs/TEST_LINKS.md), then on for everybody. Open idea: candles that go out with his health (`captainCandles`, works, off).
## 2026-12-29 (late night) - Claude (Opus 5.6): Keep and speed for the demo, on main
- **Live in the demo:** the Keep dressed (`keepDress`), its enemies are the Captain's crew (`keepCrew`, new), and the shaft and the passages are dressed too: a ship's bow through the wall over the Landing.
- **Hiccups on Halfstorm:** four causes in game code gone (grass, camps, new creatures, the health bar). In my walk pictures over 25 ms went from 43 to 11 with the cliffs, from 19 to 8 without. The cliffs were not the cause. docs/CODE_MAP.md, "Hiccups on Halfstorm". New finders: tools/speed/spikes.mjs, cost.mjs.
- **`softCliffs` stays off** until he has compared links 1 and 2 at the top of docs/TEST_LINKS.md.
- **Checked by script:** the demo from start to thank-you, both ways through the Keep with both bosses, no errors. After the last merges only: every place loads, the four fight.
- **Not checked:** a person, a controller, real FPS, a laptop.
- **Weak:** the passages are the plainest part. In the wet way to the chapel a pale jagged patch climbs the wall, it was there before.
- **Next:** his numbers, then `softCliffs: true` in `ASKED` (js/data/evershore.js) or not.
## 2026-12-29 (2 am) - Claude (Opus 5.6): the attack on Halfstorm's village, second round, on main, live in the demo
- **His go, three things from his playtest:** (1) the Hauler throws a hooked rope up at Tess, she fights it, he yanks her off the wall and drags her by it (raid/catch.js, tow.js, js/land/foes/mould.js). (2) Waves of 6, 7, 8, 9, overlapping, same XP altogether. (3) A plain plank drawbridge, no shops (tools/atelier/newvale/gate.py `panel`), still folds inward.
- **Found and fixed:** raiders came out of the sea as stiff statues, the game doesn't animate `e.staged`. Probably what looked like sliding to him.
- **Checked by script:** fights at level 4 and 5, 131 to 143 s, never fell; losing Tess and starting again in the demo; 128 tries to get stuck on beach and bridge: none; built too late: 0. Up to 11 raiders at once, about 15% more triangles at the worst moment than before.
- **Not checked:** a person playing, a controller, real FPS, tools/speed/adblock.mjs (its module wasn't here; new names: catch.js, tow.js, mould.js).
- **Open, his call:** Hoist itself still pulls its street up at nine, and villagers talk about it. The Cook stays softer until he tunes all enemies.
## 2026-12-29 (late night) - Claude (Opus 5.6): Nell's cape and abilities from his sheet, on main, behind `soulDemo`
- **New:** the cape hangs from both shoulders and breaks at the hem; Water Balls, Healing Wave (15%, 20 s), Wave Push only when somebody is close, Tidal Surge with a rush in front of him, quiet, shadow, sea, rain; how she acts in a fight; a new portrait. docs/SOUL_DEMO.md, "Nell's abilities and how she acts".
- **Changed for the player:** D-pad down = Nell heals (Wick still guards). The third lesson says so.
- **Checked:** the new tools/souls/nell-kit.mjs (every line of his sheet), rules, check, nell, five fights by a pretend player (souls 26 to 30% of the damage), built too late 0. nell.mjs had been standing still since the lessons came, repaired.
- **Not checked:** a person, a real controller, real FPS, how the sounds really sound.
- **Weak:** outlines of rocks show through the sea for a second.
- **Next:** his playtest. Then Nell in the Evershore demo itself (she only works in the flat arena), and her voice.
## 2026-12-29 (night) - Claude (Opus 5.6): the home island, step 1 of 3, the shape, on main, off (`homeIsland`)
- **His go, Dec 29:** ChatGPT's 24 pieces are saved on `originals` (startisland/northland/) and in the game as one file of 2.7 MB. New zone `homeIsland`: beach, cove behind the crab arch, raft beach, lookout, the long sand, and the broken lighthouse whose stair one really climbs. Read docs/NORTHLAND.md.
- **Shared files, nothing changes without the switch:** rockSolid.js, cliffs.js, walled.js, rock.js take another land's rocks and colors. Halfstorm measured before and after: the same.
- **Checked by script:** every way, the stair up and down, 400 pushes and jumps, no errors, only the Bag's four late programs. **Not checked:** a person, a controller, real FPS.
- **Weak:** the old walls look like boulders with pillows. ChatGPT sculpts them again.
- **Next:** his walk. Then step 2, the beauty (small pieces, grass, the inside of the lighthouse), then step 3, the three days. No new lines before his yes.
## 2026-12-29 (night) - Claude (Opus 5.6): Hoist after his first walk through it, on main, live for everybody who can get there
- **Mended:** the drawn cliffs were not solid (932 spots half a meter wide where one walked into rock, then through the earth). Now they are, and past the end of the village there is no way, on foot or in the air, the harbor too (js/land/hoist/edge.js). Whoever still gets out is put back where he last stood. One can jump on the jetties (one always ended in the water).
- **New:** roofs one stands on, runs over and jumps off (js/land/roofs.js, any land); real doors with lit lanterns = one can go in (js/house/doors.js, every furnished room); eleven cliffs moved out of houses (tools/open/hoistRock.mjs); boathouse and forge apart, red rope at the stairs; boats 35 cm higher; Tess sits on a box; people outside aren't drawn while he is in a house; furniture under 1.75 m never disappears; "Click to look around" small at the bottom.
- **Checked:** tools/open/hoistWalls.mjs, 830 runs and jumps, day, night and `softCliffs`: 0 wrong. check-town, hoistPieces, the demo's parts new, raid, hoist, keep, home. built.mjs says 4, all the Bag's, as before.
- **Not checked:** a person playing, a controller, real FPS.
- **Next:** he walks it (docs/TEST_LINKS.md). Then new townspeople that fit the look, once Nolan is final: 4 or 5 mixed bodies plus one each for Marge, Tess and the like.
## 2026-12-29 (night) - Claude (Opus 5.6): his cutscene and the 7 fixes for the attack on Halfstorm's village, on main
- **His go:** all 7 points of cutscenes/village-attack/JOB.md (branch `originals`). Live in the demo, switch `villageRaid`. docs/NEWBELLWAKE.md, "The attack on the village".
- **Cutscene:** assets/video/halfstorm-raid.mp4, played by js/land/newvale/raid/clip.js (fits any place). Once per hero, hold Space or X to skip, stands still in the pause menu, follows the Sound setting.
- **Sliding feet, the real cause:** the crew's walking clips run the wrong way round, the standing foot goes forward. Now played backward, at exactly the speed he walks (`steps` in js/data/raiders.js). **Worth checking on ChatGPT's other creatures.**
- **Fight:** each group comes up close to the shore. One Hauler: nothing hurts him (`e.proof` in js/game/combat.js) until he has Tess. Cook softer. Up to 45 s between groups at level 5 and below. No glowing eyes, foam, footprints, drops.
- **Found and fixed:** a Table Boy could stand behind a barricade for ever.
- **Checked by script:** three whole fights (levels 4 and 5, 120 to 124 s, never fell), the demo from the pier to the end of the attack (149 s), skip, pause, losing, no video. Built too late: 0.
- **Not checked:** a person, a controller, real FPS. In quick turns the Table Boys' feet still slip a little.
- **Next:** his playtest. Then a new Meshy model for the Hauler (Claude rigs it) and the zombie walk.
## 2026-12-29 - Claude (Opus 5.6): the writing rules, docs/WRITING.md, on main
- **What:** his deep dive on how people talk in film, TV and games: 12 hard rules, a checklist, where each came from. Law for every line, quest and scene.
- **New tool:** `node tools/quests/voice.mjs [scene or person]` marks chopped lines, punch lines at the end and other habits. 62 of 151 lines on Halfstorm and in Hoist had a mark. It only counts, so read the line out loud too.
- **In the game:** the mill quest, new from start to end, with his yes. Curt stands at the bottom of the castle road now, 50 m below Orren, beside fallen rocks that hide the mill (`FALLEN` in js/data/land/newvale/things.js), and warns people not to go up. His first line is new, the owner hasn't heard it before it went in.
- **Next:** the rest of Gus's quest, The Night After, A Place Set for Company, Please Don't Vote for Me, one at a time, each read by him first. **Trudy's scene is his own words, don't touch it.** Then a book of quest ideas: docs/QUEST_IDEAS.md (his wish, Dec 29).
- **Checked:** the quest checker, Curt's new place in the game with pictures. **Not checked:** the whole mill quest played by a person.
- **Weak:** hardly any source from the writers of Xenoblade, Tales or The Elder Scrolls themselves.
## 2026-12-28 (late night) - Claude (Opus 5.6): eleven fixes from his demo playtest, on main
- **Done:** docs/EVERSHORE.md, "After his playtest", says what and where. Skull for bosses, Mistralune 15 m tall, Brasscap's rings, slower levels, tougher enemies, dogs only by the castle, solid fallen trees, no outlines on villagers, the stand off the road, Ike waves.
- **Everywhere, not only in the demo:** the skull, villagers without outlines. On Halfstorm without the demo's switch: Mistralune's size (old body), Brasscap, the dogs. **Only in the demo:** levels and tougher enemies.
- **Checked by script:** the whole demo with a new hero, pier to thank-you, both bosses; the attack 179 to 191 s, never fell, level 5 after it. All five village quests begin. Long Rumble: one blow standing still, none for whoever steps in or walks away. 156 looks at Brasscap in the ground: never hurt. 56 runs and jumps at fallen trees: never inside. Mistralune's walk: nearest leaf 6.9 m.
- **Weak:** built.mjs says 6 instead of 4 in the demo (the hero's line when the camera is very close, in the forest). Four are the Bag's, see the board.
- **Not checked:** a person playing, a controller, real FPS.
- **Next:** the deep dive on how good games write dialogue, then Curt and every village quest (docs/EVERSHORE.md). Gus and Bev are in.
## 2026-12-28 (11 pm) - Claude (Opus 5.6): the soul fight has a clean screen, soul flames and lessons that pause, on main, behind `soulDemo`
- **His words:** "way messy, too much stuff". Gone: the cross, the words, the big L1 + R1. Left: three abilities with his soul flames; Nell and Wick with their health and a flame in their own color that fills = the ultimate; his own health, thin. Only during a fight.
- **Soul flames** (were gems): Late Cut 1, Breaker 2, Hanging Blades 3. A fourth one floats in the arena after the crabs. The two dear ones hit harder.
- **Lessons:** Nell tells four short tips, the game stands still, each waits until he has done it. **Orders:** up attack, down help, left get back, potion right; his line stands on the screen until he has a voice.
- **New for the demo too:** Controls in the pause menu (js/ui/controlsPage.js, `evershore` and `soulDemo`).
- **Corrected by the owner: not every soul is someone who drowned.** Story document and docs/SOUL_DEMO.md.
- **Checked:** tools/souls/rules.mjs, check.mjs, bot.mjs (88 to 96 s a fight, before 75 to 86), pretend controller, `?evershore` starts, plain game unchanged. **Not checked:** a real controller, real FPS, a person.
- **Next:** his answers. Then his voice for the orders, a short scene for one ultimate. **Souls aren't in the Evershore demo itself yet,** only in the arena.
## 2026-12-28 (10:45 pm) - Claude (Opus 5.6): his 8 small pieces stand in Hoist, on main, ON in the demo (`hoistPieces`)
- **New:** ChatGPT's wheel, rope basket, three stalls and flower tubs in place of the stand-ins, 14 MB down to 1. Base stands, Turn goes around with the street, the crew walks right behind the handles. The loud blue and the reds of the stalls sit closer to the village. docs/HOIST.md, "His small pieces". Back: `&old=hoistPieces`.
- **Checked:** tools/open/hoistPieces.mjs (240 pushes and jumps against stalls, tubs and wheel, nobody inside or stuck; street up and down), tools/check-town.mjs, the demo with a new hero from the pier until Tess has told about Hank. Market: 256 drawings instead of 252, 2% more triangles.
- **Not checked:** real FPS (his number), the Keep and the way home (nothing changed there), the separate copy.
- **Weak:** one walks through the wheel's handles; Patty's window boxes are still cubes.
- **Found, not mine:** opening the Bag builds 4 effects in play (`built.mjs`), with and without the pieces. Written on the board for the Still water chat.
- **Next:** he walks through the town (docs/TEST_LINKS.md). After the demo: his Tavern, General Store and Forge.

## 2026-12-28 (night) - Claude (Opus 5.6): cliffs with real shape, and the new Keep's halls dressed, on main, both off (`softCliffs`, `keepDress`)
- **New:** the pieces of cliff of Halfstorm, Hoist and the Dandledown sculpted anew, with new paint and softer feet (docs/SOFT_CLIFFS.md). The Keep's halls: lit windows, puddles, kelp, coral, chests, one big thing for each hall (docs/NEWKEEP.md, "The halls dressed"). Enemies, bosses and doors untouched.
- **Checked by script:** the whole demo with both on, both bosses, to the thank-you. Halfstorm's roads and jumps. Built too late 0 in all four places. Rock in his body in 161 pictures of the push test (385 before), camera 163 (182 before). Keep: both walks, no holes.
- **Cost:** Halfstorm about 5 to 15% more triangles, Keep middle 489,000, most 717,000. **Not checked:** a person playing, real FPS, a controller.
- **Older, not mine:** tools/deep/after.mjs stops at the Tollkeeper's door, also without these switches (the door opens with the button now).
- **Weak:** the Keep's shaft, stairs and passages are as bare as before. In the push test he hung in the air 5 times out of 902 (2 before).
- **Next:** his answers (top of docs/TEST_LINKS.md). The hero's new look comes from another chat.

## 2026-12-28 (10:30 pm) - Claude (Opus 5.6): the title's menu is locked until the loading screen is gone, on main, live
- **He said** one can already pick a name while it loads. Keys and the controller reached the menu behind the screen; mashing them even made a hero and started the game. **Now** both are stopped until the screen has faded (`locked()` in js/ui/loading.js, js/controls/padRun.js). A key held from before does nothing. It loads as early as before.
- **Checked:** tools/open/loadlock.mjs on the demo and the normal title, with "Click to begin" too, naming a hero afterwards. The old version fails it. **Not checked:** a real controller, the co-op lobby (it is left out of the lock).

## 2026-12-28 (10 pm) - Claude (Opus 5.6): the Still water menus are ON in the demo and in `nearAll`, on main, live
- **His go, Dec 28, 9:46 pm.** The demo (`?evershore`): `newScreens`, `stillWater`, `lowBlade`, `freeSounds` (`ASKED` in js/data/evershore.js). `nearAll`: `stillWater`, which brings `newScreens`. The plain game is unchanged. One off again: `&old=stillWater`.
- **Mended:** the story line in the corner stood on the coins and the closing button of the Bag, it hides while the Bag is open (css/newBag.css).
- **Checked:** the demo with a new hero up to the pier, Continue, Bag open and closed; a `nearAll` link; the plain game. No errors.
- **Not checked:** the whole demo played through with it, a real controller, real FPS, how the sounds sound.
- **Next:** the flat weapons are done (entry below), then the other menus in the same look.

## 2026-12-28 (late night) - Claude (Opus 5.6): the free sounds are ON for everybody, and the grotto's water has a new sound
- **`freeSounds` is on by his word,** in the normal game and in the demo. Back: `&old=freeSounds`, or one word in js/data/newLooks.js. He hasn't said yet which ones he likes.
- **The grotto's water** "sounded like an alien spaceship going bloop": it was the bubbles. Now only rushing noise (js/land/newvale/fallNoise.js). No ElevenLabs for this: he saves his credits for the voices of the opening island.
- **Checked:** nothing in the water beeps (tools/open/fallsound.mjs), steps on time with Warrior and Mage, a round through fight, coins, Bag and door, built too late 0, no errors. **Not checked:** by ear.
## 2026-12-28 (late night) - Claude (Opus 5.6): no more flat weapon in the Still water Bag, on main, live in the demo and `nearAll`
- **Changed:** the big weapon and the card of one he points at start with the pool of light, then the real weapon fades in. Carried weapons load during play. docs/NEW_SCREENS.md, "No flat weapon".
- **For everybody:** a weapon file that failed to load is asked for again next time (`loadWeaponModel`, js/weapons.js).
- **Checked:** tools/screens/stillReal.mjs (new, Warrior and Rogue), still.mjs, bag.mjs: all right.
- **Not checked:** real FPS, a slow line, Firefox and Safari.
- **Open:** the Rogue's two big weapons stay flat pictures the whole time, as before.

## 2026-12-28 (night) - Claude (Opus 5.6): button signs one can read, and a new screen for the soul fight, on main
- **New, live for everybody with a controller:** big clear signs in the whole game, PlayStation or Xbox by the controller's name, or chosen in Settings. js/ui/padIcons.js, the font is made again. The old ones were black because they shared one paint id.
- **New, behind `soulDemo`:** the screen has the shape of the controller, plain words under each ability, bright or dim, a big L1 + R1, a lesson of five steps that can be skipped. docs/SOUL_DEMO.md, "His second playtest". The fight is untouched.
- **Also mended:** with the new camera and a controller, the list under Settings, Controls showed the old game's buttons. The signs on the skill buttons (`newScreens`) are bigger.
- **Checked** with a pretend DualSense and a pretend Xbox controller, looked at the pictures: arena, Settings, the board, the Dandledown. tools/souls/check.mjs and rules.mjs, tools/pad/rules.mjs: all right.
- **Not checked:** a real controller, a person, real FPS, adblock.mjs (its module is missing).
- **Weak:** on a small window the words get small, and a big enemy can stand behind the panels.
- **Next:** his answers (top of docs/TEST_LINKS.md), then step 2 of the soul fight.

## 2026-12-28 (night) - Claude (Opus 5.6): the owner's button signs and the Still water Bag, on main, off (`stillWater`)
- **New:** his Moonwater signs wherever a button is shown (fight screen, menus, inside sentences), for a PlayStation controller only; the others keep the drawings, Settings can choose. Signs nobody sculpted (sticks, Share, Options, mouse, keys) made to match. The Bag as his Look 1: dark water, the hero mirrored in it, one big turning weapon, everything in a pool of its color, coin and sockets. No Pets page. docs/NEW_SCREENS.md, "Still water".
- **Unchanged:** the Bag's rules, and everything with the switch off (tools/screens/bag.mjs all right).
- **Checked:** the new tools/screens/still.mjs with the Warrior and the Rogue: mouse, drag, two pretend controllers, four window shapes, words up to 200%. `?evershore&new=stillWater` starts without errors.
- **Not checked:** a real controller, real FPS, Firefox and Safari, the demo played through with it, adblock.mjs (its module is missing).
- **Waiting:** soul ring, lost soul and both drops are ready but unused until the Soul Chart is built. Settings, pause, map, title and shops still look the old way.
- **Next:** his answers (top of docs/TEST_LINKS.md). Then the Soul Chart, or the other menus.

## 2026-12-28 (evening) - Claude (Opus 5.6): the grotto's pool no longer looks like a way in, on main (inside `newBellwake`, off)
- **He said** the grotto is beautiful, but it looks like one can go into the water. **Now:** a hedge of mushrooms where the hero is stopped (knee high in front of the falls, taller at the sides), tall ones in the gap on the right, the bank behind the pool filled, a deep blue pool, thicker falls and a broad one behind the stairs. Where he can walk hasn't changed.
- **Checked:** tools/open/grotto.mjs, new in it: along the pool, and pushed at the water from 15 spots. Camera never inside anything, no errors. By the pool about a fifth more to draw, elsewhere about 6%. **Not checked:** real FPS.

## 2026-12-28 (night) - Claude (Opus 5.6): the two free animation libraries are saved, no game file changed
- **New:** 84 moves for people (Quaternius, CC0, sent by the owner) on the branch `originals`, folder moves/, with a list by name. docs/PACKS.md says how to get them.
- **Not done:** no move is carried over to a character yet. Nobody has seen the zombie walk on the Captain's crew.
- **Next:** the owner's fixes for the attack on the village, once he says go.

## 2026-12-28 (evening) - Claude (Opus 5.6): the demo is one game, pier to thank-you, on main, off (`evershore`)
- **New:** `?evershore`, with saved heroes of its own. Pier, attack, Hoist, the new Keep, the big gate, Hank, the thank-you. Closing the browser and coming back works in every place. docs/EVERSHORE.md.
- **Also:** jumping in Hoist mended (and nobody dies in the harbor), boss doors and the secrets' chests with the button, a sandbar as the short way home, its own level curve, an Evershore logo in the old letters.
- **Checked by script** (tools/evershore/path.mjs): the whole path with a new saved hero, both bosses, a new browser at every stop. A level 1 bot reached level 4 in 6 minutes, never fell. The old test links and the normal title open as before.
- **With a make-believe controller** the same path, down to the thank-you screen. **Not checked:** a person playing, real FPS, a real controller, sound by ear, adblock.mjs (its module is missing).
- **Claude's picks:** a new hero starts with one ability and gets the others at levels 2, 3 and 4. No name typed = Traveler. The Keep fills up again once one has left by the big gate.
- **Next:** "What is left" in docs/EVERSHORE.md.

## 2026-12-28 (midday) - Claude (Opus 5.6): the attack on Halfstorm's village and the Drowned Captain's crew, on main, off (`villageRaid`)
- **New:** four raiders (repainted, Cook's elbows and Harpooner's face, hair and carry mended, new clips, own brains, a harpoon that flies on its rope), the beach pieces, the attack from start to end, the street that folds down. docs/RAIDERS.md, docs/NEWBELLWAKE.md "The attack on the village".
- **Claude's picks:** the film begins under water; Tess is pulled down by her own net; the street folds INTO the village (its paving looks outward), so there is a cut with walls and a shut door behind the gate, and four cottages of the empty shell are gone (only with the switch).
- **Checked by script:** whole fights won, losing Tess, the hero falling, 102 tries to get stuck: none, late builds 0 after one fix, no errors. A bot needs 2:15 to 2:25, a person probably 3 to 4 minutes. 400 XP.
- **Drawing at its fullest:** 0.85 to 1.2 million triangles and 270 to 395 drawings, the beach today 0.66 to 1.03 million and 190 to 300.
- **Not checked:** a person playing, real FPS, a controller, sound by ear, other heroes, adblock.mjs (its module is missing). Two players: the switch is off there.
- **Weak:** the villagers are stand-ins (7.5). Lines and voices are missing on purpose.
- **Next:** his answers (top of docs/TEST_LINKS.md), then Tess's words together with him.

## 2026-12-28 - Claude (Opus 5.6): free recorded sounds by Kenney, on main, off (`freeSounds`)
- **New:** 67 short recordings (183 KB, CC0) for the hero's steps on five floors, hit, critical, block, swing, dodge, jump, two landings, coins, picking up, gear, house doors and all menus. The old sounds stay as the backup: `sfx('hitNew|hit')`. docs/FREE_SOUNDS.md.
- **Checked:** loudness of each against the old one, every step within 17 ms of the foot touching the ground (Warrior, Halfstorm), no steps in the air, never the same take twice, crowd limit, every button of free-sounds-test.html on a phone-sized screen, a scripted walk (tools/free-sounds/game.mjs), built too late 0, adblock clean, nothing downloaded with the switch off.
- **Not checked:** nobody has LISTENED to anything. Safari and Firefox, a controller, two players, heroes other than the Warrior.
- **Louder than before on purpose:** swing, jump, picking up, gear and clicks were under the music.
- **Needs owner review, older bugs found on the way, not touched:** 1. On Hoist every jump stops the game (`wall?.blocked is not a function`, js/openCamera/jump.js:72; js/zones/hoist.js line 9 gives `H.rocks` without `blocked` and `nudge`). 2. js/openCamera/fight.js:59 plays hitHeavy with `pitch: 1.28`, which js/audio.js reads as "vary by 128%", so light hits come out at a random speed.
- **Next:** his answers (top of docs/TEST_LINKS.md).

## 2026-12-28 (early morning) - Claude (Opus 5.6): Nell has her real body and her wave, on main, off (`soulDemo`)
- **New:** the owner's Meshy model on the heroes' skeleton, an oar cut from his picture, the wave cape, her powers tied to it, a new portrait. js/soulDemo/ soulBody, soulPaint, nellWave, strokes; js/data/soulBodies.js. Read docs/SOUL_DEMO.md, "Nell's own body". Wick's body goes in the same way.
- **Unchanged:** damage, timing, buttons, rings, his swings and dodge, the camera, the enemies.
- **Checked:** tools/souls/ rules, check, bot, cost, and the new nell.mjs (wrists, grip, fading, Low wave, warnings on top), built too late 0. Drawing at most 392k triangles and 200 drawings (before: 327k and 197). Files 2.1 MB. **Not checked:** a person, real FPS, a real controller, adblock.mjs (its module is missing).
- **Weak:** her hair is one short piece (8 of 10). Wick looks like a ghost beside her now. The Bag in the middle of a fight builds 6 shadow paints (5 before).
- **Next:** his answers (top of docs/TEST_LINKS.md). Then step 2 of the soul fight, or Wick's body.

## 2026-12-27 (late night) - Claude (Opus 5.6): the village Hoist, people for every town, fame, on main, off (`hoist`)
- **New:** Halfstorm's village as its own zone, 24 people with a day of their own who react to you, the evening after the beach fight, four side quests, a store that buys and sells. **For every land:** docs/TOWNS.md (people) and docs/FAME.md (what the world says about you). The place: docs/HOIST.md.
- **Claude's picks, he may change them:** the name, all names, the quests' words, a day of 18 minutes, prices. Trudy's scene is his, word for word.
- **Checked:** every story played by a script in the browser up to an ending (all endings by the rule checker), talking with the use button, the jetty, tavern, store, built too late 0, no errors; Halfstorm, the Dandledown, the test tavern and Applebell load without the switch as before. **Not checked:** a person, real FPS, a controller, other heroes, two players, adblock.mjs (its module is missing).
- **Weak:** stand-in bodies, no voices, the trees Gus cuts still stand, only test heroes can walk in so far.
- **Next:** his answers (top of docs/TEST_LINKS.md).

## 2026-12-27 (night) - Claude (Opus 5.6): Halfstorm after the owner's first walk, on main
- **New in every land:** a level over every enemy (js/marks/levels.js, only with the camera behind the hero), ordinary enemies die as smoke, all treasure chests walnut and brass (js/data/chest.js).
- **On Halfstorm** (`newBellwake`): boss seals smaller, closer and no longer covered by clouds; the claw pops up over whoever jumps out of hiding; Brasscap's Long Rumble; cliff pieces have sides, turf on their ledges has blades; the pond on top is open; flowers outside a cave are there before one steps out; the chest behind the water stands on its stone; 29 camps instead of 21. Details: "After his walk" in docs/NEWBELLWAKE.md.
- **Checked:** every new pack in a fight, Long Rumble standing, dodging and running, newvale.mjs, check-marks.mjs, built too late 0, pictures of every fix, Dandledown, old Bellwake and Keep load. **Not checked:** a person, real FPS, a controller, two players.
- **Weak:** not every one of the 594 pieces of cliff was looked at. About 7 to 12% more triangles near a wall.
- **Next:** his walk (docs/TEST_LINKS.md, on top).

## 2026-12-27 (late night) - Claude (Opus 5.6): the grotto on Halfstorm, new mushrooms and a waterfall, on main (inside `newBellwake`, off)
- **New:** five giant mushrooms as a staircase, water from the rock over all of them into the pool, two veils beside it, five kinds of real mushrooms instead of the crystal caps, mushrooms that wake near the hero, spores, colored light, water sound. The tunnel is darker. docs/NEWBELLWAKE.md, "The grotto".
- **Files:** the grotto left caves.glb and has its own grotto.glb. The long cave and the hollow are the same bytes as before and the same pictures, dot for dot. The back wall got a tall bay for the water, the rest of the cave's shape is unchanged. One line in solid.js keeps the camera out of the tall mushrooms. The picture's contact shade rests in the grotto (it drew ghost edges through the water).
- **Checked:** tools/open/grotto.mjs (walk in, out and round, camera never inside anything, all 4,828 standing spots free, sound), built too late 0, no errors. **Not checked:** a person, real FPS, the sound by ear, adblock.mjs (its module is missing).
- **Weak:** by the pool a picture costs about a third more here without a graphics card. Close to the wall the camera comes near the hero, as before.
- **Next:** his walk (top of docs/TEST_LINKS.md).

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

