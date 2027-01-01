# The button villagers (Button Island)
The people of Button Island: a button with yarn arms and legs, knotted eyes, a yarn mouth, knitted boots and often a cape. Sculpted by ChatGPT (Jan 1, 2027; originals: branch `originals`, buttonisland/villagers/), given bones, colors and movement by Claude the same day. **Not in the game.** The owner's yes: Jan 1, 2027, 3:02 pm. Waits for Button Island itself.

**Look at them:** button-villagers-test.html (village life with 40, twelve in a row, face to face, Nolan beside them).

## Use them
```js
const folk = await createButtonFolk({ scene, people: mixVillage(3, 40).map((v, i) => ({ ...v, at: [x, z], face: 0 })) });
folk.list[0].play('walk').feel('happy');      folk.update(dt);      folk.dispose();
```
- **js/packs/buttonFolk.js** = mixer, body, movement. **js/data/buttonFolk.js** = colors, heights, every number of the moves.
- **Moves:** `stand`, `walk`, `talk`, `wave`, `cheer`. **Faces:** `happy`, `sad`, `sly`, `amazed`, or `''` for his own. They blink, and the mouth moves while he talks.
- **Walking:** move `root` yourself with `me.speed` (meters a second). The feet go by that number, so they never slide.
- **Somebody special** (king, shopkeeper): write his line by hand instead of mixing: `{ body, arms, legs, boots, cape (0 = none), eyes, mouth, size, long, colors: { Button, Yarn, Face, Cape, Boots, Braid, Welt } }`. `dye({ Cape: '#...' })` changes colors later.
- **`mixVillage(seed, n)`** draws several for everybody and keeps the one who looks least like the others. Same seed, same village, also for two players.

## Good to know
- **6,912 mixes of parts,** times 16 button colors with capes and faces that suit them (`BUTTONS`, `CAPES`) and four kinds of height (`AGES`): child, short, grown, tall, 0.6 to 1.6 m.
- **Arms and legs 1, 2, 3 are ways to stand.** ChatGPT sculpted them in a pose. buttonfolk.py makes each limb straight and keeps the pose as numbers, so standing still they look exactly as sculpted, and moving they bend like a hose. No elbow, no knee.
- **Cost:** 620 KB for the whole kit (was 53 MB). One villager = one draw (and one for the shadow), up to 12,000 triangles near, about 2,400 from 10 m on.
- **Nell's paint** (castPaint), no ink line. Buttons have a small shine.
- Short legs get a shorter cape, or it drags over the ground.
- **Weak:** hands are knotted lumps without moving fingers, so they can't hold things yet. They can't sit. In a big cheer the cape is a little stiff.
- **Made again with:** `python3 tools/atelier/packs/buttonfolk.py <Parts> <raw>`, then `node tools/atelier/packs/buttonfolk.mjs <raw> <folder with node_modules>`.
- **By script:** `node tools/open/buttonFolk.mjs <folder>` (pictures; feet, twins, triangles).

## Score (Claude, Jan 1, not a blind second scorer)
Looked at in Hoist beside Nolan, Nell and four townsmen, and on the page: 9 from the game's distance, 9 face to face.
