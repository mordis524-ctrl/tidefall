# The face kit: a living face for anybody
One kit, fitted onto the person's **own** face (the owner's word: nobody may look like twins). It adds eyeballs that turn, lids that close, lash line, teeth and a dark mouth inside, a mouth that opens, and lets brows and corners of the mouth move. First Nell, then Tess (Jan 2, 2027). Minnow and Nolan have the same bones, made by scripts of their own before this kit.

## What comes out
Bones on the head: `x_eyeL/R`, `x_lidL/R`, `x_browL/R`, `x_jaw`, `x_lipL/R`. js/looks/face.js moves them, for everybody the same way: `addFace(body, '<name>')`, `faceOf(body)`: `.say(recorded line)`, `.talk`, `.look`, `.mood`, `.closed`. The numbers of each person (how far a lid turns, his moods): js/data/faces.js.

## Fit it onto somebody new
1. The model as Meshy made it, one picture. `python3 tools/atelier/packs/plain.py <in.glb> <out.glb> <height in meters>` makes it stand, as tall as it should be, on one `Head` bone.
2. A row in tools/blender-heroes/facekit/people.py: where her eyes, brows and mouth are (`kit.py --rulers` draws his face with a ruler on it), and which colors are skin. `nell` and `tess` are the examples, every number is explained there.
3. `python3 tools/blender-heroes/facekit/kit.py <name> <raw.glb> <body.glb> <out.glb>`. It prints the row for js/data/faces.js.
4. **Look at six moods from close up** before anything else: calm, asleep, half a blink with the mouth a little open, talking loudly, looking aside, from the side.
5. A hero or a soul: load the new file, `addFace` **before** the clothes and outlines are put on. A background person: see tools/atelier/packs/tess.py, which goes on from here to the bones of the town's people.

## What went wrong, so it doesn't again
- The old painted eye shines through: the kit paints skin over it and takes the raised pieces away (`wing` = how far from the eye's corner it looks for small dark leftovers; too much leaves holes at the temple).
- Lids that are only a flat cap cut into the eyeball: they are made from the skin around the eye, and turn around the eyeball's middle.
- After packing, the corners around eyes and lips must stay (`lock` in townsman2.mjs), or the mouth doesn't close.

## Scores (Claude, close up and in Hoist)
Nell 9, Tess 9. **Weak:** no tongue. Teeth only show when she talks loudly. **Not checked:** a person, real FPS.
