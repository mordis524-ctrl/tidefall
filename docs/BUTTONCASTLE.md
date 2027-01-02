# The button castle and the giant zipper (Button Island)
The king's tower of stacked buttons, towers of thread, quilted walls with spools on top, a bridge, pennants, a zipper door, and a giant zipper for the waterfall. Sculpted by ChatGPT (Jan 1, 2027; originals: branch `originals`, buttonisland/castle/, his island picture in buttonisland/pictures/), mended, made light and put together by Claude the same day. **Not in the game:** its island isn't built yet.

**The owner's yes, Jan 1, 6:34 pm: wanted for the island, for sure.** About 120 FPS on his PC, the king's door and the giant zipper stay as they are. The size is fine. He may want the castle bigger once the island stands: more towers, walls and bridge in `CASTLE` are easy; a bigger keep needs `KING` and the hall resized with it.

**Look at it:** button-castle-test.html (over the bridge with Nolan, from the air, from behind, the giant zipper, every piece by itself, day and night).

## Use it
```js
const castle = await createButtonCastle({ scene, at: [x, z], y, face });          // stands on flat ground, the front is +z
castle.update(dt);          // every frame: near or far version, flags in the wind, the door      castle.night(0 .. 1)      castle.dispose()
castle.door.open();  .shut();  .at (0 .. 1)  .moving          // with its noise      land.solids.push(...castle.walls())  again when the door has moved: the line with `door: true` is only there while it is shut
castle.deckAt(x, z)          // how high one stands on the bridge, or null. `rail` counts only up there, `foot` only below
const z = await createGiantZip({ scene, at: [x, z], y, face, stand: false });  z.open();  z.update(dt);  z.gapAt(h)          // half of the opening h meters up: that wide may the water be
createButtonPieces({ scene, things: [{ piece: 'needle', at: [x, z], y, tilt: [.2, .4], size: 1, colors: { glass: 'teal' } }] })          // single pieces
```
- **js/data/buttonCastle.js** = where everything stands (`CASTLE`), dyes, the king's door (`KING`), the giant zipper (`GIANT`). Another castle is another `plan`.
- **js/packs/buttonCastle.js** = kit, paint, walls, door. **js/packs/giantZip.js** = the giant zipper. The door is the houses' door (js/packs/zipDoor.js) in the king's measures, the noise js/packs/zipSound.js, lower.
- **Pieces:** keep (38 m), tall (22 m, `high` gives it more thread), small (12 m), wall and gate (10 m, `wide` stretches them), bridge (12 m, walked on 5.12 m up), flag, knob (wall button), nook (the hall behind the door), needle (30 m), tooth, slider, pull.

## Mended
- Everything that was turned on a lathe is round now, ropes are new and round. The small chips on the walls are real sewing buttons with rim, holes and thread.
- **New:** twelve button windows and two big buttons on the sides and the back of the keep, sewn windows on every tower, all of them glow at night. Long pennants that wave. A tent gate into the yard, which was shut in. A small warm hall with the king's button behind the door (ChatGPT's was a dark wall).
- 15 towers instead of 7, closer together, as in his picture. Two pieces of cloth on the bridge lay in one plane and flickered from afar.

## Good to know
- **Cost:** 1.6 MB for the whole kit (was 71 MB). The castle is about 30 drawings. The page with forest, villagers and Nolan: 500,000 to 820,000 triangles, shadows counted.
- **The gate and the door fit Nolan:** 1.25 m to each side of the middle at the feet.
- **The packer once got a corner of another piece back from meshoptimizer's `simplifySloppy`:** it showed as a thin thread across the sky. buttoncastle.mjs refuses that now. buttonhouses.mjs and buttonforest.mjs don't check it yet (13 and 3 such corners in their files, nobody has seen one). Same two lines there when they are packed again.
- **Weak:** the zipper's cloth is one flat sheet with soft folds, real cloth would bunch up more. No rooms behind the curtain. The waterfall is not made yet. Claude can't hear the noises (the owner likes the king's door).
- **Made again with:** `python3 -I tools/atelier/packs/buttoncastle.py <originals' buttonisland folder> <raw>` (needs bpy), then `node tools/atelier/packs/buttoncastle.mjs <raw> <folder with node_modules>`.
- **By script:** `node tools/open/buttonCastle.mjs <folder>` (pictures; over the bridge, through door and gate, under the bridge, five minutes of running about, the camera, the giant zipper).

## Score (Claude, Jan 1, not a blind second scorer)
ChatGPT's pieces as they came 8.5 (flag 7.5). Now the castle 9, the door 9, the giant zipper 8.5, the needle 9.
