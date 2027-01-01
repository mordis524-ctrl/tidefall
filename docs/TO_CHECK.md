# What is on and not checked yet, and what is off
The owner, Jan 1, 2027: finished things go on right away, he looks at them afterwards. **When he asks "what's waiting for approval?", read him this page:** part 1, then part 2 in one or two sentences, with full links. The rule: AGENTS.md "Always true".
**Keep it true and short.** New line on top of part 1 when something goes on. His answer goes into docs/TEST_LINKS.md, then the line leaves this page. A no: switch off, line to part 2.

## 1. On, he hasn't said anything about it yet
| What | Look at it | To see how it was before |
|---|---|---|
| **Hoist's people sit down, get up, talk and pick things up with the Mixamo motions** (`townMotions`, Jan 1, Claude's score 8.7). The stalls beside the tavern and Marge in her store first, then "Sit until evening" on a bench and into the tavern | https://mordis524-ctrl.github.io/tidefall/?play&zone=hoist&lvl=6&new=evershore&noarrival&at=hoist.welcome:keep&spot=tavern&hour=10&fps | https://mordis524-ctrl.github.io/tidefall/?play&zone=hoist&lvl=6&new=evershore&noarrival&at=hoist.welcome:keep&spot=tavern&hour=10&old=townMotions&fps |
| **Nolan really sits down on the benches in Hoist** (`benchSit`, Jan 1, Claude's score 9). Walk up to a bench by the water, use the line "Sit until evening" | https://mordis524-ctrl.github.io/tidefall/?play&zone=hoist&lvl=6&new=evershore&noarrival&at=hoist.welcome:keep&spot=quay&hour=10&fps | https://mordis524-ctrl.github.io/tidefall/?play&zone=hoist&lvl=6&new=evershore&noarrival&at=hoist.welcome:keep&spot=quay&hour=10&old=benchSit&fps |
| **Nell sits on her rowboat with a real sitting motion, and gets up with one** (`benchSit`, Jan 1, Claude's score 9). Walk back east along the road, then talk to her | https://mordis524-ctrl.github.io/tidefall/?play&zone=newBellwake&lvl=4&new=evershore&noarrival&spot=raid&fps | https://mordis524-ctrl.github.io/tidefall/?play&zone=newBellwake&lvl=4&new=evershore&noarrival&spot=raid&old=benchSit&fps |
| **Orison over Halfstorm** in the old whale's place (`newOrison`, Jan 1). **FPS please:** his shadow runs over all the ground, no chat can measure that | Pier, he comes straight at you: https://mordis524-ctrl.github.io/tidefall/?play&zone=newBellwake&lvl=6&new=evershore&noarrival&spot=landing&orisonAt=94&fps Meadow: https://mordis524-ctrl.github.io/tidefall/?play&zone=newBellwake&lvl=6&new=evershore&noarrival&spot=meadow&orisonAt=10&fps High shelf: https://mordis524-ctrl.github.io/tidefall/?play&zone=newBellwake&lvl=6&new=evershore&noarrival&spot=shelfRoad&orisonAt=78&fps | https://mordis524-ctrl.github.io/tidefall/?play&zone=newBellwake&lvl=6&new=evershore&noarrival&spot=landing&old=newOrison&fps |
| **Nolan's new face** (`nolanFace`, Jan 1): eyes that look and blink, a mouth that talks, moods, and no more warped chin. Press "Next line" to hear him talk, "Turn the head" for the chin. It is on in the whole game | https://mordis524-ctrl.github.io/tidefall/faces-test.html | https://mordis524-ctrl.github.io/tidefall/?evershore&old=nolanFace&fps |
| **The new Minnow in the game** (`newMinnow`, Jan 1, his "100% a yes" after the row in Hoist). She shows up on Nolan's island: day one, still with the old script | https://mordis524-ctrl.github.io/tidefall/?evershore&new=threeDays&fps | https://mordis524-ctrl.github.io/tidefall/?evershore&new=threeDays&old=newMinnow |

**He said yes to these on Jan 1, 3:02 pm, before playing them** (Wendell's body, Nolan's hair, `bossSigns`, `quietFoes`, `blueSpark`, `newChests`): don't ask again, his playtest notes come by themselves. Links: docs/TEST_LINKS.md.

## 2. Off, and why
| What | Why |
|---|---|
| **The crab fight for day two** (`rockCrab`, Jan 1) | Finished, but day two isn't built around it yet, so it has a link of its own: https://mordis524-ctrl.github.io/tidefall/?play&zone=homeIsland&lvl=1&evershore&new=rockCrab&fps |
| Day one on Nolan's island (`threeDays`) | His no, Dec 30 and 31. Waits for the new way of telling scenes |
| The fire island (`fireIsland`) | Liked it, Jan 1. His notes come first, and no way leads there from the demo yet. https://mordis524-ctrl.github.io/tidefall/?play&zone=fireFoot&lvl=1&new=fireIsland,nearAll,packHits,lowBlade&fps |
| The button villagers | His yes, Jan 1, 3:02 pm. Nobody has built their island yet. https://mordis524-ctrl.github.io/tidefall/button-villagers-test.html |
| The button houses | Nobody has built their island yet. https://mordis524-ctrl.github.io/tidefall/button-houses-test.html |
| The button forest (Jan 1, Claude's score 9) | Nobody has built their island yet. **FPS please**, no chat can measure it. https://mordis524-ctrl.github.io/tidefall/button-forest-test.html |
| Kneel, sleep, get up and terrified on the townspeople, Wendell and Minnow | Fitted and ready, waiting for a scene that needs them. In a long skirt the cloth hangs through the ground. https://mordis524-ctrl.github.io/tidefall/motions-test.html?body=wendell |
| The hero's own boat, the homes street, the test tavern, the boatbuilder's house (`playerBoat`, `villageHomes`, `tavernRoom`, `boatbuilder`) | Test pieces without a place in the demo |
| New runs for Warrior and Rogue, gems on weapons, rare events, what Tidemarks draw (`heroRuns`, `weaponGems`, `strangeThings`, `markLooks`) | Under 8, or only partly over it, and made for the old version |
| The butterfly's warnings, peaceful creatures, boss stories, Story difficulty, fire and poison on the hero, Vesperlock's door (`butterflyFriend`, `wanderers`, `bossStories`, `storyMode`, `heroAilments`, `vesperlock`) | Made for the old Bellwake and the high camera. Nobody has looked at them in the demo. Each needs a look and maybe a fix before it can go on |
| Everything else that says false in js/data/newLooks.js | Rows to compare things in, the old demo, or parts that come on with another switch |
