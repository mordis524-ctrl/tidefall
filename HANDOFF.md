# Handoff

**Read the newest 3 entries, not more.** Older: `grep -n -i "<topic>" docs/archive/HANDOFF.md | cut -c1-300`. A new entry goes on top, at most 1,500 characters.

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
