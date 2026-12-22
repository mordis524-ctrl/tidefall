# Tidefall Blender kit: style and method

Made by Claude, Dec 22 2026. Three finished pieces show the bar: `models/lighthouse_crab.glb`, `models/lightkeepers_blade.glb`, `models/treasure_chest.glb`. Open everything in `pictures/` first. The owner loves these; match them.

## The look
- **Bright, whimsical, hand-painted.** Not realistic. The owner's words: shape and fun matter more than real metal shine.
- **One big idea per piece, readable as a black shape.** "The sword is a lighthouse." "The crab wears a lighthouse." If the idea needs explaining, pick another one.
- **Chunky.** The game draws a thick dark ink outline around every weapon. Anything thinner than about 2% of the weapon's length turns into a black line.
- **Deep colors with rich darks.** Shadows go to wine, plum or navy, never grey or black. Lights go to warm cream or gold.
- **Painted light.** Each surface has a dark-to-light color ramp (4 to 6 steps), soft brush dabs, a light line on worn edges, dark in the creases.
- **One glow family per piece, plus one small accent in the opposite color.** The glow should lead the eye to the part that matters.
- **A little wear and story:** nicks, chips, rivets, a wrapped grip. Two or three touches, not twenty.
- **Not everything is sea themed.** The sea look belongs to the Drowned Keep only.
- **Everything original.** Nothing that looks like a known game, film or show.

## What the game does to a model (important)
- It throws away normal, roughness and metal maps. Only the base color picture survives, so **paint all detail into the color texture**.
- It adds its own light and a self glow, which washes colors out. Paint about 20 to 40% darker and richer than you want (`TONE` in the example files).
- Pale cream and white blow out to pure white. Keep the lightest paint a warm cream.
- Glowing parts need their own material with a plain emissive color and no texture. Emission strength around 1 to 2; higher turns white.
- Export: GLB, Y up in the game, WebP texture, one 1024 texture at most, no Draco.

## Method (all Python, no mouse)
`pip install bpy scikit-image xatlas fast-simplification opencv-python-headless scipy`

1. `sdf.py` shape tools (spheres, tapered capsules, curved horns, smooth joins), noise, color ramps. `parts.py` helpers (`tube`, `lathe`, `join`, `onto`, `light`) and the crab as an example.
2. Write a file like `sword.py`: a list of `part(...)` calls. Each part has a shape and a paint function that returns a color for every point.
3. `MOD=sword OUT=sword NAME=MySword python3 build.py 1024` sculpts, lowers the triangles, unwraps and paints. About 20 seconds.
4. `OUT=sword python3 weapon_export.py` then `python3 squeeze.py sword.glb` makes a small GLB.
5. `OUT=sword python3 weapon_view.py front,side,hero,hilt 700 20` makes test pictures (use 1200 44 for final ones).
6. Animated pieces: `anim.py`, `rig.py`, `export.py` (crab with bones and springs), `chestscene.py`, `chestexp.py` (moving parts without bones).

You don't have to use these tools. If you work another way, the result must still look like it came from the same hand.

## Weapon rules
- Build it 10 units tall, standing up, handle at the bottom, centered on x and y. The exporter makes it 1 tall.
- Handle radius about 0.22 to 0.32 units (a fist fits around it), at least 1.4 units long, nothing sticking out of it.
- The game finds the grip by itself on swords and daggers: the widest slice near the handle end must be the guard. Axes, maces and hammers are held low on the shaft (`hold: 'haft'`). Staffs, wands and totems get the grip height by hand.
- 3,000 to 6,000 triangles, under 300 KB.
- Put a small `<name>.json` next to each GLB: `{ "grip": y, "fxFrom": y, "fxTo": y }`, heights in the GLB's own units (-0.5 to 0.5). `fxFrom` to `fxTo` is the blade, or the head of a hammer, axe, staff, wand or totem. Spell effects will play only there.

## Check it in the game look
Copy `blender-weapon-test.html` to the repo root and serve the repo. Example:
`blender-weapon-test.html?f=assets/models/blender/cutlass.glb&w=oathblade&cam=0,3.2,4.6,0,.95,0&fov=36&yaw=.45`
Look at it three ways: in the hand up close, `&zoom=.42`, and `&zoom=1` (the real game distance). At the real distance the shape or the glow must still say what it is.

## Mistakes I made, so you can skip them
- Lowering the triangles too far ruins thin discs and straps. Build discs, rails, rings and coins by hand with `lathe` and `tube`.
- Random blotches on metal look like porcelain or rust. Use clean light and dark bands.
- Smooth curved horns look like bone. For metal, use a diamond cross section with hard edges.
- Orange glow painted over blue turns muddy brown. Keep a clean gold line between them.
- See-through light needs alpha per vertex. Check it in the game page, not only in Blender.
