# The button forest (Button Island)
Trees wound of thick cord with lace for leaves, pincushion mushrooms, moss like braids, curled ferns, knitted flowers with buttons, chain-stitch vines, and a knitted path. Sculpted by ChatGPT (Jan 1, 2027; originals: branch `originals`, buttonisland/forest/, his two pictures in buttonisland/pictures/), mended, made light and mixed by Claude the same day. **Not in the game:** its island isn't built yet.

**Look at it:** button-forest-test.html (walk through it with Nolan, from the air, piece by piece).

## Use it
```js
const wood = await createButtonForest({ scene, plants: [{ ...mixPlant('giant', 7), at: [x, z], y: ground }, ...] });
wood.add(await buttonPath({ points: [[x, z], ...], wide: 3.4, heightAt })); wood.add(await buttonGround({ size: 60, heightAt }));
wood.update(dt);          // every frame: near or far version, wind, what is out of sight      wood.dispose()
land.solids.push(...plants.flatMap(plantWalls));          // circles: trunks with their roots, mushroom stems
```
- **js/packs/buttonForest.js** = mixer, paint, walls, path, ground. **js/data/buttonForest.js** = kinds, where the treetops sit, yarns, how often which color, sizes.
- **Kinds:** giant (16 m), gold (11 m, a smaller tree in any color), shroom (7 m), shroomling (2.5 m), moss (4 m long), fern, flowers, vine (hangs from its `y`, trees bring their own).
- **A special plant:** write its line by hand: `colors: { Cap: 'plum' }`, for a tree `tops: [{ shape, turn, wide, high, Leaf: 'rose', Second: 'sun' }, ...]`, one for every branch.
- How to lay out a forest: `plan()` in js/packs/buttonForestPage.js. Moss lies along the path like braids, sunk in .16 m.

## Mended
- **The treetops are new.** They were flat umbrellas. Now every branch goes into a lumpy knitted cushion with lace hanging over it in folds, a second lace in another color under it. 3 shapes, each turned, tinted and sized anew, so no two trees are alike. ChatGPT's lace picture is the one used.
- Every cord is round now (smoothed through its sculpted corners, so nothing got thinner). Crosses lie on the braid, 44 and 30 of them. Pins are balls. The tree's button stands free of the cord that covered it.
- Moss: no color patches, one run from dark to light, round ends. The light cord on the ferns lies on top and no longer pokes through.

## Good to know
- **Cost:** 1.2 MB for the whole kit (was 30 MB). Everything of one kind is one drawing: 32 trees, 54 mushrooms, 180 ferns and flowers and the moss are about 50 drawings with shadows. 1.3 to 1.9 million triangles with Nolan and nine villagers, shadows counted. Moss and flowers throw no shadow.
- **Room:** treetops hang 6.9 m or more over the path. Small mushrooms end at a man's chest, so their circle is wide.
- **Colors** are a table, one row for every mix (256 at most, a whole forest needs about 40).
- **Weak:** no seeing through a tree that stands between camera and hero, no camera rule for the giant mushrooms (the land has to do both). Seen from very near the moss is fat cord, not fine yarn. Nobody has measured real FPS.
- **Made again with:** `python3 -I tools/atelier/packs/buttonforest.py <originals> <raw>` (needs bpy, scipy), then `node tools/atelier/packs/buttonforest.mjs <raw> <folder with node_modules>`.
- **By script:** `node tools/open/buttonForest.mjs <folder>` (pictures; walls, the path stays free, room over it, three minutes of running about).

## Score (Claude, Jan 1, not a blind second scorer)
Trees 9 (came as 8), mushrooms 9 (8.5), flowers 9 (8.5), ferns 9 (8), vine 9 (8.5), moss 8.5 (7.5). The forest as a whole, from behind Nolan: 9.
