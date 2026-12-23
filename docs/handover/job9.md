# Job 9 handover: dungeons as real maps (Dec 23)
Branch `job9-maps`. The Drowned Keep is playable from start to end on a test link. Ember Depths and Ice Caverns are not started. No blind score yet, co-op never run, `bossDoor` never tried with the map.

## Links
- `?play&zone=drownedKeep&map=new` the Keep. `&seed=11` = same contents again, `&room=6` starts at room 6 (earlier rooms done), `&room=11` = the great door, `&visit=2` = the ladder is already down, `&new=bossDoor` = with the real door (untested)
- `?play&zone=drownedKeep&map=test` the small test map (4 rooms)
- Own hero: open the game with `?map=new`; travel links keep it (js/travel.js)

## Files
| File | What it does |
|---|---|
| js/data/dungeons/drownedKeep.js, testMap.js | The whole map: rooms, ways, enemies, tide numbers, every line the player reads |
| js/runs/mapLayout.js | Pure geometry: floors, heights, gates, which room a point is in, the way from room to room |
| js/runs/mapDirector.js | Rules of every map: locks, waves, groups, chests, start, restart at a room. runDirector.js (old runs) is untouched |
| js/runs/mapFoes.js | Enemies already standing there: camps, guards, gunners on sea columns, coats |
| js/runs/tide.js, keepRooms.js | The tide; what each Keep room does (wheel, ropes, bells, coat, coin, great door) |
| js/runs/mapLooks.js, keepLooks.js, js/kit/mapKit.js, js/data/mapLooks.js | Looks: sea, arrows, chests / moving parts / still parts / colors |
| js/runs/mapGame.js | Ties it to the game, the save (`hero.dungeonMaps`), dying |
| js/zones/maps/ | Builds the zone. js/world.js loads it only with `&map=` |
| tools/check-map.mjs, tools/bots/map.mjs + mapBot.js | Checks |

Load order matters: js/zones/maps must never import js/world.js (world waits for it, the page would hang). That is why js/main.js loads mapGame.js after the world.
Small hooks in old files: world, main, travel, elites (`quiet`), coop/lobby, data/dyes, data/worldMap, and in js/game: dungeon, bossScene, bossFight, combat, heroUpdate, view, coopGame. Search "DUNGEON MAPS".

## How it works
- One plain object `S` holds all both players must agree on (room states, open ways, tide, flags). The host changes it and sends it whole as `room` / `map`; `show` plays the difference. The friend, a friend who comes back and a hero who died use the same path.
- Everything in a room is done by standing at it, so the friend needs no messages of their own.
- Closed gates hold by reachability: you can't end up in a room you couldn't walk to, also not by roll, jump or blink.

## What works (bots, warrior, nothing drawn)
- Walk bot: every way both directions and from 8 sides of each room, about 250 legs at low and at high water. Never off the floor. 0 to 1 leg per pass gives up, at a different place each time (see bugs).
- First visit, level 1, all three secrets: 8:03, 9:59 and 16:22 with 2, 5 and 8 deaths. The 8:03 run is after the last tuning; the other two are before it.
- Later visit, ladder down, no secrets, level 6: 5:32 and 4:24 (before the last tuning).
- A person's time is a guess, not measured: about double the bot, so 16 to 30 minutes first and 9 to 11 later.
- Seven pictures were looked at or taken of the first version; only the Beach was really seen (the picture tool was held at the Toll Gate by the closed gates). It showed no page errors and 105 to 201 draw calls.

## Left to do, in order
1. Look at every room in pictures. Use `tfRun.teleport(x, z, 0)` with `&room=11` and open the ways first (`tfRun.info().S.open[id] = 1`), otherwise the closed gates pull the hero back.
2. Room by room, still to judge or fix:
   - 1 Beach: the look-out stone was far too bright (toned down, not looked at again); the arrival ring too. Is the hum order clear?
   - 2 Toll Gate: is the first rise of the water noticed? 3 Causeway: can a Warrior hit the gunners, does the stair at low water read as a stair?
   - 4 Cross: does the great door read as important? 5 Drying Room: do the coats hide the hero? 6 Lock: is it clear what the wheel does?
   - 7 Table: walking on the table, no slowing there in his flood (coded, not checked). 8 Chapel: finding the bells' order without a hint
   - 9 Ropes: hardest room for the bots, softened last. 10 Unpaid Toll: chest, the Captain's treasure, coin in the hand. 11: shut door, one line, portal home (reached by bots)
3. `&new=bossDoor`: door shown shut, the Captain's entrance and death inside the map, death goes back to his room.
4. Co-op: two players through the whole map, one rejoins, both die. tools/coop/run.mjs drives the old line of rooms; it needs mapBot's `steer` and `nextGoal`.
5. Proof that nothing changed without `&map`: draw calls, seeded pictures and old bots against main. Only tools/check-runs.mjs was run (fine).
6. Mage and Ranger bots, more seeds, `&visit=2`, an old save, WASD.
7. Ember Depths, then Ice Caverns (docs/research/13-great-dungeons.md): new data file, a rules file like keepRooms.js, a line in `MAPS` (js/zones/maps/index.js). Lava at most half walking speed and waiting in rest rooms; the Ice Giant's chase never kills. Their boss arenas also stay where they are.

## Decisions
- The Captain's Table is the old courtyard at 0, 0, because his fight is built for that spot.
- The great door stands in the Cross. The way from room 10 comes back there, so the door you saw early is the one that opens last. The plan's picture draws 11 beside 10; this reading of "very large door with no handle" is mine and easy to change.
- The ladder stays down for good (saved). The barred door opens once per visit, else later visits could skip rooms 5 and 6.
- The Captain's treasure waits in room 10, two potions drop where he falls. The portal home opens at the shut door.
- Dying puts you at the door of that room and keeps what you opened.
- The order of the three bells comes from the seed; the map and the places never change.
- The floor uses the Keep's paving, so it is less gray than planned.

## Known bugs
- The walk bot sometimes gives up between two benches or beside a courtyard column (Table to arch or quay, Chapel to altar). It finds other lines on other runs; a person steers around. Not proven harmless.
- The elite toast and the room name can come late or twice after a teleport in tests.
- The tide warning line shows on every tide; it should stop after about three.
- With `&room=` the bot walks back for skipped secrets.

## Commands
```
node tools/check-map.mjs
node tools/check-runs.mjs
export BOT_MODULES=<folder with node_modules: playwright, three@0.170.0> BOT_CHROME=/usr/bin/google-chrome
node tools/bots/map.mjs --map test --limit 300
node tools/bots/map.mjs --do walk,first,later --seeds 11,12 --cls warrior --skill careful
node tools/bots/map.mjs --do first --room 6 --limit 300 --more
```

## Lines for the lead
- Nothing in js/data/newLooks.js or index.html. The switch is the link.
- `COOP.build` in js/data/coop.js: raise by one at the merge. New: `map` in the lobby's `hello`, and `room` / `map` messages.
- AGENTS.md: "**Dungeon maps** (`&map=new`, test link): places and ways in `js/data/dungeons/`, geometry `js/runs/mapLayout.js`, rules `js/runs/mapDirector.js` (all shared state in one object `S`) and one rules file per dungeon (`keepRooms.js`), glue `js/runs/mapGame.js`, zone `js/zones/maps/`. Zone files there must not import js/world.js. Checks: `node tools/check-map.mjs`, `node tools/bots/map.mjs`."
