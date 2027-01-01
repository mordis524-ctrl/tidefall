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
**Shape and look are built, switch `fireIsland`, off for everybody. He walked it once (below): "really, really good" for a first pass.** Claude's score: shape 9, look 8.5.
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

## His first walk (Jan 1, 2027, 8:40 am)
"For the first pass, this looked really, really good." He hasn't been inside the wave yet. Everything stays off.
**His words, sorted:**
- **The sea:** he'd like the landing to be "more like a dock area where a ton of boats can park so they can get up there. Almost like a dock all around the island." That explains "why there's so many people up there". "You can explore the bottom part of the island."
- **Elevator, glitch:** riding up, "it shows like the bottom of the screen. It shows you your feet. That's weird." His wish: step on, "start moving you up, loading screen, and then just load you up top".
- **The way down:** "a lot more caves and areas to explore on the way down", "caverns and caves throughout the whole area".
- **"The deeper down you get, the more fire and lava it starts to feel like. Now on top it can be pretty and awesome."**
- **Beauty everywhere:** the bottom, the look up, the walk up the pillar, the top.
- **A feud:** "almost like two sides of a town", "two different crafters. So one's one kind of crafter, the other's the other kind of crafter". "It's not at war or anything, but they just don't like each other." "Then you have a section on the top where there's some creatures in between the two areas."
- **Buildings:** not the village houses: "kind of fire huts", "or maybe not fire huts, but like crafter buildings and things that look a little different".
- **People:** "different villagers and different outfits because every village will have that". Later "we can mix and match" and make brand new ones of our own. So: build houses and outfits as parts that can be combined.
- **The bottom:** "it's going to open up a whole new zone. And then we can create that." Later.
- "There's a few glitches we'll definitely have to fix." He named only the elevator. Ask him for the others.

**Open, ask him one at a time:** is the feud between the two towns (Claude's reading: yes, with the creatures on the land between them), or two halves of one town? Which two crafts? What other glitches did he see?
**Claude's suggestion for the crafts, not decided:** glassmakers under the wave, metalsmiths in the first town. Two crafts, two kinds of houses, two kinds of clothes.

## Next (Claude's order, he hasn't said go)
1. **Shape:** harbor around the foot, the elevator, many more caves on the way down, room for creatures between the towns. Then his walk.
2. **Beauty:** deeper = more fire, the pillar, the look up, two kinds of crafter buildings. Then his walk.
3. **Life:** villagers and outfits, the feud, creatures, Glassmaw's place. Every word and the story only with him.
4. The zone under the volcano, planned on its own.
