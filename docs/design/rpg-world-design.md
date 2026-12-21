# Tidefall: world, choices and replay design notes

Research doc for the owner. Read-only research; nothing in the game was changed.
Ratings are 1 to 10. For Cost, 10 means cheap to build.

## Short summary

- **Random dungeons: shuffle hand-made rooms, do not generate rooms from scratch.** This keeps the 9/10 look and fits the run system almost as it is. Best first job.
- **The run code needs only one new small file** (a "room picker") in front of `runLayout.js`. The layout code already takes any list of rooms.
- **Open world: yes, it works in a browser**, because the overhead camera only sees about 40 to 60 metres. Load the world in square chunks around the hero and unload the rest.
- **Start with one open zone about 400 to 600 metres across.** Bigger is possible later; the real limit is how much good-looking content exists, not the browser.
- **Waypoints that unlock on foot fit well.** Suggested look: small lighthouses that light up when you reach them, matching the title screen.
- **Map that grows: cheap and high value.** A fog map that clears as you walk, with secret spots that show no icon until found.
- **From BG3 / Fable / Mass Effect, take three things soon:** the town reacting to your deeds, pet bond (approval, but for pets), and NPC favor quests.
- **Take later, with the storyline:** one big choice per zone that visibly changes that zone, and a small dialogue box system.
- **Skip:** human companions with romance, dice checks, a full morality meter that locks power.
- **Casino: fine with in-game tokens only, but use made-up fantasy games**, not slots, roulette or poker. Real-looking casino games can push age ratings up in some countries.
- **PSO-style endgame: more difficulty tiers, rare enemy variants, a special rare-drop sound, and pets raised by feeding.** Tidefall already has most of the pieces.
- **Order:** 1) shuffled rooms, 2) open zone with chunks, map and waypoints, 3) endgame stickiness and pet raising, 4) town reactions and favor quests, 5) storyline, casino, co-op.

---

## 1. What to borrow from Baldur's Gate 3, Fable and Mass Effect

Those three games are slow, talk-heavy RPGs. Tidefall is a fast horde fighter. So the rule is: **borrow the feeling that the world notices you, not the hours of talking.** Choices should be few, big, and visible.

### Ratings table

| # | Idea | From | Fun | Fit | Cost | Verdict |
|---|------|------|-----|-----|------|---------|
| 1 | Town reacts to your deeds | Fable | 7 | 9 | 8 | Do soon |
| 2 | Pet bond (approval for pets) | BG3 | 8 | 10 | 6 | Do soon |
| 3 | NPC favor quests that unlock a service | Mass Effect | 8 | 9 | 6 | Do soon |
| 4 | Town grows as you rescue people | Fable | 8 | 9 | 5 | Later |
| 5 | One big choice per zone, seen in the world | BG3 | 9 | 7 | 4 | Later (with story) |
| 6 | Short dialogue boxes with 2 or 3 answers | Mass Effect | 6 | 7 | 6 | Later (with story) |
| 7 | Your look changes with your deeds | Fable | 8 | 8 | 7 | Later |
| 8 | Two-sided reputation meter | Mass Effect | 6 | 6 | 6 | Later, small version only |
| 9 | Camp scenes after a boss | BG3 | 6 | 8 | 7 | Later |
| 10 | Human companions with approval and romance | BG3, ME | 7 | 3 | 2 | Skip |
| 11 | Dice rolls and skill checks in talk | BG3 | 5 | 2 | 4 | Skip |

### The ideas, one by one

**1. Town reacts to your deeds (Fable).** In Fable, villagers cheer or run away depending on what you have done. In Tidefall: after you beat the Drowned Captain, people in Applebell Green greet you by a title, a banner of the Captain's flag hangs in the square, and children play "hero and captain". Each boss adds one visible change. This is cheap because it is only a few kit pieces and text lines switched on by the "boss beaten" save data that already exists.

**2. Pet bond (BG3 approval).** In BG3, each companion likes or dislikes what you do, and a high score opens new scenes. Tidefall should not copy this for people. It should use it for pets, since pets are raised and fed, not leveled by fighting. Feeding a pet its favorite food, bringing it along and petting it in town raise a Bond score. Bond levels unlock a new trick, a new look, and at the top an evolution. This is the owner's pet plan with a clear number on it.

**3. NPC favor quests (Mass Effect loyalty missions).** In Mass Effect 2, each crew member has one personal mission, and doing it unlocks a power. In Tidefall: each town NPC has one favor. The Stonecutter asks for a rare stone from Ice Caverns; doing it unlocks a new stoneword recipe. The Spirit Medium asks for a certain soul; doing it adds a Soul Altar slot. One quest per NPC, each ending in a permanent upgrade.

**4. Town grows (Fable).** Fable lets you buy and improve buildings. In Tidefall: rescued NPCs found in zones move to Applebell and open a new stall. The town visibly fills up. Costs more because each new NPC needs a model and a service.

**5. One big choice per zone (BG3).** BG3 is loved because choices change what you see later. Tidefall cannot afford hundreds of branches, so do **one per zone**. Example: when the Drowned Captain falls, lay his crew to rest or bind them. Rest: the Keep becomes calmer, a ghost sailor sells sea goods in town. Bind: the Keep gets a harder remix with better drops, and you get a ghost minion. Both sides give a reward of equal worth, just different.

**6. Short dialogue boxes (Mass Effect).** Mass Effect's dialogue wheel gives short answers with a clear tone. Tidefall version: a storybook-style text box, at most 2 or 3 answers, no voice acting. Store the lines in a data file so story can be added without new code.

**7. Looks change with deeds (Fable).** Old Fable games grew a halo or horns on the hero. Tidefall already has auras in the Wardrobe. Deeds could unlock auras: a soft gold glow for laying souls to rest, a dark tide mist for binding them. The player chooses to wear it, so nobody gets a look they dislike.

**8. Reputation meter (Mass Effect paragon/renegade).** Mass Effect tracks two scores, and high scores unlock special answers. The weak point is well known: players stop choosing freely and just pick one side every time to fill the bar. If Tidefall uses a meter, keep it cosmetic (titles, auras, NPC lines), never player power.

**9. Camp (BG3).** BG3's camp is where companions talk at night. Applebell Green is already the camp. A cheap version: after each new boss kill, the next town visit is an evening scene with lanterns lit and one new line from each NPC.

**10 and 11. Skip.** Human companions with romance need huge amounts of writing, and they clash with 2 to 4 player co-op (whose companion is it?). Dice checks slow down a fast game.

**Co-op note.** For any world choice, the simple rule is: the host's world decides, and each player keeps their own pet bond and favors.

---

## 2. A world map that grows as you explore

**How it works.** Lay an invisible grid over each zone, one square about every 8 metres. When the hero walks near a square, mark it as seen. The map screen draws the zone picture with dark fog on top and cuts holes in the fog for seen squares. This is called "fog of war".

**What is saved.** One on/off flag per square, per hero. A 600 metre zone is about 5,600 squares, which is under 1 kilobyte. Very small.

**Layers of the map.**

| Layer | Shows up when | Example |
|-------|---------------|---------|
| Ground | You walk near it | Paths, shore, forest |
| Landmarks | You see them | Lighthouse waypoints, dungeon doors, town |
| Rumors | An NPC tells you | A soft circle with a question mark, no exact spot |
| Secrets | Only after you find them | A cave behind a waterfall, a butterfly grove |

**Secrets stay secret.** A secret spot has no icon, no gap in the fog shape, and no counter until it is found. After you find the first one in a zone, a small "Secrets: 1 of ?" line can appear. The "?" keeps the total hidden, which keeps people guessing. The blue butterfly can be a hint: follow it and it leads toward the nearest unfound secret, then vanishes.

**World map.** Above the zone maps, one painted storybook page of the whole land. Each zone is a blank sketch until you reach it on foot, then it "inks in" with color. This matches the storybook menu art already in the game.

**Ratings:** Fun 8, Fit 9, Cost 7. Do with the open zone.

---

## 3. Open world zone and how it connects

### Connecting zones

The owner's idea (waypoints unlock only after you reach a place on foot, as in Diablo 2) is a good fit.

- The open zone sits between town and the dungeons. Dungeon doors (Drowned Keep, Ice Caverns, Ember Depths) are places in the open world.
- **The first trip is always on foot.** When you reach a dungeon door or a landmark, its waypoint lights up.
- After that, the travel screen in town lists every lit waypoint.
- Suggested look: a small lighthouse or lantern tower. Unlit and dark when you arrive, then the lamp turns on with a beam sweep. It reuses the lighthouse idea from the title screen.
- Inside the open world: roaming packs, small events, secrets, and the world boss. Dungeons stay as separate loads (a short fade), so the run system does not change.

### Why a browser can do this

The overhead camera is the big advantage. The player only ever sees a patch of ground around the hero. So the game never has to draw the whole zone, only what is near.

### How to stream it (Three.js techniques)

| Technique | What it means | How to use it in Tidefall |
|-----------|---------------|---------------------------|
| Chunks | Cut the zone into square tiles | 64 x 64 metre chunks. Keep the 3 x 3 chunks around the hero built (5 x 5 on strong machines). |
| Chunk files | Each chunk is its own small data file | Same format as today's zone files (a list of kit pieces), one file per chunk, fetched when needed. |
| Ground from a formula | Height is computed, not downloaded | Zones already have a ground `shape` function. Each chunk builds its ground mesh from it. |
| Instancing | Draw many copies of one model in one go | One `InstancedMesh` per prop type per chunk: trees, rocks, grass clumps, lanterns. A thousand copies of one model with two materials can be just two draw calls. |
| Merging | Glue many one-off static pieces into one mesh | Walls, ruins and floor trims in a chunk become one merged mesh. |
| LOD (level of detail) | Use a simpler model when far away | Mostly not needed with an overhead camera. Use it only for tall things seen far off (lighthouse, mountains): a flat picture stands in at distance. |
| Fog and draw distance | Hide the edge of what is loaded | Dusk-colored fog that starts near the screen edge and is solid at about 90 metres, so chunks appear inside the haze and never pop in. |
| Unloading | Free memory when you walk away | When a chunk leaves the 5 x 5 area, remove it and call `dispose()` on its geometry. Shared materials and textures stay loaded. |
| Spread the work | Do not build a chunk in one frame | Build a chunk over several frames (a few pieces per frame) so there is no stutter. |
| Enemies per chunk | Only run nearby enemies | Enemy packs are stored per chunk and only think and move in built chunks. Cleared packs are remembered for a while. |

### Realistic limits

These are working targets from general Three.js practice, not measured on Tidefall. They should be tested on the owner's own machine and one weak laptop.

| Thing | Safe target | Why |
|-------|-------------|-----|
| Draw calls per frame (separate "draw this" orders to the graphics card) | Under about 300 | Each one costs time. Note: the cel-shading outline can double the count for outlined objects. |
| Triangles on screen | About 1 to 1.5 million | Three.js forum regulars put the comfortable area near 3 million on good hardware; laptops need less. |
| Grass | Clumps on flat cards, not single blades | Single 20-triangle blades by the million are far over budget. |
| Chunks built at once | 9 to 25 | 3 x 3 to 5 x 5 around the hero. |
| Enemies awake | About 60 to 100 | Same as a busy horde room today. |
| Zone size, first version | 400 to 600 metres across | Roughly 40 to 90 chunks. About a minute and a half to run across, 30 to 45 minutes to explore with fights. |
| Zone size, upper end | 1 to 2 kilometres across | Works with chunks, but needs hundreds of chunk files and a lot of art. |

**The honest limit is content, not the browser.** A huge empty field is worse than a small dense one. Rule of thumb: something worth looking at every 10 seconds of walking, something worth doing every 30.

**Co-op note.** With 2 to 4 players the server must know which chunks are awake for each player. Keeping chunk rules (enemy packs, cleared state) separate from drawing, as AGENTS.md already asks, makes this possible later.

**Ratings:** Fun 9, Fit 8, Cost 4. ChatGPT's prototype tonight will show how much of this already works.

---

## 4. Random dungeons

### The two ways

| Way | What it is | Used by | Good | Bad |
|-----|-----------|---------|------|-----|
| Fully procedural | Code invents the room shapes and contents | Classic roguelikes, some Diablo outdoor areas | Endless variety, no room art needed | Often looks bland or broken; hard to reach a 9/10 look |
| Shuffled hand-made rooms | People build the rooms; code picks which ones and in what order | Hades, Spelunky (room templates on a grid), Diablo dungeons (hand-made tiles), PoE maps (fixed tilesets with random layout and modifiers) | Every room looks and plays as designed; still fresh each run | Needs a decent pool, or players memorize it |

Hades is the clearest model: its rooms are hand-designed and then recombined on each run, with smaller rooms early in an area and larger ones later.

### Recommendation: shuffled hand-made rooms

Reasons:

1. **The look bar.** Tidefall's rooms are already authored with names, decor and enemy mixes ("The Split Forge"). Fully procedural rooms would lose that.
2. **The code is already shaped for it.** A room in `js/data/runs.js` is a self-contained block, and its decor positions are relative to the room's centre. So a room can sit anywhere in the chain.
3. **It is cheap.** Mostly new room data, very little new code.

**Ratings:** Fun 9, Fit 10, Cost 8. Do soon.

### How the run system extends (concrete)

Today: `RUNS.emberDepths.rooms` is a fixed list. `layoutRun(run)` reads `run.rooms` and chains them back from the boss door.

Proposed:

1. **Add a room pool per run** in `js/data/runs.js`: `pool: { fight: [...], horde: [...], elite: [...], treasure: [...] }`. Today's rooms become the first pool entries.
2. **Add a plan**: the slot order, for example `plan: ['fight', 'fight', 'fight or horde', 'elite', 'treasure', 'boss']`. This keeps the owner's rule of 3 to 5 rooms, then elite, treasure, boss.
3. **Add one new file, `js/runs/runPicker.js`.** Given a run and a seed (a number that makes the random picks repeatable), it picks one room per slot from the pool with no repeats, and returns a normal run with a plain `rooms` list.
4. **`layoutRun` stays the same.** It gets the picked list. Two small changes: use the run seed for the lumpy floor edges (today it is tied to room position), and let the picker choose each room's `swing` (turn angle) from a range.
5. **Overlap check.** Random turns can make rooms cross. The picker lays the run out, tests for overlap with the `inPoly` and `polyEdgeDist` helpers that `runLayout.js` already exports, and re-rolls the swings if needed.
6. **Difficulty comes from the slot, not the room.** Room `level` is set by its place in the plan, so any room works early or late. Enemy counts scale the same way.
7. **Walls and walkable ground follow for free.** The level-wall system already fences whatever floors the layout returns.
8. **Test hooks.** `?seed=123` to replay an exact layout; the current `?room=3` keeps working.

**Pool size.** Start with 8 to 10 fight rooms, 3 elite rooms and 2 treasure rooms per zone. One design guide suggests about 30 rooms per area before players stop noticing repeats, so grow toward that over time. Hand-made boss arenas stay fixed.

**Good add-ons later.**

- **Reward doors (Hades).** After a room, two gates show what the next room pays: Tidestones or gold or a soul. This is a real choice every minute and needs only a fork in the plan.
- **Secret rooms (Spelunky).** A small chance of an extra room behind a cracked wall. The blue butterfly can hint at it.
- **Shared seed for co-op.** All players get the same seed, so everyone sees the same dungeon.
- **Open world stays fixed.** Random inside dungeons, hand-made outside. The owner's instinct here matches Diablo.

---

## 5. Future ideas to file

### In-game casino

**Idea.** A lantern-lit game hall in or near Applebell, run by the Gambler. Tokens only, earned by playing. No real money, ever.

**Age rating risk (important if Steam or consoles ever happen).**

- Europe (PEGI): since 2020, new games that teach or glamorise real-world gambling get an 18 rating. The poker-themed game Balatro, which uses no real money, was first rated 18 and only dropped to 12 after an appeal.
- Australia: since 22 September 2024, games with simulated gambling, including casino-style games, are restricted to adults (R 18+).
- USA (ESRB): "Simulated Gambling" is a content label for gambling without real money. It is separate from "Real Gambling", which goes with Adults Only.
- Steam: I could not confirm Steam's exact current rules. Check them before a Steam release.

**How to keep it safe, fun and fair.**

| Do | Why |
|----|-----|
| Invent fantasy games: crab races, a shell-and-pearl guessing game, a lantern-fishing game, pet contests | Rating boards react to real casino games (slots, roulette, poker, blackjack). Made-up games read as mini-games. |
| Add some skill to each game | Pure luck feels like gambling; timing or memory feels like play. |
| Tokens only from playing; no way to buy them, no way to cash out | Keeps the hard "no real money" rule. |
| Show the odds | Fair and honest. |
| Prizes are mostly looks: auras, dyes, pet hats, town decorations | Nobody feels forced to gamble for power. |
| A "bad luck" guard: after many losses the next prize is guaranteed | Stops long unlucky streaks. |
| A daily token limit | Keeps it a side activity. |

**Ratings:** Fun 8, Fit 7, Cost 6. Later.

### Phantasy Star Online style endgame

**What made PSO sticky.**

- **Short repeatable runs from a hub.** Clear an area, return to the ship, sell, bank, go again.
- **Difficulty tiers.** The same areas again on harder settings, up to Ultimate.
- **Rare enemies and rare drops.** Harder tiers raise the chance of rare enemy variants (different color) and rare weapons, and the rare-drop sound became famous.
- **The Mag.** A small pet that gives stats and evolves depending on what you feed it.
- **Friends in a lobby.** Meet, show off gear, go out in a group of four.
- (From my own knowledge, not confirmed in tonight's sources: each character had a "Section ID" that changed which rare items could drop for them, which made trading and grouping matter.)

**What fits Tidefall.**

| PSO thing | Tidefall version | State today |
|-----------|------------------|-------------|
| Hub and short runs | Applebell and 3 to 5 room runs | Already there |
| Difficulty tiers | Normal and Hard, add Very Hard and Ultimate after level 40 | Half there |
| Rare enemy variants | A rare golden or blue-glow version of any enemy, with its own drop | New, cheap |
| Rare-drop sound and look | One special chime and a colored light beam, used only for the top tier | New, very cheap |
| Mag | Pets raised by feeding, evolving by what they eat | Planned already |
| Section ID | A "Tide Sign" picked at hero creation that tilts which stonewords drop | New, for co-op era |
| Lobby | Applebell as the meeting place in co-op | Later |
| Weapon hunting | Named weapons per boss per tier, tracked in a collection book | Partly there (Last Watch) |

**Ratings:** Fun 9, Fit 9, Cost 6. Start the cheap parts soon.

---

## 6. Suggested order

| Step | Build | Why now |
|------|-------|---------|
| 1 | **Shuffled-room runs.** Room picker, pools for the three zones, seed test link. Then reward doors. | Small code, big replay value, all gameplay. |
| 2 | **Open zone version 1.** Review ChatGPT's prototype first. Then chunk loading, fog, lighthouse waypoints, dungeon doors in the world, the fog map with secrets. | Gives the game its world and joins the zones. |
| 3 | **Endgame stickiness.** More tiers, rare variants, rare-drop sound, pet raising with Bond. | Reasons to keep playing after level 40. |
| 4 | **The world notices you.** Town reactions per boss, NPC favor quests, small dialogue box system. | Cheap groundwork the story will stand on. |
| 5 | **Storyline.** One big choice per zone, rescued NPCs filling the town, evening camp scenes. | Slots onto steps 2 and 4 with little new code. |
| 6 | **Extras.** Casino hall, secret levels, surprise boss, then co-op. | Best once the core loop is deep. |

Storyline note: steps 1 to 3 need no story at all. Step 4 builds the tools (dialogue, favors, town changes), so when the owner is ready to write the story it is mostly writing, not coding.

---

## Sources

- Kotaku, "Hades' level design is less random than it seems": https://kotaku.com/hades-level-design-is-less-random-than-it-seems-1845254545
- Game Mechanics notes, "Tile-shuffled world" (pros, cons, pool size): https://saschb2b.github.io/game-mechanics/concepts/tile-shuffled-world
- Three.js forum, "The most efficient way to display heavy environments" (instancing, merging, culling): https://discourse.threejs.org/t/the-most-efficient-way-to-display-heavy-environments/39362
- Three.js forum, "Optimizing 3M instanced grass" (triangle budget, grass clumps): https://discourse.threejs.org/t/performance-optimizing-3m-instanced-grass-in-three-js/81286
- Ask About Games, "PEGI rating for gambling is now always 18": https://www.askaboutgames.com/news/pegi-rating-for-gambling-is-now-always-18
- Australian Classification Board factsheet on gambling-like content: https://classification.gov.au/sites/default/files/documents/factsheet-new-mandatory-classifications-for-gambling-like-content-in-video-games.pdf
- Ten Ton Hammer, "Card tables in games and where ratings draw the line" (ESRB label, Balatro case): https://www.tentonhammer.com/articles/card-tables-in-games-and-where-ratings-draw-the-line
- TechRadar, "Phantasy Star Online: a Dreamcast classic that's more influential than you think": https://www.techradar.com/features/phantasy-star-online-a-dreamcast-classic-thats-more-influential-than-you-think
- BG3 approval reference (not opened tonight, listed for follow-up): https://bg3.wiki/wiki/Approval
- Tidefall files read: AGENTS.md, docs/GAME_PLAN.md, HANDOFF.md (top entry), js/data/runs.js, js/runs/runLayout.js

Notes on confidence: the BG3, Fable, Mass Effect, Diablo 2, Spelunky and PoE descriptions come from general knowledge of those games, not from pages opened tonight. The performance targets are estimates to be tested, not measurements.
