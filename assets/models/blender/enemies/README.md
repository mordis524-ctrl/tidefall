# Blender enemies

Eleven enemies made from scratch in Blender (Claude, Dec 22 2026). **In the game since Dec 22 2026: switches and settings are in js/data/newLooks.js.**
`preview.jpg` shows each one (left) beside the one it replaces (right), in the game's own shader.

Every file has bones, one small texture, and the clips `idle`, `walking`, `running`, `attack`. All face +Z like the current models.

| File | Replaces | Height | Triangles | KB | Rating | Notes |
|---|---|---|---|---|---|---|
| drowned_sailor | sailor | 1.75 | 3,642 | 202 | 9 | |
| drowned_gunner | archer | 1.95 | 3,841 | 239 | 9.5 | ranged, `releaseAt: 1`, no bow |
| barrel_crab | crab | 1.85 | 4,732 | 296 | 9.5 | extra clip `flipped` for lying on his back |
| snowglobe_imp | sailors and skeletons in the Ice Caverns | 1.45 | 3,606 | 221 | 9 | new enemy, needs its own entry |
| icicle_lobber | archers in the Ice Caverns | 1.85 | 3,672 | 237 | 9 | new enemy, ranged, `releaseAt: 1`, no bow |
| lacquer_guard | Lacquer Guard (sailor recolor) | 1.95 | 3,522 | 209 | 9.5 | |
| gilt_rattler | Gilt Rattler (skeleton recolor) | 1.75 | 3,488 | 196 | 9.5 | no legs, spins on a point |
| roseglass_bow | Roseglass Bow (archer recolor) | 1.85 | 3,890 | 226 | 9 | ranged, `releaseAt: 1`, holds her own hand crossbow |
| rattling_skeleton | skeleton | 1.8 | 3,932 | 208 | 9 | |
| frost_titan | frostTitan | 3.7 | 2,632 | 314 | 9 | the height includes the spear on his back; drop `idleSpeed` |
| basalt_brute | basaltBrute | 2.5 | 3,508 | 348 | 8.5 | extra clip `taunt`; holds his own hammer, so drop `weapon`; no `slam` clip |

## Hooking them up
- Add each to `MODELS` (js/models.js) with `url` and `height`. No `recolor` or `tint`: the colors are painted in.
- Set `rig:'clips'` and the new `model` on the enemy (js/data/enemies.js). Ranged ones: `noBow:true, releaseAt:1`.
- Melee blows land 11 frames (0.37 s) into `attack`, which matches the game's wind-up.
- Barrel Crab goes through `buildCrab`, which plays the clip called `run`: give the model `alias:{run:'running'}`. While flipped, play `flipped`. A lift (`flipY`) of about 1.6 sets him on his barrel; the current rule (height x .55) sinks the barrel into the floor.
- Shots still look like arrows until they get their own looks (water ball, icicle, rose glass).
- Cost: about a third of the old triangles, but 2 materials each (3 for the Imp and Roseglass Bow) instead of 1, because glowing parts need their own.

Tried in the real game with the files swapped in the browser only: Drowned Keep, Ice Caverns and Ember Depths, no new errors. The three castle soldiers were only checked on the test page.

## Rebuilding
`source/` holds the scripts, one per enemy (`sailor.py`, `gunner.py`...). `build.py` sculpts and paints, `rigx.py` moves the bones, `export.py` writes the GLB. The folder paths at the top of the scripts are for Claude's workspace.
