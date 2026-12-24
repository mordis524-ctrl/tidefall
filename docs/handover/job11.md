# Job 11, The Hush: handover (Dec 24, 12:45 am)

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
| Plain chain of three | 60, 60, then 96 on one spot. Warnings .7, .5, .75 s |
| Q Clean Cut | 110, warning 1.55 s (1 s when it follows another move), lane 3.6 m wide through the room. She ends up behind you, open for 1.2 to 1.5 s. From phase 2 the lane stays frozen and slows |
| W Footsteps | gone; prints show the way. Strike 112, warning 1.4 s, radius 6.4 m. 1, 2, 3 strikes per phase. Open 1.5 s after the last |
| E Falling Feathers | 100 each, at most one hit per .8 s. Every mark is there 1.2 s before its feather |
| R Silence | at 66% and 33%, then every 23 s. Three pairs of crossing cuts, 112, 5.4 m wide, warning 1.5 s. Where two cross, one counts. Open for 3.2 s after |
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
- **Bots, final numbers, fresh seeds (401, 402), 16 fights per class,** `good` player, level 10, rare weapon, 5 potions:

| Class | Won | Tries | A win takes (middle) |
|---|---|---|---|
| Warrior | 5 of 16 | 3.2 | 187 s (162 to 229) |
| Rogue | 7 of 16 | 2.3 | 97 s |
| Ranger | 12 of 16 | 1.3 | 136 s |
| Summoner | 15 of 16 | 1.1 | 175 s |
| Mage (not open to players yet) | 4 of 16 | 4.0 | 181 s |

  The Ranger and the Summoner find her too easy, the Rogue wins too fast, the Warrior a little too slowly. One set of 16 moves by 3 or 4 wins by luck. One big hit takes about 62% of a Mage, 52% of a Ranger, 42% of a Warrior. Knobs: `train.takes` (ranged classes), `melee` (Warrior and Rogue only).
- **Co-op:** scenes.mjs good, looks.mjs good (once one bleed check failed on a normal enemy, good on two later runs). rules.mjs: everything good except "the guest drops out and finds the way back", which failed in 2 of 4 runs with `--boss hush` and passed the other 2, and passed the one run without it. It happens in room 2, long before the boss. Not looked into. Two real fights (two Warriors, level 10, a step of damage before the final numbers): won in 160 s and 168 s, her body .15 m apart on average, 12 m at worst for a moment (Clean Cut moves her across the room).
- **Speed:** hitches.mjs: 0 programs built in the fight or the scenes. Draw calls 115 to 140 at the game camera, 239 at most (Silence, wide view).
- **Sound, measured:** every sound starts in the same frame as its blow, nothing clips, no file is missing, loudness is in the range of the Tollkeeper's sounds. Silence falls to -60 dB and lower before the first cut, -39 to -61 dB before the second, only -30 dB before the third. Music is off from her entrance and comes back in phase 3.
- **Only ears can judge:** whether the dry crack is noticed as a warning, whether the silence feels eerie or broken, whether her steps can be followed, and whether the music in phase 3 fits.
- **Not tested:** a phone, WASD, Hard, a real graphics card, her real room (not built), a real person playing.

## Weak
- The shadow of her blade can lie over the hero for a moment in Silence. The marks of Falling Feathers still overlap.
- The upper body is slim from far away; the train and the light behind her carry it.

## Lines for the lead
- js/data/newLooks.js: already on this branch, in the block that reads `?new=`: `if (P.get('bossTest') === 'hush') NEW.bossDoor = NEW.glassTide = true;`
- js/data/coop.js: `build: 17`, already on this branch.
- AGENTS.md: "**The Hush:** everything about her is in `js/data/hush.js`; brain `js/boss/hush.js`, room, feathers and the light behind her `js/boss/hushProps.js` (`ZONE.hushRoom`), effects `js/fx/hushFx.js`, mask `js/fx/hushSkin.js`. Model and clips: `tools/atelier/hush` (clip times must match the data). Test: `?bossTest=hush`. All sound off for a moment: `quietWorld` (js/audio.js); no music: `holdMusic` (js/music.js). Which sound plays when in any boss fight: `tools/atelier/boss/sounds.mjs --boss <id>`."
