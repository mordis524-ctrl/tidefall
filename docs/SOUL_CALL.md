# Nell joins, and comes when he calls (switch `nellCall`, ON since Dec 31, 6:01 pm, his yes)

His go: Dec 31, 2:56 pm. **Play:** `?evershore`, New Hero. All links: docs/TEST_LINKS.md, top. Without her: `&old=nellCall`, then nothing of it loads.
**His second test, Dec 31, 6:01 pm:** the big wave hits hard enough, he sees what is ready, he hears the bells, "seems like a success for me".

**In one sentence:** Nell sits on her old upside-down rowboat beside the road to Hoist, he is the first one who sees her, she goes along with him, and in a fight she comes out of nowhere, does one big thing and is gone.

## How it plays
- **The first line in the corner of Halfstorm leads to her** (step `nell` in js/evershore/quests.js). A soul flame in her color floats over her head. Whoever walks past her can come back any time.
- **In a boss's scenes nothing of hers stays (Dec 31, 9 pm):** the owner saw the gold circles in a death scene. The ring said `visibility:visible`, which beats a hidden button: it says `inherit` now (css/readyRing.css). Her panel (`.ncBox`) hides wherever the rest of the fight screen hides, list in css/nellCall.css. Check: `[WHO=tollkeeper] node tools/screens/sceneClean.mjs`.
- **The talk:** the owner's five lines and his pop-up, letter for letter (js/data/nellCall.js `SCENE`, `POPUP`). The second page of the pop-up (which button does what), the line in the corner and the line in the journal are Claude's, he hasn't read them yet.
- **Everybody is Nolan now** in the demo with this switch: no name, no character maker (his word, Dec 30). He says "I'm Nolan".
- She gets up, turns into light and flies to him. Then she is on the soul board, left side.

## In a fight
| | Controller | Keyboard | What |
|---|---|---|---|
| Healing Wave | left on the cross | 3 | she sweeps her oar at his side, a green wave, 15%, every 20 s. When he is full she keeps it. **Once in a fight she comes by herself,** when he is under 30% |
| Tidal Surge | L1 | 4 | her flame must be full. He lifts his sword, she runs past his shoulder and stops in front of him, it goes quiet, the sea runs. Nothing hits him meanwhile. Then his sword is soaked for 6 s and every third hit throws a small wave |
| Splash | | | his third hit throws small enemies up where they stand |
- **The big wave lands (his test, Dec 31: it has to hit harder):** at the first enemy the fight stands still for .12 s, a deep boom, stronger shake and rumble, a crown and a column of water on everybody. Numbers: `SURGE.land` in js/data/nellCall.js. Damage unchanged. **The camera never stops:** js/game/start.js runs the fight on `w` and the picture on `dt`, `feelHit(..., false)` doesn't hold the picture.
- **Ready = a bright gold outline** (js/ui/readyRing.js, css/readyRing.css) on her two powers and on Nolan's Q W E R: flashes once, pulses until used. The next soul uses the same one. Only with this switch.
- **Her flame is full:** two clear bells (`nellSfx('full')`).
- **Where the big wave goes (the owner, Dec 31, 7:48 pm):** where Nolan faces, or at the locked enemy, never where the camera looks. She comes from behind him, runs past his shoulder, stops just in front and faces the same way, half a step to the side so his body doesn't hide her. Numbers: `behind`, `past`, `ahead`, `aside`, `rush`, `throws` in `SURGE`.
- L1 and left on the cross were free, **no old button moved.** Settings, "Your buttons" has both. L1 was kept for the butterfly.
- Her flame fills from his hits, abilities and late dodges (`FILL`): about 40 hits, two to three camps. It stays full through doors.
- **She never fights alone, nobody can hit her, and enemies never go for her.** Her damage counts as his, never crits, sets no stones off.
- **Percent = of a normal sword hit** (st.dmg, his basic attack), from js/data/soulBoard.js. Never write such a number twice.
- **All of her upgrades work,** the third row too: `powersOf` in js/nellCall/rules.js. Check: `node tools/souls/call-rules.mjs`.

## Files
js/data/nellCall.js: places, words, seconds, meters, buttons. js/nellCall/: index.js (when), rules.js (pure), spirit.js (her body on hills), water.js (waves and hits), hud.js, popup.js, flame.js, meet.js (the boat, the talk). css/nellCall.css.
- **On hills:** her body, oar and cape stand in one group the lift leaves alone (`userData.tfLand`), at true heights. The waves hang in one group in the middle of the scene, so js/land/lift.js lays every corner on its own ground.
- **Everywhere he fights:** Halfstorm, the attack, the Keep. Not in Hoist and not on his island.
- `O.fight.pop(enemy, high, seconds)` (js/openCamera/fight.js) throws somebody up. `G.nell.guard`, `.more`, `.safe` in js/game/combat.js.
- Sitting is new in js/soulDemo/soulBody.js (`sit`, `seat`): only her legs are folded, the rest moves as in her idle.

## The next soul
Everything is Nell's for now. Shared already: the flame over a head, the pop-up, the meter. When the second one comes: one entry each for powers, buttons on R1 and another cross, and the fused ultimate (`fusionOf` in js/soulBoard/rules.js).

## The old souls are gone (switch `noOldSouls`, ON, his yes, Dec 31)
No soul orbs, no boss tokens, no bonus from an altar. What a hero owned stays in his save. Back: `&old=noOldSouls`.

## Lines when he presses too early (his yes, Dec 31, 7:25 pm: all four, in the game, not recorded)
One of them at random, never the same twice in a row (`SAYS.wait`).
1. Not yet!
2. Hang on, I'm not ready!
3. Give me a second!
4. I need a little more time!

## Not done
Voices (her five lines, "Get behind me!", "Not yet!", the pop-up). More memories than the three in the Keep. Minnow running ahead (she isn't in the demo). The second soul and fused ultimates.
