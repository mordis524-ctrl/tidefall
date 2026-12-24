# Job 19 / side chat B, The Lighthouse Crab: handover (Dec 24, after midnight)
Branch `job19-crab`, main merged at about 11:45 pm. **State: finished, waits for a blind score.** His body and his picture are untouched.
**Test:** `?bossTest=lighthouseCrab` (a beach at night, he is level 30 or higher; `&lvl=30` for a fair fight, `&cls=ranger|mage`).

## What this round did
- **Merge:** three rounds of conflicts, both sides kept. His beach has no door, and main's new "stand behind the door" crashed there: fixed in js/game/bossScene.js (`ARENA_IN`, `heroYaw`).
- **Entrance, 9.3 s in all** (short one 3.0 s), name on screen 3.0 s. The lamp can't make up its mind; then the whole lighthouse TURNS toward you with two slow, grinding jolts; then he is up in one heave at full speed. Times: `pace` in js/data/bossEntrances.js, the turn: `turn` in js/boss/acts/lighthouseCrab.js.
- **Heavy wind-ups for the huge attacks:** Grab 1.45 s (was 1.12), Lamp 1.5 (1.2), Barrel Roll 1.7 (1.15), rolling back .95 (.8). The clips are the same: a new option `hold: [from, to]` in js/boss/sculptMotion.js makes only the wound-up pose last longer. Any other boss can use it. A growl climbs with it (`crabHeave`), and he hits the sand hard before he rolls.
- **Less trading hits:** a plain blow hurts nearly three times as much as before, the pauses are shorter, and after every huge attack comes a real opening (2.4 s after the roll, 3.2 s after Lights Out).
- **His light burns a share of your full health** (`burn`: Lamp 44%, Lights Out 48%), whatever class you are. That is what brought the classes together. A hero above his level shrugs some off.
- **Looks:** painted clouds of sand beside the barrel (`sandPuff` in js/fx/crabFx.js), phase 2 leans and glows more, he stays colorful while the lamp burns.
- **Fixed:** the grab no longer drags along a hero who can't be hurt; the height in the claw no longer carries over to the next grab.
- **Bots** know him (tools/bots/bot.js), run.mjs prints nothing new but saves `top` = the hardest single hit of every move.

## Tested
| What | Result |
|---|---|
| 96 bot fights, seeds never tuned on (`good`, level 30, rare weapon, 5 potions) | Warrior 10 of 32, Ranger 11 of 32, Mage 15 of 32: 2 to 3 tries. Wins take 133 to 182 s, 98 to 124 s, 129 to 156 s |
| Hardest single hit | 48% of a Mage's health |
| Co-op rules.mjs | good, run after the last merge. Only numbers of his fight changed after that |
| Co-op scenes.mjs `--boss lighthouseCrab` | good on the final version |
| Co-op looks.mjs | good, with one check that fails now and then: "Rending Cleave bleeds like the host's". It fails the same way on main without him (2 of 7 runs): the check trips over a lucky critical hit |
| Real two-player fights, level 30 | won in 174 s, and on the final version in 159 s. His body .08 m apart on average, 2.4 m at worst (in the roll) |
| Draw calls | 85 to 186 on his beach |
| Hitches | no new shader program in any move or phase |
| Loot check, sound check | good |

## Weak, honestly
- **The Ranger wins in under 2 minutes** (98 to 124 s), and 2 to 3 tries is the low end of "3 to 6". Results swing a lot from one set of seeds to the next.
- The bots fought him in the Keep's courtyard, not on his beach.
- All his sounds are made in code, nobody has listened to the two new ones (`towerTurn`, `crabHeave`).
- Phase 2 is still a quieter change than phase 3.
- Not tested: a real graphics card, a phone, WASD, Hard, a class other than the three.
- What wakes him in the world is still open (the owner's choice). A place needs only `ZONE.crabRoom` and about 33 x 33 m of flat ground.

## My score (not blind): 8.5
Entrance 8.8, name 9, Lights Out 8.9, Lamp 8.7, death 8.5, Barrel Roll 8.3, Grab 8.1, shell trick 8, phases 8, bar 8.5.
Twelve plain pictures for the blind scorer: docs/handover/job19/*.jpg. The steps that take them: pictures.txt there, for tools/atelier/boss/shoot.mjs.

## Lines for the lead
- js/data/newLooks.js: already on the branch from the first round, in the block that reads `?new=`: `if (P.get('bossTest') === 'lighthouseCrab') NEW.bossDoor = NEW.glassTide = true;`
- js/data/coop.js: `build: 15` is on the branch (his messages and numbers).
- AGENTS.md: "**The Lighthouse Crab:** numbers, moves, room and colors in `js/data/lighthouseCrab.js`; brain `js/boss/lighthouseCrab.js`, light `js/boss/crabLight.js`, shells `js/boss/crabProps.js`, effects `js/fx/crabFx.js`, lamp and cracks `js/fx/crabSkin.js`. Clips: `tools/blender-kit/boss_moves.py` (times must match the data). Never change his body. Test: `?bossTest=lighthouseCrab`. `hold` on a clip (js/boss/sculptMotion.js) = a longer wind-up without a new clip."
- The document with all boss entrances: The Lighthouse Crab, 9.3 s, `?bossTest=lighthouseCrab`.
- Test commands: `node tools/bots/run.mjs --zones drownedKeep --boss lighthouseCrab --part boss --lvl 30 --weapon rare --skills good --tries 4 --seeds 201,202 --out b.json; python3 docs/handover/job19/by.py b.json`
