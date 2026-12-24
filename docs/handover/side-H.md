# Side job H: the demo (branch `demo`)
Start it: add `?demo` to the game's link (localhost: `index.html?demo`). Its heroes live in a save drawer of their own (`tf_demo_v1`); the normal game never sees them.

## Where it stands (kept true, newest first)
| Part | State | Score (mine unless it says blind) |
|---|---|---|
| 1 The first hour as a stranger | done: docs/design/first-hour.md | |
| 2 The golden thread "The Long Table": Hattie, Dob, Marlow, the Knocker, three place cards, the Keep, supper at home | done, played through by `tools/demo/thread.mjs` | |
| 3 Ten things to find, Lookout Hill, the waterfall and the cave | done | |
| 4 Fights that build up: camps that call for help, the Bosun's party (up to 33 at once), camps follow the hero's level | done, tuned with bots of all five classes | |
| 5 Three short stories (docs/design/demo-stories.md) | done | |
| 6 The closing page, the table in the Captain's yard, supper in Applebell | done | |
| 7 With a friend: the Keep for two from the lobby to the closing page (`tools/coop/demo.mjs`). The Vale is solo | done; bots of all classes won it, up to 120 ms lag. Not tried over a real internet line | lobby 8.5, fight 8.5 |
| 8 Little things: 8 things from the supper table in the camps, they stand on it at the end (js/demo/spoils.js); a portal home at the landing; doors that lead out of the demo say so; a room hits 10% softer each time you fell in it; potions back up to 3 | done | |

### The scores, honestly
Three rounds with a scorer who only sees pictures and compares with games people pay for (8 = fit for a trailer). **He is stricter than the one for the bosses. The goal was 8 for the main things; most of them are not there in a still picture.**
| Round | Average | |
|---|---|---|
| 1 | 6.4 | empty ground, raw rocks, texts on top of each other |
| 2 (another judge, stricter) | 6.0 | after the first repairs; then: closer camera, new waterfall and cave, more room around the party, story note on glass |
| 3 (a new judge, same words) | 6.4 | best: octopus hall 8.5, lake 7.5, the Captain's yard 7.5; 7: town, the Knocker, the card table, the stones, bell, frog, closing page, supper, co-op lobby |

**Weakest in round 3:** the Bosun's party in a still 4 (the sign stood on the hero, moved since), candlesticks 5 (smaller since), landing 5.5, wedding 5.5, big fight 5.5. Nobody has scored how it *plays*. Bots and pictures don't show fun.
**After round 3, not scored again:** all six weak finds rebuilt with a ground of their own (js/demo/finds/beds.js), the sign out of the fight, trees off the village and the wedding, a painted sky behind the talks (js/demo/sky.js).
**What keeps coming back and is bigger than the demo:** blossom trees look like noisy clumps up close, small heroes get dark jagged outlines, the sky in talk scenes is a flat beige band, weapons have thick black outlines on the closing page.

## How it is built
- `js/demo/index.js` = everything (G.demo, made in js/game/start.js). People, quests, talks: `js/data/demo/` (people.js, thread.js, stories/). Fights: fights.js. Quests use js/quests/, there is no second system.
- `js/demo/vale.js` = what the Vale gets on top: finds/ (one file per find), places/ (hill, waterfall, cave). `js/demo/valeTalk.js` = Bellwake's old small talk box is gone in the demo, those people use the one talk window.
- `js/demo/keep.js` = what the three cards do. `js/demo/closing.js` + css/demo.css = the last page.
- Lines in shared files are tagged `DEMO:`.

## How to test
`export THREE_DIR=/home/claude/cdn/node_modules/three`
- `node tools/demo/thread.mjs [--cls mage] [--shots folder/]` plays the whole thread. `--from bellwake --hero '{json}'` starts later.
- `node tools/demo/valebot.mjs --classes warrior,mage --skills careful,clumsy --bosun` fights through the Vale.
- `node tools/demo/check-stories.mjs --read`, `node tools/demo/play-stories.mjs grandfather 0 /tmp/x_`, `node tools/demo/page.mjs <zone> <prefix> '<steps>'` for pictures.
- Bots in the Keep: `node tools/bots/run.mjs --zones drownedKeep --classes warrior --lvl 5 --q '&demo' --log` (needs BOT_MODULES and BOT_CHROME, tools/lead/BRIEF.md).

## For the owner (what I decided while you slept)
1. **The Captain sets a table.** The demo needs a reason to go to the Keep. I made one that says nothing about who he is: he sends for chairs and tables, and thirty places are set every night. Nobody knows why, people only guess. If this gets in the way of your real story, tell me and I change the reason.
2. **The Mage can be picked in the demo.** He is still hidden in the normal game.
3. **A place card opens the Keep.** One is enough, three make it easier. So nobody walks into the Keep at level 1 by accident.
4. **When you fall in the Keep you stand up in the room you fell in** (your rule for all dungeons), not at the start.
5. **The Warrior takes 26% less damage in the demo.** The bots said he is the weakest of the five in the first hour.
6. The sky ray, the bell squall and the kites are off in the demo: they are the small events that meant nothing.
7. **The Keep forgives.** Every time you fall in the same room it hits you 10% softer, three times at most. The game never says so.
8. **For two players of different levels** both fight with the higher one’s strength. Otherwise a new friend dies in the first room.

## For the lead
- **The normal Applebell builds 8 shader programs on the first walk to the gate** (a hiccup on Windows). The demo draws the whole town once behind the loading screen instead (`whole` in js/demo/index.js, 5 lines). Worth doing in the normal game too.
- `closer()` (the camera comes 16% nearer while nobody is around to fight) is one line in js/game/view.js, tag DEMO.

## Lines the lead must add
None: the switch `demo` (off) is already in js/data/newLooks.js on this branch. After the merge AGENTS.md could get one line: "**The demo (`?demo`, switch `demo`):** docs/handover/side-H.md."
