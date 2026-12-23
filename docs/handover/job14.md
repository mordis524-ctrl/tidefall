# Job 14, Vesperlock: handover (Dec 23)

Branch `job14-vesperlock`. Switch `vesperlock` (off). Everything about him in one file: `js/data/vesperlock.js`.
**State: written, never run yet.** See "Next" below.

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
