# The new screens: fight screen and full-screen Bag
Switch `newScreens` (js/data/newLooks.js), on in the demo and in `nearAll` since Dec 28 (the owner's yes), off in the plain game. Turns on `glassTide` and `dangerMarks`. Decisions by the owner: https://claude.ai/artifact/DgVyD6jqrGrWUhoVJAsd9G

**Where:** the fight screen wherever the camera behind the hero runs (`G.open`: Dandledown, new Bellwake, the Keep; the Warrior, alone). The Bag everywhere and for every class. With the switch off, the only change for the old screens: with the new camera the hero no longer stands crooked in the Bag's window (js/openCamera/index.js `settle`), and a second mouse button works while the first is held (hands.js).

| What | File |
|---|---|
| Every number, place and word | js/data/newScreens.js |
| When what shows, buffs in words, the straight health bar | js/screens/fightScreen.js (G.screens) |
| The skill buttons in the corner | js/screens/skillPad.js |
| The blue arrow over whoever he is locked on to (`lockArrow`, since Jan 1, 2027) | js/screens/lockArrow.js, numbers `ARROW`, called by js/openCamera/fight.js. Before it, four corners: js/screens/lockFrame.js (`&old=lockArrow`) |
| Fade or always, text size, their rows in Settings | js/screens/textSize.js |
| The Bag's cards, "More stats" | js/screens/newBag.js; the rules stay in js/stones/bagUi.js |
| Looks | css/newScreens.css, css/newBag.css |
| Marble pictures | assets/icons/marble/ (from the branch skills/marble-buttons; the potion has none yet) |

**Good to know**
- **How many abilities a hero has doesn't matter.** The buttons are read from his kit and from what sits on which button (PAD, KEYS in js/data/openCamera.js). The owner may go down to 2 or 3: nothing to rebuild here.
- **Buttons, only with the switch:** the second ability is on the right mouse button. **F and L1 are kept free for the blue butterfly**, nobody can put anything on them (KEPT). H, or right on the cross, shows everything for 9 seconds, with what each buff does.
- **A fight** = the camera's own idea of one (an enemy who noticed him within 13 m), a boss, a lock, or losing health. 4 seconds after, the skills go. Health stays until it is full.
- **No words under 26 pixels at 1080p**, times the Text size (`--t`). New words on these screens use `--t`. The other pages of the Bag keep their layout.
- **In the Bag one click equips**, for stones too. A second quick click does nothing, so a double click never swaps back.
- **The Bag pauses alone, never with two players:** js/game/start.js runs on `coop.live` there. Not new, only checked in the code.

**Checks:** `node tools/screens/fight.mjs`, `node tools/screens/bag.mjs [folder]` (`CLS=rogue`), `node tools/screens/cost.mjs` (before and after).

## Still water (Dec 28, switch `stillWater`, on in the demo and in `nearAll` since Dec 28, his yes, off in the plain game; turns on `newScreens`)
The owner's Look 1: https://claude.ai/artifact/NJENQvLj4wRm95Jd34YCZe, and the button signs and menu pieces he had sculpted ("Moonwater").

| What | File |
|---|---|
| Which signs: his for a PlayStation controller (by its name), the old drawings for every other one. Settings, "Controller signs", decides otherwise | js/ui/stillSigns.js, asked by js/ui/padIcons.js |
| The Bag's look, the keyboard caps, the coin | css/stillWater.css (loaded last) |
| The weapon in his hand as first one in the list, the big turning weapon, the socket rings | js/screens/stillBag.js |
| The dark water with rings at his feet and his mirror image | js/hud/stillStage.js, in place of pondStage.js |
| The small pictures and the signs as letters | assets/ui/still/, assets/fonts/padKeysStill.ttf, made by tools/signs/make.py and font.py |
| Full size and the Blender file | branch `originals`, ui/moonwater/ |

- **A new line of words that names a button** needs nothing special: `{south}` and `padIcon()` bring the right signs by themselves.
- **Drawn here, not sculpted:** the sticks, L3, R3, Share, Options, the mouse, the keyboard caps.
- **Waiting for the Soul Chart, which isn't in the game yet:** soulRing, soulLost, dropEmpty, dropFull. Nothing loads them. The Look 1 page of the Soul Chart is on the same canvas.
- **The Pets page is hidden** with the switch (the owner, Dec 28: pets are out for now).
- **The Skills, Souls and Looks pages** only got the water, the lettering and a quiet dark sheet; their insides are as before. Settings, pause, map, title and shops still have the older look.
- **The first opening of the Bag** builds 4 small effects for the turning weapon (its own little canvas, right after it opened, beside the page; the game stands still then). His mirror image builds nothing new.
- **Check:** `node tools/screens/still.mjs [folder]` (`CLS=rogue`).
- **No flat weapon in the big spot (Dec 28, built):** the box gets the class `real3d` at once, so only the pool of light stands there, and the real weapon fades in (js/items3d/bagStage.js, css/stillWater.css). `loadAhead` (js/screens/stillBag.js) loads the files of what he carries while he plays, one at a time. The wait on opening is .05 s. The picture stays for weapons without a model and comes back if 3D fails. **Two weapons (Rogue):** both big ones are still pictures the whole time, the one turning canvas can't show two. Check: `node tools/screens/stillReal.mjs [folder]` (`CLS=rogue`).
