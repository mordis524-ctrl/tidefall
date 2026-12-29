# The Drowned Captain's crew (switch `villageRaid`, off)
Every night he sets a table for thirty and nobody eats, so they walk out of the sea and take food and people. Victims too: threatening, never funny, never pure evil. ChatGPT's four sculpts from the owner's picture (branch `originals`, folder raiders).

| Who | How he fights | When he is open |
|---|---|---|
| **Table Boy** `tableBoy` | Low circles around you, coils up, darts in with the fork along a short lane, jumps back | While he holds the end of the dart |
| **Cook** `cook` | Gets in your way (`e.guards`), his front takes 80%, swings the cleaver once around in front of him | From behind, and right after the swing |
| **Harpooner** `harpooner` | Stays back, throws the harpoon. It really flies, whoever is in its way is hit when it gets there | 2.5 seconds, while she pulls it home by its rope: every hit x1.6. A hit breaks it off |
| **Hauler** `hauler` | Slow, hardly gives way. Both fists over his head, then the ground jumps | 1.5 seconds after the slam: x1.45 |

- **Numbers, moves, bodies:** js/data/raiders.js. **Brains:** js/land/foes/raiderBrains.js. **The harpoon and its rope:** js/land/foes/harpoon.js (three, made behind the loading screen). How they announce a blow: js/data/blows.js.
- **Models:** assets/models/blender/crew/, made again with `python3 tools/atelier/raiders/raiders.py <originals/raiders> <out>` (look.py the paint, head.py her face and hair, moves.py new clips), then `LESS=.4 ERROR=.005 node tools/land/foePack.mjs` (Harpooner: `ERROR=.0007`, or her eyes go).
- **Walking:** the clips were made the wrong way round and are played backward, as fast as he really walks (`steps` in raiders.js). In water deeper than a hand he wades, on sand he walks.
- **New clips:** wade (out of the water, the head jerks up once a round), leave, caught, haul, pull, guard, and new attacks for all but her throw.
- **For a story:** `e.orders = { to, speed, pose, done }` moves one, `e.staged = e.away = true` takes him out of the game completely, `caughtBy(W, e, seconds)` puts him under a net.

## To use them in the Drowned Keep (not done, on purpose)
They are ordinary enemies made for `G.vale.foes` (js/land/foes/foes.js). The Keep has no such thing yet: it needs `createWildFoes(env, { land: 'newBellwake' })` or its own list in `OWN`, and `fetchVale(kind)` for the four before the loading screen lifts. In a flat zone the harpoon works as it is (the ground is 0).
