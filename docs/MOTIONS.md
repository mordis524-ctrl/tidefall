# Motions from Mixamo on our own people
**In the game since Jan 1 (switch `benchSit`, on):** Nolan on Hoist's six benches (js/town/benches.js, for any town with `sits` and places named `bench...`), Nell on her rowboat and how she gets up (`sitOn` in js/soulDemo/soulBody.js, place: `real` in js/data/nellCall.js). Both use **js/looks/sitMotion.js: sitting for any body with `mixamorig:` bones, on a seat of any height** (feet stay on the ground, hands stay on the thighs). Nolan's motion goes over his own clips through `heroModel.over`. Checks with pictures: tools/open/benches.mjs, tools/open/nellSits.mjs. Weak: from behind the bench at the harbor steps (number 0) something stands in his way, then he waits standing, as before.
**Hoist's people, since Jan 1 (switch `townMotions`, on; before: `&old=townMotions`):** they sit down, sit, get up, talk and pick things up with these motions. "In a town" below.
**Outside Hoist, same switch:** Bev, Curt and Gus (`motions: true` in js/data/town/halfstorm.js; Gus looks over his rope, Bev a bucket, `WARES`), the helpers on the gate (pairs take turns talking while nothing is going on, `GATE_CHAT`, `chat` in js/land/newvale/raid/village.js), Hank (sits on a crate, gets up when Nolan comes: `HANK.crate` in js/data/tessSword.js, js/tessSword/hank.js). Pictures: tools/open/outsideHoist.mjs.
**The second batch, since Jan 1, evening (switch `moreMotions`, on; before: `&old=moreMotions`):** 20 more motions, a file `<name>_2.glb` for each body. "The second batch" below.
**To look at one body alone:** https://mordis524-ctrl.github.io/tidefall/motions-test.html (`?body=nell, nolan, minnow, townsman, townswoman, pants, wendell`, a button for each).

## THE RULE: every new humanoid gets these motions (the owner, Jan 1, 2027, 3:21 pm)
Whoever brings a new person into the game does this before the person is called finished. About 30 minutes, most of it waiting.
1. **His bones** have the names of one of our two skeletons, three bones per finger: Mixamo's (`mixamorig:LeftArm`, heroes) or the free packs' (`upperarm_l`, villagers). Both are known, js/data/boneNames.js translates. Nothing else is asked of him.
2. `pip install --break-system-packages scipy meshoptimizer`
3. **Only if his file has pieces to wear** (villagers): a line in tools/films/motions_people.json, `wear` = the pieces he has on when he takes the most room (a skirt, not trousers), `seat` = how high the seats are he sits on (.5 in Hoist). A hero needs no line, his seat is .38 m.
4. `python3 tools/films/motions.py tools/films/moves.glb <his .glb> assets/films/motions/<name>.glb` in the background. It writes two files: `<name>.glb` (the first eleven) and `<name>_2.glb` (the second batch). **About 20 minutes, 40 for a body with a skirt** (two cores, one body at a time). `@2` at the end = only the second file. Always from moves.glb, never from another person's file.
5. `python3 tools/films/motions_check.py <his .glb> assets/films/motions/<name>.glb`: hands and arms inside legs or skirt under 1 cm, lowest skin near 0, the seat as high as asked, hands less than 1.5 cm off the lap. GetUp and Terrified may be worse, they wait for scenes.
6. A line in `BODIES` and `WHO`, js/motionsTest/index.js (`folk: [body, set]` for a villager, `hero:` for a hero), then look at every button once, and at both hands from close up.
7. **A villager:** a line in `MOTION_BODIES`, js/data/townMotions.js. From then on he sits, gets up and talks with them in every town whose data says `motions: true`. Clothes that have no bones yet: see `skirt` and `rope` in js/packs/people.js, a body with those bones gets them for free.

## The owner's words (Jan 1, 2027)
- 12:49 pm: "They're not perfect, but they work for what we're going for." Basic motion for the world.
- **LookAround is out:** "like she's holding guns or something. That's really weird." A new one needs another Mixamo motion with the arms hanging down.
- **3:02 pm (told to the planning chat): yes, use them for townspeople,** without LookAround, and without the kneel until its clipping is fixed. It is fixed now, he has to see it first. Nobody has built them in yet.
- 1:03 pm, his go: our own hands instead of the recorded fingers, made with the Grip Editor and true to human anatomy, no clipping when kneeling, and the motions on the new Nolan. Done the same day, waits for his look.
- **3:27 pm, after looking at all of it on the test page: "I think this is all really good", ready to move on.** That is his yes to the hands and the kneel too. One thing: Nolan's face warps a little when he turns his head a certain way; fine if scenes avoid it.

**Nolan's head in scenes: mended** (Jan 1, evening, docs/NOLAN.md "His face"). Chin and jaw stay with his head now, he may turn it up to about 60 degrees. He has lids too: `faceOf(body).closed = 1` in Sleep.

## Hands: our own poses, the recorded fingers are thrown away
- **Seven poses:** relaxed, flat, pickUp, fist, scared, hold (a mug, a handle), point. Numbers, limits and which motion uses which pose when: js/data/handPoses.js. Code: js/looks/handPose.js (`handsOf(body)`, then every picture after the animation `hands.Left.apply(handAt(clip, 'Left', second))`).
- **The clips have no fingers.** Whoever plays one in the game has to call that, or lay the poses into the clip once (`withHands`, js/packs/motions.js), or the fingers stand as the body rests.
- **Anatomy:** a finger only bends toward the palm (base 0 to 90, middle 0 to 105 degrees), the tip follows the middle joint (0.6 of it), the thumb has its own range. Counted from a flat hand, not from how a body's fingers rest, so one pose looks the same on everybody.
- **Set them:** Grip Editor, button "Empty hands": https://mordis524-ctrl.github.io/tidefall/?grip&zone=applebellGreen&new=newNolan . Save keeps them in that browser, the test page shows them too. "Copy numbers" goes into handPoses.js. Much bigger changes: build the files again, because the arms were moved out of the legs with the old fingers. The weapon grips are not touched by any of this.

## In a town (js/town/, switch `townMotions`)
- **On for a town** with `motions: true` in its data (so far js/data/town/hoist.js). Files: js/data/townMotions.js (all numbers), js/packs/motions.js (one file a body, loaded once and shared, our hand poses are laid into the clips there, once), js/town/seating.js, js/town/errands.js.
- **Sitting:** he walks up, turns, steps back to the seat, sits down, and gets up before he walks away (`rising`, js/quests/world.js waits for him). Who was already there when one comes, simply sits. A seat needs half a meter free before it. **At a table there is none:** `swing: -1` or `1` on the place = he sits down from the side of the stool and swings his legs under. Seats of another height than .5: the body goes along, the feet are led back to the floor; on a bar stool they stay up.
- **What his arms do while he sits:** `LAP` in js/town/poses.js, on top of SitIdle. Same names as the old poses.
- **Somebody gets up for a moment** every half minute or so (`DETOURS`): to the bar, the fire, the water, and sits down again. So one sees it.
- **Shops** (`WARES`): Nora looks over a loaf, Stan a fish, Ruth a bucket, out of a box beside them. Marge has a free counter (`top`): she lays the cheese on it and puts it away later. All of it is the one clip PickUp, run forward and backward.
- **Compared with the old poses, spot by spot (Claude, in pictures):** the new ones won everywhere. Old sitting had one foot inside the seat and hands in the air, old eating put the arm through the table. Kept from before: `think`, `hammer`, `sweep`, `plane`, `push`, dancing, fiddle, waving.
- **Look at them by script:** tools/open/villagersMoves.mjs (numbers of every seat, or one person as a row of pictures).
- **Ready, used nowhere yet** (for scenes): KneelDown, KneelIdle, Sleep, GetUp, Terrified. A villager: `body.play('KneelDown', .3, { once: true })` (js/packs/people.js). Minnow: `her.play('kneelDown' | 'kneel' | 'pickUp' | 'terrified' | 'walkBack')`, `await her.more()` behind the loading screen first.

## The second batch (switch `moreMotions`, Jan 1, evening)
The owner's Mixamo files, Jan 1, 5:57 pm, his go 6:16 pm. Talking_1 was the same as our Talk, so only Talking_2 is new.
- **In Hoist:** whoever stands and talks changes between Talk and Talk2. `gesture('wave' | 'laugh' | 'cheer' | 'thanks' | 'react' | 'point')` plays the whole motion when somebody stands free; whoever walks or works still gets the old bent arm. After a joke the other one laughs (`FUNNY` in js/data/town/reactions.js). Patty tends her bar, Nora dances, Clyde (1 pm) and Cal (6 pm) lean on the tavern's front wall, Wendell, Doreen and Trudy hold a mug and drink, Toby sits on his bench with one leg over the other.
- **For any town with `motions: true`:** a place gets `pose: 'tend' | 'dance' | 'lean'` (standing) or `'drink' | 'cross'` (on a seat). Names and times: js/data/townMotions.js. A mug comes by itself (js/town/errands.js). `lean`: his feet .4 m before the wall, `tight: true`.
- **Turning with real steps:** every turn on the spot of more than 40 degrees, also toward you when you talk to somebody. The clips hold only the steps, `TURNS` in js/data/townMotions.js says how far he is turned at each moment (the tool prints it). js/town/bodies.js `turning`.
- **Ready, used nowhere yet** (for scenes): Point, Sad, Thanks, React, TakeItem, Dig (needs a shovel in his hands), Hostage, StopWalk (walks 1.2 m and stops: whoever plays it must move him afterward).
- **Minnow:** SitDrink sits with the knees apart, not for her dress. Take SitTalk or her own sitting.
- **The raider's five** (three Mutant files, Walking, Being Carried): done Jan 1, night, on the Hauler's new rig. docs/RAIDERS.md "The third rig".

| Clip | What | Claude's score |
|---|---|---|
| Talk2 | one hand, loop | 9 |
| Laugh | 9.8 s, leans back, then bends over | 9 |
| Wave | 3.2 s, arm up, four waves, arm down (lifting and lowering are ours) | 9 |
| Thanks, Point, React, TakeItem | once | 8.5 |
| Cheer | 4 s, both fists up | 8 (a vest shows its edge at the shoulder) |
| Sad | 2.8 s with a small kick, then 6 s of standing still (ours) | 8.5 |
| Lean, Bartend, Dig, Dance | loops. Dance is the last 7.8 s of the recording, the only part that stays on its spot | 9, 8.5, 8, 9 |
| SitDrink, SitTalk | loops, for the seat of SitIdle | 9 |
| TurnLeft, TurnRight, TurnBack | 86, 99 and 171 degrees | 9 |
| Hostage, StopWalk | once | 8.5 |

**New words in motions.json:** `set: 2` (the second file), `even` (feet as wide as the legs are long, for whoever turns or wanders), `center` (stands on his own spot), `like` (fits the seat and place of another clip), `ends` (lifts the arms first, lowers them at the end), `calm` (more standing still), `nudge` (a raised hand a little lower), `turns`, `drift`.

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
- **A villager's skirt doesn't know the ground yet:** kneeling, sleeping and getting up it hangs through the floor. For those scenes take somebody in trousers (Joan, Tess) or mend `skirt` in js/packs/people.js first.
- **Minnow on the ground:** lying flat on her back her dress can fall open. Day one plays Sleep and GetUp out of a file of its own (minnow.glb), the other five are in minnow_more.glb.
- Bending far over, a skirt still swings out wide. Somebody mending a net has no net in his hands.
- Nell's water cape isn't on the page.
