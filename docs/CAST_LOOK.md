# One look for everybody (Dec 29, tried in pictures only, nothing in the game is changed)
The owner: Nell looks fantastic, Nolan doesn't quite feel like the same cast, Minnow looks roughest. He doesn't want to remake Nolan if it can be helped.

**Found out by standing them side by side in Hoist:** most of the difference is the PAINT in the game, not the models. Three people, three ways of drawing. With Nell's paint on all three they look like one cast, and no Meshy credits are needed.

| Who | Today | Tried |
|---|---|---|
| Nell | js/soulDemo/soulPaint.js, no ink line, soft shadows, sea green edge of light (says "soul") | unchanged |
| Nolan | near paint, thin ink line, 1.75 m | Nell's paint, no ink line, all of him x 1.045 (1.83 m), head bone x 1.07 |
| Minnow | glow 0x2e2e2e and ink line: her skin goes white outside her own scene | Nell's paint, no ink line. Good enough, no new model needed |

- **The paint:** `createSoulPaint({ ...SOUL_BODIES.nell.paint, rim: '#ffe2c8', rimK: .16 }, hair).skin(map, false, false)`, then `transparent = false`. The sea green rim stays only for souls (whether Minnow gets it is a story secret, ask the owner).
- **Still to try on Nolan:** eyes about 10% bigger and bolder brows, on his own picture and mesh. No new model, no new rig.
- **Watch out:** Nolan's dyes, flow hair, near paint, weapons in his hand and fitted moves hang on his size and material. All behind a switch that is off.

**New people:** always attach the same style photo to the picture prompt, `souls/nell/clean_picture.png` on the branch `originals` (Claude's advice, the owner's idea was a photo of Nolan), and say that only the style is copied, not her face, hair or clothes. Main characters: high detail in Meshy, then slimmed to about 30,000 triangles. Background people: smart topology, a few bodies, recolored.
