# The knitted land (Button Island): cliffs, lace and the great wave
Cliffs out of fat braids, 10 m high, in any row one likes, lace over their edge, and a wave of cloth that rises out of the meadow, 41 m high, gets narrower and curls over, held by two giant needles. Nolan can walk up its back to the crest. Sculpted by ChatGPT (Jan 1, 2027; originals: branch `originals`, buttonisland/knitwork/, his island picture in buttonisland/pictures/), mended, made light and put together by Claude the same day. **Not in the game:** its island isn't built yet.

**Look at it:** button-knit-test.html (along the cliffs with Nolan, up the slope, over the wave, from the sea, from the air, every piece by itself, day and night).

## Use it
```js
const cliffs = await createKnitCliffs({ scene, rows: [{ at: [x, z], face, row: 'SSIOSSSO', y, lace: true, colors: { crimson: 'plum' } }] });          // S straight, O a corner that comes forward, I one that goes back, each 12 m. y = the foot, on top it is 10 m higher. The front is +z when face = 0
cliffs.near(x, z)          // -> { d, over, y }: how far in front of the line (behind = less than 0), how far past the row's ends
cliffs.land(x, z, low, high)          // the height of the ground: low in front, high behind, the step hides inside the cliff. Past a row's two ends low and high have to be the SAME height: let the low ground climb until the cliff is buried (see low() in js/packs/buttonKnitPage.js)
land.solids.push(...cliffs.walls())          // `foot` = only for those below, `rail` = only for those on top, as on the castle's bridge
const wave = await createKnitWave({ scene, at: [x, z], y, face });          // its foot is at `at`, it runs 97 m toward its own +x and is 50 m wide at the foot
wave.floorAt(x, z)          // how high its back is there, or null where nobody may go (edges, needles, past the crest). Two heights lie over each other under the curl: take the wave's only for somebody who is already near it. stand() on the page shows both rules, also where a cliff is half buried
wave.inside(x, z, room)   wave.walls()          // the thick foot, open at the back where the way up begins      wave.top = the lookout on the crest      wave.spot(x, y, z) = a place on it, in the world
cliffs.update(dt); wave.update(dt);          // every frame      .night(0 .. 1)      .dispose()      knitPieces({ scene, things }) = single pieces
```
- **js/data/buttonKnit.js** = measures, colors, needles, the page's land. **js/packs/buttonKnit.js** = code. The paint is the castle's (`loadKit`, new there: `rim`, less of the warm edge of light).
- **Pieces:** cliff, cliffOut, cliffIn, lace, laceOut, laceIn, wave. The needles are the castle's.

## Mended
- **The wave is new in shape.** ChatGPT's stood on the ground like a hood. Now it grows out of a wide foot, the meadow climbs up between its stripes and runs out, it gets narrower and curls over, as in his picture. Kept: colors, stripes, knitting, the twelve hanging cords with their colors and widths (a little shorter), lace along the edge. New: a cream path with red stitches up its back, loose ends at the tip, two needles.
- **Cliffs:** every braid is three round strands that really cross. The crosses lie on the cloth, one stitch over the other. Two cliffs share the same corners and the same shade where they meet, so there is no line. New: a corner that goes back.
- **Lace:** lies over the edge without a gap, and there is one for each corner. ChatGPT's shells and cords are kept.

## Good to know
- **Cost:** 1.6 MB for everything (was 21 MB). A cliff is 6,704 triangles near by and 1,776 beyond 36 m, the wave 94,000 and 25,600 beyond 66 m. The page with houses, forest, 14 villagers and Nolan: 35 to 95 drawings, 0.5 to 1.3 million triangles, shadows counted.
- All of it comes from formulas (tools/atelier/packs/buttonknit.py): another wave is another list of `PAIRS`, `HALF` and `DROOP`, another cliff another `ROW`. The light versions are made coarse there, the packer only thins the near wave.
- A strand of a braid has no back: nobody can see it, and it saves a third.
- **The ends of a row are open.** They have to go into a hill.
- **Weak:** from very near one still sees corners on the outline of the wave's biggest strands. The camera can look through the hanging cords. Nobody has measured real FPS. No sounds.
- **Shared files touched:** buttonCastle.js (`rim`; near and far now ask the middle of a piece, which matters for long ones), buttonForest.js (a path of an unlucky length stopped the page), stage.js (`cam.most`). Castle, harbor and forest pages open as before.
- **Made again with:** `python3 -I tools/atelier/packs/buttonknit.py <originals' buttonisland folder> <raw>` (needs bpy, scipy), then `node tools/atelier/packs/buttonknit.mjs <raw> <folder with node_modules>`.
- **By script:** `node tools/open/buttonKnit.mjs <folder>` (pictures; up over the wave, back along the edge, below and under the curl, seven minutes of running about, `SEEDS=1,2,3` = that many different ones, whether two cliffs meet).

## Score (Claude, Jan 1, not a blind second scorer)
ChatGPT's pieces as they came: cliff 8.5, corner 8.5, lace 8, wave 7. Now cliffs 9, lace 9, the wave 9.
