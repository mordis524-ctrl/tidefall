# The water menus
Claude (Opus 5.6), Jan 1, 2027, 4:30 pm. A sample only, nothing of it is in the game. Look at it: open `sample/index.html` through a local server (the owner's copy: https://claude.ai/artifact/1fcayPfjSWGzUpMVBPd7ik, private to him).

## The owner's words (Jan 1, 2027)
- People call menus like ours "very AI". He wants them clean, friendly, "not as blocky", "like a real game company made it". **Nothing hidden in them for players to notice** (he turned down a menu inside the hero's shadow: too complicated).
- His idea: **all menus are water, and it ripples when you move over it** or throw something in. Only in the menus, not in the game.
- His idea: **every island can have its own menu to collect** (water first, later volcano, cherry blossom and so on). "Most AI games aren't doing that."
- After playing with the sample: "Feels pretty good to me, honestly." Then: "I think that looks good ... do everything that you need to do."

## What is wrong with the old ones (looked at in the running game)
Pause 3/10, Settings 3.5, title 6, Bag 7.5. Pause and Settings are a dark teal box with a gold title, gold corner curls, thin lines, glowing squiggles behind the words and a stack of rounded buttons. Title: pill buttons, a shiny gold logo, a candy castle that isn't in the game any more.

## The rules of the new look
1. **No boxes, no frames, no gold, no icon beside every word.** Words stand on the picture.
2. **The ripple is the highlight.** The chosen word gets bigger, slides a little, and a ring spreads under it. Choosing = a bigger splash.
3. **Only the water moves.** Words stand still. It is calm until somebody touches it: one faint ring under the chosen word every 3 to 4 seconds, no more.
4. **The water mirrors the land one is in.** No cold dark blue everywhere, no glowing squiggles.
5. **Words and places are the same in every look.** A look = a picture, a shader and what floats on it, all in data. Each look must MOVE differently, never just other colors.
6. Changing screens: the new one spreads out from where one pressed.

## Step 1, the next job: title, pause and settings in the game
Behind one new switch (`waterMenus` in js/data/newLooks.js). Looks in data (js/data/menuLooks.js), code in js/menuWater/. Water only. **Finish line: all three done and matching, 9 out of 10, then on in the demo (`ASKED`, js/data/evershore.js) with a line in docs/TO_CHECK.md. Never on with only one of the three done.** It must not hold up the demo (goal: Sunday, Jan 3).

**Where things are now**
| What | Where |
|---|---|
| The screens' HTML: `#title`, `#pause`, `#settings` | index.html, keep every id |
| What opens what, which buttons show when | js/menus.js (`show`, `openPause`, `openSettings`); `BACKDROP` = screens over the 3D title scene |
| The 3D title scene | js/title/titleScene.js, css/titleScene.css |
| The demo's title: an empty zone, so it opens in seconds | js/evershore/titleZone.js |
| The old glass: water lines, bubbles, corners | js/ui/tideGlass.js, css/tideglass.css, css/tideglass-screens.css. Must not run on the new screens |
| Rows that other files put into Settings | js/screens/textSize.js, js/graphics/settingsRow.js, js/controls/controlsUi.js, js/ui/size.js, js/ui/wholeScreen.js, js/ui/stillSigns.js; search `#settings` in js/ for more |
| Controller | js/data/controller.js, js/controls (search `tfPad`) |
| Menu sounds | js/audio/menuSounds.js (`freeSounds`) |

**Watch out**
- **PC and his PlayStation controller first.** He only touched the sample on his phone. Mouse: passing over a word makes a small ring. Controller and arrow keys: the ring goes to the new word. Nothing of the sample was tried with a controller.
- **Settings has far more in it than the sample** (fight screen, text size, signs, sound, graphics, camera, keys). Don't stack it all on one page: a few short pages (Sound, Picture, Controls, Screen), one thing per line. Choices = the words side by side, the chosen one bright with a ring under it. No box comes back.
- **Pause has buttons that come and go** (Return to town, Creator, Report a problem ...). Keep them working. Pets stay hidden in the demo.
- **The title uses a picture** (sample/title.jpg, 1800 wide, taken in photo mode, "First look" in the Dandledown). For a PC take it again at 3840 wide. The windmill and the seeds stand still in it: if there is time, let them move.
- **The title picture shows the Dandledown, which isn't in the demo.** Ask him: the windmill (prettiest) or Halfstorm.
- **The mirror in pause:** one picture per land from photo mode, in data. Try the last frame of the game as the fallback for lands without one.
- **Speed:** the shader goes over up to 28 rings for every dot. Measure it, build it behind the loading screen (`tools/speed/built.mjs` must say 0). With two players the game runs on behind the menu. Only he can measure real FPS.
- **No second WebGL page context if it can be avoided:** draw it with the game's own renderer.
- "Reduce motion" on the computer: no ring by itself, only after a touch.
- **The logo:** the sample only has white letters in Marko One. **The logo of today has a little lighthouse on the h. Lighthouses mean a lot to him: keep that lighthouse** and redraw the letters without the gold shine. Show him a picture before it goes in.
- Font: Marko One (MarkoOne.woff2, open license, MarkoOne-OFL.txt goes along into assets/fonts/). Check that small words are still easy to read, he has a hard time with long text on a screen. Small text may need Figtree.

## Later, each in its own chat
2. A soft drop when one moves, a deeper one when one chooses.
3. The Bag, Skills, Souls, Looks, map and shops in the same look. Today's Bag ("Still water") is closest.
4. The volcano menu, together with the fire island. The sample has it (`fire` in sample/menu.js), 8/10: the orange in the glass looks like wavy stripes, it should look like real fire in a mirror.
5. Collecting menus. Idea, not decided: all lookouts of an island found = its menu. Only looks, never power, never money. His list so far: water, Dandledown seeds, cherry blossom petals, volcano, stitches for Button Island.

## The sample
index.html (words and styles), menu.js (shader, rings, seeds, sparks), pictures.js (the three jpgs as text), font.css. Scenes: 0 title, 1 water, 2 volcano. A touch is a "drop" {x, y, time, power}; the shader turns drops into rings (`rings`) or heat in the cracks (`fire`). Tried with a made-up phone and a computer window, without errors.
