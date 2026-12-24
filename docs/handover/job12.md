# Job 12, The Unfinished: handover (Dec 24, midnight)
Branch `job12-unfinished`. State: on main behind his test link. First blind score 7.5. The second and last try on the looks is on the branch and waits for its blind score (pictures: judge12b).
Test links: `?bossTest=unfinished&cls=warrior&lvl=16` (also ranger, mage, rogue, summoner).

## Files
| What | Where |
|---|---|
| Every number, room, colors, model, clip times | `js/data/unfinished.js` |
| Brain with share()/mirror() | `js/boss/unfinished.js`, ways between the tiles `js/boss/hexPaths.js` |
| Floor, anvils, the thrown plate | `js/boss/unfinishedProps.js` |
| Every living flame (one draw) | `js/boss/unfinishedBlaze.js` |
| Heat in armor, cape, furnace, sword | `js/fx/unfinishedSkin.js` |
| Effects | `js/fx/unfinishedFx.js`, settings at the end of `js/data/animations.js` |
| Entrance, death | `js/boss/acts/unfinished.js`, times and pace in `js/data/bossEntrances.js` |
| Name `forged`, bar `forge`, sounds `unfin...` | `js/boss/nameArt.js`, `js/data/bossBarForge.js`, `js/audio.js` + `js/data/sounds.js` |
| Model and clips | `tools/atelier/unfinished` (rig.py = how wide he is, moves.py = clips; times must match the data) |

## The fight (damage at boss level 1, health 10000, weak to frost, resists burning)
| Move | Numbers |
|---|---|
| Plain chain of three | 83, 83, 88. Warnings .85, .54, .8 s |
| Rush | whoever is more than 5.6 m away: he runs in, third blow on their spot, 76. Warning 1.25 / 1.1 / 1.0 s |
| Q Rough Cut (huge) | 86, later two cuts of 66. Warning 2.0 s, later 1.5 s and .7 s more. 6.6 m. Leaves a burning half ring. Open 2.2 / 1.5 / 1.4 s |
| W Quench (huge) | 79, warning 1.9 s, 5 or 6 ways between the tiles, 1 / 2 / 3 sets, a second apart. Open 2 s or longer |
| E Missing Piece | 81 out and back, warning 1.05 s. An anvil in the way catches it: open 2.3 s |
| R The Last Blow (huge) | 82, warning 3.2 s, no roll helps, only behind an anvil. Phase 3: again after 2.05 s from another place. Open 2.8 s |
| Trick | 5 hits from the front into the open furnace: he chokes, 3.6 s on one knee |
| Arrows | the Ranger does 45% damage until he is open (`arrows`). The game says so once |
Q, W and R are never followed by another blow. While he winds up for Q and W a ring of fire runs in to his feet and four beats get faster.

## Bots (`good`, level 16, rare weapon, 5 potions). All rounds since the classes were first close to each other, none left out
| Round (seeds) | Warrior | Ranger | Mage |
|---|---|---|---|
| 61-64 | 10/16 | 8/16 | 6/16 |
| 71-72, faster tempo | 2/8 | 3/8 | 2/8 |
| 81-84, the same numbers | 2/16 | 7/16 | 8/16 |
| 91-94, softer chain, R 82 | 8/16 | 8/16 | 7/14 (two fights cut off by a time limit) |
| 101-104, W 83, R 86 | 8/16 | 5/16 | 2/16 |
| **111-114, FINAL numbers (between the last two)** | **4/16**, 163 to 181 s | **6/16**, 131 to 150 s | **8/16**, 118 to 141 s |
So about 4, 3 and 2 tries. 16 fights are a rough measure: the same numbers gave a Warrior 2 of 8 and 2 of 16, a Mage 2 of 8 and 8 of 16. The Mage is a little easy.
Only 4 fights each: Rogue 2/4 (108 s, short), Summoner 1/4, Warrior 2/4 after the last merge. No single hit takes more than 48% of a Mage.

## Co-op
rules, looks, scenes: all good with `--boss unfinished`. Once after the last merge rules said "the guest drops out and finds the way back" was wrong; it was good before and in the run after, and on plain main. Not looked into.
Real fights (`run.mjs --from boss --lvl 16 --skills careful,good`): 3 of 3 won, the last one on the final numbers in 186 s, bodies .03 m apart on average, 2 m at worst. Two players have it easy.
scenes.mjs waits .8 s longer for a death now: his takes 6.8 s.

## Draw calls, hitches, sounds
Standing 123 (209 once the lava behind the camera's edge is in the picture), most in a move 218. After the merge no new measurement of plain Ember.
Shaders built in the middle of the fight: two for the hero's own body the first time he is hit. They are not his. None in W, E, R, the rush, the trick or phase 3.
All 23 sounds: no clipping (peaks .11 to .63), loudest .4 s from -33 to -15 dB; the Tollkeeper's go from -30 to -14. All made in code. Their moments were checked in the code, not by ear.

## Fixed on the way
- The fire line of Quench that is meant for the hero ran backward when he stood straight ahead.
- The friend never heard the plate come back. `env.hint` did not exist, so no hint ever showed: he has one now. **The Tollkeeper calls the same missing `env.hint`.**
- `arc()` in tools/atelier/boss/clips.py made a mirror instead of a half turn.
- The short entrance started its clip .2 s behind the picture.

## Second try on the looks (after the blind score 7.5)
1. **Flames** (`js/boss/unfinishedBlaze.js`, still one draw): eight painted shapes, drawn in four layers of heat over ALL flames, so fires that touch melt into one body. Each flame has a `root`: it holds on to blade, cloth, bone or floor, and `settle` moves it after his clip, never a frame late. Floor fire is thin around the hero.
2. **Ignition:** the light starts at the bottom of his ribs and climbs (`skin.climb`), then his eyes come on. Fire only behind his shoulders. Pace changed: about 9.6 s in all by the table, not filmed again.
3. **Stun** (clip `stunned`): one knee, upright, sword beside him, furnace wide open (`skin.gape`), the red mood ends at once, stars close to his head (`starsUp` in js/data/enemies.js, a new field any enemy can use).
4. **Blows:** the swing is one crescent without a straight edge, less fire on the blade in the blow, real cracks, rings of flames instead of a smooth ring. The plate is bigger, glows, burns, and lies cold in his death.
5. **Phase 1:** head and shoulders up in idle and walk (`ROUGH`), light from above and a cool rim on the plates.
6. Seams step back while a warning is out (`props.quiet`). The wave of The Last Blow is twice as thick.
7. **Bar** `js/data/bossBarForge.js`: his sword, his helmet, and a chalk point that was never forged.
Hit times, numbers and warnings are untouched, so no new bot run. scenes.mjs was good on the version before the last polish.

## Weak, or not checked
- From the game camera his blade is thin when he holds it upright, and in phase 1 he is still a dark figure on a dark floor.
- In phase 3 the third set of Quench is a lot to read. The knees still have a flat yellow patch close up.
- He throws with one hand and holds the sword with the other; in the entrance he takes it off the wall with one. Everywhere else both hands are on it.
- Not checked: ears, Hard, a phone, WASD, a real graphics card, his real room, the choke done by a real player (only through the test panel; bots don't try for it).

## Lines for the lead
- js/data/newLooks.js, in the block that reads `?new=` (already on the branch, commit "LEAD: switches"): `if (P.get('bossTest') === 'unfinished') NEW.bossDoor = NEW.glassTide = true;`
- COOP.build is 15 here: main already had 14.
- AGENTS.md: "**The Unfinished:** everything about him is in `js/data/unfinished.js`; brain `js/boss/unfinished.js`, room `js/boss/unfinishedProps.js` (`ZONE.forgeRoom`), flames `js/boss/unfinishedBlaze.js`, heat `js/fx/unfinishedSkin.js`, effects `js/fx/unfinishedFx.js`. Model and clips: `tools/atelier/unfinished` (clip times must match the data). A brain may set `e.takes` (share of damage he takes). Test: `?bossTest=unfinished`. Notes: docs/handover/job12.md."
