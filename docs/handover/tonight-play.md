# Tonight, chat 3: Story mode, two weapons, controller (branch `tonight/play`, Dec 24)

Three switches, all off: `storyMode`, `dualWield`, `controller`. Until they stand in js/data/newLooks.js they live in `js/data/tonight.js` (it adds them to `NEW`, so `&new=storyMode,dualWield,controller` works on any link). Controller: docs/handover/tonight-pad.md.

## For the lead
1. **js/data/newLooks.js**, in `NEW` (js/data/tonight.js then only passes `NEW` on and may stay):
   ```
   storyMode: false,     // a third difficulty, Story (numbers: TIERS in js/data/scaling.js; the buttons: js/ui/difficulty.js)
   dualWield: false,     // a real weapon in each hand for the Rogue, and for the Gladiator from level 20 (js/data/dualWield.js)
   controller: false,    // play with a controller (js/data/controller.js, js/controls/pad*.js)
   ```
2. **`COOP.build`** one higher: new message `tier` (the host's difficulty), `gear` may carry `left` and `dual`.
3. **index.html:** nothing is needed. css/dualWield.css and the controller's css load themselves, only with their switch. If you would rather have them in `<template id="styles">`, take the `link` lines out of js/stones/leftHand.js and the controller's file.
4. **AGENTS.md**, under the file map:
   ```
   - **Story** (switch `storyMode`): `TIERS.story` in js/data/scaling.js. Never call it easy. One row of buttons for every place: js/ui/difficulty.js. In co-op the host's choice counts (`coop.tier`). Fights that never ask for a tier are covered by `story.on` in js/scaling.js. Check: `node tools/coop/story.mjs`.
   - **Two weapons** (switch `dualWield`): numbers and words js/data/dualWield.js, rules js/dualRules.js and js/equip.js (`eq.left`), moves js/looks/dualWield.js, Bag js/stones/leftHand.js. Clips: `python3 tools/blender-heroes/rig/dualwield.py --raw <raw models>`; a new body needs a row in `STYLES` there and in `DUAL.bodies`. Test page: `dualwield-test.html?new=dualWield`. Checks: `node tools/check-dual.mjs`, `node tools/coop/dual.mjs`, `node tools/bots/run.mjs ... --new dualWield --arms one|two|weak|big --form gladiator`.
   ```
5. **docs/TEST_LINKS.md:**
   - Story: `?play&zone=applebellGreen&new=storyMode` (Esc, or walk into the portal), a fight: `?play&zone=drownedKeep&tier=story&new=storyMode`
   - Two daggers: `?play&zone=drownedKeep&cls=rogue&lvl=12&stones&new=dualWield`
   - Gladiator: `?play&zone=drownedKeep&cls=gladiator&lvl=22&stones&new=dualWield` (Bag: click the left pad)
   - The two-handed run: `?play&zone=drownedKeep&cls=warrior&gear=Greatsword&new=twoHands`
6. **docs/POLISH_LIST.md:** the two-handed line changes (running, see the scores below); two weapons get a line.

## Story
**The numbers** (against Normal = 1): enemy health .8, enemy damage .38; dungeon bosses another x.95 on both (health .76, damage .36). XP and gold .85. Loot, bosses, rooms, moves and warnings are the same. Always open. A boss beaten on Story counts like any win, so Hard opens too; Hard itself and Normal have the numbers they had.
- **Where:** the row on the travel screen, the pause menu (in a town it can be changed at any time, elsewhere it says what is on), and the co-op lobby under "Host a game".
- **Everywhere:** Bellwake's camps and giants, duels, the tower, Just for Now and the Big Ring never asked for a difficulty; on Story they are softer too.
- **For two:** the host's choice counts for both. The friend gets a line when it starts, reads it under the host's name, and in the pause menu.
- **Old saves:** nothing changes. If the switch goes off again, a hero on Story plays Normal.

**The clumsy bots** (slow, miss almost half of the warnings, drink late), wins at the first try, all five classes, 8 tries each, at the level a new hero has there. "Whole run" = every room and the boss in one life; the real game lets you stand up again at the room's door.

| | Normal, whole run | Story, whole run | Normal, only the boss | Story, only the boss |
|---|---|---|---|---|
| Drowned Keep | 1 of 60 | 35 of 40 | 23 of 40 | 40 of 40 |
| Ice Caverns | 1 of 60 | 39 of 40 | 13 of 40 | 40 of 40 |
| Ember Depths | 0 of 54 | 38 of 40 | 3 of 40 | 39 of 40 |

By class on Story, whole run in the Keep: Warrior 6, Ranger 7, Mage 6, Rogue 8, Summoner 8 of 8. A boss takes 32 to 81 seconds. If real people find it too soft: `dmg` .42 instead of .38 gave 35, 34 and 36 of 40.

## Two weapons
**How it plays:** right, left, then both at once. The Gladiator's third, big hit is always the one with both.

| | Damage |
|---|---|
| Right strike | 100% of a normal strike |
| Left strike | the same rule with the LEFT weapon's damage |
| Both | 70% from each blade (Gladiator's big hit: 60% from each, then his x1.6) |
| Abilities, ultimates, their burns | 90% |
| Attack speed | the middle of both weapons |
| Tidestones, Tidemarks, stoneword, orange power | right hand only |

- **The right hand** does everything a weapon does. **The left** brings its blade. So a good dagger in the left counts, and the best weapon with its stones belongs in the right.
- **Not simply the strongest:** measured with bots, seconds until the Captain falls (16 fights each).

| | one weapon | two just as good | two, the left one half as good | one two-handed |
|---|---|---|---|---|
| Rogue, level 12 | 33.4 | 31.2 | 31.9 | - |
| Gladiator, level 24 | 21.7 | 20.9 | 23.3 | 19.9 |

  Rooms full of enemies (Rogue, 6 whole runs each): 14.1 s and 14.3 s per room, no difference, because abilities do the work there.
- **The Bag:** two pads, "Right hand" and "Left hand". Click the left pad and then a weapon, or drag one onto it, or Shift + double-click. Buttons: Swap hands, Take off. A two-handed weapon shuts the left pad and sends that weapon to the Bag.
- **Old Rogues** always showed their one dagger in both hands. The first time with the switch on they get a real second one, plain, with the same damage and speed, once. Taking it off leaves the hand really empty.
- **Switch off again:** the left weapon goes to the Bag (or waits with the treasure), nothing is lost.
- **Moves:** made by numbers on the shared skeleton, the way the two-handed ones were (tools/blender-heroes/rig, Python, no Blender window needed). Bodies: Rogue, both Warriors. The hit lands `DUAL.hit` = .115 s into a .4 s strike and scales with attack speed; a picture of the frame in which the damage is dealt shows the blade in front of the enemy. Each blade draws its own slash along its real path, in the color of its rarity.
- **The two-handed run** (weakest part, 7): the weapon hangs low at the right hip with the blade trailing, swings with the steps and turns its broad side to the camera. Ranger and Mage bodies keep the old run (their cloth needs the raw models; they never carry a two-hander).

**Scores** (blind, two different judges, still pictures; two tries, as the rule says). Not over 8, so both stay test links until the owner says otherwise.

| | First try | Second try | What is still weak |
|---|---|---|---|
| Rogue, two daggers | 6 | 7 (standing 7.5, running 7, swings 7.5, both 7, slash 6) | The slash of the double cut ends in blunt, square pieces: taper it to a point (js/fx/heavyTrail.js). Right after the double cut the blades bunch up |
| Gladiator, sword and axe | 7 | 7 (standing 6.5, running 6.5, swings 7.5, both 7, slash 7) | The axe stands in front of his face from the side, and sticks out stiffly when he runs: lower and further out |
| Two-handed run | 6.5 to 7 (the old one) | 7.5 | The big blade rolls a little too much from step to step |
| Bag with two hands | 7 for clarity, 7 for looks | not scored again | Changed since: the damage number no longer drops when a second weapon goes in, and the left weapon no longer covers his face there |

No hand ever hangs unused; both judges checked for that.

## Not checked
- A person playing any of it. Real speed. Sound by ear. The pictures are stills, so nobody has judged the motion.
- Two giant weapons at once (left for later, as you said), a shield next to a weapon.
- The smith works on the weapon in the right hand and those in the Bag, not on the one in the left: swap hands first.
- An old save from before Dec 20 that still has a second weapon from back then: it goes to the Bag, as before.
