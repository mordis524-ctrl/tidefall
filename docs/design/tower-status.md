# The Tower Nobody Finished: where it stands

The design is in `tower.md`, the words and rules in `js/data/tower/`. This page is about the playing side, `js/tower/`.

## What can be played: everything that is written
| Floor | Pieces | What makes it go | Score |
|---|---|---|---|
| The foot, Mrs. Sill | `js/data/land/redmoon.js` (`causeway`, `towerWharf`, `towerIsle`), `redmoonDress.js` | On an island in the bay at [92, 118], over a causeway from the breakwater | |
| 1 The Doormat | `floor1.js` | | |
| 3 The Honest Room | `floor3.js`, `honestBodies.js` | Five fighters in code. Two at a time have a turn, the others heckle. `f.said` is what one calls out, `f.doing` what he does; the liar's differ. No marks on the ground | 9.2 |
| 4 Somebody's Birthday | `floor4.js`, `partyBodies.js`, `napkin.js` | | |
| 6 The Landing | `floor6.js`, `sky.js` | He sits (`seat()`, js/land/story.js), the camera comes down behind the bench, `day` goes from .82 to 0 in ninety seconds and everything in the room follows it (`HOURS`). Nobody gets up the stairs without a board: Alden shouts | 9.5 |
| 7 Downhill | `floor7.js`, `trayThings.js`, `tray.js` (the numbers, runs in node) | For the rules the tray is always flat. The camera and the stairwell lean the other way (`frame`) | 9.4 |
| 9 The Understudy | `floor9.js`, `stage.js`, `habits.js` | The hero's own model and his own abilities: a second `createAbilityEngine` whose only target is the hero | 9.4 |
| 10 No | `floor10.js` | | |
| 12 The Last Stair | `floor12.js`, `sky.js` | Asks `T.mine.bag` for the six things. What's missing is gray and says which floor it's on | |

`ORDER` in `js/data/tower/play.js` is the list of floors that exist. Everything else follows it: the way up, Mrs. Sill's list, the signs. Not written yet: 2, 5, 8, 11 (their doors say BACK SOON).

## The new floors in short
- **3.** `HONEST` in `play.js`: `call` = seconds between the words and the move (1.1), `turns`, `unfair` (15 percent more for every honest one he has beaten). The liar is another one each time. After the first win a cushion lies on the chair of the last liar, and one can have another round.
- **6.** `LANDING`: seconds, when the lamps below come on, where the bench stands. Anything that moves him gets him up; the sun waits where it was. On a later visit it's another evening, with a cushion.
- **7.** `TRAY` in `rooms.js` and `DOWNHILL` in `play.js`. Weights, sliding, four flights with their guests. What he leans on slides (salt, pepper, sugar, teapot). Dumplings and leftovers stay where they're beaten, as weights. The button under him is the shout, every twenty seconds. A hit that sends somebody over the rim takes his weight away.
- **9.** `habits.js` notes every ability he uses while something hostile is near, anywhere on the Redmoon Coast, and keeps the last three fights in `hero.habits`. The Understudy plays them back with the same pauses. An ability that usually follows the one before counts for 30 percent; something new counts for 240, 190, 150 percent. With each new idea a seat in the empty theater folds down by itself. Nothing saved yet: Q, W, E, R.

## How a floor is built
1. Write `js/tower/floor<N>.js`: `export default async T => ({ update(dt), greet(person, asking), enter(), lost(), woke(), leave(), frame(cam, dt), seat() })`. All of them may be left out. `T` is explained at the top of `tower.js`.
2. Its look goes into `LOOKS` in `play.js` (`skip` = places without a wall, `high` = nothing under the floor), its numbers beside the others.
3. Things: `T.put('name', x, z, {yaw, block:[w, d]})` from `props.js`, or a file of the floor's own. Bodies: `bodies.js`. Enemies: `T.foe({...})` (`foes.js`), they pay nothing and never die; `gone(f)` decides what happens. `hits` = how many plain blows of this hero he takes, so a fight is as long for everybody.
4. Talks: `T.say('scene', then)`. What a choice tells the floor: `T.on('signal', fn)`.
5. When it is won: `T.give('id')`, `T.done()`, `T.open()`.
6. Add N to `ORDER`.

Small additions in shared files: `js/quests/rules.js` (`do:{signal}`), `js/quests/world.js` (`greet`, `away`, `p.still` = doesn't turn to the hero), `js/land/story.js` (`guests`, `seat`), `js/land/people.js` (`settle` is shared, `posed` takes the height of a seat), `js/land/rooms.js` (`build`, `change`, `redress`, `start`, `lean`), `js/land/spaces.js` (a room with its own `shape`), `js/kit/towerFloor.js` (`skip`), `js/land/mesh.js` and `paint.js` (`show` on a terrace), `js/audio/giantSounds.js` (`soundTable`).

Saved in `hero.tower`: `floor`, `done`, `bag`, `was`, `no` (how the door was opened), `letter`, `cookie`, `laid`. In `hero.habits`: his last three fights.

## How to test
- In the game: `?play&zone=redmoon&lvl=20&room=tower` (floor 1), `&floor=3`, 4, 6, 7, 9, 10, 12. These links hand out the stone and what he would have brought from the floors below.
- From the foot: `?play&zone=redmoon`, then walk to the end of the breakwater and over the causeway.
- Data: `node tools/land/check.mjs`, `node tools/quests/check.mjs`, `node tools/quests/spoken.mjs`.
- `tools/dev/tower/live.mjs` keeps one page open and takes commands from files; a floor can be loaded again after a change without loading the land again.

## Checked, December 23
In the real game with a stepped clock, a hero who walks, fights and talks by himself, and pictures looked at from the game camera and close up:
- **3:** the judge, the talk, won by beating the liar, an honest one beaten first, lost and tried again, a second visit. A test player who listens needed 25 seconds and went down to 38 percent of his health (the fighters have a third more now); one who hits whoever is nearest lost after 34.
- **6:** the talk, sitting, all ninety seconds, the talk in the dark, the board, going up.
- **7:** all four flights, three spills, the shout, table nine, the door, on to floor 9, a second visit. Who only fights sees the tray at 55, 70 and 90 percent of what it can take on flights 2, 3 and 4; who runs to the high side stays at a third.
- **9:** the entrance, his own four abilities played back (Warrior and Mage), old and new blows, half time, the end, the dance, the glove, the curtain. A test player who always does the same needed over two minutes and nearly lost.
- **12:** the six things, one short, the wall, the new step, the look at the sky. Loaded five times in one visit without a hitch.
- **10:** broken down in 84 seconds by a Mage. **4:** loads as before; its party wasn't played again.
- **1:** won by the same test player with 2 percent of his health left.
- The foot: from the west, the south and the east.

## Not checked
- Nobody has played it by hand, and nobody has listened to the sounds (`js/audio/towerSounds.js`).
- 9 with a Ranger, Rogue or Summoner. (Warrior and Mage were looked at: both fight with their own abilities.) Their figures may have other bone names: then the dance has a hop, but no elbows.
- Phones, small windows, two players. The second player's job (`second` in `rooms.js`) isn't built anywhere.
- There are no looks or titles as a reward yet, only the things and the stone.

## Known faults
- **Mended today:** the paving across the island's lawn (`show` in `js/data/land/redmoon.js`); the new step on floor 12 is bright now and stands free; the camera looks at the sky at the end; no wind while he waits for the "No"; every stone in the wall has its own scratches; the light outside the walls had the color of the first floor of the visit.
- **Floor 12 that hung once:** the likely reason is found. If a floor's file didn't arrive, the browser never asked again, and the room stayed empty and dark for the rest of the visit. Now it's fetched again under another name (`fetchFloor`), and if that fails, too, he is back with Mrs. Sill and reads that the stairs are stuck. The same thing happened today with a broken file.
- Until today, whoever had gone through a door or talked to anybody on the Redmoon Coast could not be hurt anymore: `st.invuln` was set and nothing counted it down. `js/land/land.js` does now. **So every fight of the land that was tried after a talk or a door was tried without any damage.**
- 4: with many guests close together, the bubbles over their heads can cover each other's faces.
- 7: near the front rim the hero stands behind his own skill bar.
- 3: from far down in the room the judge over the door is out of the picture. One sees him when he talks.

