# Checkroom ("Just for Now"): what is modeled, and how to build it
Branch `land/houses`, December 23, 2026. Plan: [redmoon-dungeon.md](redmoon-dungeon.md).

**All ten rooms and all six creatures are done and used by the game. Nothing in the checkroom shows a gray stand-in anymore.**

## Rooms (`assets/models/blender/redmoon/checkroom_*.glb` + `.json`)
| Room | File | Triangles | Size | My score |
|---|---|---|---|---|
| The Counter | checkroom_1 | 26,981 | 1.4 MB | 9.4 |
| Small Items | checkroom_2 | 45,534 | 2.3 MB | 9.4 |
| Porch | checkroom_porch | 5,621 | 0.3 MB | 9.5 (the lead's) |
| Heavy Goods | checkroom_3 | 25,146 | 1.3 MB | 9.3 |
| Live Animals | checkroom_4 | 27,763 | 1.5 MB | 9.0 |
| Long-Term | checkroom_5 | 54,201 | 2.8 MB | 9.5 |
| Under T | checkroom_under_t | 18,961 | 1.0 MB | 8.8 |
| The Big Hoist | checkroom_6 | 40,207 | 2.1 MB | 9.4 |
| Umbrellas, Lost Twice (secret 1) | checkroom_nook1 | 5,021 | 0.3 MB | 9.0 |
| The Piano Bar (secret 2) | checkroom_nook2 | 6,710 | 0.4 MB | 9.3 |

## Bodies (`check_*.glb` + `.json`, bones, no clips)
| Kind in the code | File | Triangles | My score |
|---|---|---|---|
| hangerOn | check_hanger | 968 | 9.3 |
| insideOut | check_umbrella | 840 | 9.2 |
| porter | check_porter (seven trunks) | 2,302 | 9.4 |
| headPorter | check_head_porter (room, wall, bed, cat, lamp) | 3,933 | 9.5 |
| moth | check_moth | 1,348 | 9.2 |
| looseEnds | check_string | 1,724 | 9.0 |
| things to carry | check_trunk, check_lettuce | 82, 136 | not looked at up close |

The second boss, Everything on Hold, has no body of its own: it is the room's `crane` and its four `load_arm1..4`.

## What must change in js/dungeons to use the bodies
**Nothing.** `js/dungeons/checkBodies.js` already is the new one, with the same calls as the stand-in: `body(kind)` gives `{ root, pose(state, k, speed, t, f), loads(n), phase(n) }`, and `crate(what)` and `string(scene)` are the same. New:
- `body.fall(seconds)`: a last small moment (the coat folds itself up, the umbrella shuts and lies down). It returns false when it's over. `checkFoes.js` calls it when an enemy dies. The Head Porter has none, he walks off.
- `warm()`: fetches all bodies early. `checkroom.js` calls it on arrival.

`grayRoom.js` is still imported as a fallback: `rooms.js` uses `grayRoom` only for a room marked `gray`, and there are none; `grayLoad` only steps in if a room has no `load_<id>` node. It can stay.

## Nodes that wait for code
| Node | Room | What it should do |
|---|---|---|
| `tortoise`, `egg` (hidden) | Live Animals | secret 3: he gets up .34 m (`moves.tortoise`), the egg shows |
| `drawerT` | Under T | slides out .5 m in x; the hat and the ticket are inside |
| `drawer` | The Big Hoist | the drawer with your name slides out .75 m in z |
| `signs` in the JSON | several | words for the signs, for example PLEASE DO NOT UNHOOK in Small Items |

Already working: `gate_*`, `chest_lid`, `rope_*`, `cord_*`, `cracks`, `wall_E/F/G` with `ends_*`, `crane`, `load_arm*`, `web_tight` and `web_slack`.

## Changes to the plan's data
- Live Animals: the cages at the back are two racks now, they blocked gate E0.
- Long-Term: the desk moved to the left, it blocked gate H0.

## Building
```
cd tools/atelier/redmoon
python3 checkroom.py 4            one room: 1 2 porch nook1 3 4 nook2 5 under_t 6 (no name = all)
python3 check_bodies.py moth      one body: hanger umbrella porter head_porter moth string trunk lettuce (no name = all)
./all.sh                          the whole Redmoon street kit, with these two
cd ../../.. && node tools/land/rooms.mjs    always after a room: writes js/data/land/redmoonRoomShapes.js
node tools/dungeons/check.mjs     can the ropes be solved?
node tools/dungeons/reach.mjs     can every gate, hook and chest be walked to?
```
Needs Python with `bpy` (only for baking the light) and Pillow. A room takes about ten seconds. The scripts: `checkroom.py` (rooms), `checkroom_kit.py` (shelves, ropes, lamps, suitcases, gates), `check_bodies.py` (creatures), `room.py` (furniture), `stone.py` (helpers and the GLB writer), `atlas.py` (the shared pictures). Room sizes are read from `js/data/dungeons/checkroom.js`.

## Looking
- In the game: `?play&zone=redmoon&hp=99999&room=check.longTerm`
- One room: `redmoon-kit-test.html?piece=checkroom_4`
- The creatures: `redmoon-kit-test.html?bodies=walk`, also `bodies=wind:.6`, `kinds=porter`, `loads=3`, `phase=3`, `face=2.4`, `zoom=.5`
- Many poses as pictures: `tools/dungeons/bodies.mjs`

## Weak spots
- Long-Term, Small Items and The Big Hoist have the most triangles. Not measured on a real phone.
- Under T: from our camera the walls of tags are seen at a steep angle and read as stripes.
- Not played to the end by hand: the Head Porter's phases 2 and 3 and the last moments were seen on the test page, not in a fight.
- The plan has a chest under the bathtub in Heavy Goods. It isn't modeled.
