# Job 10, The Tollkeeper: handover (Dec 23, 1 pm)

Branch `job10-tollkeeper`. The brief is in `docs/handover/job10/brief.md`.
**State: second and last try finished, waits for a blind score.** The first try (c6d57469, blind score 8.2) is on main behind his test link. New since then and not on main: everything under "Second try", and softer damage.

**Test links:** `?bossTest=tollkeeper&cls=warrior&lvl=3` (also `cls=ranger`, `cls=mage`). Only his health bar on another boss: `?bossTest=captain&bar=toll`. He borrows the Keep's courtyard until his own room is there.

## Files
| What | Where |
|---|---|
| Model, moves, numbers, room, colors | `js/data/tollkeeper.js` |
| Brain with share()/mirror() | `js/boss/tollkeeper.js` |
| Toll stones, columns, tide, chain | `js/boss/tollProps.js`, drawn together with `js/boss/oneMesh.js` |
| Effects | `js/fx/tollFx.js` on `js/fx/lookKit.js`, settings `toll...` in `js/data/animations.js` |
| What the phases do to his body | `js/boss/tollWounds.js`, numbers `TOLL_WOUND` in the data file |
| Light in his crack, wet armor, glow of the club | `js/fx/tollSkin.js` (glow map: red = crack, green = seams, blue = bronze beside the crack) |
| Entrance and death | `js/boss/acts/tollkeeper.js`, times in `js/data/bossEntrances.js` |
| Name lettering (style `bell`), health bar `toll` | `js/boss/nameArt.js`, `tools/boss-names.py`; `js/data/bossBars.js` |
| Sounds in code, with `wish(...)` rows | `js/audio.js`, `js/data/sounds.js` |
| Body 29,690 triangles, clapper 6,000 | `assets/models/blender/bosses/tollkeeper*.glb`, made by `tools/atelier/tollkeeper` |

## The fight (damage at boss level 1, health 8000)
| Move | Numbers |
|---|---|
| Plain chain of three | 16, 16, then 28 on one spot. Warnings .7, .55, .75 s |
| Q Clapper Slam | 40, warning 1.12 s, radius 2.9 m, then a ring of water (38) to 9.5 m. Open for 1.4 s |
| W Toll | light gathers in the crack 1.34 s, he rings, the water is there 3 s later: 78, no roll helps, a toll stone is safe. High for 5 to 6 s |
| E Chain Drag | warning .9 s, 14.5 m lane, 46 and a pull. A column in the way catches the chain: free hits for 2 s |
| R Eleven Bells | eleven circles of 2.5 m light from 1.1 s, ring from 4.55 s every .46 s, 72 each, at most one hit per .8 s. Tired for 3.2 s after |
| Phases | 66% and 33%, each starts with R and brings broken columns back. Phase 3: inside out, and ankle-deep water stays |
| Trick | his club hits a column while the water is high: stunned 3 s |
| Coin | `G.run.coin` set = he bows once, nothing else |

A room brings its own places with `ZONE.tollRoom = { stones: [[x, z]], columns: [[x, z]] }` (4 and 4, a column on the inner side of each stone, never in front of it as the camera sees it).

## What was tested
- **Bots, 16 fights per class on seeds that were never tuned on** (`good` player, level 3, rare weapon, 5 potions), final version: Warrior 5 of 16 won, wins take 150 to 181 s, about 3 tries. Mage 8 of 16, 140 to 160 s, about 2 tries: a little easy. **Ranger: too easy.** 15 of 16 in 110 to 130 s, measured before the second try and not again. Left as it is, because what still reaches a Ranger would kill the other two.
- **Co-op:** scenes.mjs and rules.mjs with `--boss tollkeeper` on the final version: all good. looks.mjs: good on the first try, not run again. A real fight at level 3 (`run.mjs --from boss --lvl 3`): won in 171 s and 188 s, once not beaten in 300 s (first try), and won in 152 s (final version; a second one was cut off because the machine ran out of memory). His body is 0.01 m apart on average, 1.2 m at worst.
- **Not proven in co-op:** that the friend is hurt by E in scenes.mjs (the check only asks that E is seen; in the real fight the friend was caught by it). The friend's bot can't see the lane of E, so bots undervalue the friend.
- **Draw calls:** standing 406 to 412 in this courtyard, W 414 to 461 (the most is the moment the water lands), phase 3 standing 414. E adds 1. A camera that looks along the whole courtyard shows 512 without any move: that is the courtyard.
- **Hitches:** no new shader is built in Q, W, E, R, the plain blows or the trick (checked by shader source, `w.txt`).
- Loot check good, all sounds "ok" in sound-check.mjs, warm-up covers his room and effects.
- **Not tested:** his real room (not built), a phone, WASD, Hard, a real recorded sound, a real graphics card.

## Fixed on Dec 23, 11 am to 1 pm
- **The tide was invisible since commit 9c801541**: a comment at the end of a line had swallowed `scene.add(m)`. The rules still worked, so no test noticed. Only a picture did.
- Black specks on barnacles and club: the ink line now stands .14 m behind the body (`inkBack` on the model, js/core.js). Other models are unchanged.
- The light that leaves his bell was plain white against the pink sky. It is sea green now.
- W's wind-up could hardly be seen from the game camera: new look `tollBlaze`.
- Shaders were built in the middle of the fight: sizes were written into the shader text.

## Second try (after the blind score 8.2)
First scores: name 9.0, Toll with the tide 8.9, stones 8.8, Slam 8.6, entrance 8.5, bar 8.4, body 8.2, death 8.1, third blow 7.9, Chain Drag 7.8, Eleven Bells 7.6, phase 3 7.2. What changed:
1. **Phases on the body.** Phase 3: the halves of the bell stand apart, the inside is lit, light stands behind him, water runs off him, his armor has wet edges, the carving of his club glows. Phase 2 has two thirds of it.
2. **Eleven Bells:** radius 2.5 instead of 3 m, later bells are dim and small, the one after next has an orange ring, the next one is full orange. Arrows of light run from bell to bell in their order. A bell moves aside when a column would stand on it or in front of it.
3. **Body:** the flat slabs at the elbows were rims that hung on the spine instead of the arm (rig.py, `rim`). The white smears were the game's edge light on big plates: `edge: .22` on the model (js/graphics/actors.js), and the highlights in paint.py are darker. The club's outline is as thin as his (`ink`).
4. **Chain** in the rusty iron of his own, the loop is round, no rings over it. **Third blow:** a crown of water and a ripple.
5. **Death:** he goes down until only the broken bell looks out of the water, seen from close and low, like the first picture of his entrance. **Slam and third blow** land beside the hero (`aside`), so the club never hides him.

## Lines for the lead
- js/data/newLooks.js, in the block that reads `?new=` (already there in the commit "LEAD: switches"): `if (P.get('bossTest') === 'tollkeeper') NEW.bossDoor = NEW.glassTide = true;`
- js/data/coop.js: main and job 9 have `build: 7`. 8 was taken with the first merge. Raise it again when the second try is merged: his damage numbers changed.
- AGENTS.md: "**The Tollkeeper:** everything about him is in `js/data/tollkeeper.js`; brain `js/boss/tollkeeper.js`, room `js/boss/tollProps.js` (`ZONE.tollRoom`), effects `js/fx/tollFx.js`, crack light `js/fx/tollSkin.js`. Model and clips: `tools/atelier/tollkeeper` (moves.py; clip times must match the data). Test: `?bossTest=tollkeeper`. How to build a final boss: the end of docs/handover/job10.md."

---

# How to build the next final boss
For The Hush (job 11) and The Unfinished (job 12). `<id>` = `hush` or `unfinished`. Copy the Tollkeeper's files and change them: that is faster and safer than starting empty.

## Setup
```
export THREE_DIR=/home/claude/cdn/node_modules/three BOT_MODULES=/home/claude/work/mods BOT_CHROME=/usr/bin/google-chrome
ls -L /home/claude/work/mods/node_modules     # playwright AND three must both be there, or bots and co-op wait 4 minutes and die
mkdir -p /home/claude/work/<you>; cp docs/handover/job10/* /home/claude/work/<you>/     # shoot.sh, bots.sh, coop.sh, sheet.sh, by.py, chk.sh, step files
```
Change the paths, the worktree and the boss name at the top of those scripts.

## Order of work, and where each thing hooks in
**1. Body, weapon and clips (longest part, commit it alone).** Copy `tools/atelier/tollkeeper` to `tools/atelier/<id>`.
- `paint.py`: the game's toon light reads colors only, so the normal map and the metal are painted into the color picture. It also writes the glow map (one color channel per thing that glows). About 3 minutes.
- `rig.py`: bones and weights. Stiff plates follow one bone each. Cloth, feathers and the cape get bones of their own. The Hush: hip feathers. The Unfinished: cut the right shoulder plate loose first, widen the body and the blade (20%), make the cape.
- `moves.py`: the clips, as key poses. `../boss/clips.py` explains the words at its top. For a two-handed weapon use `two: (1,)` and `at`. Needed names: idle, walk, stunned, one clip per blow, one per move, rise, fall.
- `build.py` writes the .glb files. Look at poses without the game: `./poses.sh sheet "slam .4,.8,1.12 0,1"`. `../boss/view.py` and `touch.py` have the Tollkeeper's file names inside: change them.
- Raw models: /home/claude/work/raw, read its README. Body about 30,000 triangles, weapon 6,000, picture 2048, file about 3 MB.

**2. Data: `js/data/<id>.js`**, like `js/data/tollkeeper.js`: model (with `inkBack: .14`), body with the move -> [clip, second of the blow] list, room, kit, colors. The seconds must be the same as in moves.py.

**3. Hooks, one line each, all easy to forget:**
| File | What |
|---|---|
| `js/data/enemies.js` | the enemy: hp, spd, size, `boss: true`, `kbMul: 0`, `...BODY`, `view` (camera for a tall boss), `bossText` |
| `js/data/bossKits.js` | `<id>: KIT` |
| `js/models.js` | the model in `Object.assign(MODELS, ...)` and its key in `ON_DEMAND`; the glow shader where `dress === 'toll'` is |
| `js/world.js` | `TEST_ROOMS.<id> = ['iceCaverns' or 'emberDepths', pieces that stand in the way]` |
| `js/game/bossBrains.js` | the brain with its env |
| `js/combatFx.js` | the effects file in `Object.assign(drawings, ...)` |
| `js/data/animations.js` | one `captain(...)` line per look |
| `js/boss/entrance.js`, `js/data/bossEntrances.js` | the act in `FILES`; its times; the name's style and colors |
| `tools/boss-names.py`, `js/boss/nameArt.js` | the letters (run the script), the style |
| `js/data/bossBars.js` | the bar and `BAR_OF` |
| `js/audio.js`, `js/data/sounds.js` | sounds in code, and a `wish(...)` row each |
| `js/data/oranges.js` | his own row (tollkeeper has one; the mini-boss keeps his) |
| `js/data/bossRules.js` | already there for hush and unfinished: only read it |
| `tools/bots/run.mjs`, `tools/coop/run.mjs` | the line that exposes `hazards` |
| `tools/bots/bot.js` | a branch in `hazards()` for his moves |
| `tools/check-loot.mjs` | his name in the list |

**4. Brain: `js/boss/<id>.js`.** Keep the Tollkeeper's shape: `SHOW` holds everything both players see, `share(name, ...)` runs it here and at the friend's, `mirror()` runs it there. Rules only, no drawing.
- Everything that is random or aimed is decided once, rounded with `r2`, and sent as numbers. Each browser checks only its own hero.
- Strings and plain blows come from `js/boss/strings.js`. Set `e.warns = true`.
- Timed things that outlive a move live in lists that `update(dt)` runs down, never in setTimeout.
- `calm()`, `clear()` and `test.fire` must empty every list and set `env.st.slowMul = 1`.
- Return `hazards()` (all of those lists) from the first day. The bots need it, and so do step files (`until tfBossTest.brain.hazards()...`).

**5. Room pieces: `js/boss/<id>Props.js`.** Build them with `merged` and `herd` from `js/boss/oneMesh.js`: all copies of one piece cost three draws, not forty each. Give the room a `warm()`.

**6. Effects: `js/fx/<id>Fx.js`** with `lookShader` from `js/fx/lookKit.js`. **7. Scenes, name, bar, sounds. 8. Bots. 9. Co-op. 10. Pictures.**

## Commands
```
bash shoot.sh judge2.txt                         # many pictures in one page load, 1.5 minutes. --boss <id>. Steps are explained in tools/atelier/boss/shoot.mjs
bash shoot.sh w.txt                              # prints every shader that is built during the fight. It must print [] each time
bash sheet.sh out 3 a b c d e f                  # contact sheet
bash bots.sh --classes warrior,ranger,mage --skills good --tries 4 --seeds 11,12 --out $PWD/b.json; python3 by.py b.json    # 24 fights, 5 to 7 minutes
bash coop.sh rules --boss <id>; bash coop.sh looks --boss <id>; bash coop.sh scenes --boss <id>     # 1 to 2 minutes each
node tools/coop/run.mjs --boss <id> --from boss --lvl 9 --skills careful,good --tries 3 --limit 300   # through heavy.sh. 3 to 5 minutes per try
```
`bots.sh` has `--zones drownedKeep` inside: change it to iceCaverns or emberDepths. `--lvl` for co-op: 9 in the Ice Caverns, 16 in the Ember Depths. Without it both heroes are level 1 and can't win.

## Tuning with the bots
- `good` is the measure: 1 win in 3 to 6 tries, wins in 120 to 180 s. Start at 8000 health and the damage above.
- **8 fights per class prove nothing.** The same numbers gave a Mage 2 of 8 on one set of seeds and 0 of 8 on the next. I called him finished after 8, and he was much too hard. Take 16 (`--tries 4 --seeds 31,32,41,42`), and check the final numbers on seeds you did not tune on.
- `by.py` shows what took the health, in percent of a full bar per fight. Name `other` = something that hit after the move was over (the tide).
- Plain blows hit almost only the Warrior, rings and lanes hit everybody: these are the two knobs. The Ranger is always the easiest. Get the Warrior and the Mage right.
- No single hit over half of a Mage's health.

## What the blind scorer taught us (first try 8.2)
Build these in from the start, they are worth more than another effect:
1. **Every phase must be seen on the body from the game camera.** The Tollkeeper got 7.2 for a phase 3 with only a brighter crack. The Hush: her mask breaks open, white light, frost pours off her. The Unfinished: plates fall off or glow, the furnace stands open, the cape burns higher. Phase 2 is halfway there.
2. **Many marks on the floor must not look like buttons.** Small marks, no thick rims that overlap, the later ones dim, only the next one or two strong. The order must be readable without counting. This is for Falling Feathers and the three cuts of Silence, and for the lines of Quench.
3. **Columns and tall things hide marks.** Check with a column between the camera and the mark.
4. **Look at the raw model's elbows, hips and shoulders:** loose flat slabs look like mistakes. Cut or reshape them before rigging. Blurry light smears in the picture have to be painted sharp or away.
5. **The ink line of the weapon must be as thin as the body's.** `outline(m, .012)` in js/models.js is in the weapon's own units, so a big `length` makes it thick.
6. **Things he throws must look like they are his:** same material, same color, same wear as on his body.
7. **The heaviest plain blow needs a splash nearly as big as Q's.** And the weapon's head must not cover the hero when it lands: let it come down beside or in front of him.
8. **The last picture of the death** is what people remember: low, close, with something of the boss left in it.
What scored best: the name (9.0), one big thing that changes the whole room (the tide, 8.9), carved places to stand (8.8).

## Buffs and status effects (new, job 25, on main)
Never draw your own icon, tint or outline for a status. Report it in one line, the table in docs/ONE_WORLD.md and the top of js/data/statuses.js explain it:
```
import { status, HERO } from '../status/store.js';
status.set(HERO, 'chill', { seconds: 2.2, slow: .45, from: 'The Hush' });      // an enemy or boss goes in place of HERO
```
- `e.stun` and `st.slowMul` are already picked up by js/game/statuses.js. A slow through `st.slowMul` without a line of your own is called "Deep water": right for the Tollkeeper, wrong for ice. Set `chill` yourself.
- Being frozen through `st.frozen`: copy how the Ice Giant's `freeze` in js/game/bossBrains.js reports it. Burning ground: `burn` with `hold: true`, as in js/elites.js.
- Each browser reports its own hero. Put the line next to the code that checks the hit, not into `SHOW`.

## Traps, each one cost time
1. **A `//` comment in the middle of a long line swallows the code behind it.** It hid the whole tide and no test noticed. After every edit look at a picture of the thing itself.
2. **Never write a number into shader text** (`${R.toFixed(2)}`). Every size becomes another program, built in the middle of the fight. Give it as a uniform (`more`).
3. **Adding light to a pale sky gives white.** Use normal blending with a strong color, and keep only a tiny additive heart. Anything over about 1.5 turns white in the bloom.
4. **Look at every warning from the game camera**, at full size. What glows nicely close up can be a few pixels there. The light in The Hush's mask will need help around it, like `tollBlaze`.
5. Glow stands around the thing that glows, not on top of it.
6. Bumpy parts get black specks from the ink line: `inkBack`.
7. Warnings must lie on top of raised ground: `looks.draped` does it for circles, lanes and the plain blow. Your own ground looks need it too.
8. Dark, wet or striped floors eat dark warnings. Check on his own floor.
9. **three.js writes a bone only when its clip changes it.** Whatever you add to a bone after the clip stays there and adds up every frame. Remember the base and what you made of it, see `pose` in js/boss/tollWounds.js.
10. Painted floors cover the lowest 10 cm of anything that stands in them. Water in a scene goes to .16 m.
11. The edge light of the game smears white over big flat plates: `edge` on the model.
12. Long fins or slabs that change with the pose are not a modeling fault but corners that hang on the wrong bone. Print the bones of the longest triangles.
13. The entrance can't be skipped in its first half second: 20 frames before `skip`.
14. `act 1.3` on a move whose wind-up is 1.34 s often shows the frame after. Ask for .1 s earlier.
15. A pipe into `grep` or `tail` shows nothing until the end. Use `grep --line-buffered`, or write to a file, and run anything over 9 minutes in the background.
16. The two slots are shared. A run can wait 5 minutes before it starts: one page load for everything.
17. The entrance is longer than 4.6 s: co-op waits longer by itself (`ACTS.<id>.seconds`).

## Times (from the commits of this branch)
First fight, room, effects, scenes and sounds 9 minutes after the model was in, then 45 minutes of looks per round (two rounds), names and scenes 15 minutes, bots and co-op tools 35 minutes. The second day: 110 minutes for one hidden bug, tuning, co-op, warm-up, looks and pictures. The model's own time is not in the log. The next one has the tools ready, so expect the most work in the model, the clips and the looks.
