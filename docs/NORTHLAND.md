# The home island (live by its own address, `?play&zone=homeIsland&lvl=1`; nothing in the game leads there yet)
Nolan's little island with the broken lighthouse, where the game begins. A zone of its own, made for the camera behind the hero. **Step 1 of 3, the shape, is built and walked by the owner (Dec 29): "It looks good, I love that."** The old start island (`startIsland`) stays as it is.

**To play:** `?play&zone=homeIsland&lvl=1`. This address turns on nearAll, packHits, lowBlade and lightRoom by itself (js/data/newLooks.js, not with evershore, demo, coop, edit). In the list both `homeIsland` and `lightRoom` stay false, because they change the camera of every land. Whoever hooks the island up to the demo adds it to `DEMO.zones` and turns `lightRoom` on for that zone. `&spot=<id>` starts somewhere else: `home`, `top`, `beach`, `raft`, `cove`, `lookout`, `pool`, `tongue`, `end`.

What happens here: the story document, "The three days on the island" and "The North Land Lighthouse". **Why the old rocks lie the way they do stands only there. Nothing in the game and no file in this public project explains it.** The owner, Dec 29: players may see that something tall came down there. Why, and whose it was, stays unsaid.

## The three steps (his go, Dec 29, 0:56 am)
1. **The shape:** beach, lighthouse, ring of old walls, crab arch, ways. Done.
2. **The beauty (done, on since Dec 30, his yes, switch `islandBeauty`; see "Step 2" below):** all the small pieces (rain barrel, cook spot, food store, fish rack, washing line, crab traps, shells, washed up wood), grass and flowers of its own, the inside of the lighthouse with his bed, table and stove.
3. **The three days:** raft half, done, broken; camp whole, then broken by the storm; crabs. No new dialogue: that needs docs/WRITING.md and his yes.

## Where things are (meters, x east, z south)
| Level | Height | What |
|---|---|---|
| Beach | 1 to 4 | Big beach in the south [10, 50], free on purpose for whoever washes up and for a boat. Raft beach right behind the lighthouse [31, -51]. Tide pool [52, 33] |
| The cove | 2 | [-50, -9], free to 12 m (once meant for the big rock crab, he is on the raft beach now), open to the sea in the west. The only way in is the arch [-52, 11], 5.6 m wide |
| The long sand | 1 to 3 | Runs 100 m out to sea from the grass, east by south, between two rows of old rocks. At its end the old ring and the hole in the sand |
| Grass | 6.5 | Around the hill. Driftwood steps down to the beach [-25, 31] |
| Hill | 13 | The lighthouse [0, -10], door to the south. The lookout [-41, -38] over the cove |
| The lamp | 27 | One really climbs the stair around the lighthouse and walks around the lamp, about 8 seconds up |

**After his walk (Dec 29):** size good. The landing at the lamp is closed, and the walking test below now looks for a drawn floor under every spot his feet may be. With `cleanFalls` one climbs onto the old walls (`createRoofs(H, land, { low: .3 })` in js/land/northland/index.js reads them as they are drawn, so new pieces work by themselves if the name of their mesh begins with `nl:oldWall`, `nl:fallen`, `nl:arch` or `nl:things`).

## Files
| What | Where |
|---|---|
| The shape, all heights and ways | js/data/land/northland/shape.js. After a change: `node tools/land/bakeNorth.mjs` |
| The lighthouse as something to climb. Exact numbers instead of the half meter grid, because the platform hangs over the stair in the west | js/data/land/northland/tower.js |
| What stands where, what is solid, trees | js/data/land/northland/things.js |
| More broken stone (his wish, Dec 29): 6 more old walls, 4 curved pieces of tower (one a ring to walk through), 16 loose blocks | what and where, and what is solid: js/data/land/northland/fallen.js. Built from single blocks: js/land/northland/fallen.js |
| Colors: pale rock, sea green | js/data/land/northland/colors.js |
| Pictures | js/land/northland/: index.js, ground.js, pieces.js (the lamp fades while it stands between him and the camera). Sky, sea, cliffs and trees are Halfstorm's |
| ChatGPT's pieces, 24 files of 30 MB in one of 3.1 MB, no triangle taken away | assets/models/blender/northland/, made by tools/atelier/packs/northland.mjs. Originals: branch `originals`, startisland/ |

**For any land since today:** `createRocks`, `createCliffs` and `walledBy` take a land's own list of cliffs, `rockColors` its own rock colors.

## Step 2, the beauty outside (`islandBeauty`, Dec 30)
On since Dec 30, 0:47 am, the owner: "Yes, turn it on." The island as before: `&old=islandBeauty`.
- **What grows:** js/data/land/northland/flora.js, drawn by Halfstorm's cover.js. **One river of white and gold flowers** runs along the old stones from the lighthouse out to sea, over the sand too. White grows nowhere else on the ground, so keep it that way. The rest is sea blue and pink. No dandelions: they belong to the Dandledown. No blue butterfly.
- **The camp and what the sea left:** js/data/land/northland/camp.js (places, what is solid, shells and sticks by dice), js/land/northland/camp.js (pictures: washing in the wind, three spinners, fire under the pot). The camp is whole. For the three days wait: `FoodStore_Broken`, `FishRack_Broken`, `Raft_Done`, `Raft_Broken`, `CrabWood`, `LampGlass`, `BlankBoard`.
- **Free on purpose:** 9 m around [10, 50] on the big beach, and the whole cove.
- **Halfstorm's makers now take another land's rules** (without them they do what they did): `grows` in cover.js and critters.js, `lies` in dress.js, `hangs` in beauty.js, all in js/land/newvale/.
- **Live without the switch:** the feet of the far rocks no longer show through the shallow water (they were dark squares).
- **Checked by script:** the walking test, all ways, 766 pushes against every piece, nobody stuck. Built too late: 0. 1.16 million triangles in the heaviest view (0.83 before; Hoist has 1.32). Halfstorm grows as many plants as before.
- **Score:** 8.8. **Weak:** the raft beach is in shadow and its cliff half bare; the camp's things can't be used yet.

## The way in and out (`homeStart`, on in the demo since Dec 30)
The demo begins at his door, a stand-in boat on the big beach takes him to Halfstorm's pier, one way. To see it: `?evershore`, New Hero. Words, places: `HOME` in js/data/evershore.js. Code: js/evershore/home.js. Check: `node tools/evershore/home.mjs <folder>`. The boat lies at [8, 68.6], half in the water; [10, 50] stays free. When the three days are built, its line and the stand-in go.

## Step 3: the three days, the plan (his yes, Dec 30, 6:03 pm; day one is built, off)
Built one day at a time, behind a switch that is off (`threeDays`), and he plays each day before the next one is begun. **The words:** only the lines he approved, exactly as they stand in the story document ("The three days on the island"; private, never copied into this project's notes). Nothing new without his yes in chat.
| Day | Where | What happens |
|---|---|---|
| **1** | His room, rain barrel, lamp | He wakes up, sees his face in the barrel, the butterfly behind him. From the top he sees somebody on the beach |
| | Big beach [10, 50] | He finds Minnow. A crab comes at her: the first fight |
| | Beach, then the fire at the camp | A small crab steals his fish, he chases it. They sit by the fire, she asks him to help her get home (the player picks the answer) |
| **2** | Raft beach [31, -51] | The raft is almost done. The last wood has a new kind of crab under it (`CrabWood`) |
| | Raft beach, sunset | She gives him her bracelet. He tests the raft and it sinks |
| | Camp, night | The storm wrecks the camp and takes the food (the `_Broken` pieces) |
| **3** | End of the long sand | The butterfly leads him to the glass (`LampGlass`) |
| | Camp | Minnow makes the necklace. They go look for food |
| | The cove [-50, -9] | The big rock crab stands up, they fight it together. The cove is his yes too, the older idea had it beside the camp |
| | Big beach, dusk | Wendell's boat comes and takes them to Halfstorm. The stand-in boat and its line go (`homeStart`) |
- **The big rock crab: his fight is built (Jan 1, 2027, `rockCrab`), for day two, on the raft beach:** docs/ROCKCRAB.md. The table above is older than that. Minnow (assets/models/minnow.glb, `castLook`) and small crabs are there.

## Day one (`threeDays`, off, waits for his test)
To see it: `?evershore&new=threeDays`, New Hero. One step alone: `?play&zone=homeIsland&lvl=1&evershore&new=threeDays&day=<step>`.
- **Steps** (`QUEST` in js/data/dayOne/story.js): wake, face, top, her, crab, arm, sword, claw, fight, won, fish, thief, back, sit, eat, dark, promise, night. The step is saved with the hero (`hero.quests['evershore.dayOne']`), facts in `hero.story.done['dayOne.*']`, the answer in `hero.story.picks['dayOne.promise']`. Whoever closes the browser begins at the start of the step he was in.
- **Words, places, numbers:** js/data/dayOne/story.js (`AT` = every place) and crabs.js (`CLAW`, `FLEE`). His words only, exactly; a new one needs his yes.
- **Code, js/evershore/dayOne/:** index.js the director (what happens in which step), barrel.js the water and the color window, minnow.js and figure.js how she and he sit, lie and hold things, film.js short films, night.js evening and night, things.js wreck, rod, line, fish, crabs.js how the two crabs think.
- **The first crab:** lifts its claw for 1 second, slams, the claw is stuck for 2.5 seconds. Only then a blow does all its damage (`armor`). Losing costs nothing: he stands up at the wreck and it begins again.
- **The thief:** faster when he is far, slower when he is near, tired after 7 seconds. It can't get away.
- **The boat** works all day. Whoever sails before the day is over leaves the day behind.
- **Off:** nothing on the island is different, js/evershore/dayOne/ isn't loaded.
- **Check:** `node tools/evershore/dayOne.mjs <folder>` (12 minutes), `TRY=1` = the other answer.
- **The owner, Dec 31, 7:23 pm: no to all acted scenes as they are, both fishing films too ("it looks like low quality crap", "maybe cutscenes are just not our thing").** Build no more acted scenes, not with code, not in Blender, until he has chosen a new way. Nothing is deleted. **The new way, his word, 7:30 pm, to start with:** talking in the normal game with voices; enemies simply come while one plays; **cut to black** from one place to the next; videos for the biggest moments (Flow or something better, open). Also his idea, not decided: a person walks a set path, he walks along, they talk, the camera stays free. After a cut nobody sits in a pose set by code. Story work stays on hold until the demo is done.
- **His first test (Dec 30, 11:16 pm): not good enough. Day one gets better before day two or three begins.** What he said about the story is in the story document, "Day one, after the first test". What was found that night, nothing is fixed yet:
  - **Stiff:** minnow.glb has 28 bones, no fingers, and only idle, walk and run. Lying, sitting up, scared, happy and by the fire are single poses set by code (`MODES` in minnow.js), so nothing in her body moves along. Nolan has no movement of his own for the barrel, taking the sword, fishing and sitting (`arms()` in index.js). Nell for comparison: 54 bones, 11 movements. The way out: a new skeleton for Minnow and real movements made in Blender for both, no poses by code.
  - **The bouncing after the crab:** `cheer` lifts her whole body like a statue, 7 times a second in a sine. Then `call()` in js/quests/world.js brings her to him and sends her back to `AT.wait`. She is gone when the thief comes because she is simply put at the fire.
  - **The crab** plays idle for lift, slam and stuck, only its claw is turned by code. Its file has an attack nobody uses.
  - **Color splotch behind the jacket in the barrel:** the lining's color doesn't reach the whole lining, patches at the collar keep the old gold.
  - **Not found yet:** the echo around Minnow (`noEcho` is on, so it is something else) and why Nolan looks rougher here than elsewhere (light, close cameras or the poses). Compare in moving pictures, not single ones.
  - **The way he wants it (Dec 30, 11:29 pm):** in films a copy of the person that can be moved freely, every joint. So: a body for films with controls for hands, feet, hips, spine, head, eyes and fingers, and real recorded movement under it. Not a ragdoll: that is a body without muscles. Movement can come from the Meshy connector (library, 3 credits each; from words, 10 and 3 more), put onto OUR skeletons; he does nothing on Meshy's site. One scene first, the fishing, then he looks.
  - **The fishing, looked at on Dec 30, 11:35 pm:** Nolan stands in his normal idle, only his arms are aimed (`fishing()` in index.js). He never holds the rod, it sticks in the sand, and the fish flies into his hands. He has 58 bones with fingers and toes, but none for the eyes. **Plan told to the owner, he likes it, **his go: Dec 31, 5:44 pm:** film body with controls and moving eyes; two motions from words (cast, wait, bite, pull; catch, happy, startled), 26 credits, at most 39; fingers and eyes by hand in Blender; he holds the rod. **First his broader body** (docs/CAST_LOOK.md), because the film body is copied from it.
  - **Dec 31, evening: the film body is built** (docs/FILMS.md), nothing of the scene yet. He makes the two motions himself on Meshy's site with any human figure and hands over the files; if that fails, the connector (26 credits, at most 39).
  - **There are two of them: a longer one with a moving face and the rod in his hands, `&film=long`, docs/FILMS.md. He picks one.**
  - **The fishing is DONE in a new way (Dec 31, evening), waits for his test.** His word, 5:50 pm: the Meshy motion looked terrible, make it in Blender, and the pole is in the sand already, so it needn't be hard. One move of 7.9 seconds, made by hand: he waits with a hand on the pole, the float goes under, he hauls twice, the fish comes loose, he stumbles back, catches it, holds it up, the crab jumps and takes it, he looks at his empty hands and reaches after it. **No Meshy motions needed, no credits spent.**
    - **The move:** tools/blender-heroes/film/fishing.py (every control is a row of `(second, value)` in `K`; `--frames` renders pictures, `--blend` saves the Blender file). It needs his body as the game wears it: tools/evershore/filmBody.mjs. Out comes assets/models/open/nolan_fishing.json: bones, the pole's lean and bend, the fish.
    - **In the game:** js/evershore/dayOne/acting.js plays it on his own body, `fishing()` in index.js has the cameras, sounds, crab and fish, `bow()` in things.js bends the pole. His place, the rod's place and the slope of the sand belong to the move: whoever moves `AT.rod` moves `AT.fishing` with it.
    - **Another scene the same way:** copy fishing.py, give `createActing` another file.
    - **Not in it:** the film body of docs/FILMS.md (moving eyes and face). It has the same bones, so his face could be laid on top later.
  - **The check script only looks whether things happen.** How they move was never looked at: judge every scene frame by frame before he gets it again.
- **Weak:** the wreck is made of planks and the little fishing boat, it could be a real model one day. The first crab is the beach crab made bigger.

## The room (`lightRoom`, live on this island since Dec 29, the owner: "it all looks great", 120 FPS inside and outside)
**Done, nobody needs to work on it.** Seeing outside from in there and similar extras: the owner says not worth it.
Nolan's room behind the door of the lighthouse, sculpted by ChatGPT. Turns on `homeIsland` and `townCalm`. **9 out of 10** as a model, 8.8 in the game.
- **Rules:** js/data/land/northland/room.js: walls, furniture, the way through the door. The room lies under the platform with the lamp, so it is a second floor like a cave (`more` in js/land/tunnels.js; `lift.hero.under` = he is in the room). Whoever puts him in there by script sets `lift.under = true` first, `&spot=room` does.
- **Pictures:** js/land/northland/room.js. Two drawings for 114 pieces. Camera, dark outside and empty hands: js/house/, now also for round houses (`round`, `here`, `around` in js/data/houses.js). The tower's stone goes together with the ceiling. Light, tint, sky and sea in the windows: `ROOMLOOK` in js/data/land/northland/colors.js.
- **The lamps** hang in the group `nl:room`: never hide the group, or every paint of the island is built again.
- **Changed on ChatGPT's file** (tools/atelier/packs/lighthouseRoom.mjs): 11.6 MB to 2.2 MB, walls lean in a little at the top (they stood 13 cm out of the tower), 12 scratched days became 62, because Nolan has lost count. Original: branch `originals`, startisland/room/.
- **Check:** `node tools/open/lightRoom.mjs`: in and out, 160 runs and jumps at walls and furniture, the camera all the way around, the stair and the lamp above as before.
- **Weak:** nothing in it can be used yet (bed, chest, stove). No windows on the outside of the tower where the room has some. The ceiling is only seen from the door.

## Checks
`WALK=1 node tools/open/homeIsland.mjs <folder>`: every way on foot, the stair up, around the lamp and down, 400 pushes and jumps against rocks, arch and lighthouse: nobody inside, nobody stuck. `tools/speed/built.mjs`: only the Bag's four late ones. 676,000 triangles in the heaviest view (655,000 before the new walls). Halfstorm compared before and after, the same to the last number.
**Not checked:** real FPS, a controller, a person.

## Weak
- The curved pieces have cleaner blocks than ChatGPT's walls beside them. In the ring the camera sees its roof from below.
- The old walls: sculpted again by ChatGPT and in since Dec 29, afternoon (8.5 in the game, the boulders before 5.5). Their blocks lie a little too neatly. Rules: only three broken arches (OldWall_F), every second wall of a kind is mirrored (`OTHER` and the last value in `OLDWALLS`), low ends are really low (`STEPS`), the cream edges have a color of their own (`PIECE.cream`).
- Whoever jumps onto a wall slides off it, as with every rock in every land (js/openCamera/jump.js). On the way down he passes through the stone.
- The tops of the two rocks beside the arch can't be reached on foot.
- The hero is still the Warrior with his sword. Nolan's model is on `originals`.
