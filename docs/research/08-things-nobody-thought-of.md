# 8. Things nobody here has thought of

Research chat, Dec 22 2026. Advice only. I searched public GitHub, developer blogs and browser game contests, and checked each license on GitHub tonight. **I read these projects, I did not run them.** Whoever adds one must test it first.

## The short answer
1. **"Save my last 20 seconds" as a video**, right after a boss kill. Free advertising for a game with a TikTok (9.5, one day).
2. **Everybody talks in little voice sounds** made in code, a different voice per person. Feels alive now, costs nothing, and works with made-up hero names (9.5, one day).
3. **Protect the saves.** Safari can delete a player's heroes after 7 days away (9, one day).
4. **Controller support with rumble** is built into browsers. We have none (9, one day).
5. A free library with 100 spell effects made only of code turned up. Great to learn from, needs care to use (8.5).

## The 15 best for us
"Day" means a building chat could finish it in one day.

| # | Idea | What it is | Link | License | Score | Cost |
|---|---|---|---|---|---|---|
| 1 | **Boss clip** | The browser keeps recording the game picture. After a win: "Save clip". Tall crop for phones | [MediaRecorder](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder), [captureStream](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/captureStream) | Browser feature | 9.5 | **Day** |
| 2 | **Mumble voices** | Short sounds per letter as text appears. Pitch, speed and tone per person | [ZzFX](https://github.com/KilledByAPixel/ZzFX), or our own js/audio.js | MIT | 9.5 | **Day** |
| 3 | **Safe saves** | Ask the browser to keep our data, a second copy in its bigger storage, and a gentle "download a backup" now and then | [persist](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist), [why it matters](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) | Browser feature | 9 | **Day** |
| 4 | **Controller with rumble** | Left stick walks (our WASD mode already does this), buttons cast, big hits shake the pad | [Gamepad](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad), [rumble](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad/vibrationActuator) | Browser feature | 9 | **Day** |
| 5 | **Smooth-speed guard** | When frames drop, lower the picture sharpness a little by itself, raise it again later. Three.js developers use the same trick ([blog](https://andersonmancini.dev/blog/threejs-punk-racing-game)) | Own code in js/graphics/post.js | Ours | 9 | **Day** |
| 6 | **Tide of the Day** | Today's date is the dungeon seed, so everybody gets the same run. Compare times with a friend. No reward you can miss | Our `?seed=` already works | Ours | 9 | **Day** |
| 7 | **Photo pose** | Press P: menus vanish, turn the camera close, pick a pose, save or share the picture | [toBlob](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob), [share](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) | Browser feature | 8.5 | **Day** |
| 8 | **Read it to me** | A small ear button reads story text aloud with the computer's own voice | [SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) | Browser feature | 8.5 | **Day** |
| 9 | **Rain that stops at roofs** | Draw the world once from above into a small height picture. Drops and splashes read it, so it is dry under trees | [How one developer did it](https://andersonmancini.dev/blog/threejs-punk-racing-game) | **No license given: idea only, no code** | 9 | Medium |
| 10 | **The ground remembers** | A small picture follows the hero and stores where feet have been. Grass bends, snow keeps tracks, water ripples | [grass and water shaders](https://github.com/boona13/threejs-grass-water-shaders), made for our Three.js version, but in TypeScript, so copy the shader text | MIT | 9 | Medium |
| 11 | **Forked lightning** | Bolts grown in code, with ground cracks and sparks. For Stormfall | [Lightning-VFX](https://github.com/SahilK-027/Lightning-VFX) | MIT | 8.5 | Medium |
| 12 | **100 spell effects** | Slashes, ice, fog, storms, comic impact frames. Code only, no pictures | [00GameDevs VFX](https://github.com/00vchannel/00GameDevs-VFX-Library) | MIT | 8.5 | Medium. **Asks for Three.js 0.186, we use 0.170.** Study the ideas or port one file at a time |
| 13 | **A drowned crowd** | Hundreds of animated figures in one draw. An army under the Keep's water, a cheering town | [instanced-mesh](https://github.com/agargaro/instanced-mesh) | MIT | 8.5 | Medium |
| 14 | **Living mist on the title** | Real swirling fluid. Move the mouse through the sea fog and it curls | [WebGL Fluid Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | MIT | 8 | Medium |
| 15 | **Softer corners** | Better shadow where things touch the ground. May replace the simple version in js/graphics/post.js | [N8AO](https://github.com/N8python/n8ao) | CC0 | 8 | Medium, must be compared side by side |

**Eight of them are one-day jobs** (numbers 1 to 8).

## Also seen
- [Trystero](https://github.com/dmotz/trystero) (MIT): friends find each other without any server of ours. Our co-op works through PeerJS today. Keep this as plan B if its free service ever fails (7.5).
- [rollback-netcode](https://github.com/someusername6/rollback-netcode) (MIT): the fighting-game way of hiding lag. Not for us: both computers would have to work out every enemy exactly the same way (4).
- [three.quarks](https://github.com/Alchemist0823/three.quarks) (MIT): a full particle system. We already have our own that fits our data files (6).
- [three-good-godrays](https://github.com/Ameobea/three-good-godrays): pretty light shafts, but its license is not on our allowed list, so **no** (0).
- Contest games: js13kGames asks for a whole game in 13 kilobytes ([Wikipedia](https://www.wikipedia.org/wiki/Js13kGames)). One of its 2026 entries is a small strategy game about leading a herd of unicorns ([Bloomfront](https://github.com/TheAxeC/bloomfront), no license, look only). The lesson: one odd idea done fully beats ten normal ones.

## Five odd ideas of my own
| Idea | Score | Cost |
|---|---|---|
| The moon in our night sky shows tonight's real moon | 8.5 | Day |
| The browser tab's little picture changes: a lantern when a friend is waiting for you | 8 | Day |
| Enemies in a far camp sing or snore, louder as you get close | 8.5 | Medium |
| If you leave the game open and still for 3 minutes, small animals come out and sit by the hero | 9 | Medium |
| The first time you win without being hit, everyone in town claps when you return | 8.5 | Small, with topic 7's lines |

## What will NOT work for us
- **Moving to WebGPU now.** Newer, faster drawing that many 2026 examples use. But our special materials are written for the old way in 28 places (`onBeforeCompile`), plus many hand-written shaders, and all of them would need rewriting. Look again after Chapter 1.
- **Updating Three.js in the middle of the big build.** 0.170 to 0.186 changes colors and shaders in small ways everywhere.
- **Anything with no license,** however pretty. That includes several of the nicest water demos I found.
- **Voice chat between players.** Friends already use Discord.
- **Notes left by strangers.** It needs a server and somebody to watch for bad messages.

## Build this first
**1. Boss clip (day).** New `js/share/clip.js`. `renderer.domElement.captureStream(30)` plus the sound from js/audio.js (`master` and the music gain into one `MediaStreamDestination`). Record in pieces of 10 s and keep the last three. **Each piece must start its own recording,** or it won't play alone. Offer it on the reward screen. Off by default on Low graphics. Test: does the fight stay smooth with it on?
**2. Mumble voices (day).** `mumble(text, voice)` in js/audio.js. Voices in `js/data/voices.js`: pitch, speed, wave, wobble. Start with three people in Bellwake. Skip with a click. Its own slider in Settings.
**3. Safe saves (day).** In js/save.js call `navigator.storage.persist()` after the first boss, keep a copy in IndexedDB, and read that copy when localStorage is empty. On Safari show one honest line about backups.
**4. Controller (day).** New `js/controls/pad.js` that feeds js/controls/moveKeys.js and `cast`. Aim with the right stick, or at the closest enemy. Show pad buttons through `keyLabel`.
**5. Smooth-speed guard (day).** In js/graphics/post.js: average the last 60 frames. Over 20 ms for 2 seconds: one step down (1.5, 1.25, 1). Under 14 ms for 10 seconds: one step up. Never during a boss entrance.

## Questions for the owner
1. Is the clip button something you would use for TikTok? Tall or wide?
2. Mumble voices now, real voices for the big moments later: good plan?
3. Do your testers use controllers?
