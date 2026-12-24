# Window 1: Minnow and her fire
Read docs/handover/opening.md first (what bit, what is open). Start: `?zone=startIsland&opening`.
1. **Wire in her own model** `assets/models/minnow.glb` (clips `idle`, `walk`, `run`) in place of the stand-in. She is a grown woman of about the hero's age and nearly his height: `scale` and `build` in `MINNOW`, and every camera height that aims at the child-sized stand-in. Never replace the file by a fresh Meshy download.
2. **Calm her.** `idle` is far too lively for quiet scenes. Sitting by the fire, standing, pointing, waving, running: look at each one, also at her long skirt when she sits. The way small moves are made on branch `claude/scene-player` (js/scenes/gestures.js) may help; copy ideas, don't merge that branch.
3. **The fire up close.** The first thing a player ever sees is a flat play fire. Make one that holds from 1.5 m: shaped flames, embers, warm light on her face and the sand.
4. **Waking up** should feel like something: eyelids, blur of light, her face, the sea behind her. No empty half pictures.
5. **The weapons at the wreck** (6.5): each one clear, lit, easy to click, its class readable.
6. **The goodbye** (6.5): her, the hero and the butterfly in one good picture.
7. Her model must be loaded before the eyes open, never pop in. Weigh it: draw calls and triangles before and after.
Check with real clicks: all five classes from start to goodbye, `&at=wreck`, `&at=butterfly`, a window 560 wide, Continue and talk to her at her fire. Words are drafts: don't rewrite them, but a line that breaks because she is grown now may change; list it.
