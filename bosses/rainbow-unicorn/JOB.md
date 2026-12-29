# The rainbow portal boss, two forms (Dec 29, 2026)

Working names, picked by Claude, the owner may change them: **Razzmatazz** (first form) and **The Unwrapped** (demon form).

**State (Dec 29, evening): Job 1 is done, waiting for the owner's eyes. Both forms are light, have bones and move. Nothing in the game uses them yet. Job 2 (fight and arena change) is next, its prompt is at the end of this file.**

**Look at them:** https://mordis524-ctrl.github.io/tidefall/rainbow-boss-test.html (both forms, every move, a bright rink, a fire arena and plain gray).

| File | What | Triangles |
|---|---|---|
| razzmatazz_body.glb | first form, bright blue unicorn, butterfly wings | 1,506,228 |
| unwrapped_body.glb | demon form, black, torn moth wings | 2,040,950 |
| razzmatazz_picture.png, unwrapped_picture.png | the pictures they were made from: this is the look | |

Both: one welded piece, one material (color, metal/rough and normal picture), about 1.8 to 1.9 units tall. Both stand turned about 45 degrees to the side, so turn them to the front first.

## What the owner said (Dec 29)
- Every so often a random rainbow portal shows up. It leads straight into this boss fight: no zone, only the fight. Super fun, whimsical, super rare, not easy.
- First form: horn shoots glitter; skating leaves a rainbow trail that hurts like acid or lava; a gum shot traps you briefly so a slower big hit can follow; ultimate: he spins on his skates and explodes in a glitter bomb.
- Beaten, he goes in reverse: into a cocoon that sits there pumping, then he bursts out as the demon.
- **The two fights must not be the same.** The demon is way harder and way creepier. No longer fun, sparkly or rainbowy: "this is dark now".
- **He is fine with the demon being black.** The arena he fights in must not be a dark one.
- He likes the idea that the cocoon bursts in flames and the whole place turns into flames or a demon arena.

## Job 1: the models. DONE (Dec 29)
| What | Where |
|---|---|
| Game files | `main`, assets/models/blender/bosses/razzmatazz.glb (30,455 triangles, plus 396 for the gum bubble, 2.9 MB) and unwrapped.glb (31,760, 3.6 MB) |
| Blender files with bones, weights and all moves | here: razzmatazz_rig.blend, unwrapped_rig.blend |
| Files to change a move or the paint | here: work/. Scripts and how to run them: `main`, tools/atelier/rainbow/README.md |
| Full models | here, untouched |

**Both face +z, stand on 0 and are about 1.8 to 1.9 m tall.** The test page shows them 1.7 times as big (about 3.1 m), a good first size for the fight.

**Done from the owner's list:** all 16 wheels loose, demon jaw opens (42 degrees in his scream) and snaps shut, pink specks gone, clean golden eyes for the first form (they had stripes), rainbow on the demon burnt to ember, body black, eyes hot pink, glow map, gum strings and drips smoother and a darker pink. **The second feeler was already on the 3D model** (only the picture hides it), so none was made.

**Bones (70, same names in both):** root, body, hips, spine, chest, neck1-3, head, jaw, cheekL/R, earL/R, antL/R 1-2, gum, mane1-4 a/b, tail1-5, wingL/R 1-3 (upper wing), lowL/R 1-2 (lower wing), and per leg FL FR HL HR: up, lo, skate, wheel 1-4 (`wheelFL1`). `L` is his own left, +x. The first form's `ant` bones move nothing.

**Moves, with the moment they hit (seconds):**
| First form | Length | Hit | Demon | Length | Hit |
|---|---|---|---|---|---|
| idle (loop) | 4.0 | chews, one skate rolls | idle (loop) | 5.0 | head jumps to crooked angles |
| skate (loop) | 1.2 | | skate (loop) | 1.0 | claws himself forward |
| turnL, turnR (loop) | 1.0 | | turnL, turnR (loop) | 0.9 | |
| spin (loop) | 1.2 | two turns | spin (loop) | 1.0 | two turns, head stays on you |
| stop | 1.5 | stands at 0.35 | stop | 1.7 | dead stop at 0.13, only the head moves until 1.05 |
| jab (horn) | 1.15 | 0.54 | bite | 1.55 | 0.93 and 1.09, holds back from 0.34 to 0.84 |
| kick (skate) | 1.35 | 0.60, lands 0.95 | claw (left front) | 1.5 | 0.79 to 0.86, holds back from 0.38 to 0.72 |
| gum | 2.7 | bubble leaves at 2.03 | wingslap | 1.7 | 0.70 left wing, 1.10 right wing |
| hurt | 0.8 | | hurt | 0.75 | |
| death | 4.0 | on the floor at 1.72 | death | 5.2 | on the floor at 3.74 |

**Good to know:** `skate`, `turn` and `spin` play on the spot, the game moves him. `spin` and `stop` turn the bone `root` themselves. The bubble is its own mesh, `gum_bubble`, on the bone `gum`: its size is that bone's scale, at 2.03 it is gone and the game's own shot takes over. The wheels turn inside the clips (about 70 to 84 degrees a picture). For true speed, turn the `wheel` bones by code: radius 0.0455, first form, 0.045, demon, times his size. The demon's glow is `emissiveMap`, strength 1.6 on the page: turn it up and down for "lights out".

**Weak:** the demon's left feeler is grown into his mane, so it moves less than the right one. His neck creases when the head tips over about 70 degrees. The colors are in the pictures, a new color means a tint or a run of paint.py.
**Not checked:** a person, real FPS, the light of the real game.
**Still to make in Job 2, if the fight wants them:** horn glitter shot, dizzy, cocoon, the stare (wings open wide), wings folded round himself.

## Job 2: the fight (another chat, after the owner likes the models)
Claude's plan, for the owner to change. Numbers are first guesses.

**First form, a bright roller rink in the sky.** The attacks above plus a basic attack (skate kick, horn jab). The trail fades after about 6 seconds. The gum can be dodged, or broken by mashing. After the glitter bomb he is dizzy: the free hit.

**The change.** He falls, confetti, the music winds down. His own gum swells up and wraps him into a pink cocoon. It beats like a heart, faster and faster, and turns black. It bursts: a ring of fire runs across the floor, and whatever it passes changes. Colors burn off, the floor cracks open over fire, the decorations are left as burned shapes, the sky turns red and orange. Idea, not decided: "Boss Defeated" shows before the heartbeat starts.

**Arena rule:** bright fire BEHIND and UNDER him, so a black body stands out from every side. Same floor size and walls, two sets of dressing swapped behind the ring of fire, so it stays light.

**Demon form, new attacks and not recolored old ones:**
- Basic: bite, claw kick, wing slap. Some are held back a moment to catch people who dodge early.
- **Lights out:** the fire dies down for a few seconds. Only pink eyes and four burning skates circle you. Then he charges. The warning on the floor stays visible.
- **The stare:** the eyes on his wings open. Keep looking and fear fills up until you freeze for a moment. Turn away in time and nothing happens.
- **Gum strings:** black strings pull you toward his mouth. Hit or mash to break them.
- **Closing the circle:** he skates a burning line around you. When it closes, the inside erupts. Get out through the gap.
- **Moths:** burning moths crawl out of the cracks and come after you.
- **Ultimate:** he folds his wings around himself, the fire is sucked in, then two blasts, one after the other: two dodges. Dazed after it: the free hit.

**Rules that already stand:** no one-hit kills from stacked damage; warnings show the real danger area, fill up, fit the boss and share the one flash and sound; own health bar look per form; loot simply drops; death plays as a scene; scenes can be paused, hold to skip; the portal must look better than the old blocky ones.

**Open:** how rare the portal is, his level, his loot, the fake win.

## The prompt for Job 2
```
Tidefall job: build the rainbow portal boss fight and the arena change. The models are done, this chat is for the fight.

Get everything yourself from GitHub: repo mordis524-ctrl/tidefall. Read bosses/rainbow-unicorn/JOB.md on branch originals first. It has my decisions, the fight plan (Job 2), the list of moves and the second each one hits. Follow AGENTS.md on main. Use the skill tidefall-boss-builder. Don't ask me to find or attach files.

First ask me these, one at a time, each with your own pick and a rating out of 10:
1. Anything I want changed on the two models or their moves after looking at the test page.
2. His level, and how hard he should be.
3. How rare the portal is and where it can show up.
4. Does "Boss Defeated" show as a fake win before the heartbeat starts?
5. What he drops.

What I want:
- One fight in one arena behind a rainbow portal, no zone around it. The portal must look better than our old blocky ones.
- First form: bright roller rink in the sky. Horn jab, skate kick, glitter shots from the horn, a rainbow skate trail that burns and fades, a gum shot that traps you briefly so a slower big hit can follow (you can dodge it or mash out), and the ultimate: he spins and explodes in a glitter bomb, then he is dizzy and you get free hits.
- The change: he falls, his gum wraps him into a pink cocoon that beats like a heart, faster and faster, and turns black. It bursts, and a ring of fire runs over the floor and changes the whole arena.
- Demon form: way harder and way creepier, with his own attacks and none of the old ones recolored: bite, claw, wing slap, lights out, the stare, gum strings, closing the circle, burning moths, and the double blast.
- He stays black, so the fire has to be bright behind and under him from every side. No dark arena.
- Make the moves that are still missing in Blender with the scripts in tools/atelier/rainbow (dizzy, glitter shot, the stare, wings folded round himself). No Meshy, no credits.
- All our boss rules count: fair warnings on the floor, no one-hit kills, own health bar look for each form, scenes can be skipped, everything loads behind the loading screen.
- Keep it behind a switch that is off, with a test link for each form and one for the change.

Before you start, give me a short bullet list of what you'll do and the best Claude model and effort level. If it is too much for one chat, say how you would split it. Then stop and wait for my go.
```
