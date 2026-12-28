# The soul fight: a small demo with Nell and Wick (switch `soulDemo`, off)

**Play:** https://mordis524-ctrl.github.io/tidefall/?play&zone=soulArena&lvl=10&new=soulDemo&fps

The owner's plan of Dec 27, 2026: is it fun to fight with two souls at your side? One flat arena, three crabs, three more, then an ogre with a shield. Alone, only the Warrior. No hero is ever saved there.
**Not built, on purpose:** leveling, kept powers, evolution, Soul Chart, skill tree, new weapons, charms, co-op, voices. The name **The Last Voyage** stays free for a later moment in the story.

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

## Where things are
| What | Where |
|---|---|
| Every number, key, color and word | js/data/soulDemo.js |
| The place, the buttons, how the fight goes | js/soulDemo/index.js (js/game/start.js makes it as `G.vale`), js/zones/soulArena.js (the Lighthouse Crab's beach in evening light) |
| The rings, the marks and the two bumpers, pure rules | js/soulDemo/meters.js |
| His three abilities | hero.js |
| The lightning when the combo is ready | sign.js (world), hud.js `spark` (screen) |
| Wave Push, Golden Ray, Tidal Surge, Beacon, Safe Harbor | powers.js (what they do), looks.js (their shapes) |
| Nell and Wick | souls.js. Stand-ins out of the free people pack, painted as ghosts |
| Crabs and ogre | foes.js. Barrel crab, and the Frost Troll's body in summer colors with a new shield |
| Rings, buttons, the board at the end | hud.js |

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
- `node tools/souls/rules.mjs` the pure rules · `check.mjs` real keys, mouse, a pretend controller · `bot.mjs 3 .6 combo` a pretend player · `cost.mjs` how much is drawn
- Pretend player (`bot.mjs 4 .6 combo`): 75 to 86 s for a fight, he ends with 51 to 100% health, the souls 26 to 29% of the damage and 0 to 4 times down, rings full after 38 to 52 s, about 40 abilities.
- Drawing: 327k triangles and 197 drawings at most, the Dandledown 656k and 260 in the same test. Real FPS: only the owner's PC can say.

## Still weak
- The two souls are stand-ins: small, a little stiff, their faces can't be read from behind the hero.
- Only one ogre, so Wave Push has less to do in the second half.
- His body plays moves he already has (jump, the three hits). Breaker and Late Cut would earn moves of their own.
- Opening the Bag in the middle of a fight still builds 5 shadow paints (0 when it is opened in peace).
