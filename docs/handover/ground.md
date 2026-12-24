# Close ground (branch `claude/ground-close`, Dec 24, morning)
The owner's go: Dec 24, 6:54 am. His rule: live only if it beats the old ground AND a blind judge scores it over 8; otherwise a test link. It scored 7.4, so it waited behind its switch. **Live since Dec 24, 8:12 am, by the owner's word.** The old ground: `&old=closeGround`.

## Why
Bellwake's ground is painted with 16 dots per meter. The normal camera shows it about 3 times bigger, a talk about 12 times.

## What it does (js/bellwake/closeGround.js, numbers js/data/closeGround.js)
- **Grain:** one 1024 picture for 4 m (grass, dirt, stone in its three colors), repeated by the shader (`sharpen`). It also bends the painted colors under it, so soft edges turn into brush marks.
- **Mask:** 8 dots per meter, red road, green water, blue paving (`maskTile` in js/bellwake/brush.js, painted in the worker). The shader cuts crisp edges out of it and takes the color of each side from further in; it draws foam and wet sand.
- **Carpet:** tufts, flowers and stones around the hero, 3 draw calls. Drawn right after the ground, **no depth written: rings, warnings, floors and feet always lie on top.** Two new squares per frame while walking. Low graphics has 40%. It sinks away when the camera draws back for a giant.
- **Paving and hilltop:** sharp pictures of their own (`paving`, the flagstones in js/demo/places/hillGround.js).
- With it on, brush.js (`rich === 3`) leaves out painted blades, flowers and stones, and paints the brook over the roads (bridges carry them).

## Scores, blind, 11 scenes, old and new shuffled
| Judge | Old | New | |
|---|---|---|---|
| 1 | 4.4 | 7.0 | new won 11 of 11 |
| 2 (another one, after the first fixes) | 4.5 | 7.4 | new won 11 of 11; 8 for the meadow, Marlow's talk, the campfire road and the hilltop; 6.5 for Threewinds, High Roost, the foot of the hill |
After judge 2, not scored again: the step in the shore at Threewinds (the shader looked over the side of a tile), the smear on the bank, the outline of the hill path, tufts at High Roost, fewer flowers.

## Checked
Off = the same picture as main (0.04 to 0.09% of the dots, floating petals). On: no page errors, 0 programs in walks and fights, slow frames 21 (old 24 to 27), draw calls +3 to +5, triangles +12 to 77 thousand. High, Low, all five bridges, Brasscap, Vesperlock, the demo's hill.
Not checked: real frame rate, flicker in motion, two players.

## Left
- Streaky sun shadows in close talks (the shadow filter, not the ground). The rail ruts on the first road and the rim of the hilltop are still soft. The finds' own beds (js/demo/finds/beds.js) are not sharpened.
- Other lands: `sharpen(material, {mask, wide})` and `carpet` work anywhere with a mask; Redmoon and the town have their own ground.
