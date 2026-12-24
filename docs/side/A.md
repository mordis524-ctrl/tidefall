# A. The Tollkeeper, last pass
Branch `n6-toll` (new, from main). Files: js/boss/tollkeeper.js, tollWounds.js, tollProps.js, js/fx/toll*.js, js/data/tollkeeper.js, tools/atelier/tollkeeper. Notes: docs/handover/job10.md, his row in docs/POLISH_LIST.md. Test: `?bossTest=tollkeeper&cls=warrior&lvl=3`.
1. **His bell in phases 2 and 3 looks like an animal's snout.** Keep the clean bell of phase 1 in every phase. Break it by widening the crack, taking out one or two chunks at the rim, and letting light pour out. Never bend or stretch the bell.
2. **Eleven Bells** (scored 7.7): the waiting marks brighter and whole over stones and columns. The owner also saw it come up AWAY from the fight: the circles must cover the place where the hero is, wherever the two fight in the room.
3. **The Ranger beats him far too easily** (15 of 16 bot fights in 110 to 130 s). Make him answer a hero who stays far away: he closes in, drags more often, sends the wave further. Don't make him harder for the Warrior (5 of 16) and the Mage (8 of 16). Goal: no class more than twice as successful as another. Bots: see job10.md. Fresh seeds for the last numbers.
4. How the owner wants bosses: the few huge attacks have a big, heavy wind-up, an "oh no" moment, you must move; less standing still and trading hits. The fight keeps its speed otherwise. His entrance is done, leave it.
5. Ten plain pictures (t01.jpg...) from the game camera for a blind scorer, in docs/handover/side-A/ as small JPGs.
`COOP.build`: 14, only if messages change. Co-op checks: tools/coop/rules.mjs and scenes.mjs with `--boss tollkeeper`.
