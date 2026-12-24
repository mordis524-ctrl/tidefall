# The demo on a medium laptop (branch `claude/demo-speed`, Dec 24, 4:20 to 4:45 am)
**In one line:** the game can now lower its own sharpness when a computer can't keep up. Switched off, not on `main`, never tried on a real graphics card.

This is the open point of docs/side/H.md: "It has to run on a normal laptop" was never measured. The branch holds `main` of 4:24 am, `claude/horde-speed` (see side-horde.md) and the work below. Merging this one brings the horde work along.

## New
- Switch `autoSharp` (js/data/newLooks.js, off). When too many pictures come late, the 3D picture is worked out with fewer dots and stretched: 100, 86, 74, 62% of the width and height. When it runs calmly again it goes back up. Texts, bars and menus stay sharp. Never more than 5.2 million dots, so a 4K monitor is not punished.
- It gives up by itself where dots are not the problem (it steps back and waits longer each time), and it never changes during a boss entrance, in a menu, in the film viewer or while the game is still loading.
- Rules js/graphics/autoSharp.js (no drawing in there), numbers js/data/sharpness.js, wiring js/game/sharpen.js. The speed meter shows "Sharpness NN%" when it is below 100.
- `node tools/speed/check-sharp.mjs` plays whole evenings on pretend computers. `tools/speed/spots.mjs` lists what a picture costs at places of a zone.

## Numbers (no graphics card here: only the difference counts)
- The four steps, same spot: 674, 531, 416, 349 ms for one picture. 0 new shader programs.
- The Bosun's party with 42 enemies, `lightFoes,fewLamps,autoSharp` against nothing: 712,527 -> 515,144 triangles. Time for one picture at full sharpness 360 -> 344 ms, so only 4% less: in the Vale the enemies' triangles are not what costs the most. The gain there has to come from the sharpness steps.

## Checked
- Switches off, against `main`: the demo's two spots are identical, dot for dot. The Keep differs in 0.05% (moving things).
- With all three on: hitches.mjs 0 programs (Bellwake, the Keep's enemies).
- With switches off: tools/coop/rules.mjs all good, tools/coop/demo.mjs all good (before the last merge of main; after it only with the switches on), tools/demo/thread.mjs plays the story up to going into the Keep.
- With all three switches on (4:53 am): thread.mjs plays the story up to going into the Keep, tools/coop/demo.mjs all good, tools/coop/rules.mjs all good.
- Not checked: the Keep's part of the demo for one player with the switches on (co-op does go through it).

## Weak
- Nobody has seen it on a real laptop. The numbers for "late" (20 ms) and "how much a step must help" (6%) are careful guesses.
- 62% is visibly softer if you look for it. 86 and 74 are hard to tell from full.
- Playing for two: each computer decides for itself, nothing is sent.

## For the lead
- The `autoSharp: false` line went in with commit 481156e7, not in a commit "LEAD: switches" of its own. Sorry. It is one line in newLooks.js.
- Found, not mine, not touched: the demo asks for `assets/models/light/drownedGunner.bin`, which does not exist (404, also on `main`; he is then drawn with his full body). And `assets/audio/voices/bellwake/lines.json` is missing (404).
- Try it: `?demo&new=lightFoes,fewLamps,autoSharp&fps`. Turn a switch on for everybody only when the owner says so.

**Honest score:** 7 of 10. The rules are solid and tested; the proof on a real laptop is missing.
