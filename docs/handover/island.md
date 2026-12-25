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

## Night of Dec 25: steps, plots, flowers (on `main`, no switch, the island is only reached by link)
- **Steps:** eight worn stones with dark fronts, the shadow of each step on the one below, a landing at the foot. They are in `rocks.py` (`steps()`) but are baked with **`plots`**, not with `rocks`.
- **Plots:** half-built frames in `plots.py` (`forge_frame`, `cutter_frame`, `pavilion_frame`), baked as **`pegs`**. They go away when the finished building stands there (`&island=all`).
- **Hill:** a second and third row of stones at the foot of the lighthouse hill.
- **Flowers:** long drifts with one main color each, grass in clumps, open lawn between (`beds`, `inBed`, `clump` in js/island/turf.js).
- **The boat on the beach** moved north, out of the crab's fight. **The beach fire** has a pit of its own (`firepit.py`).
- **Checked:** every place can still be reached, with and without the buildings.
- **Scores (blind, a fresh helper each time):** half-built plots 8, 8.5, 8, 9, last 8.5 (empty plots before: 7.5 for the green around them). Flowers and grass 8.5. The whole 8.5 (before 8). Steps 6.5 before, then 8.5, 8.5, 8.5, 8 and last 7.5 ("a tilted brick wall"); after that every step became one whole slab, which is not scored yet.

## Open
- With two players the boat does nothing yet.
- Wendell's lines are a first draft, for the owner to change.
- Batch 2, the opening: docs/handover/opening.md.
