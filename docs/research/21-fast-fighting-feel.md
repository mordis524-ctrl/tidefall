# 21. Fast fighting that feels good (Dec 25, 2026)

I read guides and articles, I played nothing. **Every number under "What to change" is my own guess to start from,** unless it says "today".

## The short answer
1. **Why he likely feels clunky:** he goes from standing to full speed in one picture, never walks, doesn't lean into turns, and can dodge only every 3 seconds.
2. **Your buttons:** R2 attack **8**, X for everything you touch **9**, three abilities on Square, Triangle, Circle **9**, R1 ultimate **8**, potion on the d-pad **7**.
3. **No jump button 8. No heavy attack, just 3 hits 9.**
4. **Double tap to dash:** on a stick **4**, on a keyboard **7** as an extra. A real dodge button **10**.
5. **Camera farther back 9. A practice dummy 10.**

## How other games do it
| Game | Dodge | Jump | Heavy | Skills |
|---|---|---|---|---|
| Black Myth: Wukong | Circle | X | Triangle | hold R2 + a button |
| Kingdoms of Amalur* | Circle | none listed | no, a second weapon | hold R2 |
| Sword Art Online: Lycoris | X in a fight | X outside a fight | none listed | R1 opens them |
| Monster Hunter Wilds | X | none listed | a second and a special attack | part of the weapon |
| Ys X | L1 | Circle | none listed | hold R1 |
| Zenless Zone Zero | X | none listed | no, a special | Triangle, ultimate R2 |

*From the Xbox layout, translated by me.

**What this tells us**
- All six have a dodge **button**. None of these guides lists a double tap.
- In Wilds and Zenless, X does two jobs: dodge, and talk or touch.
- Your layout is simpler than most, because you only have three abilities. Good.

## Your questions
**Double tap on a stick?** It can work, but the stick has to go out, back and out again. That is slow, and it can happen by accident: in one Age of Conan thread a player kept dodging without wanting to. Others there liked double tap.

**Do we need the jump?** Not for fighting. Three of the six guides list none.
- **Leaving it out saves:** a button, and the work for every roof and rock.
- **It costs:** jump attacks, which you liked. Flying enemies would have to come down, or an ability has to reach them.
- **My advice:** take it off the buttons, keep the code. Later he can hop by himself at marked edges.

**Heavy attack?** No. Your third hit is the heavy one. Big slow blows can be abilities.

**R2 to attack?** Good for holding, and your thumb stays free. A trigger is slower to tap than a button, so it must react early (number 7).

**Potion on the d-pad?** Your left thumb has to leave the stick, so you stop running for a moment. Amalur does it too.

## What to change in ours
1. **A dodge that is always there.** X dodges when enemies are within 8 m. Otherwise X talks, opens and picks up. L1 always dodges. Keyboard: Shift and Space, plus double tap on W A S D within 0.25 s, which can be switched off. Rest between dodges: **0.5 s instead of 3 s**; after two in a row, 1.2 s. Length stays 0.3 s and 4.8 m.
2. **Weight when he starts and stops.** Full speed (6.5 m a second) after **0.12 s**, standing after **0.10 s**. Turning right around: down to half speed for 0.12 s, one foot planted. The first step still comes at once.
3. **Walk and run.** Stick pushed less than 60%: walk at 2.2 m a second. More: run. Out of a fight, after 1 s of running, he speeds up to 8 by himself. No sprint button. His feet must match his speed, or he slides.
4. **A body that leans.** Up to **8 degrees** into a turn, 5 forward when he starts, 3 back when he stops.
5. **Camera: 8 m instead of 6.5.** In a fight it goes to 9.2 by itself, slowly. The width of view stays at 55 degrees, ours is wide already. The stick click goes 8, 10.5, 5.5.
6. **Free sooner after a hit.** Today he moves at 42% until the swing is over. Give his legs back **0.10 s after the blade lands**, 0.18 s after the third. In a God of War example, the next attack may start one picture after the blade is done.
7. **R2 reacts at 25% of the way down** instead of 50%, and is ready again below 15%.
8. **Hits you can feel.** Stop for 0.04 s on hits one and two, **0.09 s on the third** (today about 0.035 and 0.07). Only hero and enemy stop, never the camera. Small enemies always flinch. Big ones only on the third.
9. **Dummy yard.** One dummy that stands still, one that hits back every 3 s, a group of three.
10. **Then the new hero model.** Do 2 to 4 first, or a prettier hero will still feel stiff. He needs moves for start, stop, turn, walk, run and dodge.

**Leave as it is:** three hits in 1.5 s, the step toward the enemy, remembered button presses, soft aim, a dodge that breaks off any swing.

**For the builder:** the code moves him, the animation follows. One animation guide says: limit him only while he starts, stops or turns, so the player gets control back soon.

## Not confirmed
- Exact camera distances, stops, leans and hit stops of these games. I found no numbers.
- The buttons of Stellar Blade and Phantasy Star Online 2, and how Xenoblade moves its bodies.

## Sources
- Buttons: [Wukong](https://game8.co/games/Black-Myth-Wukong/archives/468458) · [Amalur](https://www.magicgameworld.com/?p=46257) · [Lycoris](https://www.magicgameworld.com/sword-art-online-alicization-lycoris-ps4-controls-guide/) · [Wilds](https://primagames.com/tips/monster-hunter-wilds-complete-controls-pc-controller) · [Ys X](https://samurai-gamers.com/ys-x-nordics/game-controls-62/) · [Zenless](https://primagames.com/tips/zenless-zone-zero-complete-controls-for-pc-controller)
- [Double tap, Age of Conan forum](https://forums.funcom.com/t/using-controller-analog-stick-randomly-triggers-dodge-animation/53475)
- [God of War, breaking off attacks](https://www.gamedeveloper.com/pc/combat-canceled-i-god-of-war-i-action-game-design)
- [Animation that answers the hand](https://sites.google.com/view/realtime-animation-tips/tutorials/animation-tactile-response)
- [Avowed: every weapon has its own hit stop](https://pcgamer.com/games/rpg/if-youve-been-worried-about-avowed-not-looking-punchy-enough-obsidians-combat-designer-has-a-hitstop-animation-superpower-that-might-reassure-you)
- Ours: js/data/openCombat.js, openCamera.js, abilities.js (`CD.S`), controller.js (`PRESSED`), js/game/heroUpdate.js, js/controls/moveKeys.js
