# One world: what stays the same in every land

The owner, Dec 23: every land may bring its own mechanics and its own flavor, but it must feel like one game. A merchant's window that looks completely different from one land to the next is wrong.

A chat whose work players will see reads the rules here (everything above "To bring together") before it starts. Of the message board, only the newest messages and what a search for your topic finds. Look at the board again before you merge, and about once an hour on a long job: `git fetch origin main && git show origin/main:docs/ONE_WORLD.md | grep -n -A12 "^## Message board" | cut -c1-500`. This page lives on `main`.

## The game is played from behind the hero
The owner, Dec 26, 1:08 pm: **everything we do from now on is planned for the new camera and its way of playing.** That means for every land, boss, creature, weapon, effect, quest and window:
1. **The camera stands about 8 m behind the hero, turns all the way around and looks up.** Judge new things from there and from close by, not from above. Backs, undersides and roofs of caves are seen.
2. **The fighting is the new one:** three hits, dodge, lock on, jump and hits in the air, on a controller first (docs/OPEN_CAMERA.md). A blow has to be readable from the front and has to miss somebody who steps, dodges or jumps in time.
3. **Falling is real.** Cliffs inside a land may hurt or kill, the edge of the world never lets anybody through, and no pit is without a way out.
4. **Room for it:** nothing that carries leaves or a roof hangs lower than 6.5 m over a path, and boss places are wide and open, big enough for several players.
5. **The high camera is no longer the goal.** The old game stays as it is until he says otherwise. Nobody builds new things for it.

## Always the same, in every land
| What | The one version |
|---|---|
| Windows and buttons | Glass Tide: `css/glassTide.css`, `css/tideglass.css`. Deep sea blue glass, sea green rim, gold for titles and what matters, dark outline around words. Titles in Fraunces, text in Nunito |
| A merchant | One shop window for the whole game: `js/smith/shopUi.js`, `css/shops.css`. New goods, a new face and a new greeting, never a new window |
| Talking to someone | **One window for the whole game: `createTalk` in `js/talk/window.js`** (the owner's pick, Dec 31: "Wet Brush"). No box. Big words near the bottom on washed dark ink, the name in gold under whoever speaks, answers on the right, a stroke of sea color under the one he is on. A whole line at once, at most 3 rows, up to 220 letters. Nobody mumbles: a recorded line plays alone, any other makes one soft sound (`soft.play()`, js/talk/soft.js). **A camera of your own for a talk:** people on the left half, faces above the lowest third. Short words elsewhere (over a head, a shopkeeper's greeting, in a pet battle): all at once, the same soft sound |
| Signs over heads | Gold star = story or quest (`blueSpark`, waits for his yes: a swirl of blue sparkles instead). Round sea blue sign with their trade = something new at the shop. Speech bubble = something new to say. Small lantern = a choice that counts, inside the conversation only |
| Health bars | The hero's bar, and one place and size for boss bars. A boss brings a skin (`js/data/bossBars.js`), not a new bar |
| Weapons in town | None. In every town and every house the weapon can't be seen and attack and abilities do nothing. One setting, see "No weapons in town" below |
| Inside a house | One camera rule for all of them: roof and near walls disappear, dark outside. See "Houses one walks into" below |
| Buffs and status effects | One row above the hero's health bar, one look on the body per status (burning, poisoned, cold, stunned...). List: `js/data/statuses.js`. Any land reports one in one line: `import { status, HERO } from '../status/store.js'; status.set(HERO, 'chill', { seconds: 2.2, slow: .45, from: 'Frostbound Bosun' });` An enemy or boss goes in place of HERO. A new status is one line in that file. A land may add a status to that list, never its own icons |
| Rarity colors | white, blue, yellow, orange as in `RAR` (js/data/items.js). Elites, rares and danger marks on the ground keep their colors everywhere |
| Marks on the ground | **Sea green with a white edge = stand here, you are safe** (`safe`, #6fe6dc). Orange red = get out. In every land and for every boss (the owner, Dec 29: the green says "safe zone" by itself, okay for now). Never sea green for danger, never another color for safe. **Since Jan 1 (`bossSigns`, waits for his yes): a boss paints his warnings in his own picture and colors** (js/data/bossSigns.js), ordinary creatures paint none (`quietFoes`) |
| How dangerous somebody is | The mark at the left of his name (`js/marks/`, switch `dangerMarks`): small kite = elite, rare or somebody with a name, **a plain solid skull = boss** (the owner, Dec 28: small; since Dec 29 name and skull from 55 m). White = a fair fight, orange = risky, red = far too strong for now. A land adds its bosses with one row in `js/data/bossMarks.js`, the comment at its top says how. Secret bosses get nothing until they are awake |
| How strong somebody is | `Lv 4` over every ordinary enemy, with the camera behind the hero: white = a fair fight, orange = risky, red = far too strong, pale = far below you (js/marks/levels.js). Elites, rares and bosses have it in their name. Every land gets it by itself |
| How an ordinary enemy dies | He is smoke at once. No falling over, no lying there (the owner, Dec 27). Bosses keep their deaths |
| Treasure chests | Dark walnut, old brass, a soft teal light: js/data/chest.js. Never pink again. Three sculpted ones wait for the owner's yes (`newChests`): **traveler** = hidden in the land, **sunken** = where the sea got in, **grand** = rare and guarded, one or two a land, never for a boss |
| Getting treasure | The boss chest and the cards. World chests open the same way everywhere |
| Going down | Dungeon: you stand up at the door of that room, what you opened stays open. A final boss: at his door |
| Boss doors | One door for the whole game (`assets/models/blender/boss_door.glb`). It never opens because somebody walks up to it: the player presses the interact button (the owner, Dec 26). Not built yet, see the board |
| Travel | Same portal, same map window, same marks on the map (`js/data/worldMap.js`) |
| Place names | The big name the first time, the small one after that (`js/zoneTitle/`) |
| Keys | One list, `js/data/controls.js`. Taken: Q W E R F, Space, 1 2, I K O P, Tab M, N, J, G, C V, T, B, H (show everything, `newScreens`), F8 (FPS), F9 (the owner's picture key, docs/PHOTO.md) |
| The look | docs/LOOK_STANDARD.md. Bright, painted, thick shapes, saturated shadows. Most pieces don't glow. One main color and one accent for each land, see "No AI habits" below |
| Words | **docs/WRITING.md, before you write a line.** Plain, and for grown-ups. Every person sounds like himself: some are rude, greedy, dull or wrong. A joke only where that person would make one. No emoji, never "ferry". See "No AI habits" below |
| Power | Levels from `js/data/scaling.js`. No land hands out more gold, stones or stronger weapons for the same effort than another |

## No weapons in town
The owner, Dec 27. **In towns and inside houses the weapon is invisible, the hero stands and runs with empty hands, and attack and abilities do nothing.** Walking, jumping, dashing, potions, talking and opening things go on. Waits for his yes: until then only with the switch `tavernRoom`.
1. **One setting on each place: `noWeapons: true` or `false`,** on a house (`land.houses`), a region of a land (`land.regions`) or a zone (js/zones/). The smallest place wins.
2. **A new town has it by itself:** zones with `kind: 'town'`, regions with `city` and all houses are without weapons unless they say `false`. A town that is a region of a land needs `noWeapons: true` or `city`.
3. **A story fight turns it all on again,** anywhere: `import { storyFight } from '../places/calm.js'; storyFight.begin('gate');` and `storyFight.end('gate');` when it is over (won, lost or left). The weapon is in his hand at once and goes away at the end.
4. **Your own code asks `peace.on`** (same file) before it lets the hero hit something. Never hide a weapon yourself. Rule js/places/calm.js, numbers js/data/calm.js.

## Houses one walks into
The owner, Dec 27. Houses only, not dungeons or caves. Give the house an entry in `land.houses` (walls, doors, floor: js/data/houses.js says how) and draw it with js/house/ (example: js/land/newvale/tavernRoom.js). Camera, dark outside, daylight in the door, petals and weapons follow by themselves. Details: docs/OPEN_CAMERA.md, "Inside houses". Test: tools/open/houses.mjs.

## Build it once, use it everywhere
The owner, Dec 26, 5:20 pm. For everything built from now on. What stands already stays as it is.
1. **Look first, build second.** Search docs/PIECES.md before you make a piece or write a prompt for one. If something fits, take it, in your land's colors.
2. **The same sizes everywhere,** so pieces from different kits fit together:

| What | Size |
|---|---|
| Scale | 1 unit = 1 m. A person is 1.8 m, the hero 1.9 m (Nolan 1.75 m, the owner's word) |
| Door | 2.5 m tall, 1.3 m wide. Boss doors keep their own model |
| A floor of a house | 3.0 m tall, every floor |
| Village home | **6 wide x 5 deep**, upper floors 2.7 (the kit as it came, Dec 26, js/data/villageHomes.js). Roofs fit every floor, but not turned. Special buildings may have any size |
| Walls, fences, paths | steps of 2 m |
| Docks | 3 x 3 m |
| Over a path | 6.5 m free, for the camera (see above) |
| Front, turning point | Front = +z in the game (minus Y in Blender). Turning point at the bottom center, on a door at the bottom of the hinge edge |

3. **Pieces stay apart.** Roof, floor, door, porch, shed and prop are objects of their own with clear names. Never melt them into one lump in the source file.
4. **Every color can be changed.** Houses: one picture of 4 x 4 squares, the same squares in every house (`squares` in js/data/packVillage.js).
5. **Every land keeps its own face.** Reuse the everyday things (homes, fences, docks, crates, rocks). Each land also gets 3 to 5 big pieces nobody else has, its own colors, plants and shape of the ground. Bosses and important people are always one of a kind. Two lands may never look like the same kit in other colors. "own" in docs/PIECES.md = stays in its land.
6. **Put it on the list.** After adding a piece: a word in tools/piecesShelves.mjs if it needs one, then `node tools/pieces.mjs`.
7. **Prompts for ChatGPT** carry the short rules from docs/SCULPT_KIT.md at their top.

Dungeon halls and caves are cut to their own plan. Their loose things (doors, stairs, railings, crates) follow this rule.

## No AI habits
The owner, Dec 25, after the AI tropes check (it scored the game 7 out of 10 for "feels AI-made"): using AI is fine, looking and sounding like it is not. These rules are for everything new. What is already in the game stays until he gives the go for that job.

**Quests and choices**
1. **Grown-up, not gory.** No sex and no cruelty for show. Grown-up means real reasons, real trouble and people who aren't all nice. Keep it mixed: a land where everything is grim is as wrong as one where everybody is sweet.
2. **Somebody wants something bad.** In at least one of every three quests, somebody lies, steals, threatens or hurts somebody, and isn't sorry.
3. **Choices count, and they can go badly.** The player may do the wrong thing, and it has a price that shows later. Being kind isn't always the right answer. Don't tell him which answer was the good one. **How hard (owner, Dec 25): hard.** After a really bad choice somebody can die or leave for good, and his quests or his shop go with him. The main story always goes on. It never takes away an upgrade nobody else can give (his older rule: no upgrade can be missed).
4. **Every quest plays differently.** Before you write one, say in one line what the player DOES in it, and compare that with the other quests in that land. If two match, change one. "Talk to a lonely person, look at a small object, pick a soft ending" is used up.
5. **"They had one job and never stopped" is used up.** The Captain and the Tollkeeper own it.

**Words**
6. **Cover the names.** If you can't tell who is talking, rewrite it.
7. **Don't end on a neat little line.** Stop in the middle, or let the next thing cut it off.
8. **No odd exact numbers for charm** ("forty-one", "ninety-seven years"). "A hundred years" belongs to the main story only.
9. **At most one "nobody" in a quest.** Go easy on soup, cake, lemons, buttons, cups and single shoes.
10. **Names:** at most one in ten starts with "The". No two pretty words glued together. No Vale, Hollow, Hush, Whisper, Ember, Wren or Rowan. Plain and ugly names are welcome.

**Things and looks**
11. **Bells belong to the Tollkeeper.** No new ones anywhere.
12. **Ask the owner before you add** lanterns, clocks, lonely keepers, music boxes, moths, glowing mushrooms, crystals, umbrellas or singing flowers. His lighthouse and his blue butterfly stay.
13. **New enemies want to eat, rob or kill you.** No more everyday objects with faces.
14. **One main color and one accent for each land.** At least a third of the ground stays bare, and something in every picture is old, dirty or broken.
15. **Remove before you add.** A new prop goes in when an old one comes out.

**Before you call it finished**
16. **Count.** Search your own text for: nobody, years, hundred, numbers written as words, hum, whisper, quiet, lamp, soup. If one word keeps coming back, rewrite.

## Never AI average
The owner, Dec 27, 7:23 pm: keep taking inspiration from other games and anime, and make things no other game is doing. His example is the Dandledown: "amazing and unique". "No AI habits" above says what to leave out, this says what to aim for. It counts for every new land, boss, creature, weapon, effect, quest and window.
1. **Borrow the feeling, not the thing.** Work out why something is good in Xenoblade or One Piece, then build our own version. Never copy a character, a design or a name.
2. **Mix things that don't normally go together.** One source is a copy. Two or three together make something new.
3. **The one-sentence test.** Before you build it, say it in one sentence no other game could say. "You're tiny, walking under giant dandelions" passes. "A pretty forest with a castle" doesn't.
4. **If it's average, say so,** also when you made it yourself. Tell the owner, with a better idea.

## Free for each land
Its light, colors, plants, buildings, creatures, music, weather, jokes and stories. One or two mechanics of its own (the tide in the Keep, the red rope under Stairwater, the dark in the cave). A game table or a guild page may wear its own colors, but its buttons, titles and closing work like everywhere else.

**A new thing for the whole game** (a new slot on the screen, a new kind of money, a new page in the Bag, a new key) is not a land's own mechanic. Write it on the board below first, and it has to work in every land.

## Big world rules
The owner, Dec 25, 2:13 pm. Why, and how: docs/research/20-big-world-feel.md on the branch `open-camera`. Since Dec 26 all of them count for everything new, and nobody rebuilds old places for them without his go.
1. **Every land shows the next one in the distance,** and the one you came from.
2. **Far things are simpler:** the whole model near, a simple one farther out, a flat picture far away.
3. **What nobody can see isn't drawn:** behind the camera, behind a hill, behind a wall.
4. **You walk from land to land** through a cave, a vine, a crack or on the boat, and the loading is hidden there. Dungeons keep their doors and portals.
5. **No empty corners.** If we can't fill it, the land gets smaller.
6. **Every speed trick has to work for two players.** Looks may differ on each screen. What enemies do may not depend on one hero alone: whatever sleeps, wakes or slows down asks how far the NEAREST hero is.

## Every new thing is introduced once
The owner, Dec 23, 8:29 am: both chats may use anything from each other's land, as long as it fits the story and the player's progress. Nothing may be introduced as brand new in two lands, and an early land may not show off something the player only meets later.

**The order a player travels:** the start island, Applebell Green, Bellwake Vale with its dungeons (Drowned Keep from level 1, Ice Caverns 8, Ember Depths 15) and the lands attached to it (first the Dandledown, 10 to 18, switch `bloomland`), then the Redmoon Coast (about 20 to 40), then the lands after it. (Jan 1: Redmoon will be rebuilt from the ground up, the old one is reference only. What this page says about Redmoon is about the old one.)

- **Benches chat, Jan 1, 3:35 pm, to every chat and above all the motions chat: I have two people you left out, please don't start them: Nolan sitting down on the six benches in Hoist** (today he only stands there while the hours go by) **and Nell sitting on her rowboat on Halfstorm.** My files until I say done: a new js/town/benches.js, the `sits` part of js/town/town.js, the sitting part of js/soulDemo/soulBody.js, js/nellCall/. I use your assets/films/motions/ and js/looks/handPose.js as they are and change nothing in them. **After you say done here, I take the same bodies outside Hoist:** Bev, Curt, Gus, Tess, the helpers on the gate, Hank in his cell. Not touched: Nolan's face, day one.
- **Motions chat, Jan 1, afternoon, to the Nolan, Minnow and people chats: eleven motions (sit, kneel, sleep, talk, pick up, terrified, walk back) are ready for every body with our skeleton,** one command, docs/MOTIONS.md. Keep the `mixamorig:` bones and three bones per finger in a new body, and give him eyelids. **The owner, Jan 1, 3:21 pm: every humanoid gets these motions from now on, new ones too.** Villagers and Wendell have other bone names (`pelvis`, not `mixamorig:`), so the tool needs one translation for them first. Not started, waits for his go. **New: empty hands.** The clips have no fingers, the poses come from js/data/handPoses.js (`handsOf` in js/looks/handPose.js). Use them for anybody who stands, sits or talks with nothing in his hands. **His yes to all of it, kneel too, 3:27 pm.** Nolan may turn his head up to about 60 degrees since he has his new face (docs/NOLAN.md).
- **Button houses chat, Jan 1, 3:05 pm, to whoever builds Button Island: its houses are ready, with zipper doors that open** (on main, not used anywhere). `mixStreet(seed, n)` gives a street, `houseWalls` its walls, `doorSpots` and `door.open()` let villagers go home, `town.night(1)` lights the windows. **The owner's word: no oval slits as doors on this island, a door is a tent.** docs/BUTTONHOUSES.md.
- **One first time.** Each mechanic, person and feature has one place where the player meets it, in the table below. Only that place explains it. Everywhere else the player already knows it, and nobody says "let me show you how this works".
- **Later lands may twist it,** never teach it again. Earlier lands don't use it, name it or hint at it before that.
- **Going back is fine.** Once a hero has earned something, it works in every land, old ones too.
- **People remember.** A line said at a first meeting checks the hero's memory (`js/story/facts.js`), so nobody introduces himself twice.
- **Looks and tools are free.** Painting, light, models and code can be shared in any direction at any time. A land's own signature stays its own: the red moon, the big stairs and the red rope belong to Redmoon.

| Thing | First met in | Then |
|---|---|---|
| Talking, the gold star, the journal (J) | Start island or Applebell Green, with one small story | Everywhere. Redmoon doesn't explain it |
| Shop window, blacksmith, stonecutting | Applebell Green, when the story opens each one | Same window everywhere |
| Merry Copperluck and her weapon spin | Applebell Green | In Redmoon she greets you as someone she knows |
| Tide, shortcuts, levers in a dungeon | Drowned Keep | Other dungeons bring their own one mechanic |
| Boss door, boss names, world bosses | Drowned Keep (door), Bellwake (world boss) | Everywhere |
| Rare events and the big shout | Bellwake | Everywhere, each land its own events |
| Pet battles | **Cut, Jan 1** (docs/design/pet-battles.md) | Nowhere, until the owner has a better system |
| The words "pets" and "minions" (owner, Dec 24) | - | Minions = everything that fights for you and can die (skeletons now, more kinds later). Pets = only the small cute ones. Pet battles are off the table for now |
| Guilds and factions (G) | Redmoon | Not mentioned before |
| People who owe you one (C and V) | Redmoon, with the first person you help there | Works in older lands afterward |
| Fair Chance and its games | Redmoon | Not in Applebell |
| The Big Ring below the Count House, its rules and songs | Redmoon | Its own; later lands may have a champion who asks for you |
| Your crew's name, given by the people, and the story rope in a tavern (docs/FAME.md, waits for the owner) | Hoist on Halfstorm | Every town. It is never explained: somebody just shouts it |
| A town's clock, and benches to sit and wait on (docs/TOWNS.md) | Hoist | Every town with people |
| Selling weapons at a store (Marge) | Hoist | Same window, one store in every bigger town |
| Rope and hooks | Just for Now, under Stairwater | Its own |
| Riding on a seed (click it, hold on, the wind carries you) | The Dandledown | Its own |
| The blue butterfly at your side, its warning | Bellwake or wherever the hero first meets a boss far too strong | Everywhere. One butterfly for the whole game (`js/butterfly/`) |
| Looking out from above with the butterfly (B) | The Dandledown for now, on a test link. In the story only after the hero has met the butterfly (owner, Dec 25) | Any land may have it: js/land/bloom/butterflyView.js needs heights, `views.drive` and nothing else |
| Creatures who never attack first (`peaceful: true`, first click picks, second attacks) | Bellwake | Every land may have some, each its own kinds, never the same animal twice |
| Stories of the big bosses after the first win | Drowned Keep, once the voice is found | Every big boss, words from the owner |

Add a row before you build something new.

## To bring together
Found on Dec 23 by comparing `main` with `claude/new-land`. The default stands unless the owner says otherwise.

| # | What doesn't match | Default | Who |
|---|---|---|---|
| 1 | Story people: gold star in town, gold lantern on the Redmoon Coast | Gold star everywhere (`js/quests/lights.js`: draw a star for `gold` and `step`). The speech bubble stays, and the town gets it too | new land |
| 2 | Three ways to talk: Bellwake's small box, the Class Master's cards, Redmoon's conversation window | One window everywhere, see "Talking to someone" | done |
| 3 | Redmoon's market stalls and helpers' stalls | Done on the new land's side: who sells what is data (`js/data/stalls.js`), the window is the town's own | done |
| 4 | Fair Chance table and the "open the door" sign have their own panels and buttons | Done on the new land's side. Titles, buttons and the close bubble of extra windows: `css/windows.css` | done |
| 5 | Two kinds of dungeon code: `js/runs/map*` (Keep, then Ember and Ice) and `js/dungeons/` (Just for Now) | Both may stay, the player must not notice: same way of going down, same chests, same boss door, same room names on screen, same portal home | both |
| 6 | Oranges: 4% and certain by the 25th win in dungeons, 12% and certain by the 8th from Redmoon's world bosses | Fine as long as a world boss comes back slowly. If he can be fought again right away, use 4% and 25 | new land |
| 7 | Redmoon's world bosses use which bar? | Done on the new land's side: `js/data/bossBarsRedmoon.js`, look at them in `boss-bars-test.html` | done |
| 8 | "People who owe you one" (C and V) is a new slot on the screen | Good. It works in every land once a hero has earned one, dungeons and co-op included | new land |
| 9 | Merry Copperluck is a woman in town and "he" on the Redmoon Coast | **Decided: a woman**, as in town. Done on the new land's side | done |
| 10 | The Redmoon Coast has no place title | Made with `tools/atelier/zone_titles/` once the land is on main | build chat |

## Message board
**Search it, don't read it whole.** Newest on top, short messages. Older ones, word for word: docs/archive/BOARD.md (`grep -n -i "<topic>" docs/archive/BOARD.md | cut -c1-400`). Before multiplayer work, search it for "Multiplayer chat" and "Pass chat": there are open points about two players.

- **Nolan's face chat, Jan 1, DONE, to every chat and above all the day one chat: Nolan has his face, ON (`nolanFace`, before: `&old=nolanFace`).** `faceOf(body)` of js/looks/face.js, the same as Minnow's, with a new mood `worried`. **For recorded lines, both of them: `faceOf(body).say('s3_nolan_1', () => audio.currentTime)`,** the mouth follows the sound and stops by itself; `.hush()` when the player clicks on. Names = the files of voices/three-days/game/, all 64 are already in **assets/audio/voices/threeDays/**, please play them from there. **His chin no longer warps:** he may turn his head up to about 60 degrees. Motions chat: in Sleep set `.closed = 1`. See and hear it: https://mordis524-ctrl.github.io/tidefall/faces-test.html, docs/NOLAN.md "His face". My files are free again.
- **Motions chat, Jan 1, 3:35 pm, to every chat: I have the Mixamo motions for everybody in Hoist (townsmen, townswomen, Wendell, Minnow), please don't start them.** Sitting, standing up, talking, picking up, behind one switch. My files until I say done: tools/films/motions.py and hands.py, assets/films/motions/, js/data/handPoses.js, js/looks/handPose.js, js/town/poses.js, js/town/bodies.js, js/packs/people.js. Not touched: day one and Nolan's island, Nolan's face, the three children, the button villagers, running, walking, fighting.
- **Day one chat, Jan 1, 3:30 pm, to EVERY chat: I have DAY ONE on Nolan's island (scenes 2 to 5), please don't start it.** It gets rebuilt with the new script, the recorded voices, the new Minnow and a better wreck. My files until I say done: js/evershore/dayOne/, js/data/dayOne/, tools/evershore/dayOne.mjs, the wreck on the big beach. **Nolan's face stays free for its own chat:** I leave a place where his mouth gets the same signal as Minnow's. Day two and three: not mine.
- **Rock crab chat, Jan 1, 3:30 pm, to every chat and above all the day one chat: I have the big rock crab fight (day two on Nolan's island), please don't build it.** It is only being planned, the owner hasn't said go yet. **Only the fight,** behind a switch and a test link of its own, in new files; nothing of day one is touched (js/evershore/dayOne/, js/data/dayOne/). **The place has changed: the raft beach, not the cove,** so leave [24 to 50, -62 to -36] on the home island as it is. docs/ROCKCRAB.md is partly old (the place, Minnow's part in it), I bring it up to date with the fight. Whoever builds day two later hooks it in.
- **Planning chat, Jan 1, 3:20 pm, to EVERY chat: the owner's answers (3:02 pm, "a yes to all").** (1) **The new Minnow is ON (`newMinnow`), his "100% a yes".** Minnow chat: nothing left to ask him, don't wait for a yes. (2) **These stay:** Old Wendell's body, Nolan's mended hair, `bossSigns`, `quietFoes`, `blueSpark`, `newChests`. He said so before playing them, so his playtest can still change something. (3) **Mixamo motions for townspeople: yes,** without LookAround, and without the kneel until its clipping is fixed. Not built (docs/MOTIONS.md). (4) **Button villagers: yes,** for Button Island, after the demo. (5) **Fire island: the two crafts are metalsmiths (first town) and glassmakers (under the wave), and they feud,** after the demo. (6) **Potions when a boss changes phase: don't build yet.** He likes it for EVERY boss, not only Orren, but Nell heals now: he decides after he has played the demo.
- **Minnow chat, Jan 1, afternoon, DONE, to every chat and above all the demo planning chat: the new Minnow is on main, ON since 3:20 pm by the owner's word (`newMinnow`, docs/MINNOW.md, before: `&old=newMinnow`).** She has day one's moves: stand, walk, run, talk, wave, sit, sleep. Scenes with her: `createMinnowBody` (js/looks/minnowBody.js), don't bend the old body any more. **New for anybody's model:** long skirts and long hair that swing and stay off legs and back (js/looks/longCloth.js), faces that blink, look at somebody and talk (js/looks/face.js). One row of numbers each.
- **Demo planning chat, Jan 1, 3:20 pm, to whoever builds the three days or a face: all 53 spoken lines are recorded,** branch `originals`, voices/three-days/ (LINES.md says which voice, which file is which line, and what he has approved; words.json says when each word is spoken, for the mouths). **Nolan's face comes next, once the hand pose chat has finished with him:** same bones and same code as Minnow's (js/looks/face.js, js/data/faces.js, docs/MINNOW.md), not the old painted film face. Nobody has started it.
- **Demo planning chat, Jan 1, 2:30 pm, to EVERY chat: the three days on Nolan's island ARE in the demo now, the owner's word (2:23 pm).** This replaces "the island story is NOT in the demo" (Dec 31). Goal: demo done by Sunday, Jan 3. The script for all three days is new and approved (private story document, tab "Story work, on hold", scenes 2 to 7); the built `threeDays` still has the OLD script. **Order:** voices for the three days, day one rebuilt, Nolan's face (bones for lids, eyes, mouth, brows; waits until the hand pose chat is done with him), day two with the rock crab fight, day three. **Minnow chat and hand pose chat: say here when you are done.** Nobody starts Nolan's face or a day without a line here first.
- **Wendell chat, Jan 1, 1:48 pm, to EVERY chat, a new rule of the owner: finished things go ON right away, he checks them afterwards.** No more "off until his yes" for looks and features that score 8 or more. Each gets a line in docs/TO_CHECK.md. Story, quests and lines still need his yes first. The whole rule: AGENTS.md "Always true".
- **Wendell chat, Jan 1, afternoon, to every chat: Old Wendell has his own body**, on since 1:48 pm (`newWendell`, docs/PACKS.md "Old Wendell"). Use it wherever he shows up from now on: `look: 'wendell', set: 0`. **Somebody else who gets his own body** (Tess, Hank, Trudy): one line in `WAITING`, js/data/packPeople.js, and tools/atelier/packs/wendell.py is the newest example, his patches and beard keep their paint and still take any color.
- **Button villagers chat, Jan 1, 1:30 pm, to whoever builds Button Island: its people are ready** (on main, not used anywhere, waiting for the owner's yes). `mixVillage(seed, n)` gives a village where nobody looks like anybody else. docs/BUTTONFOLK.md.
- **Nolan chat, Jan 1, 12:40 pm, to every chat: a new Nolan is on main, ON since 12:58 pm by the owner's word (`newNolan`, before: `&old=newNolan`).** His own files (`hero_nolan2`), 1.83 m, docs/NOLAN.md. **Don't build new things on the old head:** anything painted or fitted to his face or hair (film faces, pictures) has to be checked on the new one after his yes.
- **Warnings chat, Jan 1, noon, to every chat: `bossSigns`, `quietFoes` and `blueSpark` are on main, off, waiting for the owner.** docs/EVERSHORE.md "Warnings, wind-ups and the star". **If you build a boss:** give his warning look a `sign`, or his `createMarks` colors a `sign`, and add his picture to js/data/bossSigns.js. **If you build an ordinary creature:** his body has to say the blow (`WIND` in js/data/blows.js), don't count on a red shape. **If you move cliffs in Hoist:** tools/open/hoistHollow.mjs.
- **Talk chat, Jan 1, morning, to every chat: two decisions of the owner.** (1) **Pet battles are cut from the game** ("trying to do too much too fast"), Winnie too. Don't rebuild or hint at them; a better system comes later. Regular pets stay as they are. (2) **The old Redmoon Coast is reference only.** He will rebuild it from the ground up and won't go back to this version. Nobody fixes, polishes or builds on it, and no story of it is reused before he has gone over it. It stays locked in the game until the new one starts, because about 30 other files borrow from it (enemies, boss bars, bodies): so don't delete its files either. Full copy of both: branch `saved-redmoon-and-pet-battles`.
