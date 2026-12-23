# 4. Dungeons and lands that don't feel the same

Research chat, Dec 22 2026. Advice only. How ours work was read from js/data/runs.js, js/runs/runDirector.js, js/zones/bellwake.js and js/bellwake/journey.js.

> **Update, same night:** the owner chose these rules (tide, hunt, rising lava, dark) and wants the dungeons rebuilt from the ground up, with slow lava so nobody feels rushed. The room-by-room plans are in topic 13, which wins where the two differ. The biggest difference: topic 13 now suggests a fixed map instead of shuffled rooms.

## The short answer
1. Our testers are right, and it is easy to see why: **all three dungeons share one plan.** Two to four fight rooms, elites, treasure, boss, and the gate shuts behind you every time (`PLAN`, js/data/runs.js).
2. Give each dungeon **one rule that changes how you move**, not only new walls. The rooms we have can stay.
3. My picks: **Keep = the tide comes and goes. Ice = something hunts you. Ember = the lava is rising. Bellwake's cave = the dark** (9 to 9.5 each).
4. Open world: camps appear 11 m away today, and the camera sees about 12 m ahead and more in the corners, so **you see them pop in.** Put them there at 28 m, asleep or busy.
5. Start with the tide. Flood water already exists for the Captain.

## What went wrong in other games
Diablo 4's beta got the same complaint. Players said only the floor and walls changed from dungeon to dungeon ([player post](https://comicbook.com/gaming/news/diablo-4-dungeons-reddit/?nb=1)), that the layout became easy to guess after a few runs ([Game Rant](https://gamerant.com/diablo-4-beta-dungeon-world-tier-nightmare-procedurally-generated-progression-repetitive/)), and that side rooms made you walk the same path twice. Blizzard's fix was mostly less backtracking: goals moved onto the main path ([GosuGamers](https://www.gosugamers.net/entertainment/news/66978-blizzard-addresses-diablo-4-beta-criticism-says-dungeons-will-be-improved)). The lesson for us: **shuffling rooms and swapping art is not enough, and chores make it worse.**

## Twelve dungeon styles
The test for each: can you describe it to a friend without saying what it looks like?

| # | Style | The one rule | Best boss lead-in | Score | Cost |
|---|---|---|---|---|---|
| 1 | **The Tide** | Water rises and falls on a clock you can hear. Low tide opens shortcuts and chests. High tide slows you and wakes swimmers | He arrives with the high tide | 9.5 | Medium |
| 2 | **The Dark** | You see only your own circle of light. Hit crystals to light the way. Some things fear light | He is the biggest light in the room | 9.5 | Medium |
| 3 | **The Hunt** | The boss is loose from the start. He breaks through walls, you run or hide, and each time you hurt him a little | The last room is where he can't run | 9 | Big |
| 4 | **The Rising** | Lava climbs behind you. You choose which fights to skip | You burst out onto his floor | 9 | Medium |
| 5 | **The Great Hall** | One huge room, no gates. Four seals in any order, each one lit makes the rest harder | He was the statue in the middle | 9 | Medium |
| 6 | **The Sleeping Hoard** | Everything is asleep and there are ten chests. Each chest wakes more. Leave whenever you dare | Take the last chest and he wakes | 9 | Medium |
| 7 | **The Climb** | Always up, while things roll, blow or slide down at you | On the summit, with an edge | 8 | Big, our run floors are flat |
| 8 | **Thin Ice** | The floor cracks where fights happen and becomes water | Half the arena is already gone | 8.5 | Medium |
| 9 | **Hold the Light** | Protect one lamp while it carries you across | It goes out | 7.5 | Small, the horde room does most of it |
| 10 | **Two Paths** | Each path opens the other's gates. In co-op you split up, alone your pet or a ghost pulls the lever | The paths meet | 8.5 | Medium |
| 11 | **The Gauntlet** | No small enemies, three mini-bosses, you pick the order | All three doors open | 8 | Small, reuses elites |
| 12 | **The Mirror House** | Rooms repeat with one thing wrong. Find it to move on | He was in every room | 8 | Medium, great for a later spooky land |

## Which style goes where
| Place | Style | How it plays there | Score |
|---|---|---|---|
| **Drowned Keep** | The Tide | A bell rings, the causeway floods ankle-deep for 20 s, then drains for 35 s. At low tide a sunken stair shows, with a chest or a short way round a room. Archers stand on columns only at high tide. The Captain's phase 3 flood then feels earned | 9.5 |
| **Ice Caverns** | The Hunt, with a little Thin Ice | You hear three knocks inside the wall. The Ice Giant smashes through one room in two, swings twice, and leaves when he loses 5% health or after 15 s. That damage stays, so you start his fight ahead. Never in the treasure room | 9 |
| **Ember Depths** | The Rising | Each cleared room starts a slow lava line behind you (about half your walking speed). Two side rooms are optional: good loot, less time. The elite room is the only place it stops | 9 |
| **Bellwake's first cave** | The Dark | Short: three rooms and Glimmergut. Crystals glow when hit and stay lit. Beams bounce between crystals, which teaches the mirror trick his fight is built on | 9.5 |

**For later lands:** The Great Hall for the first palace, The Sleeping Hoard for a dragon-like boss, The Mirror House for the Halloween land, Two Paths once co-op is solid.

**Rule for lands with several caves:** never the same style twice in one land. A big land gets one long dungeon and two small caves that each take 4 minutes and do only one thing.

## Open world: enemies already standing there
**Today** (`camp`, js/bellwake/journey.js; `fields`, js/zones/bellwake.js): a camp is created when you come within 11 m and disappears at 23 m. Every camp is a small circle 2.2 m wide, facing nowhere.

**What the camera sees** (worked out from js/game/view.js at normal zoom): about 12 m ahead, 6 m behind, 12 m to each side, and up to roughly 22 m in the far corners.

| Distance | What should happen |
|---|---|
| 28 m | The group is placed, already doing something |
| 10 m | They notice: heads turn, one points, 0.6 s passes, then they come |
| Any hit | The whole group wakes. Never the neighbors |
| 23 m from home | They give up and **walk** back, healing. No vanishing in front of you |
| 40 m | Removed quietly |

**How to build a group.** Give every group a job, so it reads in one second:
| Group | Who | Doing | Share |
|---|---|---|---|
| Resting | 3 or 4 around a fire or a chest | Sitting, facing in | 35% |
| Guards | 1 big, 2 small, 1 shooter behind | Facing the road | 25% |
| Walkers | 2 or 3 in a line | Walking a loop between two landmarks | 20% |
| Loners | 1 | Digging, sleeping, staring at the sea | 15% |
| Fighting each other | 2 against 2 | Join in or loot what's left | 5% |

**Spacing for the Vale** (264 m across, hero runs 6.5 m a second):
- 20 m or more between the edges of two notice circles, so you never pull two groups by accident.
- Nothing within 14 m of a bell, door, shop or quest person.
- Every road has at least one gap of 40 m with nothing at all. Quiet makes the next fight better.
- Harder groups sit off the road, never on it. The road should always be a safe choice.
- About 32 groups in all (20 today), and only 2 or 3 are alive near you at once.
- They come back after 4 minutes, and never while you can see the spot. (Today it is 85 seconds.)

## Ideas
| Idea | Score | Cost |
|---|---|---|
| A `style` for each dungeon that adds one rule | 9.5 | Medium |
| Groups placed at 28 m with something to do | 9.5 | Medium |
| Let players **see** the boss once before his room | 9 | Small |
| Not every room locks its gate | 9 | Small |
| One room per run with no fight at all, only something strange | 8.5 | Small |
| Different run lengths: 6, 10 and 15 minutes, shown at the door | 8.5 | Small |
| A different first room for each dungeon that shows its rule safely | 9 | Small |

## What will NOT work for us
- **Building random rooms from code.** Already decided against (docs/design/rpg-world-design.md).
- **Collect 5 of something to open a door.** That is the chore Diablo 4 players disliked.
- **Mazes.** The camera can't turn and everything looks alike from above.
- **Jumping puzzles.** There is no jump button.
- **Real darkness on Low graphics or a bright room.** Never fully black. Keep the floor at about 15%.
- **A chase that kills you outright.** It burns you, it doesn't end the run.
- **Styles that need speed on a slow computer.** Clocks and lava must go by time, not frames.

## Build this first
**Job A: the Tide (medium)**
1. New folder `js/runs/styles/`. Each style is one file with `enter(room)`, `update(dt)`, `moveScale(x,z)`, `clear()`. Rules only, no drawing. New `js/data/runStyles.js` holds the numbers: `tide: { low: 35, high: 20, warn: 4, slow: .8 }`.
2. In js/data/runs.js add `style: 'tide'` to `drownedKeep`. `createRunDirector` (js/runs/runDirector.js) loads it and calls it beside its own `update`.
3. Water: reuse `startFlood` and `stopFlood` from js/boss/captainProps.js, moved to a shared `js/kit/floodWater.js`, sized to the current room.
4. Slow the hero through `st.slowMul`, as the Captain does. Make sure the two never fight over it: the style stops when the boss starts.
5. Low-tide shortcuts: a room may have `lowTide: [{ x, z, gives: 'chest' }]`. Shown only while the water is low.
6. Co-op: the host's director says "tide up" and "tide down" with `tell`, the friend's `follow` plays it.
7. Test: `?play&zone=drownedKeep&room=2`, and `node tools/check-runs.mjs`.

**Job B: living camps (medium)**
1. In js/zones/bellwake.js `fields`: replace `campWake: 11` with `place: 28, notice: 10, remove: 40, rest: 240`.
2. `camp` in js/bellwake/journey.js creates the group at `place`, with `e.calm = true`. In `updateEnemies` (js/game/enemyUpdate.js) a calm enemy only plays its idle or walks its loop.
3. **Watch out:** fast travel, doors and the bells refuse to work while *any* enemy is alive (`env.enemies.some(e=>!e.dead)` in journey.js, in three places). Change those to "any enemy that is awake", or players will get stuck.
4. Damage or a hero within `notice` wakes the whole group. The Warrior's pet and minions must not attack calm enemies on their own.
5. Build enough bodies behind the loading screen: raise the open-world counts in `wanted()` (js/game/warmFight.js).
6. Co-op: measure from the closest hero. The host decides.

**Then:** The Dark for Bellwake's cave, together with Glimmergut. Then The Rising. The Hunt last, it needs the Ice Giant to work outside his arena.

## Questions for the owner
1. Is it fine for a dungeon to keep its shuffled rooms and add one big rule on top? (My pick: yes, 9.5.)
2. The Hunt: should the Ice Giant's lost health carry into the real fight?
3. How long should a normal dungeon take: 6, 10 or 15 minutes?
4. May some groups in the open world fight each other?
