# Button Island's creatures: dog, cat, hedgehog, tape snake, the Snarl
Sculpted by ChatGPT (Jan 1, 2027; originals: branch `originals`, buttonisland/creatures/), mended, given bones and moves by Claude the same day (the owner's go: 10:53 pm). **Not in the game:** Button Island isn't built yet, and the three who bite have no health, no brain and no blow in the game's sense.

**Look at them:** button-creatures-test.html (a meadow to walk about in with Nolan, all five in a row, each by itself with every move).

| Who | What it does | When it is open to be hit |
|---|---|---|
| **Dog** | Friendly. Comes running, sits, wags, bows and hops. Three coats | never an enemy |
| **Cat** | Friendly, on its own terms. Sits, washes a paw, creeps and pounces. Who stands still beside it may pet it. Three coats | never an enemy |
| **Pincushion hedgehog** | Harmless until somebody comes too near. Pins stand up, it shakes (.8 s), all 36 fly out in a ring and stick in the ground | Afterward it is bald and has to run and pick them all up |
| **Tape measure snake** | Lies rolled up in the grass like something a tailor lost. Head back (.6 s), then it shoots out straight to its full 2.2 m | 1.15 s stretched out, and while it zips back in |
| **The Snarl** | Old Purl's helper, wound out of stolen yarn, with a hole where a button used to be. Swings a loop over its head (1 s), throws it up to 4.8 m, reels in whoever it catches and shoves him away | When it misses: the loop sits in the ground for 2.4 s and it tugs |

## Use them
```js
const zoo = await createCreatures({ scene, who: [{ who: 'dog', at: [x, z], face: 0, coat: 'cocoa', size: 1, colors: { Collar: '#1f6f8a' } }] });
const d = zoo.list[0]; d.play('sit');      d.look(x, y, z)      d.flinch()      zoo.update(dt) every frame      zoo.dispose()
```
- **Moves:** dog and cat `stand walk run sit play`, hedgehog `stand walk scared shoot sad`, snake `stand walk strike`, Snarl `stand walk throw`. `d.moves` lists them.
- **Walking:** move `root` yourself, `d.speed` = meters a second (`d.pace.walk`, `.run` = how fast it likes). Feet go by that number and never slide. `d.bend` -1 .. 1 = it goes around a corner.
- **For a brain in the game:** hedgehog `pins`, `loose` (where they lie), `flying`, picks up what lies within `reach`. Snake `hitting`, `tip(v)`, `out`. Snarl `goal`, `line` (wind, out, pull, stuck, back), `loop`, and `onHook(at)`: return true when it caught somebody. js/packs/buttonCreaturesPage.js shows all of it in `BRAIN`. Bodies for js/land/foes/ don't exist yet: wrap `play` and `update` the way js/land/foes/valeBodies.js answers `pose`.
- **Files:** js/packs/buttonCreatures.js (body, paint), js/packs/creatures/rig.js (bones, feet, blinking, looking), pets.js, hedgehog.js, snake.js, snarl.js. Every number and color: js/data/buttonCreatures.js.

## Mended
- **Yarn is round:** nearly everything in the sculpts is a grid, so strands, heads and paws were made again with more corners and round ends.
- **Dog:** red cord stuck through a flat coin. Now a gold button with four holes, sewn on with a cross.
- **Hedgehog:** the cushion hung out under the lace, eyes and pin heads had corners.
- **Snarl:** strands ran through each other and looked chopped off. `weave()` pushes each one out where it crosses over another.
- **Snake:** one straight sculpt for everything. Rolling up and crawling are made in code; `Snake_Rolled.glb` isn't used.
- Shade in the folds, hidden triangles taken out.

## Good to know
- **Cost:** 1.3 MB for all five (was 16 MB). One creature = one draw and one for the shadow. Near 7,800 (snake) to 14,000 (dog) triangles, beyond 11 m 2,200 to 2,900. Thinking: .02 ms each.
- No clips: all moves are code, like the villagers'. Another speed or size needs nothing new.
- Pins grow to 2.3 times their size while they fly, or nobody would see them.
- **Weak:** from a meter away one sees corners on ears and paws. Legs are soft yarn without knees, in a full run they get thin. No sounds. Nobody has measured real FPS.
- **Made again with:** `python3 -I tools/atelier/packs/buttoncreatures.py <originals' buttonisland/creatures> <raw>` (needs bpy), then `node tools/atelier/packs/buttoncreatures.mjs <raw> <folder with node_modules>`.
- **By script:** `node tools/open/buttonCreatures.mjs <folder> measure` (feet, pins, snake, loop, three minutes of running about), `all`, `life`, or `dog:walk:40:1.5:2.2:.1` = one picture.

## Score (Claude, Jan 1, not a blind second scorer)
As they came: cat 9, dog 8.5, hedgehog 8.5, snake 8.5, Snarl 8. Now cat 9, dog 9, hedgehog 9, snake 9, Snarl 9 from 8 m and 8.7 close up.
