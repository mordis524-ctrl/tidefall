# Side chat C: health bars for the Captain, the Frost Troll and the Forge Tyrant
Branch `n9-bars`, from main at 4bdda66. **Finished.** Live as soon as it is merged (no switch; to take one back, delete its line in `BAR_OF`).

| Boss | Bar (`?bar=`) | The idea | Phases | A hit | My score |
|---|---|---|---|---|---|
| Drowned Captain | `voyage` | His ship in a bottle. Health is the lantern light on the sea; the ship sails at its edge, behind her it is night. Lantern with the jellyfish left, rope and cork right | waves grow, jellyfish come, red sails, the evening turns red, lightning in the night | ship rocks, gold coins go overboard | 9 |
| Frost Troll | `pelt` | His own hammer, lying down: the block of lake with the fish, the pine trunk with snow. Health is the shaggy pelt, runes burn where it covers them. Tusks and red rag right | runes amber, orange, red; cracks in the block; blizzard over the bare wood | fur and snow fly, the fish jerks | 8.7 |
| Forge Tyrant | `furnace` | A row of 18 furnace doors. Lost health = shut and chained. His crown and blue eyes left, his chimney right | fire gets whiter, arches glow, eyes and flames grow | the doors just shut are hot for a second, sparks | 9 |

These are my own scores. **A blind score is still to do:** docs/handover/side-C/bars-real-size.jpg (12 bars from the real fights, 1600x900, at 100, 60, 30 and 5%).

## Files
- new `js/data/bossBarsMini.js` (all three skins, every color in `colors`)
- `js/data/bossBars.js`: import, spread, three lines in `BAR_OF`
- `js/data/bossBarsRedmoon.js`: one line at the end that exports its drawing helpers (nothing else changed)
- `boss-bars-test.html`: `&phase=1` to `3`

## Tested
- `?bossTest=captain`, `iceTroll`, `emberTyrant` at 100, 60, 30 and 5%: no page errors.
- 384 combinations of health (0 to 1), phase, hit and Reduced flashes: no error, nothing left behind on the canvas.
- Also at 0.79 px per unit (the interface 7% smaller).
- Cost per drawing, same machine: Captain 1.2 to 1.4 ms, Troll 1.6, Tyrant 1.5 to 1.9, `vesper` 2.6 to 2.7. No shaders, no downloads.
- Not tested: co-op (nothing in it changed, the friend draws the same bar), a graphics card, a whole fight by hand.

## Weak
- The Troll at 5%: only a tuft is left between the ropes and the bare wood. Readable, but the least clear of the three.
- Where it is lit yellow, the first phase of the Captain is calm: at 100% it is mostly the two ends and the ship that tell him apart.
- Not from this job: the tail of the "y" in "The Forge Tyrant" is cut by the bar, on every boss with such a letter. That is js/hud and css (chat 1 has them).

## Lines for the lead
- AGENTS.md, at the boss lines: "**Boss bars:** one skin per boss in `js/data/bossBars.js` (how at the top); the Redmoon ones in `bossBarsRedmoon.js`, Captain, Troll and Tyrant in `bossBarsMini.js`. Lights near the ends of the canvas must stay under 24 units, or you see a box. See them all: `boss-bars-test.html?bar=<id>&phase=3`."
- docs/POLISH_LIST.md, if the blind score is under 9: the Troll's bar at very low health.
- newLooks.js, index.html: nothing.
