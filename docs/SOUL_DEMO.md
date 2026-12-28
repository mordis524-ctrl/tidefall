# The soul fight: a small demo with Nell and Wick (switch `soulDemo`, off)

**Play:** https://mordis524-ctrl.github.io/tidefall/?play&zone=soulArena&lvl=10&new=soulDemo&fps

The owner's plan of Dec 27, 2026: is it fun to fight with two souls at your side? One flat arena, three crabs, three more, then an ogre with a shield. Alone, only the Warrior. No hero is ever saved there.
**Not built, on purpose:** leveling, kept powers, evolution, Soul Chart, skill tree, new weapons, charms, co-op, voices. The name **The Last Voyage** stays free for a later moment in the story.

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
