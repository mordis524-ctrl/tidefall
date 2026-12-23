# 13. How to build a truly great dungeon

Research chat, Dec 22 2026. Advice only. Our rooms were read one by one from js/data/runs.js, js/runs/*.js and js/zones/*.js, and I looked at some of them in a throwaway copy of the game. Scores are my opinion from the code and pictures, not from playing with a controller in hand. As asked, cost doesn't lower any score here.

**About the sources:** no web searches were left for this topic. What I say about other games is from general knowledge, except where a link is given (topic 4 has more links). If one of those facts decides something big, look it up first.

## The short answer
1. **Our dungeons are a line of arenas (5 out of 10 as places).** Walk in, gate shuts, waves appear, "Room cleared". That is all 27 of our fight and elite rooms. The rooms look good. Nothing asks "what is that over there?"
2. Our camera can't look up at a far tower. **It looks down. So put the promise below the player:** a sunken chapel under clear water, something huge under the ice, a fire far under a grate (10).
3. Build each dungeon as **one fixed place with a crossing in the middle** that shortcuts open back to. Shuffle what is in it, not the map (9.5).
4. Half the rooms shouldn't lock. Each needs one thing you can only do there.
5. Build the Keep's first four rooms in plain grey and play them **before** any art. If they aren't fun grey, paint won't help.

## What people still talk about
| Dungeon or game | What people remember | What it teaches us |
|---|---|---|
| Dark Souls | A lift or gate opens and you are back at the start | A shortcut is a reward, a map lesson and a relief at once |
| Elden Ring castles | You see the boss's tower for an hour, and there is always a side ledge | One landmark, many views. Secrets sit just off the path |
| Zelda | One new idea per dungeon: shown safely, tested, then twisted, then the boss needs it | **Teach, test, twist, boss.** The best structure there is for us |
| Diablo 2 | A dark monastery told a story before anyone spoke. Deeper meant wilder | Mood that builds floor by floor |
| Path of Exile | Side areas with one strange rule | Optional rooms can be odd |
| Hades | Short rooms, you see the next door's reward, people talk between runs | Fast repeats. Every return has something new |
| EverQuest | Places that felt dangerous to stand in. Friends told each other about them | Not every enemy waits for you in a circle |
| World of Warcraft raids | Rooms made for one idea, and a boss you saw long before you reached him | Show him early |
| Diablo 4 beta | Complaints about sameness and walking back ([Game Rant](https://gamerant.com/diablo-4-beta-dungeon-world-tier-nightmare-procedurally-generated-progression-repetitive/)) | Shuffling the same parts is not variety |

## The questions, answered

### What makes you want to see the next room
1. **A question before an answer.** Show the locked thing, the noise, or the empty chair first. Explain it two rooms later.
2. **Look down.** Water, ice, grates and broken floors are our horizon.
3. **One landmark from four sides.** Seen from above, then level, then you stand inside it, then it is above the boss.
4. **Short looks.** Bellwake already has a spot where the camera dips to show the castle (js/bellwake/overlooks.js). Two of those per dungeon, three seconds each, only if you step on them.
5. **Sound from the next room.** A bell, a hammer, a kettle. Louder as you get closer.
6. **Shortcuts** that open from the far side only, and always lead back to the crossing.
7. **Secrets by rule, not by luck.** The dungeon's own rule reveals them: low tide, a wall the giant can break, light on a crystal.

### How the pace goes
| | First visit | Later visits |
|---|---|---|
| Whole dungeon | 25 to 30 minutes | 10 to 12, using the shortcuts |
| Rooms | 11 | 7 or 8 |
| Rooms that lock | 4 or 5, and both bosses | 3 and both bosses |
| Enemies before the last boss | About 60 | About 40 |
| Fights in a row without a break | Never more than 2 | |

Today: 6 or 7 rooms, **every fight room locks**, about 60 to 80 enemies, and the only quiet moment is the chest.

The curve I would use: *calm, first fight, harder fight, **rest**, strange, clever fight, **mini-boss**, silence, hardest fight, reward, **final boss**.* The silence right after the mini-boss does the most work. The player thinks it is over.

### How a place tells its story without words
- **What were people doing when it stopped?** A set table, coats on hooks, a kettle still warm.
- **Repeat one thing until it means something.** One pair of boots is a prop. A hundred pairs, side by side, is a story.
- **Change one of them.** The one coat at the back that isn't empty.
- From our height, only big arrangements read: rows, rings, trails, one empty spot in a full line. Notes and small faces don't.

### How to shape rooms so fights feel different
| Shape | What it does to a fight | Note |
|---|---|---|
| Narrow walk, open sides | Enemies come in a row, wide swings shine | At least 4.5 m wide for four players |
| Two islands, one bridge | You choose when to cross | Shooters on the far one |
| Ring around a hole | You are always running from somebody | Great for Rogues and Rangers |
| Low step, 0.6 m | Archers up, fighters down | The most height our camera can show clearly |
| Pillars | Cover from big attacks | Low or thin, or they hide the hero (topic 3) |
| Moving floor or wall | The room changes during the fight | One change per room |
| Something heavy to drop, pour or flood | **You use the room against them** | One in three rooms. Hurts enemies three times as much as you |

### How a mini-boss and a final boss work together
1. The mini-boss **teaches one thing** the final boss will ask for, in an easier form.
2. He belongs to the final boss: he serves, fears or made him. He shows it by what he does.
3. When he falls, something gets **worse**, not better. A sound, a light going out.
4. Short entrance and the normal bar for him, the full door scene and special bar for the last one. (Decided.)
5. About 60 seconds against 2 to 3 minutes.
6. After him: a shortcut, a rest, no chest yet. The chest waits before the last door.

### What works from our camera with 2 to 4 players
| Works | Doesn't |
|---|---|
| Patterns on the floor, water lines, light and dark | Anything above the hero's head |
| Rooms 16 to 22 m wide | Corridors under 4.5 m, or rooms over 26 m |
| Doors at the top and the sides of the screen | A door at the bottom: you walk into what you can't see |
| Low walls on the near side | Tall walls between you and the camera |
| Two jobs at once: one at the wheel, one fighting | Jobs that **need** two people. Alone, the wheel stays put by itself |
| Splitting up inside one screen | Splitting into two rooms |

## Our rooms today, one by one
Four questions, 1 to 10 each: does the **shape** matter, is the **fight** different, are you **curious**, does it tell a **story**. The last number is my overall feeling, not an average.

### The Drowned Keep: 5.5
| Room | Shape | Fight | Curious | Story | Overall | Missing |
|---|---|---|---|---|---|---|
| The Outer Rocks | 4 | 4 | 4 | 4 | 4 | A first room should show the dungeon's idea. This is a circle with 12 enemies |
| The Drowned Steps | 5 | 5 | 4 | 5 | 5 | There are no steps |
| The Kelp Shallows | 5 | 4 | 5 | 5 | 5 | The water does nothing |
| The Lantern Quay | 6 | 6 | 4 | 5 | 5.5 | Shooters stand among the others, not across a gap |
| The Fallen Colonnade | 7 | 6 | 5 | 6 | 6 | Best shape here. Columns could fall |
| The Sea Wall | 6 | 6 | 4 | 5 | 5.5 | No sea coming over the wall |
| The Wreckers' Landing | 6 | 6 | 5 | 7 | 6 | A boat with a story, and no story |
| The Barnacle Court | 5 | 6 | 4 | 5 | 5 | Same as a normal room, with tougher enemies |
| The Tide Altar | 6 | 6 | 6 | 6 | 6 | An altar that does nothing |
| The Old Pier, The Smugglers' Nook | 4 | – | 5 | 5 | 5 | You walk up to a chest in the middle |
| The courtyard | 7 | 8 | 6 | 7 | 7.5 | The best place in the dungeon, and you see it last |

### The Ice Caverns: 5.5
| Room | Shape | Fight | Curious | Story | Overall | Missing |
|---|---|---|---|---|---|---|
| The Frozen Mouth | 4 | 4 | 5 | 4 | 4.5 | A mouth should make you want to look down the throat |
| The Glacier Bridge | 6 | 5 | 5 | 4 | 5 | It isn't a bridge. No drop, no danger |
| Crystal Hollow | 5 | 6 | 6 | 4 | 5.5 | Crystals could bounce shots |
| The Pine Shelf | 6 | 5 | 6 | 6 | 6 | The best looking. A camp, but no campers |
| The Icefall Stair | 6 | 5 | 5 | 4 | 5 | No stair |
| The Moon Mere | 5 | 5 | 7 | 6 | 6 | **A glowing sign under the ice, and it means nothing.** The best unused idea in the game |
| The Avalanche Gate | 5 | 6 | 5 | 5 | 5.5 | No avalanche |
| The Frost Court | 5 | 6 | 4 | 4 | 5 | As the Barnacle Court |
| The Shard Throne | 6 | 6 | 6 | 5 | 6 | Whose throne? |
| The Frozen Cache, The Glimmer Vault | 4 | – | 5 | 4 | 4.5 | As above |
| The cavern hall | 7 | 8 | 6 | 6 | 7.5 | Safe circles and falling ice make this a real arena |

### The Ember Depths: 6
| Room | Shape | Fight | Curious | Story | Overall | Missing |
|---|---|---|---|---|---|---|
| The Cinder Gate | 4 | 5 | 5 | 4 | 4.5 | As the Outer Rocks |
| The Long Hall | 7 | 6 | 5 | 5 | 6 | Salamanders at the far end would make it great |
| The Split Forge | 8 | 7 | 6 | 6 | 7 | **Best room we have.** Two real lanes |
| The Ore Line | 6 | 5 | 6 | 7 | 6 | Carts that never move |
| The Bellows Ring | 7 | 6 | 6 | 6 | 6.5 | The vent hisses and hurts nobody |
| The Chain Gallery | 6 | 5 | 5 | 5 | 5.5 | Chains nobody pulls |
| The Crucible Run | 6 | 7 | 6 | 6 | 6.5 | A full crucible nobody pours |
| The Champions' Foundry | 5 | 6 | 4 | 5 | 5 | As the others |
| The Anvil Throne | 6 | 6 | 6 | 6 | 6 | |
| The Slag Vault, The Cooling Vault | 4 | – | 5 | 5 | 4.5 | As above |
| The forge arena | 8 | 8.5 | 6 | 7 | 8 | Vents, tiles and closing lava. The model for the rest |

**What this shows:** the names already promise the right things. *Avalanche* Gate, *Tide* Altar, *Crucible* Run, Glacier *Bridge*. The rooms just never do what they are called. Keep the names people like, and make them true.

## The four plans
![Maps of the four dungeons](13-dungeon-maps.jpg)

Each follows **teach, test, twist, boss**. The room numbers match the map. Times are for a first visit. Everything about the final bosses is what docs/NEXT_PLAN.md already says, nothing new about the story.

### The Drowned Keep, rule: the tide (about 27 minutes)
**The sound:** one far bell. Every time it rings, the water rises. It gets closer all the way through.
**The landmark:** a chapel standing under the sea, lit from inside. You see its roof from room 1, its windows from 3, you stand in it in 8, and its bell tower holds up the last arena.

| # | Room | What happens |
|---|---|---|
| 1 | **The Beach of Bells** (calm, 1 min) | Dozens of small bells lie washed up in the sand. The far bell rings, and all of them hum. Through the clear water you see lit windows. No enemies. A look-out stone |
| 2 | **The Toll Gate** (teach, 2 min) | A gate and a stone hand held out, palm up. First rise of the water, ankle-deep, harmless. Eight sailors who don't care about it. You do: you are slower |
| 3 | **The Long Causeway** (test, 3 min) | Narrow and long. High tide covers the middle, so you run from one high stone to the next. Gunners sit on columns out at sea, but only while the water is up. Low tide shows a stair going down (**secret A**) |
| 4 | **The Cross** (rest, 1 min) | A round court with a fire. Three doors: one open, one barred from the other side, one very large with no handle. A rope ladder drops back to the beach |
| 5 | **The Drying Room** (strange, 2 min) | A hundred coats on lines, a hundred pairs of boots in rows, all with the same little tag. Walk between them. Three coats aren't empty (**secret B**) |
| 6 | **The Lock** (use the room, 3 min) | A great wheel and two basins. Turn it: this half drains, that half fills. Crabs stranded on dry stone can't move, sailors in deep water are washed out. Solo, the wheel stays where you leave it |
| 7 | **The Captain's Table: the Drowned Captain** (mini-boss, 2 min) | A long table laid for his whole crew. He sits at the end, stands up and salutes. He teaches you to **use high ground when the water comes**. When he falls, the bell rings at once, very close. The barred door to the Cross opens |
| 8 | **The Drowned Chapel** (silence, 2 min) | You walk down into it at low tide. The sea stands behind the windows. Nobody. Rows of benches, all facing a rope that moves a little (**secret C**) |
| 9 | **Eleven Ropes** (hardest fight, 3 min) | Three waves in the bell tower while water climbs the stairs. Pulling a rope drops it back. Eleven ropes and only three pulls do anything. The wet ones are the right ones |
| 10 | **The Unpaid Toll** (treasure, 1 min) | Small piles of coins, each on its own tile. Take what you like. **Leave one coin in the stone hand by the door** and see below |
| 11 | **The Tollkeeper** (final, 3 min) | The large door. The door scene. He hits his own bell and the tide rises. Everything you learned: high ground, columns, wheel. If you left a coin, he bows to you before the first swing. Nothing else changes |

**Secrets:** A, under the stair: a chest, and one gold window you'll recognize later. B, one coat fits you: a dye you can't get elsewhere. C, ring three small bells in the order you heard them on the beach: the altar slides open, with a hard optional fight below.
**On later visits:** the ladder skips 2 and 3, so it is 1, 4, 5, 6, 7, 9, 10, 11.

### The Ice Caverns, rule: the hunt (about 27 minutes)
**The sound:** it goes the other way. Every few rooms, one sound disappears: first the wind, then the music, then your footsteps. By the last door there is only breathing.
**The landmark:** a dark shape under the ice, far down, always lying a little differently.

| # | Room | What happens |
|---|---|---|
| 1 | **The Frozen Mouth** (calm, 1 min) | Three sleds. All of them point **out**. Nobody on them. Something large walks past behind the ice wall |
| 2 | **The Knocking Hall** (teach, 2 min) | A small fight. Three knocks inside the wall, dust, then the Ice Giant comes through, swings twice, and leaves by the other side. His hole stays (**secret A**) |
| 3 | **The Wide Ice** (test, 3 min) | A frozen lake with thin places you can see. You are light. Frost Titans are not: lead them over it. Far below, the shape |
| 4 | **The Warm Kettle** (rest, 1 min) | A camp. The kettle still steams. One bed is unmade. A wall of ice no weapon can break (**secret B**), and a tunnel back to 2 |
| 5 | **The Narrow** (chase, 1 min) | No fight. He is behind you. A long bending hall with four gaps to hide in. If he catches you he swings once and stops to roar. It never kills |
| 6 | **Clean Cuts** (strange, 2 min) | A round hall of ice animals: bear, wolf, elk, another giant. Beautiful. Then you notice each was cut in half with a single stroke. **He is not the one to be afraid of.** One stand is empty (**secret C**) |
| 7 | **The Sledge Slope** (use the room, 3 min) | Enemies come down from the top of the screen. Cut the ropes of loaded sleds and they go down through everyone. You have five sleds |
| 8 | **The Ice Giant** (mini-boss, 2 min) | On the lake, at last. He starts with whatever health the chase left him. He teaches **make him hit the wrong thing**. At 30% the ice breaks and he goes under. You didn't finish him |
| 9 | **The Quiet Stair** (silence, 2 min) | Music gone. Snow Globe Imps hide behind pillars. They don't attack. One puts a finger to its mouth |
| 10 | **Her Rack** (treasure, 1 min) | Spears on a wall, sorted by size, all clean. One hook is empty. A chest below it |
| 11 | **The Hush** (final, 3 min) | The door scene. She stands with her back to you. The Ice Giant bursts in behind you, and she cuts him down with one swing. Now it's quiet, and she turns round. In her fight **sound is the warning**: a tiny crack of ice before each strike, plus a mark on the floor for anyone who can't hear it |

**Secrets:** A, the giant only breaks the *second* wall if you stand in front of it: behind it sits a lost pet. B, the wall in the camp opens the same way, so you have to lead him there. C, stand still on the empty stand for ten seconds: a whisper, a cold ring round your feet, and an aura that is yours.

### The Ember Depths, rule: the rising lava, slow (about 27 minutes)
**The sound:** a hammer. One stroke every four seconds, from far below. It is the clock of the whole place.
**The landmark:** through grates in the floor, a black suit of armor on a stand, with more parts on it each time you see it.
**The lava:** it climbs one step when a room is done, never while you read or stand in 4, 5 or 7. It moves at half your walking speed and only burns. So nobody feels rushed.

| # | Room | What happens |
|---|---|---|
| 1 | **The Cold Stove** (calm, 1 min) | The top forge is out. Grey, ash falling like snow. One tool is missing from the wall. The hammer below. Through the grate: legs and a chest plate |
| 2 | **The First Bellows** (teach, 2 min) | The door needs heat, so you work the bellows. The door opens, and behind you the lava starts. That was you |
| 3 | **The Ladle Line** (use the room, 3 min) | Full crucibles travel overhead on a rail. Their round shadow shows where they are. Hit the lever and the nearest one pours. Beetles love it, Salamanders don't (**secret A**) |
| 4 | **The Cooling Yard** (rest, 1 min) | A pool of blue water. The lava stops at its edge. A lift back up to 1 |
| 5 | **The Rejects** (strange, 2 min) | Rows of armor. The first ones are clumsy. Each is a little better than the last. A few still move and don't know what to do. The final stand is empty |
| 6 | **Two Molds** (twist, 3 min) | Two lanes with a channel between them. The channel fills and empties with the hammer. Cross on the beat. In co-op each may take a lane |
| 7 | **The Apprentice's Bed** (side room, optional) | A small bed, a cold lamp, drawings on the wall of armor with a smiling face. A chest under the bed (**secret B**). The lava waits |
| 8 | **The Forge Tyrant** (mini-boss, 2 min) | He doesn't look up. He is working. He only fights because you are in the way, and goes back to his anvil when he can. He teaches **keep off the lit tiles**. When he falls, the hammering stops. Three seconds of nothing. **Then one more stroke, from below** |
| 9 | **The Long Drop** (hardest fight, 3 min) | A huge lift. The walls slide up past you, enemies jump on, lava falls beside you. Four waves. Really the lift stands still and the walls move, so it is safe to build |
| 10 | **The Quench** (treasure, 1 min) | Cool, blue, silent. A pool, and a line of black footprints leading **out** of it (**secret C**). Chest |
| 11 | **The Unfinished** (final, 3 min) | The door scene. The armor is on its stand, complete, with nobody inside. It takes the burning sword off the wall, and the cape catches fire. Its attacks start slow and rough, and get cleaner with each phase. It is learning |

**Secrets:** A, pour a crucible into the empty mold by the wall: it becomes a key. B, turn the third drawing: the tool missing from room 1. Hang it back on a later visit and the top forge lights again, for good. C, follow the footprints backward into the water.

### Bellwake's first cave, rule: the dark (about 8 minutes)
Short on purpose. One idea, done fully. Never blacker than 15% on the floor.
**The sound:** something chewing, very politely.
**The landmark:** one teal eye, in the dark, three times, always further away than you thought.

| # | Room | What happens |
|---|---|---|
| 1 | **Last Daylight** (calm, 1 min) | A few steps in, the light ends in a clean line. You have a small glow of your own. Hit a crystal and it lights and stays lit |
| 2 | **Small Lights** (teach and test, 2 min) | Enemies that keep out of the light. Light three crystals and they have nowhere to stand. One light far off turns out to be an eye (**secret A**) |
| 3 | **The Lantern Crab** (mini-boss, 1.5 min) | A big crab wearing half a broken geode. The only light in the room is on his back. He teaches **get behind a pillar and let the beam bounce** |
| 4 | **The Bending Room** (puzzle, 1.5 min) | One beam, four crystals you can turn by hitting them. Send it to the door. It doubles as a map: what the beam crosses, you see. Solving it opens a gap back to daylight (**secret B**) |
| 5 | **Glimmergut** (final, 2 min) | His room is black until he opens his eye. Then every wall lights up, and all of it is him. His fight as approved (docs/design/BOSSES.md): shards that bounce, the beam, the mirror copies where only one has the teal eye |

**Secrets:** A, a wall that no crystal can light isn't a wall. B, send the beam the *wrong* way: it lands on a small sleeping thing that wakes up and follows you home.

## What stays fixed, what changes
**Topic 4 said keep shuffling rooms and add a rule on top. With a full rebuild I would change that** (9.5): shortcuts, landmarks and secrets only work when the place is always the same.

| Always the same | Different each time |
|---|---|
| The map, the landmark, the shortcuts | Two rooms out of eleven have a second version |
| Where the bosses are | Who stands where, and what they are doing |
| Secrets A, B and C | One strange thing per visit (topic 11) |
| The order teach, test, twist | Elites, chest, and Hard mode's extra enemies |

**Difficulty:** the same map for all three. Story mode has half the enemies and a calmer rule (tide warns 3 seconds longer, lava at a quarter speed, the giant swings once). Hard adds one enemy that uses the rule against you.

## Ideas, scored
| Idea | Score | Cost |
|---|---|---|
| Show what's coming **below** the player | 10 | Medium |
| Teach, test, twist, boss | 10 | Planning only |
| Fixed map with a crossing and two shortcuts | 9.5 | Big, once |
| The sound that tells you how close you are | 9.5 | Small |
| One room in three has something to use on enemies | 9.5 | Medium |
| The mini-boss's death makes it worse | 9.5 | Small |
| Silence after the mini-boss | 9.5 | Small |
| Rooms with no lock | 9.5 | Small |
| Rooms that tell one story each | 9.5 | Medium |
| Three secrets, found by the dungeon's rule | 9.5 | Medium |
| Grey rooms first | 9.5 | Saves time |

## What will NOT work for us
- **Real cliffs and towers to climb.** We see the ground, and walls hide the hero. Paint the depth under the floor instead.
- **Building all three at once.** One, played and liked, then the next. The second takes half as long.
- **Puzzles that stop you.** If nobody solves it in 90 seconds, the room helps: the wet ropes start to drip.
- **Long walks back.** Shortcuts only ever make it shorter.
- **Keys and levers in far corners.** The Diablo 4 chore.
- **Waves that pop out of the air** in rooms that are meant to feel real. They climb out of the water, step off a coat hook, or were there all along.
- **A chase that can kill,** or lava that hurries you. Decided, and right.
- **Doing art first.** The most expensive mistake here.

## Build this first
**Job A: a dungeon can be a map, not a line (medium)**
1. New `js/data/dungeons/drownedKeep.js`: `places: [{ id, name, at: [x, z], shape, radius, lock: true|false, groups, props, rule }]` and `paths: [{ from, to, kind: 'open'|'lock'|'oneway'|'shortcut' }]`.
2. New `js/runs/mapLayout.js`, giving back the same thing `layoutRun` does today (`rooms, corridors, gates, walks, pieces`), so floors and gates (js/kit/runFloors.js, js/runs/runLooks.js) keep working.
3. js/runs/runDirector.js: today the next room is always `cur + 1`, in `update`, `setGate`, `constrain` and `shutOut`. Change it to "the neighbors of this place". Keep the old way for dungeons without a map. **This is the riskiest step.** Test it alone first.
4. Enemies placed in a room wait there, doing something (`calm`, topic 4 job B). Locks close only when the room says so.
5. Save opened shortcuts per hero in js/save.js. Dying at a final boss puts you at his door, with the room already solved.
6. js/runs/runPicker.js is skipped for map dungeons, except to choose room versions and groups by seed.

**Job B: play it grey (small)**
Rooms 1 to 4 of the Keep, plain floor, no props, today's enemies, the tide from topic 4 job A. Test link `?play&zone=drownedKeep&map=new`. Nothing live. **You play it. Is it more fun than today's Keep, even without art? Only then go on.**

**Job C:** rooms 5 to 10 in grey, then the art, all Blender, wave by wave (topic 10). Then the Tollkeeper's room when his model is ready.

**Order after that:** Bellwake's cave (short, and Glimmergut's model is ready), Ember (its arena is the best base), Ice last (the hunt needs the most new code). The cave could even go **before** the Keep, as a small test of the new map code.

**Check for co-op in every step:** the host decides tides, locks and shortcuts and tells the friend, the way `tell` and `follow` do now. Locks wait until everybody is inside. A shortcut counts for both heroes.

## Questions for the owner
1. A fixed map with changing contents instead of shuffled rooms: yes? (My pick: yes, 9.5.)
2. First visit 25 to 30 minutes, later ones 10 to 12: right for you?
3. Which first: the short Bellwake cave as a test, or straight to the Keep? (My pick: the cave, 9.)
4. Do you like the coin for the Tollkeeper, a small choice with no reward except his bow?
5. May the Ice Giant go under the ice at 30% instead of dying, so that the Hush can finish him later? (My pick: yes, 10.)
