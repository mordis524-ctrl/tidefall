# The water menus (switch `waterMenus`)
The owner, Jan 1, 2027: title, pause and settings as words on water, no boxes, no gold frames, no rounded buttons. His words, the rules of the look and the sample: branch `originals`, ui/water-menus/JOB.md. **Off until he says yes to the new logo**, then on (see "Turning it on").

| File | What |
|---|---|
| js/data/menuLooks.js | a look in data: pictures per land, what floats, strength of every ring, and which setting lies on which page (`PAGES`) |
| js/menuWater/index.js | which screen, the way the water spreads and goes back, its place in the frame. `tfWater.state` for checks |
| js/menuWater/shaders.js, draw.js | rings (small, a third of the window) and water, drawn with the game's own renderer |
| js/menuWater/words.js | the chosen word, rings and splashes, arrow keys. `tfNext` on the screen: the controller walks the same lines (js/controls/padMenu.js) |
| js/menuWater/pages.js | Settings on pages. Nothing is moved, rows only get `data-wm` |
| js/menuWater/floats.js, fly.js | seeds, petals, leaves; the blue butterfly over the title |
| css/menuWater.css | the whole look, in one rule `html.wm` that beats the older sheets |
| assets/art/menus/ | the pictures, taken in photo mode (title 3200 wide, lands 1920) |
| tools/atelier/title/logoWater.py | draws the logo (Evershore, and Tidefall for the full game) as an svg |

- **A new row in Settings:** just add it as always. It shows up at the bottom of Screen (or Controls, if it is in `#ocSet`). For a better place: its id into `PAGES`.
- **A new land:** a picture from photo mode, looking a little up so there is sky, and a row in `lands`. Without one the water mirrors the last picture of the game.
- **The mill on the title is asleep and stands still on purpose:** waking it is a quest in the Dandledown. Seeds and butterfly move.
- **Settings, pages Controls and Your buttons:** the world goes on being drawn behind the water there, because they watch the controller in the game's own frame. Everywhere else in the pause the world isn't drawn at all.
- **The hero list and "Delete hero?"** have the look too, they open right from the title. Bag, skills, souls, shops, the Controls page, Report a problem: later, each in its own chat (JOB.md "Later").

## Turning it on (after his yes to the logo)
1. `waterMenus: true` in js/data/newLooks.js and in `ASKED` (js/data/evershore.js). 2. `water=false` to `water=true` in index.html (the logo of the loading screen). 3. Line in docs/TO_CHECK.md from part 2 to part 1, before: `&old=waterMenus`.

**Check:** `BOT_MODULES=<folder with playwright and three> BOT_CHROME=<browser> node tools/menuWater/check.mjs <pictures folder>`: every button and setting, arrow keys, a pretend controller, five window sizes.
