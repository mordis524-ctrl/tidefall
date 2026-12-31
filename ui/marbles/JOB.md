# The marble library (Dec 30, 2026)

150 round ability pictures in the look of the skill marbles, sculpted by ChatGPT in Blender. Everything here is as it came. README.txt = its own notes, list.csv = names, what each shows, words for it.

**Claude's score: 8.5 for the pack.** Nothing missing, nothing twice, nothing cut off, readable at 44 pixels. Eight were weak: 5 Warm Water, 6 Rough Water, 49 Sandstorm, 59 Dandelion Seeds, 75 Light Beam, 89 Raven, 125 Shared Heart, 146 Crab Claw.

**fixed/** = Claude's better versions of those eight (Dec 30), with and without glass, now 8.3 to 9: Raven 8.3, Sandstorm 8.5, Light Beam 8.7, the other five 9. **Use these, not the ones in icons/.** The overviews still show the old ones. To make them again: put fixed/carvings_fixed.py in the place of carvings.py, then `python3 studio.py -- 5 6 49 59 75 89 125 146` (works with `pip install bpy==5.1.2`).

**glass/** = the empty marble in the souls' five colors and the shine on top. tools/soulBoard/marbles.py on main puts any picture without its glass into any of them and makes it small for the game.

**In the game's files:** 36, one for each ability of Nell, the Tollkeeper, Mistralune and Orren (assets/icons/soul/, list in docs/SOUL_BOARD.md). Nell's nine were made for her: numbers 1 to 9.
