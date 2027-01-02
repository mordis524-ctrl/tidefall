# The open camera test: where it stands

A camera behind the hero, 3-hit attacks and a jump. Only in the Dandledown, only the Warrior, only normal enemies, only alone. Switch `openCamera`, **off for everybody**. The owner's order and answers: docs/research/19-open-camera.md; big worlds: topic 20. What he decided later than that page is in the first chapter here.

**To play (works once this is on `main`):** `?play&zone=bloomland&lvl=14&new=openCamera` (the switch turns on `bloomland`, `windmill`, `controller`, `quickDodge` and `heroRuns` by itself). `&fps` = the meter, `&noarrival` = without the first film.

## His rules for this test
- Pressing and holding both always work, no setting. Three hits, the third is the big one. Light and heavy can be mixed. A good rhythm gives 10% more, holding has no punishment, nothing breaks the row.
- **No heavy attack** (Dec 25, 7:28 pm: "I don't think it's necessary at all"). It is gone from the code too; the table and the evening notes below still speak of it.
- No parry, no block. A dodge at the last moment gives a small bonus. Enemies come from all sides at once. Holding does as much damage as the automatic swing does now.
- Controller first. **Falling is real** (6:40 pm): over any edge, on foot or with a jump, nobody is put back up; a long fall hurts, too far is death. No invisible walls in the air. Nobody gets stuck.
- The old game stays exactly as it is. Merge only with the switch off. Read the board in docs/ONE_WORLD.md before every push.
- His hands decide, not our scores.

## Inside houses (Dec 27, switch `tavernRoom`, off)
The camera ignores the walls of the house he is in, stands at 80% of its distance and higher, and turns freely. What is in the way disappears instead (js/house/indoors.js, all numbers js/data/houses.js):
- **Roof:** gone while he is inside. **Walls:** gone while the camera is beyond them, inner walls only where they stand between. **Furniture:** gone while it covers his chest or head (knees too, when it is tall). What stands on a table goes with it. Shadows stay, so the light in the room never changes.
- **Outside:** the land isn't drawn (js/house/dark.js), so a room costs about a third of the drawings of the meadow. On the threshold both pictures melt for half a second. The Bag and films are left alone.
- **On the way out** the house stays open until the camera has left it too, then it is whole.
- **A new house:** 1. an entry in `land.houses` with `doors`. 2. `createParts(high)`, every wall, the roof and each piece of furniture is a part (`parts.add`, `parts.thing`, `parts.tag`, `parts.wear`), its paint goes through `parts.paint`. 3. `dress(house, { group, parts, walls, roof, doors })`. At most 128 parts a house. One floor only so far: upstairs needs a rule of its own.
- **Petals:** js/house/petals.js knows Halfstorm's. Another land's petals: its mesh name into `NAMES`.
- **Empty hands:** js/looks/bareHands.js. The run without a weapon is his own run with the left arm's swing mirrored onto the right.
- **Test:** `node tools/open/houses.mjs [folder for pictures]`.

## Done
| What | Where | Checked by |
|---|---|---|
| **Camera:** all around, up 25 and down 65 degrees, over hills it rises, at walls it comes closer, thin stalks don't count, the hand always wins, a bit farther back in a fight, wider and closer when it looks up, stays under the arch when he walks below it | js/openCamera/rig.js, solid.js, numbers js/data/openCamera.js | `node tools/open/rig.mjs` (over the whole land without a browser) |
| **Hands:** caught mouse, free in every window, W A S D, controller, Settings (speed, distance, width of view, up and down reversed), buttons on the screen | hands.js, screen.js | `node tools/open/input.mjs` (real keys, real mouse, a pretend controller) |
| **3-hit attack**, soft aim, step up to the enemy, tiny stop, sparks, lock on, next target, late dodge, marks for blows from behind | combo.js (rules), fight.js, numbers js/data/openCombat.js | `node tools/open/combo.mjs`, input.mjs |
| **Attack dash** (`dashHit`, on since Dec 29): somebody he means is 1 m or more beyond his reach and up to 6.1 (he moves 5 m at most, like his dodge): he shoots over to him first, then the same swing. The hidden lock (`nextOne`): whoever the stick points at most exactly, even if somebody beside him is closer, else the one he is hitting, else the nearest, also behind him; the player's lock on wins. Never over a step of 1 m, never at peaceful ones. A dodge breaks it off | fight.js (`nextOne`, `clear`, `rushOn`), numbers `DASHHIT` in js/data/openCombat.js | `node tools/open/dashHit.mjs`, dashFight.mjs |
| **Jump**, light and heavy hit in the air, over the edge and back, sliding off rocks and roofs, one floating target at (-10, 80) | jump.js | input.mjs: 300 jumps all over the land |
| **Moves of the Warrior:** 3 light, 3 heavy, 2 in the air, slam, jump, fall, landing. His model is untouched, they are laid over his own | body.js, assets/models/open/warrior_moves.json, made by `python3 tools/open/moves.py` | `node tools/open/swings.mjs <folder>` (picture series) |
| **Speed:** what stands behind a hill isn't drawn, the windmill's pictures take 50 instead of 122 MB, and defeated creatures give back their two bone pictures (now in every land and with both cameras: js/graphics/boneTidy.js) | hide.js, lighter.js | `node tools/open/hidden.mjs <folder>` (dot by dot), cost.mjs, long.mjs |
| **Looks from down here:** grass turns to the camera and grows all around him, rock instead of green teeth at the foot of cliffs, smaller health bars up close | cover.js and ground.js of js/land/bloom/, screen.js | `node tools/open/look.mjs <folder>` |
| **Switch off = nothing loads** | | `node tools/open/off.mjs` |

All tools need `THREE_DIR` or three@0.170.0 in /home/claude/cdn (`npm i three@0.170.0`).

## How it hangs together
`js/game/start.js` makes `G.open` (js/openCamera/index.js) after the land is built. It lends its keys to js/controls/scheme.js (nothing is saved), turns the held direction in moveKeys.js to where the camera looks, and hears mouse and keys before the old game does, so the old click rules never run. Shared files have one tagged line each: search **OPENCAM**. The hero still lives on a flat plane; the jump only tells the drawing side his true height (`lift.air`).
- **"He swings by himself when somebody is close"** later = call `combo.press('light')` in fight.js `step` when `choose()` finds somebody and no swing runs.
- **Two to four players** later: combo.js and rig.js know nothing of the page, one of each per hero. Hits go through `damageEnemy` like every hit. Not tried: `createOpen` returns null in co-op.
- **Another land:** `WHERE` in js/data/openCamera.js, and solid.js needs to know its big things. Another hero: his own clips, and `cls` there.

## What it costs (triangles in thousands / drawings, 1280 x 720, High, no graphics card here, so no FPS)
| Place | Old camera | Open, north | east | south | west |
|---|---|---|---|---|---|
| Balcony | 993 / 253 | 1330 / 343 | 716 / 245 | 558 / 239 | 744 / 222 |
| The Ribbons | 779 / 174 | 1205 / 263 | 742 / 251 | 658 / 263 | 776 / 224 |
| Foot of the mill | 1210 / 288 | 1005 / 209 | 908 / 259 | 879 / 313 | 894 / 232 |
| Puffwoods | 899 / 154 | 988 / 202 | 1319 / 298 | 844 / 260 | 840 / 177 |
| Shelves | 839 / 207 | 1182 / 278 | 667 / 192 | 733 / 216 | 1221 / 320 |
| Upland | 719 / 188 | 722 / 188 | 1021 / 265 | 1241 / 391 | 840 / 212 |

(Measured with the camera at 6.5 m. It stands at 8 m since Dec 25, 6 pm, which changes little.)

(These are the numbers before the smoothness night. With `lightLand` the middle of 24 views is 781k instead of 1,089k, see the next chapter.)

## The smoothness night, Dec 26
No graphics card here: triangles, effects, seconds of this machine, never FPS. Links for his PC: docs/TEST_LINKS.md, "Smoothness".
| | Before | After | Check |
|---|---|---|---|
| Effects built in the middle of play, Applebell Green (his 978 ms) | 41 | **0** | `node tools/speed/built.mjs '?play&zone=applebellGreen'` |
| the same in the Dandledown, Bellwake, the three dungeons, the new Keep | 10 to 12 (the first look into the Bag) | **0** | built.mjs, `NEW=nearAll node tools/open/late.mjs` (19 camps) |
| Something brand new turns up all the same (stand-in driver, 40 ms each) | the game stands still 200 ms | **0 ms** | `node tools/speed/soft.mjs` |
| Triangles, middle of 24 views (`nearAll`) | 1,089k | **781k** | `node tools/open/who.mjs --new nearAll [--old lightLand]` |
| the heaviest view (balcony, north) | 1,548k | **1,068k** | same |
| Own code in one picture | 5.4 to 5.6 ms | 5.5 to 5.9 ms, **not better** (what was saved goes into looking who stands behind a hill, and `nearAll` does more) | `node tools/open/busy.mjs` |
| Pictures left on the card after 15 minutes of fighting, old camera (live) | 1,942 and growing | **about 100, flat** | `node tools/speed/leaks.mjs '<link>' 200 6` |
| the same with `nearAll`, 20 minutes, 800 defeated | 339 and growing | **about 130, flat** | same |
| Loading, own machine, 50 Mbit line | 15.6 s, 38 MB, 368 effects | **13.3 s, 25 MB, 270 effects** | `node tools/speed/loadcost.mjs . '<link>' --mbps 50` |
| Loading with the stand-in driver (`softBuild` off and on) | 20.8 s | **11.4 s** | soft.mjs |

- **`softBuild`** (js/graphics/softBuild.js): effects are built side by side behind the loading screen; one that turns up in play is left out of the picture for a moment instead of stopping the game. Comes on with openCamera.
- **`lightLand`:** far golden flowers, poppies and stalks are flat (js/land/bloom/farPuffs.js), nothing of them is drawn out of the picture or behind a hill (js/land/behind.js), the windmill beyond 80 m has shorter lists of triangles (js/openCamera/thin.js, assets/models/light/mill.bin, made by tools/open/mill-light.mjs), its file has smaller pictures (tools/open/mill-small.py). **After any change to mill.glb run both tools.** Changes are laid over a few meters, dot by dot, nothing pops.
- **What is painted costs more than triangles now:** `node tools/open/paint.mjs --parts`: the ground alone is about a quarter of the picture. On a small card that is what is left to win.
- **Tried and thrown away:** asking for the big files earlier. The code then waits for them, half a second slower (measured with HTTP/2).
- A stalk near the camera no longer stands there without its head.

## Dec 25, night: third version
His words after the second one (7:08 pm): "feels a lot better", still clunky, "shoulders feel really stiff", exploring "a million times better", combat "okay, not amazing", the weapons look really bad from here.
- **Why he was stiff, measured:** in every swing hips, chest, shoulder and arm were fastest in the very same moment (0.117 s). Now hips .04, shoulder .09, arm and blade .14 to .18. tools/open/moves.py `flow` does it (`LEAD`, `GAIN`), clips run at 60 pictures a second instead of 30, and the wrist and elbow no longer snap over in one picture (it was up to 180 degrees).
- **Moves join without a jump:** body.js, hips first, then back, then arms (`IN`, `OUT`). Before, a new swing during the fade of the last one jumped.
- **Springs on top of everything:** js/openCamera/sway.js, numbers `SWAY`. Head first into a turn, back and arms swing out when he starts, stops, turns, spins, hits or is hit. Works with any body that has these bones.
- **The stop of a hit was a stutter:** `hold` in visuals.impact holds the whole picture and then lets it jump. Not used here any more. Now only he and the one he hit stand still (`LAND`), and he catches up afterward.
- **Hits:** pushed along the cut, the third throws small ones up, the view gives way along the cut (`O.nudge`), the ribbon hangs on the blade itself (js/fx/heavyTrail.js), sounds vary. Why: docs/research/22-hits-that-land.md.
- **His layout (7:33 pm):** Square hits, X interacts and jumps, Circle dashes, Triangle = ability 1, R1 potion, R2 ultimate, L2 held + Triangle or Circle = abilities 2 and 3. `more+north` in `PAD`. L2 + X, L2 + Square, L1 and the cross to the right are free. Saved under a new name (`tf_open_buttons2`), so old choices don't get in the way.
- **Falling:** `FALL` in openCombat.js: free up to 4 m, dead from 14 m, in between up to 85%. On foot he has to run against an edge for .16 s, and never in the middle of a swing or a dash.
- **Tests:** combo, move and falls .mjs (no browser), input.mjs with the new parts hit, cliffs and edge.
- **Not scored by a blind helper.** His hands decide.

## Dec 25, evening: his first run, and what came of it
He played it: 118 FPS on average, 24 hiccups, the worst 938 ms ("building new effects"). **His words:** the body is clunky, camera a bit too close, combat okay, "I'm fine with any redoing if the game looks as beautiful as it did when I could look around". He asked whether jump and the heavy hit are needed at all.
- **Hiccups:** `node tools/open/late.mjs real` fights in all 19 camps after a slow download: nothing is built late. The FPS meter counted what happens behind the loading screen; it no longer does, and every hiccup says when it was. **Ask him for a new photo.**
- **His buttons** (PlayStation): R2 hit, X everything one can touch, Square Triangle Circle skills, R1 ultimate, cross right potion. My extras to compare: dash on L1 and by pushing the stick twice, heavy on L2, X jumps where there is nothing to touch. All in `PAD`, js/data/openCamera.js.
- **6 pm, his second word on the buttons:** Square hits, X jumps and interacts, Triangle, Circle and R2 = abilities, R1 = ultimate. And everybody should choose for himself: js/openCamera/buttons.js, Settings, "Your buttons" (controller and keys, two buttons change places, remembered in `tf_open_buttons`). Test: `node tools/open/input.mjs map`.
- **His second run:** 118 FPS, 2 hiccups. One of 978 ms at 2:50 was in another land, seen in his photo (a pink tree with lanterns): "building new effects". **Found Dec 26:** Applebell Green. Towns were never warmed up, and the Bag nowhere. The controller did not come back once, probably asleep; Settings now says whether one is there, a note appears when it goes, and "Controller only" keeps the mouse out.
- **"It shouldn't clip through anything":** the camera now knows all rock in three dimensions (solid.js, small boxes), also the narrow pass at the start, which it did not know before. `node tools/open/walls.mjs`: 0 of 576 views in stone. It also swings in behind him by itself (Settings).
- **Body:** js/openCamera/move.js (weight, walking, faster after a while, leaning) and body.js `gait` (a walk and a brace, made by moves.py). Numbers: `MOVE` in js/data/openCombat.js. Why: docs/research/21-fast-fighting-feel.md. Test: `node tools/open/move.mjs`.
- **Fights:** two strike at a time, they keep apart, nobody stands between camera and hero (`SPREAD`, fight.js `room`; since Jan 1, 2027 `e.queued` = he stands and waits behind somebody, and a turn nobody uses goes to the next one), he shows through whoever does (js/game/heroMark.js), one bright warning at a time (giantFx.js), a pointer over the locked one, more knockback, longer stops.
- **Also:** practice dummies (dummies.js), crystals on the ground (places.js), the camera knows the true shape of the cliffs (solid.js `learn`), low grass and clear dandelions between camera and hero (cover.js, puffs.js), the first look goes into the land.

- **First dash:** two paints were built in that moment (js/fx/quickDodge.js); now they wait ready. The dash also carried him out of the land at the start, because he stood with his back to it: fixed (index.js `lookIn`).
- **Found Dec 26:** in one of six tours four paints of the hero himself (his see-through copy for a crowd, js/fx/heroMark.js) were built in a fight: it needed a status on him in the middle of a pile. Both together are drawn behind the loading screen now (`last` in js/game/warmFight.js).

## Blind scores (a fresh helper each time, pictures only)
| Round | World | Camera | Fighting |
|---|---|---|---|
| 1 | 7.6 | 5.8 | 5.4 |
| 2 | 7.4 | 6.6 | 5.8 |
| 3 | 7.4 | 6.8 | 5.7 |

After round 3 only: less glow on the third hit, heavy arcs that are seen from behind. Not scored again (three rounds were the rule).
**Still weak:** rock changes color at hard edges · flowers look like stickers up close · enemies and hero in one small knot · pale warnings on white flowers · a bank of grass can hide his legs · a rock close to the lens fills a corner · too much on the screen (bar, buttons, name of the place).

## Next
1. His answers to the third version (docs/TEST_LINKS.md).
2. **Weapons for this camera:** two of ChatGPT's swords are in as test items, Hook and Second Pulse (branch `chat/tidefall-armory`), the owner picks. First plan: starter, middle, boss drop, real metal. The owner's own Riftbound is the top end. Our Broadsword's blade is 19 cm wide, a real one about 5. Claude reviews them and puts them in.
3. New Warrior body and moves: branch `hero-models`. The order of the swing (hips, chest, shoulder, arm, blade) goes for those too.
4. A fight beside a cliff where a push can throw him down: his idea, for later.
5. Not built: plants that rise near the hero, a skirt that follows the swings, a dummy that hits back, the plain 1 km land for measuring speed.
6. The inventory for this camera and a controller: his wish, not part of this test. The hero stands too small there.

## In a dungeon and against a boss (Dec 26, night; switches `openKeep` and `captainNear`, both off)
Alone and with the Warrior only. `?play&zone=drownedKeep&lvl=5&new=openKeep,captainNear`, or everything at once with `new=nearAll`. `&room=7` = at the Captain's door. With `coop` in the link both stay off: the high walls would hide the rooms from the high camera.
- **How a dungeon joins in:** js/openCamera/index.js asks a *place*. The Dandledown is one (heights from js/land/lift.js), js/openCamera/keep.js is the other: floors, walls, vaults and water of the map, one number every 25 cm, asked once and remembered. Everything the parts need hangs on `O.vale`. `G.open.hidden(x, y, z)` = a wall stands between the camera and that spot (true heights), only there in a dungeon.
- **Rooms:** a wall has no top for the camera, so it never looks over one; it comes closer. It feels walls to both sides, ahead of the turn and ahead of his feet (`KEEP.rig` in js/data/openCamera.js), so most of it happens before the view gets there. With a wall in his back the view gets wider and rises a little. The Captain's yard is the exception: low walls, there it may rise over them.
- **Over the kerb is the sea:** he goes under, climbs out where he last stood, 8% of his health, never his life (`FALL.sea`). On foot the kerb holds him.
- **The rooms from inside:** js/kit/keepNear.js, numbers `NEAR` in js/data/keepArt.js. Stone goes into the one wall mesh, wood into the shared batches. The Captain's yard (over 400 loose meshes) is baked into a few, and small things far away are not drawn: that is why it costs less than the high camera.
- **The Captain:** js/boss/captainNear.js, every number in js/data/captainNear.js. Sweep = dodge through, overhead = step aside and hit him while the anchor is stuck, full turn = back off or jump, throw = sidestep or a pillar. Second half at 50%: the yard floods, he leaps, and heavy blows send a ring over the water that one jumps over. The first time he shows a blow it takes 1.4 times as long. After a blow that hurt nothing else of his can hurt for .9 s.
- **Tools:** `node tools/open/keep.mjs <folder> [spots]` (pictures of every room), keepwalk.mjs (from the beach to the Captain's chest), keepcheck.mjs (every button, falling in, dying, the great door), keepcost.mjs `old|open`, keepfight.mjs `<folder> careful|good|new|stand` (a pretend player, counted).
- **Another dungeon needs:** its walls in a place like keep.js (heights, vaults, what lies beside the floor), a kit that gives its rooms walls on the south side and an upper end, baking, and its boss gone through blow by blow.

## Clean landings (Dec 29, switch `cleanFalls`, on in the demo)
The owner: jumping off cliffs and over things "always glitches out". **What it was:** whoever came down where nobody may stand (beside an edge, on a rock, at the foot of a wall) was pulled to the next free spot in the pose of a fall. That was 65% of 260 jumps at edges on the home island, 64% in the village, 48% on Halfstorm. Now: none.
- **In this order** (js/openCamera/clean.js, numbers js/data/cleanFalls.js): a free spot on the same level = he lands and is there with his next step. Something flat enough on top = he **stands** on it, runs, jumps, hits from there. He holds the stick over an edge = he goes over it. Else he **slides** down the rock, sitting, never faster than a fall. In the air against something up to .8 m over his feet = he **climbs** up.
- **Falling stays real:** what he falls before he touches rock counts in full. A slide after that is gentle. 260 jumps on Halfstorm: 11 deaths, 20 before.
- **Two new moves** of the free pack on his own bones: assets/models/open/solar_clean.json, made by tools/blender-heroes/rig/solar_clean.py. Nolan gets them through `movesOf`.
- **In the new Keep** only the step to the side works, everything else is as before. Not in the old Keep.
- **The sea** is no floor any more: he comes down on the sand under it, and the bottom of the sea counts as no cliff.
- **Rocks one can stand on in a land:** the sculpted ones (`H.rocks`) and boxes with a `top` by themselves; other pieces with `createRoofs(H, land, { low: .3 })`.
- **Test:** `node tools/open/clean.mjs '<link>' 260`, `HURT=1` counts falls. `oldPull`, `forced`, `stuck` should be 0. In the village 2 of 260 stand in a narrow corner, the same as before.
- **Weak:** no dodge and no abilities while he stands on a rock. From a rock one may reach a ledge one couldn't before.

## Banks (Dec 29, switch `banks`, on)
The owner: "a slant that you can't get up". Any rise over .92 per meter was a wall, so a bank of 3 m beside a road stopped him like a cliff.
- **Now** (`BANK` in js/land/heights.js): rises up to 2.1 per meter can be walked where the ground within 3 m differs by no more than 3.8 m. Taller or steeper = cliff, shut as before. Drawn rock stays shut (rockSolid.js).
- **A land asks for it** with `land.banks` (set in its zone file from the switch): Halfstorm, the home island, the Dandledown. A town with steps and quays (Hoist) stays as it is.
- **Up a bank he goes slower**, down to 58% (`uphill` in js/openCamera/index.js). Everything he could walk before keeps its speed.
