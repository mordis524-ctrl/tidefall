# Job 19 / side chat B, The Lighthouse Crab: handover (Dec 24, after midnight)
Branch `job19-crab`, main merged at about 11:45 pm. **State: second round of looks finished, waits for a blind score.** His body and his picture are untouched.
**Test:** `?bossTest=lighthouseCrab` (a beach at night, he is level 30 or higher; `&lvl=30` for a fair fight, `&cls=ranger|mage`).

## Second round of looks (Dec 24, branch `n14-crab2`, waits for a blind score)
The first blind score was 7. Only looks changed here: no damage, timing, range or rule. Pictures 01 to 12 in docs/handover/job19/ are the new ones.
- **Shell trick:** lamp, shell and eyes are one light, one draw (`ray` in js/boss/crabLight.js, started by `light.back(x, y, z)`): gold from the lamp to the shell, a flash, pearl colors with running arrows into his eyes. `glint` in js/fx/crabFx.js is only splinters and a ring now.
- **Barrel Roll:** new look `crabWave` (`rollWave`): bow wave, walls of sand that break outward, strokes of speed. The lane stays in front of him while he rolls (`warn`, `speed` in `crabLane`). Legs, feelers and eyes are drawn in close by code (`skin.curl`), his clip and model are untouched.
- **His mood:** `brow` and `lids` in CRAB_WOUND. From the camera above, a lid half down looks shut, so his eyes turn up to you in phases 2 and 3 and while the lamp burns (`skin.watch`). The rays to the sides are gone: heat rises from the tower, a soft glow without a border lies under him.
- **Open to every blow:** `skin.tire(seconds)`, called by `expose`: the lamp gives out, the lids droop, mint arrows run toward him. The opposite of every orange warning.
- **Lamp and Lights Out:** the shaft goes from the lamp to the spot where its lane begins. Arrows run ahead of the edge that comes, embers trail behind (`light.spin`). The sea goes dark with the beach.
- **Grab and third blow:** the shadow of his open claw grows in the circle (`claw: 1`), the sand has a raised lip.
- **Beach:** painted with js/kit/groundStrokes.js (colors: `CRAB_LOOK.beach`), surf inside the north edge of the room, tide pools, four different shells (`CRAB_LOOK.shells`), foam around the rocks, moonlight on the water. All of it is flat or outside the room.
- **Entrance:** clumps and dust, the small claw stays low and his eyes come out early, the light of the name ends softly above the black bar.
- **Death:** drooping lids, one last beam that goes around and out to sea, then dark. Fixed: his clip ended .2 s before the scene, so he stood up again in the last moment.
- **Fixed:** one shader program was still built in his entrance (his ink line). It is drawn under the loading screen now.

| Checked | Result |
|---|---|
| hitches.mjs `boss:lighthouseCrab` | programs 0 (was 1) |
| Draw calls, same moments before and after | 84 to 184 before (counted now), 86 to 184 after. The biggest rise is 5 or 6 draws, at his death. About 20% more triangles (rocks) |
| Co-op scenes.mjs `--boss lighthouseCrab`, rules.mjs | all good |
| Scene viewer, entrance and death | at most .52 (over 1 is bad). The entrance measures the same as before |

Not tested: looks.mjs, bots (no rule changed), a real graphics card, a phone, how long the sand takes to paint on a slow machine (2560 x 2560), and these looks in another zone, apart from the co-op checks.
Weak: in the roll his folded legs still look a little like spikes, and the bow wave is flat. When the beam points at the camera, the shaft over his body is very faint. Phase 3 is close to phase 2, only redder.
My scores (not blind): beach 8.5, Lights Out 8.7, death 8.6, shell trick 8.2, entrance and name 8.3, Lamp 8, phases 8, slam 8, Barrel Roll 7.8. Overall 8.3.

## What the first round did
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
