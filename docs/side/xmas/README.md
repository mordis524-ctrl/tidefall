# The demo for Dec 25: five windows, one game
**Changed at 8:41 am: the demo starts with the class cards, the beach is not part of it. Windows 1 (Minnow) and 2 (crab) are not needed now.** Window 3 (Keep) was done by the lead. Window 4 is mostly done by the looks chat; Bellwake is not a worry for the demo (owner, 8:41 am). The lead builds Applebell and the Keep for two (`coopTown`).

The owner's go: Dec 24, 7:58 am. The goal: tonight at 5 pm (Central) he plays one path: New Hero, the beach, Wendell's boat, Applebell, Bellwake, the Drowned Keep, the closing page.

| Window | Branch | Brief | Files it owns |
|---|---|---|---|
| Lead | `xmas-demo` | joins the opening to the demo, reviews, merges to `main` | newLooks.js, save.js, travel.js, boat.js, js/island/boatTrip.js, js/game/boot.js, js/game/start.js, js/demo/index.js, `play()` and `keep()` in js/opening/index.js, AGENTS.md, HANDOFF.md, TEST_LINKS.md |
| 1 Minnow | `xmas/minnow` | [1-minnow.md](1-minnow.md) | Minnow, the camera and the scenes `waking`, `wreck`, `goodbye`, `chat` in js/opening/index.js; `MINNOW` in js/data/opening.js; the beach fire |
| 2 Crab | `xmas/crab` | [2-crab.md](2-crab.md) | js/opening/crab.js, js/opening/pool.js; `mirror`, `fight`, `slam`, `fightCam` in js/opening/index.js; `PLACES.pool` and `PLACES.crab` |
| 3 Keep | `xmas/keep` | [3-keep.md](3-keep.md) | the Drowned Keep, its enemies and the Captain, js/demo/keep.js, js/demo/coop.js, assets/models/light |
| 4 Vale | `xmas/vale` | [4-vale.md](4-vale.md) | the rest of js/demo/ and js/data/demo/, tools/demo/ |

## Rules for all five
1. Cut your branch from the newest `origin/xmas-demo`. Push only your own branch. The lead merges.
2. **Commit and push every 20 minutes,** also unfinished work: the weekly usage may run out before 9 am and comes back at 9. After "continue": fetch, read your handover note, carry on.
3. You may use up to 2 helper agents (the owner's word) for blind scores or a separable part. Never two on the same file.
4. A file you don't own: leave it. If you must, one small line with a tag, and say so in your note. What the lead has to add goes under "For the lead" in your note.
5. AGENTS.md, docs/ONE_WORLD.md and docs/LOOK_STANDARD.md hold. Goal 9, over 8 is good. Two tries on a look, then write down what is weak and go on. Honest scores.
6. The normal game stays as it is: everything sits behind `opening` or `demo`. No look is taken out.
7. Not today: Redmoon, Ice Caverns, Ember Depths, new bosses, gray maps, the opening movie, pet battles. Nothing hints at Vesperlock.
8. This repo is public: no story secrets, no passwords or keys. Never "ferry". No paid services, no Meshy or ElevenLabs credits.
9. Another chat works on Bellwake's ground (`claude/ground-close`). Leave the ground to it.
10. Test tools: `bash tools/lead/setup.sh` once, then its `export` line. No graphics card here: say what you could not check (real speed, sound, fun).
11. Finished by 3 pm Central: your branch pushed, your note `docs/handover/xmas-<name>.md` true (done, checked, not checked, weak, for the lead).
