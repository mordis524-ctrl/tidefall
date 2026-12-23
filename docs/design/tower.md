# The Tower Nobody Finished

By helper story, Dec 23. **Eight floors and the foot are written as data, no code yet.** `js/data/tower/`: `floors.js` (the rules, in the order to build them), `rooms.js` (what stands where), `talk.js` and `party.js` (every line), `says.js` (floor 3), `people.js`. Check: `node tools/quests/spoken.mjs`.

## In one line
**Everyone who climbs it adds one stone, so it's always one floor taller than anybody has climbed.**

It stands on a small island and can be seen from everywhere. At the foot sits Mrs. Sill with a ledger, a kettle and a pile of stones. She's never been up. She does the door.

## Built as one room
**One round room, 24 m across.** Same wall, same hatch at the bottom (you come up), same stair at the top (you go on), same window on the left, in which your island gets smaller. Between two floors the picture fades for 0.7 seconds, the paint and the props change, and that's a new floor. Only floor 12 hides the wall.

**What the builder needs once:**
1. The room with changeable paint, light and sound (`look`).
2. A list of props with places (`props`, `spots`).
3. Talk with one more word: a choice can send a `signal` that the floor hears.
4. "Carrying something" (a stone, a cake): slow, both hands, one key to put it down. The dungeon under Stairwater needs the same thing.
5. A save: highest floor, what you've brought along, what's in your pocket, the name on your stone.

**Rules for all floors**
- You keep your floor when you leave. No tickets, no timers from outside, no lives.
- You can always leave: the hatch is open, also in the middle of a fight.
- A floor without a fight can't be lost.
- Two players: each floor has a second job (`second`), and nobody ever waits. Three or four play as two pairs.
- Rewards are looks, titles and your name on a stone. Never power.

## The floors
| Floor | Keeper | What it is | How it's won | Second player | Minutes | You take along |
|---|---|---|---|---|---|---|
| Foot | Mrs. Sill | You get a stone, and choose the name on it: yours, somebody else's, none | – | Both get one | 1 | The stone, and something in your pocket |
| 1 The Doormat | Mr. Bristle, knee-high | Wipe your feet. He's the hardest hitter of the lower floors, if you're rude | Wiping your feet. Beating him doesn't open the door | Both wipe, in step | 2 | The mat |
| 3 The Honest Room | Judge Plumb | Five fighters call out every move. One of them lies, and says "honestly" when he does | Beat the liar | Sees the words for his friend's enemies, and has to call them out | 5 | A sign: IT'S TRUE |
| 4 Somebody's Birthday | Uncle Brack | Forty monsters, one cake, nobody knows whose. You mustn't ask | Put the cake in front of the right one | Shields the candles | 12 | A slice of cake |
| 6 The Landing | Alden Sill | A bench, a view, a man who gave up thirty years ago | Nothing to win. The way up is open | Sits down, too | 3 | A loose board |
| 7 Downhill | Anatole, who's under the floor | The floor is a tray, and an enormous waiter carries it upstairs. Keep it level | Four flights, forty seconds each | The other side of the balance | 4 | The bill |
| 9 The Understudy | You, but neater | It plays back your last three fights and learns nothing | Do something new. It sits down on the edge of the stage | Fights the copy of the other player | 5 | A glove |
| 10 No | A door | It only ever says "No." Six ways through | Break, pick, push, ask, stay, wait | Talks to it on his own | 3 | The brass NO |
| 12 The Last Stair | Mr. Bristle again | Build seven steps through the air out of what you've carried. It's always one short | Your stone is in the wall | One builds, one climbs, then change | 6 | – |

About 40 minutes the first time. Skipped for now: 2 Borrowed Hands, 5 The Slow Floor, 8 Your Worst Day, 11 The Quiet One. The stair just goes from 1 to 3, and there's a sign on the closed doors in between: BACK SOON.

## Three numbers to test first
1. **Floor 4, the clock.** Eight candles, one minute each. If testers get through with more than five left, it's too easy. Fewer than two, then make it ten candles.
2. **Floor 7, the tray.** `TRAY` in rooms.js. It should go wrong slowly. If it tips over within five seconds, raise `stiff`.
3. **Floor 9, the understudy.** Twenty percent better than you. If people who change nothing can win, make it thirty.

## Mrs. Sill
She talks the first time you come, whenever you come back, and once for each floor you've been to (1, 3, 4, 7, 9, 10). After floor 6 you bring her a napkin folded into a boat. After floor 12 she only asks one thing: "Is it finished?" She's the reason to come back down, so please don't skip her. If a floor gets cut, cut its talk (`down`), not her.

## The order to build
1. The foot and floor 1 (they test the room, the talk, the signals, and carrying).
2. Floor 10 (no fight at all, a day's work, and people will tell each other about it).
3. Floor 4 (the best one). 4. Floor 12. 5. Floors 6, 3, 7, 9.

## Checked for lookalikes
A tower with a floor for each fight is an old idea, and there's a very well-known one in a manga that the owner likes. So ours has **no arena, no ranks by floor, no elevator, no audience, no floor masters and no fights for money**, and only three of eight floors are fights. Searched on the web: a tower that grows by a stone per climber, a birthday party among monsters, a door that only says no, a floor carried by a giant waiter, and most of the names. "One of them always lies" is an old riddle; ours is about how he says it. Two jam games about a waiter with a tray came up; there you *are* the waiter. Tilting floors are in many games, too; the tray and the man under it are ours.

## Scores
| Floor | Score | Weakest point |
|---|---|---|
| Foot, Mrs. Sill | 9.5 | Needs a good voice |
| 1 | 9 | The joke works once |
| 3 | 8.5 | The words have to be readable in the middle of a fight |
| 4 | 9.5 | Forty bodies in one room |
| 6 | 9 | Impatient people will walk by. That's all right |
| 7 | 9 | The tray must feel heavy and not random |
| 9 | 9 | Needs a record of how you fight |
| 10 | 9.5 | None. Build it soon |
| 12 | 9.5 | The wind must be fair |
