# Motions from Mixamo on our own people
A test, nothing of the game uses it yet. Link: https://mordis524-ctrl.github.io/tidefall/motions-test.html . The owner, Jan 1, 2027: try them on Nell first, Nolan gets a new model.


## The owner's answer (Jan 1, 2027, 12:49 pm)
"They're not perfect, but they work for what we're going for." Good enough as basic motion for the world. **3:02 pm: yes, use them for townspeople,** without LookAround, and without the kneel until its clipping is fixed. Nobody has built them in yet.
- **LookAround: don't use it.** "Like she's holding guns or something. That's really weird." It needs another Mixamo motion with the arms hanging down.
- **The hands are the worst part, in most of them.** Claude's idea, not decided: throw the recorded fingers away and use hand poses of our own (relaxed, resting on a knee, holding, fist), blended per clip. One fix in tools/films/motions.py, then it is right for everybody.
- **Clipping when she kneels down,** and in a few other places.

## Put them on somebody else (the new Nolan, Minnow, a villager): no .fbx needed
The body needs our usual skeleton (`mixamorig:` bones with three per finger, as in nell.glb).
1. `pip install bpy scipy`, then `python3 tools/films/motions.py assets/films/motions/nell.glb <body.glb> assets/films/motions/<name>.glb` (2 minutes). It fits size, legs, fingers, floor and hands to the new body.
2. A line in `BODIES`, js/motionsTest/index.js (the paint there is a soul's, a hero needs his own), then `motions-test.html?body=<name>`.
3. Look at hands on the knees, hands near the face and loose cloth from close up. Each body differs there.
Tried on today's Nolan: it runs through, all clips join within 2 mm. Measured only, nobody has looked at pictures of it.

## The clips (assets/films/motions/nell.glb, 1.1 MB, 30 pictures a second)
| Clip | What | Claude's score |
|---|---|---|
| SitDown, SitIdle, StandUp | one chain on one spot. Nell's seat is 0.38 m high | 8.5 |
| KneelDown, KneelIdle | down on one knee, then both. Getting up = KneelDown backwards | 7.5 |
| Sleep, GetUp | she rolls around; GetUp starts at second 7.6 of Sleep, when she lies on her back, and ends with her fists up | 6.5 |
| Talk, WalkBack | loops. WalkBack = 0.99 m a second | 8.5 |
| LookAround | loop. The owner: no, see above | out |
| PickUp | cut from 9.6 to 5.8 seconds. Something about 15 cm high | 8 |
| Terrified | 20 seconds, once | 8 |

Clips that belong together need no moving of the person between them.

## A new Mixamo motion
Without skin, 30 pictures a second, .fbx. A line in tools/films/motions.json (`loop`, `cut`, `stay` = comes back to its spot without sliding, `floor` = knees or back on the ground, `hands` = hands come out of the legs, `into` / `outof` = joins another clip), then the tool with the folder of .fbx files. It needs all of them again, or `only` and a file of its own.
**The .fbx files never go into this public repo** (Adobe: no handing out of raw files). Ours hold the moves fitted to our people.

## Weak spots
- Nell has no eyelids, so she sleeps with open eyes.
- A hand goes into her face for a moment in Sleep.
- The end of her rope stands up a little when she sits. Some white shirt shows through her jacket when she bends far over.
- PickUp: nothing in the hand yet.
- Her water cape isn't on the page.
