# The Winged One (Meshy boss test): handover
Branch `test/meshy-boss`, only her own files, nothing in the game uses them. Working title only: no name, no story, no place until the owner decides. No Meshy credits were spent.

## State, Dec 24, part 3: hands, wrists, a new death, cleaner paint
- `seraph-test.html` = the fight (options `&god`, `&hp=40`, `&phase=2` or `3`, `&cls=mage`). The box on the left has three buttons: **Entrance** (9.2 s), **Short** (3.1 s, what you get when you meet her again), **Death** (7.6 s). A press also turns the sound on. `seraph-test.html?look` = only her, with a button for every move.
- **Hands:** armored fists with joints at the wrist and in every finger. The fingers are closed around a handle that lies across her palm, some of it shows on both sides. They can open, both do in the death.
- **Wrists:** `tools/atelier/seraph/arms.py` works out both arms for every frame: how the hand holds the sword, where the elbow is, how far the wrist bends. In all 15 moves the blade never comes closer than 46 degrees to the line of her forearm (measured in every frame, stabs too). In a few very fast frames (1 to 3 at a time) a wrist bends further than a real one could.
- **Death:** the left sword is knocked away, both knees, she holds herself up on the last sword and tries to rise, her fingers open, it slips away, she sinks onto her side, the open hand lies on the stone, one wing settles over her, the other lies flat behind her.
- **Paint:** smooth steel instead of blotches, gold only on real rims, ridges and spikes, plain steel blades with a glowing edge. No Meshy credits.
- Her name stays 3 s (`nameFor` in js/data/seraph.js).
- The attacks are the same as before: two cuts, three cuts (the third is a jump), sweep, dive, feather rain, her shadow. Phases at 66% and 33%: faster, never harder hitting.

## Fair: checked again after her reach changed
- Marks moved to where the blades really land: sweep 5.7 m (was 5.1) and turned a little toward the side the blade comes from, the jump's circle 1.8 m in front of her (was 1.4), dives 1.72 m (was 1.35).
- Hardest hit: 47% of a Mage's full health (590 at level 30). `cap` still holds every hit under 48%. The closest two hits were 1.0 s apart. Nothing stacks.
- A test player that only walks (6.5 m/s, sees a mark a quarter second late, never rolls) took no hit in 90 s in each of the three phases. It never makes a mistake, a person will. A Mage who never moves dies after three hits.
- Not tested on a real graphics card, and nobody has played it by hand yet.

## Own scores for part 3 (by the one who built it, not a blind scorer)
Hands 9, moves 9, death 9, paint 9. What keeps them from more: the wind-up hands are hidden behind her wings from some sides, and very close up the gold edges are still a little uneven.

## Next: part 4, the hard version (the owner, Dec 24)
A fight you have to get really good at, in the spirit of Malenia but her own character: speed, longer strings, delayed swings and small openings. Not more damage: the fair rules above stay. The walking test player shows there is a lot of room.

## Blind scores from the second visit, before part 3 (a scorer who saw only pictures, without names)
| | Looks | Movement | Scariness |
|---|---|---|---|
| Winged One, first try | 8.4 | 7.5 | 7.7 |
| **Winged One, second try** | **8.7** | **8.2** | **8.2** |
| The Tollkeeper (first / second scorer) | 8.6 / 8.3 | 7.9 / 7.8 | 6.3 / 6.4 |
| The Long Arm (first / second scorer) | 7.1 / 7.3 | 6.8 / 7.0 | 7.9 / 7.7 |

Movement was judged from single frames, not from a film. After the second score only the sweep's mark was made smaller (it was wider than the slash).

## Still open from the second visit
1. From above, her body was lost between the bright wings. The lighter steel helps, look at it again.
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
| `js/boss/seraph/field.js`, `testPage.js` | the stage, the page and its three buttons |
| `js/audio/seraphSounds.js`, `js/data/bossBarSeraph.js` | sounds made in code, health bar |
| `tools/atelier/seraph/` | the model and her moves. `peek.py <clip>` = a quick look at a move without the game |

## Watch out
- After a change in clips.py run ship.py and look at its list: `under 45` must be 0 everywhere. If her reach changes, change `r`, `plant`, `chop` and `lag` in js/data/seraph.js too. The times in `DIE` (fight.js) belong to the clip `death`.
- Clip hit times (`hit=` in clips.py) and `wind` in the data belong together: a warning must never be shorter than .5 s.
- She is drawn 1.42 times her model size (`size`). Everything that hangs in the world (cloak, crown, trails) is updated after everybody has moved, in `vista` on the test page. A real place in the game must do the same.
- Co-op is not built (`share()` and `mirror()`).
