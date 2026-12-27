# Shared moves: one master set, every hero

**The owner, Dec 26, 6:04 pm:** "if we rig one model that can use every single move, but we'll lock out certain weapons on it... then we'll just copy that and then use the weapon moves they have." And: keep the current game separate, in case this fails.

**State:** a try-out beside the game. `index.html` and every file it loads are unchanged. Waits for his answers (docs/TEST_LINKS.md).

## How it works
- **The page:** `heroes-test.html` reads today's index.html and swaps two files for ours (import map). So it is always the newest game.
- **The master** is the Warrior (`heroSolar`). All heroes have the same 52 bones, so nobody had to be rigged again. `js/sharedMoves/fit.js` fits his moves to a hero's own arms, legs and hands in the browser when the body is put on. There are no copies: mend a move once in the Warrior's files (solar_pack.py and so on) and everybody has it.
- **The weapon decides how one attacks** (`STYLE` in js/data/sharedMoves.js): blades do his three hits, staffs, wands and totems do the hero's own cast from far away, bows her own shot.
- **Locked weapons:** `weapons` in js/data/classes.js, as always. Checked: no Bag shows a weapon its hero can't use. Give a class a new kind there and the moves are already known (checked with a sword on all four).
- **Damage in a second** stays what each class has (`js/sharedMoves/tune.js`), a pair of daggers counts as before. The Warrior's numbers are untouched.
- **Shared by all:** jump, fall, landing, slow walk, stopping. Staff and bow keep most of their own arms in these.

## Not done
- The hand in hit three (top of docs/POLISH_LIST.md) shows on the Rogue too. Mended in the Warrior's file, it is mended for her.
- The two-handed swings are fitted, but only the Warrior puts his second hand on the handle. Nobody else may hold a big weapon today.
- The Rogue's left dagger moves along with the hit, only the right one leaves a ribbon.
- Only alone, and only where the camera behind the hero works. The newKeep and openKeep links were not tried with other heroes.

## When he says yes
Put `js/sharedMoves/body.js` in the place of `js/openCamera/body.js` (what is different is marked SHARED; compare first, that file may have moved on), take the `WHERE.cls` check out of js/openCamera/index.js, delete `anyHero.js` and the page. Behind a switch until he wants it for everybody.
**When he says no:** delete `heroes-test.html`, `js/sharedMoves/`, `js/data/sharedMoves.js`, `tools/heroes/shared-*`. Nothing else knows about them. The whole game of 6 pm that day is also on the branch `backup/before-shared-moves`.

**Checks:** `node tools/heroes/shared-moves.mjs` (every hero: hits, shots, jump, dodge, four abilities). New proportions for the Warrior: `python3 tools/heroes/shared-rest.py`.
