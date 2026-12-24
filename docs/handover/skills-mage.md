# Mage: splitting skills (Dec 24)

Branch `skills/mage`. Switch `mageSplits` in js/data/newLooks.js, **off**. Try it: `?play&wave=3&lvl=30&zone=drownedKeep&cls=mage&new=mageSplits`, or `?lab&cls=mage&new=mageSplits`.

The owner said (Dec 24, 8:35 am): at some point all skill pictures should be remade in Blender, because people will call the current ones out as AI.

## What it is
Firebolt (Q), Frost Nova (W) and Arc Step (E) each have two Awakenings (levels 6, 9, 12) and an Apex for each (24, 27, 30), in the same format as the Warrior's.

| Pick | What it does | One enemy, compared with the plain ability | A pack of six |
|---|---|---|---|
| Cinder Fan | three small bolts, 14 degrees apart, 37% each | 111% up close, 37% far away | 102% |
| + Ember Trail | patches of fire for 2.5 s; two patches never burn twice | 126% | 120% |
| Slow Fuse | sticks (25%), after 1.2 s a blast of 3.2 m (95%, others 34%) | 120% | 118% |
| + Pass It On | three small embers go on to three more enemies, once | 120% | 173% |
| Deep Freeze | the same hit, ice for 1.4 s; bosses get the normal slow | 100% | 100% |
| + Shatter | a frozen enemy that dies bursts, 2.6 m, 60%; no chain | 100% | depends on kills |
| Walking Winter | first hit 50%, then a ring of 3 m for 4 s, 8 ticks | 120% if it stays inside | 120% |
| + Snowed In | 25% less damage taken while the ring is there | 120% | 120% |
| Way Back | landing 85%, second press within 3 s jumps back, 40% there | 85%, or 125% if the enemy is hit at both ends | 85% |
| + Live Wire | the way back hits everything in a lane of 1.6 m, 40% | 125% | depends on the lane |
| Thunder Landing | landing 100%, four leaps of up to 5 m, 60% each | 100% | 340% (the plain step hits one of the six) |
| + Quick Storm | 0.5 s off the cooldown for each enemy hit, 2.5 s at most | 100% | the same, sooner |

Ability rank 3, one cast. The table comes from `node tools/check-splits.mjs`.

## Where it lives
- Numbers and words: `MAGE_SPLITS` in js/data/skillTree.js. Rules: js/mageTree.js, called by js/abilityEngine.js.
- New world hooks in js/game/systems.js: caster, canReturn, freeze, sooner, self.
- Looks: js/fx/mageFx.js, entries marked MAGE SPLITS at the end of js/data/animations.js.
- Second press: `cast` in js/game/heroMoves.js. Ring on the button: js/game/hud.js and `.ab.again` in css/game.css.
- Snowed In: `hurtMul` in js/skillTreeCombat.js, status `snowedIn` in js/data/statuses.js.
- Co-op: looks that ride on somebody send their place ten times a second (`move` in js/coop/sharedLooks.js).

## How to test each one
Skills screen, pick, close, cast. Slow Fuse: hit one enemy and watch the pack. Way Back: E, then E again within 3 s. Walking Winter: cast it and walk through enemies. Shatter: freeze a weak pack and kill one.
Switch off: `node tools/check-splits.mjs --off`. A hero saved with a pick loses the pick, gets the point back and has the plain ability. The pick does not come back when the switch goes on again.

## For the lead
- Icons: both versions wear the ability's own picture until the new ones exist. Names tell them apart. Painted ones: change `icon` to the file name in assets/icons/skills/.
- `build` in js/data/coop.js was NOT raised, although there is a new co-op message (`move`). Raise it when this is merged.
- Not tested: see the end of this page.

## Checked
- `node tools/check-splits.mjs` (all six and their Apexes, one enemy and a pack, cleared in the middle, death, walls, a spot that no longer holds the hero) and `--off`.
- In the browser, wave 3 in the Drowned Keep with real enemies: all six cast with their Apex, no page errors, programs stayed at 283. Skills screen looked at, no missing pictures. Death and restart end the ring and the spark.

## Not checked, open
- Co-op with two browsers. A real boss (rule only in the node check). The Drowned Keep's dungeon map and shut gates for Way Back. A phone. Nobody has played it by hand yet, so the feel is a guess.
- Slow Fuse's ember is a plain glowing ball; a little fuse or cracks would make it nicer.
- Thunder Landing and Way Back both keep the old white bolt on landing, which covers a lot. Pass It On is strong in a pack (173%).
