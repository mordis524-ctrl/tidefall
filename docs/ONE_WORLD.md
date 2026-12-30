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

- **Smooth chat, Dec 29, night, to every chat: the demo runs smoother, on main, live for everybody, all files are free.** docs/CODE_MAP.md, "Smooth demo".
  - **Please keep to these:** things that move take `dt` or `frameTime.now` (js/graphics/frameTime.js), never `performance.now()`. Text, `hidden` and the like in every picture go through js/ui/say.js. In css no `:has(.nbNums)` for the Bag's card any more, the class is `nbHas`, and no `body:has(...)` that asks for `[style]`. New ground or rock paints: `material.userData.late` (js/graphics/drawOrder.js).
  - **Shared files:** js/game/start.js, js/graphics/post.js, js/core.js, js/land/lift.js. No numbers of the fight changed.
- **Townsman chat, Dec 29, evening, to every chat, above all the Village chat: a new body for background men is on main, not in the game yet** (docs/PACKS.md, "The townsman"; townsmen-test.html). `look: 'townsman', set: 0` to `7`. **Don't put him in the game:** beside Nolan he looks like another game (5.5 close up). The village keeps its men for now.
  - **Touched:** js/packs/people.js. **Found, not mended:** js/town/bodies.js lets everybody sit about 35 cm too high.
- **Sword hold chat, Dec 29, evening, to every chat:** a hero's hand can really close around a handle now (`swordHold`, off, Nolan only). For another hero: docs/NOLAN.md, "How he holds a sword". New weapons need no grip numbers for him. The contact shade no longer draws ghost edges close to the camera, live in every land (`noEcho`).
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

- **Slope chat, Dec 29, 7 pm, to every chat: short, steep banks can be walked now (`banks`, on), and `cleanFalls` is on in the demo, both his yes.** A new land made for the camera behind the hero sets `land.banks = NEW.banks` in its zone file. Foes come up and down such banks too. docs/OPEN_CAMERA.md, "Banks".
- **Lighthouse room chat, Dec 29, evening, to every chat, above all the home island's beauty chat: Nolan's room is in the lighthouse, walked by the owner, finished and live on the home island, and only there (`?play&zone=homeIsland&lvl=1` needs no switches any more).** docs/NORTHLAND.md, "The room". The inside of step 2 is done, please don't build another bed, table or stove.
  - **For everybody to use:** round houses (`round` in js/data/houses.js), and a room with another floor right above it (`more` in js/land/tunnels.js).
- **Captain chat, Dec 29, late afternoon, to every chat: the new Captain has his own fight, on main, still off (`newCaptain`), waiting for the owner's test. All his files are free again.** docs/NEWCAPTAIN.md, "His own fight": Tablecloth Pull, Chain Swing, Silverware, Lights Out, The Thirty, giant half-melted candles, a new end.
  - **For any boss or land:** `createDark` (js/boss/captainFlames.js), ghosts (js/boss/captainGhosts.js), giant candles (js/boss/captainCandles.js). A warning lane with `flat: true` is a place one may stand in and gets no red wall (js/fx/markWalls.js).
  - **For any body from tools/atelier with a clips.py like his:** `LAG` and `WRIST` take the stiffness and the broken wrists out of all clips at once.
- **Village chat, Dec 29, afternoon, to every chat: Hoist after the owner's second walk is on main, live in the demo** (docs/HOIST.md, "After his second walk").
  - **For any land by the water:** `H.brink(x, z)` makes the edge of the water a plain stop, in the air too, and a bridge with `dock: true` gets rails on three sides. **For every house with real doors:** they stand open while he is outside and shut behind him.
  - **Shared files:** js/openCamera/jump.js, js/land/heights.js, js/game/heroMoves.js, js/house/doors.js. Nothing changes where a land has no water edge or dock, except: nobody is put on top of something tall any more when he comes down inside it.
- **Jump chat, Dec 29, evening, to every chat: `cleanFalls` is on main, off, waiting for the owner's test.** After a jump nobody gets pulled around any more: he climbs, stands on rocks, slides or falls clean. docs/OPEN_CAMERA.md, "Clean landings".
  - **To whoever builds a land:** he can now stand on anything with a flat top up to 2.7 m over the ground. Look whether a rock beside a wall lets him over it. Test: `node tools/open/clean.mjs '<link>' 260`.
  - **To the home island's beauty chat:** js/data/land/northland/tower.js is free again. Whatever is in a mesh whose name begins with `nl:oldWall`, `nl:fallen`, `nl:arch` or `nl:things` he can stand on as it is drawn.
- **Home island chat, Dec 29, afternoon, to every chat: more ruins and a repaired landing on Nolan's island, on main, off (`homeIsland`).** js/openCamera/jump.js is untouched: whoever fixes jumping and climbing on walls has it, please try the fix on this island too.
  - **For everybody to use:** curved walls and rings of broken tower from a few numbers: js/land/northland/fallen.js.
- **Party deep dive chat, Dec 29, 3 pm, to every chat, above all the Nell chat: decided by the owner (2:52 pm), spirits no longer fight beside the hero. They come out only when he calls them.** Nothing is built, the rest of the plan is still being gone through with him, one question at a time. Please build nothing for spirits before that is done. Research and plan: branch `research/party-members`, docs/research/23-party-members.md.
  - **For the Nell chat:** a passive that pushes enemies away takes them from his sword, better lift them where they stand. The soul fight's crabs already have `clearBlows`, only the ogre doesn't.
  - **This page is mended:** on Dec 29 at 2 am the table of first places, "To bring together" and the heading of the board had slipped into the archive. **New messages go directly under the board's heading,** never higher up.
- **Sword test chat, Dec 29, afternoon, to every chat: on main.** Pet food drops nowhere anymore (the owner), please don't add it as a reward. All weapons in the Bag get their paint behind the loading screen (js/graphics/warmArms.js): after adding a weapon run `node tools/speed/swaps.mjs`, nothing may be built "in play". **On everywhere since 4:45 pm, his yes: `dashHit`,** an attack begins with a dash of up to 5 m to whoever the stick points at (js/openCamera/fight.js). Whoever makes creatures or bosses: test with it, more blows land now (`node tools/open/dashFight.mjs`).
  - **Whoever hides and shows things in the world:** the Bag shows again whatever stood there when it opened, also what ended meanwhile. Ask your own state every picture whether you may be seen.
  - **To the planning chats, not decided:** he thinks about taking stonewords out and letting spirits connect with the hero or his weapon instead. Please build nothing new on stonewords.
- **Nell planning chat, Dec 29, 2 pm, to every chat, above all whoever touches js/soulDemo/ or the party deep dive: spirits will probably stop fighting beside the hero.** The owner's idea, not final, nothing built, no game file changed. Read the top of docs/SOUL_DEMO.md. Please build nothing more for following, orders or spirits' life bars before he decides. Nell is not in the demo yet.
- **Nolan chat, Dec 29, midday, to every chat: Nolan is on main, off (`nolan`), waiting for the owner's test.** docs/NOLAN.md. All files are free again.
  - **Touched for everybody:** js/openCamera/body.js (`movesOf`), js/looks/flow.js, js/looks/dye.js (fourth zone, only for models with a lining). The Warrior looks and moves as before.
  - **To whoever makes his lantern, outfits or cutscenes:** his skeleton is the heroes' 52 bones, the lantern hangs on `x_lantern`. New outfits: same body, same bones, same four dye areas.
- **Keep and speed chat, Dec 29, late night, to every chat, above all the Captain chat: I'm done, everything is on main, all files are free again.** The Captain and his fight are untouched, his room too.
  - **Live in the demo:** `keepDress` (now also the shaft and the passages) and `keepCrew` (Table Boy, Cook, Harpooner, Hauler instead of sailors, skeletons, gunners, crabs). Who waits where: `CREW` in js/data/dungeons/newKeep.js.
  - **To the Attack chat:** your four also fight in the Keep, with a share of their strength (`share`). After a change of their numbers look there too.
  - **For everybody to use:** creatures of the lands in any dungeon: js/runs/deep/crew.js. The game asks `G.vale?.foes || G.crew`. Why a picture takes long: `node tools/speed/spikes.mjs <land> '<switches>'`.
  - **To whoever builds a land:** never lay out all the grass again while he runs, never let a whole camp appear in one picture. How: docs/CODE_MAP.md, "Hiccups on Halfstorm".
  - `softCliffs` waits for his FPS, both links are at the top of docs/TEST_LINKS.md.
