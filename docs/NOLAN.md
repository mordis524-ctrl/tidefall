# Nolan, the main hero (switch `nolan`, off)
## The new Nolan (Jan 1, 2027, switch `newNolan`, ON since 12:58 pm by the owner's word)
The owner's newest Meshy model ("Young Adventurer in Blue Vest"). He is used wherever `nolan` is on (the demo). Before: `&old=newNolan`. Elsewhere `&new=newNolan` brings him, with `nolan` and `castLook`.

| What | Where |
|---|---|
| Untouched model, locked in | branch `originals`, heroes/nolan/nolan_meshy_locked.glb |
| Blender pieces and scripts, and how to run them | branch `originals`, heroes/nolan/part2/ (README.md). Built again from scratch: same mesh, same paint |
| Skeleton, skin, maps | `tools/blender-heroes/rig/nolan2.py <part2 folder>`, then `twohands.py heroNolan2`, `dualwield_moves.py`, `stances.py`, `runs.py` |
| Game files | assets/models/hero_nolan2.glb (2.2 MB, about 30,600 triangles, 1.83 m) with .dye and .hair maps, twohands/heroNolan2.glb, dual/heroNolan2.glb |
| Hair and collar | `FLOW.nolan2` in js/data/heroFlow.js |
| Sword grip | `CLOSE` in js/data/swordHold.js |

- **His face (Jan 1, evening, switch `nolanFace`, on; before: `&old=nolanFace`, file hero_nolan2_plain.glb):** see "His face" below. nolan2.py and nolan2_hair.py now write hero_nolan2_plain.glb, nolan2_face.py makes hero_nolan2.glb out of it.
- **Hair (Jan 1, 1:30 pm):** `hairfix.py` (branch `originals`, part2) paints hair, streak and bun and makes the soft hair map; `tools/blender-heroes/rig/nolan2_hair.py <part2 folder>` lays them over the finished file without rigging again. Never mark hair with a box: that cut the dye off across his bangs and neck. Beside each other in natural, black, white and pink: front 9, sides 9, back 8.8 close up.
- **Done in Blender:** cream streak all the way back (painted since 1:30 pm), low knot behind the neck, navy outside of the collar with gold lining, warmer skin, boot shine spots gone, fingers apart and rigged, empty lantern spot kept. No stretching of face or body. No Meshy credits.
- **Score beside Nell in Hoist:** front 9, sides 9, behind 9 from the playing camera close up see "Hair" above.
- **Moves (nolan-check, Hook and Claymore):** knot at most 2.2 cm in the collar (E), hair 0.8, face 0.3.
- **Films:** the painted film face (js/films/filmBody.js) is for the old head and isn't needed any more: he has a real one. Nobody has connected it to the films.
- **Not checked:** a person, a controller, real FPS, two players.

## Older, about 26 (Jan 1, 2027, switch `olderNolan`, ON; before: `&old=olderNolan`)
The owner: the voice stays, but Nolan looks too young for it. Same man, same clothes, body, rig, moves, dyes and lips, only his head is older. No Meshy credits.
- **Look at it, with his voice:** https://mordis524-ctrl.github.io/tidefall/faces-test.html has Clean-shaven, Stubble, Before. "Again" says the same line with the next face.
- **The owner's pick, Jan 1, 10:04 pm: with stubble** (`nolanStubble`, ON, assets/models/hero_nolan3s.glb), and it runs up in front of his ears into his hair (his wish: it used to stop at the jaw). Clean-shaven: hero_nolan3.glb, `&old=nolanStubble`.
- **Made with:** `python3 tools/blender-heroes/rig/nolan3.py`, 6 seconds, out of hero_nolan2.glb. **After any change to hero_nolan2.glb run it again.** All numbers stand in `OLD` at its top: eyes 8% smaller, chin 9 mm longer, flatter cheeks, lower brows, corners of his mouth down, head 3% smaller, bangs closer to his head.
- **How old he looks sits in very small numbers.** The first try had twice as much and drawn wrinkles and was 45 at once. Don't draw lines in his face.
- **Eyes** may only be made smaller evenly around the middle of the eyeball, or the lids don't close any more.
- **His moods:** `nolan3` in js/data/faces.js.
- **Checked:** nolan-face.mjs all good for both (blinks, shuts his eyes, follows a recorded line), nolan-check with the Claymore as good as before or a little better, hair dye in pink.
- **Score (Claude) in Hoist beside Nell and Minnow:** clean-shaven 9, stubble 9.2 since it reaches his sideburns. **Not checked:** a person, real FPS (same triangles as before).

## His face
Look at it, with his voice: https://mordis524-ctrl.github.io/tidefall/faces-test.html (js/faceTest/index.js). By script: `node tools/heroes/nolan-face.mjs <folder>`.
- **Same bones and same code as Minnow's:** x_eyeL/R, x_lidL/R, x_browL/R, x_jaw, x_lipL/R; js/looks/face.js, his numbers `nolan` in js/data/faces.js. `faceOf(body)`: `.look`, `.mood` (calm, happy, sad, worried, surprised), `.closed` (1 = asleep), `.talk`.
- **Recorded lines:** `faceOf(body).say('s3_nolan_1', () => audio.currentTime)`. The mouth follows the sound and stops with it, `.hush()` when the player clicks on. All 64 files of the three days are in js/data/lips.js, made by `python3 tools/voices/lips.py <voices folder of the branch originals>`, and the sound in assets/audio/voices/threeDays/. New lines: same tool, old ones stay.
- **Made again:** `python3 tools/blender-heroes/rig/nolan2_face.py <part2 folder> <nolan_meshy_locked.glb>`, both on the branch `originals`, heroes/nolan/. 10 seconds. It cuts with Minnow's tools (tools/blender-heroes/minnow/face.py) along his own lines. His picture is 2048 x 2560 now, the strip below is the new face.
- **Brows are part of his skin,** they don't change with the hair dye. His eyes can't be dyed yet.
- **Chin and jaw hang fully on his head.** Turned 60 degrees, or 35 with a nod, his face keeps its shape. The old limit of 30 degrees is gone.
- **Score (Claude) in Hoist beside Nell and Minnow:** face to face 9, playing camera 9. 33,000 triangles (was 29,900).
- **Weak:** shut lids are a shade darker than his skin. Dark corners of his mouth are his model's own.

## The Nolan in the game today (switch `nolan`)
His look is locked in by the owner (branch `originals`, heroes/nolan/, JOB.md). With the switch he stands in the Warrior's place, with the Warrior's moves, weapons and numbers.

| What | Where |
|---|---|
| Slimmed model, pictures, how it was made | branch `originals`, heroes/nolan/part1/ |
| Skeleton, skin, colors for the game's light, belt, dye and hair maps | `tools/blender-heroes/rig/nolan.py <that folder>`, joints in joints.py. Then `twohands.py heroNolan`, `dualwield.py heroNolan`, `stances.py heroNolan`, `runs.py heroNolan` |
| Game files | assets/models/hero_nolan.glb (2.4 MB, 30,388 triangles, 1.75 m) with .dye and .hair maps, twohands/heroNolan.glb, dual/heroNolan.glb |
| Entry | `heroNolan` in js/models.js. `movesOf: 'heroSolar'` = he moves like the Warrior |
| Moves of the camera behind the hero | the Warrior's own files, fitted to Nolan's arms and legs when he is put on (js/sharedMoves/fit.js, called by js/openCamera/body.js). No copies: mend a move once |
| Numbers of hair, collar | `FLOW.nolan` in js/data/heroFlow.js, code js/looks/flow.js |
| How he is shaded | `NEAR.nolan` in js/data/nearPaint.js (his green dye zone is rope, so it doesn't shine like gold) |

- **58 bones:** the heroes' 52 with fingers, plus `x_hair0` the knot, `x_hair1` to `3` the loose pieces in front (right lock, cream lock, thin one in the middle), `x_collar`, `x_lantern`.
- **The tall collar has a joint of its own** and leans the way his head leans against his chest. In the shared run he bends forward and looks up: a stiff collar went straight through his head.
- **The lantern:** hang it on `x_lantern`, an empty bone on his left hip that moves with the hips. Lantern and loose rope ends are a job of their own (JOB.md).
- **Four dyes:** main = blue cloth, trim = rope and rope belt, metal = brass, and a new one, `lining` = gold inside the collar and the cuff. The fourth is the blue of hero_nolan.hair.png and works for any model with `lining` in js/models.js and in its .dye.json. The two patches and the shoulder stitches take no dye. Hair and cream lock can be recolored too.
- **Added to the model:** the rope belt goes all the way around now, and the shirt under the coat is clean.
- **Check:** `node tools/heroes/nolan-check.mjs [weapon] [folder]` measures every picture on his drawn skin. Dec 29, Hook and Claymore: running, dodging, jumping: knot at most .1 cm in the collar, hair .4, loose hair .5 in the face. Hard hits and the spin: knot 1.0, hair 3.8 at the inside of the collar, nothing seen of it in the pictures. Built too late: 4 with and without him.
- **Not checked:** a person, a controller, real FPS, two players, cutscenes and the opening with him in it.
- **Weak:** the stitches on his shoulder stretch when he lifts that arm. A few tiny dark dots where hair and collar meet in front. The front of the cream lock stands up a little more than in the picture. The Warrior's odd hand in hit three (docs/POLISH_LIST.md) is his too.
- **Height:** 1.75 m by the owner's word, the Warrior is 1.95 m. With `castLook` (off, his wish of Dec 29) 1.83 m, Nell's paint, bigger eyes, bolder brows: docs/CAST_LOOK.md.

## How he holds a sword (switch `swordHold`, Dec 29)
- **What was wrong:** the grip had been set by hand for the Warrior's glove, whose hand is 40% longer. The handle lay up to 5 cm away from the curled little finger. And his standing pose was typed in by hand.
- **The hand:** `CLOSE` in js/data/swordHold.js: where the handle lies and how far each finger bends, worked out on his skin by `tools/heroes/close_grip.py`. Every handle becomes 29 mm thick inside the fist, by itself, also for new weapons (js/weapons.js `handleOf`, `cutAcross`). **Another hero:** run the script, add his row. The old Warrior's glove has odd fingers, no good grip came out, he keeps the old one.
- **The stances:** `ready` (enemy within 13 m, or a blow in the last 4 s) and `calm`, out of the free pack's Sword_Idle and Idle_Loop: tools/heroes/ready_moves.py, js/openCamera/ready.js, numbers `STAND`. Very big weapons stay low in both. Two weapons at once: the old way. In the Bag he still stands the old way, with the new hand.
- **Check:** `node tools/heroes/hold-check.mjs` (every weapon, how far each finger is from the handle: all 21 touch) and `node tools/heroes/hold-flow.mjs` (nothing jerks between stances, hits, run, dodge).
- **Weak:** the Warhammer's handle bulges just beyond his fist. Two weapons at once weren't looked at.

## His slash throws a crescent (`flySlash`, ON in the demo since Jan 2, 2027)
The owner, Jan 1, 11:07 pm: the slash feels weak. Now the swing hits at once as before, and a slanted blade of light flies off it, 9 m far and 2.6 m wide. Whoever the swing has hit it flies past; everybody else on its way takes the same hit once. Walls stop it.
- **Heavier:** both hits feel `heavy` (js/data/hitFeel.js) instead of `medium`. That also makes normal enemies flinch for a third of a second, never an elite or a boss. Two recorded sounds lie over the old one.
- **The spin:** 14% bigger, 30% brighter, thicker, and its hits reach as far as its light.
- **Not changed:** normal hits, leap, ultimate, buttons, damage. With a friend (co-op) the slash is the old one, because his screen wouldn't show the crescent.
- **Files:** numbers js/data/flySlash.js, rules js/game/heroMoves.js (`throwCrescent`, it flies as a `lineProjectile` of js/abilityEngine.js, `skip` and `onHit` are new there), look js/fx/flySlashFx.js and `flyCrescent` in js/data/animations.js. Check: `node tools/open/flySlash.mjs <folder>`.
- **Score 9** (Claude, from pictures). **Not checked:** by ear, a person, FPS. Before: `&old=flySlash`.
