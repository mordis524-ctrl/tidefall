# The new land: Redmoon Coast and the city of Stairwater

Branch `claude/new-land`. Nothing here is live: it is played from a test link until the owner says yes.
The owner's go: Dec 23 2026, 12:36 am, on Opus 5.6 high, up to 6 helpers, up to 200 Meshy credits (Blender first), up to 10,000 ElevenLabs credits.
**A new chat picking this up:** read this page, then carry on with the first job that isn't done.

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
| Should Wendell be the one who tied the knot around the moon? Light clues are already in main quest 1 (details: the lead's reply) | Kept as light clues, nothing is said out loud |
| Is it right that this land has none of the five main villains, only the people's own mistake? | Yes |
| Does this land come before or after the first villain? | Level 20, so just before |
| May the ending where the moon is let go show one minute of real sunrise? | Yes |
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

## Status
| # | Job | State | Score | Notes |
|---|---|---|---|---|
| 1 | Research, design, writing | done | 9 to 9.5 | 48 quests, 89 people, main quests 1 to 8, guilds, dungeon, tower as data |
| 2 | Quest engine, journal, guilds, faction bars, first film | done, loose ends | 9 | js/quests, js/land/story.js. Helper quests |
| 3 | Real heights, city, sky, bay | second look pass running | 9 | js/land. Helper ground. `?play&zone=redmoon` |
| 4 | Rooms to walk into | done, 6 | 9.4 | js/land/rooms.js, `&room=countHouse, lateRoom, snug, fairChance, local13, mendery` |
| 5 | The Fair Chance: Nine Lamps, Snail Derby, Tell Me a Lie, prizes | done | 9.3 | js/games, odds checked by tools/games/check.mjs. Play leaves only, never bought |
| 6 | World bosses: Longlegs Arch, Old Vinegar, the Shepherd | done, in the land | 9 to 9.5 | js/boss/redmoonGiants.js |
| 7 | The Hitch, boss of main quest 7 | done, in the story | 9.5 | js/boss/hitch.js, `redmoon-giants-test.html?boss=hitch` |
| 8 | Dungeon "Just for Now" | plays from start to end; rooms 1, 2 and porch finished, the rest gray | code 9 | js/dungeons, `&room=check.counter`. Helper houses builds the rooms and bodies |
| 9 | Favors: people you helped show up in a fight | nearly done | | docs/design/favors.md. Helper favors |
| 10 | The Tower Nobody Finished | playing side being built | | js/data/tower, js/tower, `&room=tower`. Helper giants |
| 11 | Places for main 3 to 7: knot cave, forge, house on its side, long table, carving, Marl's yard | waiting | | next for helper palace |
| 12 | Candlewhile, the Halloween land | kit half built on land/palace | | docs/ideas/next-lands.md part 3 |
| 13 | Voices | main quest 1 (2,891 credits) | not heard yet | assets/audio/voices/redmoon |
| 14 | The moon let go or held: what changes in the land | waiting | | lead |
| 15 | Stone bag, more weapons, stones and words | waiting | | plan first, the build chat owns the Bag |

## For the owner
| Question | What we did until he answers |
|---|---|
