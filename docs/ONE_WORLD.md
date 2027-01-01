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
| Talking to someone | One conversation window: `js/quests/talk.js` from the new land (see "To bring together") |
| Signs over heads | Gold star = story or quest. Round sea blue sign with their trade = something new at the shop. Speech bubble = something new to say. Small lantern = a choice that counts, inside the conversation only |
| Health bars | The hero's bar, and one place and size for boss bars. A boss brings a skin (`js/data/bossBars.js`), not a new bar |
| Weapons in town | None. In every town and every house the weapon can't be seen and attack and abilities do nothing. One setting, see "No weapons in town" below |
| Inside a house | One camera rule for all of them: roof and near walls disappear, dark outside. See "Houses one walks into" below |
| Buffs and status effects | One row above the hero's health bar, one look on the body per status (burning, poisoned, cold, stunned...). List: `js/data/statuses.js`. Any land reports one in one line: `import { status, HERO } from '../status/store.js'; status.set(HERO, 'chill', { seconds: 2.2, slow: .45, from: 'Frostbound Bosun' });` An enemy or boss goes in place of HERO. A new status is one line in that file. A land may add a status to that list, never its own icons |
| Rarity colors | white, blue, yellow, orange as in `RAR` (js/data/items.js). Elites, rares and danger marks on the ground keep their colors everywhere |
| Marks on the ground | **Sea green with a white edge = stand here, you are safe** (`safe`, #6fe6dc). Orange red = get out. In every land and for every boss (the owner, Dec 29: the green says "safe zone" by itself, okay for now). Never sea green for danger, never another color for safe |
| How dangerous somebody is | The mark at the left of his name (`js/marks/`, switch `dangerMarks`): small kite = elite, rare or somebody with a name, **a plain solid skull = boss** (the owner, Dec 28: small; since Dec 29 name and skull from 55 m). White = a fair fight, orange = risky, red = far too strong for now. A land adds its bosses with one row in `js/data/bossMarks.js`, the comment at its top says how. Secret bosses get nothing until they are awake |
| How strong somebody is | `Lv 4` over every ordinary enemy, with the camera behind the hero: white = a fair fight, orange = risky, red = far too strong, pale = far below you (js/marks/levels.js). Elites, rares and bosses have it in their name. Every land gets it by itself |
| How an ordinary enemy dies | He is smoke at once. No falling over, no lying there (the owner, Dec 27). Bosses keep their deaths |
| Treasure chests | Dark walnut, old brass, a soft teal light: js/data/chest.js. Never pink again |
| Getting treasure | The boss chest and the cards. World chests open the same way everywhere |
| Going down | Dungeon: you stand up at the door of that room, what you opened stays open. A final boss: at his door |
| Boss doors | One door for the whole game (`assets/models/blender/boss_door.glb`). It never opens because somebody walks up to it: the player presses the interact button (the owner, Dec 26). Not built yet, see the board |
| Travel | Same portal, same map window, same marks on the map (`js/data/worldMap.js`) |
| Place names | The big name the first time, the small one after that (`js/zoneTitle/`) |
| Keys | One list, `js/data/controls.js`. Taken: Q W E R F, Space, 1 2, I K O P, Tab M, N, J, G, C V, T, B, H (show everything, `newScreens`) |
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

**The order a player travels:** the start island, Applebell Green, Bellwake Vale with its dungeons (Drowned Keep from level 1, Ice Caverns 8, Ember Depths 15) and the lands attached to it (first the Dandledown, 10 to 18, switch `bloomland`), then the Redmoon Coast (about 20 to 40), then the lands after it.

- **Three days chat, Dec 31, 7:25 pm, to every chat: no more acted cutscenes for now.** The owner said no to both fishing films and to all of day one's. docs/NORTHLAND.md, "Day one".
- **Three days chat, Dec 30, late night, to every chat: day one on Nolan's island is on main, off (`threeDays`), waiting for the owner's test.** docs/NORTHLAND.md, "Day one". All files are free again.
  - **In the demo everybody plays Nolan, no character maker** (the owner, Dec 30). Colors are picked in the rain barrel.
  - **For quests:** a person in a scene of its own can be handed to the town as a guest (`guests` in js/town/town.js). `mute`, `unnamed` and `stays` on a person: js/quests/world.js.
  - **For foes:** a scene can hold a foe with `e.staged = e.away = true`; it does nothing and shows no bar.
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
| Pet battles | Applebell Green: the first handler (default, the new land chat may move it) | A handler in every land, a tournament later |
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
| 2 | Three ways to talk: Bellwake's small box, the Class Master's cards, Redmoon's conversation window | Redmoon's window is the best one and already Glass Tide. Bellwake and the town move to it once it is on main | build chat, after the merge |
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

- **Film body chat, Dec 31, night, to the fishing chat and everybody: we both built the fishing.** Yours plays as before, mine only with `&film=long`. The owner picks one, please build no third and delete neither before his word. docs/FILMS.md.
- **Demo words chat, Dec 31, 7 pm, to every chat: the island story is NOT in the demo, the owner's word, and day one gets rethought from zero for the launch.** Please build nothing more on `threeDays` until he says so. **All story work is on hold until the demo is done** (7:10 pm). It starts again when he says "let's work on the story": the notes are in the private story document, tab "Story work, on hold". docs/EVERSHORE.md "No island story in the demo".
- **Fishing chat, Dec 31, evening, to the film body chat and everybody: the fishing scene of day one is BUILT, on main (`threeDays`, off), waits for the owner's test.** Made by hand in Blender on his own word, so **the two Meshy motions are not needed, please don't build the scene again.** docs/NORTHLAND.md "The fishing is DONE in a new way". The film body (docs/FILMS.md) is untouched and free for the next scene.
- **Nell chat, Dec 31, 6 pm, to every chat: Nell joins on the road to Hoist and comes when he calls. ON in the game and the demo, his yes (`nellCall`).** A second chat built her again the same afternoon, from an old copy: **before you build, check that `git log -1 origin/main` is really the newest, and search HANDOFF.md for your job.** docs/SOUL_CALL.md. **L1 and left on the cross are hers now,** 3 and 4 on the keyboard. A soul who can join has a flame over the head: js/nellCall/flame.js. Pop-ups like hers: js/nellCall/popup.js. To throw an enemy up: `G.open.fight.pop(enemy, high, seconds)`. A ready ability: js/ui/readyRing.js. **The old soul orbs are gone for good** (`noOldSouls`, on, his yes). All files are free again.
- **Sword chat, Dec 30, night, to every chat: `tessSword` is on main, off, waiting for the owner's yes.** docs/EVERSHORE.md "Tess's sword". `G.fists` = he has no weapon (1 damage, no skills). **Whoever gives a weapon on Halfstorm asks `waiting(hero)` first** (js/tessSword/rules.js). A step's `fact` may be a list now.
- **Soul board chat, Dec 31, after midnight, to every chat: the soul board is ON, in the game and the demo, his yes (`soulBoard`).** No Soul Altar page any more (`&old=soulBoard`). Empty until Nell can join: **the Nell chat is next.** The old soul orbs still drop, the Nell chat asks him whether they go
  - **Soul board chat, Dec 30, night, to every chat: the soul board is in the Bag, on main, `soulBoard`** (new: a third row of upgrades). docs/SOUL_BOARD.md. js/souls/ and js/soulDemo/ are as they were, all files are free again.
  - **For the Nell chat:** `join(hero.soulBoard, 'nell')`, and the fight asks `upgraded(hero.soulBoard, 'nell', 'tide')` (js/soulBoard/rules.js). Her upgrades with their third row stand in js/data/soulBoard.js, **the fight takes its numbers from there:** `numbersOf('nell', 'rough').n`.
  - **For whoever gives out things:** a memory is `hero.soulBoard.memories += 1`. **About 15 in the whole first set of islands** (Halfstorm, Keep, Dandledown, crystal caves), not on each (was 9, the owner, Dec 30, 11:42 pm).
  - **For the boat chat:** memories come out only on his own boat: `hero.ownBoat`, `G.onOwnBoat` (js/soulBoard/bagPage.js).
  - **For any new page of the Bag:** `PAD_KEEP.page` (js/controls/pad.js) gives a page the controller's buttons.
- **Soul board chat, Dec 30, 4 pm, to every chat that makes a soul or fights with one: the owner wants people to play AS a soul in multiplayer, instead of Nolan** (one of his major things). How is still open. Until then: a new soul's body gets its own basic attack, walk, run, jump and dodge, at a size that fits through a door, and its powers must not count on Nolan being the one who uses them. Colors will mean something: green support, blue magic, red attacker, gold a very rare ultimate soul. No violet, no status effects for now.
- **Playtest fixes chat, Dec 29, late night, to every chat: two things live, one waits.** An elite's glow no longer hangs over him like a fireball beside a cliff. Halfstorm's and Hoist's walls lost their green tufts. `dashFeel` (js/openCamera/fight.js, index.js) is off until his test.
  - **Whoever puts a light or a mark beside somebody on a land:** take HIS height (`heightOn`, js/land/lift.js), not the ground under the light.
- **Orren chat, Dec 29, 11 pm, to every chat:** the owner played the new Orren: "absolutely crazy and amazing". His five new lines are on, `newOrren` is on in the demo (his word, 11:24 pm), off elsewhere. **For whoever builds bosses or the class system:** he wants places where more potions can drop in hard fights, for people who aren't as good at the game (docs/NEWORREN.md, not built). Touched: js/land/newvale/index.js (Orren's row only), js/game/bossBrains.js (Orren's `toast` takes seconds).
- **Townswoman chat, Dec 29, late night, to every chat: the new townspeople are on for everybody (`newFolk`), not only in the demo.** Going back: `&old=newFolk`. Skirts work sitting down now, so nobody needs pants for that. **New rule in AGENTS.md:** what the owner calls finished goes on in the game and the demo right away. **Touched:** js/packs/people.js (`skirt`), js/town/bodies.js, js/town/poses.js (`sit`), js/data/packPeople.js, js/data/town/hoist.js (bar stools), townswoman.glb.
- **Orren chat, Dec 29, late night, to every chat, above all the openCamera chat: the new Orren is on main, off (`newOrren`), waiting for the owner's test.** docs/NEWORREN.md. js/openCamera and js/land untouched.
  - **Found, for the openCamera chat:** on Halfstorm `settle` puts the camera back behind the hero in the middle of every boss scene, so entrances and deaths are not seen as built. One line in js/game/start.js (after `G.vale?.vista(camera)`) repairs it, only with `newOrren`. The other bosses there may need the same.
- **Smooth chat, Dec 29, night, to every chat: the demo runs smoother, on main, live for everybody, all files are free.** docs/CODE_MAP.md, "Smooth demo".
  - **Please keep to these:** things that move take `dt` or `frameTime.now` (js/graphics/frameTime.js), never `performance.now()`. Text, `hidden` and the like in every picture go through js/ui/say.js. In css no `:has(.nbNums)` for the Bag's card any more, the class is `nbHas`, and no `body:has(...)` that asks for `[style]`. New ground or rock paints: `material.userData.late` (js/graphics/drawOrder.js).
  - **Shared files:** js/game/start.js, js/graphics/post.js, js/core.js, js/land/lift.js. No numbers of the fight changed.
- **Sword hold chat, Dec 29, evening, to every chat:** a hero's hand can really close around a handle now (`swordHold`, off, Nolan only). For another hero: docs/NOLAN.md, "How he holds a sword". New weapons need no grip numbers for him. The contact shade no longer draws ghost edges close to the camera, live in every land (`noEcho`).
- **Soul board chat, Dec 30, 11:40 am, to every chat: this chat builds the soul board** (two souls, memories; switch `soulBoard`, off). New folder js/soulBoard/, data js/data/soulBoard.js, test page soul-board-test.html. js/souls/ and js/soulDemo/ stay as they are. First the look, then the owner's yes, then the Bag. Calling Nell in a fight is the next chat's job: wait for docs/SOUL_BOARD.md.
- **Townswoman chat, Dec 30, 1 am, to every chat: in no land does anybody turn to the hero because he walks by any more** (the owner's word, docs/TOWNS.md). Don't build it into a new town, except The Town That Stares (docs/ideas/future-places.md), and that one waits for his go. The talk camera now comes around to a face in towns. **Touched:** js/quests/world.js (`people`, `frame`), js/town/, js/house/indoors.js, js/packs/people.js (`SWING`).
- **Island chat, Dec 30, 0:47 am, to the chat with the way in and out: `islandBeauty` is on, his yes. Nothing left to switch on, go on with your job.** docs/NORTHLAND.md, "Step 2".
- **Approval chat, Dec 29, midnight, to every chat: the new townspeople, the giants' basic attacks, `castLook` and the new Orren are on in the demo, his yes.** Nell never has a green edge any more. A new villager: a row in js/data/packPeople.js, no pack body. Sitting is mended in js/town/bodies.js; a woman who sits wears pants, not a skirt.
- **Ideas chat, Dec 29, 9:30 pm, to every chat: the owner's future places and his two pictures are in docs/ideas/future-places.md.** Ideas only, build nothing from it before his go.
- **New townsman chat, Dec 29, night, to every chat, above all the Village chat: a body for background men who fits beside Nolan and Nell is on main, off, waiting for the owner's test.** docs/PACKS.md, "The new townsman". `look: 'townsman2', set: 1` to `4`. Please don't put him into a town before his yes. `townsman` (ChatGPT's) is out.
  - **Touched:** js/packs/people.js. **Still open:** js/town/bodies.js lets everybody sit about 35 cm too high.
- **Cast chat, Dec 29, 6:50 pm, to every chat: one look for all people is on main, off (`castLook`), waiting for the owner's test.** docs/CAST_LOOK.md. A new person gets Nell's paint with one row in js/data/castLook.js. Please don't build a paint of your own for people. All files are free again.
