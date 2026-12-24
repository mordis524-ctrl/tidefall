# B. The Lighthouse Crab
Branch `job19-crab` (exists; merge main first, one known conflict in js/game/bossScene.js, keep both sides). Brief: tools/lead/job19-brief.md, job 19 in docs/TONIGHT.md, recipe at the end of docs/handover/job10.md. Test: `?bossTest=lighthouseCrab`. A secret boss in plain sight: a broken old lighthouse until he wakes. The owner loves his body: don't change it.
He runs, second round of looks. In this order:
1. Merge main, read the whole diff with fresh eyes, fix bugs, push.
2. Entrance: js/data/bossEntrances.js has a speed track per boss now (`pace`, `again`, lasts()). Give him his: slow, creepy build-up ("wait, is that lighthouse MOVING?"), full speed on every blow, his name about 3 s on screen, 8 to 9.5 s in all.
3. How the owner wants bosses: the few huge attacks have a big, heavy wind-up, an "oh no" moment, you must move; less standing still and trading hits.
4. Bots for all classes as in job10.md: 3 to 6 tries, a win takes 2 to 3 minutes, no class more than twice as successful as another.
5. Co-op: rules.mjs, looks.mjs, scenes.mjs with `--boss lighthouseCrab`, one real two-player fight. `COOP.build` 15 if messages change.
6. Handover note docs/handover/job19.md, twelve plain pictures for a blind scorer.
