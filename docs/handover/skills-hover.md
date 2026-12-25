# Hover over an ability (branch skills/hover, Dec 24)

Point at a button on the ability bar and a bubble says what it does: name, key, one or two short sentences, real numbers, and the Awakening. Switch: `abilityTips` in `js/data/newLooks.js`, OFF until the owner has tried it.

- **Try it:** `?play&zone=applebellGreen&cls=warrior&lvl=7&new=abilityTips` (also `cls=mage`, `cls=necromancer&lvl=24`, or `lvl=1&new=abilityTips,abilityUnlocks` for the locked buttons). On a phone: hold a finger on a button; a tap still casts.
- **Words:** `js/data/abilityTips.js`, all of them. The same sentence replaces the "Rank it up..." text at the foot of each branch in Skills, with the same switch.
- **Code:** `js/hud/abilityTip.js` (`describe()` = what it says, `createAbilityTips()` = the bubble), look in `css/abilityTip.css`, hooked up in `js/game/hud.js`. `potionHeal()` in `js/game/loot.js` is now the one place for what a potion gives.
- **Numbers** come from the live kit and the hero's damage. War Cry's double damage counts while it lasts, the cooldown has the Tidestones and Battle Rhythm in it, shields stop at the cap. Damage is "about", because each hit rolls 10% up or down and critical hits come on top.
- **Awakenings** are read from `AWAKENINGS`, so new entries (Mage and others) show up by themselves.
- **Checks:** `node tools/check-ability-tips.mjs` (a sentence for every ability of every form); `node tools/hover-shots.mjs` (real mouse and finger, needs a server on port 8791).

**Not checked:** a real phone (only a pretend finger in Chrome), in the middle of a fight, Rogue and Summoner buttons on the screen (their sentences and numbers pass the script), WASD mode, the interface sizes Small and Large, Safari and Firefox. At 1280 x 720 the tallest bubbles (an ability with its numbers and an Awakening) cover the hero's feet or the lower half of him while they are open.
