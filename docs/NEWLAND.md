# The new land: Redmoon Coast and the city of Stairwater

**REFERENCE ONLY since Jan 1 2027 (the owner):** Redmoon will be rebuilt from the ground up and "we're not going to go back to that version". The storylines may come along, worked on differently, after he has gone over them. Don't fix, polish or build on anything here. It stays locked in the game until the new one starts; his key still opens it. Full copy: branch `saved-redmoon-and-pet-battles`.

Branch `claude/new-land`. **On `main` since Dec 23, noon, behind a secret key** (owner, 10:54 am): `js/land/gate.js`. Nothing in the normal game leads there. The whole live game also asks for a password (`js/lock.js`, owner, 11:05 am). Neither word is in this repo: the owner has them.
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
- Public repo: **no story secrets.** They live in the owner's private story document. If something seems to need one, ask him in chat. Nothing a player reads says "ferry" or "ferryman".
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

## Status (Dec 23, evening)
**Everything on this branch is live** (behind the password and the key) by the owner's word, 7:53 pm: the six creatures, the Big Ring, the story fixes. Checked after the merge: all check scripts, six places opened, main quest 7 played to its end, two players through the Keep. **The owner now plays Redmoon for the first time, as a new player: don't tell him the story before he has.**

On a machine of your own: `?play&zone=redmoon&lvl=20`, or `?zone=redmoon&tester` for a level 20 hero that is saved.
| # | Job | State | Score | Where |
|---|---|---|---|---|
| 1 | Writing: main quests 1 to 8, guilds, side quests | done | 9.5 | js/data/quests/redmoon, docs/design/redmoon-stories.md |
| 2 | Main story and guilds played with the real mouse | done: main 1 to 8, both endings, the dungeon's story, all six guilds to their top rank. Mostly with a hero who can't die, so fight difficulty is not proven | 8 to 9 | tools/dev/quests |
| 3 | City, sky, bay, gorge, moor; second pass on the weak spots | done | 8.8 to 9.5 | js/land, js/data/land |
| 4 | Places for main 3 to 7 | done | 9 to 9.3 | js/data/land/redmoonChanges.js = what comes and goes with the story |
| 5 | People drawn with a third of the triangles | done: 1.05 to 0.5 million on a full square | | js/kit/lightBody.js |
| 6 | One World: stalls, windows, four boss bars, favors in dungeons and co-op | done | 9 to 9.3 | js/smith, css/windows.css, js/data/bossBarsRedmoon.js |
| 7 | World bosses | done; the camera steps back further | 9 to 9.5 | nobody has fought them by hand |
| 8 | Dungeon Just for Now | done, played through with a stepped clock | 8.8 to 9.5 | docs/design/checkroom-models-status.md |
| 9 | Tower: floors 1, 3, 4, 6, 7, 9, 10, 12 | done | 9.2 to 9.5 | docs/design/tower-status.md |
| 10 | Pet battle: rules and one battle with Winnie on the quay | **cut, Jan 1.** Paused by the owner Dec 23, 7:33 pm. He found it too complicated and three on three too slow: later one on one, plain words, numbers on the buttons | 9 to 9.5 | docs/design/pet-battles.md, `&battle=winnie` |
| 11 | Six creatures of the land's own, in all 20 camps | done, live. A hero with every ability still clears many camps in 2 to 5 seconds | 8.8 to 9.2 | docs/design/redmoon-creatures.md, `redmoon-creatures-test.html` |
| 12 | The Long Arm: is Blender good enough for a menacing boss? | done, live on his test page. **The owner really likes him** (3:12 pm) | 8.5 to 9 | docs/design/long-arm.md, `long-arm-test.html`, `?look` |
| 13 | The Count's Big Ring, an arena: seven opponents, twelve rules | done, live | 8 to 9.3 | docs/design/big-ring.md, `&room=ring` |
| 14 | Redmoon for two players | unfinished, branch land/coop: camps, the three giants and story fights hold; rooms, windows and leaving are not finished. `COOP.build` is 11 on main: take 12 | | tools/coop/redmoon.mjs |
| 15 | Candlewhile, the Halloween land | building kit has every piece of the list; no land yet | 8.7 to 9.3 | candlewhile-kit-test.html |
| 16 | Gods, shrines, a dark zone | private plan, waits for the owner. Nothing about it in this repo | | |
| 17 | Voices of the main story | recorded, nobody has listened. The owner: voices can wait | ? | assets/audio/voices/redmoon |

## Decided by the owner today
- Creatures: no reusing the ones from earlier zones. Every land its own, plus a small family of minions that turns up everywhere in other colors. Cute in friendly places, **menacing and scary in dangerous ones**. Bosses should feel like Souls bosses.
- Blender for regular creatures, Meshy for the biggest bosses, unless The Long Arm shows that Blender is enough.
- Epics don't have to be the only amazing weapons.

## Next, in this order
Nothing starts before the owner says go in the new chat.
1. Go over the rundown and what he tested. Find out for each point whether it is ours or the build chat's (docs/ONE_WORLD.md, docs/TONIGHT.md). Look first whether it is already fixed here and only not live.
2. Done Dec 23, evening: merged and live.
3. Finish land/coop (two players) and land/play2 (the eight short stories, the difficulty of the story fights, the rumor's body, Thole in his boat). Both stopped in the middle: their last commit is unchecked.
4. The Long Arm's three minions (docs/design/long-arm.md, second half): the owner's yes is there, nothing is built. Branch land/family is empty.
5. The Long Arm, from the owner: the thumb of his shorter hand is on the wrong side, he clips through himself, he goes see-through in the fight (he shouldn't), and one can stand still and hit him.
6. Speed on a real graphics card, and somebody has to listen to the sounds.

## Meshy or Blender for bosses (compared side by side in the same light, Dec 23)
Meshy is better at human bodies and rich surfaces. Blender is better at outlines and moving parts, which count most from our camera. Advice given to the owner, not decided: human-shaped bosses from Meshy, monsters and anything with chains or cages from Blender, also for the biggest ones, and Blender parts that move on Meshy bodies. The Hush nearly disappears from the game's camera and needs it most.

## Known gaps
- Hearing: nobody has listened to any sound of this land.
- Tower: floor 12 froze once when loaded a second time in one visit, cause unknown.
- A warning at load: `THREE.Material: parameter 'color' has value of undefined`, source not found.
- Favors: Good Evening, Lights On, Not Tonight and The Haul cost the most to draw. Measure on a real graphics card first. Not tried: Glass Tide look, V with two favors, boss fights. A journal link to `G.favors.openPage()` is missing. Test scripts: tools/dev/favors.
- The owner, Dec 23, 7:51 am: the sea is the beginning area, not the whole story. New lands and systems shouldn't all be about the tide.
- Co-op in this land: see job 14. `tools/coop/rules.mjs` needs the full `playwright` package.
- The snail that retires to you after the Derby was not seen on screen.
- Merry Copperluck is a woman, in every land (decided Dec 23).
- The far north corners of Bell Court are still thin.
- Story questions for the owner are in the private notes page (link in the owner's chat), never in this repo.

## Working with helpers
docs/design/helper-brief.md is what every helper reads first. tools/dev/README.md sets up the test machine. One git worktree and one branch `land/<name>` per helper. At most 4 or 5 at once, and one browser at a time (`tools/dev/turn.sh`): the browser queue is what slows everybody down.
