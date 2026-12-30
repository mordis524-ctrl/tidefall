# The soul board (switch `soulBoard`, comes with step 3)

The screen where the player sees every soul who has joined, picks two to take along and makes them stronger with memories. The owner's decisions: his private story document, Dec 29, 5:11 to 5:29 pm.
**Where it stands (Dec 30): step 1, the look, waits for his yes.** Test page: https://mordis524-ctrl.github.io/tidefall/soul-board-test.html?souls=1 (also 3, 12, 40). Nothing in the game leads to it. Step 2: his four open questions, then the save. Step 3: into the Bag in place of the Souls page.

## In one sentence
Every soul is a flame on black water at night, the person it used to be still stands under the water, and every memory makes that person clearer.

## Add a soul
One entry in `SOULS`, js/data/soulBoard.js (the head of that file explains every field), and three pictures: a line in tools/soulBoard/who.mjs, then `node tools/soulBoard/pictures.mjs <id>`. Place: 2.4 from a partner, 3.2 from everybody else, and no thread behind a third soul. The camera finds its own height and distance.
**Still examples, not decided:** who works with whom, the powers of the Tollkeeper, Mistralune and Orren, all `spots`, all fused ultimates.

## Files
- js/data/soulBoard.js: the souls, colors, prices (1, 2, 3). **The fight reads the same file.**
- js/soulBoard/rules.js: joined, left, right, filled, memories. Plain data, no page, one state per player.
- scene.js + shaders.js: water, stars, people, flames, threads, camera. moments.js: a soul joins, a memory goes in. sounds.js: made in code, every soul has its own note, partners make a chord. words.js + css/soulBoard.css: names and buttons. index.js: what the player does.
- testSouls.js, testPage.js, soul-board-test.html, assets/ui/soulBoard/test/: only for the test page, delete them when the board is done.
- tools/soulBoard/: pictures (our own models), flames.py (his Look A in any color, off by less than 1 %), drops.py, shot.mjs (pictures of the board).

## Controls
Cross or left stick: from soul to soul. X: closer, then hold X to put memories in (letting go early keeps them). Circle: back. L2, R2: take along left, right. Again on the same side: put down. Triangle: zoom (more than 14 souls). Keyboard: arrows or WASD, Enter, Esc, Q, E, Tab. Mouse: click, wheel.

## Speed
All programs and pictures are ready before it opens. About three draws a soul, one for water and sky. Real FPS: not measured, `&fps` on the test page.
