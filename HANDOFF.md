# Handoff

**Read the newest 3 entries, not more.** Older: `grep -n -i "<topic>" docs/archive/HANDOFF.md | cut -c1-300`. A new entry goes on top, at most 1,500 characters.

## 2026-12-29 (evening) - Claude (Opus 5.6): Nolan's room in the broken lighthouse, on main, off (`lightRoom`)
- **New:** ChatGPT's room (9 of 10) behind the real door, one walks in. The door stands open while he is outside and shuts behind him. The room lies under the platform with the lamp, the stair above works as before. docs/NORTHLAND.md, "The room".
- **Changed on his file:** 11.6 MB to 2.2 MB, 114 pieces drawn as 2, walls a little narrower at the top so they stay in the tower, 12 scratched days became 62. Original on `originals`, startisland/room/.
- **Shared files touched:** js/land/tunnels.js (`more`), js/data/houses.js (`round`, `here`), js/house/indoors.js (`around`). Nothing changes where a land doesn't use them.
- **Checked by script:** in and out, 160 runs and jumps, camera all the way around, stair and lamp, also with `cleanFalls` and `nolan`; the island's own walking test without the switch; built too late 4, the Bag's, as before; no errors.
- **Not checked:** a person, a controller, real FPS.
- **Next:** his walk (top of docs/TEST_LINKS.md). Then the rest of step 2, the beauty outside.

## 2026-12-29 (evening) - Claude (Opus 5.6): the Hauler's new body, on main, ON (`newHauler`, his go)
- **New:** ChatGPT's second Hauler in place of the first, in the village attack and the new Keep. Own skeleton with fingers, coat tails and shoulders, all twelve moves carried over, the slam now reaches the ground. 51 MB to 0.9 MB, about 15,000 triangles (the first had 9,800). docs/RAIDERS.md. Back: `&old=newHauler`. Original on `originals`, raiders/Hauler_v2.glb.
- **Checked:** pictures of his moves, both places load him without errors, the rope scene up to Tess on the wall.
- **Not checked:** real FPS, a whole fight against him in the Keep, the dragging after the rope scene.
- **Weak:** Cook, Harpooner and Table Boy look plainer beside him now.
- **Next:** his answers (top of docs/TEST_LINKS.md).

## 2026-12-29 (late afternoon) - Claude (Opus 5.6): the new Captain's own fight, on main, still off (`newCaptain`)
- **New attacks** (js/boss/captainOwn.js, numbers js/data/captainOwn.js): Tablecloth Pull, Chain Swing, Silverware, Lights Out (second half), The Thirty (at half health). Gone: spin, leap, crew, ghost ship. Swing, smash and throw kept, with new motion.
- **Giant half-melted candles** instead of the pillars: you hide behind them, his chain snags on them, his own swing cuts them down.
- **New end:** he kneels, his thirty guests come at last and drink to him. His free hand can't bend more than 48 degrees any more, in no clip. His entrance is untouched (poses compared by script).
- **As hard as before:** pretend player, old attacks 87 to 98 s, new ones 86 to 103 s, all won. Nothing is built in the fight.
- **Not checked:** a person, a controller, real FPS. Two players and the high camera keep the old attacks.
- **Next:** his test, one link for each attack (docs/TEST_LINKS.md).
## 2026-12-29 (late afternoon) - Claude (Opus 5.6): the attack dash with a hidden lock, still off (`dashHit`)
- **His test:** he hardly noticed the dash, also against real creatures. Measured: only 11% of blows began with one.
- **New:** he always has somebody in mind, unseen: whoever the stick points at, else the one he is hitting, else the nearest, also behind him. His own lock on wins. The dash begins from a shorter way, glides into the swing without a halt, its golden shadows stay longer. Six straw figures in a ring at -8, 88 (only with the switch).
- **Measured with a make-believe player at five camps:** 22% of blows begin with a dash, blows that land 76% -> 91%. `node tools/open/dashFight.mjs`. Rules: `node tools/open/dashHit.mjs`, all right.
- **Where:** `nextOne`, `rushOn` in js/openCamera/fight.js, numbers `DASHHIT`, look `hitGhost`, `hitWide` in js/data/quickDodge.js.
- **Not checked:** a person, a controller, real FPS, bosses.
- **Second version, 4:20 pm, switch `dashAim`** (turns `dashHit` on): the stick decides more exactly than distance. He compares both (docs/TEST_LINKS.md); he likes `dashHit` ("feels much better"). The loser goes out.
- **Next:** his test. If on for everybody: enemies may need a little more health, since more blows land.
## 2026-12-29 (evening) - Claude (Opus 5.6): Nolan holds his sword, no more echo, Mistralune's belly
- **His go.** The sword hold on main, off (`swordHold`): his hand closes around every handle, a fighting stance while enemies are near, a calm one without. docs/NOLAN.md, "How he holds a sword".
- **Live for everybody:** the echo around whoever stands close to the camera is gone (`noEcho`, js/graphics/post.js: the contact shade was measured for the old high camera; before: `&old=noEcho`). The lumps under Mistralune's belly are gone, in both bodies (source/mistralune_belly.py).
- **Hiccups of new swords:** already fixed by the sword test chat. Checked with Nolan and the new hold: 14 weapons in a row, 1 built late, in the Bag, none in play.
- **Checked by script:** 21 weapons, every finger touches the handle; stances, hits, run, dodge, jump, abilities no more jerky than before; hair and collar as before; echo compared on the beach before and after; built too late 4, the Bag's, as before; no errors.
- **Not checked:** a person, a controller, real FPS, two players, two weapons at once.
- **Next:** his test (top of docs/TEST_LINKS.md). Later: dyes for pants and boots, his idea of calling Mistralune "Mr. Lou", the sword on his back while exploring (Claude's idea).
## 2026-12-29 (afternoon) - Claude (Opus 5.6): Hoist after the owner's second walk, on main, live in the demo
- **His list, all in:** baskets end at open windows, the hillside in the west is solid with a hidden hollow and a chest behind it, docks one can walk on, the water just stops him, no launch at the red rope, doors open outside and shut once he is in. docs/HOIST.md, "After his second walk".
- **Shared files changed:** js/openCamera/jump.js (`LIFT` for every land; `brink`, `bar` only where a land has them), js/land/heights.js (`dock`), js/game/heroMoves.js (`onDock`), js/house/doors.js, js/land/newvale/treasures.js (own list of chests).
- **Checked by script:** hoistWalls by day and night (about 1,300 runs and jumps), hoistDoors, hoistBaskets, built too late 4, all from the Bag, as before.
- **Not checked:** a person, a controller, real FPS.
- **Next:** his walk (docs/TEST_LINKS.md). Later: tunnels under the village.
## 2026-12-29 (evening) - Claude (Opus 5.6): both forms of the rainbow portal boss, models only, on main
- **His go:** Job 1 of bosses/rainbow-unicorn/JOB.md (branch `originals`): light copies, bones, moves, test page. No fight, nothing in the game uses them yet.
- **In:** assets/models/blender/bosses/razzmatazz.glb (30,455 triangles and a gum bubble of its own, 2.9 MB) and unwrapped.glb (31,760, 3.6 MB). 70 bones, the same names in both, 16 loose wheels each, 11 moves each, the demon's jaw opens. Made in Blender, no Meshy credits.
- **Repaired:** pink specks gone, clean golden eyes, all rainbow on the demon burnt to ember, glow map, smoother gum and drips.
- **Page:** rainbow-boss-test.html, code js/boss/rainbow/testPage.js. How they were made: tools/atelier/rainbow/README.md.
- **Checked by script:** every move in pictures, every button, no errors, loops close, no skate under the floor.
- **Not checked:** a person, real FPS, the game's own light.
- **Weak:** the demon's left feeler is grown into his mane and moves less than the right one; his neck creases when the head tips over 70 degrees.
- **Next:** his look at the page, then Job 2 (fight, arena change) in a new chat. The prompt is at the end of JOB.md.
## 2026-12-29 (evening) - Claude (Opus 5.6): no more glitches after a jump (`cleanFalls`, off)
- **The landing at the lamp** was mended by the home island chat meanwhile, theirs is in. New: the island's walking test looks for a drawn floor under every spot of the lighthouse and jumps at its rails.
- **Jumps, in every land:** he no longer gets pulled to the next free spot. He steps aside, climbs up to .8 m, stands on rocks and walls, slides down steep ones, or falls clean. docs/OPEN_CAMERA.md, "Clean landings".
- **Checked by script:** 260 jumps at edges each on the home island, Halfstorm and the village: pulled 0 (before 170, 125, 166), forced 0. The new Keep: 200 jumps, 0, its falls test passes. Every way on the island on foot.
- **Not checked:** a person, a controller, real FPS, Redmoon. In the Dandledown only about 85 jumps, a title stopped the script.
- **Weak:** no dodge or abilities while standing on a rock; from a rock one may reach a ledge one couldn't before.
- **Next:** his test (top of docs/TEST_LINKS.md). Yes = `cleanFalls` into `nearAll` and `ASKED`. The island's beauty (step 2) is another chat's job.
## 2026-12-29 (late afternoon) - Claude (Opus 5.6): the demo after his playtest, six fixes, on main, live
- **His go: everything but combat.** The way into the village after the beach fight (line, star in the gate, also for a stuck save), the open ends of all three bridges, a lighter Bag, boss names from 55 m with skulls that stay by the head, no victory tune over a stoneword's own sound. docs/EVERSHORE.md, "After his playtest (Dec 29, midday)".
- **On since 3:33 pm, his yes:** Tess by the drawbridge (`tessAtGate`). A real demo is now meant for next week.
- **Checked by script:** the demo from the beach fight to Tess at the forge, no errors; a stuck save; all three bridges in pictures; Bag cards with four long texts at three word sizes; all five stonewords.
- **Not checked:** a person, a controller, real FPS.
- **Found, not fixed:** tools/screens/still.mjs says dragging the weapon in his hand into a full list doesn't take it off, also without this work. `hw.tess` contradicts the attack (coal bin).
- **Next:** his playtest. When combat is settled: a plain blow for Mistralune, Brasscap and every other boss without one.
## 2026-12-29 (afternoon) - Claude (Opus 5.6): more ruins on the home island, the landing at the lamp, on main, off (`homeIsland`)
- **His walk:** loves the look, wants a few more ruins, also out where it fell. At the top of the stair he stood in the air.
- **Done:** the landing is a straight strip now, as it is drawn (`side` in js/data/land/northland/tower.js; before, 43 of 1,728 measured spots had no floor, now 0). 6 more old walls, 4 curved pieces of tower, one a ring to walk through, 16 loose blocks (fallen.js in js/data/land/northland/ and js/land/northland/).
- **Checked by script:** every way on foot, 488 runs with and without a jump: nobody stuck; new stone solid everywhere at foot height; ten runs and jumps at the landing's rail; no errors; built too late 4, the Bag's, as before. Triangles at most 8% more in the views compared.
- **Not touched:** js/openCamera/jump.js. Whoever jumps onto a wall still slides off.
- **Not checked:** a person, a controller, real FPS.
- **Next:** his look, then step 2 of the island.
## 2026-12-29 (afternoon, 3) - Claude (Opus 5.6): his sword test: the hole in the hero, the hiccups, no pet food, the attack dash
- **The hole in him:** a shadow of the dodge stayed in the world, unseen, after every weapon change in the Bag, and cut him out of the picture near other figures. Fixed (js/fx/quickDodge.js `rest`). Before: 88 pieces left after 8 changes, now 0.
- **Hiccups of new weapons:** all weapons in the Bag are drawn once behind the loading screen (js/graphics/warmArms.js), the sword trail keeps its paint (js/fx/heavyTrail.js). 21 weapons in a row: built too late 47 before, now 5, none of them in play. Check: `node tools/speed/swaps.mjs`.
- **Pet food drops nowhere anymore** (js/data/fruitDrops.js). What a hero has can still be fed.
- **Attack dash,** switch `dashHit`, off: an attack at somebody up to 6.1 m away begins with a dash, 5 m at most (his word: not halfway across the screen). Same damage and swing time. Numbers `DASHHIT` in js/data/openCombat.js. Check: `node tools/open/dashHit.mjs`, 14 of 14.
- **Not checked:** a person, a controller, real FPS, a laptop. A weapon found in play is still built when he first puts it on. With the test Bag loading may take up to 9 s longer.
- **Found, not fixed:** tools/check-pass-10.mjs stops at its stage line, also without this work.
- **Next:** he compares with and without the dash (docs/TEST_LINKS.md). Not decided: stonewords out, spirits that wake something in a weapon instead.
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
