# Danger marks and the castle guardian: handover (Dec 24, evening)

Branch `tonight/boss-marks`, chat 2 of tonight's three. Everything is off: switches `dangerMarks` and `duskGuardian` (js/data/tonightSwitches.js).
**State: finished, ready to merge.**

## For the lead
1. **js/data/newLooks.js**, two lines in `NEW` (tonightSwitches.js then needs no change, it only fills in what is missing):
   ```js
   dangerMarks: false,   // the tide seal by the names of elites, rares and bosses: how dangerous he is for YOU (js/data/bossMarks.js, js/marks/)
   duskGuardian: false,  // Orren, Keeper of Dusk, as the brutal guardian of Larkglass Castle (js/data/duskGuardian.js, js/boss/orren.js)
   ```
   Suggestion: switch both on together. He is the boss the marks were made for.
2. **AGENTS.md**, two paragraphs:
   - **Danger marks (`dangerMarks`):** numbers, colors, words and who stands where: `js/data/bossMarks.js`; code `js/marks/` (rules, drawing, world, the moment it turns gold, map pins); page `boss-marks-test.html`; `node tools/check-marks.mjs`. A new boss = one row in `PLACES`. Elites, rares and enemies with a name need nothing. Secret bosses: no row and `secret: true`. The hero remembers in `hero.bossMarks` (old heroes start empty). `marks.stand(e, on)` = a mark for somebody who only stands there and is no enemy yet.
   - **Orren (`duskGuardian`):** everything a person may want to change is in `js/data/duskGuardian.js`. Brain `js/boss/orren.js`, things on the floor `js/boss/orrenProps.js`, paint `js/fx/orrenPaint.js` and `orrenSkin.js`, entrance and death `js/boss/acts/orren.js`, the gate and his sleep `js/bellwake/duskGate.js`, sounds `js/audio/orrenSounds.js`, body `tools/atelier/orren/build.sh`. Never below level 30 (`minLevel`). Tests: `?bossTest=orren`, `node tools/bots/duel.mjs --boss orren --lvl 18`, `node tools/speed/hitches.mjs . boss:orren`.
3. **docs/TEST_LINKS.md** (base `https://mordis524-ctrl.github.io/tidefall/`):
   | What | Link | Question |
   |---|---|---|
   | Danger marks in Bellwake | `?play&zone=bellwake&lvl=12&new=dangerMarks&valeSpot=brass` | Do you see at a glance who is too strong? |
   | All marks on one page, with the moment it turns gold | `boss-marks-test.html` | Does the healing feel good, sound too? |
   | Orren, the fight | `?bossTest=orren&lvl=30` | Brutal but fair? Try `lvl=18` too |
   | Orren, the real way: his watch, then he wakes | `?play&zone=bellwake&valeSpot=court&lvl=30&new=duskGuardian,dangerMarks` | Is he frightening? |
4. **HANDOFF.md:** the sections below can be cut down to an entry.
5. **COOP.build does not have to go up.** His messages go through the same `boss` message as every boss, the marks send nothing.
6. The rows in docs/ONE_WORLD.md ("How dangerous somebody is") are in this branch.

## Danger marks
- Small kite = elite, rare, somebody with a name. Big round seal = boss. White and whole: up to 2 levels above you. Orange with thorns: 3 to 5. Red and broken: 6 and more. Each has its own outline, so color is never needed.
- A boss who was red once and is now in your reach turns gold: the crack closes, a small sound, his mark glows until you have beaten him. Several at once come one after another, at most three.
- A boss you have seen stays on the map with mark, name and level. Bosses who are secret get nothing before they are awake.
- Quiet and small while somebody fights you up close. For a boss with the big bar the mark sits at the bar.
- With two players everybody sees his own colors.

## Orren
| Move | What it does | Way out |
|---|---|---|
| Plain blows | strings of one to three; the hour hand comes later than you think | step out |
| Q The Long Hand | stabs down a lane, then sweeps a quarter clockwise | go against the clock |
| W Forty Stolen Songs | rings of birds, each with one teal rest | stand in the rest, or roll |
| E Half Past, from phase 2 | a cross, then the lanes between | step into where it just struck |
| R Midnight, phase 3 | eight strokes over the whole court, only the hours where the birds sing are safe | follow the birds |
| The same evening, again, from phase 2 | he leaves a violet copy that repeats the move | remember it |

Two tricks stop his clock (1.5 times the damage): lead him into the sweep of his own copy (3.6 s), or come through midnight untouched (5.2 s).
No blow takes more than 62% of full health. Every big attack is drawn on the floor before it lands.

**Reward I picked:** the aura "The Dawn Chorus" (little birds of light that circle you), only from him, and one certain orange weapon the first time. Good for bragging, no extra power that lasts.
**The gate** stays sealed. When he falls, four lit windows over it go out one by one. Nothing says who is behind it. Vessa's small quest ends with him. He can be called back: "Wind his key again".
**Falling:** 2.5 s, then you stand in the court again and his guards don't come back.

### Bots, epic weapon, 5 potions, 6 fights each (wins)
| Level | Player | Warrior | Ranger | Mage |
|---|---|---|---|---|
| 18 | good | 0 | 0 | 0 |
| 18 | careful | 0 | 1 | 0 |
| 18 | almost perfect | 2 | 2 | 0 (four times he had under 7% left) |
| 25 | good | 0 | 1 | 0 |
| 25 | careful | 6 | 3 | 4 |
| 25 | almost perfect | 6 | 5 | 5 |
| 30 | good | 1 | 4 | 2 |
| 30 | careful | 5 | 6 | 4 |
| 30 | almost perfect | 6 | 6 | 6 |

Clumsy bots at 30 won 0 of 15 (an earlier round, almost the same numbers). A win takes about 2 minutes as Ranger, 2.5 to 3 as Mage, 3.5 to 5 as Warrior.
The bots react in .2 s (almost perfect), .33 (careful), .45 (good). New in tools/bots/bot.js: `perfect`, and his moves.
**Dials:** `ORREN_HEALTH` (15500), `ORREN_BLOW` (24, all his damage), `ORREN_MERCY` (.62).

## Scores
A blind helper scored stills once. After that I changed what was weak and scored it myself, so the right column is not blind.
| | Blind | After, mine |
|---|---|---|
| His body, how frightening | 7 | 8 (larger, face turned up, angry eyes, no rosy cheeks) |
| Plain blow / Q / E | 8 / 8.5 / 8 | the same |
| W | 7 | 8.5 (red front, teal rest) |
| Midnight | 8 | 8.5 (red instead of violet) |
| His clock stops | 7.5 | 8.5 (gold ring that runs out, stars at his head) |
| The fight at a glance | 7.5 | 8 |
| Court and gate | 8 | 8 |
| Entrance and name | 8 | 8.5 |
| Death | 7 | 7.5 |
| Danger mark and map | 6.5 (it was small beside the sleeping Orren) | 8 (a quarter bigger) |

## Weak
- **Death:** he sits down and is gone in a burst of pieces. A real collapse needs a new clip (tools/atelier/orren/orren_dusk.py, `undone`).
- His shapes come from the friendly Orren: skirt and hat stay a bit cute.
- Gray halos around windows in close scenes: the contact shade of the whole game (js/graphics/post.js). Not touched.
- The front lanes of E end under the skill buttons.
- Ranger wins faster than the others.
- World tab of the map shows no marks, only the zone's own page.

## Checked
Switches off: Bellwake, the castle, Applebell, Keep, Redmoon, Captain, Vesperlock, demo draw exactly as many calls and triangles as main. The old castle fight with the switch off: watch, Orren at your level, dawn, as before. On: the whole way twice (watch, waking, falling twice, winning, sealed gate, calling him back), also with a hero saved on Dec 17. Together with `vesperlock`. 0 programs built in his fight, 110 to 160 draw calls. check-marks, check-loot, check-stones, check-map, check-titles, check-lines and tools/coop/rules.mjs. Sounds measured for loudness.

## Not checked
A person playing it. Sound by ear. Real frame rate on a real graphics card. Orren with two players (the open world has no co-op yet). Low graphics and Reduced flashes in his fight. A phone.
