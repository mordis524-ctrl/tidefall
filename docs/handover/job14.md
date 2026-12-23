# Job 14, Vesperlock: handover (Dec 23, second helper)

Branch `job14-vesperlock`. Switch `vesperlock` (off). Everything about him in one file: `js/data/vesperlock.js`.


## Second try (Dec 23, afternoon, branch `job14-second`)
- You stay in sight: `HERO` + `see` in js/fx/vesperGlass.js clear his glass around you, he lands beside the plate (`landM`, `beside()` in the brain), and your shape shines through his body (`unveil`, js/status/shineThrough.js).
- Painted anew in js/fx/vesperFx.js: claw (`vesperStab`), road (`vesperRoad`), cracks (`vesperCracks`), ring, doors that break into pieces (`cutLeaf`). Arrows on the ground instead of a sign: `wayOn` in js/boss/vesperProps.js.
- js/boss/acts/vesperlock.js: the eye lies behind the keyhole; the death begins with the blow, a step and his fall (`HURT`, `after`).
- Footprints bigger and worn into the grass; flowers in his circle sink while he fights (`flowers` in js/bellwake/vale.js).
- Bots (`good`, 5 potions): 22 of 30 wins, before 18 of 24. Wins: Warrior 163 to 193 s, Ranger 87 to 103, Mage 110 to 136. They manage the trick less often (1.8 a fight, before about 3).
- Checked: vesper.mjs all good, falling and coming back twice, a hero from an old save (`fall.mjs new|old`). Pictures: `judgeb.sh`, `judgeb2.sh`, `footb.sh`.

## State: finished, waits for the blind scorer
| Checked | Result |
|---|---|
| Bots at level 35 (`tools/bots/duel.mjs`) | wins take 146 to 196 s as Warrior, 114 to 135 s as Mage, 94 to 124 s as Ranger. The new middle bot `good` wins 18 of 24 with 5 potions and 5 of 24 with 2 potions (what you have when you try again) |
| Co-op | `tools/coop/vesper.mjs --boss vesperlock` all good (each move, a door the friend raised, the trick, his fall), two bots beat him, rules.mjs and looks.mjs all good. scenes.mjs (the Captain) says WRONG for his R with seed 123 and is all good with seed 7: his salvo has random gaps and the test stands in one. See "Open" |
| Switch off | Bellwake looks and draws the same as main (main of Dec 23, about 1 pm, is merged in). Only the dice of the rare events fall differently |
| Draw calls | right at his door 82 instead of 74 (11%), fewer triangles; the shut boss door is now drawn as one piece in every zone |
| Sounds | every warning of his was far too quiet (latch, key, claw, leap, lock): fixed with `code` in js/data/sounds.js |
| Loot, stones | check-loot.mjs and check-stones.mjs all good |
| No hint | nothing in js/map, js/quests, js/data/lines or worldMap.js names him |

## Changed by the second helper
- `js/boss/door.js`, `js/boss/doorPaint.js`: a shut door is one mesh per material (`still`), three when a leaf moves. `own` = the paint's place in its own piece.
- `js/boss/entrance.js`: the door's lamps also wake before the first scene (they stayed dark until you touched the door, in every zone).
- `dusk` in js/data/vesperlock.js: how dark it gets while he folds. "Caught by his own wall!" is a small note at the top now, so he is not covered.
- `tools/bots/bot.js` skill `good` (same line as on job10-tollkeeper), `tools/coop/run.mjs --boss`, `tools/coop/vesper.mjs`.

## Open
- Co-op has no open world yet: he can't be met there. The co-op check borrows the dungeon's boss room, with less health.
- COOP.build does not have to go up for him: his messages go through the same `boss` message as every boss.
- Pictures: /home/claude/work/judge14, made with docs/handover/job14/judge.sh and judge2.sh.

## Where things are
| What | Where |
|---|---|
| Place, model, moves, numbers, colors | `js/data/vesperlock.js` |
| Brain with share()/mirror() | `js/boss/vesperlock.js` |
| Thresholds, one-way doors, walls of light, the circle | `js/boss/vesperProps.js` |
| Effects, the stained glass shader | `js/fx/vesperFx.js`, `js/fx/vesperGlass.js`, settings `vesper...` in `js/data/animations.js` |
| Entrance and death | `js/boss/acts/vesperlock.js`, door part `HIS_DOOR` in `js/data/bossEntrances.js` |
| His door in the Vale, the footprints | `js/bellwake/shutGate.js`, `js/bellwake/vale.js` (clearing) |
| Name (style `glass`), bar (`vesper`) | `js/boss/nameArt.js`, `tools/boss-names.py`, `js/data/bossBars.js` |
