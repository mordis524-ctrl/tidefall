# The Tidefall look standard

Written 2026-12-21 by Claude (looktree helper). The owner's call: ChatGPT's pink blossom tree (`blossomTree`, `js/blossomCorner.js`) is the best-looking thing in the game. This page says **why**, turns that into a checklist, and ranks the pieces players see most that should get the treatment first. Not everything needs it: use the full standard on the most-seen pieces and a "light" version (ramp + accent + ground tie) on small props.

Side-by-side test page: `look-test.html` (blossom tree, live green tree, new grove tree, under the town's own zone look). `look-test.html?row=2` shows the other ranked pieces as they look today. `look-test.html?row=3` shows today's lamp post, flower bed and grass next to their rebuilds (`?focus=lamp|lantern|basket|bed|planter|grass|meadow|clumps|meadows`, `?view=near` for a close look). Views: `?view=game` (default, about the game camera), `?view=close`, `?view=side`, `?spin`, `?x=<world x>` to centre one piece.

## Why the blossom tree looks good

1. **A big, readable silhouette.** Thick, crooked trunk (radius 0.92 at the base) with three twisting flutes, 9 flared roots, 9 boughs spreading into a crown that is much wider than it is tall. The trunk is a feature you can see, not a stick under a ball. Asymmetric bough clumps give a lumpy, organic outline.
2. **Mass made of many full, painted cards.** About 1,450 flower cards in one instanced mesh (162 per bough), each 0.44-1.28 wide, tilted mostly upward so the top-down game camera sees their faces. The crown reads as soft, solid volume with no see-through holes.
3. **The card art itself.** One 256 px canvas (`paintBlossoms`) with **five** whole flowers, each petal a gradient from deep magenta at the center to cream at the tip, plus gold centers. No dark outlines inside the foliage. One card reads as a cluster, not a single shape, so repetition doesn't show.
4. **A strong value ramp by position.** Four tints chosen by the card's height in its clump: deep wine underside, hot pink, light pink, blush-white top. The ramp is the shading (the cards are unlit `MeshBasicMaterial`), so the crown has clear lit tops and dark bellies even with flat light.
5. **Saturated darks.** The darkest color is a rich wine, never grey. The texture already carries color, so card color x texture stays vivid.
6. **Glow accents with a complementary pop.** Seven hanging paper lanterns with a painted texture (`paper`: orange gradient, stripes, gold swirl), `toneMapped:false` so the bloom catches them, plus two teal lanterns as an off-color accent. Two warm `PointLight`s light the trunk and grass.
7. **Ground ties.** A skirt of fallen flower cards and plain petals (110-300) around the roots, so the tree sits in the world instead of on it.
8. **Motion.** The flowers are labeled part `leaves`, so the zone paint layer (`js/graphics/materials.js`, finish kind `leaf`) sways them in the wind; lanterns bob (`ctx.anim.lanterns`, main.js).
9. **Bark detail.** Canvas grain texture with streaks in purple, rust and wine, on a fluted, tapered tube that bends along a curve.

Its weak spots (so we don't copy them): it builds its own materials and textures per tree (fine for 4 trees, too heavy for 60), 2 real point lights per tree, and colors are baked into the code (the builder can only recolor them after the fact).

## Why the green town tree falls short (it already tried to copy the blossom)

`addGreenTree` in `js/kit/greenTree.js` copied the structure but lost the look:
- **Leaf card art is grey-green** (`#728073` -> `#c7d4ab` -> `#fff8cf`) with a **dark outline stroke on every leaf**. Grey x green = muddy; outlines = busy, scratchy noise; the near-white tips bleach the crown top from the game camera (that pale look in town).
- **Thin and sparse:** 58 cards per bough (about 400 total), so the dark "crown" sphere shows through the gaps as a grey blob.
- **Ramp picked by a random number,** only loosely tied to height, so clumps don't get their own lit top and dark belly.
- **Small, lollipop silhouette:** thin trunk (0.30), round small crown, leaves sticking out at random angles.
- **No accent and no ground tie:** one flat color all over, and nothing on the grass under it.

## The checklist (for any new or upgraded piece)

1. **Silhouette first.** One clear shape at the game camera. Make the "hero feature" big enough to read (trunk, lantern, arch). Wider than tall for trees. Vary it per seed. (`CLUMPS` in `js/kit/groveTree.js`, `boughs` in `js/blossomCorner.js`.)
2. **Build mass from many full cards, not a few primitives.** Instanced planes, `alphaTest` about 0.5, `DoubleSide`, unlit `MeshBasicMaterial`. Put most cards on the outer shell, tilt them up toward the camera, fill the volume so nothing shows through.
3. **Paint each card as a small cluster** (3-5 elements: flowers, leaf sprays, grass blades) with a gradient from dark base to light tip. **No dark outlines inside foliage or flowers.** (`paintBlossoms`, `paintRosette`.)
4. **Shade with a 4-5 step value ramp chosen by position:** height in the whole shape + facing up + outer shell + sun side, with a little jitter. Dark cool underside -> warm pale top. (blossom line `tint=height<-.12?...`; grove `const v=...`.)
5. **Keep darks saturated** (wine, deep teal, forest), never grey. Don't multiply a color by a desaturated texture; if the art must be recolorable, paint it greyscale and let the ramp carry all the hue.
6. **Materials:** foliage, petals and lights unlit (the ramp is the shading); solid parts toon-lit (`toonOf`) with real detail baked in (vertex-color flutes and ridges, or a canvas grain texture), darker where they meet the ground. Ink outline hull on solid silhouettes only (trunks, posts), never on foliage cards.
7. **Most pieces don't glow** (rule from the AI tropes check, approved by the owner Dec 25: glow on everything looks AI-made). Only a real light, a landmark or something the player has to find may glow, and then in one color family: `toneMapped:false` so the bloom catches it, ideally with a painted texture (blossom `paper`). Real `PointLight`s only on landmark pieces; everywhere else use the cheap halo sprites (`lantern()` / `glow()` in `js/kit/townKit.js`).
8. **An accent only where the eye should go,** not on every piece: red apples on one tree of a group, one painted door in a gray row. No lanterns as accents. Age is an accent too: a mended board, a stain, moss, a dead branch.
9. **Tie it to the ground:** fallen petals or leaves, a soft colored contact shade (`shade()` in townKit, the grove tree's `groveShade` halo), roots or a base that flares and darkens.
10. **Motion:** label foliage parts `leaves` / `flowers` / `cloth` so the wind sway in `js/graphics/materials.js` picks them up; lanterns bob through `ctx.anim.lanterns`.
11. **Colors from data.** A palette in `js/data/` (`GROVE_TREE` in `js/data/treeLooks.js`, `TOWN_PAINT` / `ORCHARD_LEAVES` in `js/data/zoneLooks.js`), every mesh labeled with a part, parts listed in `PARTS` (js/kitInfo.js) so the builder can recolor.
12. **Cheap to repeat.** Go through `put()` in `js/kit/pieces.js` so all copies share instanced meshes; use the piece's own seeded random (never the shared zone `rng`); offer a `density` option for far rows. A paint can opt into shadows with `paint.userData.castShadow = true`.

## The 10 most-seen pieces, ranked (fix in this order)

Ratings are how each looks today (1-10), judged at the game camera and close up on `look-test.html` and in the live zones.

| # | Piece (kit name, file) | Where / how many | Now | What to change |
|---|---|---|---|---|
| 1 | Green tree (`townSmallTree` -> `addGreenTree`, js/kit/greenTree.js) | Town, about 70 copies | 5.5 | **Prototype done: `groveTree` (js/kit/groveTree.js), 8.5.** Swap it in once the owner likes it (it is about 1.4x wider; check the two arrival-path trees and the border rows, use `density:.6` far out). |
| 2 | Grass and flower bits (`grassAndFlowers`, js/kit.js) | Every grassy zone, hundreds | 4 | **Live in town (Dec 21): `meadowGrass` with `look:'clumps'` (js/kit/townLook.js), 9.** The Drowned Keep zone still uses the old one. Was: three-sided green cones and icosahedron "flowers". Replace with painted blade cards (3-5 blades per card, dark base -> light tip, ramp by height) and 5-petal flower cards (reuse `paintBlossoms` style), part `leaves` for wind. Colors from the zone look. |
| 3 | Lamp post (`townLampPost`, js/kit/townKit.js) | Town, 26 | 6 | **Prototype done: `lanternPost` (js/kit/townLook.js), 9.** Was: good glow, blocky body. (Dec 25: no more lamps than there are now, and the hanging basket only on a few.) Give the lantern a painted paper/glass texture (blossom `paper`), a tapered cap with a gold finial, a short chain so it can bob in `ctx.anim.lanterns`, a hanging flower basket on some, keep the ground glow pool. |
| 4 | Flower bed (`townFlowerBed`, townKit `flowers()`) | Town, about 37, plus every stall and cottage | 4.5 | **Prototype done: `flowerPlanter` (js/kit/townLook.js), 9** (stalls and cottages still use the old `flowers()`). Was: green balls and tiny lumps. Use the leaf card + flower cards with a ramp, a wood-grain planter (canvas grain like the blossom bark), soil darker at the rim, a few fallen petals on the path. |
| 5 | Cobblestone lanes (`townCobblestonePath`) | The town floor you walk on | 7 | Already good (painted wash, warm stones). Add a slight per-stone value ramp, a few moss and petal bits in the joints near verges, small round bevels on edge stones. |
| 6 | Keep causeway floor (`keepRunFloor`, js/kit/runFloors.js) | Drowned Keep, every room | 6.5 | Big flat flagstones. Add per-stone light/dark ramp and worn lighter edges, moss and shells tucked along the joints, a few tide puddles with a glint (one glow family: teal). |
| 7 | Orchard wall (`orchardWall`, js/kit/orchardKit.js) | Town border, about 50 | 5 | Flat boxes with a grid. Rounded, uneven stones with a value ramp (dark base, light cap), ivy or blossom spill over the top (blossom vines code), tufts at the base. |
| 8 | Fence (`townFenceSegment`) | Town pens and paths, about 46 | 5 | Plain boxes. Slightly crooked posts, wood-grain texture, tufts and a flower at the post feet, gold caps keep. |
| 9 | Bench (`townBench`) | Town plaza, 5 | 5 | Plain boxes. Curved backrest, armrests, grain texture, a cushion or a cat as the accent, fallen petals under it. |
| 10 | Shore and causeway rocks (`shoreRocks`, keep rocks) | Drowned Keep, all around the rooms | 5 | Plain grey low-poly lumps. Toon rock with a top-light value ramp (vertex colors), moss caps in the zone's verge color, foam ring where they meet the water. |

Also done (Dec 21): the Drowned Keep's paving, grass, rocks, walls, gate and towers (#2, #6, #10; colors in js/data/keepLooks.js), all 9. Rule from that pass (owner): keep each zone's walls in a different color family from its floor (the Keep's stay warm rose and gold against the blue).

Also done (Dec 21): `basaltPillar` and the lava columns of the Ember zones (js/kit/basaltPillar.js), 5 -> 9.

## Order of work suggested
1. Owner looks at `look-test.html` and says yes/no to the grove tree.
2. If yes: swap `townSmallTree` to the grove tree (one line in `tree()` in js/kit/townKit.js), check town fps.
3. Grass and flower cards (#2), then lamp post (#3) and flower bed (#4): these three plus the tree are most of what you see in town.
