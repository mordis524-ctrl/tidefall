# Evershore title card (Dec 27, 2026, branch `evershore-title-card`, not in the game)
The owner's rule: not in the game and nothing renamed until he says so. No AI images: everything is Blender and code. The HANDOFF.md entry comes with the merge.

- **Chosen: the Broken Land** (`tools/atelier/zone_titles/place_brokenland.py`). One country seen from high up, broken into nine pieces that are the letters. One road, one river and one round town are cut by the cracks. The O is where the star came down. A giant sea creature lies under the country (his idea), its eye looks up through the O, a boat sails over one arm.
- **Dropped: nine letters, nine islands** (`place_evershore.py`, `evershore_letters.py`). He did not want the look everybody has done.
- **What he asked for:** no generic AI look (candy colors, plastic trees, gold rims, pink sunset, glowing crystals). A little AI feel is fine if it looks better.
- **Make it again:** `python3 tools/atelier/zone_titles/make.py brokenland <raw> --w 2560 --smallw 2560 --samples 36 --only full,small --mem 7 --out <folder>`, about half an hour on two slow cores. Letters alone, see-through: `python3 tools/atelier/zone_titles/cutout.py <raw> brokenland <out.png>`.
- **Look out:** `--out` always, otherwise make.py writes into assets/art/titles/. The second light (`light`) is not made for this card yet.
