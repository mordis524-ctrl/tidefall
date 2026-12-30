# The Drowned Captain's crew (switch `villageRaid`, off)
Every night he sets a table for thirty and nobody eats, so they walk out of the sea and take food and people. Victims too: threatening, never funny, never pure evil. ChatGPT's four sculpts from the owner's picture (branch `originals`, folder raiders).

| Who | How he fights | When he is open |
|---|---|---|
| **Table Boy** `tableBoy` | Low circles around you, coils up, darts in with the fork along a short lane, jumps back | While he holds the end of the dart |
| **Cook** `cook` | Gets in your way (`e.guards`), his front takes 80%, swings the cleaver once around in front of him | From behind, and right after the swing |
| **Harpooner** `harpooner` | Stays back, throws the harpoon. It really flies, whoever is in its way is hit when it gets there | 2.5 seconds, while she pulls it home by its rope: every hit x1.6. A hit breaks it off |
| **Hauler** `hauler` | Slow, hardly gives way. Both fists over his head, then the ground jumps | 1.5 seconds after the slam: x1.45 |

- **Numbers, moves, bodies:** js/data/raiders.js. **Brains:** js/land/foes/raiderBrains.js. **The harpoon and its rope:** js/land/foes/harpoon.js (three, made behind the loading screen). How they announce a blow: js/data/blows.js.
- **Models:** assets/models/blender/crew/, made again with `python3 tools/atelier/raiders/raiders.py <originals/raiders> <out>` (look.py the paint, head.py her face and hair, moves.py new clips), then `LESS=.4 ERROR=.005 node tools/land/foePack.mjs` (Harpooner: `ERROR=.0007`, or her eyes go).
- **The Hauler has a second body since Dec 29** (switch `newHauler`, on; the first one: `&old=newHauler`): ChatGPT's `raiders/Hauler_v2.glb` on `originals`, crew/hauler2.glb. `tools/atelier/raiders/hauler2.py` gives him 42 bones (ten fingers, four coat tails, shoulders) and carries over all clips of the first body, so **keep crew/hauler.glb, his moves come from there.** The slam goes down to the ground now. His smaller hands are the owner's choice. New clips for him: make them for the first body (moves.py), then run hauler2.py again.
- **Table Boy, Cook and Harpooner have second bodies since Dec 30** (switch `newCrew`, on, his yes; the first ones: `&old=newCrew`): ChatGPT's `raiders/<Name>_v2.glb` on `originals`, crew/tableboy2.glb, cook2.glb, harpooner2.glb. Made again: `python3 tools/atelier/raiders/crew2.py <TableBoy|Cook|Harpooner> <Name_v2.glb> assets/models/blender/crew/<name>.glb <out.glb>`, then `node tools/land/foePack.mjs <out.glb> assets/models/blender/crew/<name>2.glb` **without** LESS (every part has its own budget in crew2.py, a second shrinking eats the eyes). Hands that hold something are closed in the mesh. **Harpoon, Sack and Neck stay objects of their own:** the harpoon flies, and the raid doesn't finish loading without a mesh called Sack (he drops it when he leaves). Test: `SWITCH=newCrew node tools/open/valeraid.mjs 1 .75 6`.
- **Walking:** the clips were made the wrong way round and are played backward, as fast as he really walks (`steps` in raiders.js). In water deeper than a hand he wades, on sand he walks.
- **New clips:** wade (out of the water, the head jerks up once a round), leave, caught, haul, pull, guard, and new attacks for all but her throw.
- **For a story:** `e.orders = { to, speed, pose, done }` moves one, `e.staged = e.away = true` takes him out of the game completely, `caughtBy(W, e, seconds)` puts him under a net.

## In the Drowned Keep (switch `keepCrew`, on in the demo since Dec 29)
All sailors, skeletons, gunners and crabs of the new Keep are replaced, both bosses stay. **To see it:** `?play&zone=drownedKeep&lvl=6&new=nearAll,packHits,lowBlade,keepDress,keepCrew` (`&room=1` to `10` starts further in).
- **Who waits where, and how strong:** `CREW` in js/data/dungeons/newKeep.js. `halls` = the waves (Toll Gate boys and a Cook, Drying Room boys between the coats, Lock Cooks in front of Harpooners, at the bottom the Hauler), `share` = their part of the health, damage and XP they have on the beach, because here they come in crowds.
- **How:** js/runs/deep/crew.js gives the Keep the creature system of the lands (js/land/foes/foes.js, `land: 'keepCrew'`). The game asks `G.vale?.foes || G.crew`. Another dungeon needs the same two things: `createCrew(game, vale)` and waves with their names.
- No rares among them (`noRare`), elites yes.
