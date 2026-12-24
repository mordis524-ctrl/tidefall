# Side chat A, The Tollkeeper, last pass (Dec 23, night)
Branch `n6-toll`, from main. State: done, waits for a blind score of docs/handover/side-A/t01.jpg to t10.jpg (all from the game camera; steps in ten.txt).
Test: `?bossTest=tollkeeper&cls=warrior&lvl=3` (also ranger, mage).

## Done
1. **The bell never bends.** It is the clean bell of phase 1 in every phase, and pieces of it are missing: the crack is wide open, one bite out of the rim in phase 2, a second one and a longer crack in phase 3. Raw bronze and a dark line along the broken edge, a flame of sea light inside, shafts of light out of the holes. No new model: the holes are cut in the shader. Where and how big: `TOLL_BITES` in js/data/tollkeeper.js. Code: `BREAK`, `dressInk` in js/fx/tollSkin.js, `rays` and `heart` in js/boss/tollWounds.js.
2. **Eleven Bells comes to the hero.** The places used to be picked 1.1 s before the first one lit up, and near a wall the whole pattern was pushed back into the room. Now they come in two lots, each picked .06 s before its first light, around the hero where he stands then. A place in a wall or on a column is given up for the nearest free one, so in a corner all of them crowd around him, and one of the inner three always lies on him (`placeBells` in js/boss/tollkeeper.js). Waiting marks have a full rim and a clear bell. In front of a column the circle is drawn once more over the stone, only there.
3. **He answers a hero who stays far away** (`TOLL_KIT.far`): over 7.3 m for .3 s he walks 1.9 times as fast, slams from up to 12.5 m (that brings him close) with two rings that run 14 m, throws the chain sooner and a second time if it missed, and rests less. Way out: come near, or stand on a toll stone (the rings don't reach up there).
4. **Heavy wind-ups.** Clapper Slam 1.5 s instead of 1.12 (radius 3.2, damage 46), light gathers in the raised club, the sky darkens, the floor trembles twice, a harder shake. Toll 1.75 s instead of 1.34. Plain blows, chain and pauses as before.

## Bots (`good`, level 3, rare weapon, 5 potions)
Final numbers, 16 fights per class on fresh seeds 301 to 304: **Warrior 8 (162 to 204 s), Ranger 9 (102 to 132 s), Mage 10 (137 to 165 s).** The version just before (46 damage was 42): 10, 6, 11 on seeds 201 to 204. Main on seeds 111, 112: 1, 7, 3 of 8.
Co-op: rules.mjs and scenes.mjs with `--boss tollkeeper` all good (before the last change of three damage numbers).
No new shader is built in Q, W, R or at a phase change, compared with main in the same run. Draw calls: phase 3 standing 383 to 420 (main 418 to 422), Eleven Bells 514 to 528 where main has 514 to 523.

## Weak
- He is now beaten in about two tries by every class. The old measure was three to six. If the owner finds him too easy: raise `Q.damage` and `melee.damage` a little, all classes move together.
- The Ranger still wins fastest, he simply shoots harder. He just gets hurt more now.
- The bot can't use the toll stones against the two rings, a player can. So a clever Ranger does better than the bot.
- Eleven Bells: the circles overlap when the hero runs between the two lots. The order is still readable, the picture is busier.
- In his death scene the bell is dark inside until it breaks open (the light parts are switched off as soon as he dies).
- Not touched from the polish list: whites in the water's foam, smeared shoulder and hands.
- Not tested: looks.mjs, a full co-op fight, a real graphics card, a phone.

## Lines for the lead
- js/data/coop.js: `build: 14` is already on this branch (new messages `gather`, `bells`, `slam`, `hurl`). Keep the highest number when merging.
- js/models.js: one import and one call (`dressInk`), already on this branch.
- docs/POLISH_LIST.md, his row: bell and Eleven Bells done, left are foam, shoulder and hands.
- AGENTS.md, his line, add: "The holes in his bell are cut in the shader (`TOLL_BITES`), never bend the bell bones in a fight. His answer to far heroes is `TOLL_KIT.far`."
- No switch needed, he is still only behind his test link.

## My own score (not blind)
Bell and phases 8.6, Eleven Bells 8.3, Clapper Slam 8.5, the fight 8.4. All in all 8.4.
