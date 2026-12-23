# Job 14, Vesperlock: handover (Dec 23)

Branch `job14-vesperlock`. Switch `vesperlock` (off). Everything about him in one file: `js/data/vesperlock.js`.
**State (lead, Dec 23, 10:50 am, from the commits; the helper stopped when usage ran out at about 9 am):** it runs. All moves work, colors, glass and talons were reworked, sounds, aura, warm-up and the test link are in, the footprints can be read from the game camera, bots can duel him (`tools/bots/duel.mjs`), his eye sits in the lock. Steps 1 and 2 under "Next" are done or nearly done. Look at everything once more, then go on from step 3. Test scripts: docs/handover/job14/ (they use /home/claude/work/job14 and harness.mjs).

## Done (files)
| What | Where |
|---|---|
| Place, model, moves, numbers, colors | `js/data/vesperlock.js` |
| Brain with share()/mirror() | `js/boss/vesperlock.js` |
| Thresholds, one-way doors, walls of light, the circle | `js/boss/vesperProps.js` |
| Effects, the stained glass shader | `js/fx/vesperFx.js`, `js/fx/vesperGlass.js`, settings `vesper...` in `js/data/animations.js` |
| Entrance and death | `js/boss/acts/vesperlock.js`, door part `HIS_DOOR` in `js/data/bossEntrances.js` |
| His door in the Vale, the footprints | `js/bellwake/shutGate.js`, `js/bellwake/vale.js` (clearing) |
| Name (style `glass`), bar (`vesper`) | `js/boss/nameArt.js`, `tools/boss-names.py`, `js/data/bossBars.js` |

## Next, in this order
1. Sounds in code + `wish` rows, the aura Homeward Wings, the switch in newLooks.js, warm-up (js/game/warmFight.js).
2. First run: `?bossTest=vesperlock`. Look at every move, the scenes, the bar, the name.
3. Scripted hero: 2 to 3 minutes at level 35. Tune health (`hp` in js/data/enemies.js) and damage.
4. Co-op check, sound check, loot check, draw calls, Bellwake unchanged with the switch off.
5. Pictures for the blind scorer in /home/claude/work/judge14.
