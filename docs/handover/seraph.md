# The Winged One (Meshy boss test): handover
Branch `test/meshy-boss`, only her own files, nothing in the game uses them. Working title only: no name, no story, no place until the owner decides. No Meshy credits were spent.

## State, Dec 23, second visit: the fight is built
- `seraph-test.html` = the fight (options `&god`, `&hp=40`, `&phase=2` or `3`, `&cls=mage`). `seraph-test.html?look` = only her, with a button for every move.
- 15 clips: idle, glide, slam, sweep, cut2, cut3, feathers, rip, rise, aloft, kneel, free, stagger, roar, death.
- **Quick attacks:** two cuts, three cuts (the third is a jump), sweep (one sword and one wing; behind her is safe).
- **Dive:** both swords stick in the floor, free hits. From phase 2 two dives in a row, only the last one sticks.
- **Feather rain:** feathers fall and stick, then she pulls them back along marked lines. Stand between the lines. Then she is out of breath, free hits.
- **Her shadow** (start of phase 2 and 3, then every 48 s): she is gone, moonlit gaps between the feathers are safe, the light moves 3 or 4 times, then she dives. Longest opening.
- **Phases** at 66% and 33%: faster, never harder hitting. Phase 2: 5 blades behind her head. Phase 3: 11 blades, black and blood-red wings, the feather lines come in two halves.
- Entrance about 9 s (the roll key skips it once she has landed), a close-up at every new phase, a death seen from close by.

## Fair: what was checked
- No hit over 47% of a Mage's full health (590 at level 30). `cap` in js/data/seraph.js holds every hit under 48% of the hero's own health, whatever he wears.
- Nothing stacks. After a hit no other one lands for 0.45 s. One hit per feather wave.
- A test player who only walks (6.5 m/s, a quarter second to react, never rolls) avoided nearly everything: 2 to 6 hits in 90 s. A Mage who never moves dies after three or four hits.
- Two whole fights with a test player took about 2 min 20 s and 2 min 50 s (its damage is a guess, not a real hero). No page errors. Not tested on a real graphics card, and nobody has played it by hand yet.

## Blind scores (a scorer who saw only pictures, without names)
| | Looks | Movement | Scariness |
|---|---|---|---|
| Winged One, first try | 8.4 | 7.5 | 7.7 |
| **Winged One, second try** | **8.7** | **8.2** | **8.2** |
| The Tollkeeper (first / second scorer) | 8.6 / 8.3 | 7.9 / 7.8 | 6.3 / 6.4 |
| The Long Arm (first / second scorer) | 7.1 / 7.3 | 6.8 / 7.0 | 7.9 / 7.7 |

Movement was judged from single frames, not from a film. After the second score only the sweep's mark was made smaller (it was wider than the slash).

## Needs owner review (two tries are used, all under 9)
1. From above, her dark body gets lost between the bright wings.
2. Her landings could be heavier: more broken stone and dust.
3. Wing tips and raised swords leave the top of the picture for a moment in the high wind-ups.
4. Her wings can cover the hero for a moment after a sweep or when she lands on him.
5. The marks of the falling feathers are small, and the straight sword trails look a bit flat.

## Where things are
| File | What |
|---|---|
| `js/data/seraph.js` | every number and color, also the order of her attacks (`cycles`) |
| `js/boss/seraph/fight.js` | the rules |
| `js/boss/seraph/feathers.js` | feathers, their marks and lines, the blade crown, sword trails |
| `js/boss/seraph/shadow.js` | her shadow (`safe()` is the same math as the picture), cracks, rings, glow |
| `js/boss/seraph/field.js`, `testPage.js` | the stage and the page |
| `js/audio/seraphSounds.js`, `js/data/bossBarSeraph.js` | sounds made in code, health bar |
| `tools/atelier/seraph/` | the model and her moves. `peek.py <clip>` = a quick look at a move without the game |

## Watch out
- Clip hit times (`hit=` in clips.py) and `wind` in the data belong together: a warning must never be shorter than .5 s.
- She is drawn 1.42 times her model size (`size`). Everything that hangs in the world (cloak, crown, trails) is updated after everybody has moved, in `vista` on the test page. A real place in the game must do the same.
- Co-op is not built (`share()` and `mirror()`).
