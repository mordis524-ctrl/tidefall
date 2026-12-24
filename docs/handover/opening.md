# The opening on the beach (island batch 2): handover, Dec 24
Branch `island/batch2`, cut from main after batch 1. **Not on main. The owner has not seen it yet.** Everything is behind one switch.

**Start it:** `?zone=startIsland&opening`. Jump to a scene: `&at=wreck`, `pool`, `crab` or `butterfly`, with `&cls=warrior|rogue|ranger|mage|summoner`.
Its heroes live in their own save (`tf_opening_v1`), so nobody's real heroes are touched. The switch also turns on `abilityUnlocks`.

## What happens
Dark water and one question, eyes open by the fire, your name, a weapon at the wreck (that is your class), hair and colors in the tide pool, a "rock" rises behind you in the reflection, the fight (attack, dodge, first ability), Minnow says goodbye, the butterfly leads to the dock, the hero is saved. After that Minnow sits at her fire: click her.

## Where things are
- `js/data/opening.js`: every place, every spoken line, every hint. Change words here.
- `js/opening/index.js`: the scenes in order (async, waiting on game time), camera, saving. `screen.js`: dark water, eyelids, spoken lines, cards. `pool.js`: the reflection (the world drawn a second time, only while he looks). `crab.js`: the crab, the rock on his back, cracks, stars. `css/opening.css`.
- Lines in shared files are tagged `OPENING`: newLooks, save, travel, start, boot, view, input, voices, post.js (`closeUp`: the contact shade rests in close-ups, it drew ghost edges there).
- `window.tfOpening.state()` tells a test bot what is on screen.

## Things that bit
- A solid circle blocks arrows and spells ("clear shot"). So the crab pushes the hero out himself, and the pool is not solid during the fight.
- A click high on a tall body lands on the sand behind it: `def.sculpt = { tall, wide }` makes the whole body count.
- A test that steps many frames in one go must let promises run between frames, or the scenes look broken when they are not.
- The Summoner starts with a Worn Owl Totem here, because that is what stood in the sand. Everywhere else a new Summoner still gets a Worn Staff.

## Checked with real clicks and keys
All five classes win, missing the dodge several times is fine, start to goodbye in one run, goodbye to dock, reload, Continue, talk to Minnow. A small window (560 wide). Saved heroes, the boat, Bellwake, town, Keep, co-op rules.
**Not checked:** motion and sound by eye and ear, real frame rate, WASD, touch, a phone. The jagged black edges in test pictures come at least partly from the test browser.

## Score (blind, stills only)
First 5.5, second 5.5 (weapons 6.5, goodbye 6.5, follow the butterfly 7.5, the reveal 4.5, the fight 5). After the second: cracks, stars, a stronger danger ring, both eyes and the claw in the reflection. **Those are not scored.** Under 8, so by the owner's rule it does not go live yet.

## Open
- Minnow is a stand-in (the woman hero, smaller). She needs her own model.
- Lines are drafts. The owner reads each scene aloud before it is locked; no voices are recorded.
- Waking: the fire is the flat play fire, it needs a better one up close.
- "New Hero" on the title still makes a hero the old way. Joining it to the opening is the last step, after his yes.
- Only for one player.
