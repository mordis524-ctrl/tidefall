# The open camera test: where it stands

A camera behind the hero, 3-hit attacks and a jump. Only in the Dandledown, only the Warrior, only normal enemies, only alone. Switch `openCamera`, **off for everybody**. The owner's order and answers: docs/research/19-open-camera.md; big worlds: topic 20. What he decided later than that page is in the first chapter here.

**To play (works once this is on `main`):** `?play&zone=bloomland&lvl=14&new=openCamera` (the switch turns on `bloomland`, `windmill`, `controller`, `quickDodge` and `heroRuns` by itself). `&fps` = the meter, `&noarrival` = without the first film.

## His rules for this test
- Pressing and holding both always work, no setting. Three hits, the third is the big one. Light and heavy can be mixed. A good rhythm gives 10% more, holding has no punishment, nothing breaks the row.
- No parry, no block. A dodge at the last moment gives a small bonus. Enemies come from all sides at once. Holding does as much damage as the automatic swing does now.
- Controller first. No harm from falling, no invisible walls in the air. Nobody gets stuck.
- The old game stays exactly as it is. Merge only with the switch off. Read the board in docs/ONE_WORLD.md before every push.
- His hands decide, not our scores.

## Done
| What | Where | Checked by |
|---|---|---|
| **Camera:** all around, up 25 and down 65 degrees, over hills it rises, at walls it comes closer, thin stalks don't count, the hand always wins, a bit farther back in a fight, wider and closer when it looks up, stays under the arch when he walks below it | js/openCamera/rig.js, solid.js, numbers js/data/openCamera.js | `node tools/open/rig.mjs` (over the whole land without a browser) |
| **Hands:** caught mouse, free in every window, W A S D, controller, Settings (speed, distance, width of view, up and down reversed), buttons on the screen | hands.js, screen.js | `node tools/open/input.mjs` (real keys, real mouse, a pretend controller) |
| **3-hit attack**, soft aim, step up to the enemy, tiny stop, sparks, lock on, next target, late dodge, marks for blows from behind | combo.js (rules), fight.js, numbers js/data/openCombat.js | `node tools/open/combo.mjs`, input.mjs |
| **Jump**, light and heavy hit in the air, over the edge and back, sliding off rocks and roofs, one floating target at (-10, 80) | jump.js | input.mjs: 300 jumps all over the land |
| **Moves of the Warrior:** 3 light, 3 heavy, 2 in the air, slam, jump, fall, landing. His model is untouched, they are laid over his own | body.js, assets/models/open/warrior_moves.json, made by `python3 tools/open/moves.py` | `node tools/open/swings.mjs <folder>` (picture series) |
| **Speed:** what stands behind a hill isn't drawn, the windmill's pictures take 50 instead of 122 MB, and defeated creatures give back their two bone pictures (75 a minute piled up; the old camera still has this leak in the Dandledown) | hide.js, lighter.js, tidy.js | `node tools/open/hidden.mjs <folder>` (dot by dot), cost.mjs, long.mjs |
| **Looks from down here:** grass turns to the camera and grows all around him, rock instead of green teeth at the foot of cliffs, smaller health bars up close | cover.js and ground.js of js/land/bloom/, screen.js | `node tools/open/look.mjs <folder>` |
| **Switch off = nothing loads** | | `node tools/open/off.mjs` |

All tools need `THREE_DIR` or three@0.170.0 in /home/claude/cdn (`npm i three@0.170.0`).

## How it hangs together
`js/game/start.js` makes `G.open` (js/openCamera/index.js) after the land is built. It lends its keys to js/controls/scheme.js (nothing is saved), turns the held direction in moveKeys.js to where the camera looks, and hears mouse and keys before the old game does, so the old click rules never run. Shared files have one tagged line each: search **OPENCAM**. The hero still lives on a flat plane; the jump only tells the drawing side his true height (`lift.air`).
- **"He swings by himself when somebody is close"** later = call `combo.press('light')` in fight.js `step` when `choose()` finds somebody and no swing runs.
- **Two to four players** later: combo.js and rig.js know nothing of the page, one of each per hero. Hits go through `damageEnemy` like every hit. Not tried: `createOpen` returns null in co-op.
- **Another land:** `WHERE` in js/data/openCamera.js, and solid.js needs to know its big things. Another hero: his own clips, and `cls` there.

## What it costs (triangles in thousands / drawings, 1280 x 720, High, no graphics card here, so no FPS)
| Place | Old camera | Open, north | east | south | west |
|---|---|---|---|---|---|
| Balcony | 993 / 253 | 1330 / 343 | 716 / 245 | 558 / 239 | 744 / 222 |
| The Ribbons | 779 / 174 | 1205 / 263 | 742 / 251 | 658 / 263 | 776 / 224 |
| Foot of the mill | 1210 / 288 | 1005 / 209 | 908 / 259 | 879 / 313 | 894 / 232 |
| Puffwoods | 899 / 154 | 988 / 202 | 1319 / 298 | 844 / 260 | 840 / 177 |
| Shelves | 839 / 207 | 1182 / 278 | 667 / 192 | 733 / 216 | 1221 / 320 |
| Upland | 719 / 188 | 722 / 188 | 1021 / 265 | 1241 / 391 | 840 / 212 |

## Next
1. **Push and merge** (this chat had no write access to the repo on Dec 25; everything was built on a local copy). Then his answers.
2. Three rounds with a fresh helper who scores the world, the camera and the fighting (pictures and short series).
3. Not built yet: far trees as flat pictures with a soft change, plants that rise near the hero, a walk through the whole land to fix the worst, a side step of his own (it uses `quickDodge` now), a skirt that follows the new swings.
4. His two later wishes (docs/research/19-open-camera.md, end): over the bridge is checked, under it is built but nobody has looked at it yet; the plain 1 km land for measuring speed is not.
5. The closing list for him: buttons, scores, what looks bad, cost for the whole game, browser or engine, settings to add.
