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

## Moving parts (all wired, December 23, `js/dungeons/checkNodes.js`)
| Node | Room | What it does |
|---|---|---|
| `tortoise`, `egg` | Live Animals | secret 3: he gets up when he gets his lettuce. The egg is one of the common pets that the hero doesn't own yet, or 150 gold |
| `drawerT` | Under T | slides out while the drawer is talked about, and in again |
| `drawer` | The Big Hoist | the drawer with your name slides out during the tug of war |
| `chest_lid` | both secret rooms | opens and stays open |
| `signs` in the JSON | Small Items | words on the board |
| the chest under the bathtub | Heavy Goods | made in code. The tub stands on it from the start, a little crooked; pull it up to get in. After that the tub is a load like the others |

**Secret 3, the lettuce:** one Porter of the last wave in Heavy Goods wears the small box on his cap. When he goes home he leaves it on the floor (`mine().box`, saved). Carried through the gates; put down or thrown it is back where he left it.

Also working: `gate_*`, `rope_*`, `cord_*`, `cracks`, `wall_E/F/G` with `ends_*`, `crane`, `load_arm*`, `web_tight` and `web_slack`.

## Played through, December 23
In the real game with a stepped clock and a hero who walks, hauls, fights and talks: all ten rooms, every wave, the Head Porter with his three phases and the bed, the crane with all four loads and the last rope, all three secrets, both chests in the secret rooms and the one under the tub, the drawer, the four hooks, the talk at the end (`you`), and the way back out to the market. No page errors. Hits were six times as hard as a player's, and nothing could hurt him (see `st.invuln` in tower-status.md), so **nobody has tested how difficult it is**. With real numbers at level 24 the Head Porter fell in nine seconds: the two big ones now take at least 200 and 220 plain blows (`hits` in checkroomFoes.js). A Mage who only stood there and fired needed 61 seconds for the Head Porter and had 14 percent of her health left, and 104 seconds for the crane.
**Found and mended on the way:** the hero landed outside the Piano Bar and bounced back; in Long-Term enemies could appear behind a shelf where nobody could reach them; coming up from the Piano Bar he stood in the hole; near the lower edge of big rooms he stood behind his own skill bar (`sway` in js/land/rooms.js); and the last fight could go on forever, when a load was beaten by a burn or a poison while it was still falling.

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
- The endings `self` and `told` were not played, nor losing against either boss.
- In Under T the drawer that opens is a little behind him while the talk is on.
