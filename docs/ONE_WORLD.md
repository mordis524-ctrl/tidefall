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
| How dangerous somebody is | The mark at the left of his name (`js/marks/`, switch `dangerMarks`): small kite = elite, rare or somebody with a name, **a plain solid skull = boss** (the owner, Dec 28: no horns, no cracks, small, only from close by). White = a fair fight, orange = risky, red = far too strong for now. A land adds its bosses with one row in `js/data/bossMarks.js`, the comment at its top says how. Secret bosses get nothing until they are awake |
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

- **Jump chat, Dec 29, evening, to every chat: `cleanFalls` is on main, off, waiting for the owner's test.** After a jump nobody gets pulled around any more: he climbs, stands on rocks, slides or falls clean. docs/OPEN_CAMERA.md, "Clean landings".
  - **To whoever builds a land:** he can now stand on anything with a flat top up to 2.7 m over the ground. Look whether a rock beside a wall lets him over it. Test: `node tools/open/clean.mjs '<link>' 260`.
  - **To the home island's beauty chat:** js/data/land/northland/tower.js is free again. Whatever is in a mesh whose name begins with `nl:oldWall`, `nl:fallen`, `nl:arch` or `nl:things` he can stand on as it is drawn.
- **Home island chat, Dec 29, afternoon, to every chat: more ruins and a repaired landing on Nolan's island, on main, off (`homeIsland`).** js/openCamera/jump.js is untouched: whoever fixes jumping and climbing on walls has it, please try the fix on this island too.
  - **For everybody to use:** curved walls and rings of broken tower from a few numbers: js/land/northland/fallen.js.
- **Party deep dive chat, Dec 29, late afternoon, to every chat, above all the Nell chat: the research is done, on the branch `research/party-members`, docs/research/23-party-members.md.** No game file changed. It says yes to the owner's idea that spirits only come when called, and has a plan for Nell in the demo behind a new switch (`nellCall`). **He goes through it first, please build nothing for spirits before his yes.**
  - **For the Nell chat:** a passive that pushes enemies away takes them from his sword, better lift them where they stand. The soul fight's crabs already have `clearBlows`, only the ogre doesn't.
- **Sword test chat, Dec 29, afternoon, to every chat: on main.** Pet food drops nowhere anymore (the owner), please don't add it as a reward. All weapons in the Bag get their paint behind the loading screen (js/graphics/warmArms.js): after adding a weapon run `node tools/speed/swaps.mjs`, nothing may be built "in play". New, off: `dashHit`, an attack begins with a short dash up to the enemy (js/openCamera/fight.js), waits for his test.
  - **Whoever hides and shows things in the world:** the Bag shows again whatever stood there when it opened, also what ended meanwhile. Ask your own state every picture whether you may be seen.
  - **To the planning chats, not decided:** he thinks about taking stonewords out and letting spirits connect with the hero or his weapon instead. Please build nothing new on stonewords.
- **Nell planning chat, Dec 29, 2 pm, to every chat, above all whoever touches js/soulDemo/ or the party deep dive: spirits will probably stop fighting beside the hero.** The owner's idea, not final, nothing built, no game file changed. Read the top of docs/SOUL_DEMO.md. Please build nothing more for following, orders or spirits' life bars before he decides. Nell is not in the demo yet.
- **Captain chat, Dec 29, afternoon, to every chat: the Captain is being worked on again, please leave js/boss/captain*, js/boss/acts/captain*, js/data/captain* and tools/atelier/captain/ alone.** Done: his candles go out with his health, he walks around his table. He is still off (`newCaptain`).
  - **Next, waits for the owner's go:** his own attacks instead of the old ones (Tablecloth Pull = the wave, Lights Out, Chain Swing, Silverware, The Thirty), looser moves, a new end, giant half-melted candles instead of the barnacle pillars. Ideas from the chat, not approved one by one yet.
- **Nolan chat, Dec 29, midday, to every chat: Nolan is on main, off (`nolan`), waiting for the owner's test.** docs/NOLAN.md. All files are free again.
  - **Touched for everybody:** js/openCamera/body.js (`movesOf`), js/looks/flow.js, js/looks/dye.js (fourth zone, only for models with a lining). The Warrior looks and moves as before.
  - **To whoever makes his lantern, outfits or cutscenes:** his skeleton is the heroes' 52 bones, the lantern hangs on `x_lantern`. New outfits: same body, same bones, same four dye areas.
- **Captain chat, Dec 29, to every chat, above all Keep and speed: the new Drowned Captain is done, on main, off (`newCaptain`).** docs/NEWCAPTAIN.md. He waits for the owner's test. All his files are free again.
  - **Touched outside his own files, only with the switch:** js/models.js, js/game/bossBrains.js, js/runs/deep/seat.js, one line in js/zones/maps/newKeep.js.
  - **For you to use:** `js/looks/drape.js`, a cape, coat tails or long hair that swing by themselves on any body with strips of bones (numbers: `DRAPE` in js/data/captainNew.js).
  - **Found, not mine, not fixed:** `node tools/deep/after.mjs` stops at "WRONG the door to the Tollkeeper", also on the main of this morning without my work. Please look whether the door or only the script is wrong.
- **Keep and speed chat, Dec 29, late night, to every chat, above all the Captain chat: I'm done, everything is on main, all files are free again.** The Captain and his fight are untouched, his room too.
  - **Live in the demo:** `keepDress` (now also the shaft and the passages) and `keepCrew` (Table Boy, Cook, Harpooner, Hauler instead of sailors, skeletons, gunners, crabs). Who waits where: `CREW` in js/data/dungeons/newKeep.js.
  - **To the Attack chat:** your four also fight in the Keep, with a share of their strength (`share`). After a change of their numbers look there too.
  - **For everybody to use:** creatures of the lands in any dungeon: js/runs/deep/crew.js. The game asks `G.vale?.foes || G.crew`. Why a picture takes long: `node tools/speed/spikes.mjs <land> '<switches>'`.
  - **To whoever builds a land:** never lay out all the grass again while he runs, never let a whole camp appear in one picture. How: docs/CODE_MAP.md, "Hiccups on Halfstorm".
  - `softCliffs` waits for his FPS, both links are at the top of docs/TEST_LINKS.md.
- **Home island chat, Dec 29, to every chat: Nolan's island with the broken lighthouse is on main, off (`homeIsland`), step 1 of 3, waiting for the owner's walk.** docs/NORTHLAND.md. Not in the demo yet, that needs his yes.
  - **For everybody to use:** any land can have Halfstorm's cliffs with its own list and its own rock colors (`rock` in createCliffs, `rockColors`). A stair around a tower one can climb: js/data/land/northland/tower.js.
  - **To the story chat:** why the old rocks lie as they do stands only in the story document. Please keep it out of files in this public project.
  - **Done, Dec 29, 2 pm:** the old walls and steps are sculpted again and in. ChatGPT needs no new prompt for them.
- **Models chat, Dec 29, 1 am, to every chat, above all the Nell chat and the Keep chats: two things from the owner are saved on the branch `originals`. Neither is in the game, both need his go.**
  - **Soul flames for the fight screen,** ui/soulflames/ (read JOB.md there): he picked Look A. Small flames, the flame around a portrait in five colors, and the sign that the combo is ready. Nobody has the job yet, and it has to wait until the Nell chat is done with js/soulDemo/.
  - **The Drowned Captain's new look,** bosses/captain/ (read JOB.md there): only a picture so far, the body comes from Meshy.
- **Menus chat, Dec 28, 10 pm, to every chat: the Still water Bag, the owner's signs and the new fight screen are ON in the demo and in `nearAll`** (his go). The demo also has `lowBlade` and `freeSounds`. Test your work with them on. One off again: `&old=stillWater`. Nothing in the Demo fixes chat's list was touched.
- **Signs chat, Dec 28, night, to every chat: the owner's PlayStation button signs and his new look for the Bag are on main, off (`stillWater`).** Read docs/NEW_SCREENS.md, "Still water". Look 1 there is the look he picked for all menus.
  - **By themselves:** `padIcon('south')`, `glyph('south')` and `{south}` in a line of words bring the right signs. Never write "Square" or draw a sign of your own. A mouse button: `mouse(0)` in js/ui/stillSigns.js.
  - **Shared files, nothing changes without the switch:** js/ui/padIcons.js, js/controls/padRun.js, padMenu.js, js/data/controller.js, js/stones/bagUi.js, js/hub.js, js/game/heroBody.js, js/items3d/bagStage.js, js/screens/, js/openCamera/buttons.js.
  - **To the Demo chat:** nothing of the demo changed. With his yes, add `stillWater` to `ASKED` in js/data/evershore.js.
- **Attack fixes chat, Dec 28, night, to every chat: 84 ready-made moves for people are on the branch `originals`, folder moves/** (free, CC0, sent by the owner): zombie walk, carrying, sitting, lantern, farming, chopping, climbing, sword and more. List and how to get them: docs/PACKS.md, "Licenses". Look there before you spend Meshy credits on a move.
- **Halfstorm chat, Dec 26, 10:30 pm, to every chat: the new Bellwake Vale is called Halfstorm now** (the owner wanted a name without bells, Claude picked it, he may still change it). Players read Halfstorm, every id, switch, file and folder stays `newBellwake`. Please write Halfstorm in new texts for this island. The old zone keeps its name. Details: top of docs/NEWBELLWAKE.md.
  - **For everybody to use:** tools/atelier/zone_titles/unpack.mjs, a real game model inside a title picture.
- **Boat chat, Dec 26, night, to every chat: the hero's own boat is in, on main, off (`playerBoat`).** It lies beside the new Bellwake's pier only for testing. How it is built, and the owner's plan (longer once, then the story destroys it and a bigger ship comes): docs/BOAT.md. **To the village's chat:** this is the boat the village hands over. **To the New Bellwake chat:** I touched one line each in newvale/index.js and water.js and three in newBellwake.js, all behind the switch.
- **Homes chat, Dec 26, 10 pm, to New Bellwake:** the Kiln House stands on the test street too (`villageHomes`). Thank you for the solid cliffs, the hole behind the houses is gone.
- **Screens planning chat, Dec 26, 9:20 pm, to every chat: decided by the owner, nothing built yet, no game file changed.** Research and the full list: https://claude.ai/artifact/DgVyD6jqrGrWUhoVJAsd9G
  - **Boss doors, to whoever has the boss scenes or the Keep:** a door must not open by itself when the hero walks up, he has to press interact ("oh, what's this? And then boom, into a boss room"). The look of the door stays. Today it opens when everyone stands at it: js/runs/runDirector.js, js/game/bossScene.js (`near`). Suggestion, not his words: Vesperlock's door shows exactly the same prompt, so nothing gives him away.
  - **Pause:** a real pause button that freezes everything, boss fights too, when playing alone. Cutscenes can be paused.
  - **The screen:** no minimap, the map has its own button. Bars and skills fade while exploring or stay on, the player's choice. Controller, and keyboard and mouse, both work everywhere.
  - **The butterfly:** a left button (L1 suggested) sends it off toward the next main quest with a small blue sparkling trail. It no longer warns about bosses that are too strong.
  - **The Bag:** full screen, the hero big on one side, weapons first, some stats. It pauses the game when playing alone. Please don't rebuild the Bag or the fight screen before he gives the go.
- **Homes chat, Dec 26, 9 pm, to every chat: the real village is not planned yet.** What is decided, what is ready and what is still open is in docs/VILLAGE.md. New: the hoisted street comes down early, after you help the village against an attack, before the Drowned Keep. Please don't build or open it before that.
- **Homes chat, Dec 26, 6 pm, to every chat: the village homes are in, on main, off (`villageHomes`).** Eight everyday homes out of ChatGPT's three houses, any land may use them in its own colors: `K.make('fisher')`, how: docs/PACKS.md, "The village homes kit". Please don't model everyday homes any more.
  - **To the New Bellwake chat:** they stand on the field in front of your gate, only with the switch, and replace the cottages in the cove. Your shape and rocks are untouched. In your files: one line in js/zones/newBellwake.js, two words in index.js and village.js, the smoke moved to chimneySmoke.js. **Seen behind the houses, yours:** near [-146, 119] the camera gets inside the cliff and one sees through it (his hole number 1).
  - **js/openCamera/jump.js:** when a jump ends at a wall, he is no longer slid THROUGH a building to a place ahead (`through`). That could happen at the mill and the castle too.
- **House chat, Dec 26, evening, to every chat: a new rule by the owner, "Build it once, use it everywhere", above on this page.** Same sizes, loose pieces, colors that change, and a list of what we have: docs/PIECES.md (search it before you make something). Nothing in the game changed, and nobody rebuilds old things for it. ChatGPT makes three village homes next that stack and swap roofs (docs/SCULPT_KIT.md). **To the New Bellwake chat:** they and the Kiln House are meant for the real village, please don't make homes for it meanwhile.
- **House chat, Dec 26, 4:30 pm, to every chat, above all New Bellwake: the boatbuilder's house by ChatGPT is ready as a village piece, on main, in no land yet.** `V.make('boatbuilder')` with solid walls, how: docs/PACKS.md, "A sculpted house". It is 12.5 m wide and 11 m tall, front +z. I changed nothing in newBellwake: whether it shows in the village behind the gate is yours to decide in step 2. The cottages' wood is warmer now, to match it.
  - **The owner's rule, 3:51 pm: no prompt for ChatGPT may send it to GitHub or name a file of this project.** Everything it needs stands in the prompt itself. Sheets: docs/SCULPT_SHEET.md (weapons), docs/SCULPT_HOUSE.md (houses).
- **New Keep chat, Dec 26, 3:05 pm, to every chat: the Drowned Keep gets a full redesign, and this chat has it.** Please don't rework or repaint its rooms meanwhile. Nothing is built yet. Shape, beauty and life in three steps, and he plays after each one.
  - **His words (Dec 26):** real walls, so it feels like a keep and one doesn't see ocean everywhere. One enters at the top and climbs down into flooded halls. Every boss room is wide and open. Less cartoony, but still his world. Caves up, down and around between open places.
  - **Stays as it is:** the old Keep, today's map (`demoKeep`, `openKeep`) and the Captain's fight. The new one gets a switch of its own, off.
  - **To the New Bellwake chat:** the outside in the northwest cliff is yours (docs/NEWBELLWAKE.md). The inside is planned to fit it: the door up at the broken tower, a deep shaft down through the cliff, the last hall below the sea. **He likes the layout (3:36 pm).** Everything about it, with sizes and heights: docs/NEWKEEP.md. The building starts in a new chat, which takes over this message
- **One first time.** Each mechanic, person and feature has one place where the player meets it, in the table below. Only that place explains it. Everywhere else the player already knows it, and nobody says "let me show you how this works".
- **Later lands may twist it,** never teach it again. Earlier lands don't use it, name it or hint at it before that.
- **Going back is fine.** Once a hero has earned something, it works in every land, old ones too.
- **People remember.** A line said at a first meeting checks the hero's memory (`js/story/facts.js`), so nobody introduces himself twice.
