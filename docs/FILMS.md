# Films: a body that acts (first scene: the fishing of day one)
The owner, Dec 30: in films a copy of the person that can be moved freely, every joint, with real recorded movement under it.

| What | Where |
|---|---|
| The copy in the game: looks as he does right now (colors, build), hidden in play | js/films/filmBody.js |
| His face: eyes that look, lids, mouth, brows, drawn by the material on the same model | js/films/filmFace.js, numbers js/data/films/nolanFace.js, picture assets/films/nolan_face.webp |
| The rod taken apart: stand, rod, loose line. In his hands it is thinner and its reel smaller, or his hands would be 60 cm apart | js/films/rodParts.js |
| Written-down movements | assets/films/<name>.json |

**Making one** (once: `pip install bpy`, `bash tools/lead/setup.sh`, `export THREE_DIR=...`):
1. `node tools/films/body.mjs <folder>` takes him out of the running game, `python3 tools/films/film_body.py <folder>` builds the Blender file with its handles (named at the top of that file).
2. `python3 tools/films/face.py <folder>` only when his head or its picture changes.
3. A scene is a script that uses the words of tools/films/film.py. Recorded movement comes from any Meshy person (.glb), its arms and legs are turned onto his.
4. `node tools/films/look.mjs <name> <folder> [every n-th] [front,side,left,back,hands,face]` shows it in the game. `face-look.mjs` shows every expression.

- **Checked by eye:** every expression from the front and the side; at rest the same as his face in the game. Two old Meshy moves on him, both hands closed around the rod, no gap, wrists bent 40 and 4 degrees.
- **Not checked:** ad blockers (`tools/speed/adblock.mjs`, its package was missing), speed (`tools/speed/built.mjs`), real FPS, his dyed colors on the copy.
- **Weak:** the open mouth is drawn on the skin, so from far to the side it looks flat.
- **Another person:** face.py has the lid lines read off Nolan's picture by hand (`HAND`), a new face needs its own.
