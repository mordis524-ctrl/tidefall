# Crowds and speed (branch `claude/horde-speed`, started by the owner Dec 24, 0:27 am)
**In one line:** big fights cost 12 to 25% less to paint and look the same, and there is a horde test room. All of it is switched off. Nothing is on `main`; the owner wants to try it first.

## What he asked for
Lighter enemy bodies, only the nearest lamps real, one horde test room (about 40 mixed enemies in three surges, XP of one normal room), one link with the speed meter. The normal game stays exactly as it is until he says yes. Not touched: bosses, menus, Redmoon, the Warrior's spin.

## Switches (js/data/newLooks.js, commit "LEAD: switches")
- `lightFoes`: 16 enemies are drawn with a third to three quarters of their triangles from the game's camera. Closer than 10 m to the camera they get all of them back. Bosses always keep theirs. js/game/foeBodies.js, js/enemyPool.js, lists in assets/models/light/foes/ (own folder: Redmoon's people use the same names in the folder above). Made with `SUB=foes node tools/speed/lighter-bodies.mjs <port> 1400 drownedSailor:1350 ...`. `LOOSE=1` for models that won't get lighter (Salamander, Beetle, Skull, Colossus), `ERR=.012` for faces that must stay clean. The three "ready" lists for sailor, skeleton and crab saved nothing: they held the full bodies.
- `fewLamps`: 6 real lamps (Ice Caverns 7) follow what the camera sees; the zone's own lamps stay in the scene and may still be dimmed by anybody. js/graphics/lampPool.js, numbers js/data/lampPool.js. The number of lamps never changes, so no new programs. Redmoon is skipped.

## Before and after: 35 enemies, no graphics card here, so only the difference counts
| | triangles | real lamps | time for one picture |
|---|---|---|---|
| Drowned Keep | 749,000 -> 585,000 | 13 -> 8 | 12% less |
| Ice Caverns | 883,000 -> 686,000 | 30 -> 9 | 25% less |
| Ember Depths | 883,000 -> 614,000 | 2 | 16% less |

Checked: with all switches off the Keep and the Ice Caverns look the same as `main` (0.07% of the picture differs, moving things). hitches.mjs with both on: programs 0 (foes of Keep and Ice, Captain, Bellwake). Co-op rules: all good. Lamps never jump: at most 7% of their strength per picture. On average one or two faint lamps far from the hero are left out.

## The horde room: `?play&zone=drownedKeep&horde` (also iceCaverns, emberDepths)
Mixes and numbers js/data/hordes.js, rules js/game/hordeTest.js, in the boss arena without a boss. Three surges; the next one comes when few are left. A horde enemy has 85% health and, except elites, 65% damage. XP is shared out: 40 enemies give what 12 give. Gold, a Tidestone and potions at the end.
Bots: `node tools/bots/duel.mjs --horde drownedKeep --lvls 10,40 --classes warrior,mage`. Careful players won 16 of 16 at the right level (Keep 10, Ice 11, Ember 17), clumsy ones 9 of 16, in 20 to 47 seconds. The most enemies at once: 11 to 22. Measured just before the last small change to when surges 2 and 3 start.

## His decisions about hordes (Dec 24, 0:00 to 0:25 am)
- About 40 enemies felt like a good amount. He wants a mix of near, far and hard-to-kill, like Diablo but more Path of Exile, and no Dynasty Warriors yet: that power is earned.
- No horde room in every dungeon, or everybody expects it. A few, sometimes, later in the game. Maybe one whole dungeon of hordes.
- Hordes must not level anybody faster.
- Still open: random surprise hordes, or always in the same spot.

## Weak, and not done
- Not seen on a real graphics card. His PC before this: 59 and 77 FPS on average, low 32 and 40.
- **The world now costs more than the enemies:** about 345,000 triangles in the Keep and 370 separate drawings. The town draws up to 780,000. That is the next big saving.
- In a pile you still lose the hero: `heroMark` (off, waits for the owner) belongs with hordes.
- Every kill still rolls eggs, coins and souls at the full chance, so 40 enemies give more of those. Decide before a horde goes into the game.
- The horde room is not made for two players.

## Lines for the lead
AGENTS.md: "**Crowds (switches `lightFoes`, `fewLamps`):** js/game/foeBodies.js. A new enemy needs a list in assets/models/light/foes/ and its key in LIGHT (js/enemyPool.js). A new lamp in a zone needs nothing. Measure: `node tools/speed/crowd.mjs . '?play&zone=drownedKeep&wave=12&lvl=40' 30`."
Job H, part 4 (fights that build up): js/data/hordes.js and hordeTest.js are free to use.
His test page is a private page of his own, a packed copy of this branch (4f20d613); it does not follow later changes.
