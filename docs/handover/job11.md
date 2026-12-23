# Job 11, The Hush: handover (Dec 23)

Branch `job11-hush`, worktree /home/claude/tf-job11. Test link: `?bossTest=hush&cls=warrior&lvl=10` (also `cls=ranger`, `cls=mage`).
**State:** model, clips, paint, fight, room, effects, scenes, name, bar and sounds are in and run without page errors. Looks are in their second round. Bots and co-op: not run yet.

## Files
| What | Where |
|---|---|
| Model, moves, numbers, room, colors | `js/data/hush.js` |
| Brain with share()/mirror() | `js/boss/hush.js` |
| Pale floor, ice pillars, feathers, mantle, prints | `js/boss/hushProps.js`, places from `ZONE.hushRoom` (`{ floor: [x, z, r], pillars: [[x, z]] }`), else `HUSH_ROOM` |
| Effects | `js/fx/hushFx.js`, settings `hush...` in `js/data/animations.js` |
| Light behind her mask, veins, frost when she dies | `js/fx/hushSkin.js` |
| Frosted screen in Silence | `js/fx/hushFrost.js` |
| Entrance and death | `js/boss/acts/hush.js`, times in `js/data/bossEntrances.js` |
| No sound at all / no music | `quietWorld` in `js/audio.js`, `holdMusic` in `js/music.js` |
| Rig, clips, paint | `tools/atelier/hush` (moves.py seconds must match `js/data/hush.js`). `../boss/clips.py` learned `edge` (where the blade looks) and `fan` (feathers) |

Test scripts and step files: /home/claude/work/job11 (shoot.sh, bots.sh, coop.sh, t1 to t3.txt). Raw models with painted pictures: /home/claude/work/job11/raw.
