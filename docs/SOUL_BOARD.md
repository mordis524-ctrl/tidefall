# The soul board (switch `soulBoard`, off)

The Bag's Souls page: the player sees every soul who has joined, picks two to take along and makes them stronger with memories. The owner's decisions: his private story document, Dec 29, 5:11 to 5:29 pm, and Dec 30, 3:45 to 3:57 pm and 8:22 to 8:32 pm.
**Where it stands (Dec 30, night): steps 1 to 3 are built, the owner tried it in the Bag (9:35 pm): the look and the feel yes, reading it and the controller no.** See "His first test". Test link: `?play&zone=homeIsland&lvl=5&new=soulBoard&soulTest` (O, or the Bag and then R1): four souls, 24 memories, and he counts as standing on his boat. The page with 1, 3, 12 or 40 souls: soul-board-test.html?souls=3 (`&boat=on`, `&boat=none`).

## Decided (Dec 30)
- **Two upgrades in every spot, pick one.** A spot costs 1, 2, 3 memories. A soul can have prices of its own: `costs: [6, 6, 9]` for a gold one, `price: [0, 0, 9]` for one very strong ability (his thought, nobody has it yet).
- **Memories come out for free, only on his boat,** and he does it himself. The board says so in the panel and asks once before the first memory goes in (`told`). On the boat the other upgrade can also be taken right away.
- **9 memories in the first set of islands** (Halfstorm, Keep, Dandledown, crystal caves). Claude's split, not decided: 3, 2, 2, 2. Nobody maxes out on the first island.
- **Colors mean something:** green support, blue magic, red attacker, gold a very rare ultimate soul, white protector (Claude's pick). No violet and no status effects for now. The word stands under the name.
- **Nell's six upgrades:** js/data/soulBoard.js. Every upgrade says what happens in plain words, with the number if there is one.

## His first test in the Bag (Dec 30, 9:35 pm)
**Likes:** "a big fan of the way it looks, for the most part, and the way it feels", that it names the fused ultimate of two souls who work together, the names.
**Has to change:**
1. **Up close he can't tell which upgrade he is on:** "it's really hard to figure out which one you're highlighting. I really couldn't tell." Hard to read altogether. Claude agrees: the one he is on is only a little brighter and 12 pixels to the right.
2. **On the controller he wants a circle he can move around and click with,** like in other games, instead of stepping from one to the next: "if you get like 100 souls, clicking through every one of them is going to be really annoying." In both views, all souls and up close. With mouse and keyboard it is fine.
3. **Chrome showed the old Souls page, Firefox the new one,** also after Ctrl + F5. Most likely Chrome's stored files (GitHub lets browsers keep them for 10 minutes, and Ctrl + F5 doesn't reach files the game loads later). The other possibility: the board couldn't be built there, then the old page comes without a word (`.catch` in js/game/start.js). Ask him what a private window in Chrome shows.

**The plan (Claude's, he says yes by pasting the prompt):**
- **A ring for the left stick,** all souls and up close. Slower and a little sticky over something that can be chosen, quick over empty water, at the edge the water moves along when there are many souls. X clicks, holding X puts memories in. The cross still steps, for fine choosing.
- **The one he is on can't be missed:** a filled bright plate with a frame behind the upgrade, bigger words, everything else clearly darker. On the water: a bright ring around the soul and a bigger name.
- **Easier to read:** a calm dark ground behind the words, no stars through the letters, bigger smallest words, less on the screen at once.
- **If the board can't be built, say so** on the page, with the reason.
- **Test it with 40 souls** (soul-board-test.html?souls=40) and in the Bag (tools/soulBoard/bag.mjs). Judge readability on a picture made small, as from a couch.

## Next
0. **The plan above.**
1. **His second test,** then his yes: `soulBoard: true` in js/data/newLooks.js. Not before there is a soul to get: without one the page says "No souls yet".
2. **When it goes on, the old Souls page (the altar) is gone.** The old soul orbs still drop and lead nowhere then: switch them off with it (js/souls/souls.js). Ask him first, their bonuses go too.
3. **A chat of its own: Nell joins on the road to Hoist, and calling her in a fight.** `join(hero.soulBoard, 'nell')`, then `saveNow()`. The fight asks `upgraded(hero.soulBoard, 'nell', 'tide')`, both in js/soulBoard/rules.js.
4. **Then memories to find:** `hero.soulBoard.memories += 1`.
5. **His boat:** whoever builds it sets `hero.ownBoat = true` and `G.onOwnBoat = () => is he standing on it`.
6. **Open with him:** who the souls of the first set are (not too many), the powers and upgrades of the Tollkeeper, Mistralune and Orren (examples now).
**Keep room for, don't build:** souls that evolve (some, not all; Claude's idea: the person comes up and stands on the water), people playing as a soul in multiplayer (one of his major things). Only abilities fuse, never people.

## In one sentence
Every soul is a flame on black water at night, the person it used to be still stands under the water, and every memory makes that person clearer.

## Add a soul
One entry in `SOULS`, js/data/soulBoard.js (the head of that file explains every field), and three pictures: a line in tools/soulBoard/who.mjs, then `node tools/soulBoard/pictures.mjs <id>`. Place: 2.4 from a partner, 3.2 from everybody else, and no thread behind a third soul. The camera finds its own height and distance.
**Still examples, not decided:** who works with whom, the powers and upgrades of the Tollkeeper, Mistralune and Orren, all fused ultimates.

## Files
- js/data/soulBoard.js: the souls, colors, prices (1, 2, 3). **The fight reads the same file.**
- js/soulBoard/rules.js: joined, left, right, filled (0, 1 or 2 for each spot), memories, told. Plain data, no page, one state per player: `hero.soulBoard`, tidied in js/save.js. Old saves load.
- bagPage.js + css/soulBoardPage.css: the board in the Bag, built behind the loading screen. It stands in a shadow root, so the Bag's styles can't reach it. While it is open the game draws nothing, and the controller belongs to it (`PAD_KEEP.page`), except L1, R1 and Options.
- scene.js + shaders.js: water, stars, people, flames, threads, camera. moments.js: a soul joins, a memory goes in, comes out, or the other upgrade. sounds.js: made in code, every soul has its own note, partners make a chord. words.js + css/soulBoard.css: names and buttons. index.js: what the player does.
- testSouls.js, testPage.js, soul-board-test.html, assets/ui/soulBoard/test/: only for the test page, delete them when the board is done.
- tools/soulBoard/: pictures (our own models), flames.py (his Look A in any color, off by less than 1 %), drops.py, shot.mjs (pictures of the board), **bag.mjs (plays it in the game with keys, mouse and controller), save.mjs (old and new saves).**

## Controls
Cross or left stick: from soul to soul, up close: up and down through the six upgrades. X: closer, then hold X to put memories in, take them out or change over (letting go early changes nothing). Circle: back. L2, R2: take along left, right. Again on the same side: put down. Triangle: zoom (more than 14 souls). Keyboard: arrows or WASD, Enter, Esc, Q, E, Tab. Mouse: click, hold, wheel.

## Speed
All programs and pictures are ready before it opens. About three draws a soul, one for water and sky. Real FPS: not measured, `&fps` on the test page.
