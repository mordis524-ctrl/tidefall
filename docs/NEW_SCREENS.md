# The new screens: fight screen and full-screen Bag
Switch `newScreens` (js/data/newLooks.js), off, not in `nearAll`. Turns on `glassTide` and `dangerMarks`. Decisions by the owner: https://claude.ai/artifact/DgVyD6jqrGrWUhoVJAsd9G

**Where:** the fight screen wherever the camera behind the hero runs (`G.open`: Dandledown, new Bellwake, the Keep; the Warrior, alone). The Bag everywhere and for every class. With the switch off, the only change for the old screens: with the new camera the hero no longer stands crooked in the Bag's window (js/openCamera/index.js `settle`), and a second mouse button works while the first is held (hands.js).

| What | File |
|---|---|
| Every number, place and word | js/data/newScreens.js |
| When what shows, buffs in words, the straight health bar | js/screens/fightScreen.js (G.screens) |
| The skill buttons in the corner | js/screens/skillPad.js |
| The four corners around whoever he is locked on to | js/screens/lockFrame.js, called by js/openCamera/fight.js |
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
