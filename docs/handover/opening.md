# The opening on the beach: handover, Dec 25 (night)
On `main`, switched **off** (`opening`). The owner has not played it yet.

**Start it:** `?zone=startIsland&opening`. Jump to a scene: `&at=wreck`, `pool`, `crab` or `butterfly`, with `&cls=warrior|rogue|ranger|mage|summoner`.
From the demo's title: `?demo&new=opening`, New Hero. Its heroes live in their own save (`tf_opening_v1`), so nobody's real heroes are touched. The switch also turns on `abilityUnlocks`.

## What happens
Dark water and one question, eyes open by the fire, your name, a weapon at the wreck (that is your class), seaweed on your head and your look in the tide pool, a "rock" rises behind you in the reflection, he looks down at you, the fight (attack, dodge, first ability), Minnow says goodbye, the butterfly leads to the dock, the hero is saved. After that Minnow sits at her fire: click her.

## Where things are
- `js/data/opening.js`: every place, every spoken line, every hint. Change words here. `[x]` in a hint = a drawn key. **All lines are drafts:** the story is worked out in another chat and may start with a skip of about three days. Nothing is recorded.
- `js/opening/index.js`: the scenes in order, camera, saving, `warmUp()`. `screen.js`: dark water, eyelids, spoken lines, cards, the crab's bar. `css/opening.css`.
- `minnow.js`: her poses. Her own `idle` clip is lively, so in quiet scenes she borrows the Rogue's calm one. `SIT` holds her skirt and hands. The fire lights her edge in her own paint.
- `flame.js`: the fire, all drawn in one shader (`closeFire(scene, [x, y, z], height)`), it can be used anywhere. The logs and stones: `tools/atelier/isle/firepit.py`, baked for this spot.
- `crab.js` (body, claws, eyes: `want.gaze = 1` he looks down at you), `rock.js` (the rock on his back and the pool's boulders), `sand.js` (danger mark, slam, hole, splashes, coins, heaps), `trail.js` (stars behind the butterfly), `pool.js` (the reflection: the world drawn a second time, only while he looks).
- Lines in shared files are tagged `OPENING`: newLooks, save, travel, start, boot, view, input, combat, models, voices, post.js, shoreKit.

## Things that bit
- **Everything is drawn once behind the loading screen** (`warmUp()`; the loading screen waits for `G.opening.waiting`). A new effect or model in the opening has to appear there too. Before, about 47 paint programs were built on the way, now about 9.
- Most people dodge toward the crab, because that is where the mouse is. So he hops back first, and lands where he hides nobody (`hopBack`, `spot`, `crowd`). A dodge in the last moment counts, and the dodge is always ready when the hint appears.
- A solid circle blocks arrows and spells ("clear shot"). So the crab pushes the hero out himself, and the pool is not solid during the fight.
- A click high on a tall body lands on the sand behind it: `def.sculpt = { tall, wide }` makes the whole body count.
- Nothing swims past while the opening runs (`seaLife.quiet`, js/island/life.js): an angry little serpent stole the crab's big moment.
- `patch` is a forbidden name in shaders. The crab turned black without any error message.
- A test that steps many frames in one go must let promises run between frames.
- The Summoner starts with a Worn Owl Totem here, because that is what stood in the sand.

## Checked in the test browser
Start to end as Mage, Ranger and Rogue (tiny, middle and normal window), one dodge missed on purpose; the fight as Warrior and Summoner too; saved, back to the title, Continue, a word with Minnow; the demo's own beach test up to the boat. Title, town, Keep, Bellwake and the island load without errors with the switch off.
**Not checked:** a person playing, motion and sound by eye and ear, real frame rate, WASD, touch, a phone.

## Scores (blind, from stills, a fresh helper each time)
| | Dec 24 | first look | last look |
|---|---|---|---|
| Dark water | | 6.5 | 8 |
| Waking up | | 6 | 7.5 |
| The fire up close | | 4 | 7.5 |
| Choosing a weapon | 6.5 | 7.5 | 8.5 |
| Reflection | | 6.5 | 8 |
| The crab shows himself | 4.5 | 6.5 | 8 |
| The fight | 5 | 6.5 | 8 |
| Goodbye | 6.5 | 6.5 | 8 |
| **The whole** | **5.5** | **6.5** | **8** |

In between: 7, 7.5, 8, 7.5, 8. Helpers differ by half a point to a point on the same thing. After the last look, not scored: a fuller flame, a clearer step back from the crab, barnacles that no longer look like eyes. Still under the 9 he asked for.

**What would lift it most:** a face that can smile and be surprised (Minnow), sharper paint on the crab's eye and patch when he fills the picture, hands that really rest on her lap, the finishing blow never hidden behind the crab.

## Open
- Minnow can't smile or open her mouth: her model has no face movements.
- "Lv 2, Lv 3, Lv 4" over the locked abilities run into each other in very small windows (about 640 wide).
- "New Hero" on the title still makes a hero the old way. Joining it to the opening is the last step, after his yes.
- Only for one player.
