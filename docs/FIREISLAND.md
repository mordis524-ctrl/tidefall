# The fire island (switch `fireIsland`, off)

**In one sentence:** a volcano went off the wrong way round. It pushed the land up on a pillar, left a hole that goes down where a mountain would go up, and its lava froze in the air as a wave of black glass.

## The owner's words (Jan 1, 2027, midnight)
- Treat it like the Dandledown: free hand for shape and beauty. **No storyline in it.** No creatures or bosses yet.
- About 300,000 square meters (Halfstorm 204,000, the Dandledown 102,000).
- A plateau "on this like big pillar looking thing", up in the sky but not floating, not in the clouds, so high that "you can barely see the sea from the top". A real hike up, and an elevator.
- The reverse volcano: one goes down into it and around it, it never erupts. Its elevator is broken the first time down, one fixes it at the bottom, from then on it works both ways.
- Two towns: the first one at the top of the elevator ("Volcano's Way", working name), and Crafter's Town under the wave.
- "A cave inside the glass, like in the picture, where you have to walk up the steps."
- Lava burns like molten ground, only harder, and doesn't throw him back. Jumping down is fine.
- Not "all red zone".
- Hidden places: behind the lava fall, the spring that runs backwards, the toads' den, the ship in the glass. Later a third zone below the sea, one more stop down with the elevator. Not built yet.
- Glassmaw is a boss here (not the end boss), two toads live here: js/boss/glassmaw/, `originals` fireisland/JOB.md.

## The map (x east, z south, heights over the sea)
All numbers: js/data/land/fireisland/shape.js (the top), foot.js (the landing and the pillar). Two zones: `fireFoot` and `fireIsland`.

## What stands there
- **The sea landing and the pillar** (`fireFoot`): a rock with the elevator, a sand bar, the way around the pillar (1,030 m, a good 2 minutes of running), a cool cave halfway, a tunnel at the end that comes out beside the first town.
- **The top** (`fireIsland`, 300,514 m²): Volcano's Way (13 houses, a big tree over the square), the rim, the reverse volcano (way down 1,324 m, just under 3 minutes, two steep stairs as shortcuts), the river of lava with a bridge, Crafter's Town with its furnace and bath house, steps up into the wave, the hot steps, the low field of small glass waves.
- **The volcano's elevator** hangs on a crane arm over the hole. Broken at first, the gate at the top is shut. The winch on the floor fixes it, a hero remembers it. `&lift` = already fixed.
- **Hidden:** behind the lava fall (a quarter round down the way), under the backward spring (full 24 s, empty 46 s, whoever is caught is lifted to the rim), the den with glowing eggs (they brighten when he comes near, one rocks), the ship in the hall in the glass (the way out leads through her).
- **Lava:** 11% of his full health every half second. It doesn't throw him back. Falls: 4 m free, deadly from 14 m, as everywhere.

## Status (Jan 1, 2027, night)
**Shape and look are built, switch `fireIsland`, off for everybody. Waits for his walk.** Claude's score: shape 9, look 8.5.
- **Start at the sea:** https://mordis524-ctrl.github.io/tidefall/?play&zone=fireFoot&lvl=1&new=fireIsland,nearAll,packHits,lowBlade
- **On top:** the same with `zone=fireIsland`. Places: `&spot=` pier, town, rim, way, floor, crafter, stairs, glass, ledge, pools, spring, bridge, waves, den, source, arm, behind, hike (js/data/land/fireisland/land.js).
- **Not approved by him yet:** all place names, the button words (js/data/land/fireisland/words.js).

## Where things are
- Numbers: js/data/land/fireisland/ (`shape.js` top, `foot.js` landing and pillar, `spiral.js` winding ways, `things.js` what stands where, `caves.js`, `colors.js`, `wave.js` the foot of the great wave).
- Pictures: js/land/fireisland/ (index.js lists the files). Zones: js/zones/fireIsland.js. Hooks: js/world.js, js/game/start.js, js/models.js, js/data/newLooks.js, js/photo/link.js.
- Sculpted pieces: ChatGPT's, branch `originals`, fireisland/, packed by tools/atelier/fireisland/pack.py and pack.mjs. Lighter shapes for far away: far.mjs there, **run it again after changing pieces.glb or the village homes.**
- Checks: `node tools/open/fireWalk.mjs` (every way both directions, caves, elevator, lava, spring, everything reachable; `ZONE=fireFoot`), tools/open/fireTravel.mjs (between the two lands), tools/open/fireIsland.mjs (pictures). All need THREE_DIR.

## Weak spots
- FPS never measured on a real machine. Views hold 300,000 to 775,000 triangles, up to about 600 drawings.
- The great wave shows its big facets and straight streaks from close by.
- The pillar hike has one cave and nothing else on the way yet. The walls of the volcano are long and alike.
- The houses are the village kit in this land's colors, all doors shut, nobody lives there.
- No sounds of its own yet (lava, steam, furnace).

## Next
His walk, then his notes. Creatures, people, Glassmaw and the story only with him. The third zone under the sea is an idea.
