# The new land: Redmoon Coast and the city of Stairwater

Branch `claude/new-land`. Nothing here is live: it is played from a test link until the owner says yes.
The owner's go: Dec 23 2026, 12:36 am, on Opus 5.6 high, up to 6 helpers, up to 200 Meshy credits (Blender first), up to 10,000 ElevenLabs credits.
**A new chat picking this up:** read `docs/ONE_WORLD.md` on `main` first (the shared page of all chats: check it about once an hour and before every merge), then this page, then carry on with "Next, in this order".

## What he asked for
- A world that plays at the scale of a massive multiplayer game, for 1 to 4 players. Large lands with high and low places, lots to find, world bosses of many strengths, some you should run from.
- Quests like Skyrim, Fallout, Kingdoms of Amalur, Baldur's Gate and The Elder Scrolls Online. Short stories that mean something. Never "fetch this", "kill ten", "stand in the circle", or the same dungeon seven times.
- Guilds the way Skyrim and Fallout do them (fighters, thieves, mages, an assassins' kind), each with its own story. You can join them all, except a few that make you pick. A monster guild that you can join too.
- Factions that feud, with a bar for each.
- The people who help you are met through quests, and then set up in the main town of every land.
- A gorgeous hillside city (his picture: warm stone and lanterns stepping down to a glowing green bay, a huge red moon, a full night sky, flowers on the walls, wet shining steps). Mood and brightness from the picture, the design is our own. The first walk in starts looking up at the sky.
- Claude decides quests, names, layouts, enemies, secrets and looks. Ask him about: big changes to the main story, removing something he likes, money, going live.

## Rules
- **The owner's main rule: never steal or copy anything from another game.** Other games are inspiration only. Names, characters, plots, shapes, icons and layouts are our own.
- **New files wherever possible.** The build chat (docs/TONIGHT.md) owns main. Changes to a shared file: as few lines as possible, tagged `// LAND:`. Never touch docs/TONIGHT.md, js/data/newLooks.js, index.html, AGENTS.md. Don't change how any existing zone looks or plays.
- 9 out of 10 or better, judged from the game camera and close up on real pictures. Up to four tries (owner, Dec 23, 12:40 am), then write down what is weak.
- Public repo: **no story secrets.** Never write who the boatman or the butterfly are, or that there is a wager. Nothing a player reads says "ferry" or "ferryman".
- Player text: plain American English, no emoji, never a key name by hand (`keyLabel`).
- AGENTS.md rules hold: data in js/data/, everything recolorable, co-op ready (rules apart from drawing), files under 1,000 lines.
- Working machine: 2 CPU cores, no graphics card. One Blender build at a time per helper, one browser at a time, close both.

## The place
Meters, x east, z south (the camera stands south of the hero and looks north and down). **North is uphill**, so the city's faces look at the camera. Heights in brackets.

| Part | Where | What |
|---|---|---|
| The bay | z over 96 | Glowing green shallows, boats with lanterns, your own island far out |
| Harbor Row (1) | x -60 to 60, z 70 to 96 | Quay, Wendell's boat, fish market, the Monster Guild's sunken door |
| Awning Market (7) | z 40 to 70 | Shops, cafés, red awnings, the helpers' stalls |
| The Lantern Steps | z 92 to -45, down the middle, 9 wide | The wide wet main street, climbing through every terrace |
| Upper Row (14) | z 5 to 40 | Homes, balconies, guild halls |
| The Hanging Gardens (21) | z -28 to 5 | Flowers, water, the bridge to the gorge |
| Bell Court (30) | x -45 to 45, z -65 to -28 | The palace and the bell tower, the highest thing in the land |
| The Terraces (6 to 18), west | x -175 to -62 | Vineyards and lemon trees on steps, farms, a villa nobody lives in, a cave under it |
| The Broken Aqueduct (0 to 16), east | x 62 to 175 | A deep gorge. You walk over the aqueduct and later under it |
| Redmoon Moor (30 to 38), north | z -200 to -70 | High wild heath under the moon. The strongest things live here |

Colors: warm honey stone, wine red awnings, terracotta roofs, magenta and pink flowers, bay green glow, red moonlight. Bright enough to always see the hero.

## How real heights work (the lift)
The game's rules stay flat: every hero, enemy, hit and effect lives at y = 0 in (x, z), as today. **Only the drawing is lifted.**
- `js/land/heights.js`: `heightAt(x, z, layer)` and `walk(x, z)` from data, baked into a grid and a float texture.
- In this land only, every vertex shader adds `H(world x, z) - H(hero)`, so actors, rings, shadows and effects follow the hills, and the hero stays at y = 0 on screen math. The land's own models are drawn at true height minus `H(hero)` and carry the define `TF_TRUE` so they are not lifted twice.
- Bridges: two layers. Inside a bridge's footprint the height is the deck or the ground below it, by how the hero walked in. The deck goes soft when he is under it.
- Mouse picks walk along the height field and give back the flat point.

## Shapes shared by everyone
**A model piece** (`assets/models/blender/redmoon/<id>.glb` + `.json`): meters, +Y up, front to +Z, lowest point at Y 0, centered. JSON: `{size:[w,h,d], blocks:[[cx,cz,w,d],...], stand:[x,z], lights:[[x,y,z,'#hex',radius],...], clips:{...}}`. Glow in its own emissive picture. 1024 WebP or smaller. Up to 9k triangles for a house, 25k for a centerpiece. Scripts in `tools/atelier/redmoon/`.

**A quest** (`js/data/quests/<id>.js`, engine in `js/quests/`):
```
{ id:'redmoon.shortName', name:'...', giver:'npcId', land:'redmoon', kind:'main|guild|side', guild:null, level:20,
  needs:{ /* words of js/story/facts.js plus quest, rep, member */ },
  steps:{ start:{ note:'journal line', at:[x,z]|'npcId', talk:'sceneId' , next:'...' }, ... },
  end:{ /* by outcome: rep changes, reward, facts */ } }
```
Scenes: `{ id, lines:[{who, text, voice?}], choices:[{text, when?, do:{pick, rep, step, give, fight}, to}] }`. Rules are pure and saved on the hero (`hero.quests`, `hero.rep`, `hero.guilds`), checked by `tools/quests/check.mjs`.

**A person** (`js/data/people/redmoon.js`): `{ id, name, job, at:[x,z], face, look, voice, lines }`.

## World bosses of this land (lead, Dec 23)
Four strengths. A level shows over each one, and the land itself warns you first: sounds, tracks, empty farms.
| Boss | Level | Where | What he is |
|---|---|---|---|
| **Old Vinegar** | 20 | The Terraces | A cellar barrel that ran away with the vineyard: barrel belly, arms and legs of twisted old vine, a brass tap in his chest, a wine press for a jaw. Knock his tap open and he sprays, spins and falls over, dizzy |
| **The Longlegs Arch** | 28 | The Broken Aqueduct | One arch of the aqueduct that got up and walks. Everyone thinks it is part of the ruin until the water stops. The channel on its back still runs and falls from both ends like a mane. It steps over you. You fight its feet, and the water it drops |
| **The Shepherd of No Sheep** | 40 | Redmoon Moor | Nine meters of quiet in a felt coat, with a lantern crook and hundreds of small bells on empty collars. The flock can't be seen, only heard, and the grass bends where it runs. Run from him at first |
| **What the Bay Is For** | none shown | Out past the boats | Nobody fights it yet. A light under the water as wide as the harbor that turns when you stand on the breakwater too long |

## Status (Dec 23, 8:40 am)
Test link for the owner once it is up: `?play&zone=redmoon`. Everything below is on this branch unless it says otherwise.
| # | Job | State | Score | Where |
|---|---|---|---|---|
| 1 | Writing: main quests 1 to 8, guilds, side quests | done | 9.5 | js/data/quests/redmoon, docs/design/redmoon-stories.md |
| 2 | Quest engine, journal, guilds, faction bars, films, bystanders | done | 9 | js/quests, js/land/story.js, tools/quests/check.mjs |
| 3 | Heights, city, sky, bay, squares, gorge with water, 17 small scenes | done, second pass in | 8.3 to 9.5 | js/land (made.js, brook.js, cover.js), js/data/land/redmoon*. After moving people: `node tools/land/keep.mjs` |
| 4 | Six rooms to walk into | done | 9.4 | js/land/rooms.js, `&room=countHouse, lateRoom, snug, fairChance, local13, mendery` |
| 5 | The Fair Chance: Nine Lamps, Snail Derby, Tell Me a Lie | done | 9.3 | js/games. Play leaves only. Check the rules on gambling looks for young players before going live |
| 6 | World bosses: Longlegs Arch, Old Vinegar, the Shepherd; the Hitch in main quest 7 | done | 9 to 9.5 | js/boss/redmoonGiants.js, hitch.js, `redmoon-giants-test.html?boss=arch` (vinegar, shepherd, hitch) |
| 7 | Dungeon "Just for Now" | all ten rooms and six creatures done, needs one full play-through | 8.8 to 9.5 | js/dungeons, docs/design/redmoon-dungeon.md, docs/design/checkroom-models-status.md |
| 8 | Favors: ten people you helped show up in a fight (C, V, Shift+C) | done, heavy ones are slow here | 8.8 to 9.4 | js/favors, docs/design/favors.md |
| 9 | The Tower Nobody Finished | foot and floors 1, 4, 10, 12 can be played; 3, 6, 7, 9 not built | see page | js/tower, js/data/tower, docs/design/tower.md and tower-status.md, `&room=tower` |
| 10 | Four weapons: Loose End, Nine Lamps, Just for Now, Say When | done, with borrowed models | 9 | js/items/coastLooks.js, `?play&gear=Loose End` |
| 11 | The moon let go or held: sky, bay, rope, boats, one minute of sunrise | done | 9 | js/land/moonState.js, `redmoon-sky-test.html?after=free` (hold) |
| 12 | Voices: the whole main story, 321 lines, 29 minutes | recorded, nobody has listened yet | ? | assets/audio/voices/redmoon/README.md |
| 13 | Places for main 3 to 7: knot cave, forge, house on its side, long table, carving, Marl's yard | begun on `land/palace` | | not merged |
| 14 | Candlewhile, the Halloween land | building kit half done on `land/palace` | | docs/ideas/next-lands.md part 3, not merged |
| 15 | Pet battles, turn-based, and the Paper Crown (owner, Dec 23, 7:26 and 7:43 am) | plan written, wants his answers | 9 as a plan | docs/design/pet-battles.md |
| 16 | Stone bag, more weapons, stones and words | not started | | plan first, the build chat owns the Bag |

## Next, in this order
1. **The owner plays the city.** GitHub Pages only shows `main`, so he needs a way in: ask him whether the land may go to `main` behind its test link (`?play&zone=redmoon`), nothing in the normal game leads there. After his yes, in small pieces, in the order on the ONE_WORLD board: (a) quests and talk window, (b) favors, (c) lift and rooms, (d) the land and its bosses, (e) dungeon and tower, (f) voices.
2. **One World, the new land's points:** 3 market stalls open the shop window of js/smith/; 4 Fair Chance and the door sign get Glass Tide buttons; 7 a bar skin each for the Longlegs Arch, Old Vinegar, the Shepherd and the Hitch (js/data/bossBars.js); 8 favors (C and V) in dungeons and co-op.
3. **Lighter people.** Each person is 23,000 to 33,000 triangles, so a full square reaches 1.5 million. Make a light far version, or lower `near` in js/land/people.js (45 now). This matters most for a smooth game. Nobody has tried the land on a real graphics card yet.
4. **Play the main story with the real mouse from start to end.** Main quest 1 was played to step `knife`. Use tools/dev/walk.mjs and tools/dev/quests. Two click bugs were fixed on Dec 23 at 8:30 am. Never seen running: the end of main quest 7 (the Hitch comes undone), the sunrise at `when.boats.dawn`, the dungeon's own story `redmoon.justForNow`.
5. **The places for main quests 3 to 7** (land/palace). The blackboard sentence in the Late Room is "The one thing you must always remember is" (no period): it replaces `SENTENCE` in room_paint.py.
6. **Pet battles**, steps 1 and 2 only (docs/design/pet-battles.md): the rules, then one field, four pets, one handler. He plays it before more is built.
7. The dungeon's last nodes that wait for code (list in checkroom-models-status.md).
8. The tower's floors 6, 3, 7 and 9 (tower-status.md), 6 first.
9. Candlewhile.

## Known gaps
- From the build chat: the moor repeats one purple flower, the aqueduct path is plain.
- Tower: floor 12 froze once when loaded a second time in one visit, cause unknown.
- A warning at load: `THREE.Material: parameter 'color' has value of undefined`, source not found.
- Favors: Good Evening, Lights On, Not Tonight and The Haul cost the most to draw. Measure on a real graphics card first. Not tried: Glass Tide look, V with two favors, boss fights. A journal link to `G.favors.openPage()` is missing. Test scripts: tools/dev/favors.
- The owner, Dec 23, 7:51 am: the sea is the beginning area, not the whole story. New lands and systems shouldn't all be about the tide.
- Co-op in this land: written for it, never tested. `tools/coop/rules.mjs` needs the full `playwright` package.
- The snail that retires to you after the Derby was not seen on screen.
- Merry Copperluck is a woman, in every land (decided Dec 23).
- Bell Court has some empty corners, the gorge cliffs look a little like paving, the east rim is plain between lanterns.
- Story questions for the owner are in the private notes page (link in the owner's chat), never in this repo.

## Working with helpers
docs/design/helper-brief.md is what every helper reads first. tools/dev/README.md sets up the test machine. One git worktree and one branch `land/<name>` per helper. At most 4 or 5 at once, and one browser at a time (`tools/dev/turn.sh`): the browser queue is what slows everybody down.
