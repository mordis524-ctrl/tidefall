# The hero's own boat
ChatGPT sculpted it (Dec 26), Claude put it in. On main, off for everybody (`playerBoat`). The story plan is in the owner's story document, "The island and the boat".

## The owner's plan (Dec 26)
1. The first boat is earned in Bellwake. 2. People join as crew and it fills up. 3. It is made longer ONCE. 4. It gets too full and the story destroys it. 5. A whole new ship, much bigger AND wider: a new model.
- **The base always stays the same, the pieces on it get better** (6:32 pm). Pieces are something players hunt for.
- **He played it (Dec 27, 4:20 pm):** looks awesome, feels good, right size for a starter boat. **An upgrade should also be WIDER at some point, with parts made new, never stretched.** Not now.
  - To be made new for that: hull, rails, gates, iron belt (front, middle, back). Can stay as they are: mast, sail, flag, wheel, figurehead, cabin. Claude's suggestion, not decided: the one upgrade is longer and wider together.
- **Not decided:** a shipwright who makes it longer, one small thing from each crew member, what sinks it, and that the figurehead, flag, wheel and sail are saved onto the new ship.
- **Later:** the inside of the cabin. The door is shut.

## How it is built
- `const B = await loadOwnBoat(); const boat = B.make({ sail: 2 }, { side: -1 }); boat.set({ long: true })` in js/packs/playerBoat.js. Names, colors, sizes and what stops the feet: js/data/playerBoat.js.
- **Six parts with two looks each:** figure, sail, rails, wheel, cabin, iron. Any mix fits. Three sets of colors, a new one is one row in `PAINTS`.
- **Longer:** 18 m become 24 m. A second middle part goes in, all in front of it moves on by 6 m. More than one looks like a canoe.
- **SOCKETS in js/data/playerBoat.js = where every piece turns.** A new piece, and the big ship's figurehead, flag, wheel and sail, must use exactly these places.
- About 15,000 to 20,000 triangles, 9 drawings, 737 KB (his files were 2.6 MB).
- **Changed on ChatGPT's files:** the wheel stands .7 m closer to the bow, because the cabin door hit it. The pelican is rounder and has real feathers. The black ends of the iron belt are iron now.
- Again: tools/atelier/packs/boat.py, then `pack.mjs boat`. The .blend: branch `originals`, boats/PlayerBoat.blend.

## Where it lies
Beside the pier of the new Bellwake, only as a test place: js/data/land/newvale/boat.js, drawn by js/land/newvale/boat.js. The deck is real ground in the land's grid (`deckGround`), the rails are walls that change with the boat (`H.block('ownBoat')`), and `H.railed` tells the jump that nobody goes overboard. The cabin and the mast turn faint while they stand between the camera and him.

## Weak
- It lies still. Sailing, rocking on the waves, a second player: nothing of that yet.
- Beside the cabin it is narrow, 85 cm.
- Every look is only the first of its kind: one better figurehead, one better sail.

Check: `node tools/open/ownBoat.mjs`.
