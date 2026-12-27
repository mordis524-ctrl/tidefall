# Evershore title card (Dec 27, 2026, branch `evershore-title-card`, not in the game)
The owner's rule: not in the game and nothing renamed until he says so. No AI images: everything is Blender and code. The HANDOFF.md entry comes with the merge.

- **Chosen: the Broken Land** (`tools/atelier/zone_titles/place_brokenland.py`). One country seen from high up, broken into nine pieces that are the letters. One road, one river and one round town are cut by the cracks. The O is where the star came down. A giant sea creature lies under the country (his idea), its eye looks up through the O, a boat sails over one arm.
- **Dropped: nine letters, nine islands** (`place_evershore.py`, `evershore_letters.py`). He did not want the look everybody has done.
- **What he asked for:** no generic AI look (candy colors, plastic trees, gold rims, pink sunset, glowing crystals). A little AI feel is fine if it looks better.
- **Make it again:** `python3 tools/atelier/zone_titles/make.py brokenland <raw> --w 2560 --smallw 2560 --samples 36 --only full,small --mem 7 --out <folder>`, about half an hour on two slow cores. Letters alone, see-through: `python3 tools/atelier/zone_titles/cutout.py <raw> brokenland <out.png>`.
- **Look out:** `--out` always, otherwise make.py writes into assets/art/titles/. The second light (`light`) is not made for this card yet.

## Bright version (Dec 27, about 1 pm): use this one
The owner found the first card too dark for the world, so this is the same Broken Land in a bright one: `tools/atelier/zone_titles/place_brightland.py`. Still not in the game until he says so.
- **Changed:** blue-green water, fresh greens, sunny light, real little blossoms (`flowers`) on the S and the second R. Average brightness 35 before, 58 now (Dandledown 76, Bellwake 63, Ember Depths 52).
- **Kept on purpose:** the creature and the burned O stay dark.
- **Too much:** a first try with stronger greens looked like candy. Do not push the land further.
- **Pictures:** `docs/design/evershore-title/card.png` (2560 x 1440) and `letters.png` (letters alone, see-through).
- **Make it again:** the same commands as above with `brightland` in place of `brokenland`, about 20 minutes. The first card is still there as `brokenland`.
- **Eight arms (same day, about 3 pm):** the creature showed six, and the owner worried people would call that an AI mistake. Two deep, faded ones were added (last two in `ARMS`): one at the top, one under the O that leaves the picture at the bottom. If the creature is ever used in the game, it has eight arms.
- **Clean-up (same day, evening):** the owner asked whether it looked shoddy up close, and it did. Now: a real river with banks that falls into the sea wherever it leaves a piece (`falls`), a stone bridge on the H, uneven surf, ripples and light worked out while rendering (`water`, sharp at any size), houses with doors, windows and chimneys, pointed tentacle tips, and the S all in pink so it reads faster. Average brightness 66.
- **Look out:** the sun does not reach the sea floor on purpose (light linking in `build`), otherwise the letters throw hard square shadows down there. The card and letters together now take about 27 minutes.
