# The small demo: only the Drowned Keep (switch `keepDemo`)
The owner, Jan 2, 2027, 9:07 to 9:12 am: no characters, no story, just the Keep with its two bosses, for testers that same evening.

**For players:** https://mordis524-ctrl.github.io/tidefall/keep/ (the separate copy, no password). **For us, in the game as it is today:** https://mordis524-ctrl.github.io/tidefall/?keepdemo (password as always).

| What | Where |
|---|---|
| Every word and number, what is left out (`OFF`), who waits in the halls, the secrets' chests, how strong the bosses' swords are (`gifts`), the two links on the last page | js/data/keepDemo.js |
| The address `?keepdemo` is written out to `?keepdemo&evershore&play&zone=drownedKeep&lvl=6` before anybody reads it | the first script in index.html |
| It stands on the switches of the big demo (`IN`, `ASKED`), minus `OFF`, so new looks come along by themselves when the copy is made again | js/data/newLooks.js, search KEEPDEMO |
| The hero: level 6, all abilities, 3 potions, the sword Levy. Where he left off is kept in this browser only (`tf_keepdemo_v1`) | js/keepDemo/hero.js |
| The card with the controls, the thank-you | js/keepDemo/pages.js |
| The flames that show the way (the ways of the dungeon itself, so a changed map needs nothing) | js/keepDemo/lights.js |
| The line on top, potions when a boss's fight changes, saving, the end 14 s after the Tollkeeper | js/keepDemo/index.js |

**Out:** people, quests, souls, memories, pets, eggs, map, coins, skill page, looks, ordinary weapons. **Swords:** the Captain always gives The Carving Knife (34 damage, the first one has 9), the crypt under the altar Struck Twice, the Tollkeeper Unpaid Toll. In the big game his rule stays: no better sword than Tess's before the Tollkeeper.

**Make the copy again** (folder `keep/`, never change it by hand, leave it out of searches): the three steps at the top of tools/keepDemo/copy.mjs. **Checks:** `node tools/keepDemo/after.mjs`, `Q='?keepdemo&nocard&seed=11' node tools/deep/walk.mjs main` and `side`. One at a time: three browsers at once are too much memory.

**Open:** the address of the game's Facebook page (`facebook`, empty = no button). The form "After You Play" still says Tidefall and asks about a story.
