# The soul fight: a small demo with Nell and Wick (switch `soulDemo`, off)

**Play:** https://mordis524-ctrl.github.io/tidefall/?play&zone=soulArena&lvl=10&new=soulDemo&fps

The owner's plan of Dec 27, 2026: is it fun to fight with two souls at your side? One flat arena, three crabs, three more, then an ogre with a shield. Alone, only the Warrior. No hero is ever saved there.
**Not built, on purpose:** leveling, kept powers, evolution, Soul Chart, skill tree, new weapons, charms, co-op, voices. The name **The Last Voyage** stays free for a later moment in the story.

## His first playtest (Dec 27, 9:04 pm), and the plan that waits for his yes
**What he said:** the souls' animation felt okay. The hero is boring with one attack and one ability, and the slash has no impact ("a shitty one"). He wants 2 to 3 abilities of the hero's own that he levels up. Smarter enemies and smarter souls. Life bars for the souls. Orders on the D-pad (back up, keep attacking, defend). Before a fight one sets how each soul behaves, with a few choices like "heal me below 30%". Something has to stop spamming. The hero no longer casts the souls' powers; their ultimates stay. A sign that the combo is ready, like lightning touching between the two. His idea for the buttons: bumpers = ultimates, trigger + Triangle or Circle = the other two abilities.

**Claude's proposal. NOTHING OF IT IS DECIDED OR BUILT, ask him first:**
- **Buttons:** Square attack, Triangle, R2 and L2 = three abilities with one press each (instead of trigger + button). L1 and R1 = the ultimates, both = the combo. D-pad: up = attack my target, left = guard me, right = back off, down = potion. The butterfly then needs another button than L1.
- **Abilities (names open):** Triangle, a leap that slams down, cracks the ground and breaks shields. R2, a dash straight through enemies, the cuts land a moment later all at once. L2, slashes that stay hanging in the air until a second press sets them all off.
- **Against spamming:** sword hits fill three small marks, every ability costs one. The souls' powers keep their own cooldowns, a heal the longest.
- **Leveling:** each ability gets a choice of two versions, not just bigger numbers.
- **Souls:** life bars. Two powers each, so there is something to choose, one of them a heal or a shield. A personality (Protector, Fighter, Careful) and up to three rules, the top one wins; more rule slots as the soul levels.
- **Enemies:** they also go after the souls, crabs come from several sides. Today they only aim at the hero, so "defend" would mean nothing.
- **Combo sign:** when both rings are full, a spark of water and gold light jumps between Nell and Wick, and between the two rings on the screen.
- **Order:** step 1 = abilities, buttons, D-pad, life bars, enemies, combo sign. Step 2, after he has played step 1 = personalities and rules.

## Where things are
| What | Where |
|---|---|
| Every number, key, color and word | js/data/soulDemo.js |
| The place, the buttons, how the fight goes | js/soulDemo/index.js (js/game/start.js makes it as `G.vale`), js/zones/soulArena.js (the Lighthouse Crab's beach in evening light) |
| The rings and the two triggers, pure rules | js/soulDemo/meters.js |
| Wave Push, Golden Ray, Tidal Surge, Beacon, Safe Harbor | powers.js (what they do), looks.js (their shapes) |
| Nell and Wick | souls.js. Stand-ins out of the free people pack, painted as ghosts |
| Crabs and ogre | foes.js. Barrel crab, and the Frost Troll's body in summer colors with a new shield |
| Rings, buttons, the board at the end | hud.js |

Shared files, tagged `SOULDEMO`, nothing changes without the switch: js/openCamera/hands.js and buttons.js (one line each), js/data/openCamera.js, js/world.js, js/game/start.js, js/data/newLooks.js. **His swings, his dodge and the camera are untouched.**

## How it works
- Damage is told in "hits" (times the hero's normal damage), so the fight is the same at any level.
- Only the hero's own hits, powers and late dodges fill the rings, for both at once. A late dodge counts too if it carried him out of the mark in the last moment.
- A trigger waits .11 s for the other one, up to .24 s if that one is already moving.
- Ultimates and the combo count as the hero's damage, because he presses the button. The souls' own blows and powers do about a third; `share` pulls gently toward it.
- Warnings of enemies have the highest place of all drawings (`ORDER`), and our effects turn fainter while one is on (`CLEAR.warned`).
- The slash cracks the shield, the third one breaks it, 13 s later he has a new one. Safe Harbor breaks it at once.

## Checks (all need three@0.170.0, THREE_DIR or /home/claude/cdn)
- `node tools/souls/rules.mjs` the pure rules · `check.mjs` real keys, mouse, a pretend controller · `bot.mjs 3 .6 combo` a pretend player · `cost.mjs` how much is drawn
- Pretend player: 72 to 79 s for a fight, the souls 31 to 32% of the damage, rings full after 36 to 43 s (half full as a gift when the ogre comes).
- Drawing: 330k triangles and 195 drawings at most, the Dandledown 656k and 260 in the same test. Real FPS: only the owner's PC can say.

## Still weak
- The two souls are stand-ins: small, a little stiff, their faces can't be read from behind the hero.
- Only one ogre, so Wave Push has less to do in the second half.
- Opening the Bag in the middle of a fight still builds 5 shadow paints (0 when it is opened in peace).
