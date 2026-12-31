# The soul fight: a small demo with Nell and Wick (switch `soulDemo`, off)

**Play:** https://mordis524-ctrl.github.io/tidefall/?play&zone=soulArena&lvl=10&new=soulDemo&fps

The owner's plan of Dec 27, 2026: is it fun to fight with two souls at your side? One flat arena, three crabs, three more, then an ogre with a shield. Alone, only the Warrior. No hero is ever saved there.
**Not built, on purpose:** leveling, kept powers, evolution, Soul Chart, skill tree, new weapons, charms, co-op, voices. The name **The Last Voyage** stays free for a later moment in the story.

**What came out of this page: Nell in the lands, docs/SOUL_CALL.md (Dec 31). Her body, cape and shapes are used from here.**

## New direction (the owner's idea, Dec 29, 1:36 pm). It replaces the fighting partners below
**Decided (the owner, Dec 29, 2:52 pm, after the deep dive): spirits come out only when he calls them, they don't fight beside him any more.** **Decided (3:43 pm): the ultimate is a mix.** Nolan lifts his sword, Nell jumps in front of him and throws the tidal wave, then his sword stays wet for about 6 s and every third hit throws a small wave. **Decided (4:09 pm): Nell's passive** is a splash on his third hit that pops small enemies up where they stand, it never pushes them away; her ultimate turns it into a wave that rolls forward. **She is only the first companion, most players probably won't keep her** (his words): build what every spirit shares once, from data, and keep her own part small. **Decided (4:19 pm): players put every ability on the button they want,** the spirits' included (Settings, "Your buttons", js/openCamera/buttons.js); we only pick the starting layout. L1 is still locked for the butterfly there (`KEPT`). Still open: one spirit or two at a time, and everything else here. Nothing is built. The deep dive: branch `research/party-members`, docs/research/23-party-members.md.
The demo's combat with the hero alone feels better to him than the fight with partners: too much to manage.
- **His idea:** a spirit you equip gives you one passive, one ability and one ultimate. It comes out only when you call it. Bumpers = ultimates, triggers = the spirits' abilities, plus the sword and two good abilities of the hero's own. Two spirits, both ultimates together still fuse. Or only one spirit, and the spirit grid fuses the ultimates.
- **Claude's picks, he hasn't confirmed them:** two spirits, Nell first and alone on the left side. L2/R2 = left/right ability, L1/R1 = left/right ultimate, L1 + R1 = fused. Triangle = Breaker, dodge and then Triangle = Late Cut. Nell: L2 Healing Wave, L1 Tidal Surge (she still jumps in front of him, he loves that), passive = a whole sword combo ends in a small wave that pushes enemies back.
- **Falls away then:** following, fighting alone, life bars and orders of the spirits.
- **To solve when it is built:** everything in js/soulDemo/ thinks the ground is flat (y = 0) and asks the arena's own enemies (`D.foes`). In the lands: `groundY`, js/land/foes/foes.js, the Keep's `G.crew`. L1 was kept free for the blue butterfly, and the demo has the potion on R1, his ultimate on R2 and "hold for more" on L2, so the demo's buttons change.
- **His rules (Dec 29, 1:08 pm):** every spirit is built the same way, for hills from the start, never only for flat ground. In towns they don't trail behind him or vanish, they wait somewhere he can talk to them (for the demo vanishing would be okay).

## His first playtest (Dec 27, 9:04 pm), and step 1, built the same night
**What he said:** the souls' animation felt okay. The hero is boring with one attack and one ability, and the slash has no impact ("a shitty one"). He wants 2 to 3 abilities of the hero's own that he levels up. Smarter enemies and smarter souls. Life bars for the souls. Orders on the D-pad (back up, keep attacking, defend). Before a fight one sets how each soul behaves, with a few choices like "heal me below 30%". Something has to stop spamming. The hero no longer casts the souls' powers; their ultimates stay. A sign that the combo is ready, like lightning touching between the two. His idea for the buttons: bumpers = ultimates, trigger + Triangle or Circle = the other two abilities.

**He said yes to step 1 (Dec 27, 9:12 pm), buttons and abilities included. It is built and waits for his second playtest.**
- **Buttons:** Square attack. Triangle Breaker, R2 Late Cut, L2 Hanging Blades, one press each. L1 Nell's ultimate, R1 Wick's, both = the combo. D-pad: up attack my target, left guard me, right back off, down potion. Keyboard: right click, E, Q · 1, 2, 3 · Z, X, C · F.
- **Breaker:** a leap that slams down. Cracked ground, slabs, small ones fly, the shield is gone. **Late Cut:** straight through everybody, all cuts land at once a moment later. **Hanging Blades:** three slashes stay in the air up to 7 s, pressed again they go off one, two, three (free, at any time).
- **Against spamming:** three marks. A whole combo that lands fills one, a dodge in the last moment one, an ability costs one. No cooldowns.
- **Impact:** the fight (never the camera) stands still for .06 or .11 s, the view gives way, small ones fly and tumble, the ogre rattles, heavy sound, controller.
- **Souls:** life bars, down for 8 s at zero, up again with 60%. They step out of a warning about half the time. Attack: beside his target. Guard: close to him, they take a part of every blow. Back off: away from everything, no enemy goes for them, life comes back quickly.
- **Enemies:** pick him or a soul anew after every blow. Crabs come from three sides, never from behind the camera.
- **Combo sign:** lightning between Nell and Wick and between the two rings.

**Not built yet, his order:** step 2 = a second power for each soul (one a heal or a shield), a personality (Protector, Fighter, Careful) and up to three rules like "heal me below 30%". After that the choice of two versions when an ability levels up. The butterfly needs another button than L1 if these buttons go into the whole game.

## Nell's abilities and how she acts (the owner's sheet, Dec 29; built the same night, this comes before everything older below)
All numbers are starting points. `node tools/souls/nell-kit.mjs [folder for pictures]` checks every line of this list in the game.
- **Cape:** it lies on both shoulders, falls down her back and breaks at the hem like a small wave. Nothing stands above her shoulders. Only Tidal Surge swings it up, huge.
- **Water Balls** (`FIGHT.ball`, every 2 s): a ball jumps up out of a small splash, her oar bats it (Hit1). One enemy, the one he is fighting. No more crescent, the streak behind the blade is faint.
- **Healing Wave** (`POWERS.heal`): down on the D-pad, "I need some help!" By herself only when he is below 30%. 15% for him and every soul who stands, one timer of 20 s for all who can heal. The sheet says 20%; 15 is the start the owner said yes to, because 20 would be up to 180% extra health in a fight of 3 minutes. Everybody full: she keeps it. Not ready: "Not yet!" Kneeling: no, and it brings nobody back.
- **Wave Push:** by herself, about every 12 s, only if somebody is on her, or close to him and about to strike, or two are close to him.
- **Tidal Surge** (`ULTIMATES.surge`): she rushes in front of him ("Get behind me!"), it goes quiet, one drip, the cape rises, its shadow falls over them, 1.15 s after the button the sea runs. The fight stands still for .12 s at the first hit, they fly, rain, the cape needs 2.8 s to grow back. Kneeling: it waits, her flame stays full (the combo too).
- **In a fight** (`RANGED`, and `nell` in `SOULS`): stays at range and stands still to swing. Only blows with a big warning hurt her (`bigOnly`; today the ogre's, `struck(..., big)`). Steps out of 3 warnings in 4. Zero health: kneels 8 s. "Get back": far away, no attacks, out of every warning, still heals.
- **Orders are kept for each soul now** (`s.order`). "I need some help" doesn't change what Nell does, Wick still guards.
- **Sounds:** js/audio/nellSounds.js, made in code. **Her two lines are words on the screen until she has a voice** (`NELL_SAYS`).
- **Pretend player** (`bot.mjs 5 .6 single`): 90 to 99 s a fight, Nell and Wick 26 to 30% of the damage, down 0 to 4 times.
- **Not built (his LATER list):** Deep End, Burst the Ball, Rescue, the boat of water.
- **Claude's scores:** cape 9, Tidal Surge 9, Healing Wave 8.5, water balls 8.5. Weak: rocks and enemies show as thin outlines through the sea for a second; the healing sweep borrows the bat swing.

## The clean screen, soul flames and lessons that pause (Dec 28, late, built after his third look; this comes before everything older below)
**What he said:** far too much on the screen. The abilities and what pays for them are great, but no gems and nothing watery: little soul flames. Teach it, don't write it all over the screen. The game must stand still while one reads. Pattern: Tales of Arise (only how it is arranged).
- **Not every soul is someone who drowned** (his correction). Some did, like Nell.
- **Soul flames** (`MARKS`, in the code still marks): sparks of Nolan's OWN soul, so he never burns somebody he collected. Late Cut 1, Breaker 2, Hanging Blades 3 (`cost`). Starts with 3, `limit` 8. Later more from levels, rare finds, bosses, and moves for 4 or 5. In the arena: one more after the second pack (gift.js), gone again with the next fight. Breaker 3.1 to 4.4 hits, a hanging blade 1.35 to 2.3, a whole combo 1.2 flames.
- **Screen** (hud.js): right the three marbles, left the souls and his health. The potion only while he is hurt. All of it goes 2.5 s after the fight, unless Settings says always on. The big flame around a picture = the ring of before (`flame` in SOULS = its three colors). Shapes: flameShape.js, masks, no ids.
- **Lessons** (lesson.js, `LESSON`): flames, abilities, orders, ultimates. `G.paused` while he reads, never in the middle of a blow if it can wait, a second of safety afterward. Saved as `tf_soul_lesson2`. **With a friend a lesson must never open** (it can't stand still for one of two); the Controls page is for everybody.
- **Orders as he says them** (`SPOKEN`): up "Attack with me!", down "I need some help!", left "Get back!", potion right. Words now, his recorded voice later, three takes each.
- **Not built, his order:** Nolan's voice, then a scene of about 2 seconds for ONE ultimate (camera in, big pose, hit), never stopping a friend's game.
- **Claude's scores:** screen 9, lessons 9, flames 8.5, the marbles 8 (drawn in CSS; sculpted ones like the class buttons would be better).

## His second playtest (Dec 28, 7:24 pm), and the screen he can read, built the same night
**What he said:** pretty fun, but he couldn't tell what the button pictures meant and what was important. He approved a list of six; all of it is built and waits for his next try. **The fight itself is untouched** (no number, no enemy, no move).
- **Why the pictures were black:** each took its color from a `url(#paint)`, and all with the same id. The first one on the page was hidden, so every other one turned black. The signs now have flat colors only. Never bring ids back.
- **Signs** (js/ui/padIcons.js, the whole game): triangle, circle, X, square, L1, R1, L2, R2, L3, R3, a cross with one big arrow. Xbox: Y, B, A, X, LB, RB, LT, RT. By the controller's name; unknown = PlayStation. Settings, "Button signs", for programs that make one look like the other. In words: the same signs as a font. With `&new=soulDemo,stillWater` his own sculpted PlayStation signs stand here instead.
- **The screen** (hud.js): right the diamond, left the cross with the orders and the potion, over them L2/L1 with Nell and R2/R1 with Wick. The places ask PAD what stands on them, so a changed button moves along. Keyboard: same places, with keys.
- **Words, places, lesson:** `SAYS`, `SPOTS`, `LESSON` in js/data/soulDemo.js.
- **Bright and dim:** an ability needs a gem (a mark), an ultimate a full ring, the potion a wound. Both rings full = a big L1 + R1 at the top, lightning between the two.
- **Lesson** (lesson.js): three hits, an ability, an order, a dodge, the combo. It only watches; the fight goes on. Skip: the small button at the upper left (T on the keyboard). Once done or skipped it stays away (`tf_soul_lesson`); the board at the end has "Show the lesson again".
- **Claude's picks:** the marks are called gems, the up order is "Attack with me" (Square is Attack already), the lesson waits for full rings instead of giving them away.

## Nell's own body (Dec 28)
**The owner:** Nell is the first soul players ever get. A strong young boat rower who drowned in the flood a hundred years ago, and she wears the wave that drowned her as a cape. Brave, stubborn, warm. Real colors, no blue ghost.
- **Body:** his Meshy model (branch `originals`, souls/nell/, never on main) on the heroes' 52 bones plus two for the rope end, 29,725 triangles, one 2048 picture. With the oar 2.1 MB. The oar's paint is cut out of his picture.
- **Moves:** the Warrior's own two-handed hits, walk and run, plus ready stand, Wave Push, lifting the sea, kneeling and cheering of her own. At rest the oar lies on her right shoulder, now and then she looks at the hero. At zero life she kneels and holds on to her oar.
- **Her left hand is laid on the shaft by the game** (soulBody.js `join`): it searches the straightest wrist, so it holds in the middle of a change from one move to the next.
- **The wave (old, replaced on Dec 29, see the top)** hung from her left shoulder and curled up **on her left**, as in the picture (his text said "the other side", the picture won). One sheet, a foam rim, seven claws; swell, foam and lip move in the shader, four springs give the weight. It never comes closer to the ground than 17 cm.
- **It can't cover a warning:** it writes no depth and warnings are drawn later. An enemy who winds up right behind it makes it see-through. So that it doesn't look through itself without depth, its triangles are sorted once for 24 directions.
- **Powers:** a swing throws a crescent of water (the old bolt, same moment, same damage). Wave Push tears the wave off, 1.2 s later it is back. Tidal Surge: it stands up huge and goes along with the sea. Safe Harbor: the ring begins at her and closes both ways. No number, button or ring was changed.
- **Low graphics:** a wave with 3,100 instead of 10,900 triangles and simpler paint.
- **Wick's body later:** a file with the same bones and clip names, a block in js/data/soulBodies.js, `body: 'wick'` in js/data/soulDemo.js. Nothing else.
- **Make it again:** `git show origin/originals:souls/nell/nell_body.glb > raw/nell_body.glb`, `python3 tools/blender-heroes/rig/nell.py raw`, `nell_oar.py <look_with_wave.png>`. Look at her alone: `node tools/souls/nell-look.mjs out.png "lab.step(.033,40);await snap(0,.05,6)"` (0 = front, 3.14 = back).
- **Claude's scores against the picture:** body 9, oar 9.5, wave from behind 9, from the front 9, hair 8 (it is one short piece, so it drifts but can't stream out like in the picture; longer loose locks from Meshy or sculpted ones would fix it), Low wave 8.

## Where things are
| What | Where |
|---|---|
| Every number, key, color and word | js/data/soulDemo.js |
| The place, the buttons, how the fight goes | js/soulDemo/index.js (js/game/start.js makes it as `G.vale`), js/zones/soulArena.js (the Lighthouse Crab's beach in evening light) |
| The rings, the marks and the two bumpers, pure rules | js/soulDemo/meters.js |
| His three abilities | hero.js |
| The lightning when the combo is ready | sign.js (world), hud.js `spark` (screen, from the big L1 to the big R1) |
| Wave Push, Golden Ray, Tidal Surge, Beacon, Safe Harbor | powers.js (what they do), looks.js (their shapes) |
| Nell and Wick, how they fight | souls.js. Wick is still a stand-in out of the free people pack |
| Nell's sounds | js/audio/nellSounds.js |
| Nell's body, paint, wave, water balls | soulBody.js, soulPaint.js, nellWave.js, strokes.js, numbers in js/data/soulBodies.js |
| Crabs and ogre | foes.js. Barrel crab, and the Frost Troll's body in summer colors with a new shield |
| Everything on the screen, the tips, the board at the end | hud.js, flameShape.js |
| The lessons of the first fight | lesson.js |
| The fourth soul flame | gift.js |
| Controls in the pause menu | js/ui/controlsPage.js |

Shared files, tagged `SOULDEMO`, nothing changes without the switch: js/openCamera/hands.js and buttons.js (one line each), js/data/openCamera.js, js/world.js, js/game/start.js, js/data/newLooks.js. **His swings, his dodge and the camera are untouched.**

## How it works
- Damage is told in "hits" (times the hero's normal damage), so the fight is the same at any level.
- **While an ability carries him** hero.js uses the game's own leap as a lock (`st.jump`), so walking, dodging and swinging wait. `D.stop` slows enemies, effects and his body, never the camera.
- Only the hero's own hits, abilities and late dodges fill the rings, for both at once. A late dodge counts too if it carried him out of the mark in the last moment.
- A bumper waits .12 s for the other one.
- Ultimates and the combo count as the hero's damage, because he presses the button. The souls' own blows and powers do about a third; `share` pulls gently toward it.
- Warnings of enemies have the highest place of all drawings (`ORDER`), and our effects turn fainter while one is on (`CLEAR.warned`).
- Breaker and Safe Harbor break the shield at once, 13 s later he has a new one. Late Cut ends behind him, so it goes around the shield.

## Checks (all need three@0.170.0, THREE_DIR or /home/claude/cdn)
- `node tools/souls/rules.mjs` the pure rules · `check.mjs` real keys, mouse, a pretend controller · `bot.mjs 3 .6 combo` a pretend player · `cost.mjs` how much is drawn · `nell.mjs` her wrists, grip, fading, Low wave, warnings
- Pretend player (`bot.mjs 4 .6 combo`): 75 to 86 s for a fight, he ends with 51 to 100% health, the souls 26 to 29% of the damage and 0 to 4 times down, rings full after 38 to 52 s, about 40 abilities.
- Drawing at most: before Nell's body 327k triangles and 197 drawings, with it **392k and 200**. The Dandledown 656k and 260 in the same test. Real FPS: only the owner's PC can say.

## Still weak
- Wick is a stand-in: small, a little stiff, a ghost beside a real Nell.
- Nell's hair (8 of 10), see above.
- Only one ogre, so Wave Push has less to do in the second half.
- His body plays moves he already has (jump, the three hits). Breaker and Late Cut would earn moves of their own.
- Opening the Bag in the middle of a fight still builds 6 shadow paints (0 when it is opened in peace).
