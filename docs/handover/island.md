# The start island, batch 1 (Dec 24, night). Branch `island/batch1`
The owner's go: Dec 24, 0:46 am. Looks and the working boat. He said yes to `main` at 3:13 am: it is there behind its links, he plays it next.

**Start it:** `?play&zone=startIsland&island=all` (with the three buildings), `?play&zone=startIsland` (empty plots). Bellwake with the boat there: `?play&zone=bellwake&boat=1`.

## Done
- **Wreck:** the wreck that stands there is `isle/ship.py`, not `wreck_bow` (that one was never placed, leave it). A real spar carries the lantern now. The loose chain and pole are gone.
- **Steps:** cut stones that stand on the ground, posts on both sides. A two-point tube can get lost when `pack.mjs` thins a piece: give thin posts five or six points.
- **Gem shop:** the open corner of its floor is laid.
- **Boulders are solid again.** An earlier partial bake had wiped 206 of them from `js/data/startIslandSolid.js`, and their foam with them. `grade.py` now keeps what was not baked.
- **Water:** aqua shallows, scalloped foam, two waves, foam round rocks, spray and a wake for the boat (`hullSpeed`, js/island/sea.js).
- **Shade:** sea green on grass with a leafy rim and sun spots, violet on sand (`leafyShadow`, `sunSpots`, `leafShade` in js/island/paint.js).
- **Wendell's boat** (places and words `js/data/boat.js`, trip `js/island/boatTrip.js`, the boat `js/island/life.js`): click it, walk over, talk, step on board, sail. Works both ways, for saved heroes too (`hero.boatRides`). `boat=1` in the link remembers that you came by boat; without it Bellwake is as before and nothing leads to the island. No portal lists the island.

## Scores (blind, two different helpers, stills only)
First 7.5, second 8 for the whole. Second round: beach 8, water 7, wreck 8, steps 6.5, shade 7, dock and boat 8.5, green with buildings 8.5, green without 7.5. After that round: darker risers, thinner east foam, clustered sun spots, wake and spray made visible. **Those last changes were not scored again.**

## Checked
One connected walkable area with and without the buildings, all twelve places reachable, no traps. Saved mage to Bellwake and back. "Not yet" gives the controls back. Normal Bellwake, town and Keep load as before. tools/coop/rules.mjs all good. Draw calls unchanged, about 8% more triangles.
**Not checked:** motion and sound by ear and eye, real frame rate, WASD, a phone.

## Open
- With two players the boat does nothing yet.
- Wendell's lines are a first draft, for the owner to change.
- Weak: steps from high up still look a little flat, the empty plots look bare (idea: half-built frames), flowers are spread too evenly.
- Batch 2, the opening, waits for his go. Its plan is in the story document, not here: this repo is public.
