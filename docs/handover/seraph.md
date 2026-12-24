# The Winged One (Meshy boss test): handover
Branch `test/meshy-boss`, only new files, nothing in the game uses them. Working title only: no name, no story, no place until the owner decides. No Meshy credits were spent.

## State, Dec 23, first check-in
Done: original saved on `originals`, cut apart, 39,928 triangles with swords (plus 1,152 for the moving cloak), one picture set for body and one for wings, 37 bones, clips `idle`, `glide`, `slam`, page `seraph-test.html?look` with three buttons. No page errors. Bones and cloak cost about 2 ms a frame on a slow machine without a graphics card. Not tested on a real graphics card.

## Decided with the owner
- She glides instead of walking. The weight is in her wing strokes and landings.
- Not like Diablo: the empty hood is gone (feather helm), deep sea blue and gold, wings from indigo to rose. No scythes, no wings of light.
- **Fast and hard, but fair.** Never a stack that makes the next hit hurt more. Never one hit from full health: no single hit over half of a Mage's health. Every hit can be dodged, every big attack has a clear warning. Later phases are faster, not harder hitting. Two or three quick attacks, then a real opening.

## Still to build (only after his yes)
1. Clips: roar, stagger, death, `sweep` (one wing and one sword, wide), `feathers`, `eclipse`, two quick sword strings.
2. Attacks: **Dive** (slam), **Sweep**, **Feather rain** (feathers fall, stick in the floor, then she rips them back through you), **her shadow** (ultimate: she flies up, her shadow covers the floor, only the gaps between the feathers are safe).
3. The fight page, made like js/boss/longArm/testPage.js, with a short entrance.
4. Blind scores for looks, movement and fear, next to The Long Arm and The Tollkeeper, two tries each. Report to the owner.

## Watch out
- Half folded wings while she fights, or they hide the hero and the marks on the floor.
- The rose must not turn sweet. If she stops being scary, make the darks darker first (js/data/seraph.js).
