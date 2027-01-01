# The demo: Evershore: Isles of Discovery (switch `evershore`, off for everybody)
Halfstorm in one piece, with a real saved hero: pier and opening, the island, the attack on the village, Hoist, the new Drowned Keep, home to Hank, a thank-you. Alone, only the Warrior. The owner's plan of Dec 28; the old `?demo` is not part of it.

**To play:** `?evershore` (title, New Hero). Its heroes have a drawer of their own (`tf_evershore_v1`), the full game's heroes are never touched. A switch more or less: `&new=` and `&old=` as always, they stay in the address on every road.

| What | Where |
|---|---|
| Every word and number, which switches it turns on (`IN`), the ones he was asked about, all on (`ASKED`) | js/data/evershore.js |
| The title stands in front of an empty shore, so it opens in seconds | js/evershore/titleZone.js, js/world.js |
| **Roads between the places:** `travel.road(zone, spot)` saves and leaves, `hero.arrive` = the spot he comes out at. Portals, boats and map travel are off (`isUnlocked`) | js/travel.js, js/evershore/stand.js |
| Closing the browser, or falling: back at the last calm place he stood (`hero.stand`) | js/evershore/stand.js |
| The Keep's door on the cliff: shut until Tess has told where Hank is | js/evershore/keepDoor.js |
| The Keep remembers rooms, doors and chests (`hero.dungeonMaps.newKeep.run`) until he has walked out of the big gate, then everybody is back | js/runs/mapGame.js `keepRun`, `lastRun`; js/runs/mapDirector.js `fresh` |
| The line in the corner from the pier to the village, the star on the map, where "The Night After" leads out on Halfstorm | js/evershore/quests.js |
| Levels: 4 after 12 to 15 fights (a fight = one camp), 5 after the village, about 7 at the end of the Keep (`XP_CURVE.demo`). Check: `node tools/evershore/levels.mjs` | js/data/scaling.js |
| Ordinary enemies have 50% more health and 35% more damage than elsewhere (`DEMO_FOES`), bosses don't | js/data/scaling.js |
| The thank-you, once for every hero, 6.5 seconds after Hank's last words | js/evershore/ending.js |
| Name and logo: a script in index.html puts the class `evershore` on the page. The logo is the old one's own letters: `python3 tools/atelier/title/logo.py Evershore logo-evershore.webp` | index.html, css/titleScene.css |

**Changed for everybody who has the switches of Halfstorm, Hoist or the new Keep:**
- Hoist: jumping no longer stops the game. Whoever lands in the harbor goes under and climbs out (`H.bay`, js/openCamera/jump.js). The forge's roof goes away while he stands under it.
- The new Keep: both boss doors and the three secrets' chests open only with the button (`press`, `chestPress` in js/data/dungeons/newKeep.js).
- Halfstorm: a sandbar under water (`SANDBAR`, shape.js) from the Keep's shore to the western strand. From the big gate to the village it is 390 m now, not 1,200.
- Townspeople no longer stand in the Bag.

**The whole thing played by a script,** new hero, a new browser at every stop: `node tools/evershore/path.mjs <folder>`, with a make-believe controller `PAD=1`.

**On purpose:** Trudy says "the night of the Tidefall" (the owner's words, the name of what happened, not of the game). The title card of the branch evershore-title-card stays out: his no, Jan 1, 2027. Hank being taken isn't seen in the attack, Patty and Tess tell it.

## After his playtest (Dec 28, night): eleven fixes
- **Boss symbol:** a plain solid skull, white, orange or red, small, only from about 20 m (whole game; Dec 29: too close, now 55 m). The small diamond of elites has no horns or crack any more either.
- **Mistralune** is 15 m tall with his finer body (`mistraluneNear`, on in the demo). All his numbers: `MISTRALUNE` in js/data/land/newvale/giants.js. No leaf within 6.8 m of his walk (`LEAF`, route.js), and in a fight he goes around the trees (`room`).
- **Brasscap** can't be hit in the ground. Long Rumble runs outward in three rings (`rings`): one blow at most, none for whoever steps in or walks away.
- **Black dogs** only on the castle's level, five packs. Other enemies stand in their old places.
- **Villagers** have no outline. **Fallen trees** are solid from end to end, also for whoever jumps on them. **The beach stand** is beside the road, not on it.
- **Ike** really waves on the first evening (js/land/hoist/tales.js). Before, only the line in the corner said so.
- **Gus and Bev:** new first lines, and the scene where Gus asks about the trees (js/data/quests/hoist/wood.js), worked out with him sentence by sentence. The deep dive is done: docs/WRITING.md. The mill quest with Bev and Curt is rewritten and in (Dec 29). Then every village quest gets rewritten by those rules and he reads them all. **His test for a line:** read it out loud. Say who does what, no chopped little pieces, and whatever somebody points at has to be there.
- **Later, not now:** cooking like in the Tales games (flour one can pick up). First the game has to look and play right.

## After his playtest (Dec 29, midday): six fixes, nothing about combat
- **"I don't know where to go":** the line in the corner ended with the fight. Now it goes on: cross the drawbridge, talk to Ike, and the story's star hangs in the open gate until he goes in (js/evershore/quests.js; words and places: `AHEAD`). A save that is stuck there gets it too. In Hoist its own stories take over (`entered`).
- **Tess by the drawbridge** (`tessAtGate`, on since Dec 29, his yes): she thanks him and sends him to Ike, words in `TESS`. Her voice gets recorded with all the others.
- **Bridges:** one looked in under all three. The ground is level with their ends (`LANDING`, shape.js) and a strip of it covers the seam (`landing` on a ramp, js/land/mesh.js).
- **Bag:** smaller, thinner words, what a weapon's magic does stands under it over the whole width, a card that is too full shrinks its words (`fitCard`, css/stillWater.css "LIGHTER").
- **Boss names** 55 to 68 m, readable from there (`NEARBY`); skulls stay by the head. **Stonewords:** no victory tune over their own sound.
- **Waits, combat is being worked on:** Mistralune has only two moves in his first half and no plain blow, Brasscap has none either. His rule: every boss in the game needs a basic attack.
- **Story mistake, not fixed:** in `hw.tess` she says she hid in the coal bin and they never got her, but in the attack the Hauler pulls her off the wall. To be rewritten with him.

## The three days ARE in the demo (the owner, Jan 1, 2027, 2:23 pm)
He feels they are close, goal Sunday, Jan 3. This beats the section below and every "not needed for the demo". The order and who waits for whom: message board in docs/ONE_WORLD.md. **Day one is in and on since Jan 1 (`threeDays`).** With day three the lines in js/data/quests/hoist/demo.js have to change again (`wendellBrings`): Wendell brings Nolan and Minnow to Halfstorm. New lines need his yes.

## OLD: no island story in the demo (the owner, Dec 31, 6:55 pm)
- **Out of date since Jan 1: the three days ARE in the demo now.** His word before: the storyline doesn't have to be in the demo, it is for the launch. Minnow isn't needed in the demo at all. `threeDays` stays off, and **day one gets thought through again from zero, nothing in it is sacred** ("do not be afraid to cut or rewrite the whole entire thing"). Every scene has to answer: would it really happen like that?
- **Old Wendell stays in Hoist and one can talk to him,** on purpose: whoever plays the full story later thinks "oh, that's the fisherman from the village" and thinks no more about him. He needs a body of his own in the cast's look (docs/CAST_LOOK.md), not now.
- **Lines that are different in the demo:** js/data/quests/hoist/demo.js. He takes the boat himself, so nobody found him. The full story's lines are untouched.
- **Found while reading every line:** all mended on Dec 31, see "His answers" below.

## His answers (Dec 31, 7:13 to 7:30 pm), all built
- **Tess's sword is ON in the demo,** lines as they are (`tessSword` in ASKED). Before: `&old=tessSword`.
- **Three memories in the whole demo, all in the Keep** (`memories`, on in the demo, built by the memories chat: docs/MEMORIES.md). "Just so people can look at them. We don't want to give people power before we ever even start anything." Don't add more.
- **Tidestones and stonewords are out of the whole game for now** (8:21 pm): docs/NO_STONES.md.
- **Brasscap is level 8, Mistralune level 25:** far too strong for the demo on purpose, a boss to come back for. Name, level and the red skull are readable from 55 m, and he never starts a fight.
- **Wendell** is a fisherman in the demo and says so (js/data/town/hoist.js `ALONE`). **Arlo** says why the little boat isn't enough, nobody talks about "one boot".
- **Nell** has four lines when he calls too early.
- **Left out of the demo:** a second soul (big demo).

## Tess's sword (Dec 30, night, switch `tessSword`, ON since Dec 31, 7:25 pm, his yes)
The owner's story: "Tess's sword" in the story document. **In one sentence:** his first sword breaks on the last blow against the Hauler, he has only his fists until Tess shapes a new one out of an ore from the sky, and only that sword cuts the chain on the Keep's door.
- **Every word, place and number:** js/data/tessSword.js. **Rules:** js/tessSword/rules.js (`fists`, `waiting`, `has`). Remembered in `hero.story.done`: hoist.swordBroke, hoist.sword, hoist.chain, hoist.hankCell.
- **The break:** `breaks()` in js/land/newvale/raid/index.js, the flying blade js/tessSword/snap.js. The beach no longer gives a sword.
- **Fists:** always 1 damage, no skills (js/game/swordless.js, `G.fists`). Three punches out of the free move pack: assets/models/open/solar_fists.json, made by tools/blender-heroes/rig/solar_fists.py, played by js/openCamera/body.js.
- **No other weapon before hers,** from the first step of the demo on: all six chests of Halfstorm stay shut, what a boss or a rare enemy would give waits in `hero.heldWeapons` and is in his Bag together with her sword, Marge sells none.
- **The first night** (js/data/quests/hoist/sword.js): quiet supper with Hank's empty chair > Trudy, untouched > Tess at the cold forge, the ore beside her > dark, small taps > the sword, in his hand > Arlo in the morning > the Keep. The old evening is still in welcome.js. Hank was taken a week ago now, that mends the coal bin mistake.
- **The sword:** "Tess's First" in violet and ice blue with a grain like wood, tools/atelier/arms/tess_sky.py.
- **The chain:** js/tessSword/chain.js. **Hank in the Cells:** js/tessSword/hank.js. Whoever walks past his cell misses that talk, nothing gets stuck.
- **Check:** `Q='?evershore&new=tessSword' node tools/evershore/path.mjs <folder>`. **Not done:** voices, the party after the rescue, Tess leaving. **Not in the demo, his word:** the fist rumor (docs/POLISH_LIST.md).

## Warnings, wind-ups and the star (Jan 1, 2027; three switches, off until he has seen them)
His words: "I don't want to just recolor the boss warnings, I actually want to make them fit the boss." And: challenging, but never "just get good": whoever levels up and gears up may power through.
- **`bossSigns`:** js/data/bossSigns.js (who has which, colors), js/fx/bossSigns.js. Mistralune stars, the Captain water, rope and anchor, Orren his cage, the Tollkeeper bells. **Brasscap stays as he is, his word.** The same for all: the bright edge is where it hits, it fills as time runs out, it goes pale just before. **Next, after his yes:** the bosses outside the demo. **Later:** a trickster boss whose warnings lie, with a pattern one can learn.
- **`quietFoes`:** no red shapes for anybody who isn't a boss, bigger wind-ups and a light that grows at the head (`QUIET`, js/data/blows.js). Times and damage are unchanged. The white flash of pecks, butts and bites used to come after the blow, now it comes before.
- **`blueSpark`:** `SPARK` in js/data/questLook.js, js/quests/spark.js.
- **Saved for the big demo:** a second soul and combos, choosing a weapon or abilities at the start. No bow for now.

## Left before the demo (Dec 29, night; without voices and story)
Made for the owner, he asked for it. Take a line out when it is done.
**Must:**
1. Souls in his new way: two at a time, called and not following, the soul board, memories. Nell first. Stonewords come out with it. **Done, Dec 31:** Nell, three memories in the Keep, stonewords out. The second soul waits for the big demo.
2. Nolan's island: the beauty outside is done and on (`islandBeauty`, his yes, Dec 30). Left: the three days (day one is on, `threeDays`; the crab fight of day two is built, `rockCrab`). The way from the title to it and from it to Halfstorm is built (`homeStart`, on since Dec 30).
3. The demo's own copy and link (step 4 below).
4. He plays all of it once from start to finish.

**Nice to have:** a new body for the three children (they still have the old ones); bodies of their own for Tess, Hank and Trudy (Old Wendell has one, on since Jan 1); his tavern, store and forge from ChatGPT in Hoist; Cook, Harpooner and Table Boy redone like the Hauler; a new title card for Halfstorm; weapons in the Bag that aren't flat first.

**The very last thing, when everything else is in (his decision, Dec 29, 10 pm): one big speed pass.** Nothing of it is started before the game is fully done. Zone by zone: find what costs the most, don't load or draw what nobody can see, lighter versions far away, without a poorer look. Then measure on a real laptop, on High and on Low. (A first laptop test, only playing and writing down the FPS, comes sooner: he is waiting for the person with the laptop to log on.) Only if those two aren't enough: a Medium (today's Low) and a new, lower Low. This replaces "a lower Low setting for laptops".

## What is left (in this order, Dec 28, 4 pm; new goal, his words of Dec 29: a real demo by next week, no rush tonight)
1. **He plays it,** then his fixes.
2. **Done, Dec 28, his yes:** `newScreens`, `stillWater`, `lowBlade` and `freeSounds` are on in the demo (`ASKED`). **The title card of the branch evershore-title-card (the game's name as a broken land): no,** the owner, Jan 1, 2027, 3:21 pm: only a test, he didn't like it. Halfstorm's own card (`halfstormCard`) is on since Dec 29. **Still to ask:** Souls and Pets in the pause menu and the Bag: the Soul Altar only works in the old town, so in the demo that page leads nowhere (pick: hide Souls, keep Pets, the Captain drops an egg).
   **Dec 29:** `keepDress` (the Keep dressed) and `keepCrew` (the Captain's crew as its enemies) are on too. `softCliffs` waits for his FPS with and without it.
3. **ChatGPT's pieces for Hoist: in** since Dec 28, late (`hoistPieces`, docs/HOIST.md, "His small pieces"). Back to the stand-ins: `&old=hoistPieces`.
4. **The separate copy:** tools/evershore/copy.mjs, its three steps are at its top. **Built and played by a script from New Hero to the thank-you, both bosses, no errors (Dec 31, 1,787 files, 154 MB), without `nellCall`.** Before that it didn't let Nolan's island in. Build it again right before it goes up: it takes the game as it is that day. It needs a new, empty, PUBLIC project on his GitHub (for example `evershore`), he makes it himself: one step at a time. Then push the copy there, he turns on Pages (branch main, folder root), and the link is https://mordis524-ctrl.github.io/<name>/.
5. **The whole path once more** on the copy: `REPO=<copy> Q= node tools/evershore/path.mjs <folder>`, with and without `PAD=1`.
If the Keep isn't working by Tuesday afternoon the demo ends at its door. Today it works.
