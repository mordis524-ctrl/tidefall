# Side chat D: no more hiccups (branch n10-speed)
**In one line:** every boss (entrance, all moves in three phases, death), every hero key, every enemy as plain, elite and rare, and a walk through Bellwake now build **0** programs while you play. Measured by the new finder, tools/speed/hitches.mjs.

## Before and after (same moves, same machine, before = main at 10:25 pm)
| | programs built while playing | most sent in one frame | slow game-code frames (over 12 ms) |
|---|---|---|---|
| Vesperlock | 31 -> 0 | 1.2 -> 1.2 MB | 7 -> 1 |
| Captain | 4 -> 0 | 3.2 -> 2.7 MB | 138 -> 0 |
| Tollkeeper | 5 -> 0 | 3.3 -> 3.0 MB | 88 -> 1 |
| Frost Troll | 6 -> 0 | 0.9 | 3 -> 0 |
| Forge Tyrant | 0 | 0.5 | 5 -> 1 |
| Bellwake, a walk with four fights and a world boss | 4 -> 0 | 7.0 -> 1.3 MB | 31 -> 1 |
| Vesperlock's gate in the meadow | 4 -> 0 | 7.1 -> 1.2 MB | 4 -> 0 |
| Elites and rares, Ember Depths | 11 -> 0 | 0.6 | 1 (the finder itself) |
| Necromancer (lichKing) | 4 -> 0 | 5.8 -> 0.7 MB | 54 -> 1 |
| Redmoon walk | 10 -> 6 | 13.1 -> 1.2 MB | 11 -> 5 |

The milliseconds come from a slow machine that ran two tests at once in the "before" column, so read the last column as "a lot" and "almost none". The first two columns are exact. The lead's own fix (5b4a774) took away the repeats; the rest is this branch.

## What was done
1. **The sea** (js/graphics/seaWaves.js): 12,321 points and their slopes were worked out by the processor in every frame. That was half of all game work in the Drowned Keep. Now the graphics card does it, same waves (slopes checked: equal to seven digits).
2. **Vesperlock:** the numbers written into his effects' code (size, turn, length of time, number of cracks) are handed over instead, so there is one program per look. The Frost Troll's safe spots had the same trap (one program per number of spots).
3. **Warm-up** (js/game/warmFight.js): waits for the hero's body (his see-through shape and his frozen look used to come late), draws the whole zone once (js/graphics/warmZone.js), every kind of enemy in elite line, rare paint, and rare plus status; minions; the Captain's columns, chain and flood; villagers; Redmoon's people.
4. **Bellwake:** ground is laid in four steps, one per frame. Trees, flowers and the castle are grown while loading. How much room a body takes is counted once per model, not once per enemy (a new camp cost up to 20 ms here).
5. **Models that come late** send one picture per frame (js/graphics/sendSoon.js).
6. **Tollkeeper's chain warning:** 43 -> 12 ms, it asked for the floor 16,000 times for nothing.

## The owner's note about Vesperlock ("a little slowdown during the fight, and the first door")
- The first use of each look and his entrance: fixed, see above.
- Slow all the time: I measured what each thing costs to paint. His fight costs the same as standing in Bellwake (254 to 264 against 262), his own effects are 4 to 10% of the picture. The entrance is up to 30% dearer, because he fills the screen. So I found no steady slowdown of his own. If he still feels one, please ask for a photo of the F8 meter.

## Weak, and not done
- **There is no graphics card here.** Programs and MB are exact; how it feels on his PC is not tested.
- Loading: 11 to 17 more programs are built behind the loading screen. Here it made no clear difference; on Windows the first visit may take a second or so longer.
- The ghost of the mark `leftBehind` (6 programs) is warmed when the hero wears it as the zone loads. Put on in the middle of a run, it still builds them once.
- In one of five runs with Vesperlock a single small shadow program (a crab in the meadow, after his death) came late. Not found why.
- Redmoon: the 5 programs left are the pet battle's Bud on the quay (js/battles/actor.js, not touched), 1 is the shadow of the hero's weapon.
- Not touched, because it is somebody else's: the minimap (js/map/atlas.js `map.update` asks `clientWidth` every time, which makes the page work out its layout; keep the size and ask on resize) and the bars in js/hud. Together they are about a third of the game code in a fight now, the largest part left.
- Idea, not done: the sky is painted first and then covered by the ground, about 5% of the picture.

## For the lead
- Nothing to add to newLooks.js or index.html. COOP.build stays.
- Merging, tried on a copy: job12-unfinished and job19-crab merge cleanly. job11-hush only in js/data/bossBars.js (BAR_OF: keep both lists), and that comes from main, not from here.
- With those three bosses merged, the finder still sees: The Hush 3 programs (the Frost Troll who falls in her entrance: stage his body too, he is loaded as `bossTroll` but not drawn), The Unfinished 1 and the Crab 1, both in the first second of the entrance.
- Line for AGENTS.md: "**Hiccups:** `node tools/speed/hitches.mjs . boss:<id>` must say programs 0. Never write a number that can change (size, seconds, level) into shader code with `toFixed`: hand it over as a uniform, or every value builds its own program in the middle of the fight. A brain whose room has things of its own gets `warm()`. Land and zone objects may have `waiting()` and `warm()` (js/game/warmFight.js)."

## How to test
`export THREE_DIR=...`, then `node tools/speed/hitches.mjs . boss:vesperlock bellwake foes:iceCaverns` (about 90 seconds). Old and new pictures side by side: `node tools/speed/cmp.mjs <old folder> . '?play&zone=bellwake&lvl=20&seed=3' '49,-82;27,-28'`. Done here for six zones and seven effects: no difference except things that move by dice. tools/coop/rules.mjs and looks.mjs: all good.

**Score: 8.5** for what can be measured. The rest is for the owner's PC to say.
