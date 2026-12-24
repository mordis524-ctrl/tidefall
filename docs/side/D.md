# D. No more hiccups
Branch `n10-speed` (new, from main). The owner plays on an RTX 3080 and still feels hiccups: in Bellwake when something loads, when a big attack comes, when a group attacks. The goal is a medium gaming laptop, without a poorer look.
Known since tonight: some looks build new shader programs every time they are played and throw them away after, so the graphics card has to compile them again in the middle of the fight. Found with Vesperlock's "Bar the Way" (`vesperBars`, programs 197 -> 199 -> 197 on every use). The lead fixes the general cause tonight on main (js/game/start.js `keepShaders`, the ability engine): fetch main first and look for "SPEED:" in the log. **Your part is everything after that:**
1. Measure, don't guess. A script that plays every move of every boss (`tfBossTest.brain.test.fire('Q')`...), every hero ability and ultimate, elites, rares and souls three times each and writes down per frame: new programs, new textures, new geometries, uploads, game code ms. tools/lead/harness.mjs has the parts. Save it as tools/speed/hitches.mjs, print a table.
2. Fix the worst first: warm it up behind the loading screen (js/game/warmFight.js), reuse instead of rebuild, spread work over several frames.
3. Bellwake: what happens in the frame when a grove, a camp, a world boss or an event loads in? Decode pictures and models before they are shown, upload a little per frame, never a whole camp in one frame.
4. Game code peaks (path finding, spawns, many hits at once).
Never make the look poorer. Report before and after numbers. Not yours: js/map/, js/hud/, css/, the hero outline (js/game/heroBody.js, js/game/view.js, branch n2-hero).

## From the owner while playing Vesperlock (10:51 pm, after the lead's fix)
"Still had a little bit of slowdown during the fight, and the first door opening itself, but it was definitely better." So, first of all now:
- **The first use of each of his looks.** They are warmed up with the sample's numbers, but the fight plays them with others, and the numbers are written INTO the shader code (`toFixed` in js/fx/vesperFx.js: hit, duration, length, height, side). So the warmed program is the wrong one. Two ways: hand those numbers over as uniforms, so there is one program per look (best), or warm the versions the fight really plays (SHOW in js/boss/vesperlock.js: windup and `again` of Q, W, R; js/boss/vesperProps.js). Look for the same thing in js/fx/tollFx.js, captainFx, fireFx, hushFx, unfinishedFx, crab.
- **The rest of the fight:** what is slow all the time there, not only in one frame? The meadow of the Vale is drawn behind him.
- F8 shows the lead's FPS meter (js/graphics/fpsMeter.js, on main).
