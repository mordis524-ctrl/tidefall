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
The demo begins at his door, a stand-in boat on the big beach takes him to Halfstorm's pier, one way. To see it: `?evershore`, New Hero. Words, places: `HOME` in js/data/evershore.js. Code: js/evershore/home.js. Check: `node tools/evershore/home.mjs <folder>`. The boat lies at [8, 68.6], half in the water; [10, 50] stays free. While day one is on, the boat is hidden until the day is over. When day three is built, its line and the stand-in go.

## Step 3: the three days (day one is built and ON in the demo since Jan 1)
Built one day at a time, behind a switch that is off (`threeDays`), and he plays each day before the next one is begun. **The words:** only the lines he approved, exactly as they stand in the story document ("The three days on the island"; private, never copied into this project's notes). Nothing new without his yes in chat.
| Day | Where | What happens |
|---|---|---|
| **1** | Room, lighthouse, big beach, camp | Done, "Day one" below. What happens: the owner's story document |
| **2** | Raft beach [31, -51] | The raft is almost done. The last wood has a new kind of crab under it (`CrabWood`) |
| | Raft beach, sunset | She gives him her bracelet. He tests the raft and it sinks |
| | Camp, night | The storm wrecks the camp and takes the food (the `_Broken` pieces) |
| **3** | End of the long sand | The butterfly leads him to the glass (`LampGlass`) |
| | Camp | Minnow makes the necklace. They go look for food |
| | The cove [-50, -9] | The big rock crab stands up, they fight it together. The cove is his yes too, the older idea had it beside the camp |
| | Big beach, dusk | Wendell's boat comes and takes them to Halfstorm. The stand-in boat and its line go (`homeStart`) |
- **The big rock crab: his fight is built (Jan 1, 2027, `rockCrab`), for day two, on the raft beach:** docs/ROCKCRAB.md. The table above is older than that. Minnow (assets/models/minnow.glb, `castLook`) and small crabs are there.

## Day one (`threeDays`, ON in the demo since Jan 1, built again from zero)
To see it: `?evershore`, New Hero. Without it: `?evershore&old=threeDays`. One step alone, saves nothing: `?play&zone=homeIsland&lvl=1&evershore&day=<step>`.
**The script is the owner's story document, word for word.** Only the spoken lines stand in this project (js/data/dayOne/story.js), nothing else of the story goes into public files. A new or changed line needs his yes.
**His rules for scenes (Dec 31):** no acted cutscenes. People talk in the normal game with voices, the camera stands still or drifts, recorded motions only, black between two places, nobody sits in a pose set by code. Hands that hold something are the exception (grip.js). The old day one and both fishing films are deleted (last seen in git before Jan 1, 2027, evening).
- **Steps** (`QUEST` in story.js): wake, face, rise, go, top, look, her, crab, sword, fight, won, fire, dusk, line, bite, pull, big, thief, stare, eat, promise, night, sleep. Saved with the hero (`hero.quests['evershore.dayOne']`), facts in `hero.story.done['dayOne.*']`, his answer in `hero.story.picks['dayOne.promise']`. Whoever closes the browser begins at the start of his step or just before it (`REWIND`).
- **js/evershore/dayOne/:** index.js the director (steps, `CUES` = what happens before a line, cameras), morning.js the first minutes through his own eyes, barrel.js the water and the color window, grip.js hands that hold something, moves.js recorded motions on Nolan, figure.js where his hands reach, minnow.js she, blue.js the butterfly, things.js wreck, boards, sword, rod, fish, logs, crabs.js and shore.js the crabs and the wave, signs.js the fight signs, night.js evening and night, mouth.js the lips.
- **A line can wait for something:** `cue: 'name', wait: seconds` in a line (js/talk/window.js). The window steps back, the cue plays, no button hurries it, then the line comes. Free for every talk in the game. A scene with `stays: true` can't be left in the middle.
- **Voices:** assets/audio/voices/threeDays/, two parts of one speech joined in homeIsland/. lines.json and mouth.json are made by `python3 tools/evershore/voices.py <voices/three-days of the branch originals>`. Mouths of both: `.talk = [open, shape]` in js/looks/face.js. Nolan's look at each line: `HIS` in index.js.
- **The wreck:** assets/models/blender/northland/wreck.glb, the front half of the old start island ship, smashed and in our colors, made by tools/atelier/northland/day_wreck.py. Solid: `wreckSolids`.
- **The boat to Halfstorm** is hidden until the day is over, then it lies there as before.
- **`wendellBrings`** (off): Hoist's lines "they came together". Comes on with day three.
- **The old high camera** and two players: not built for it. Day one is always played alone, from behind the hero.
- **Check:** `node tools/evershore/dayOne.mjs <folder>` plays the whole day (15 minutes): every line once, in order, word for word; losing the fight; closing and opening five times; nobody's head jumps. `SHOTS=1` = pictures, `TRY=1` = the other answer. In the game: `tfDay` (with `&day=`).
- **Score: 9** (Claude, every line from close up after his playtest, no second scorer).

### After his playtest (Jan 1, 2027, 5:51 pm; his yes to the plan, the fish and the new line 6:09 pm)
His words are in docs/TEST_LINKS.md. **"I'm not sure how you didn't catch any of these": the chat before had only measured that lines come in order and nobody jumps.** Whoever builds a scene looks at every line from close up: hands, feet, head, dress, what somebody holds.
| He said | Done | Where |
|---|---|---|
| A weird ring, his face in the water, a towel over him | The dunk stays, nothing is mirrored in the barrel. Then he stands there himself, one drags him around (arrow keys, right stick) | morning.js `pick`, places: `AT.look` |
| Nothing says "go up to the top", Blue should fly that way | New line (`s2_nolan_5`, one speech with the line before). Blue leads up the stairs, a few steps ahead, and waits | `leads` in index.js |
| Blue flies down before Nolan talks | Three lines: "Whoa...", "Blue, wait." while he takes off, and "Is that somebody down there?" after the picture has followed him down | `takesOff`, `circles` |
| She lies there stiff, arms up | That was the first picture of GetUp. Now her own recorded `sleep`; the ground's slope under her, her hand on the sand | minnow.js |
| She turns to him while lying and sitting | js/quests/world.js turns everybody who talks. `who.still` is true in every talk here | index.js, `update` |
| Head like in The Exorcist | A fixed tilt lay on top of the whole motion. It is only there in the one pose that needs it | minnow.js |
| Her dress when she stands up, and one line later | **Nobody sees her lie down, sit up or stand up any more:** the picture is on Nolan or Blue, or it is black. And cloth begins anew after such a cut (`body.userData.cloth = { fresh: true }`): it had stayed hooked on a leg | `snap()`, js/looks/longCloth.js |
| She tries to sit down again when she has walked | After every walk GetUp began again. Gone with that motion | minnow.js |
| Dress through the log | The skirt lies over a log: `cloth.over = [a, b, r]`. For anybody with long cloth | js/looks/longCloth.js |
| "Did they always do that": her arm | Her hands lie in each other (`kid.folded`) | grip.js `FOLDED` |
| Blue has to do something before "What's wrong?" | He races around Nolan's head, sound `blueAlarm` (made with numbers, no credits) | `blueUp` |
| Nolan doesn't touch the rod | Both hands on the pole, it leans back with him | grip.js, `pullIn` |
| His arm held out, twice | Gone, she just stands behind him | `inFront`, `stares` |
| His hand in the fish | The owner's own fish. It hangs from his fist by the line in its mouth, two points on strings (`hang`) | tools/atelier/northland/day_fish.py |
| A raw fish for supper (found by Claude) | Roasted, in two halves on sticks: "Here, take half" is a half now | `supper`, `holdMeal` |
| Blue suddenly in her lap | One sees him come down over the grass and land | `blueLands` |
| The crab shakes | His walk was clock times speed: every change of speed made the body jump. Jerks over 4 degrees in 30 seconds of walking: 24 before, 0 now. The crab fight chat mended the same thing at the same time, its version is the one in the game (docs/ROCKCRAB.md) | js/land/foes/valeBodies.js; the crab's tug in the sand: crabs.js |
- **The owner picked the big people (7:52 pm), and day one has them:** "The talking test" below. Gone with that: her turning, her arm, his arm held out, the close-ups between lines, and the pose in which she sat on the ground ("Exorcist Neck"). She lies, sits on her log or stands.
- **Hands that hold something, for any scene:** `createGrip(body)` in js/evershore/dayOne/grip.js: a place, the direction of the thing and of the palm; arm, wrist and fingers follow.
- **Weak:** he kneels on one knee with a rather round back. Her hands hang open while she looks at the fish and the crabs.

### Playtest day 1, part 2 (Jan 1, 2027, 7:47 pm, his go 7:57 pm)
| He said | Cause, and what was done | Where |
|---|---|---|
| Camera stuck behind the lighthouse after the look screen | He was put by the barrel with the camera squeezed between him and the tower. Now he stays where he stood in the look screen, seen from the front with the lighthouse behind him | morning.js `out`, `AT.look.after` in story.js |
| Looking around does nothing, but the grass turns | The grass turned to the game's own camera while a scene's picture stood still. It follows the picture that is really drawn, in every land | js/land/views.js `frame` |
| A bubble around him | Every talk, door and scene that kept him safe (`st.invuln`) drew the shield of "Untouchable". Now only getting back up draws it (`st.safeShown`) | js/game/statuses.js |
| The crabs are gone at once | The wave reaches them, pulls them out rolling, and they go under. The thief too: there the wave runs farther up | shore.js `carry` |
| Exorcist neck, Blue through her hand | Both sit inside talks: with the big talks chat, see the board | |

## Day three (`dayThree`, ON in the demo since Jan 2, 2027)
From the morning after the storm to Halfstorm's far pier. It replaces every older day three. The words stand in js/data/dayThree/story.js, the script itself is private.
**To see it:** `?evershore&new=dayThree`, New Hero (saved). One part with a hero who is never saved: `?play&zone=homeIsland&lvl=1&evershore&new=dayThree&day3=morning|follow|gift|night`.
| What | Where |
|---|---|
| Words, places, hours, what the storm broke | js/data/dayThree/story.js |
| The director: each part is one generator in `SCENES`, read from top to bottom like a script | js/evershore/dayThree/index.js |
| Nolan (recorded motions laid over his own), Minnow, Wendell, heads that follow whoever talks (`gaze`) | actors.js there. Wendell talks and sits with his own recorded motions |
| Blue: leads and waits, sits, circles, leaves | blue.js |
| Broken camp, glass, big fire | things.js. `GONE` in story.js = pieces js/land/northland/camp.js leaves to it while the switch is on |
| Wendell's boat, 3 m, three seats (`SEATS`), lantern, bucket, bread | rowboat.js, made out of plain shapes with the island's picture |
| **The necklace he wears from then on, in every land** | js/looks/necklace.js, where the cord lies: js/data/necklace.js. Fact `dayThree.necklace` |
| The far dock of Halfstorm (scene 8) | farDock.js, see "The far dock" below |
- **Saved:** `hero.dayThree` = the part he is in, `hero.story.done['dayThree.over']`. Whoever closes the game begins at the start of that part.
- **In a boat** nobody can stand: Nolan stays on the beach for the game, only his body is drawn in the boat (`he.away`).
- **A light never hides.** Wendell's lantern light hangs in the land, not in the boat: another number of lights builds every paint again.
- **Checks:** `node tools/evershore/dayThreePlay.mjs <folder>` plays all of it from the title, keys first, then a controller, closes the browser once. `tools/evershore/dayThree.mjs` = pictures of any part. Built too late: 0.
- **Scores (Claude, looked at in motion):** morning 8.5, following Blue 8.5, picking up the glass 8.5, the necklace 8.5, Blue leaves 8.5, the night and the lantern 9, talking with Wendell 9, three in the boat 9, the pier 8.5.
- **Fixed Jan 1, 7:30 pm:** Wendell's boat turned almost a full circle before it landed, now it comes straight in. The glass in the sand is as small as on the necklace (`NECKLACE.size`), with a small glint. Minnow ran around Nolan in circles whenever he stood still (js/evershore/crabFight/kid.js).
- **Weak:** Wendell's boat glides in, nobody rows. In her hand the bracelet sinks a little into the palm.
- **Not checked:** a person, real FPS, two players, the sound of the voices in the scene.
### The talking test (`bigTalk`, ON in the demo since Jan 1, night)
**PICKED by the owner, Jan 1, 7:52 pm: "100% better", "the way to go for conversations".** His go for all of it 7:56 pm. Done: two on one side, day three, day one. **Next: mouths for lines without a recording, then the quest talks, Hoist first.** He also finds that Nolan looks too young for his voice (the voice stays); not decided yet.
Before: `?evershore&old=bigTalk`.
- **His rules:** whoever talks is bright and a bit bigger, everybody else dims, also the one beside him. They only breathe, blink and move their mouths to the voice, no hands, no body. Behind them one calm wide picture, the people small with their backs turned, no cut between lines. Nobody is walked over or taken out of his place only for a talk.
- **Two on one side:** `left: ['minnow', 'hero']` = she nearer to the middle and in front, he beside her, farther out. In the stage of a scene or on a line.
- **Stays in the normal game, nobody big** (told to the owner before his go): short words while something is happening. Day one: "Okay, okay, I'm up", "Blue, wait", "Is that somebody down there?", "Oh, there's something on there!", the two lines at the fish, "Hi, Blue. Where'd you go?" with Blue in her lap.
- **The pieces:** js/data/talkStage.js every number, who can stand there (`CAST`), places (`PLACE`, `PAIR`), Blue on a shoulder (`PERCH`). js/talk/stage/index.js draws them. **js/talk/stage/follow.js = for talks that run through the quests:** it watches the talk window by itself, `town.quests.big = follow`. js/talk/stage/bodies.js: `say(function)` = the mouth does what the function says, made for lines without a recording too.
- **Day three:** `BIG` in js/data/dayThree/story.js, one entry a talk; `calm(name)` and `sayBig(name)` in the director. **Day one:** `BIG` in js/data/dayOne/story.js (per line: small, cue, wait, moods, blue), the pictures behind it in js/evershore/dayOne/big.js. **Day two:** copy day three's way, or day one's if your talks go through the quests.
- **Small ones stand as the big ones do:** Nolan left, Minnow right. Looking at the sea (south) left on the screen is the bigger x.
- **Checks:** `node tools/evershore/dayOneTalks.mjs <folder> <steps>` = a picture of every line, `CUES=1` also of what comes before it. tools/evershore/dayOne.mjs and dayThreePlay.mjs play both days to the end.
- **Score: 9** (Claude, every line looked at). **Weak:** in "Here, take half" the big Nolan holds nothing. Wendell's eyes and brows don't move as Nolan's do. **Not checked:** a person, real FPS (three big people at night is the heaviest), lips by ear.

### Quest talks with the big people (`townTalk`, ON in the demo since Jan 2, 2027)
- **Hoist, every talk, no line changed.** js/talk/stage/town.js reads the talks a town already has: Nolan left, whoever speaks right, two if two are talking. Turned on for a town with `bigTalk: true` in its data (js/data/town/hoist.js). One land only for some scenes: `bigTalk: [scene ids]`, as Halfstorm does for Nell's meeting. Short greetings and bubbles stay small.
- **Mouths without a recording:** js/talk/stage/textMouth.js goes along the letters while the line is written. A recording wins as soon as there is one.
- **The picture behind:** one calm one (`calm` in js/data/questLook.js), the small ones just stand there.
- Everybody looks as he does in the town (`wears` in js/town/bodies.js), the necklace too. `node tools/evershore/townTalks.mjs` = every talk of Hoist, is everybody there.
- **Score 9.** Only Tess has a face that lives there; the others blink and move their mouths.

### Later, don't build yet (the owner, Jan 1, he decides after the talking test)
- Minnow wears the necklace from day one, instead of a bracelet. The line that says "bracelet" gets recorded again.
- Blue flying out to sea needs a better transition, and Nolan's line there should mean that Blue wants them to go that way.
- He may leave the island out of the demo.

## Day two (`dayTwo`, ON in the demo since Jan 2, 2027)
From the night by the fire to the storm. Words, steps, places, the big people (`BIG`): js/data/dayTwo/story.js. The script itself is private.
**To see one part, saves nothing:** `?play&zone=homeIsland&lvl=1&evershore&two=fire | first | edge | way | dawn | rain`. Without it: `?evershore&old=dayTwo`.
| What | Where |
|---|---|
| The director, one generator a step in `PLAY` | js/evershore/dayTwo/index.js |
| Nolan and Minnow, small line and big people (`say`, `sayBig`), the camera | people.js there |
| Rain, thunder, grey sky, sound made of noise | storm.js. Free for any land |
| The broken board | board.js |
| Day three behind it | join.js |
- **The crab fight is its middle** (js/evershore/crabFight/): `start('way', { from, at })` = the first groups are behind him, and he stands at `at`. After losing, the star now goes on from where he is, not from the fire.
- **Saved:** `hero.quests['evershore.dayTwo']` = step, `wave` = groups of crabs behind him, `big`; `hero.story.done['dayTwo.over']`.
- **Only one Minnow is ever in the land:** day one's is taken out of the scene when her day is over.
- **One stage for the big people in the whole land:** `createTalkStage` gives everybody the same one.
- **The three days are joined:** day one `over()` -> day2.begin -> join.js `begin()` -> day three -> Halfstorm. **Check:** `node tools/evershore/threeDays.mjs <folder>` plays from the last night of day one to the far dock: loses once, closes the browser twice, keys first, then a controller. All ok, no errors.
- **Scores (Claude, every line looked at):** fire 8.7, hill's edge 9, fight as before, broken raft 9, rain 8.7. **Weak:** the sky over the sunrise stays rosy while it begins to rain. **Not checked:** a person, real FPS, the sound of storm and voices.

## The far dock (`dayThree`, scene 8, ON since Jan 2, 2027)
Words, places, numbers: js/data/dayThree/farDock.js. Director: js/evershore/dayThree/farDock.js. Test: `?play&zone=newBellwake&lvl=1&new=evershore&dock=far` or `&dock=blue`. Pictures: tools/evershore/farDock.mjs.
- Wendell's boat comes in, they stand on the dock, he talks, waves and rows off around three rocks (seaRocks.js). Then the land's own opening plays: `hold` in arrival.js waits for it. Blue sits on the post where it let him land.
- **He really rows** (rowing.js): both hands on the oars, the boat goes in pushes. Free for his arrival on day three too, not used there yet.
- **Nothing is recorded, as the owner wants it.** The mouths go by the letters: js/talk/stage/textMouth.js, for any line without a recording.
- After it Minnow walks along with Blue and runs ahead when the village comes into view (`AHEAD`), before Nolan meets Nell. Her line there belongs to scene 9 and isn't in the game.
- Saved: `hero.story.done['farDock.over']`. **Score 9** (Claude). **Weak:** the climb out of the boat is a cut; the three rocks are darker than the cliffs.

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
