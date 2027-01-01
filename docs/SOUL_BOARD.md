# The soul board (switch `soulBoard`, ON since Dec 31, his yes)

The Bag's Souls page: the player sees every soul who has joined, picks two to take along and makes them stronger with memories. The owner's decisions: his private story document, Dec 29, 5:11 to 5:29 pm, and Dec 30, 3:45 to 3:57 pm and 8:22 to 8:32 pm.
**Where it stands (Dec 31, after midnight): tried three times by the owner, "looked pretty good, felt pretty good". The tree has a third row now, by his plan. ON for everybody and in the demo since Dec 31, 12:10 am, his word. Back to the Soul Altar: `&old=soulBoard`.** Test link: `?play&zone=homeIsland&lvl=5&soulTest` (O, or the Bag and then R1): four souls, 40 memories, and he counts as standing on his boat. The page with 1, 3, 12 or 40 souls: soul-board-test.html?souls=3 (`&boat=on`, `&boat=none`).

## Decided (Dec 30)
- **Two upgrades in every spot, pick one.** A spot costs 1, 2, 3 memories. A soul can have prices of its own: `costs: [6, 6, 9]` for a gold one, `price: [0, 0, 9]` for one very strong ability (his thought, nobody has it yet).
- **Memories come out for free, only on his boat,** and he does it himself. The board says so in the panel and asks once before the first memory goes in (`told`). On the boat the other upgrade can also be taken right away.
- **6 memories in the first set of islands, 3 of them in the demo** (the owner, Dec 31: 15 makes people strong far too fast). docs/MEMORIES.md. Before: **About 15 memories in the first set of islands** (Halfstorm, Keep, Dandledown, crystal caves), it was 9 before the third row (his yes, Dec 30, 11:42 pm). Claude's split, not decided: 5, 4, 3, 3. That fills one soul, never all of them. Nobody maxes out on the first island.
- **Colors mean something:** green support, blue magic, red attacker, gold a very rare ultimate soul, white protector (Claude's pick). No violet and no status effects for now. The word stands under the name.
- **Nell's six upgrades:** js/data/soulBoard.js. Every upgrade says what happens in plain words, with the number if there is one.

## His first test in the Bag (Dec 30, 9:35 pm)
**Likes:** "a big fan of the way it looks, for the most part, and the way it feels", that it names the fused ultimate of two souls who work together, the names.
**Has to change:**
1. **Up close he can't tell which upgrade he is on:** "it's really hard to figure out which one you're highlighting. I really couldn't tell." Hard to read altogether. Claude agrees: the one he is on is only a little brighter and 12 pixels to the right.
2. **On the controller he wants a circle he can move around and click with,** like in other games, instead of stepping from one to the next: "if you get like 100 souls, clicking through every one of them is going to be really annoying." In both views, all souls and up close. With mouse and keyboard it is fine.
3. **Chrome showed the old Souls page, Firefox the new one,** also after Ctrl + F5. Most likely Chrome's stored files (GitHub lets browsers keep them for 10 minutes, and Ctrl + F5 doesn't reach files the game loads later). The other possibility: the board couldn't be built there, then the old page comes without a word (`.catch` in js/game/start.js). Ask him what a private window in Chrome shows.

**Built after it (Dec 30, late, his yes to the plan):**
- **A ring on the left stick** (js/soulBoard/padRing.js), all souls and up close: slow over something that can be clicked, quick over empty water, let go over a soul and it settles on it. X clicks what is under it: a soul, an upgrade (hold), a closed spot, the two hands at the bottom, All souls, the note. On empty water X still means the one that is lit. The cross steps, and the ring goes along.
- **More than 14 souls:** with the controller the picture starts closer, and the water moves along when the ring comes near the edge. Triangle: all of them at once.
- **Only one thing is lit:** a bright plate with dark words and a frame. On the water a bright ring around the soul and a bigger name.
- **Easier to read:** dark ground behind the panel and the names, words a seventh bigger, the line about the boat only where a memory is in.
- **An old fault, gone:** with every step up or down the whole panel faded in again.
- **The board can't be built:** its page says so, with the reason (js/soulBoard/failed.js). Before, a part that didn't load could even stop the game from starting.
- **Still open:** what his private Chrome window showed. His message had both answers in it ("new board / old page").

## His second test (Dec 30, 10:33 pm)
**He said:** the circle on the stick is only for the controller ("everyone else will just click") and only for "the front part of the soul menu", not the skill page. The skill page "is really hard to read now", you don't see "which one's an upgrade to what". He wants it "like a skill tree": every ability in a circle with a cool symbol, what it does, "and then branch it so you literally see it branching". Plainer English. The letters are "really big and kind of blocky", maybe in the whole game: that waits until he has played the demo from start to end (docs/POLISH_LIST.md).

**Built after it (Dec 30, 11 pm, his yes to the plan):**
- **The skill page is a tree** (js/soulBoard/tree.js): three big circles, each one branches into its two upgrades. Yours: the branch and the circle light up. The one you left: dark. The one you are on has the white ring of the front page.
- **Only the circle you are on is explained,** under the tree: "Now" and "With this" (or "Before" and "Now" once you have it), one short sentence each: `now` and `text` in js/data/soulBoard.js.
- **No ring up close.** Cross or left stick: from circle to circle. X on a power: down into its branch. The ring is only on the front page and only with a controller.
- **Lettering on this page:** smaller and thinner.
- **A resting mouse no longer picks** the circle that appears under it.

## His third test (Dec 30, 11:40 pm)
**He said:** "it looked pretty good, felt pretty good." The upgrades should go one step further, "because then you can keep using a character for a while": there won't be many souls at first. "They don't always have to" split in two, "maybe it just gives another one". There must be enough room, or the circles get smaller. More memories may drop for it. **Everything that does damage shows a number or a percent** ("deals 15% more damage", "blocks 80% more"). He likes "Now: he drags one enemy. With this: three."

**Built after it (his yes to the plan, 11:42 pm):**
- **The third row:** `next` of every upgrade in js/data/soulBoard.js, mostly one, sometimes two (Undertow and Rolling Moon). Small and dark from the start, free to take once its upgrade is in. Up to 7 circles on each power fit (the made-up souls on the test page have them all: soul-board-test.html?souls=12).
- **Prices:** first row 1, 2, 3 as before, third row 2, 3, 4 (`LATER`). A full soul = 15. An upgrade that comes out or is changed over gives back what hung on it, too.
- **In the save:** `last` beside `filled` (js/soulBoard/rules.js). `upgraded(board, 'nell', 'drag')` works for the third row as well.
- **The numbers:** `n` (percent), `sec`, `was` in js/data/soulBoard.js, once for the words and for the fight: `numbersOf('nell', 'rough').n`. "Of a sword hit" = a normal hit of the hero right now, so it grows with him. **Nell's upgrades and their numbers have his yes. The numbers of her powers (big wave 400%) and all the others are Claude's first guess. Nothing was tried in a fight yet.**
- **On the front page** a drop under a name turns white when its third row is in.

## The symbols
`icon` of every power and upgrade in js/data/soulBoard.js. Two kinds:
- `'splash'`: a drawn stand-in in js/soulBoard/symbols.js, in the soul's color. Nobody uses these anymore.
- `'marble/nightfall'`: a finished picture, assets/icons/marble/nightfall.webp. Every soul uses the marbles in assets/icons/soul/ now.

**The marble library is here (Dec 30): 150 marbles,** branch `originals`, ui/marbles/, read JOB.md there first. 36 are ready in assets/icons/soul/, glass and all, in the soul's color. **In use since Dec 30, 11:38 pm, his yes.** **Kept for good (the owner, Dec 31, 12:08 am: "It looks fantastic", "Keep them too"). Don't swap them out.** Another marble or color: tools/soulBoard/marbles.py.
- **nell:** passive `soul/splash_blue`, ability `soul/healing_wave_blue`, ultimate `soul/tidal_surge_blue`, wide `soul/splash_wide_blue`, heavy `soul/splash_heavy_blue`, warm `soul/warm_water_blue`, rough `soul/rough_water_blue`, wet `soul/wet_blade_blue`, tide `soul/undertow_blue`
- **tollkeeper:** passive `soul/cracked_bell_red`, ability `soul/hook_and_chain_red`, ultimate `soul/big_bell_red`, often `soul/clock_gear_red`, loud `soul/music_note_red`, three `soul/chain_of_bolts_red`, slam `soul/ground_slam_red`, twice `soul/double_hit_red`, big `soul/cracked_ground_red`
- **mistralune:** passive `soul/crescent_and_star_blue`, ability `soul/falling_star_blue`, ultimate `soul/stag_antlers_blue`, day `soul/sun_blue`, full `soul/full_moon_blue`, back `soul/star_ring_blue`, fan `soul/rising_sparkles_blue`, shards `soul/broken_moon_blue`, roll `soul/rolling_moon_blue`
- **orren:** passive `soul/chest_plate_white`, ability `soul/spinning_slash_white`, ultimate `soul/lantern_white`, again `soul/hourglass_white`, thorn `soul/spiked_ribs_white`, four `soul/four_crossed_blades_white`, guard `soul/parry_white`, long `soul/triple_slash_white`, safe `soul/glass_dome_white`

- **The third row (Dec 31):** nell quick `double_hit`, fall `falling_rocks`, calm `bubble`, crash `whale_tail`, flood `spinning_slash`, high `full_moon`, drag `octopus_arm`. The others: SOULS in tools/soulBoard/marbles.py. Every key has its number there.

## Next
1. **Done, Dec 31: it is on.** Until Nell can join (3), the page says "No souls yet".
2. **Done, Dec 31: the old soul orbs are gone too** (`noOldSouls`, his yes). Before: they still dropped and their message still says "Put it on your Soul Altar in town: press O". What lies on an altar keeps its bonus and can't be changed. Switch them off (js/souls/souls.js) only after his yes, **the Nell chat asks him first thing**: their bonuses go too.
3. **Done, Dec 31, on (`nellCall`), his yes: docs/SOUL_CALL.md.** Nell joins on the road to Hoist, and calling her in a fight. `join(hero.soulBoard, 'nell')`, then `saveNow()`. The fight asks `upgraded(hero.soulBoard, 'nell', 'tide')`, both in js/soulBoard/rules.js.
4. **Built, Dec 31, off (`memories`), waits for his test: docs/MEMORIES.md.** Three in the Keep.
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
- scene.js + shaders.js: water, stars, people, flames, threads, camera. moments.js: a soul joins, a memory goes in, comes out, or the other upgrade. sounds.js: made in code, every soul has its own note, partners make a chord. words.js + css/soulBoard.css: names and buttons. **tree.js: the skill page. symbols.js: the symbols in its circles.** index.js: what the player does.
- testSouls.js, testPage.js, soul-board-test.html, assets/ui/soulBoard/test/: only for the test page, delete them when the board is done.
- tools/soulBoard/: pictures (our own models), flames.py (his Look A in any color, off by less than 1 %), drops.py, shot.mjs (pictures of the board), **bag.mjs (plays it in the game with keys, mouse, controller and the ring), fail.mjs (the board can't be built), save.mjs (old and new saves).**

## Controls
All souls: left stick = the ring, cross = from soul to soul. Up close: stick or cross from circle to circle. X: closer, on a power into its branch, on an upgrade hold X to put memories in, take them out or change over (letting go early changes nothing). Circle: back. L2, R2: take along left, right. Again on the same side: put down. Triangle: zoom (more than 14 souls). Keyboard: arrows or WASD, Enter, Esc, Q, E, Tab. Mouse: click, hold, wheel.

## Speed
All programs and pictures are ready before it opens. About three draws a soul, one for water and sky. Real FPS: not measured, `&fps` on the test page.
