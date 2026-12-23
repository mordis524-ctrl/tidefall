# The Tower Nobody Finished: where it stands

The design is in `tower.md`, the words and rules in `js/data/tower/`. This page is about the playing side, `js/tower/`.

## What can be played
| Floor | State | Pieces |
|---|---|---|
| The foot, Mrs. Sill | In the land, at [92, 118] in the bay. A stone causeway leads there from the breakwater | `js/data/land/redmoon.js` (`causeway`, `towerWharf`, `towerIsle`), `redmoonDress.js`, `AT.sill`, `AT.towerDoor` |
| 1 The Doormat | Built | `floor1.js` |
| 4 Somebody's Birthday | Built | `floor4.js`, `partyBodies.js`, `napkin.js` |
| 10 No | Built | `floor10.js` |
| 12 The Last Stair | Built | `floor12.js`, `sky.js` |
| 3, 6, 7, 9 | **Not built.** They are left out of the way up, and a door on the floor below says BACK SOON | |

`ORDER` in `js/data/tower/play.js` is the list of floors that exist. Everything else follows it: the way up, Mrs. Sill's list, the signs.

## How a floor is built
1. Write `js/tower/floor<N>.js`: `export default async T => ({ update(dt), greet(person, asking), enter(), lost(), woke(), leave(), frame(cam, dt) })`. All of them may be left out. `T` is explained at the top of `tower.js`.
2. Its look goes into `LOOKS` in `play.js` (3, 6, 7 and 9 have one already, never seen on screen), its numbers beside the others.
3. Things: `T.put('name', x, z, {yaw, block:[w, d]})` from `props.js`. Bodies: `bodies.js`. Enemies: `T.foe({...})` (`foes.js`), they pay nothing and never die; `gone(f)` decides what happens.
4. Talks: `T.say('scene', then)`. What a choice tells the floor: `T.on('signal', fn)`.
5. When it is won: `T.give('id')`, `T.done()`, `T.open()`.
6. Add N to `ORDER`.

Small additions in shared files: `js/quests/rules.js` (`do:{signal}`), `js/quests/world.js` (`greet`, `away`), `js/land/story.js` (`guests`, the tower's people and talks), `js/land/rooms.js` (`build`, `change`, `redress`, `start`, `lean`), `js/land/spaces.js` (a room with its own `shape`), `js/audio/giantSounds.js` (`soundTable`).

Saved in `hero.tower`: `floor`, `done`, `bag`, `was`, `no` (how the door was opened), `letter`, `cookie`, `laid`.

## What is left, floor by floor
- **3 The Honest Room:** all of it. `T.foe`, `T.words(text, fn, {big, back})` and the `court` floor paint are ready. The five fighters need bodies. Gives `sign`.
- **6 The Landing:** all of it. `sky.js` has the evening for it: turn `day` from 1 to 0 and `lamps` from 0 to 1 over the ninety seconds. Alden is dressed (`DRESS` in `js/data/tower/index.js`). It has to set `hero.tower.letter` for Mrs. Sill. Gives `plank`.
- **7 Downhill:** all of it. The numbers are `TRAY` and `TRAY_FOES` in `js/data/tower/rooms.js`.
- **9 The Understudy:** all of it, and first something that records how he fights. The `stage` floor paint is ready. Gives `glove`.
- **12:** the sign, the board and the glove come from floors that don't exist yet, so everybody has all six things up there for now. When 3, 6 and 9 are built, `THINGS` in `floor12.js` can ask `T.mine.bag`.
- **All floors:** the second player's job (`second` in `rooms.js`) isn't built anywhere. There are no looks or titles as a reward yet, only the things and the stone.

## How to test
- In the game: `?play&zone=redmoon&room=tower` (floor 1), `&floor=4`, `&floor=10`, `&floor=12`. These links hand out the stone by themselves.
- From the foot: `?play&zone=redmoon`, then walk to the end of the breakwater and over the causeway.
- Data: `node tools/land/check.mjs`, `node tools/quests/check.mjs`, `node tools/quests/spoken.mjs`.

## Checked, December 23
In the real game with a stepped clock, no page errors: from Mrs. Sill through 1, 4, 10 and 12, out again, back in on a chosen floor. Floor 1 won and lost. Floor 4 with all clues, the question nobody may ask, a wrong guest, the right one, a second visit. Floor 10 pushed, broken, asked and waited for. Floor 12 with one order of the six things, to the stone in the wall, Mrs. Sill afterward, and a second visit.

## Not checked
- Nobody has played it by hand, and nobody has listened to the sounds (`js/audio/towerSounds.js`).
- Floor 1: how hard the fight is with a real player. Floor 4: all candles out (`tower.party.out`), taking her coat instead of giving the mittens. Floor 10: staying, and picking the lock (the same path as pushing). Floor 12: other orders of the things.
- Phones, small windows, two players.

## Known faults
- At the foot, the edge of the quay (a pale stone rim) runs across the lawn of the island, and paving shows through the grass. The land draws its own floor there, under the island of the model.
- Floor 12: the step that grows out of the wall at the end is hard to see, half behind the bucket. The scratched names on the wall are the same small pattern on every stone. The look out over the sea at the end is still too low to show much sky. The wind also blows while he waits for the "No": he has to stand to the left of the middle.
- Floor 12 once hung while it was loaded a second time in the same visit (a test, 07:45). It didn't happen again in two later runs, and the reason wasn't found.
- Floor 4: with many guests close together, the bubbles over their heads can cover each other's faces.
