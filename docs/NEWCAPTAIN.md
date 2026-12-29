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
- **End:** a hand on his heart, a bow, the front candle, the last one, goes out when the water closes over him.
- **Repairs on the raw body:** darker crown, barnacles gray-green instead of white, weed over the holes in the shoulder, five new pieces of silverware, the tallest candle at the front center.
- **His candles** (`captainCandles`, on with him, the owner said yes Dec 29): one goes out with every seventh of his health, with a thread of smoke and a sound, the ones at his sides first. None ever lights up again, the front one dies when the water closes over him.
- **The owner's test, Dec 29:** likes him. He moves stiffly because he still has the old Captain's blows and timing: new attacks, livelier moves, a new end (his hand on his heart is bent wrong) and new pillars come next, plan in docs/ONE_WORLD.md's board. His way out of the chair now leads around the table, 1.15 m clear of it.
- **Entrance as a short film (Dec 29):** the owner's two Google Flow clips, cut to 12.25 s: his thirty guests appear with the candles, stare at you and are gone; he shoots up, swings the anchor in fire and brings it down. assets/video/captain-table.mp4, js/boss/captainFilm.js, `FILM` in js/data/captainNew.js. First meeting only, one player only; then the game goes on at his salute. Skip, pause and volume like every scene. No video = the entrance in the game as before. How to make it again: branch `originals`, bosses/captain/flow/JOB.md. **For any other boss:** an act may return `film(c)` (js/boss/entrance.js).
- **Checked by script:** a pretend player fought the old one 7 times (7 won) and the new one 8 times (7 won, 1 lost), 86 to 100 s with either; built too late: 4 with and without him (the Bag's); 125 draw calls and 601,000 triangles in his room (before 128 and 578,000); cloth, flames and chain .22 ms a picture.
- **Weak:** the cape can cut a little into his arm when he swings hard. In the old yard he still climbs over the wall in the old way. Two players: not looked at.
- **Mind:** cloth and flames only move in pictures that are really drawn. In tools/speed/harness.mjs use `step(n, true)` before you judge them.
