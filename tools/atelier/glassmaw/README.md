# Glassmaw, how the game copy is made
From ChatGPT's sculpt (branch `originals`, bosses/glassmaw/Glassmaw_v2.blend, 553 separate slabs of rock) to assets/models/blender/bosses/glassmaw.glb. In an empty folder with these scripts and the .blend, `pip install bpy scipy pillow`:
1. Save the two pictures inside the .blend as Obsidian.png and Caldera.png (keep Obsidian's alpha, it is the glass of the big crystals).
2. `python3 acts.py` reads his old moves, `python3 paint.py` softens the glow and the white edges, `python3 build.py` makes Glassmaw_v3.blend and .glb.
3. `node shrink.mjs Glassmaw_v3.glb glassmaw.glb` (needs @gltf-transform core, extensions, functions 4 and sharp).

- shape.py: thicker legs and chest, higher body, bigger spikes. Every number is at the top.
- build.py: purple and warm paint as vertex colors (`Tint`). **A toon material must keep `vertexColors`,** or he turns light gray.
- moves.py: the bite and the death are new, the others are ChatGPT's with more body in them. Legs are solved so the feet stay planted, tail and head never sink into the ground.
