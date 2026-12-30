# Cliffs with real shape (switch `softCliffs`, off)

The owner, Dec 28: a pass on the cliffs, because they looked flat, with sharp corners where they meet the grass. Halfstorm, Hoist and the Dandledown. **To see it:** add `softCliffs` to the switches in a link, for example `&new=nearAll,packHits,lowBlade,newBellwake,softCliffs`.

| What | Where |
|---|---|
| **The pieces, sculpted anew** | `tools/atelier/softcliffs.py newvale\|bloomland raw.glb`, then `node tools/atelier/newvale/pack.mjs raw.glb assets/models/blender/<land>/cliffsSoft.glb`. Crooked columns that end at different heights, the low ones in front, turf on their heads. Same names, sizes and places as the old ones |
| Where they stop hero and camera | Halfstorm: `js/data/land/newvale/rockShapesSoft.js`, written by `node tools/land/bakeRockShapes.mjs soft` **after every change of cliffsSoft.glb**. Dandledown: by the heights, as before, so its pieces stand out no farther than the old ones (`.80` in softcliffs.py) |
| **The paint** | `js/land/softCliffs.js`, numbers `js/data/softCliffs.js`: light and shade follow the form, worn edges are pale, gaps are deep, the foot is dark and the ground climbs into it, trodden earth under a wall. Colors are factors on the land's own rock |
| How it knows top and foot | one small picture of the land's heights (`softPicture`), made while loading |
| How it knows edges and gaps | the fourth number of a corner's color: .5 = even, more = edge, less = gap |
| **Ends of rows** | a low end (up to 5 m) goes down into the ground, `sunk` in js/data/softCliffs.js, the same for the picture and for what is solid. The buried back of a piece never stands higher than the ground: before, flat dark corners stuck out beside the castle road |

**Tried and thrown out:** tufts of grass on the ledges in the wall (the owner, Dec 29: flat slabs that stick out; the Dandledown's file still has them), cracks painted on a flat wall (looked like rust), blocks in rows (looked like a brick wall). A wall needs shape, not paint.

**Rocks from ChatGPT:** one plain material is enough, `rockPaint(land, soil, 'loose')` colors them for the land.

## Speed (Dec 29)
The cliffs cost about 7% more triangles (middle 1.07 instead of 1.00 million), not one drawing more, and no hiccups: the hiccups on Halfstorm came from other things, with and without the cliffs. What it was, now gone: docs/CODE_MAP.md, "Hiccups on Halfstorm". **Still off in the demo until the owner has compared the same walk with and without them.** Yes = `softCliffs: true` in `ASKED`, js/data/evershore.js.
