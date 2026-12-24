# Side chat E: learning your abilities, level by level (branch `n11-unlock`, Dec 23)
Switch: `abilityUnlocks` (off). Try it: `?play&lvl=1&zone=drownedKeep&new=abilityUnlocks`.

## Done
1. **Rules.** `js/data/abilityUnlocks.js` (levels, "You remember" words, times) and `js/abilityUnlocks.js` (pure: `isOpen(hero, slot)`). Q at 1, W at 2, E at 3, R at 4, all five classes. The dodge and the potion are never locked. No class gets its escape move earlier: every class has the dodge, and careful bots got through the first room with each of them. If you want another order for one class, it is one line in `CLASS_OPENS`.
2. **XP.** Before, no first run reached level 4 before the Captain (17 of 20 were level 3, the rest 2). Now levels 1 to 3 cost 130, 220 and 300 XP (`XP_CURVE.first` in js/data/scaling.js, only with the switch; it was 444, 576, 796). 3,000 shuffled runs: level 2 always in room 1, level 3 in room 2 (92%) or 3, level 4 in room 3 (88%) or 4, always by the elite room, never too late for the Captain. From level 4 on every level costs what it did; a new hero is ahead by about 1,170 XP once (less than one run).
3. **Old saves.** `hero.learned = { v: 1, kept: [...] }`, written once when a save loads with the switch on. Level 4 and up: nothing changes. Under 4: a locked ability with skill points in it stays. In practice the game never let anyone rank an ability before level 4, so an old level 1 to 3 hero does lose the abilities above his level until he gets there (a few minutes).
4. **The bar and the Skills screen.** Padlock, the picture asleep under water, "Level 3" where the key name stands. A locked key does nothing but stir the lock, with a soft sound. The Skills screen has the same lock and "Opens at level 3".
5. **The moment.** Streaks of light in the class's color run from the hero into the slot, it bursts open, a rising sound and a chord, the name big for a second, and "You remember: ..." for 5 to 7 seconds to the right of the bar (over the bar on a phone). It never covers the fight. The slot glows until the ability is used. The ultimate's is bigger. Two at once wait for each other; it also waits for the Bag, a pause, a boss entrance or a dead hero. One small 2D canvas, no shaders, no draw calls.
6. **Tests still work.** A test link without `&lvl=`, `?bossTest` and `?lab` give every ability; `&lvl=1` plays like a new hero.

## Checked
- `node tools/check-unlocks.mjs` (rules, saves, words, pace). Keys in both modes, old saves, `?bossTest`, level 20, Necromancer, small window, phone size, switch off: all right in the browser. `node tools/coop/rules.mjs`: all good.
- Bots, first run from level 1 (8 tries each, before the change / with it), won: careful ranger 7/7, mage 6/5, rogue 8/8, summoner 8/8, warrior 0/1; clumsy, all classes together, 4 of 40 / 0 of 40. `tools/bots/run.mjs` has `--new` and `--old` now, and the bots know about locks.

## Weak
- The first room is harder with one ability (clumsy bots lose about twice as much health there, 1 of 40 died in it), and clumsy bots die in the elite room a little more often. The Keep stays hard, but a real beginner should try it before it goes live.
- The sounds are measured, not heard by a person.
- A new hero's first ability (Q) has no moment of its own, he just has it.
- Not tried: the new Keep map (`&map=new`). Its locked rooms alone should pay enough XP by my count, but nobody has to fight the guards there. Not tried by hand in co-op: a friend doesn't see your light.
- Not measured on a real laptop.

## For the lead
- js/data/newLooks.js: `abilityUnlocks: false,` is in the commit "LEAD: switches". Set it to true after a look. No index.html line is needed (the css loads itself).
- Branch n1-screen: my lines in js/game/hud.js are one import and `learning.update(dt)`; nothing in the old css files. The words place themselves by measuring `#abil .ab`, so another bar size is fine.
- AGENTS.md, new note:
  - **Learning abilities (UNLOCK, switch `abilityUnlocks`):** levels and "You remember" words `js/data/abilityUnlocks.js`, rules `js/abilityUnlocks.js` (`isOpen(hero, slot)`; `hero.learned` in the save), bar and moment `js/hud/learnShow.js` + `css/unlocks.css`, glue `js/game/unlocks.js`. XP for levels 1 to 3: `XP_CURVE.first`. A new ability needs a line in REMEMBER. Test: `?play&lvl=1`. Check: `node tools/check-unlocks.mjs`.
- `tools/check-pass-10.mjs` fails on main too (line 44), not from this.

## Score (mine, not blind)
The moment 8.5, the locked bar 8.5, the Skills screen 8, the pace of the levels 9. A blind second look is still needed.
