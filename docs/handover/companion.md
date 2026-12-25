# The butterfly, the road to Orren, creatures left in peace, boss stories (Dec 24, night)
Branch `tonight/companion`, merged into `main`. **Everything is off** until the owner has played it. Links: docs/TEST_LINKS.md.

## 1. The blue butterfly (`butterflyFriend`)
- **Data** `js/data/butterflyFriend.js` (numbers, words, places it keeps away from), **code** `js/butterfly/friend.js` (how it flies), `js/butterfly/warnRules.js` (whom it warns about), sounds `js/audio/butterflySounds.js`. `G.flutter`, saved as `hero.flutter`.
- Warns once per boss and hero, 25 m away, only about somebody who would get the red mark right now. Never about a secret boss or one who still looks like a part of the land. At that distance nobody notices the hero and no ability reaches: `node tools/check-butterfly.mjs`.
- In a fight it gets small and dim over the hero's head. A new place it must keep away from: `KEEPS_AWAY`.
- It is a companion, not a guide. If a guide is wanted, add it here (`G.flutter`), don't make a second butterfly.

## 2. The road to Orren (inside `duskGuardian`)
- `ORREN_ROAD` in js/data/duskGuardian.js, `road()` in js/bellwake/duskGate.js. The camera opens from 31 to 23 m, is home again at 14 m. It stays normal while somebody fights within 15 m (there is a camp on that road).
- The first time he wakes by himself after his watch is beaten. After that only by the player: the box "Wake him", two clicks on him, or any ability that reaches him. Not while his guards still fight: they stood in the middle of his scene.

## 3. Creatures left in peace (`wanderers`)
- **Any creature can have it:** `peaceful: true` in its enemy row, then `settle(e, herd, home)` from `js/peace/peace.js`. Rules there: only a hero's own hit counts, the whole herd answers, walk far away and they calm down. First click = `js/peace/select.js`. Lines in shared files: `PEACE:`. Check: `node tools/check-peace.mjs`.
- **Bellwake's two:** data `js/data/wanderers.js` (8 herds), daily life `js/bellwake/herds.js`, fights `js/land/foes/wanderBrains.js`, bodies `wanderBodies.js`, models `python3 tools/atelier/bellwake/wander_bodies.py`. Page: `bellwake-creatures-test.html?look`. They belong to Bellwake: another land gets its own.
- Co-op: a new message `roused`, so `COOP.build` is 26.

## 4. Boss stories (`bossStories`)
- Words `js/data/bossStories.js` (the owner's, never change one), when `js/stories/bossStories.js`, the page in the pause menu `js/stories/storyScreen.js`. Waits while a chest or window is open or somebody fights, and comes back in the next place if he left. `TELLING.inDemo` is false until the Captain's voice is found.
- **Stories that aren't here yet stay out of the repo.** Ask the owner.

## 5. Words on the screen with room for a voice
`js/ui/spoken.js`: `say({ look, parts, voice, onDone })`. A voice = the mp3 next to `assets/audio/voices/butterfly/lines.json` or `bossStories/lines.json` and one line in it. Without one the words stay as long as it takes to read them.

## Not checked
How it feels in the hand, the sounds by ear, the frame rate on the owner's PC, two players in Bellwake (no co-op there yet, the rule is only tested in code).
