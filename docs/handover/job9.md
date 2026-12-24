STAGE 1 READY: the gray Drowned Keep, commit 133ae710 (COOP.build stays 7)
STAGE 2 READY: the gray Ember Depths, commit 0d8f4d29 (COOP.build stays 7; first visit is shorter than planned, see below)
STAGE 3 READY: the gray Ice Caverns, commit 810c003f (COOP.build stays)
STAGE 4 READY: The Tollkeeper behind the Keep's great door, commit 5e3d86d2 (raise COOP.build by one: the Keep's map has a new last room)

# Job 9 handover: dungeons as real maps (Dec 23)
Branch `job9-maps`. All three dungeons are playable from start to end on test links. No blind score yet.

## Links
- `?play&zone=drownedKeep&map=new` the Keep. `&seed=11` = same contents again, `&room=6` starts at room 6 (earlier rooms done), `&room=11` = the great door, `&visit=2` = the ladder is already down, `&new=bossDoor` = with the real door 
- `?play&zone=drownedKeep&map=test` the small test map (4 rooms)
- Own hero: open the game with `?map=new`; travel links keep it (js/travel.js)

- `?play&zone=emberDepths&map=new` the Ember Depths, same options (`&room=8` the Tyrant, `&visit=2` the lift is already down)

- `?play&zone=iceCaverns&map=new` the Ice Caverns, same options (`&room=8` the Ice Giant, `&visit=2` the tunnel is already open)

## The Tollkeeper behind the great door (stage 4, only with `&map=new`)
`?play&zone=drownedKeep&map=new&room=11` starts at his door (`&last=none` = nobody lives there: shut door, way home in front of it).
- `last` in js/data/dungeons/drownedKeep.js: his place, four toll stones, four columns, how far his water reaches. js/zones/maps/index.js moves his arena there before any brain is made. The room is a square now (33 m) and is called The Toll House.
- With somebody in `last`, the real door, the entrances and the death scenes are on in that map, also for the Captain, without the switch `bossDoor` (one line in js/game/bossScene.js). So a friend's browser can't disagree with the host's.
- While he stands, a low rail shuts the mouth of his room (`shutMouth` in js/runs/mapDirector.js): the way in was a dry place where the tide could not reach you.
- His model, scenes and room are loaded and drawn once behind the loading screen (js/preloadFoes.js, js/game/warmFight.js: `ZONE.lastBoss`).
- The coin in the stone hand still counts after a death.
- **Checked:** door, entrance, bow, stones, rail, death, back at the door, phase 3, last scene, chest, way home, one by one with pictures. Bots, first visit with all secrets: Warrior 16:49 and 18:05 (levels 5 and 6, he falls on the second and the third try), later visit 7:26. Two players at level 30 through the whole map, 276 s, both agree all the way. Two level 1 test heroes started at room 10 were beaten by him about ten times and never won: every time both stood at his door again.
- Old runs without `&map` against main: same rooms. The Ice picture has 74 or 83 draw calls from one load to the next, on main as well (something small still loading).
- **Not checked:** played by a person. How hard he is for two players of the right level.

## The Ice Caverns (stage 3)
Rooms: Frozen Mouth, Knocking Hall, Wide Ice, Warm Kettle (crossing), The Narrow, Clean Cuts, Sledge Slope, Broken Lake (today's Ice Giant), Quiet Stair, Her Rack, the last door.
- **The hunt** (js/runs/hunt.js, numbers `hunt` in the map file): he comes through the wall in the Knocking Hall, and after you in the Narrow. 4.9 m/s (a hero walks 6.5). A blow takes 20% of your health and never the last 15%, so he can't kill. A gap hides you. Every miss costs him 5% of the health he starts his own fight with, the wall 10%, at most 25%.
- **At 30% the ice breaks and he goes under** (`sinks` in the map file, `spared` in js/runs/iceRooms.js, one line in js/game/combat.js). One huge blow only sends him under too. You get his loot, his chest waits in Her Rack. Default until the owner answers.
- **Thin ice** carries heroes, imps and lobbers; Frost Titans break through. Five sleds on the slope, one use each per try.
- **Secrets:** stand at the cracked wall of the Knocking Hall when he leaves = the den with a lost pet (the egg `scoop`, once; if you have it, gold and a stone); lead him from the Narrow to the cracked wall in the camp = a chest; stand 10 seconds on the empty stand = the aura `stillRing` (js/data/auras.js).
- **My reading of the plan:** the tunnel leads to room 1, not 2, so a later visit skips two rooms. Of "one sound after the other goes away" only the music goes (after the giant). Breathing at the last door is missing.
- **Checked:** the scenes one by one with pictures (pictures of each), walk bot 222 legs a pass without a stop, WASD 26 legs and 8 gates, two players with trouble on purpose, and with the real door and a stand-in (`--new bossDoor --last emberTyrant`; the giant himself can't stand in, his fight belongs to 0, 0). rules.mjs, looks.mjs, the old runs in all three dungeons, the Keep and Ember with two players again.
- **Bot times, level 8:** first visit Warrior 5:22, Ranger 2:45, later 2:21 and 1:31. My guess for a person: 10 to 15 minutes first, 4 to 7 later. Under the plan, like Ember.
- **Not checked:** played by a person; whether anybody finds the second secret without a hint; Story and Hard.

## The Ember Depths (stage 2)
Rooms: Cold Stove, First Bellows, Ladle Line, Cooling Yard (crossing, lift back to 1), Rejects, Two Molds, Apprentice's Bed (optional), Anvil Throne (today's Forge Tyrant), Long Drop, Quench, the last door.
- **Lava** (js/runs/lavaFront.js): a band that climbs room by room behind you, 1.9 m/s (walking is 6.5), waits while anybody stands in the yard, the Rejects, the bed, the stove, the Quench or the key room, cools 30 m behind its front. It burns 4% per half second and never takes the last 15%. It never blocks a way.
- **Secrets:** a ladle poured into the mold in the Ladle Line = a key; the third drawing over the bed = the hammer for the empty hook in room 1 (saved, may be hung back on a later visit); the pool in the Quench = a dye (`quenchBlue` in js/data/dyes.js).
- **Checked:** walk bot 210 legs a pass, up to 2 give up, always beside the notches of the old arena shape (the bot walks straight lines, both sides are open floor). WASD 24 legs, 10 gates held. Two players with trouble on purpose, and with the real door and a stand-in behind it (`--new bossDoor --last emberTyrant`). Hook, drawings, pool, lava speed, waiting and burning one by one. The Keep again after the shared files changed: bots and two players pass.
- **Bot times, level 15, no deaths:** first visit Warrior 5:24, Mage 4:02, Ranger 3:32 (about 70% of the same bots in the Keep), later visit 2:31 to 5:00. My guess for a person: 10 to 15 minutes first, 5 to 9 later. **That is under the 25 to 30 the plan wants.** Enemies are already 105 (plan: 60). More length should come from the art pass and things to look at, not from more waves.
- **Not checked:** played by a person; Story and Hard; more than one seed with two players.

## Files
| emberDepths: js/data/dungeons/emberDepths.js, js/runs/emberRooms.js, lavaFront.js, emberLooks.js, js/kit/mapKitEmber.js, js/zones/maps/emberDepths.js | the map, its rules, its lava, moving parts, still parts, piece list |
|---|---|
| iceCaverns: js/data/dungeons/iceCaverns.js, js/runs/iceRooms.js, hunt.js, iceLooks.js, js/kit/mapKitIce.js, js/zones/maps/iceCaverns.js | the same for the Ice Caverns |
| js/runs/mapDoor.js, mapUnder.js | the last door in gray and the sheet far below, for every map |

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

## State on Dec 23, second helper (keep this part true)
**Done**
1. Every room looked at from the game camera and fixed: calmer sea, sand on the beach, bronze bells, a stair with treads, a dam right through the Lock, chapel windows in their walls, no loose stones in the bends, nothing white in the sun, look-out stones no longer push the hero off the screen. The room count says 10 everywhere.
2. The bell in words only three times (`tide.tells`), then only sound and a ring of light. After 40 seconds in the chapel its bells play the tune softly.
3. Checked: the warrior can hit the gunners, no slowing on the table in the Captain's flood.
4. `&new=bossDoor`: door shut at room 11, the Captain's entrance and death inside the map, a death puts you at the door of his room, all looked at.
5. The way to the last fight: `last` in js/data/dungeons/drownedKeep.js, started only in `startLast` in js/runs/mapGame.js. Tried with a stand-in, `&last=captain`, with and without the real door: walk in, die, come back, win.
6. `COOP.build` is 7. `node tools/coop/map.mjs --talk` passes: two players through the whole map, the friend closes the page in room 5 and comes back, both fall in the Lock and stand at its door again, the friend is raised in the Ropes room, both browsers agree on everything every second.
7. Nothing changed without `&map`: three old runs, two seeds each, against main: same rooms and floors, same draw calls, same pictures (the one difference was a sword that was still loading). tools/check-runs.mjs is fine.

**Stage 1, checked after main was merged in (Dec 23, 11:40)**
8. `tools/coop/rules.mjs`, `tools/coop/looks.mjs` and `tools/coop/map.mjs` pass, no page errors.
9. WASD (`&wasd`): every way walked with keys in both directions (28 legs, none stuck, never off the floor), nine closed gates pushed against for 3 seconds, all held. An old save was tried by the helper before (passed).
10. Without `&map`: one run in each of the three dungeons against main 16e12430: same rooms and gates, same draw calls and triangles. tools/check-runs.mjs is fine.
11. Bots: 494 legs, one gives up in the nook beside the low stones on the east side of the courtyard (open to the west, so nobody can be stuck there). Mage 5:21 and Ranger 4:39 without a death, Warrior 7:07 with two, later visit 4:08.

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
