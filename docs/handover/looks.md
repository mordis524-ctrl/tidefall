# The looks pass (branch `looks-pass`, Dec 24, morning)
The owner's go: Dec 24, 4:25 am. The looks that kept coming back in the demo's scores (docs/handover/side-H.md). Merged on his word at 6:14 am ("Add it if it looks better"), after pictures of old and new side by side.

## What changed
| What | Switch | Where |
|---|---|---|
| Smooth edges on everything (4 samples), High graphics only. The canvas had them, but the picture is drawn into buffers first, and those had none | `smoothEdges` on | js/graphics/post.js, js/graphics/leafEdge.js |
| Bellwake's trees and bushes: flowers turned outward and up, color by place, warm hearts. Same number of cards | `softPetals` on | js/bellwake/bloom.js, js/data/petalLooks.js |
| The ink on weapons is never thicker than the hero's | `fineInk` on | `outlineFine` in js/core.js, js/weapons.js |
| Round places where roads meet: paved with worn stones | `roundPaving` on | `plaza` in js/bellwake/brush.js, `PAVING` in js/data/valeGround.js |
| Demo only: real candles at the wedding, a dance floor and flowers at the Bosun's party, no seam in the sky on Lookout Hill | `demo` | js/demo/finds/wedding.js, js/demo/scenery.js, js/demo/sky.js |

- A broken (NaN) pixel now takes the color beside it (post.js). Smooth edges broke single pixels at the rim of rings; they showed as dotted dark circles.
- `bed()` (js/demo/finds/beds.js) is drawn before all rings and warnings. Painted ground must never hide those.
- The normal game has no low talk camera outside Redmoon, so the flat sky was the demo's problem only.

## Scores, blind, from still pictures (all with the new trees ON)
- Old and new side by side, shuffled, 8 scenes: the new one won all 8. Average 5.6 -> 7.0. Landing 5.5 -> 7.5, road 6 -> 7.5, trees 5.5 -> 7.5, wedding 6.5 -> 8, party 5.5 -> 6.5, talk 4.5 -> 5 (enemies stood in that picture), lookout 5 -> 6, closing page 6.5 -> 8.
- After the last fixes, a second and stricter judge, new pictures only: 6.6. Landing 7, road 6.5, trees 6.5, wedding 7.5, party 6.5, talk 6, lookout 5.5, closing page 7.5. **The goal of 8 is not reached.** Two tries used; the rest is in docs/POLISH_LIST.md.

## Checked
Applebell, Keep, Ice Caverns, Ember Depths, start island on High, Low and back; Redmoon; 38 seconds each of Vesperlock, The Hush, The Unfinished: no page errors, no shader programs built in the fights. Draw calls: landing 194 -> 195. All switches off with `?old=all` works.
Not checked: real frame rate (smooth edges cost the graphics card something; Low has none), motion by eye, two players.
