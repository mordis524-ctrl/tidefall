# Controller support (switch `controller`), night of Dec 24, branch tonight/play-pad

Everything below was tried with a pretend controller only (`navigator.getGamepads` replaced in the page). **A person still has to try it with a real one**, above all how it feels: dead zone, aiming, repeat in menus, rumble.

## How it works
- **Data:** `js/data/controller.js`. Buttons by place (south, east, west, north...), what each does in the world (`PLAY`), whose picture stands for what (`SHOWN`), aiming, dead zones, windows (`WINDOWS`), things with their own clicks (`ITEMS`), words that name a key (`SWAPS`), the list in Settings (`HELP`).
- **Reading and menus** (before the world, so the lobby and the title have it too): `js/controls/padRun.js` starts it from js/main.js. `pad.js` reads, `padMenu.js` walks through any window (does what a mouse would do: click, double-click, right-click, hover, drag), `padSpace.js` finds the next thing, `padBoard.js` is the letter board, `padWords.js` swaps words and pictures and puts them back.
- **The hero:** `js/game/pad.js` (G.pad), rules `js/controls/padAim.js`.
- **Pictures:** `js/ui/padIcons.js`. In color on the ability bar, and as letters of a tiny font (`assets/fonts/padKeys.ttf`, made by `node tools/pad/font.mjs`), so `keyLabel(slot)` can stand in any line of words.
- In use = a button or stick was touched. The first real mouse move (over 14 pixels), click or key brings the letters back. While it is in use `isWasd()` says true; nobody's Movement setting is changed.
- A window without the browser's focus ignores the controller (two windows side by side).

## The buttons
South attack / talk / pick up, east dodge, west, north, right bumper, right trigger = Q W E R, left bumper potion, left trigger dodge too, cross: up Bag, down journal, left and right the people who owe you one (hold = pick), Start pause, Select map, left stick click zoom, right stick another enemy, its click lets go of him, or points at something in co-op.
Menus: south choose, east back, west drop / take back / take off, north carry a stone, or left hand, or reveal all cards, bumpers page, triggers list, right stick scrolls or turns the hero.

## What the lead must add
1. `js/data/newLooks.js`, when it may go live or be listed:
   `  controller: false,    // play with a controller (js/controls/padRun.js, js/game/pad.js; buttons, windows and words in js/data/controller.js)`
2. `index.html`, only when it goes live, in `<template id="styles">` after css/uiSize.css; then take the three `css` lines out of js/controls/padRun.js:
   `<link rel="stylesheet" href="css/controller.css"><!-- CONTROLLER: ring, line of buttons, letter board (switch controller) -->`
3. `AGENTS.md`:
   > **Controller** (switch `controller`): buttons, windows and words in `js/data/controller.js`; menus `js/controls/padMenu.js`, the hero `js/game/pad.js`, pictures `js/ui/padIcons.js`. **A new window needs a row in `WINDOWS`**, a thing with double-click, right-click or drag a row in `ITEMS`, a line that names a key or says "Click" a row in `SWAPS`. Ability keys through `keyLabel(slot)` get the picture by themselves. Something new to click in the world: `near()` in js/game/pad.js.
   > Checks: `node tools/pad/rules.mjs` (a second), `node tools/pad/check.mjs [part]`, `node tools/pad/duo.mjs` (two players). Notes: docs/handover/tonight-pad.md.
4. `docs/TEST_LINKS.md`: `?new=controller` (title), `?play&zone=drownedKeep&lvl=12&stones&new=controller` (fight and Bag), `?play&zone=applebellGreen&lvl=20&stones&new=controller,shops,storyMode` (town), `?play&zone=drownedKeep&cls=gladiator&lvl=22&stones&new=controller,dualWield` (left hand). Plug the controller in and press any button; the pictures come with the first press.
   The switch in the link travels along through portals and into a new hero, but not from the title into "Play with a friend": add `&new=controller` there by hand.

## Files touched outside my own
js/main.js, js/controls/{scheme,moveKeys,controlsUi}.js, js/game/{start,input,wasd}.js, js/quests/world.js (`near`), js/island/boatTrip.js (`spot`), js/opening/index.js (`pad`), js/skillTreeUi.js (R through keyLabel), js/stones/bagUi.js (`data-left`). All marked CONTROLLER, except the two in js/skillTreeUi.js.

## Tested (pretend controller; the parts are the parts of tools/pad/check.mjs)
- fight: walk, attack, another enemy, all four abilities, dodge, potion, loot, pause, falling and trying again, unplugging, labels there and back
- bag: equip, drop, stones in, out and carried, take off, all tabs, learning a skill, map, slider, rumble button
- title: new hero, letter board, playing, quit, choose hero, delete asks, beach: the whole opening with nothing but the controller
- town: Class Master window, blacksmith, Gambler, travel with the difficulty row, "Are you ready?", into a dungeon
- talk: Bellwake's small box and map, treasure: boss, chest, cards, dual: Rogue and Gladiator, left hand, story: pause menu row, lobby, gate
- stories: a talk with an answer in the demo's town, the journal, choosing a branch at the Class Master with the evolution (a second press no longer stops it), the Stonecutter's window. egg: hatching one
- off: switch off = nothing of it is fetched, letters and controls as before
- duo: walking, hitting, pointing, menu, raising the friend, unplugging in co-op, with WASD chosen in Settings
- once by hand, not in the checks: a talk with Hattie Plum in the demo's town, the journal, the Stonecutter (a stone set), "Report a problem" (open and close)
- tools/coop/rules.mjs: all good
Sizes: everything at 1280x720; fight and Bag at 1600x900 too.

## Not tested
- A real controller, real rumble, sound and full screen after only a controller button. If the browser refuses, a line says that it wants a click or a key.
- Built, never run: the people who owe you one, Redmoon (doors, ring, card house, tower, pet battles), the boat, the finds in the demo's Vale, choosing a branch at the Class Master and the evolution screen, the wheel of words in co-op (hold the right stick's click).
- Browsers other than Chrome. A controller the browser does not map to the standard layout will have its buttons in the wrong places.

## Weak
- Scores by the one who built it, no blind judge: button pictures 8.5, ability bar 8, ring and button line 8.5, letter board 8.5, target mark 8, Settings list 7.5. Nobody can score the feel without a real controller.
- In the blacksmith's window the weapon card covers part of the window while a weapon is chosen.
- No slower walk for a half-tilted stick. Casters don't step aside when a wall is in the way (same as WASD).
- The Creator (level builder) and the password door still need mouse and keyboard.
- Pictures inside small lines of words are small at 1280x720.
