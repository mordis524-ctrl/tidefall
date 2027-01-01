# The new Orren (switch `newOrren`, on in the demo since Dec 29, off elsewhere)
The castle's guardian on Halfstorm, level 30, in the owner's Meshy body (Dec 27): a dark royal guard without legs, a real birdcage in his chest with a stolen morning in it, two swords. **No clock anywhere** (Clockmane is the clock). Place, level, health, damage, story and loot are the old ones (js/data/duskGuardian.js). The old Orren stays as he is; js/data/orrenNow.js picks one of the two.
**The owner's test, Dec 29, 10:58 pm: "That fight was absolutely crazy and amazing. Very good job ... that felt fun."** The fight is approved as it is. **On in the demo by his word, Dec 29, 11:24 pm** (`ASKED` in js/data/evershore.js; `&old=newOrren` brings the old one back).
**His wish, not built:** places where more potions can drop, for people who aren't as good at the game. He expects the new class system (better ultimates, healing) to help too. Today nothing drops a potion during this fight. Claude's idea, 8 of 10: one potion each time he changes phase, two per fight. **The owner, Jan 1, 2027, 3:02 pm: nice, but then for EVERY boss fight, for people who aren't great at dodging. Nell heals now, so maybe it isn't needed. Don't build it yet: he decides after playing the demo.**
**To play:** https://mordis524-ctrl.github.io/tidefall/?play&zone=newBellwake&lvl=30&new=nearAll,packHits,lowBlade,nolan,swordHold,softCliffs,newScreens,stillWater,newBellwake,newOrren&noarrival&spot=castle&fps (you stand in front of him, press "Wake him"). Only his body: orren-new-test.html

| What | Where |
|---|---|
| Every number, color and word | js/data/orrenNew.js |
| The inside of the cage: sky, sun, birds, bending bars, light on his armor and on the ground | js/fx/orrenCage.js. `orrenLight` is what the fight and the scenes turn up and down |
| The fight (rules) and what it draws | js/boss/orrenNew.js, js/boss/orrenNewProps.js |
| Entrance and death | js/boss/acts/orrenNew.js |
| Sounds, made in code | js/audio/orrenNewSounds.js |
| Name with a cage for an O, helmet on his health bar | js/boss/nameArt.js (`cage`), js/data/bossBarDusk.js |
| Body, cage, swords, bones, 21 clips | tools/atelier/orren_new/: `RAW=<orren_body.glb> python3 build.py`. Raw model: branch `originals`, bosses/orren/ |

**Moves:** plain blows (long sword from either side, broad sword late) · Last Light (Q: stab down a lane, then he drags the light to one side; the hand he stabs with tells which) · Forty Stolen Songs (W) · No Way Past (E: the shadow of his cage lies on the court, bars come up where it is dark, then where it was light) · Turned Away (from 66%: too close for too long, he spins and throws you out) · Stolen Morning (R, from 33%: night, stand in the pool of light, it moves 8 times) · the same evening, again. Free hits: his cage swings open.
**The bars bend with every phase.** His head jerks like a bird's and follows you.

**Checks:** `node tools/open/orrenfight.mjs <folder> wake god ai:off phase:2 move:E run:40 shot:e` (steps are explained at its top, LATE=1 names programs built too late), `node tools/open/orrennew.mjs` = his body without the game.
**Measured:** 10 to 15 more draw calls than the old Orren, "built too late" 4 as before, plus the same two in his fight as with the old one. Real FPS: only the owner can see it.
**Good to know**
- js/openCamera put the camera back behind the hero in the middle of every boss scene on Halfstorm. js/game/start.js gives the scene the last word, only with this switch. The old Orren still has that fault.
- **Words:** the owner said yes to the five new lines (Dec 29, 10:58 pm), `SAID` in js/data/orrenNew.js is true. On Halfstorm the two lines while he sleeps come once each when you walk up to him, 5 seconds, and "Fight him again" once he is beaten (js/land/newvale/index.js). "You dodged all of it!" stays 4 seconds.
- Not built: his level locking in at 2 above the hero after the first real fight (story document, Dec 27).
- tools/bots/bot.js knows only the old fight. Two players: every blow goes through share() as before, not played by two.
