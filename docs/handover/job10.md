# Job 10, The Tollkeeper: handover (Dec 23)

Branch `job10-tollkeeper`. The brief is in `docs/handover/job10/brief.md` (paths under /home/claude/work are gone). First pictures: `docs/handover/job10/first-look.jpg`.
**State:** everything is written once and the first run loads without errors. Only his standing pose and W (Toll) were seen in the game. Nothing is tuned, scored, or tried by bots or in co-op.

**Test link:** `?bossTest=tollkeeper&cls=warrior&lvl=3` (add `&bar=toll` on another boss to see only his bar). He is reached no other way. He borrows the Keep's courtyard.

## Done
| What | Where |
|---|---|
| Body, 29,690 triangles, 53 bones (cloth 24, bell in two halves), picture 2048 | `assets/models/blender/bosses/tollkeeper.glb` (3.2 MB) |
| Clapper, 6,000 triangles | `tollkeeper_club.glb` |
| Glow map (red = crack, green = seams, blue = bronze beside the crack) | `tollkeeper_glow.webp`, shader `js/fx/tollSkin.js` |
| Model, moves, numbers, room, colors | `js/data/tollkeeper.js` |
| Brain with share()/mirror() | `js/boss/tollkeeper.js` |
| Toll stones, columns, tide, chain | `js/boss/tollProps.js` |
| Effects | `js/fx/tollFx.js`, settings `toll...` in `js/data/animations.js` |
| Entrance and death | `js/boss/acts/tollkeeper.js`, times in `js/data/bossEntrances.js` |
| Name lettering (style `bell`, the O is his bell) | `js/boss/nameArt.js`, `tools/boss-names.py` |
| Health bar `toll` (brass gauge of sea water) | `js/data/bossBars.js` |
| Sounds in code, with `wish(...)` rows | `js/audio.js`, `js/data/sounds.js` |
| Raised ground (`raised` lifts whoever stands there) | `js/world.js` |

The detail comes from the normal map that ships with the 30k copy, painted into the colors. No separate bake from the 100k copy was made. The shade (AO) was baked in Blender.

### Clips (seconds; the blow lands at)
idle 4 loop, walk 1.4 loop, strike1 1.27 (.6), strike2 1.2 (.5), strike3 1.53 (.7), slam 2.3 (1.12), toll 2.9 (1.34), chain 2.2 (.9), tug 1.6, bells 10.13 (first beat 4.55, then every .46), stunned 2 loop, bow 2.5, rise 5.2 (3.28), fall 6 (2.42, the bell opens from 3.05). `touch.py` says the clapper meets the bell within 3 cm of model space.

## The fight (damage at boss level 1, health 9000 is a first guess)
| Move | Numbers |
|---|---|
| Plain chain of three | 26, 26, then 40 on one spot. Warnings .7, .55, .75 s |
| Q Clapper Slam | 56, 1.12 s warning, radius 2.9 m, then a ring of water (34) to 12.5 m. Stuck 1.1 s |
| W Toll | the crack blazes 1.34 s, he rings, the water is there 3 s later: 84, no roll helps. A toll stone is safe. High for 5 to 6 s |
| E Chain Drag | .9 s warning, 14.5 m lane, 34 and a pull. A column in the way catches the chain: free hits 2 s |
| R Eleven Bells | eleven 3 m circles light from 1.1 s every .27 s and ring from 4.55 s every .46 s, 62 each, at most one hit per .8 s. Tired for 3.2 s after |
| Phases | 66% and 33%, each starts with R and brings broken columns back. In phase 3 the order runs inside out and ankle-deep water stays |
| Trick | his club hits a column while the water is high: stunned 3 s |
| Coin | `G.run.coin` set = he bows once, nothing else |

A room can bring its own places: `ZONE.tollRoom = { stones: [[x, z]], columns: [[x, z]] }` (4 and 4, a column on the inner side of each stone).

## Second helper, Dec 23 morning (newest first)
- Known bugs, code done for all seven: the stones have a light of their own (`dryStone`, js/fx/tollFx.js), stones and columns are drawn together (js/boss/oneMesh.js, about 160 draws fewer), columns are carved toll posts that never stand in front of a stone, the crown of water is one closed shape, the bar's clamps sit at the ends, lamps are out of the way in the test room, a tall boss has his own camera numbers (`view` in js/data/enemies.js).
- Seen in the game so far: standing, W from charge to high water, entrance with the whole bell showing. All good.
- His room is built and drawn once behind the loading screen (`warm()` in the brain, js/game/warmFight.js).
- Picture tool for every boss: `THREE_DIR=... BOSS_OUT=/tmp node tools/atelier/boss/shoot.mjs steps.txt` (steps are explained at the top of the file).
- **Next:** look at Q and the chain of three, then E, R, the trick, bow, phases 2 and 3, the scenes. After that the list below from 3 on.

## Where it stands (lead, Dec 23, 10:50 am, from the commits; the helper stopped when usage ran out at about 9 am)
After the notes above, these were finished: looks of the moves, water, chain and Eleven Bells, the entrance and his name, bots can fight him (`tools/bots/run.mjs --zones drownedKeep --boss tollkeeper --part boss`, a middle player for final bosses), sounds loud enough to warn, loot check knows him, co-op checks take `--boss`, the boss waits for a friend who still watches the entrance.
**Really left:** read the last bot results and tune to 2 to 3 minutes, run rules.mjs, looks.mjs, scenes.mjs and a real two-player fight with `--boss tollkeeper`, phases 2 and 3 and the death once more, draw calls during W, the pictures for a blind scorer, and the recipe "How to build the next final boss" at the end of this file.

## The older list
1. Fix the list above. Look at Q, E, R, the chain of three, the trick, the bow and all three phases, wind-up, hit and after, from the game camera and close up.
2. Entrance, name, short entrance, death, bar.
3. Bots: `tools/bots/run.mjs` needs a line that exposes `hazards()` of js/boss/tollkeeper.js as `haz` (like its other three bosses), `hazards()` in `tools/bots/bot.js` needs a `tollkeeper` branch (drops, rings, bells in order, tide with the stones as `goto`, chain lane), and a way to start at him. Goal: 2 to 3 minutes, 3 to 6 tries. Tune health and damage.
4. Co-op: `node tools/coop/rules.mjs`, `node tools/coop/looks.mjs`, `node tools/coop/scenes.mjs`. Not tried at all. `COOP.build` must go up, new boss messages.
5. `node tools/check-loot.mjs`, `node tools/sound-check.mjs`, draw calls (257 standing, about 500 to 590 during W: too many, look at that), warm-up of stones and water behind the loading screen.
6. Pictures for a blind scorer. Bar: over 8 may go in, 9 is the aim; list what falls short of 9.

## Commands
```
export THREE_DIR=<node_modules/three 0.170>            # playwright from /opt/node22, Chrome at /usr/bin/google-chrome
BOSS_OUT=/tmp node tools/atelier/boss/shoot.mjs steps.txt
```
Run it in the repo folder. Moves for `fire`: melee, Q, W, E, R, clang, tug, bow. `setPhase(1..3)`. Scenes: `tfScene.show('first' | 'later' | 'die')`. The entrance is not skippable in its first half second: step more than 15 frames before `skip`.

Rebuild the model (raw files: branch `claude/final-bosses`, assets/models/incoming/bosses/):
```
cd tools/atelier/tollkeeper; export TOLL_RAW=<folder with tollkeeper_body_30k.glb and tollkeeper_club_6k.glb>
python3 paint.py      # about 3 minutes, needs bpy, OpenCV, Pillow, SciPy
python3 build.py      # model and clips
python3 touch.py; ./poses.sh sheet "slam .4,.8,1.12 0,1"     # check poses without the game, pictures in $TOLL_OUT
```

## Lines for the lead
- js/data/newLooks.js, in the block that reads `?new=` (kept in the commit "LEAD: switches"): `if (P.get('bossTest') === 'tollkeeper') NEW.bossDoor = NEW.glassTide = true;`
- AGENTS.md: "**The Tollkeeper:** everything about him is in `js/data/tollkeeper.js`; brain `js/boss/tollkeeper.js`, room `js/boss/tollProps.js` (`ZONE.tollRoom`), effects `js/fx/tollFx.js`, crack light `js/fx/tollSkin.js`. Model and clips: `tools/atelier/tollkeeper` (moves.py; clip times must match the data). Test: `?bossTest=tollkeeper`."
