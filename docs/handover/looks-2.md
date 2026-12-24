# The second looks pass (branch `looks-pass-2`, Dec 24, 8 to 9 am)
The owner's go: Dec 24, 7:50 am: five fixes for the demo, the ones that score better go live, and "switch the warrior on".

| What | Switch | Where |
|---|---|---|
| The new Warrior is on for everybody | `newWarrior` | js/data/newLooks.js |
| Ground stays sharp up close: the finds, the first camp, the Bosun's yard. **For the Vale and Lookout Hill the ground chat's `closeGround` won (live 8:12 am by the owner's word); this pass had built the same idea at the same time and took its own out there** | `fineGround` | js/graphics/fineGround.js, numbers js/data/fineGround.js |
| Shadows without crossed stripes, on High and Low, in every painted zone | `softShade` | js/graphics/softShade.js (changes three.js's own shadow text before anything is built) |
| Demo talks: closer, the camera swings around what stands in front of a face, nobody stops under a paper lantern, less mist on the hill | `closeTalks` | js/demo/talkView.js; `view`, `sight`, `low` in js/quests/world.js |
| Lookout Hill: less haze, the dark line across the valley gone, moss and flowers instead of bare rock, the sea runs on to the horizon | (demo) | js/demo/places/farVale.js, high.js |
| Enemies walk around each other instead of piling up. Bellwake ONLY | `spreadOut` | js/game/spread.js, numbers js/data/spread.js |
| Bigger burst with shards where a blow lands | `bigHits` | js/fx/contactBurst.js, sizes in js/data/hitFeel.js |
| The first camp (tablecloth tent, stew over the fire, candlesticks) and both campfires | (demo) | js/demo/campfire.js, js/demo/scenery.js |

- In talks `composer.closeUp` is on (js/demo/index.js): no dark ghost edges around benches and people.
- Breeze petals fade out right in front of the camera (js/bellwake/breeze.js), in the normal game too.
- To see the old look: `&old=fineGround,softShade,closeTalks,spreadOut,bigHits,newWarrior`.

## Scores
The pictures were taken with this pass's own ground in the Vale, before `closeGround` was merged in.
One blind judge, old and new shuffled, 8 scenes: the new one better in 7, average 6.1 -> 7.1. First camp 5.5 -> 7.5, talk on the hill 5.5 -> 7.5, talk in town 4.5 -> 7, lookout 7.5 -> 8, landing 6.5 -> 7, road 6 -> 6.5, fight 6.5 -> 7. The party 6.5 -> 6, only because the test jumped there before the ground had loaded (an empty corner); the judge gave 7 without it. **8 on average is not reached.** The new Warrior is in all the new pictures and helps the score.

## Checked
The demo's story up to the Keep's door, the co-op rules and the demo's co-op rules (all good), every zone on High and Low, talking to Hattie from eight sides, a walk through Bellwake for hiccups (as before).
Bots in the Vale: 8.2% health lost per camp before, 8.0% now. In the Keep's elite room bots died faster with `spreadOut` (small sample), so it is off there.
**Not checked:** real frame rate (the ground looks at three pictures more per dot, the shadow at fewer in most places), motion by eye, Redmoon.
