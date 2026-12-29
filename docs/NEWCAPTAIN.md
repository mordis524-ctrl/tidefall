# The new Drowned Captain (switch `newCaptain`, off)
The owner's Meshy body (Dec 29, 2026), rigged and dressed by Claude. He sets the table for thirty every night and nobody eats: a gentleman who has run out of patience. **His fight and its numbers are the old Captain's.** Only how he looks and moves is new.

| What | Where |
|---|---|
| Raw body, the owner's picture | branch `originals`, bosses/captain/ |
| Skeleton (123 bones, fingers too), paint, cape, silverware, anchor, chair, moves | `tools/atelier/captain/`: rig.py, paint.py, parts.py, clips.py (how a pose is written), moves.py (21 clips), build.py (makes the three files), view.py (pictures of poses without the game) |
| Game files | assets/models/blender/bosses/captain_new.glb (2.2 MB), captain_new_anchor.glb, captain_new_chair.glb |
| Every number of cloth, candles, chain, paint, chair | `js/data/captainNew.js` |
| Cloth that hangs and swings by itself, for any body with strips of bones | `js/looks/drape.js` |
| Flames, chain, his light | `js/boss/captainDress.js`. `candles(body, n)` = how many burn |
| Sitting, a clip laid over another, his chair | `js/boss/captainHost.js` |
| Entrance (10.1 s) and end (6.9 s) | `js/boss/acts/captainHost.js` |
| Which clip belongs to which blow | `NEW_BOSS.captain` in js/data/newLooks.js |

- **Entrance:** he sits with his back to you, one candle burning. He hears you, turns his head, the other six catch. He gets up, the chair falls, he walks over with the anchor like a cane, sets it down, salutes. When you come back it starts at the salute.
- **End:** a hand on his heart, a bow, the candles go out one after the other, the front one last, when the water closes over him.
- **Repairs on the raw body:** darker crown, barnacles gray-green instead of white, weed over the holes in the shoulder, five new pieces of silverware, the tallest candle at the front center.
- **Not decided, off:** `captainCandles` = his candles go out one by one as he loses health.
- **Checked by script:** a pretend player fought the old one 7 times (7 won) and the new one 8 times (7 won, 1 lost), 86 to 100 s with either; built too late: 4 with and without him (the Bag's); 125 draw calls and 601,000 triangles in his room (before 128 and 578,000); cloth, flames and chain .22 ms a picture.
- **Weak:** the cape can cut a little into his arm when he swings hard. In the old yard he still climbs over the wall in the old way. Two players: not looked at.
- **Mind:** cloth and flames only move in pictures that are really drawn. In tools/speed/harness.mjs use `step(n, true)` before you judge them.
