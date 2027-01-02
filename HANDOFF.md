# Handoff

**Read the newest 3 entries, not more.** Older: `grep -n -i "<topic>" docs/archive/HANDOFF.md | cut -c1-300`. A new entry goes on top, at most 1,500 characters.

## 2027-01-02 (morning) - Claude (Opus 5.6): trips no longer leave the old island in memory (a fix, no switch)
- **The owner, 8:56 am:** go. `location.assign` kept every old island alive in Chrome's back/forward cache.
- **Changed:** every trip is `location.replace` now: js/travel.js (js/town/town.js goes through it), js/menus.js, js/game/coopGame.js, js/land/fireisland/lifts.js, js/evershore/ending.js, js/demo/coopButtons.js, js/coop/lobby.js. The level editor and test tools keep `location.href`.
- **New:** tools/speed/trips.mjs, the cache ON. Before: 3063 -> 4493 MB after one trip, out of memory on the second. After: Halfstorm 3739, 3729, 3209 MB over six trips.
- **Checked by script:** gold and place after each trip, pause -> title -> Continue, all fire island lifts and tunnels, two players Applebell -> Keep -> Applebell.
- **Back button:** leaves the game for the page before it. Forward wakes the game as it was.
- **Not checked:** a person, a real graphics card, the thank-you page's button, the two-player lobby's buttons.
- **Next:** nothing open.

## 2027-01-02 (night) - Claude (Opus 5.6): the night list, eight jobs, all ON in the demo
- **The owner, Jan 1, 11:07 pm:** his go for the whole list, no questions, safest option, write it down.
- **ON:** the three days in one go (`dayTwo`, `dayThree`) and the far dock; Nell's living face and her meeting with big people (`nellFace`, `townTalk`); Hoist's quest talks with big people (`townTalk`); Tess's new body (`newTess`); Nolan's flying crescent and bigger spin (`flySlash`).
- **New:** js/evershore/dayTwo/, dayThree/farDock.js, js/talk/stage/town.js and textMouth.js, tools/blender-heroes/facekit/ (docs/FACEKIT.md), tools/atelier/packs/tess.py, js/fx/flySlashFx.js, js/data/flySlash.js.
- **Checked by script:** the whole demo from New Hero to the thank-you, once with the keys, once with a controller, each part closed and continued: nothing was stuck, no errors (day one once more, `dayOne.mjs`; `threeDays.mjs`; `path.mjs`: they hand their saves on now). Nolan is put near each place, the long walks across Halfstorm were not walked.
- **Not checked:** a person, real FPS, sounds by ear, two players.
- **Chosen without asking:** the slash's hits are `heavy` now, so normal enemies flinch for a moment; the spin's hits grew with its light; in co-op the slash is the old one; Halfstorm's other talks stay small.
- **Next:** his notes (docs/TO_CHECK.md part 1). Then: recorded voices for the far dock, faces for Hoist's other people, the other lands' talks.

## 2027-01-01 (night) - Claude (Opus 5.6): the big raider has a back that bends (`haulerBack`, ON), and carries Tess (`haulerCarry`, OFF, the owner looks first)
- **The owner, 10:30 pm:** go. Re-rig in Blender, his Mutant motions, the lift by hand, its own link before it replaces the rope.
- **New:** crew/hauler3.glb, films/motions/tess_carried.glb, js/land/newvale/raid/carry.js, carry-test.html, js/motionsTest/carry.js, tools/atelier/raiders/hauler3.py, hauler_moves.py, hauler_carry.py, hauler_lib.py, tools/open/haulerCarry.mjs, carryPage.mjs.
- **Shared files touched:** js/land/foes/ (valeBodies, raiderBrains, mould, `pace` in foes.js), js/data/raiders.js, js/data/land/newvale/raid.js, raid/index.js and catch.js, .gitignore (`*.fbx`).
- **Checked by script:** the whole attack won; losing Tess and starting again; the rope version on the new rig; the Hauler in the Keep; built too late 0. By eye: every new move. **Not checked:** a person, real FPS, sounds, two players, the ad blocker list.
- **Weak:** he roars with his mouth shut; from straight behind one sees only her feet.
- **Next:** his yes or no to `haulerCarry`. Yes: true in js/data/newLooks.js, his line in docs/TO_CHECK.md moves to part 1.

## 2027-01-01 (11:15 pm) - Claude (Opus 5.6): Button Island's creatures move, a test page only
- **The owner, 10:53 pm:** go for the plan (save ChatGPT's five creatures, mend, bones and moves, dog and cat friendly, the other three with a fight of their own, a test page).
- **New:** js/packs/buttonCreatures.js, js/packs/creatures/ (5 files), js/packs/buttonCreaturesPage.js, js/data/buttonCreatures.js, button-creatures-test.html, assets/models/packs/people/buttoncreatures*, tools/atelier/packs/buttoncreatures.py + .mjs, tools/open/buttonCreatures.mjs, docs/BUTTONCREATURES.md. Originals: branch `originals`, buttonisland/creatures/.
- **No shared file and no file of the game touched.**
- **Checked by script:** no foot slides, the snake keeps its length and its track, all 36 pins fly and come home, the Snarl catches who stands still, three minutes of running about, no errors. **Not checked:** a person, a controller, real FPS.
- **Scores:** cat, dog, hedgehog, snake 9, the Snarl 9 (8.7 close up). **Weak:** corners on ears and paws from a meter away, no sounds.
- **Next:** the island itself. With it, health and brains for hedgehog, snake and Snarl (js/land/foes/).

## 2027-01-01 (night) - Claude (Opus 5.6): Nolan looks about 26 (`olderNolan`, ON)
- **The owner, 9:37 pm:** go. The voice stays, his new model looked too young for it.
- **New:** tools/blender-heroes/rig/nolan3.py, assets/models/hero_nolan3* (clean-shaven) and hero_nolan3s* (stubble up into his sideburns, `nolanStubble`, ON, his pick at 10:04 pm), `nolan3` in js/data/faces.js. faces-test.html shows both and the one before.
- **Files touched:** one line in js/models.js, two switches in js/data/newLooks.js, js/faceTest/index.js, `ADD=` in tools/heroes/nolan-face.mjs.
- **Checked by script:** blinking, shut eyes, recorded lines, hair and collar in every move, pink hair. Beside Nell and Minnow: 9, stubble 8.8. **Not checked:** a person, real FPS, the big people in day one and three.
- **Next:** nothing open. docs/NOLAN.md "Older".
## 2027-01-01 (10 pm) - Claude (Opus 5.6): big people on the screen in day one and day three, two on one side (`bigTalk`, ON in the demo)
- **The owner, 7:56 pm:** go. Short lines while something is happening stay in the normal game (told to him before).
- **New:** js/talk/stage/follow.js (talks of the quests put their big people up by themselves), js/evershore/dayOne/big.js (the calm pictures), tools/evershore/dayOneTalks.mjs. js/talk/stage/index.js: one card a person, two on a side, Blue on a shoulder.
- **Shared files touched, a line or two each:** js/talk/window.js (`restand`, `far` may be a function), js/quests/world.js (`quests.big`), css/talk.css.
- **From the playtest chat's message:** Minnow never sits on the ground any more, Blue lands between her knees, the barrel talk begins where he stands.
- **Checked by script:** day one from New Hero to Halfstorm, every line word for word, closed and opened five times; day three with keys and controller; built too late 0; the old way still works. By eye: every line. **Not checked:** a person, real FPS, lips by ear.
- **Next, a new chat:** mouths for lines without a recording, then the quest talks, Hoist first. docs/NORTHLAND.md "The talking test".
## 2027-01-01 (9:30 pm) - Claude (Opus 5.6): Button Island's knitted land, a test page only
- **The owner, 8:55 pm:** go for the plan (save ChatGPT's kit, the wave like his picture with a back one can walk up and two giant pins, rounder braids, lace without a gap and around corners, a page to walk on).
- **New:** js/packs/buttonKnit.js, buttonKnitPage.js, js/data/buttonKnit.js, button-knit-test.html, assets/models/packs/village/buttonknit*, tools/atelier/packs/buttonknit.py + .mjs, tools/open/buttonKnit.mjs, docs/BUTTONKNIT.md. Originals: branch `originals`, buttonisland/knitwork/.
- **Shared files touched:** js/packs/buttonCastle.js, buttonForest.js, stage.js, a line each. Castle, harbor and forest pages open without errors. No file of the game touched.
- **Checked by script:** from the meadow up to the crest and back, along the edge, under the curl, sixty times seven minutes of running about without a wall, water or a fall, two cliffs meet, no errors. **Not checked:** a person, real FPS, a controller.
- **Score:** 9. **Weak:** corners on the biggest strands from very near, no sounds.
- **Next:** the island itself: villagers, houses, forest, castle, harbor and land are ready.

## 2027-01-01 (night) - Claude (Opus 5.6): the second batch of Mixamo motions, ON in Hoist (`moreMotions`)
- **The owner, 6:16 pm:** go. 31 files, 20 new motions (the rest were repeats, or wait for the big raider).
- **New:** assets/films/motions/<name>_2.glb for every body, tools/open/moreMotions.mjs. Two hand poses (hold, point). The tool makes both files of a body by itself now (docs/MOTIONS.md "The second batch").
- **Shared files touched:** js/town/ (bodies, poses, seating, errands, react, town), js/packs/people.js (a skirt turns with a dancer's hips and follows a back kick), js/packs/motions.js, js/quests/world.js (one line: `wants`), js/data/town/hoist.js (bar stools look into the room, Patty a step back, a place to lean).
- **Checked by script:** every seat at 10 and 20 o'clock, built too late 0, ad blockers good, no errors; talking, turning, laughing, waving, drinking, the bar, the dance by eye. **Not checked:** a person, real FPS.
- **Score, Claude's own:** 8.8. **Weak:** docs/POLISH_LIST.md "Motions of the townspeople".
- **Next, in a chat of its own: the big raider (Hauler).** Re-rig in Blender (his back is one bone), three Mutant motions, Walking = he carries somebody, Being Carried = Tess. He needs to attach those five .fbx files. The bending down to lift her is ours to make. The owner sees it before it replaces the rope.

## 2027-01-01 (9 pm) - Claude (Opus 5.6): the view after a dash, and no more clipping into trees, ON in every land
- **The owner, 7:16 pm:** go for both. The rest of the crab fight untouched.
- **New:** js/openCamera/aside.js (the view swings aside when he dashed past somebody big who covers him; his hand always wins), js/openCamera/aroundTrunks.js (the camera slides around a trunk), js/data/land/newvale/trunk.js (one rule for the wood, roots too: picture, feet, jumps, wide bodies, camera), tools/open/aside.mjs, tools/open/trunks.mjs.
- **Shared files touched, a line or two each:** js/openCamera/index.js, rig.js, jump.js, clean.js, js/land/heights.js (`edge` of a solid), js/game/enemyUpdate.js (`keepOff`), js/land/newvale/solid.js, crown.js, forest.js, the zones homeIsland, newBellwake, hoist. No switch.
- **Checked by script:** docs/ROCKCRAB.md "After his third playtest"; no place, camp or road cut off on Nolan's island, Hoist or Halfstorm; five zones load without errors. **Built too late: 0.** **Not checked:** a person, a controller, real FPS; 14 of Halfstorm's 436 trees walked into, the rest follow the same rule.
- **Next:** his answers (top of docs/TEST_LINKS.md).

## 2027-01-01 (8 pm) - Claude (Opus 5.6): the recorded motions on the people outside Hoist (`townMotions`, ON)
- **The owner, 3:31 pm:** go for the plan; this part waited for the motions chat.
- **Done:** Bev, Curt and Gus on Halfstorm, the five helpers on the gate (pairs take turns talking), Hank sits on a crate in his cell and gets up when Nolan is 6.5 m away. One can talk to him once he stands.
- **Files:** js/data/town/halfstorm.js, js/data/townMotions.js, js/land/newvale/raid/village.js, js/tessSword/hank.js, js/data/tessSword.js, js/runs/deep/rules.js (the crate is solid). Check: tools/open/outsideHoist.mjs.
- **Checked by script:** pictures of each, the village attack up to Tess being dragged, nothing built late on Halfstorm; in the Keep one thing, which was there before. **Not checked:** a person, real FPS, co-op, the attack to its end.

## 2027-01-01 (night) - Claude (Opus 5.6): the button harbor, a test page only
- **The owner, 7:26 pm:** go for the plan (save ChatGPT's harbor kit, sail across the ship, rounder hull, dock without squares, full stall, moving crane, a page to walk on).
- **New:** js/packs/buttonHarbor.js, stitchSea.js, buttonHarborPage.js, js/data/buttonHarbor.js, button-harbor-test.html, assets/models/packs/village/buttonharbor*, tools/atelier/packs/buttonharbor.py + .mjs, tools/open/buttonHarbor.mjs, docs/BUTTONHARBOR.md. Originals: branch `originals`, buttonisland/harbor/.
- **Shared file touched:** js/packs/buttonCastle.js (`loadKit`, so another kit can use its paint). The castle's page checked again: as before. No file of the game touched.
- **Checked by script:** pier, boardwalk, stalls, onto the ship, to the helmsman and back, five minutes of running without water or walls, the crane never jumps, no errors. **Not checked:** a person, real FPS, a controller.
- **Score:** 9, the crane 8.5. **Weak:** no sounds, the camera can look through a sail, the page is heavy (up to 1.1 million triangles).
- **The owner, 8:13 pm: yes, locked in.** Only his FPS number is missing.
- **Next:** the island itself: villagers, houses, forest, castle and harbor are ready.

## 2027-01-01 (8:30 pm) - Claude (Opus 5.6): playtest day 1, part 2, four fixes, ON
- **The owner, 7:47 pm,** six notes; 7:57 pm: go, without the talks (the big talks chat has them).
- **Whole game, no switch:** no bubble around the hero in talks, scenes and doors any more, only when he gets back up (`st.safeShown`, js/game/statuses.js). Grass follows the camera that is drawn, not the one behind it (js/land/views.js).
- **Day one:** the camera after the look screen looks at him and the lighthouse from the front (morning.js). The wave pulls the crabs out to sea (shore.js `carry`).
- **Left to the big talks chat, on the board:** her neck in the half-lying pose, Blue's place on her lap.
- **Checked by script:** the whole day from New Hero to Halfstorm, OK; built too late 0; picture still, grass still; no bubble in a talk, one after getting up; all crabs gone under. **Not checked:** a person, a real controller, real FPS.
- **Next:** his answers (top of docs/TEST_LINKS.md).

## 2027-01-01 (7:45 pm) - Claude (Opus 5.6): a test, big people on the screen while they talk (`bigTalk`, OFF, the owner picks)
- **New:** js/talk/stage/ (index.js, bodies.js), js/data/talkStage.js. Only Wendell's arrival on day three: https://mordis524-ctrl.github.io/tidefall/?play&zone=homeIsland&lvl=1&evershore&new=dayThree,bigTalk&day3=night
- **Shared files touched, a line or two each:** js/graphics/post.js (`over`), js/talk/window.js (`far`), css/talk.css, js/looks/face.js (`always`), js/packs/people.js (a mouth that follows a number), js/evershore/crabFight/kid.js (Minnow stands still when he does).
- **Fixed:** Wendell's boat no longer spins before it lands, the glass in the sand has its necklace size with a small glint.
- **Score:** 8.5, looked at picture after picture. Weak points, and what he wants later: docs/NORTHLAND.md "The talking test".
- **Not checked:** a person, real FPS, lips against sound by ear.
- **Next:** he picks. Yes = day one, day two and the rest of day three get it, one entry a scene. Then tell the board.

## 2027-01-01 (late evening) - Claude (Opus 5.6): day one after the owner's playtest, ON (`threeDays`)
- **The owner, 5:51 pm:** 23 notes; 6:09 pm: go, his fish, yes to Nolan's new line. **6:55 pm: how the talks look is paused until he picks (talking test chat).** That part was finished already, works, and stays as it is.
- **New:** js/evershore/dayOne/grip.js, assets/models/blender/northland/dayfish.glb, tools/atelier/northland/day_fish.py, sound `blueAlarm`, three voice files. All points: docs/NORTHLAND.md "After his playtest".
- **Shared files touched:** js/looks/longCloth.js (a log under the skirt, a fresh start after a cut), js/opening/trail.js (`clear`), js/audio.js, js/data/sounds.js. valeBodies.js is the crab fight chat's version.
- **Checked by script:** the whole day on the merged game, closing and opening five times, every line word for word; new: she never turns while she lies or sits, no head bent too far; the crab's jerks 24 before, 0 now; nothing built late. By eye: every scene from close up. **Not checked:** a person, a controller (right stick on the look screen), real FPS, sounds and the new line by ear, the ad blocker list (can't be fetched here).
- **Next:** his pick. Nothing new on the island before it.

## 2027-01-01 (6:50 pm) - Claude (Opus 5.6): the crab fight after his second playtest, and no more shaking animals in any land
- **The owner, 6:17 pm:** go for all three: one butterfly, no shaking bodies, no "Fight him again".
- **Whole game, ON, no switch:** bodies with clips of their own (js/land/foes/valeBodies.js) had a wrong clock, legs that were swung twice, and a tremble before a blow. All three gone. The wrong clock also sat in Meadowback, Tiptoe, Downspout, Stack and Blowball (`b.beats()` in js/dungeons/checkBodies.js).
- **Crab fight (own link only):** the secret butterfly never comes to Nolan's island any more (js/game/bagScreen.js), the button at the raft is gone.
- **New:** tools/open/shake.mjs measures whether bodies shake, in the crab fight or on Halfstorm, after as many minutes of play as you like.
- **Checked by script:** jerks while walking 1,043 before, 0 now; after ten real minutes 1,516 before, 0 now; Halfstorm's six kinds 0; the whole fight won by the bot; one butterfly in 20 starts of 20; day one's crab fight and the demo start without errors. **Built too late: 1,** as before. **Not checked:** a person, a controller, real FPS, two players.
- **Next:** his answers (top of docs/TEST_LINKS.md). Day two hooks the fight in, the files are free.

## 2027-01-01 (evening) - Claude (Opus 5.6): day three on Nolan's island, done, OFF until day two is built (`dayThree`)
- **The owner, 4:35 pm:** go. His script word for word, his recorded voices, no acted scenes, recorded motions only.
- **New:** js/evershore/dayThree/, js/data/dayThree/, js/looks/necklace.js, js/data/necklace.js, css/dayThree.css, tools/evershore/dayThree.mjs and dayThreePlay.mjs. All about it: docs/NORTHLAND.md "Day three".
- **Shared files touched, one line each, all behind the switch:** js/land/northland/index.js and camp.js, js/data/land/northland/camp.js, js/zones/homeIsland.js, js/land/newvale/index.js, js/game/start.js (the necklace), js/data/newLooks.js.
- **Checked by script:** from the title to the pier with a saved hero, half with the keys, half with a controller, browser closed once; every scene looked at in motion; built too late 0; day one without the switch. **Not checked:** a person, real FPS, two players.
- **Scores:** 8.5 to 9 (list in the notes).
- **Next:** day two around the crab fight, then join the three: docs/NORTHLAND.md "Joining the three days". Scene 8 on the pier waits for its recordings.

## 2027-01-01 (evening) - Claude (Opus 5.6): the water menus, ON (`waterMenus`)
- **The owner, 4:42 pm:** go. Title, pause, settings on water, no boxes; ripple on moving, splash on choosing; mouse, keys, controller; the old menus stay.
- **New:** js/menuWater/ (8 files), js/data/menuLooks.js, css/menuWater.css, assets/art/menus/ (6 pictures), assets/art/logo-water*.svg, tools/atelier/title/logoWater.py, tools/menuWater/check.mjs, docs/WATER_MENUS.md.
- **Shared files touched:** js/menus.js, js/game/start.js (two lines in the frame), js/ui/tideGlass.js, js/controls/padMenu.js (`tfNext`: a window that knows its own lines), js/data/controller.js (L1 R1 = pages in Settings), index.html (loading logo).
- **Score:** 9, my own. **Checked by script:** every button and setting, arrow keys, pretend controller, giving a button a new place, 5 window sizes, text at 200%, nothing built late when the water opens, a land without a picture, quit to title, the old menus. **Not checked:** a person, a real controller, real FPS, two players (built in, never run), ad blocker list (can't be fetched here).
- **Left out:** Old Wendell's boat and the big lighthouse of the old title; he knows.
- **6:15 pm, the owner:** "Yes, turn them on. They look beautiful." On in the game and the demo, before: `&old=waterMenus`.
- **Next:** his FPS. Then sounds (ui/water-menus/JOB.md "Later").

## 2027-01-01 (5:28 pm) - Claude (Opus 5.6): the crab fight after the owner's playtest, and two things for the whole game
- **The owner, 4:47 pm:** go for all six.
- **Whole game, ON:** a blue arrow over whoever he locks on to (`lockArrow`, js/screens/lockArrow.js; the turning ring on the ground is gone with it, sea green means safe). Crowds no longer shake, and a turn to strike that somebody can't use goes to the next one (`room()` in js/openCamera/fight.js, `SPREAD`, one line in js/land/foes/foes.js).
- **Crab fight (own link only):** new: guide.js (the butterfly shows the way), throw.js (Minnow's rocks). The big one walks off through the raft into the sea. New dodge sign, the goal stays at the top. docs/ROCKCRAB.md "After his playtest".
- **Mended on the way:** js/land/tunnels.js stopped the game when somebody without a height of his own walked into a cave mouth.
- **Checked by script:** jerks per crab and second 20 before, 0 now; thieves on Halfstorm the same as before; the whole fight won by the bot; the end, the throw and the arrow by eye; ad blockers good. **Built too late: 1** (a MeshBasicMaterial in the first pictures), it was there before. **Not checked:** a person, a controller, real FPS, two players.
- **Next:** his answers (top of docs/TEST_LINKS.md).

## 2027-01-01 (night) - Claude (Opus 5.6): the button castle and the giant zipper, a test page only
- **The owner, 6:34 pm: yes, for sure.** About 120 FPS, door and zipper stay as they are. Maybe bigger once the island stands (docs/BUTTONCASTLE.md).
- **The owner, 5:15 pm:** go for the plan (save ChatGPT's castle kit, mend it, more towers, zipper door, gate, giant zipper, a page to walk on).
- **New:** js/packs/buttonCastle.js, giantZip.js, buttonCastlePage.js, js/data/buttonCastle.js, button-castle-test.html, assets/models/packs/village/buttoncastle*, tools/atelier/packs/buttoncastle.py + .mjs, tools/open/buttonCastle.mjs, docs/BUTTONCASTLE.md. Originals: branch `originals`, buttonisland/castle/.
- **Shared files touched:** js/packs/zipDoor.js (takes measures for another door), js/packs/zipSound.js (`deep`). The houses' page checked again: as before. No file of the game touched.
- **Checked by script:** over the bridge, into the hall, through the gate, around the yard, under the bridge, five minutes of running without getting into a wall, camera never in a tower, zipper opens and shuts, no errors. **Not checked:** a person, real FPS, a controller, the noises.
- **Score:** castle 9, giant zipper 8.5. **Weak:** no rooms, no waterfall yet.
- **Next:** his answers (docs/TEST_LINKS.md). Then the island itself.

## 2027-01-01 (6:00 pm) - Claude (Opus 5.6): the Mixamo motions on everybody in Hoist, ON (`townMotions`)
- **The owner, 3:28 pm:** go. Every humanoid gets them from now on.
- **New:** js/data/townMotions.js, boneNames.js, js/packs/motions.js, js/town/seating.js, errands.js, assets/films/motions/ townsman, townswoman, wendell, minnow_more.glb, tools/films/ names.py, villager.py, seats.py, motions_check.py, tools/open/villagersMoves.mjs.
- **Shared files touched:** js/packs/people.js (clips, skirt when she bends), js/town/bodies.js, poses.js, town.js, js/quests/world.js (`rising`, `detour`), js/looks/handPose.js, minnowBody.js.
- **Score, Claude's own:** 8.7 from the playing distance. No second scorer.
- **Checked by script:** hands against legs and skirt, every seat, a whole evening with people coming and going home, talks with all, built late 0, no errors in Hoist, Halfstorm and the demo. **Not checked:** a person, real FPS (the bodies cost 0.2 ms as before).
- **Found:** tools/check-town.mjs stops in the store rules (`pouch`), before this work too.
- **Weak:** docs/POLISH_LIST.md, docs/MOTIONS.md "Weak spots". **Next:** his look; a second talking motion.

## 2027-01-01 (5:30 pm) - Claude (Opus 5.6): day one on Nolan's island, built again from zero, ON in the demo (`threeDays`)
- **The owner, 3:24 pm:** go. His script word for word, his recorded voices, no acted scenes. The old day one and both fishing films are deleted.
- **New:** js/evershore/dayOne/ (most files), wreck.glb, minnow.glb (two motions), tools/evershore/voices.py, tools/atelier/northland/day_wreck.py. All about it: docs/NORTHLAND.md "Day one".
- **Shared files touched:** js/talk/window.js (`wait` and `cue` on a line), js/quests/recorded.js, js/quests/world.js, js/looks/face.js (`.talk = [open, shape]`), js/looks/minnowBody.js (`learn`), js/evershore/home.js (the boat waits for the end of the day), js/house/. New switch `wendellBrings`, off.
- **Checked by script:** the whole day with both answers, every line once and word for word, losing the fight, closing and opening five times, on to Halfstorm, heads never jump, built too late 0, ad blockers. By eye: every scene in rows of pictures. **Not checked:** a person, a controller in the talks, real FPS, the sound by ear.
- **Score:** 8.5. **Weak:** docs/POLISH_LIST.md.
- **Next:** his playtest. Day two around the crab fight is free.

## 2027-01-01 (evening) - Claude (Opus 5.6): the forest of Button Island, a test page only
- **The owner, 4:43 pm:** go for the plan (save ChatGPT's forest kit, mend all 8 pieces, a test forest to walk through).
- **New:** js/packs/buttonForest.js and buttonForestPage.js, js/data/buttonForest.js, button-forest-test.html, assets/models/packs/village/buttonforest*, tools/atelier/packs/buttonforest.py + .mjs, tools/open/buttonForest.mjs, docs/BUTTONFOREST.md. No file of the game touched. Originals: branch `originals`, buttonisland/forest/.
- **Mended:** new treetops (knitted cushion with lace hanging over it, they were flat umbrellas), round cords, crosses on the braid, moss without patches. 30 MB became 1.2 MB.
- **Checked by script:** nothing solid on the path, treetops 6.9 m over it, three minutes of running without getting into a trunk, no errors. **Not checked:** a person, real FPS, a controller.
- **Score:** 9, the moss 8.5. **Weak:** no seeing through trees, the camera can get into a mushroom.
- **Next:** his answers (docs/TEST_LINKS.md). Then the island itself.

## 2027-01-01 (4:15 pm) - Claude (Opus 5.6): Nolan sits on the benches, Nell sits for real on her rowboat (`benchSit`, ON)
- **The owner, 3:31 pm:** go for the plan (the people the motions chat left out).
- **New:** js/looks/sitMotion.js (sitting on a seat of any height), js/town/benches.js, tools/open/benches.mjs, tools/open/nellSits.mjs. **Changed:** js/town/town.js, js/heroModel.js (`over`: a motion laid over everything he does), js/soulDemo/soulBody.js, js/nellCall/index.js and spirit.js, js/data/nellCall.js.
- **Found on the way:** Nell floated in front of her boat, she sat on air. Now 25 cm farther back, on the planks.
- **Checked by script:** all six benches from the front, five of six from behind, day and night, Nell sitting and getting up, built late 0 in Hoist. Pictures: 9 both. **Not checked:** a person, real FPS, co-op, the ad blocker list (its package isn't here).
- **Next:** once the motions chat says done: Bev, Curt, Gus, Tess, the helpers on the gate, Hank in his cell.

## 2027-01-01 (evening) - Claude (Opus 5.6): Orison flies over Halfstorm, ON (`newOrison`)
- **The owner, 2:50 pm:** go for the whole job, on in the game and the demo when he is finished.
- **New:** assets/models/blender/newvale/orison.glb, js/land/newvale/orison.js, js/data/land/newvale/orison.js, tools/atelier/orison/, tools/open/orison.mjs. All about him: docs/NEWBELLWAKE.md "Orison".
- **Shared files touched:** js/land/newvale/sky.js (`giant`: here, far or null), shade.js (`tfGiant`), arrival.js (`time`), js/land/bloom/shade.js (three uniforms), js/land/hoist/index.js, js/land/northland/index.js.
- **Score:** 9 from the ground (my own, no second scorer).
- **Checked by script:** his whole round against everything that stands there, the first look, pictures from pier, beach, meadow, shelf and from beside him, built too late 0, home island without him, old Bellwake, Hoist, demo starts. **Not checked:** real FPS (his shadow is worked out for every dot of the ground), a person, two players.
- **Weak:** trees and people stay bright in his shadow. He doesn't blink. From the shelf trees often hide him.
- **Next:** his answers (top of docs/TEST_LINKS.md).

## 2027-01-01 (6 pm) - Claude (Opus 5.6): the crab fight for day two on Nolan's island, its own link only (`rockCrab`)
- **The owner, 3:21 pm:** go for the plan (raft beach before sunrise, small crabs down the hill, dodge sign, Minnow close behind, big crab ends on the raft). Day one's files not touched.
- **New:** js/evershore/crabFight/ (7 files), js/boss/rockCrab.js, js/data/rockCrab.js, css/crabFight.css, tools/open/crabFight.mjs. docs/ROCKCRAB.md is new.
- **Shared files touched, a line or two each, all behind the switch:** js/land/northland/index.js and pieces.js, js/data/land/northland/camp.js, js/land/foes/foes.js and valeBodies.js, js/data/blows.js, enemies.js, bossSigns.js, js/fx/bossSigns.js (picture 5).
- **Score:** 9. **Checked by script:** the whole way to the end, losing, all moves, both films, built too late 0, day one and Halfstorm load as before. **Not checked:** a person, a controller, real FPS, the sounds. Ad blocker check not run (its lists can't be fetched here).
- **Link:** https://mordis524-ctrl.github.io/tidefall/?play&zone=homeIsland&lvl=1&evershore&new=rockCrab&fps
- **Next:** his answers (top of docs/TEST_LINKS.md). Whoever builds day two: "For whoever builds day two around it" in docs/ROCKCRAB.md.

## 2027-01-01 (evening) - Claude (Opus 5.6): Nolan's face, and mouths that follow the recorded lines (`nolanFace`, ON)
- **The owner, 3:30 pm:** go. Same bones and code as Minnow's face: eyes, lids, brows, mouth with teeth, moods, new mood `worried`. Chin and jaw hang on his head, the warp is gone.
- **New:** tools/blender-heroes/rig/nolan2_face.py, tools/voices/lips.py, js/data/lips.js, `.say()` and `.hush()` in js/looks/face.js, faces-test.html, assets/audio/voices/threeDays/ (64 files), tools/heroes/nolan-face.mjs. His body without the face: hero_nolan2_plain.glb.
- **Checked by script:** blinks, shuts and opens his eyes, mouth stops with the line, hair and collar in every fight move as before, built too late 0 in the demo, test page plays both voices. **Not checked:** a person, real FPS, two players, his face in the day one scenes (that chat connects it).
- **Score:** 9 close up beside Nell and Minnow.
- **Next:** day one chat plays its lines with `.say`. Day two and three are free, except the rock crab fight.

## 2027-01-01 (3:50 pm) - Claude (Opus 5.6): our own hands on the motions, kneeling mended, all of it on the new Nolan
- **The owner, 1:03 pm:** go. Recorded fingers out, our poses in, set with the Grip Editor and true to anatomy; no clipping when she kneels; LookAround out.
- **New:** js/data/handPoses.js, js/looks/handPose.js, "Empty hands" in js/gripEditor.js, tools/films/hands.py, tools/films/moves.glb, assets/films/motions/nolan.glb. Nothing in the game plays the motions.
- **Found on the way:** in Talk and WalkBack Nell's whole hands were inside her thighs. Mended with the same tool.
- **Checked by script:** both people, all clips: hands and arms against legs, joins 0 mm, page and tool bend fingers the same. Close pictures of both. Grip Editor: poses, limits, weapon comes back. **Not checked:** a person, other bodies, inside the game.
- **Weak:** open eyes in Sleep, hand in hair and cheek there (7 of 10).
- **3:27 pm, he looked:** "all really good", ready to move on. Nolan's face warps a little when his head turns far: limit and cause in docs/MOTIONS.md.
- **Next:** the motions for townspeople (his yes, 3:02 pm), then Minnow.

## 2027-01-01 (3:30 pm) - Claude (Opus 5.6), planning chat: the owner's yes list, the new Minnow is ON (`newMinnow`)
- **The owner, 3:02 pm:** "a yes to all". All answers in one place: message board, docs/ONE_WORLD.md.
- **Code:** `newMinnow` true in js/data/newLooks.js and `ASKED` (js/data/evershore.js). `&old=newMinnow` gives the old one, `?castShow` keeps the old one on purpose. Nothing else was changed.
- **Checked by script:** the switch in six kinds of links, the demo's title loads with no errors, day one on the island with her up to the morning (pictures; the script ran out of time before its last lines). **Not checked:** a person, real FPS.
- **Decided, not built:** Mixamo motions for townspeople, the fire island's two crafts. **Waits for his demo playtest:** potions at boss phases.
- **Next:** the three days, in the order on the message board.

## 2027-01-01 (3:05 pm) - Claude (Opus 5.6): zipper doors for the button houses, still a test page only
- **The owner, 2:58 and 3:00 pm:** the oval door reads wrong. A zipper from the bottom up that opens like a tent, they can go in, a zipper noise. Go.
- **New:** js/packs/zipDoor.js, js/packs/zipSound.js, `ZIP` in js/data/buttonHouses.js. **Changed:** js/packs/buttonHouses.js, buttonHousePage.js, tools/atelier/packs/buttonhouses.py + .mjs, the kit's three files. Both old doors are out.
- **Checked by script:** three minutes of villagers going home and coming out, nobody walks through a shut door, walls as before, pictures of every step by day and night. The noise is only measured, not heard. **Not checked:** a person, real FPS.
- **3:16 pm, his go:** he likes doors and noise ("absolutely fantastic", "sounds great"). The button on the zipper hangs down now instead of flipping up.
- **Open:** the hero can't go in, that needs real rooms (docs/BUTTONHOUSES.md "For the hero later").

## 2027-01-01 (2:50 pm) - Claude (Opus 5.6): the button houses, mixed by the game, a test page only
- **The owner, 2:41 pm:** go (mend, make light, colors without Santa hats, mixer, walls, glowing windows, one test page).
- **New:** button-houses-test.html, js/packs/buttonHouses.js + buttonHousePage.js, js/data/buttonHouses.js, tools/atelier/packs/buttonhouses.py + .mjs, tools/open/buttonHouses.mjs, docs/BUTTONHOUSES.md. Three files in assets/models/packs/village/. Nothing in the game was changed.
- **Originals:** branch `originals`, buttonisland/houses/.
- **Checked by script:** 600 mixed houses (door below, no Santa hat, no twins next door), walls from every side, a minute of villagers walking, pictures by day, at night, near, far and from behind. **Not checked:** a person, a hero running into the walls, real FPS.
- **Weak:** nobody can go in, the widest house is 5.9 m.
- **Next:** his answers (top of docs/TEST_LINKS.md). Then the ground, paths and trees of the island from ChatGPT, in small jobs.

## 2027-01-01 (afternoon) - Claude (Opus 5.6): the new Minnow, on main, OFF (`newMinnow`)
- **The owner, 12:58 pm:** go for the plan: rig her in Blender, how she moves matters most, switched off until he says yes, old Minnow stays, no scenes.
- **New:** assets/models/minnow2.glb, js/looks/minnowBody.js, longCloth.js (long skirt, hair, bow), face.js (blinks, looks, talks), their numbers in js/data/, tools/blender-heroes/minnow/, rig/minnow.py, docs/MINNOW.md.
- **Shared files touched:** js/models.js (`longCloth`, `face`), js/looks/dye.js (a zone also takes '#rrggbb'), js/looks/castPaint.js (two meshes may share one paint), js/land/hoist/index.js (test row), rig/glb.py (a second mesh on the same bones).
- **Score:** playing camera 9, face to face 8.5, beside Nell and the new Nolan in Hoist. No Meshy credits.
- **Checked by script:** legs, skirt and hair measured in 88 pictures (docs/MINNOW.md), all seven motions, colors, bracelet off and on, the old fire scene with her, built late 0 in Hoist and 3 with the test row (the Bag), ad blockers, demo loads. Day one on the island with her, by script up to the morning after. **Not checked:** a person, a controller, real FPS.
- **Next:** his answers (top of docs/TEST_LINKS.md). On his yes: `newMinnow: true`.

## 2027-01-01 (afternoon) - Claude (Opus 5.6): Old Wendell has his own body, ON since 1:48 pm (`newWendell`)
- **The owner, 12:59 pm:** go for the plan: mend his Meshy model, rig it in Blender, put him in Hoist switched off, score him beside Nolan and Nell.
- **New:** assets/models/packs/people/wendell.glb, tools/atelier/packs/wendell.py and wendell_paint.py, tools/open/wendell.mjs, `?wendellShow`. Original on `originals`, people/wendell/. What was mended, how he is recolored: docs/PACKS.md "Old Wendell".
- **Shared files touched:** js/packs/people.js (`rope`: ends of a belt swing, only for a body with the bone x_rope), js/town/bodies.js and js/data/packPeople.js (`WAITING`: one person gets a new body behind his own switch).
- **Score:** 9 from the playing distance, 8.7 face to face. **Checked by script:** standing, talking, waving, walking, sitting at the bar, blinking, mouth, built.mjs 0 as on main. **Not checked:** a person, a controller, real FPS.
- **The owner, 1:48 pm:** turned on. **New rule, his words:** finished things go on right away, he checks afterwards. AGENTS.md "Always true", the list is docs/TO_CHECK.md. Before: `&old=newWendell`.
- **Not touched:** his stand-ins on the boat trip, in the three days and in Redmoon.

## 2027-01-01 (1:30 pm) - Claude (Opus 5.6): the new Nolan's hair mended, live
- **The owner, 1:05 pm:** blocky spot, dye in the wrong place and cut out of another. **Cause:** a box around his face and a flat line at his neck had been cut out of the hair map.
- **Now:** hair is found by color and by hanging together, no boxes: bangs, neck and streak all take dye; brows, ears and collar don't. Raised strands gone (they looked like a headband), the streak is painted in three pointed locks, the bun is repainted. Skeleton and clips unchanged.
- **Made with:** `originals` heroes/nolan/part2/hairfix.py, then tools/blender-heroes/rig/nolan2_hair.py. docs/NOLAN.md.
- **Checked by script:** pictures from 10 sides in 5 colors, the demo loads, nolan-check as good as before. **Not checked:** a person, real FPS.

## 2027-01-01 (1:30 pm) - Claude (Opus 5.6): the button villagers can walk, wave and talk, a test page only
- **The owner, 1:04 pm:** go (bones, lighter version, heights, no-cape option, mixer, one test link).
- **New:** button-villagers-test.html, js/packs/buttonFolk.js + buttonPage.js, js/data/buttonFolk.js, tools/atelier/packs/buttonfolk.py + .mjs, tools/open/buttonFolk.mjs, docs/BUTTONFOLK.md. Three files in assets/models/packs/people/. Nothing in the game was changed.
- **Originals:** branch `originals`, buttonisland/villagers/.
- **Checked by script:** feet don't slide or sink, no twins in thirty villages of 40, every button of the page, ad blockers, pictures in Hoist beside Nolan and Nell. **Not checked:** a person, real FPS.
- **Weak:** they can't hold things or sit yet.
- **Next:** his answers (top of docs/TEST_LINKS.md). Then hats, aprons and scarves from ChatGPT, or the island itself.

## 2027-01-01 (1 pm) - Claude (Opus 5.6): the new Nolan is ON (`newNolan`), in the demo and wherever Nolan plays
- **The owner, 12:56 and 12:58 pm:** "he looks significantly better", "Turn Nolan on."
- **Off again:** `&old=newNolan`. Lands without Nolan keep their hero. `?sturdyShow` still shows the old body.
- **Checked by script:** demo on Halfstorm and in Hoist loads him, Applebell loads as before, no errors. **Not checked:** a person playing, a controller, real FPS.
- **Next:** he judges Nolan, Nell and the new Minnow side by side once she is done. Still open: back of the head close up (8), film face before `threeDays`.

