# Motions from Mixamo on our own people
**In the game since Jan 1 (switch `benchSit`, on):** Nolan on Hoist's six benches (js/town/benches.js, for any town with `sits` and places named `bench...`), Nell on her rowboat and how she gets up (`sitOn` in js/soulDemo/soulBody.js, place: `real` in js/data/nellCall.js). Both use **js/looks/sitMotion.js: sitting for any body with `mixamorig:` bones, on a seat of any height** (feet stay on the ground, hands stay on the thighs). Nolan's motion goes over his own clips through `heroModel.over`. Checks with pictures: tools/open/benches.mjs, tools/open/nellSits.mjs. Weak: from behind the bench at the harbor steps (number 0) something stands in his way, then he waits standing, as before.
A test page, no part of the game plays them yet. Nell and the new Nolan, a button for each: https://mordis524-ctrl.github.io/tidefall/motions-test.html (Nolan right away: `?body=nolan`).

## The owner's words (Jan 1, 2027)
- 12:49 pm: "They're not perfect, but they work for what we're going for." Basic motion for the world.
- **LookAround is out:** "like she's holding guns or something. That's really weird." A new one needs another Mixamo motion with the arms hanging down.
- **3:02 pm (told to the planning chat): yes, use them for townspeople,** without LookAround, and without the kneel until its clipping is fixed. It is fixed now, he has to see it first. Nobody has built them in yet.
- 1:03 pm, his go: our own hands instead of the recorded fingers, made with the Grip Editor and true to human anatomy, no clipping when kneeling, and the motions on the new Nolan. Done the same day, waits for his look.
- **3:27 pm, after looking at all of it on the test page: "I think this is all really good", ready to move on.** That is his yes to the hands and the kneel too. One thing: Nolan's face warps a little when he turns his head a certain way; fine if scenes avoid it.

**Nolan's head in scenes: mended** (Jan 1, evening, docs/NOLAN.md "His face"). Chin and jaw stay with his head now, he may turn it up to about 60 degrees. He has lids too: `faceOf(body).closed = 1` in Sleep.

## Hands: our own poses, the recorded fingers are thrown away
- **Five poses:** relaxed, flat, pickUp, fist, scared. Numbers, limits and which motion uses which pose when: js/data/handPoses.js. Code: js/looks/handPose.js (`handsOf(body)`, then every picture after the animation `hands.Left.apply(handAt(clip, 'Left', second))`).
- **The clips have no fingers.** Whoever plays one in the game has to call that, or the fingers stand as the body rests.
- **Anatomy:** a finger only bends toward the palm (base 0 to 90, middle 0 to 105 degrees), the tip follows the middle joint (0.6 of it), the thumb has its own range. Counted from a flat hand, not from how a body's fingers rest, so one pose looks the same on everybody.
- **Set them:** Grip Editor, button "Empty hands": https://mordis524-ctrl.github.io/tidefall/?grip&zone=applebellGreen&new=newNolan . Save keeps them in that browser, the test page shows them too. "Copy numbers" goes into handPoses.js. Much bigger changes: build the files again, because the arms were moved out of the legs with the old fingers. The weapon grips are not touched by any of this.

## Put them on somebody else (Minnow, a villager): no .fbx needed
The body needs our usual skeleton (`mixamorig:` bones with three per finger).
1. `pip install scipy`, then `python3 tools/films/motions.py tools/films/moves.glb <body.glb> assets/films/motions/<name>.glb` (6 minutes; run one at a time, in the background). It fits size, legs and floor, sets our fingers, moves hands and arms out of legs and face, and bends a wrist back where fingers would go into the floor.
2. A line in `BODIES`, js/motionsTest/index.js, then `motions-test.html?body=<name>`. A hero: `hero: '<key in js/models.js>'`, he comes with his own paint, hair and collar.
3. Look at the hands (buttons Left hand, Right hand) and at loose cloth from close up.

tools/films/moves.glb = all clips fitted to Nell before hands and arms were mended. Always start from it, not from nell.glb: otherwise the new body gets Nell's mended arms, and they float.

## The clips (30 pictures a second, 0.5 MB a person)
| Clip | What | Claude's score |
|---|---|---|
| SitDown, SitIdle, StandUp | one chain on one spot. Nell's seat is 0.38 m high | 9 |
| KneelDown, KneelIdle | down on one knee, the arm rests on the thigh, then both knees. Getting up = KneelDown backwards | 8.5 |
| Sleep, GetUp | rolls around; GetUp starts at second 7.6 of Sleep and ends with the fists up | 7 |
| Talk, WalkBack | loops. WalkBack = 0.99 m a second (Nell) | 9 |
| PickUp | right hand. Something about 15 cm high | 8.5 |
| Terrified | 19.8 seconds, once | 8.5 |

Clips that belong together need no moving of the person between them (0 mm apart, both people).

**Measured, before and after:** Nell's forearm went about 6 cm into her thigh when kneeling, now 0.8 at most for a moment. In Talk and WalkBack her hands were up to 9 cm inside her thighs, now under 1. tools/films/hands.py prints it for every clip.

## A new Mixamo motion
Without skin, 30 pictures a second, .fbx. A line in tools/films/motions.json (`loop`, `cut`, `last` = ends here, `stay` = comes back to its spot without sliding, `floor` = knees or back on the ground, `hands` = hands and arms come out of legs and face, `into` / `outof` = joins another clip) and one in `motions` of js/data/handPoses.js, then the tool with the folder of .fbx files (needs bpy too). It needs all of them again, or `only` and a file of its own.
**The .fbx files never go into this public repo** (Adobe: no handing out of raw files). Ours hold the moves fitted to our people.

## Weak spots
- Nell has no eyelids, so she sleeps with open eyes. Nolan has them now (`faceOf(body).closed = 1`), the test page doesn't shut them yet. In Sleep the head lies on a hand, and the hand sinks into hair and cheek.
- Terrified: his hands touch his face and each other here and there. Kneel: his left thumb touches the other hand for a moment.
- The end of Nell's rope stands up a little when she sits. Some white shirt shows through her jacket when she bends far over.
- PickUp: nothing in the hand yet. Nell's water cape isn't on the page.
