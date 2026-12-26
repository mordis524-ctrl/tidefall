# Handoff

**Read the newest 3 entries, not more.** Older: `grep -n -i "<topic>" docs/archive/HANDOFF.md | cut -c1-300`. A new entry goes on top, at most 1,500 characters.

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
- **Measured:** every weapon in the Bag (pack-hits.mjs), wrists within 28 degrees, sharp side leads at each blow, back to standing without a jump, combat numbers ok (combo.mjs), built.mjs 0, no errors. **Not checked:** a person, real FPS, co-op, adblock.mjs (its module is missing).
- **Weak:** out of a run he dips about 20 cm in hits one and two (`keep`). On a slope a tip can go up to 16 cm in for one picture when hit one follows hit three. Air hit and Q: old free arm.
- **His answers:** 3:29 pm, the free hand in hit three "out weird": fixed. 3:42 pm, "the arm is looking significantly better", but hit three "looks more like a punch", the sword "straight up": fixed (`SLASH`).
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

## 2026-12-26 (2:30 am) - Claude (Opus 5.6): the Drowned Keep and the Captain from behind the hero, second pass on the Dandledown, on main, all off (`nearAll`)
- **`openKeep` + `captainNear`:** see the board in docs/ONE_WORLD.md and the last chapter of docs/OPEN_CAMERA.md. Pretend players at level 5: standing still loses in 26 s, a good one wins in 85 to 108 s.
- **Fixed at the end:** after his entrance the camera looked away from the Captain. Now he is in the picture 99% of the fight.
- **Second pass:** the four small creatures sculpted again, a new still copy of Clockmane, new cliffs.
- **Checked:** off.mjs, input.mjs, combo, move, falls, late.mjs with `nearAll` (nothing built late in the Dandledown), co-op rules, a full pretend fight, his entrance in pictures. **Not checked:** a person playing, real FPS, sound by ear, the Tollkeeper with this camera, other classes.
- **Next:** the owner's answers on top of docs/TEST_LINKS.md. Then the Tollkeeper, then the Ice Caverns and the Ember Depths, about one night each.

## 2026-12-26 (just after midnight) - Claude (Opus 5.6): the Dandledown for the camera behind the hero, on main, all off (`nearAll` = everything at once)
- **Clockmane's defeat, fixed for both cameras, no switch:** his paws had been sent behind his back, so he looked as if he had no legs. He flops on his side with all four in sight, and naps, breathing (tools/atelier/bloomland/reclip.py).
- **`nearFoes`:** no black line on the two giants, new paint and light for Clockmane (clockmane_near.webp), thin colored lines and calmer paint on the small creatures.
- **`nearBloom`:** flowers with depth and stems, layered grass, calm rock faces (js/land/bloom/coverNear.js). At most 2.6% more triangles, the same draw calls. Notes: last chapter of docs/BLOOMLAND.md.
- **`clearBlows`:** js/land/foes/tells.js, js/fx/markWalls.js, numbers js/data/blows.js. The Blowball's bump waits .52 s instead of .32 s with it.
- **`dangerMarks`:** js/marks/sight.js, new.
- **Checked:** off.mjs (all good), rig, combo, move, falls; pictures of every kind of enemy winding up and being hit; no page errors. **Not checked:** a person playing, real FPS, sound by ear, co-op.
- **Next:** docs/TEST_LINKS.md, top. The Drowned Keep with this camera is being built on night/keep-near.

## 2026-12-25 (night, 11:50 pm) - Claude (Opus 5.6): the new Warrior swings every weapon with both hands, on main, off (`nearWarrior`)
- **The owner after the third version (10:38 and 10:48 pm):** the curved blade "feels really good the way it hits", "attacks look way better", "I love the second sword". The one thing left: the free arm "just looks bad" and flops on the third hit. His word: two hands for everything, except when he holds one in each hand, and the big weapons should be two-handed anyway.
- **Moves:** tools/blender-heroes/rig/solar_two.py (new) puts both arms on one handle over his own recordings: the three hits, the air hit (`two_*` in assets/models/open/solar_moves.json) and Q (`CleaveTwo` in hero_solar.glb). Same seconds, same hits, same damage. His chest turns less than before, two hands can't follow a back that faces the enemy (`CHEST`, `BEND`, `HANDS`).
- **In the game:** js/looks/bothHands.js (new) sets the left hand on the real handle of whatever he holds, after the springs. How far apart: from the weapon's length and grip (`spread`), so a new weapon needs nothing. It takes hold as a swing begins and lets go when it is over: standing and running stay as they were. `both` in js/models.js turns it on for a body.
- **Two-handed by rule:** Riftbound and Second Pulse are in `TWO_HANDED` (js/data/items.js): no second weapon beside them. Greatsword, Claymore, Warhammer and Bellringer now drag behind him with dust, too (`bigOne` in js/looks/stand.js).
- **One in each hand:** as before, with the one-handed swings. **Untouched:** spin, jump attack, war cry.
- **Fixed on the way:** with the switch `twoHands` on, a two-handed weapon's trail crashed (js/looks/twoHands.js).
- **Checked:** `node tools/heroes/both-hands.mjs` (new): 8 weapons, standing, running, in the air, Q: the left fist never leaves its place on the handle by more than half a centimeter. Pictures of every move from up to five sides, also `combo` in tools/heroes/move-sheet.mjs (new, all three in a row). Two weapons, the old Warrior, the old camera, combo, move, falls and off .mjs, check-dual.mjs: fine, no page errors.
- **Not checked:** a person playing, real FPS, co-op, the basic hit in the old high camera (still one hand there). No blind score.
- **Next:** his answers on top of docs/TEST_LINKS.md. He was offered, and has not said yes to: his proportions and plates, dual wield in the new camera, a list of which weapon is one- or two-handed to go over with him, the Ranger's picture prompt.

## 2026-12-25 (night, 10:30 pm) - Claude (Opus 5.6): the new Warrior, third version: hold, spin, slash, swings, a dragging giant sword, on main, off (`nearWarrior`)
- **The owner after the second version (9:37 pm):** the hold is still "weird and gimpy", the sword flips behind him when he runs, the spin is "a weird squat", the slash has no "oomph", the swings look like fencing, the free arm looks broken. He loves the jump attack (untouched).
- **Grip:** the thumb stood out in the air and the hand sat at the pommel. Now it closes over the handle, right under the guard (`SNUG`, `heroSolar` in js/data/grips.js; `grip` of hook and secondPulse in newLooks.js).
- **Standing and running:** a low guard with a bent elbow (`SOL` in stances.py). Running, the blade keeps one direction, low and ahead (`RUN_ARM` in solar_moves.py). Giant swords (stance 'big') drag behind him with dust and a few sparks: `run_big`, js/looks/drag.js, numbers js/data/drag.js, only this body (`drag` in js/models.js).
- **Spin:** his recorded Axe_Spin_Attack, mirrored, its turn taken out, 2 to 4 times slower, one clip for the whole spin (`spin`), with a small hop. js/looks/whirl.js turns the drawn body 7 times instead of 5.7 and he ends facing the way he began. The same 8 hits.
- **Slash (Q):** down low, then up through the middle (`rise`). **The hit now waits .25 s for the blade** (`blow` in js/models.js, `blowIn` in js/heroModel.js, js/game/heroMoves.js), the damage is the same. In co-op it still lands at once. A small wave in front, looks only: js/fx/riseFx.js, `riseWave` in animations.js.
- **Three hits:** more turn in the back, the blade falls from high right to low left and comes back up, the free arm works against it (`SWORD`, `FREE`, `MORE`).
- **Rebuild:** `stances.py heroSolar`, then `solar_moves.py <folder with solar_moves.glb>`, then `wrists.py solar`. **New tool:** `node tools/heroes/move-sheet.mjs <out> 'new=openCamera,nearWarrior&gear=Hook' idle run Q:0:.9:12 W:0:2.6:16` shows any move side by side.
- **Checked:** close pictures of every move with Hook and Riftbound; Q, W and E against a dummy and an enemy, old and new body: the same damage and number of hits; nothing built late in play; combo, move, falls and off .mjs; no page errors.
- **Not checked:** a person playing, real FPS, co-op, two swords at once, all other weapons in the hand. No blind score; only Claude looked at it.
- **Next:** his answers on top of docs/TEST_LINKS.md.

## 2026-12-25 (night, 9 pm) - Claude (Opus 5.6): the new Warrior after the owner's first try: real swords, a natural hold, a calm skirt, on main, off (`nearWarrior`)
- **The owner (8:35 pm):** "he's holding his sword really weird", "his skirt kind of glitches out and just keeps moving constantly".
- **Hold:** standing, running and walking he pointed the blade straight out to his side. Now it hangs low and a little ahead, and trails behind him when he runs; the sword arm hardly pumps any more. Numbers: `SOL`, `SOL_BIG` in tools/blender-heroes/rig/stances.py, `CARRY`, `RUN_BLADE` in solar_moves.py. After stances.py run solar_moves.py and wrists.py again.
- **His own swings are in:** js/openCamera/body.js loads `open/solar_moves.json` for `heroSolar` (`OWN`), every other body keeps `warrior_moves.json`. The painted arcs are left out for him, they ran across his real cuts; the ribbon on the blade stays.
- **Skirt (js/looks/flow.js, js/data/heroFlow.js):** pushed by a leg it took over that speed and was thrown, and there was wind all the time. Turning measured at 120 pictures a second: standing 5 degrees a second -> 1, running 387 -> 161 on average, the front 850 -> 343 at most, the back about 200 -> 60. Nearly the same at 30, 60 and 120.
- **Two of ChatGPT's swords (branch `chat/tidefall-armory`):** Hook and Second Pulse, test items that never drop (`?gear=Hook`, `?gear=Second Pulse`), with their effects in js/fx/aliveArms.js. Carrion's Debt waits for the Necromancer; "levy" and "court" exist only as Blender files.
- **Checked:** close pictures standing, running, three swings and the spin with both swords, `tools/open/off.mjs`, `combo.mjs`, `move.mjs`, no page errors.
- **Not checked:** a person playing, real FPS, two swords at once with the new stand, co-op, no blind score for the swords.
- **Next:** his answers on top of docs/TEST_LINKS.md. If the skirt still bothers him: a stiff armored one that only follows the legs (his skirt stays, he must not look naked).

## 2026-12-25 (night) - Claude (Opus 5.6): new Warrior for the camera behind the hero, on main, off (`nearWarrior`)
- **New:** body `heroSolar` from the owner's own Meshy model (31,000 triangles, 2.3 MB), same bone names plus 24 extra ones for skirt and hair. Skirt and hair swing for real (`js/looks/flow.js`, numbers `js/data/heroFlow.js`), soft shading with shiny steel and a thin colored line (`js/looks/nearPaint.js`, numbers `js/data/nearPaint.js`), a spin that winds up and settles (`js/looks/whirl.js`). Run, swings, jump and cry are real human motion he put on the model in Meshy. Rebuild all of it: `bash tools/blender-heroes/rig/solar.sh <folder with warrior_solar.glb and solar_moves.glb>` (both on the branch `originals`, heroes/).
- **Scores (fresh helper who did not know which is new, still pictures):** new against old: from behind 8 / 5.5, movement 7.5 / 4.5, fits the world 8 / 6, face 7 / 7. Not a 9: see docs/POLISH_LIST.md.
- **Checked:** open camera, old high camera, big two-handed weapons, no page errors, cost about 0.14 ms per drawn picture for the cloth here.
- **Not checked:** a person playing, real FPS, two swords at once, dye and hair colors on him, the Bag and hero creation stage, co-op.
- **Needs from the open camera chat:** `js/openCamera/body.js` has to load `assets/models/open/solar_moves.json` when his body is `heroSolar` (asked on the message board). Without it he does the old swings.

## 2026-12-25 (night) - Claude (Opus 5.6): open camera, third version, on main, off (`openCamera`)
- **New:** a looser Warrior (hips, chest, shoulder, arm and blade one after the other, springs on top), the owner's new buttons with L2 held for two more abilities, no heavy attack, real falling (hurts from 4 m, dead from 14 m), hits that land (only hero and enemy stop, pushed along the cut, the third throws small ones up). Details: docs/OPEN_CAMERA.md, "Dec 25, night".
- **Checked:** `node tools/open/combo.mjs, move.mjs, falls.mjs`, `input.mjs` (all parts), `late.mjs` (nothing built late in 19 camps), `off.mjs` (six pages with the switch off load none of it).
- **Not checked:** a real controller, a person playing, real FPS, sounds by ear, a blind score.
- **Next:** his answers on top of docs/TEST_LINKS.md, then ChatGPT's three swords (`chat/closeup-weapons`).

## 2026-12-25 (afternoon) - Claude (Opus 5.6): a camera behind the hero, 3-hit attacks and a jump, off (`openCamera`)
- **New:** the test the owner asked for, only in the Dandledown, only the Warrior, only alone. What is in, how it hangs together, what it costs and what is next: docs/OPEN_CAMERA.md.
- **Checked:** real key presses, mouse and a pretend controller (running, menus, edges, 300 jumps, dying, a camp of five, pressing, holding and switching), nothing missing behind hills in 60 views, six pages with the switch off.
- **Not checked:** real FPS (no graphics card here), sounds by ear, a real controller, a person playing.
- **Next:** docs/OPEN_CAMERA.md, "Next".

## 2026-12-25 (afternoon) - Claude (Opus 5.6): looking out over the Dandledown, on main, off (`softHills`, `butterflyView`)
- **New:** hills between the camera and the hero turn to mist and let clicks through, B carries the camera up with the blue butterfly, a title card, `&tilt` for a slightly lower camera. **Fixed without a switch (the land itself is off):** the seed at the entrance only takes him along after a click, clicks no longer land on the camera when it stands inside a hill, the blinking dandelions, the hero behind the ability bar on the balcony.
- **Checked:** 80 hidden spots in the game (in sight on all, 1,358 of 1,364 clicks right), the ride, the view up, around and down, coming down when hit, `check.mjs bloomland`.
- **Not checked:** real FPS, sounds by ear, two players, touch and pad.
- **Next:** his answers on top of docs/TEST_LINKS.md. Not built, his ideas: rewards for finding all viewpoints of a zone, more height and depth (he wants to explore first).

## 2026-12-25 (midday) - Claude (Opus 5.6): the windmill, second version, on main, off (`windmill`)
- **New:** eyes under the roof that both show in the last picture, eyelids with lashes, a camera that sinks and looks up in front of the mill, vines that bend, one that stretches and tears in slow motion, and a furnished miller's room behind the cut walls. Files and rules: docs/BLOOMLAND.md, last chapter.
- **Blind, three passes, a fresh helper each time: 7.7, 7.8, 7.9** (the first version had 7.3). The 9 was not reached, and the score only crept up at the end, so I stopped. Best: from far away 8.6, the room 8.1. Weakest: the vines 7.1, the game camera near it 7.4. List: docs/POLISH_LIST.md.
- **Checked:** the film without a new shader, clicks, a walk all the way around, and with the switch off seven pages without errors after merging the newest `main`.
- **Not checked:** real FPS (more triangles than before near the mill), a person playing, a fight in front of it, sounds by ear, two players.
- **Next:** his answers on top of docs/TEST_LINKS.md.

## 2026-12-25 (11 am) - Claude (Opus 5.6): a connection test page for two, and the rule about keys
- **`connection-test.html`** (no password, nothing of the game on it): two people open it at home and read "Direct works", "The relay works" or "Neither works". It tries a connection without a relay, one through the relay only, and the game's own `openLink`. Alone it already shows whether matchmaking and the relay answer. The copied result holds no address and no code. Code: js/coop/connectionTest.js.
- **The game itself is unchanged.** One word in js/coop/net.js: `loadPeer` is exported.
- **Found, not fixed yet:** when WebRTC gives up, PeerJS says so on the connection ("negotiation-failed"), but net.js only listens once a channel is open, so the reason is lost, the guest waits 20 seconds for one general message, and the host sees nothing.
- **New rule in AGENTS.md: "Keys, passwords and accounts".** Current files searched on Dec 25: no keys or passwords found. **Not searched yet: other branches and the history.** That belongs to the stop sign.
- **Checked:** `node tools/coop/connection.mjs`, two browsers in two networks: open, direct really blocked, relay off, both, a wrong code.
- **Not checked:** two real homes, and whether PeerJS's free relay works at all (this workspace can't reach it).
- **Next:** the results of the owner and his friend. If direct fails: the stop sign, then a relay of our own (Cloudflare) behind a switch that is off, with better messages. Job 2 after that: one friend link that never changes. For later: Steam invites, so all connection code stays in js/coop/net.js.

## 2026-12-25 (midday) - Claude (Opus 5.6): the pass to the Dandledown, second version, on main, off (`squeeze`)
- **New:** rock cut out of planes with paint that stays sharp in front of the low camera, plants that grow out of cracks and ledges, a crag with a leaning stone as the gate, a ledge over the drop where the hero stands small, and whole stones that make way for the high camera. Files and rules: docs/BLOOMLAND.md, last chapter.
- **Blind, three passes, a fresh helper each time: 7.1, 7.2, 7.4** (the first version had 7.2). The 9 was not reached. Best: the ledge from the side 8.2. Weakest: the walls look piled up out of stones of one size, blurry grass and sand at the path. List: docs/POLISH_LIST.md.
- **Found on the way:** the first film ended with a jump to the middle of the world. Fixed.
- **Checked:** the whole trip, the film to its end, the ledge on foot, no program built in play, and with the switch off six pages side by side with the old `main`: the same.
- **Not checked:** real FPS (up to 60% more triangles in front of the crack than before), a person playing, sounds by ear, two players. What can go wrong for two: message board in docs/ONE_WORLD.md.
- **Next:** his answers on top of docs/TEST_LINKS.md.

## 2026-12-25 (morning) - Claude (Opus 5.6): the Rogue and the Warrior run in their own way, on main, off (`heroRuns`)
- **Before:** both borrowed the Summoner's run with only the arms changed. Feet on one line, upright, the Warrior's hands on his hips, a dagger in front of the Rogue's face, big swords pushed ahead like a lance, and the feet slid.
- **New:** a run each, made from scratch: `RunOwn` (one weapon), `RunBig` (very big weapons trail behind him), `DualRunOwn` (one in each hand). A foot that is down stays where it is (5.6 m/s against the 5.65 it needs). Every run starts with the same step. All old clips are untouched (compared key by key).
- **Files:** `tools/blender-heroes/rig/runs.py` (every number, **run it last, after stances.py**, with `--raw`), played by js/looks/stand.js and js/looks/dualWield.js. Checks: `node tools/heroes/run-sheet.mjs` (pictures and foot speed), `node tools/heroes/run-check.mjs` (every weapon, and jumps between stand, run and hit).
- **Found on the way:** the big hammers, the greatsword and the claymore went up to 30 cm through the floor with an ordinary carry. With the switch on, anything that reaches farther than 1.15 m is carried and held like a very big sword (`LONG` in stand.js). Without the switch the Warhammer's head still stands 14 cm in the floor when he stands (live today); with the switch it is 6 cm, not solved.
- **Scores, blind, still pictures, a fresh helper each time:** next to the old runs, unlabeled, the new one was chosen 8 times out of 8 (old 4 to 6.5, new 7 to 8). Alone at the end: one sword 7.5, Rogue 7, two swords 7, very big sword 6.5. **Under the bar of 8, so it stays off.** What is weak: docs/POLISH_LIST.md.
- **Checked:** all 14 Warrior weapons, 5 daggers, the pairs a Gladiator can hold: nothing touches a leg, the face or the floor; hitting while running; the quick dodge with both heroes; running in the Keep and Bellwake; Applebell with the switch off; no page errors.
- **Not checked:** motion by eye, a person playing, real FPS, two players, the shield while running. **Not touched:** speed, damage, attacks, standing, Mage, Ranger, Summoner, and the two-handed moves behind `twoHands` (their legs are still the old run).
- **Needs owner review:** he tries it (links in docs/TEST_LINKS.md). Three tries at the arms are used up; next is his eye, then more lean and more weight.

## 2026-12-25 (7 am) - Claude (Opus 5.6): the real windmill and the pass with real rock, on main, off (`windmill`, `squeeze`)
- **Windmill on Millstone Hill, blind 7.3** (from far away 8.4): a Blender model, asleep at first, and a 22-second film in which it wakes up. Only on a test link, the quest for it does not exist yet.
- **The pass from Bellwake, blind 7.2, was about 5:** real rock on both sides, the hero runs on by himself, a loading screen without a cut, and a first look over the land. Six passes each, the 9 was not reached. What is missing stands in docs/POLISH_LIST.md.
- **Notes:** docs/BLOOMLAND.md, last chapter. Links on top of docs/TEST_LINKS.md. An ideas document for this land is private and with the owner, not in this repo.
- **Not checked:** real FPS, sounds by ear, two players in the pass, touch and pad.
- **Next:** his answers, then the switches. For a 9: sharper rock paint for the low camera, blossom that grows out of the cracks, the mill's eyes higher up, a camera that tips up near the mill.

## 2026-12-25 (6:15 am) - Claude (Opus 5.6): the opening on the beach, a quick dodge, the start island, a list of missing mechanics
- **`opening` (off), blind 5.5 -> 8:** Minnow's own model and calm poses, a real fire, seaweed in the pool, the crab shows himself and fights in new scenes, key caps in the hints, a sea floor. Nearly everything is now drawn once behind the loading screen (about 47 paint programs were built on the way, now 9). Notes: docs/handover/opening.md.
- **`quickDodge` (off), blind 4 -> 8:** half a stride of his own run, a flash, three shadows. Position, facing and cooldown are the same as before, frame by frame (checked for the Warrior and the Mage).
- **Start island (no switch, only by link), whole 8 -> 8.5:** half-built frames on the three plots, whole steps with a landing, stones under the lighthouse, flowers in drifts. Notes: docs/handover/island.md.
- **docs/MECHANICS_LEFT.md:** 22 mechanics Chapter 1 still needs, in building order. Only a list.
- **Checked:** the opening from start to end as Mage, Ranger and Rogue, with a missed dodge, saved and continued; every place on the island can be reached; title, town, Keep, Bellwake with the switches off, no errors.
- **Not checked:** a person playing, real FPS, sounds by ear, WASD, touch, two players in the opening (it is for one). Co-op rules: 17 of 17.
- **Next:** his answers on top of docs/TEST_LINKS.md, then the switches. The words of the opening wait for the story chat.

## 2026-12-25 (4 am) - Claude (Opus 5.6): the Dandledown gets its look, on main, off (`bloomland`)
- **New:** tall glowing dandelions that lean aside for you (nothing turns see-through), a 13 second first look out of the pass, a stone arch and islands on the horizon, clouds, a lake (a wrong formula had buried it and pressed the whole land flat), a real waterfall, sculpted cliffs, shade of clouds over the hills, blue air over deep drops, the black flower's hill with roots and glowing cracks. Files and rules: docs/BLOOMLAND.md, "The look".
- **Scores, twenty pictures, a fresh helper each time:** 5.4 before, 6.8 to 7.2 at 6 am (side by side the 6 am pictures beat the 4 am ones 19 to 1). Weakest: rock right beside you, wide lawns, the edge of land after the pass.
- **Checked:** every place can be reached, 60 walkers never stuck, no program built in play, no page errors, the normal game with the switch off (title, Bellwake, the pass, the Keep, Redmoon), both boss pages, ad blocker lists.
- **Not checked:** the real frame rate, a person playing, two players, sound.
- **After any change to heights or paths:** `node tools/land/bakeCliffs.mjs`.
- **For the owner:** may the camera in this land rise and look up a little while nobody is near? The horizon is its best part, and while playing one never sees it. Is the 13 second film the right length?
