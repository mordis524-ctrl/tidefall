# 16. Speed: running smoothly on a normal laptop

Research chat, Dec 23 2026. Advice only, no game code was changed. Every trick was checked against our code on `main` (74d7930).

**How far to trust this**
- "Read in code" = I looked at the lines. "Counted" = I ran the game without a graphics card and counted. "Tried on a copy" = I changed a throwaway copy, never this repo.
- **Nobody has measured the real frame rate on a real graphics card yet.** Milliseconds below come from a computer without one. They show which part is heavy, not how fast your PC is.
- Other people's numbers are from their own games.

## The short answer
1. **Hiccups when things first appear: we already do this well.** A scripted fight built nothing late in Ember, and two tiny things on the very first frame in the Keep.
2. **The picture has no edge smoothing.** The code asks for it, but on the wrong surface. This is why edges look like stair steps. Small fix, tried on a copy, works.
3. **Too many lamps are lit at once:** 13 in the Keep, 12 in town. Every pixel pays for every lamp, even one far off screen.
4. **Loading is many small files:** about 490 to 570 per land, 14 to 19 MB.
5. **We need a speed meter on your PC first.** Without it, every speed fix is a guess.

## What we already do
| Trick | Where | Verdict |
|---|---|---|
| Draw every effect once behind the loading screen | js/game/warmFight.js, js/graphics/warmUp.js | Done, better than most. It draws through the real screen effects, which a plain [compile call misses](https://hashnode.com/posts/why-your-three-js-scene-gets-a-bad-pagespeed-score-and-it-is-not-javascript/6aba24c3cea6032130ac36fa) |
| Build enemies early and reuse them | js/enemyPool.js | Done. Same advice as [tip 39 here](https://www.utsubo.com/blog/threejs-best-practices-100-tips) |
| Skip what is off screen, shadows included | js/graphics/viewCull.js | Done |
| Hit flashes never change the number of lamps | js/graphics/impactCamera.js | Done. Another game had [about 20 effects rebuilt mid-fight](https://tympanus.net/codrops/2026/08/22/sixty-frames-for-the-record-a-three-js-game-seven-fly-throughs-and-a-wall-of-crts/) from this mistake |
| Few separate drawing orders per picture | counted: Keep 132, town 175, Bellwake 190 | Done. Desktop handles [several hundred](https://www.utsubo.com/blog/threejs-best-practices-100-tips) |
| At most one hit freeze every quarter second | js/data/hitFeel.js | Done |
| Limit on sharpness (1.5) and a Low setting | js/graphics/post.js | Partly, see 4 |

## Ideas, best first
| # | Idea | Do we do it? | Score | Work |
|---|---|---|---|---|
| 1 | Speed meter that shows the worst moments | No | 9.5 | Small |
| 2 | Real edge smoothing | No (title screen only) | 9.5 | Small |
| 3 | Only the nearest lamps are real | No | 9 | Medium |
| 4 | Sharpness that adjusts itself | No | 9 | Small to medium |
| 5 | Pack the 3D models tighter | 14 of 380 files | 9 | Small, plus a look at each |
| 6 | Lighter bodies for enemies | Townspeople of Redmoon only | 8.5 | Small |
| 7 | Shadows that don't crawl | No | 8.5 | Small |
| 8 | Fewer, bigger code files | No | 8 | Medium, needs your yes |
| 9 | No new lamp in the middle of a scene | Two places left | 7.5 | Tiny |
| 10 | Skip error checks for players | No | 7.5 | One line |
| 11 | Far enemies move at half rate | No | 7.5 | Small |
| 12 | Build effects side by side while loading | Title screen only | 7 | Small to medium |
| 13 | Pictures that stay packed on the graphics card (KTX2) | No | 6 | Medium |
| 14 | One drawing for a whole crowd | No | 5 | Big |
| 15 | Switch to WebGPU | No | 3 | Very big |

### 1. Speed meter that shows the worst moments (9.5, small)
- **Why:** one game showed a clean 60 while its [worst moments took about 50 ms](https://tympanus.net/codrops/2026/08/22/sixty-frames-for-the-record-a-three-js-game-seven-fly-throughs-and-a-wall-of-crts/). You feel the worst ones.
- **How:** `?speed` shows the average, the slowest 5%, and the longest hiccup with what was happening. You play a boss and read three numbers to Claude. [The Lost Storm](https://github.com/marginsystems/the-lost-storm) (MIT, close to our kind of game) has one: `src/hud/frame-meter.ts`.
- **Could go wrong:** the meter itself must be cheap. Update it twice a second, not every frame.

### 2. Real edge smoothing (9.5, small)
![Left today, right with smoothing](16-edge-smoothing.jpg)
- **What's wrong:** js/core.js asks for `antialias:true`, but that [only counts for the final canvas](https://www.github.com/pmndrs/postprocessing/discussions/473). We draw into the hidden pictures of EffectComposer first, and those have none.
- **How:** set `samples` to 4 on both of the composer's pictures in js/graphics/post.js ([same fix on the Three.js forum](https://discourse.threejs.org/t/why-does-the-edge-line-alias-when-i-use-effectcomposer/60832)). Tried on a copy in the town and the Keep: no errors, colors the same, outlines and stones clean.
- **Suggested:** 4 on High, 0 on Low. The Lost Storm also uses 4.
- **Could go wrong:** it costs some graphics power, most on laptops without a separate card. Build 1 first and compare. Look at the Ice Caverns, Ember, pet battles and the glow around effects too: I only tried two lands.
- **Later:** the unused `antialias:true` can go, which saves memory. First check that no screen draws straight to the canvas.

### 3. Only the nearest lamps are real (9, medium)
- **Counted:** Keep 13 lamps and 4 suns. Town 12 lamps and 4 suns. Two of the suns belong to the Bag's close-up view and have strength 0, but are still worked out for every pixel.
- **Common advice:** start with a budget of [about 3 moving lights](https://www.utsubo.com/blog/threejs-best-practices-100-tips). The Lost Storm allows 6 on a PC and 3 on a phone (`src/mobile/quality.ts`).
- **Tried on a copy, no graphics card:**

| | All lamps | Nearest 4 | None |
|---|---|---|---|
| Keep, one picture | 238 ms | 195 ms (18% less) | 178 ms |
| Town, one picture | 502 ms | 439 ms (13% less) | 414 ms |

- **How:** make 4 to 6 lamps at the start and never add or remove one. Each frame they go to the nearest torches. The others keep their painted glow on the ground, which costs almost nothing.
- **Could go wrong:** a torch at the edge of the screen may pop on. Fade it in over half a second. Must be compared side by side in every land: the lamps are part of the look.
- Turning only the two empty suns off saved 0 to 2%, so it is not worth a job of its own.

### 4. Sharpness that adjusts itself (9, small to medium)
- Already in topics 8 and 14. New: **working rules to copy**, in The Lost Storm's `src/render/render-scale.ts` (MIT). It looks at 30 frames, lowers sharpness only when more than 12% were late, ignores one long hiccup, waits about 4 seconds before going up, and waits twice as long after a failed try.
- **Also cap the total number of pixels.** One developer's large window drew 9.7 million pixels until he [capped it at 5.2 million](https://tympanus.net/codrops/2026/08/22/sixty-frames-for-the-record-a-three-js-game-seven-fly-throughs-and-a-wall-of-crts/). Our limit is only 1.5 times the screen, so a 4K monitor gets very heavy.
- **Could go wrong:** the picture changing size in a fight. Never during a boss entrance.

### 5. Pack the 3D models tighter (9, small plus checking)
- Topic 14 guessed "about half". **Now tried on copies of five models** (Salamander, Basalt Brute, Warrior, sailor, Tollkeeper): 11.8 MB became 5.1 MB, **57% less**. If our website already zips files, 6.4 MB becomes 3.9 MB, 39% less.
- Of 142 MB of models, 116 MB is shape data. That is what this shrinks. Meshopt also [unpacks faster than Draco and handles animation](https://www.utsubo.com/blog/threejs-best-practices-100-tips).
- **How:** `gltf-transform meshopt`, then one line in js/models.js as js/kit/caveKit.js does.
- **Could go wrong:** weapon grips, dye maps, outlines and the light bodies read the shapes directly. I did not look at the packed models in the game. One model first, close up, then groups.

### 6. Lighter bodies for enemies (8.5, small)
- js/kit/lightBody.js draws people with a third of their triangles from the game's camera. **The lists for the sailor, skeleton and crabs are already in assets/models/light/, but only js/land/people.js uses them.** Planned as job 23.
- **Could go wrong:** the boss close-ups and the Bag must keep the full body.

### 7. Shadows that don't crawl (8.5, small)
- Read in code: js/game/start.js moves the sun with the hero by tiny amounts, so shadow edges can shimmer while you walk. Move it in whole shadow dots, as [Three.js's own helper does](https://github.com/mrdoob/three.js/blob/r170/examples/jsm/csm/CSM.js). It costs no speed.
- [Freezing shadows](https://www.utsubo.com/blog/threejs-best-practices-100-tips) for a still world is only a 5 for us: our shadow map follows the hero, so it is never still.

### 8. Fewer, bigger code files (8, medium, needs your yes)
- **Counted:** the browser asks for 419 separate code files (3.4 MB) before the town appears.
- **Tried on a copy:** a packer turned the code of all lands into 144 files, 1.5 MB zipped. A land needs only some of them. I did not play the packed version.
- **Your rule says "no build step".** This would keep it for everyday work, and pack only the copy players get (tools/build-release.sh already makes that copy).
- **Smaller step inside the rule (7.5):** a list in index.html that tells the browser to fetch the main files right away.
- **Could go wrong:** a packed game is harder to debug, and test switches must keep working.

### 9 to 15, short
- **9. No new lamp mid-scene (7.5).** js/looks/evolution.js adds a lamp to the world for its burst of light, and js/boss/longArm/fight.js adds one when that fight is made. A new lamp makes the browser rebuild every lit surface. Not measured. Use the shared hit lamp, or make it early with strength 0.
- **10. Skip error checks for players (7.5).** Three.js asks the graphics card about errors after building each effect, and that question makes everything wait. The Keep builds about 219 of them. Turn `renderer.debug.checkShaderErrors` off, except on localhost, or real mistakes go unseen.
- **11. Far enemies at half rate (7.5).** Every enemy's bones move every frame, also off screen. Skip every second frame for the ones you can't see. Never for bosses or during a wind-up.
- **12. Build effects side by side (7).** One developer cut a [656 ms freeze to a few ms](https://discourse.threejs.org/t/why-a-heavy-three-js-scene-tanks-pagespeed-and-it-is-not-your-javascript/94734) this way. For us it would only smooth the loading screen.
- **13. KTX2 pictures (6).** Uses [4 to 8 times less graphics memory](https://www.utsubo.com/blog/threejs-best-practices-100-tips). Our pictures inside models are only 20 MB, and painted colors can get blocky. Later, if memory is a problem.
- **14. One drawing for a crowd (5).** [Great for hundreds](https://discourse.threejs.org/t/one-draw-call-massive-crowd-performance-engineering-in-three-js/89928). We show a few dozen at most, and [blending between moves gets lost](https://discourse.threejs.org/t/optimization-of-large-amounts-100-1000-of-skinned-meshes-cpu-bottlenecks/58196?page=2).
- **15. WebGPU (3).** All our hand-written effects would need a rewrite, and one developer reported [slower drawing and worse shadows](https://discourse.threejs.org/tag/performance) after the move. No.

## In this order
1. Speed meter (1). You play the Keep, the town and one boss, and we write the numbers down.
2. Edge smoothing (2), self-adjusting sharpness (4) and steady shadows (7) together: all sit close to js/graphics/post.js.
3. Lamps (3), one land at a time, side by side.
4. Lighter enemies (6) and packed models (5).

## Questions for the owner
1. What laptop do you want it to run well on? A cheap one without a separate graphics card changes the order.
2. May the copy for players be packed, if everyday work stays as it is?
