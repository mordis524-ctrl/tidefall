# The new Drowned Captain (switch `newCaptain`, off)
The owner's Meshy body (Dec 29, 2026), rigged and dressed by Claude. He sets the table for thirty every night and nobody eats: a gentleman who has run out of patience. **Since Dec 29, late afternoon, he has a fight of his own** (below).

| What | Where |
|---|---|
| Raw body, the owner's picture | branch `originals`, bosses/captain/ |
| Skeleton (123 bones, fingers too), paint, cape, silverware, anchor, chair, moves | `tools/atelier/captain/`: rig.py, paint.py, parts.py, clips.py (how a pose is written), moves.py (25 clips), table.py (giant candles, silver, guests: captain_table.glb), build.py (makes the three files), view.py (pictures of poses without the game) |
| Game files | assets/models/blender/bosses/captain_new.glb (2.2 MB), captain_new_anchor.glb, captain_new_chair.glb |
| Every number of cloth, candles, chain, paint, chair | `js/data/captainNew.js` |
| Cloth that hangs and swings by itself, for any body with strips of bones | `js/looks/drape.js` |
| Flames, chain, his light | `js/boss/captainDress.js`. `candles(body, n)` = how many burn |
| Sitting, a clip laid over another, his chair | `js/boss/captainHost.js` |
| Entrance (10.1 s) and end (9.7 s) | `js/boss/acts/captainHost.js` |
| Which clip belongs to which blow | `NEW_BOSS.captain` in js/data/newLooks.js |

## His own fight (Dec 29, late afternoon)
Only with `newCaptain` and `captainNear` together, so alone and behind the hero. Two players, or the high camera: the old attacks, with the giant candles.

| Attack | The answer | Free hits after it |
|---|---|---|
| **Tablecloth Pull:** water with a lace hem covers the floor, he whips it off, the wave rolls from the wall behind him | Behind a giant candle. The wave parts there. He runs around until the candle stands between you, throws, and his chain snags | 2.6 s, if it snags |
| **Chain Swing:** the anchor flies around the room in a trail of fire, 2 turns, 3 in the second half. It cuts his own candles down | Run in to him (3.5 m), or jump | 2.1 / 1.8 s |
| **Silverware:** 5, later 7 pieces hang behind him and come one by one | Keep moving | none, but he stands still |
| **Lights Out** (second half): he pinches out a candle from the table; his flames circle you, stop, a white star, he comes. Twice | Step or dodge aside at the star | 2.2 s |
| **The Thirty** (once, at half health): three rows of ten, the second one from the side | The two empty places glow sea green | 3.2 s, his guests drink to him |

- **Kept, with new motion:** wide swing, overhead smash, throw. **Gone:** low spin, leap, crew, ghost ship.
- **Where:** numbers `js/data/captainOwn.js`, rules `js/boss/captainOwn.js`, looks `js/boss/captainCandles.js` (candles), `captainGhosts.js` (guests, silver), `captainFlames.js` (swing, dark), `captainWater.js` (cloth, wave). The brain is still `js/boss/drownedCaptain.js`.
- **Looser body:** in clips.py `LAG` (hips first, free hand and head last) and `WRIST` (his free hand never bends more than 48 degrees: in his old end it was up to 140). `still=True` = the poses of his entrance, exactly as before (compared by script).
- **For any boss or land:** `createDark` (a dark with two weak lights), `createGuests`, `flameMesh`, giant candles that step aside for the camera.
- **As hard as before?** Pretend player "good": the old attacks won 5 of 5, 87 to 98 s; the new ones, with the numbers as they are now, won 8 of 8, 86 to 103 s. "New" player: old 1 of 2, new 2 of 2. Life 1.42 instead of 1.6, because he is busy longer.
- **Speed:** nothing is built in the fight (0 programs). Real FPS: not measured.
- **Tools:** `node tools/open/captain.mjs <folder> cloth:2.7,4 dark:3 die:6.4` (pictures), `NEW=1 LVL=6 SWITCH=nearAll,packHits,lowBlade,keepDress,newCaptain node tools/open/keepfight.mjs <folder> good` (one fight). On a game link `&hisMove=cloth` (swing, silver, dark, thirty, sweep, chop, throw) and he does nothing else.
- **Weak:** the anchor flies through the table's end when he swings near it. His old Broadside and crew clips stay in the file for two players.
- **The owner's test, Dec 29, 4:38 pm:** the fight is quite fun, he liked it quite a bit. Nothing to change now. Still off until he says it goes on for everybody.

## His body and his scenes
- **Entrance:** he sits with his back to you, one candle burning. He hears you, turns his head, the other six catch. He gets up, the chair falls, he walks over with the anchor like a cane, sets it down, salutes. When you come back it starts at the salute.
- **End (new, Dec 29):** he sinks to one knee on his anchor, one candle burning. All thirty guests come, with their cups. He looks up, stands, holds his open hand out over the hall like a host at last, they drink to him, and the water closes over him and the last candle.
- **Repairs on the raw body:** darker crown, barnacles gray-green instead of white, weed over the holes in the shoulder, five new pieces of silverware, the tallest candle at the front center.
- **His candles** (`captainCandles`, on with him, the owner said yes Dec 29): one goes out with every seventh of his health, with a thread of smoke and a sound, the ones at his sides first. None ever lights up again, the front one dies when the water closes over him.
- **The owner's test, Dec 29:** likes him. He moves stiffly because he still has the old Captain's blows and timing: new attacks, livelier moves, a new end (his hand on his heart is bent wrong) and new pillars come next, plan in docs/ONE_WORLD.md's board. His way out of the chair now leads around the table, 1.15 m clear of it.
- **Entrance as a short film (Dec 29):** the owner's two Google Flow clips, cut to 12.25 s: his thirty guests appear with the candles, stare at you and are gone; he shoots up, swings the anchor in fire and brings it down. assets/video/captain-table.mp4, js/boss/captainFilm.js, `FILM` in js/data/captainNew.js. First meeting only, one player only; then the game goes on at his salute. Skip, pause and volume like every scene. No video = the entrance in the game as before. How to make it again: branch `originals`, bosses/captain/flow/JOB.md. **For any other boss:** an act may return `film(c)` (js/boss/entrance.js).
- **Checked by script, before his own attacks:** a pretend player fought the old one 7 times (7 won) and the new one 8 times (7 won, 1 lost), 86 to 100 s with either; built too late: 4 with and without him (the Bag's); 125 draw calls and 601,000 triangles in his room (before 128 and 578,000); cloth, flames and chain .22 ms a picture.
- **Weak:** the cape can cut a little into his arm when he swings hard. In the old yard he still climbs over the wall in the old way. Two players: not looked at.
- **Mind:** cloth and flames only move in pictures that are really drawn. In tools/speed/harness.mjs use `step(n, true)` before you judge them.
