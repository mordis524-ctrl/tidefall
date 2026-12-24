# G. The entrance viewer (branch `n13-viewer`)
**Done, all four points.** On every boss test link a bar appears under the entrance and the death: play and stop, a slider, one step of 0.1 s back and on, the time in real seconds ("3.2 / 8.2 s"), 1x, 0.5x, 0.25x, a camera button ("Drowned Captain entrance 3.2s.png", with bars and name, without the viewer), and "Start the fight" ("Go on" after a death). It stops on the last picture and waits. Play there = from the start.
Space = play or stop, arrows = one step, a click on the picture = play or stop. All other keys do nothing while it is open.

## How it works
- `js/boss/viewer.js` + `css/bossViewer.css`, loaded by js/game/boot.js on `?bossTest=` only. The link to the style sheet is made by the file itself: nothing for index.html.
- While a scene runs the viewer owns the clock (`G.film`, first lines of `frame` in js/game/start.js). Time goes in steps of 1/120 s, and every step throws the same dice (Math.random and `rng`). Back = the scene starts again silently and undrawn (`again` in js/boss/entrance.js) and runs to that moment with `sceneStep` (start.js), which runs only what a scene is made of.
- What is put back first: `remember()` in viewer.js (body, clips, hero, effects, flames, door, prints, fire floor, dust). Everything marked SCENE VIEWER in other files is one small helper for it.
- **New bosses (The Hush, The Unfinished, the Crab):** nothing to add, as long as the act keeps its state in itself, on his body or in things it adds with `S.add`. If a room of his has a clock of its own that shows in the scene, give it a `keep()` like js/boss/forgeProps.js and call it in `remember()`.
- **Automatic checks:** the viewer stays off for them (`navigator.webdriver`), so tools that open `?bossTest=` go on as before. `&viewer` turns it on there, `&viewer=0` turns it off for anyone.

## Tested
- `node /home/claude/work/viewer.mjs <repo> <boss> [first|later|die]` (new, tools/lead/viewer.mjs): seven moments played through, then reached by sliding back and forward, compared pixel by pixel. Entrances and deaths of all five bosses: the same picture. What still differs: a hanging lantern and people far behind the scene (under 0.3 % of the picture).
- From the end back to any moment: about 0.1 s of work here, 0.5 s for the Forge Tyrant (slow machine without a graphics card).
- Buttons, keys, dragging, saving, starting the fight from the middle and the end, door then entrance, death then victory, windows from 390 to 1600 wide.
- `tools/coop/rules.mjs`: all good. `tools/coop/scenes.mjs --zone iceCaverns`: one miss ("charge ... can be hit by it"), **the same miss on main without this branch**.

## Weak
- Not seen on a real graphics card or heard: sounds play at their normal speed also in slow motion, and a sound that already rings goes on when you stop.
- Whoever falls in a boss test and stands at the door again gets the viewer again too (then "Start the fight").
- A death out of the middle of a fight: tide and water of the room are not put back, only the boss, the hero and the effects.
- The door scene itself (hands on the leaves) has no slider; before it ends any key still skips it.

## Lines for the lead
- AGENTS.md, after "Boss scenes: ...": `- Scene viewer (boss test links): js/boss/viewer.js, clock hook G.film in js/game/start.js. Time in steps of 1/120 s with fixed dice, back = the scene runs again silently. A room with its own clock needs keep() in remember(). Check: node /home/claude/work/viewer.mjs <repo> <boss> [first|later|die]. &viewer=0 = off, automatic browsers have it off.`
- newLooks.js, index.html: nothing. COOP.build: stays.
- Merging: main of 74f2f9b (FPS meter, new boss bars) is already merged in and tested. js/game/start.js (first lines of `frame`; the fx loop is now `tickFx`) and js/boss/entrance.js (`start`, `finish`, `update`) may touch other branches.

Honest score: 8.8.
