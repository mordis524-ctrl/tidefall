# 14. GitHub finds: tricks and free tools

Research chat, Dec 22 2026 (night). Advice only, no game code was changed. I searched public GitHub, developer write-ups and browser games, and compared each find with our own code first.

**How far to trust this:** I read these projects. I did not download, run or play any of them, so "works with our version" means "I see nothing in the code that should break", not "tested". Our version is Three.js 0.170 with the older WebGL drawing. Dates are the last change on GitHub, seen Dec 22. Finds already in [topic 8](08-things-nobody-thought-of.md) are not repeated.

**Update, same night, after going over it with the owner:** number 1 changed: enemies surround you and cut you off, but **no taking turns and no feints**. Number 8 (falling bodies) is out, the poof stays. Number 4 (cloth) is in, a boss first. Number 5 (music) waits. The decisions are in docs/NEXT_PLAN.md, "Fights, shadows and cloth".

## The short answer
1. **Other people are building our kind of game in the browser right now,** with Three.js and free licenses. Five of them solved problems that are on our list this week.
2. **The biggest win is enemy behavior, not graphics.** Today every enemy walks straight at you and hits whenever it is close enough. Two finds fix that, and both are plain JavaScript.
3. **Our 3D models can probably be about half the size** with a tool we already used once.
4. The prettiest new things need WebGPU, a newer way of drawing that we don't use. They are ideas only for now.

## The license labels
- **Can use the code:** MIT or ISC license. We may sell the game. We only have to keep their short license text in a credits file.
- **With conditions:** Apache license. Also fine to sell. Keep the license, and note what we changed.
- **Idea only:** no license, or one that could force us to share our own code (GPL, AGPL).

I'm not a lawyer. Before Steam, have somebody check the final credits file.

## The 10 best

| # | Find | Score | Job | License |
|---|---|---|---|---|
| 1 | Enemies that take turns and surround you | 10 | Small to medium | Can use the code |
| 2 | Enemies that find their way around walls | 9.5 | Small | Can use the code |
| 3 | Squeeze every 3D model | 9.5 | Small | Can use the tool |
| 4 | Real cloth for capes and robes | 9 | Medium | With conditions |
| 5 | Music that follows the fight | 9 | Small code, plus new music files | Can use the code |
| 6 | Light under the water, and a real lighthouse beam | 9 | Medium | Can use the code |
| 7 | A robot that finds every spot where you can't see the hero | 9 | Small | Can use the code |
| 8 | Enemies that fall down instead of shrinking away | 8.5 | Medium | Can use the code |
| 9 | Blossom trees and a smart speed keeper from a cherry valley | 8.5 | Medium | Can use the code, not the pictures |
| 10 | Smoother co-op, and rules for 3 to 4 players | 8.5 | Medium | Can use the code |

### 1. Enemies that take turns and surround you (10)
**Projects:** [Voxel Musou](https://github.com/mike007jd/voxel-musou) (MIT, Oct 18 2026, JavaScript, no build step like us, Three.js 0.186) and [The Ninth Vigil](https://github.com/iamlukethedev/The-Ninth-Vigil) (MIT, Dec 17 2026, JavaScript, 0.185).

**What it is:** Only two or three enemies are allowed to attack at a time. The game hands out "attack tokens". Everybody else circles you at a readable distance and fills the empty places when one dies. Voxel Musou adds three lovely touches:
- Tokens go first to enemies **the camera can see**.
- After a hit lands on you, the next attacks for a few seconds are **feints**: a full wind-up that stops short.
- When one enemy strikes, the ones beside him raise their weapons and shout.

**For Tidefall:** Fights look planned instead of a pile. It is also the clean way to build your own rule that nobody attacks from off screen (docs/TONIGHT.md, job 6): no token while off screen.

**What we do now:** in js/game/enemyUpdate.js each enemy walks straight at its target and hits when in reach. They only push each other apart. Our own minions already spread around a target, so we have half the idea.

**Where it goes:** new js/enemies/packRules.js (rules only, no drawing), numbers in js/data/, one question in js/game/enemyUpdate.js: "may I attack?" Read `src/crowd/crowd.js` in Voxel Musou and `src/game/ai/PackDirector.js` in The Ninth Vigil. Neither file draws anything, so the Three.js version doesn't matter.

**Careful:** fewer hits at once makes the game easier. Run the balance bots before and after. Bosses never need a token. In co-op the host decides, with separate tokens for each player.

### 2. Enemies that find their way around walls (9.5)
**Project:** [Exilum](https://github.com/Sonali-Sharma-tech/exilum) (MIT, Aug 2 2026, JavaScript, 0.185), the `Nav` part of `src/game/ai.js`.

**What it is:** Think of water flowing downhill. The floor becomes a grid, and each square knows how many steps it is from you. Every enemy just steps to the lower number. One map serves all enemies, and it is redone about 3 times a second.

**For Tidefall:** Tonight's plan has real maps with a crossing, loops and shortcuts. Enemies that only walk straight will get stuck on the first corner. This has to be in before those maps feel good. It can also handle a door that opens, or the tide covering a path, by redoing the grid.

**Where it goes:** new js/enemies/flow.js. Their code asks `walkable(x, z)` for every square, and js/world.js has a function with the same name and job. We must also mark our solid props (`boxes` and `circles`). Use it only when a wall is in the way, and walk straight otherwise. In co-op: one map per player.

**Bigger version, if we ever need it:** [navcat](https://github.com/isaac-mason/navcat) (MIT, Dec 2 2026). Full path finding in pure JavaScript, with doors, keys, different body sizes and an example without build tools. More than we need today (8).

### 3. Squeeze every 3D model (9.5)
**Tools:** [glTF Transform](https://github.com/donmccurdy/glTF-Transform) (MIT, Dec 18 2026) and [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT, Dec 23 2026).

**We know this tool.** It was used to shrink pets, weapons and the crystal cavern. What we skipped is the last step on everything else.

**What I measured in our repo:** 148 model files, 70 MB. Only **one** is packed this way (crystal_cavern.glb). About 43 MB is raw shape data and only about 15 MB is pictures. The Salamander is 3.2 MB, and 2.8 MB of that is shape data. It stores 51,007 corner points for 17,611 triangles, which means almost no points are shared.

**For Tidefall:** faster loading for new players. My guess is that the total drops by about half. I have not tried it. If our website already zips files on the way out, the download gain is smaller.

**Where it goes:** a one-time job on the files, then one line in js/models.js. `GLTFLoader` needs the unpacker, exactly like js/kit/caveKit.js line 8 does today. The unpacker is part of Three.js 0.170.

**Careful:** weapon grips, dye maps and outlines read the shape data directly. Do one model, look at it from close up, then do the rest in groups. Keep the originals on the `originals` branch.

### 4. Real cloth for capes and robes (9)
**Project:** [Open Cloth Sim](https://github.com/ig-shadow-walker/openClothSim) (Apache 2.0, Dec 22 2026, needs Three.js 0.150 or newer, so ours fits).

**What it is:** Robes, skirts and capes that hang, swing and stay out of the legs. It works out the body from the skeleton, and it knows Mixamo bone names.

**For Tidefall:** The Mage's robe, the Ranger's skirt and later the burning cape of The Unfinished. Job 4 in docs/TONIGHT.md warns about cloth going through running legs. This is the proper cure.

**The cost, from their own test on a fast Mac:** 1.2 to 3.3 ms per dress for each picture, and about 6 ms for a full robe. A whole picture has 16.7 ms. So: the hero and one boss, never a crowd. Off on Low graphics.

**Where it goes:** js/heroModel.js, right after the animation. The code is TypeScript and not on npm, so somebody has to turn it into JavaScript once and put the result in js/vendor/ like PeerJS. The cloth must be its own piece of the model, attached to the skeleton.

**Cheaper plan B:** The Ninth Vigil has a simple cape in one JavaScript file (`src/chars/Cloak.js`, MIT). Good for a plain cape, not for robes (8).

### 5. Music that follows the fight (9)
**Projects:** [Orchestre-JS](https://github.com/ClementRivaille/orchestre-js) (ISC, Feb 7 2026, no Three.js needed) and [Kinema](https://github.com/2600th/Kinema) (MIT, Dec 3 2026).

**What it is:** One song split into layers. Walking: only the soft layer. Enemies near: drums come in, on the beat. Boss at 30%: everything. Kinema does it with one "how busy is it" number from 0 to 1. The Ninth Vigil waits for the next bar before it changes, so you never hear a cut.

**For Tidefall:** js/music.js plays one loop per zone today, and nothing changes when a boss appears. This makes the fights feel bigger without a single new picture.

**Where it goes:** js/music.js and js/data/music.js. Our file is small and already uses the same sound system, so I would write our own and only borrow the idea of waiting for the beat.

**The catch:** each song needs separate layer files of exactly the same length. Check whether your Suno plan lets you export them. If not, a simple version works with two songs that fade on the beat (7.5).

### 6. Light under the water, and a real lighthouse beam (9)
**Project:** [The Sea Line](https://github.com/iamtechartist/threejs-water-fantasy-world) (MIT for code, models and sound, Dec 19 2026, JavaScript, WebGL like us, 0.187). Their name and logo are not included.

**What it is:** A shallow glowing sea at dusk. The best part is the dancing net of light on the sand, made from the same waves you see on top. Its lighthouse beam (`src/beam.js`) has no hard edges, swells when it turns toward you, and stops at the water.

**For Tidefall:** Our camera looks down, so the sea floor is something players really see. The light net fits the Drowned Keep, the beach of the start island and the garden turtle. The beam fits the title and later the Lighthouse Crab.

**Where it goes:** the light net into the water of js/kit/tideKit.js and js/world.js. The beam into js/title/lighthouse.js, compared side by side with ours.

**Careful:** their full water draws the world a second time for reflections. Skip that. From above you hardly see it, and it is the expensive part.

**Cheap light shafts:** [volumetric beam](https://github.com/TrentSterling/threejs-volumetric-beam) (MIT, Nov 12 2026). A flat card that always turns toward you and looks like a shaft of dusty light. The trick is from Half-Life 2. Good for windows and holes in a cave roof (8.5). It fades out when you look straight down it, so lean the shafts to the side.

### 7. A robot that finds every spot where you can't see the hero (9)
**Project:** [The Lost Storm](https://github.com/marginsystems/the-lost-storm) (MIT code, Dec 23 2026, TypeScript, 0.186), `tools/hidden-sweep.ts`. The author [explains it here](https://discourse.threejs.org/t/the-lost-storm-an-open-source-isometric-action-rpg-in-the-browser-three-js-typescript-no-engine/97231).

**What it is:** A test that stands the hero on every walkable square metre of every map and checks if the camera can see him. If he is hidden anywhere, the test fails and names the spot. Before it, cliffs hid their hero on about 15% of the cave floor.

**For Tidefall:** We are about to build three big dungeons and an island. You would never again find a bad wall by walking into it. The same walk can check three more things: a boss home too close to trees, a chest nobody can reach, a click that lands in the wrong place.

**Where it goes:** new tools/check-sight.mjs, next to tools/check-runs.mjs. Same style: run it, get a list.

### 8. Enemies that fall down instead of shrinking away (8.5)
**Project:** Exilum again, `src/core/ragdoll.js` (MIT, one file, no physics library).

**What it is:** When something dies its body goes limp, flies the way you hit it, lands and lies still.

**For Tidefall:** today a dead enemy shrinks to nothing in a quarter of a second (`comeAndGo`, js/game/enemyUpdate.js). Big hits would finally have a result you can see: the War Cry throws bodies.

**Where it goes:** new js/fx/fallen.js, called from `comeAndGo`. Our enemy bodies are reused (js/enemyPool.js), so a body goes back to the pool only after it fades.

**Careful:** at most 8 bodies at once, gone after about 3 seconds. Only for enemies with a skeleton. Crabs, beetles and skulls keep their own end. Our outline and glow follow the skeleton, but that needs a look.

### 9. Blossom trees and a smart speed keeper from a cherry valley (8.5)
**Project:** [Sakura Fantasy](https://github.com/billpwchan/sakura-fantasy) (Dec 16 2026, JavaScript, WebGL like us, 0.186). The code is MIT. **The pictures and sounds have their own licenses, so don't take those.** Its [How it works](https://github.com/billpwchan/sakura-fantasy/blob/main/docs/ARCHITECTURE.md) page is the best write-up I read tonight.

**Three things worth taking:**
- **Fewer, bigger petals far away.** Middle distance: every 2nd petal card, 1.4 times bigger. Far: every 4th, 1.85 times bigger. The crown looks just as full. Made for exactly the kind of trees Bellwake has.
- **Petals lit like a cloud,** not like flat cards: light shines through toward the sun, and the inside of the crown is darker.
- **The speed keeper.** Topic 8 already suggests lowering sharpness when frames drop. This one is smarter: it ignores a single hiccup, steps down 5 or 12%, and waits twice as long after a failed try, so the picture never flickers between two settings.

**Where it goes:** js/kit/groveTree.js, js/bellwake/visibility.js, js/graphics/post.js.

### 10. Smoother co-op, and rules for 3 to 4 players (8.5)
**Project:** [Last Stand](https://github.com/VictorZakharov/last-stand) (MIT, Dec 23 2026, TypeScript, up to four players). Read `src/net/timeline.ts` (no Three.js in it) and the notes in `src/net/AGENTS.md`.

**What we already have:** we also play the friend a moment late and glide between positions (js/coop/playback.js). We also try to reconnect for 40 seconds, and the fight waits until both are loaded. So this is polish, not a new system.

**What they learned that we don't do yet:**
- Fix a late clock by running at most **5% faster or slower**. A bigger correction is visible as a friend who speeds up and slows down.
- Send speed as well as position, so curves look round.
- A downed friend off screen gets a ring at the screen edge with an arrow and the seconds left.
- With four players: each has a color given out by the host, enemies go for the nearest player, and two helpers raise somebody faster.

**Where it goes:** js/coop/playback.js, js/coop/friendView.js, js/game/coopGame.js. Do it after your two-home test, not before.

## Other good ones

| Find | What for | Score | License | Updated (2026) | Fits 0.170? |
|---|---|---|---|---|---|
| [Three.js's own CSM.js](https://github.com/mrdoob/three.js/blob/r170/examples/jsm/csm/CSM.js), lines 214 to 232 | **Shadows that don't crawl.** Our sun follows the hero by tiny amounts (js/game/start.js), which can make shadow edges shimmer while you walk. Move it in whole shadow dots instead. About 10 lines | 8.5 | MIT | fixed file, r170 | Yes, it is our version |
| [Exilum's light trick](https://github.com/Sonali-Sharma-tech/exilum/blob/main/src/render/lightcull.js) | Lamps too far off to matter still cost speed. Theirs went from 42 to 102 frames a second. Only helps if a zone has more than about 16 lamps, so count ours first | 7.5 | MIT | Aug 2 | Should |
| [Last Stand's swing trail](https://github.com/VictorZakharov/last-stand/blob/main/src/fx/swingTrail.ts) | A sword arc that stays round in fast swings. We have a trail, but only on stoneword weapons | 8 | MIT | Dec 23 | Idea and math only, it uses its own engine |
| [Eteru VFX](https://github.com/SunneV/Eteru-ThreeJS-VFX) | Thousands of effects you can open in the browser and point at: "like this one". Best as a picture book for ultimates | 8.5 | Apache | Dec 22 | Made for 0.187, port one at a time |
| [Voxel Musou](https://github.com/mike007jd/voxel-musou) crowd drawing (`src/crowd/view.js`) | Hundreds of soldiers at once. Their soldiers are boxes, ours have skeletons, so it is a big change. Only for a horde mode | 7 | MIT, but it is a fan game: never copy its characters | Oct 18 | Should |
| [previz](https://github.com/DevMartinese/threejs-previz) | Checks each cutscene shot by itself: is the hero in frame, is something in front, does the camera go through a wall. A good idea for our boss entrances | 8 | MIT | Sep 1 | Idea, small to rebuild |
| [Theatre.js core](https://github.com/theatre-js/theatre) | A timeline for cutscenes. No public update since 2024. Our Blender camera plan is simpler | 6 | Core is Apache. **Its editor is AGPL, keep that out of the game** | no, Aug 2024 | Not checked |
| [world-taste](https://github.com/StarKnightt/world-taste) | A checklist for AI builders: pick one memorable picture per place, take photos from fixed cameras, compare with a reference, fix the biggest difference | 7.5 | MIT | Dec 22 | The checklist yes, its code needs WebGPU |
| [Claude of Tanks, couch mode](https://github.com/Kevin-Liu-01/Claude-of-Tanks/blob/main/docs/COUCH-MODE.md) | **Surprise:** friends scan a code and their phone becomes a controller for the game on your PC. No second computer needed | 8, later | MIT | Dec 23 | Idea |
| [Kinema](https://github.com/2600th/Kinema), the watching toys | **Surprise:** toys that turn their heads to watch you, and one that changes only when you look away. Perfect for a quiet, strange spot in the world | 9 for one spot | MIT | Dec 3 | Idea, a few lines of our own |

## Two things to check in our own code
**1. Glass over the moving game.** A Three.js developer [measured](https://tympanus.net/codrops/2026/08/22/sixty-frames-for-the-record-a-three-js-game-seven-fly-throughs-and-a-wall-of-crts/) 30 to 45 ms lost per picture from one see-through blend layer laid over the game. That is more than a whole picture is allowed to take. Ours is a different effect (blur), so the number may not match. But the top bar chips and the minimap both blur the live game behind them all the time (css/tideglass.css, css/map.css). **Job 2, the new glass health bar, should paint its glass instead of using live blur.** Blur is fine in menus.

**2. Look at the worst moments, not the average.** The same write-up had a scene that averaged 60 frames a second while its worst moments took 50 ms. Players feel the worst moments. tools/speed counts drawing work today, not time. A small counter on your PC that shows the worst moments would tell us more.

## What will NOT work for us
| Find | Why not |
|---|---|
| [Bruno Simon's 2025 site](https://github.com/brunosimon/folio-2025) (MIT) | Gorgeous, seen from above like ours, but every material is written for WebGPU. Ideas only |
| [Sundial shadows](https://github.com/increasinglyHuman/poqpoq-sundial), [three-advanced-techniques](https://github.com/marcofugaro/three-advanced-techniques), [drawcall lod](https://github.com/drawcall-ai/lod) | WebGPU only |
| [Stained glass VFX](https://github.com/iamtechartist/stained-glass-game-vfx) (MIT) | A spell shield that shatters and becomes a sword. Beautiful, but WebGPU style code. Watch it for ideas |
| [Guizang game skill](https://github.com/op7418/guizang-game-skill), [Shepherd game](https://github.com/matthew-kissinger/sds) | AGPL. Using their code could force us to publish ours. Don't paste from them |
| [Red Alert 2 in the browser](https://github.com/huangkaoya/ts-redalert2), [Three Quake](https://github.com/mrdoob/three-quake) | GPL, same problem |
| Flat pictures for far trees ([Tangram](https://github.com/omid3098/tangram-impostors)) | Clever, but our camera looks down, so there is hardly any "far away" |
| Dungeon makers with locks and keys | You decided on fixed maps. What I found was also old, for other engines, or without a license |
| Pretty demos without a license | There are many, above all water and sword slashes. No license means we may not use the code |
| The Lost Storm's sounds and Sakura Fantasy's pictures | The code is free, the assets are not |

**Couldn't check:** how any of this looks or runs on your PC, whether our website zips the model files, and which Suno plan exports layers. The write-up about this year's 13 KB game contest winners wouldn't open. For branching dungeons I found nothing better than topic 13.

## Try these three first
All three are small, and tonight's build needs the first two.

**1. Enemies find their way (number 2).** Cheap test: no fight needed. Put one enemy behind a wall in the grey Drowned Keep and walk around the corner. Then let 20 enemies start in random spots and count how many reach you in 15 seconds, before and after. Good enough: all 20.

**2. Enemies take turns (number 1).** Cheap test: one room, 8 sailors, a link that switches it on and off. Fight it twice each way. Ask one thing: could you see who was about to hit you? Then run the balance bots to see how much easier it got.

**3. Squeeze one model (number 3).** Cheap test: the Salamander only. Compare the file size, then look at it from close up while it runs, attacks and glows. If you can't see a difference, do the rest.

**One more small one:** the shadow fix. Walk slowly past a wall and watch the edge of its shadow. If it shimmers today and doesn't after, it was worth ten lines.

## Questions for the owner
1. How many normal enemies may attack you at the same time: 2 on Story, 3 on Normal, 4 on Hard? (My suggestion.)
2. Do you like feints, where an enemy winds up and stops? Fun, but some players feel tricked. I would use them only for elites.
3. Should bodies fall and lie there for 3 seconds, or is the quick poof part of our whimsical look?
4. Can your Suno plan export a song in separate layers (drums, melody, soft part)?
5. Real cloth first on your hero, or first on a boss?
