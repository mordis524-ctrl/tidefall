# The new Keep in the demo, bosses that make you move, boss deaths (Dec 25, 2026)
Three switches in js/data/newLooks.js, all **off** until the owner has played it: `demoKeep`, `movingBosses`, `bossDeaths`. `demoKeep` turns the other two on. Links: docs/TEST_LINKS.md.

## The new Keep in the demo (`demoKeep`)
- `mapFor(zone)` (js/data/mapWish.js) decides whether a dungeon opens as a map. Use it instead of reading `map` from the link. `?demo&map=new` means the same as `?demo&new=demoKeep`. Not in the horde.
- The Captain is in the middle, the Tollkeeper is the end. `markBossBeaten` waits for the last boss, so the story, the way home and the closing page come after the Tollkeeper. Each boss gives his own treasure.
- Place cards (js/demo/keep.js): the Bosun's men nod at the Toll Gate, the Cook's cup stands on the quay before the Captain, the Lookout calls you back as before. The supper table appears in the yard once the Captain is down (js/demo/scenery.js).
- One new story line, **a draft for the owner**, in js/data/demo/thread.js (the one that starts "The Captain is down, and the table is safe").
- Two players: the friend's page changes to the host's Keep by itself (js/coop/lobby.js), and the portal in town carries it along (js/coop/trip.js).
- Art: js/data/keepArt.js (colors, places), js/kit/keepArt.js (walls, floor pictures, pieces). Painted onto walls and floors, few new things. The bells are the ones the gray map already had. Nothing of it loads without the switch.

## Bosses that make you move (`movingBosses`)
- Rules shared by both: js/boss/dance.js (circles, rings and lanes, one after the other; `hug` = he answers when you stay beside him). Every number: js/data/bossMoves.js. One hit never takes more than half of your health (`MOST`).
- Captain: a spin when you stick to him, lines across the floor; phase 2 a ring and a second set of lines; phase 3 the undertow that pulls you in.
- Tollkeeper: from phase 2 the whirl (in close, then out), phase 3 the cross (lanes, twice).
- Demo numbers with the new Keep: js/data/demo/fights.js.
- **Bots, one hero, three to four potions:** Captain at level 5: careful play 40 of 40, good play 31 of 40, 59 to 112 s. Tollkeeper at level 7: good play 22 of 40 (Warrior 5 of 8, Mage 3, Rogue 5, Ranger 2, Summoner 7), 96 to 174 s. The whole Keep, careful Warrior from level 5: 22 minutes, level 7 at the end, 5 deaths, 4 of them at the Tollkeeper. **Bots are not people. The Ranger is weakest against the Tollkeeper.**

## Boss deaths (`bossDeaths`)
- js/boss/deathStage.js and `lone` in js/game/bossScene.js: hero, friend, pets, minions, effects, numbers and bars are gone, the camera goes in close, any key skips. A new thing that follows a hero needs `userData.company = true` on its group, or it stands in the picture.

## Fixed without a switch
- Skipping the Captain's entrance in the first second and a half left him invisible for the whole fight (js/boss/entrance.js).
- The second boss of a run gave no treasure (js/treasure.js).
- `COOP.build` is 27.

## Checked
Whole demo ending alone; two players from town through the portal, both bosses, both treasures, the closing page and home (`node tools/coop/town.mjs --keep`, also with `--new smallFixes`); the whole map with two bots, one leaving and coming back (`node tools/coop/map.mjs --demo --new demoKeep`); old Keep and old demo with the switches off; `hitches.mjs` for both bosses: no shader built late.
## Not checked
Nobody has played it. Real FPS, sounds by ear, Firefox, two real computers.
