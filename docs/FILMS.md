# Films: a body that acts (first scene: the fishing of day one)
**Two films of the fishing, made by two chats in the same hour (Dec 31), the owner picks:** the short one (8 s, docs/NORTHLAND.md "The fishing is DONE") plays by itself, the long one here (15 s, film body, moving face) with `&film=long`. When he has picked, the other one goes: its files and `LONG` in js/evershore/dayOne/index.js.

The owner, Dec 30: in films a copy of the person that can be moved freely, every joint, with real recorded movement under it.

| What | Where |
|---|---|
| The copy in the game: looks as he does right now (colors, build), hidden in play | js/films/filmBody.js |
| His face: eyes that look, lids, mouth, brows, drawn by the material on the same model | js/films/filmFace.js, numbers js/data/films/nolanFace.js, picture assets/films/nolan_face.webp |
| The rod taken apart: stand, rod, loose line. In his hands it is thinner and its reel smaller, or his hands would be 60 cm apart | js/films/rodParts.js |
| **The fishing** (Dec 31): cameras, line, water, crab, sounds, all by the same seconds | js/evershore/dayOne/fishing.js |
| What he does in it | tools/films/fishing.py -> assets/films/fishing.json |
| Written-down movements | assets/films/<name>.json |

**Making one** (once: `pip install bpy`, `bash tools/lead/setup.sh`, `export THREE_DIR=...`):
1. `node tools/films/body.mjs <folder>` takes him out of the running game, `python3 tools/films/film_body.py <folder>` builds the Blender file with its handles (named at the top of that file).
2. `python3 tools/films/face.py <folder>` only when his head or its picture changes.
3. A scene is a script that uses the words of tools/films/film.py (`python3 tools/films/fishing.py <folder> <UAL1_Standard.glb>`, the free move pack is on branch `originals`, moves/). Recorded movement comes from that pack or from any Meshy person (.glb), its arms and legs are turned onto his. It prints where something jerks, where a hand can't reach and how far a wrist is turned: mend that before looking.
   **Meshy's movement from words: no.** The owner tried it on their site, Dec 31: choppy. 0 credits were spent. What works: a recorded idle under everything, the big movements by hand on top.
   His arms are worked out by film.py itself (`arms`), Blender's own way left his hand up to 14 cm off the rod. The open sea lies at height 0, `land.water` is the bottom of the streams.
4. `node tools/films/look.mjs <name> <folder> [every n-th] [front,side,left,back,hands,face]` shows it in the game. `face-look.mjs` shows every expression.

- **Checked by eye:** every expression from the front and the side; at rest the same as his face in the game. Two old Meshy moves on him, both hands closed around the rod, no gap, wrists bent 40 and 4 degrees.
- **Checked, the fishing:** picture by picture, his dyed colors, skipping it, the whole day with tools/evershore/dayOne.mjs, ad blockers, built late in the film: 0.
- **Not checked:** real FPS, the sounds by ear, a person.
- **Weak in the fishing:** the fish is a simple shape and looks it up close, the crab is one piece and doesn't close its claw on the fish.
- **Weak:** the open mouth is drawn on the skin, so from far to the side it looks flat.
- **Another person:** face.py has the lid lines read off Nolan's picture by hand (`HAND`), a new face needs its own.
