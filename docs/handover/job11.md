# Job 11, The Hush: handover (Dec 24, just after midnight)

Branch `job11-hush`, pushed. **State: finished, waits for a blind score.** Second pass over a first version nobody had reviewed. She stays on her test link.
**Test link:** `?bossTest=hush&cls=warrior&lvl=10` (also `cls=ranger`, `cls=mage`, `cls=rogue`, `cls=summoner`). The panel on the left fires every move, phase and scene.

## Files
| What | Where |
|---|---|
| Model, moves, every number, room, colors | `js/data/hush.js` |
| Brain with share()/mirror() | `js/boss/hush.js` |
| Floor, ice pillars, feathers, train and mantle, prints, the light behind her | `js/boss/hushProps.js`, places from `ZONE.hushRoom` (`{ floor: [x, z, r], pillars: [[x, z]] }`), else `HUSH_ROOM` |
| Effects | `js/fx/hushFx.js`, settings `hush...` in `js/data/animations.js` |
| Light behind her mask, veins, frost when she dies | `js/fx/hushSkin.js` |
| Frosted screen in Silence | `js/fx/hushFrost.js` |
| Entrance and death | `js/boss/acts/hush.js`, times and pace in `js/data/bossEntrances.js` |
| No sound at all / no music | `quietWorld` in `js/audio.js`, `holdMusic` in `js/music.js` |
| Rig, clips, paint | `tools/atelier/hush`. The seconds in moves.py must match `HUSH_BODY` |

## The fight (damage at boss level 1, health 7000)
| Move | Numbers |
|---|---|
| Plain chain of three | 56, 56, then 90 on one spot. Warnings .7, .5, .75 s |
| Q Clean Cut | 103, warning 1.55 s (1 s when it follows another move), lane 3.6 m wide through the room. She ends up behind you, open for 1.2 to 1.5 s. From phase 2 the lane stays frozen and slows |
| W Footsteps | gone; prints show the way. Strike 105, warning 1.4 s, radius 6.4 m. 1, 2, 3 strikes per phase. Open 1.5 s after the last |
| E Falling Feathers | 94 each, at most one hit per .8 s. Every mark is there 1.2 s before its feather |
| R Silence | at 66% and 33%, then every 23 s. Three pairs of crossing cuts, 105, 5.4 m wide, warning 1.5 s. Where two cross, one counts. Open for 3.2 s after |
| She hears you | who takes 2 to 3% of her health from farther than 6 m: she vanishes and stands beside them, blade drawn, .7 s warning |
| Her train of feathers | from farther than 5 m she takes 56% of the damage (not while she is open). A line on the screen says so |
| Trick | a feather that stands near her shines: roll through it, it cracks her mask: 3 s of free hits |

**What makes the big ones big:** Q, W's strike and each cut of R have a slow wind-up pose (the clips were made again), the shadow of her blade grows over her until the blow (`loom`), and an opening after. Everything else keeps its speed.

## Changed in this pass
- **Seen from the game's camera:** 7 m instead of 6.1, darker body with the pale specks on arms and shins gone, the floor from pale to deep blue, a pale light that always stands behind her (`back`), a train of nine feathers from phase 1 (five stand up in phase 2, all nine in phase 3), dim free-hits shine (the usual one washed her out so that she looked see-through).
- **Bugs:** where two great cuts crossed both hit (a full Mage died from one blow). Overlapping feathers could hit five times in a second. The silence ran by the computer's clock, so a pause pulled it away from the cuts; its times also overlapped, so the second and third cut were cut off. The dry crack that warns you was much quieter than a normal hit. The entrance camera cut her head off at the new size.
- **Entrance:** own pace, 9.4 s the first time, 3.1 s after that, the name stands about 3 s. **Death:** the glaive no longer crosses her face.
- New tool `tools/atelier/boss/sounds.mjs`: which sound starts when, against the real hit. `tools/bots/bot.js` now writes `dealt` (from how far away the boss lost its health).

## Tested
RESULTS

## Lines for the lead
- js/data/newLooks.js: already on this branch, in the block that reads `?new=`: `if (P.get('bossTest') === 'hush') NEW.bossDoor = NEW.glassTide = true;`
- js/data/coop.js: `build: 12`, already on this branch.
- AGENTS.md: "**The Hush:** everything about her is in `js/data/hush.js`; brain `js/boss/hush.js`, room, feathers and the light behind her `js/boss/hushProps.js` (`ZONE.hushRoom`), effects `js/fx/hushFx.js`, mask `js/fx/hushSkin.js`. Model and clips: `tools/atelier/hush` (clip times must match the data). Test: `?bossTest=hush`. All sound off for a moment: `quietWorld` (js/audio.js); no music: `holdMusic` (js/music.js). Which sound plays when in any boss fight: `tools/atelier/boss/sounds.mjs --boss <id>`."
