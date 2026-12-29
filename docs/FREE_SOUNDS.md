# Free recorded sounds (switch `freeSounds`, ON)
Real recordings by Kenney (CC0) for what one hears all the time. Built Dec 28, **on since Dec 28, 9:41 pm by the owner's word** ("I want to turn on a bunch of new sounds"), in the normal game and in the demo. He hasn't said yet how they sound. The old ones: `&old=freeSounds`. One sound back to its old one: take its line out of `FREE` in js/data/freeSounds.js.
- **Use one anywhere:** `sfx('hitNew|hit')`: new name, a line, old name. With the switch off, or while a file is missing, the old one plays. `sfx('doorIn|')`: there was none before.
- **The list, loudness, limits for crowds, floors:** js/data/freeSounds.js. **Files:** assets/audio/sfx/free/. **Sources:** assets/audio/sfx/CREDITS.md.
- **Names:** stepGrass stepPath stepWood stepStone stepSand · hitNew critNew blockNew swingNew dodgeNew jumpNew landSoft landBig · coinNew (one coin) coinsNew (paying) itemNew gearNew doorIn doorOut · uiMove uiClick uiOpen uiClose uiBack uiNo.
- **Steps:** js/audio/footsteps.js watches his real feet, whatever the run. js/audio/floor.js knows the floor from the land's own data (roads, sand, bridges, stairs, terraces, caves). A house may say `floor: 'Stone'`, else it is wood. A new flat zone that isn't grass: one word in `FLOORS.zones`. Only the hero has steps, not the friend in co-op.
- **Menus:** js/audio/menuSounds.js listens to the page and takes the windows from `WINDOWS` (js/data/controller.js). A new window with a row there has its sounds by itself. A click that already makes a sound keeps its own.
- **Doors:** houses have no door that moves, so it sounds when he steps over the threshold on foot (js/house/indoors.js).
- **Not touched:** ElevenLabs recordings, music, voices, bosses' and enemies' own sounds, the treasure cards.
- **Change a sound:** tools/free-sounds/build.py (cuts and layers), then `node tools/free-sounds/check.mjs --write` (measures against the old one and sets the loudness). Steps against the feet: tools/free-sounds/steps.mjs. A walk through everything: tools/free-sounds/game.mjs.
- **To hear old and new side by side:** free-sounds-test.html.
