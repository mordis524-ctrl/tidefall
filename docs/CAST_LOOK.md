# One look for everybody (Dec 29)
**Built, on main, off (switch `castLook`), waiting for the owner's test (evening, his go for the build, 6 pm).** Test: `?castShow` in Hoist, link on top of docs/TEST_LINKS.md: Nolan, Nell and Minnow in a row, the key 9 changes before and after.
- **Numbers:** js/data/castLook.js. **Another person gets the paint with one row there** (`people`, the key from js/models.js). Code: js/looks/castPaint.js (paint), castFace.js (face), castShow.js (the row, only fetched for the test).
- **The paint lies over the material they have,** so dyes, hair colors and the hero's light in a crowd go on working. No ink line, without the world's extra light (`calm` in js/graphics/actors.js), as Nell.
- **Nolan:** 1.83 m, head 7% bigger, eyes 10% wider and 16% taller, brows 38% thicker and darker. His own mesh is stretched once when it has loaded: no new file, no new rig, Meshy not needed.
- **Minnow's white skin:** `glow` in her entry is a light meant for enemies (js/fx/enemyGlow.js). Only her own scene at the fire dropped it by accident. Whoever puts a person anywhere: no `glow` without a look at the skin.
- **Checked by script:** nothing through him in runs, jumps, dodges and hits (hair at most 4.2 cm at the inside of the collar in hard hits, was 3.8), hand closes on Hook and Warhammer, dyes and hair colors, Minnow at her fire, built too late 4 with and without. **Not checked:** a person, real FPS, cutscenes, the Bag's picture by eye.
- **Weak:** at her fire Minnow's arms stand out less against the pale sand without the line. Weapons in the hand keep their ink line.

## Broader at the same height (`sturdyNolan`, off, waits for his choice, Dec 31)
The owner, Dec 30, 11:41 pm: does Nolan feel too small in our world, smaller and not as thick as the Warrior? Compared on the home island, in Hoist and in an open fighting area: his height is right (1.83 m, the Warrior 1.91), he is narrow (shoulder joints 39 cm apart, the Warrior 42, and the armor on top of that).
- **How:** js/looks/sturdy.js, once at loading, no new file and no new skeleton. Hands, feet, neck, head, hair and height stay as they are. Numbers: `sturdy` (body 1) and `sturdyMore` (body 2) in js/data/castLook.js.
- **Body 1:** chest 8%, arms 8%, legs 5% (what he said yes to). Hardly seen from the game's camera. **Body 2:** chest 15%, arms 17%, legs 12%, shoulder joints 45 cm. Claude's pick.
- **Test:** `?sturdyShow` in any land, the key 9.
- **Checked by script,** all three bodies with the Claymore, running, jumping, dodging, fighting: nothing new goes through him, hair in the collar 2.5 cm at worst with body 2 (3.7 before). Built too late: 0. **Not checked:** a person, real FPS, every weapon's grip, the Bag's picture.
- **When he has chosen:** his numbers into `sturdy`, `sturdyMore` out, `sturdyNolan: true` in ASKED (js/data/evershore.js).

## What was found first
The owner: Nell looks fantastic, Nolan doesn't quite feel like the same cast, Minnow looks roughest. He doesn't want to remake Nolan if it can be helped.

**Found out by standing them side by side in Hoist:** most of the difference is the PAINT in the game, not the models. Three people, three ways of drawing. With Nell's paint on all three they look like one cast, and no Meshy credits are needed.

| Who | Today | Tried |
|---|---|---|
| Nell | js/soulDemo/soulPaint.js, no ink line, soft shadows, sea green edge of light (says "soul") | unchanged |
| Nolan | near paint, thin ink line, 1.75 m | Nell's paint, no ink line, all of him x 1.045 (1.83 m), head bone x 1.07 |
| Minnow | glow 0x2e2e2e and ink line: her skin goes white outside her own scene | Nell's paint, no ink line. Good enough, no new model needed |

- **The paint:** `createSoulPaint({ ...SOUL_BODIES.nell.paint, rim: '#ffe2c8', rimK: .16 }, hair).skin(map, false, false)`, then `transparent = false`. The sea green rim stays only for souls (whether Minnow gets it is a story secret, ask the owner).
- **Watch out:** Nolan's dyes, flow hair, near paint, weapons in his hand and fitted moves hang on his size and material. All behind a switch that is off.

**New people:** always attach the same style photo to the picture prompt, `souls/nell/clean_picture.png` on the branch `originals` (Claude's advice, the owner's idea was a photo of Nolan), and say that only the style is copied, not her face, hair or clothes. Main characters: high detail in Meshy, then slimmed to about 30,000 triangles. Background people: smart topology, a few bodies, recolored.

**Nell's green edge** (switch `calmEdge`, off, waits for the owner's yes): beside other people it looked like a mistake to him (Dec 29). With the switch she has everybody's warm edge and the sea green only while she fights. `calm` in js/data/soulBodies.js, any soul can have it.

**Background people** wear the same paint with `cast: true` in their line in js/data/packPeople.js. The first one: the new townsman (docs/PACKS.md, "The new townsman").
