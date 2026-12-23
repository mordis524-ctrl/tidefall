# 2. Bosses that are hard, fair and look devastating

Research chat, Dec 22 2026. Advice only. Boss facts come from js/data/bossKits.js, js/boss/*.js, js/data/scaling.js and the bot numbers in HANDOFF.md. Scores are from the code, not from watching the fights.

> **Update, same night:** after this was written, the owner decided that the Captain, Ice Giant and Forge Tyrant become halfway mini-bosses, each dungeon gets a new final boss (The Tollkeeper, The Hush, The Unfinished), and there are three difficulties (docs/NEXT_PLAN.md). Read this file that way: the big entrances, the 35 to 45% hits and the 90 seconds are now for a **mini-boss on Normal: shorter entrance (2 s) and about 60 seconds**. The rules, sounds and move fixes stay. The full 4.5-second entrance goes to the final bosses, whose fights should last 2 to 3 minutes. Dungeon order and boss set-up: topic 13.

## The short answer
1. **Our bosses are readable but too gentle.** At the dungeon's own level, an ultimate takes only about 8 to 14% of a Warrior's health, so you can ignore the warning and drink.
2. Make big moves hurt (35 to 45%), make fights last about 90 seconds instead of 35, and add strings of two or three hits with real openings after.
3. **Every boss needs one entrance only he could do**, 4.5 seconds the first time, 1.5 after, any key skips.
4. Nothing may hurt you without a warning. **Today the plain melee hit does** (the first one lands the moment you are in reach).
5. Big sound needs recorded layers, not only code. ElevenLabs Starter at $6 for one month covers all of it.

## How hard are they really?
Worked out from the kits, for a Warrior at each boss's own level (Captain 3, Ice Giant 10, Forge Tyrant 17), no gear:

| Boss | Plain hit | Biggest normal move | Ultimate |
|---|---|---|---|
| Drowned Captain | 9% | Tide Surge 16% | 14% per cannonball |
| Ice Giant | 8% | Hammer Slam 15%, 21% in phase 3 | 12% plus a 2 s freeze |
| Forge Tyrant | 7% | Flame Sweep 11%, 15% in phase 3 | 8% per lava touch |

The later the boss, the softer he hits. The bots finished each fight in 35 to 37 seconds (HANDOFF.md, "tougher bosses"), so most players see each ultimate once or twice.

**Targets I suggest (opinion, tune by playing):** plain hit 10 to 12%, normal move 20 to 25%, big move 35 to 45%, never a one-hit kill from full health. Fight length 80 to 100 seconds on Normal at the right level.

## Ideas
| Idea | From | Score | Cost |
|---|---|---|---|
| Damage that matches how scary a move looks | [Readability in ARPGs](https://www.gamedeveloper.com/game-platforms/designing-for-difficulty-readability-in-arpgs) | 9.5 | Small |
| Entrance: one act only he does, then his name | Souls games, owner's wish | 9.5 | Medium |
| Two and three hit strings from phase 2, with a clear end | Same article: chain what the player already learned | 9 | Medium |
| Every warning gets the same answer everywhere | Same article: same look, same outcome | 9 | Small |
| Recorded, layered boss sounds with echo | [Creature sound guide](https://violetrecording.com/how-to-design-a-creature-sound/) | 9.5 | Medium |
| Music dips when he winds up a big move | Common mixing trick, opinion | 8.5 | Small |
| Hints shown twice per hero, then never again | Opinion | 8.5 | Small |
| Survive one killing blow at 1 health, once per fight | Same article, about Elden Ring | 8 | Small |
| Speed him up only after you know the moves | Same article | 8 | Small, `cooldownScale` exists |
| Second boss joins later in the game | Same article | 7 | Big |

## Rules for hard but fair (for our camera)
1. Every attack has three parts: wind-up, hit, recovery. Dark Souls 3 attacks break down the same way. ([Anatomy of an enemy attack](https://www.gamedeveloper.com/game-platforms/anatomy-of-an-enemy-attack-in-dark-souls-3)) Small moves warn 0.6 to 0.8 s, big ones 1.0 to 1.4 s.
2. Late in the fight, make strings harder, **not** the warnings shorter.
3. Don't fake delays just to trick people. Elden Ring players complain most about long delays followed by a swing too fast to react to. ([Steam discussion](https://steamcommunity.com/app/1245620/discussions/0/3719440044270966891))
4. Nothing hits from off screen. If it starts there, its warning starts on screen.
5. A miss by him is your turn. After each string, 1 to 1.5 s where he can't act.
6. One color for "get out" and one **sign** for "stand here". Today safe spots are gold for the Ice Giant but cyan for the Tyrant, and gold also means "free hits". Put the same rising star of light over every safe spot in the game, whatever the color.
7. The Ice Giant's warnings are blue on blue ice. Add a dark outline and a white rim, like the Tyrant's already have.

## Entrances
**Shape:** the gate closes, the music drops out (0.5 s), he does his one thing (2.5 s), his name lands (1 s), the bar slides in and the music returns (0.5 s). Then the fight starts. He can't act or be hurt until it ends.

| Boss | His one act | How the name looks |
|---|---|---|
| Drowned Captain | The sea pulls back. One hand slams on the wall, he climbs out, hangs his lantern on his belt and salutes. Far off, a cannon answers | Brass letters that fill with green water from the bottom, then drip |
| Ice Giant | A dark shape stands inside a wall of ice. Three thuds from inside, each crack bigger. He walks out through it and slams the hammer, and the crack runs right under your feet | Letters carved in ice that split once |
| Forge Tyrant | He is at his anvil with his back to you, hammering. He stops, turns, and brings the hammer down on the floor. Every tile lights in a wave out from him | Black iron letters that heat to white, then cool to orange |

- **First time:** 4.5 s, no skip in the first half second. **After that:** 1.5 s, only the last beat and the name. Save it per hero.
- **Co-op:** the host starts it for both. Each player may skip their own camera. The boss waits until both have skipped or the 4.5 s are over. A friend outside the gate is pulled in first.
- **Camera:** ease down to a lower view of him, then back. The hero stays in the bottom of the picture, so nobody loses track of where they stand.

## Move by move
### Ice Giant (js/boss/iceGiant.js)
| Move | Score | Change |
|---|---|---|
| Plain hit | 5 | Give the first swing a 0.5 s wind-up. Add a quick floor arc |
| Q Spike Trail | 7.5 | The spikes come fast enough to look great. Let the ice stay 2 s as low walls |
| W Hammer Slam | 8.5 | Best move. Raise it to 35%. Phase 3: slam, turn, slam again, and only the second one gets stuck |
| E Icefall | 7.5 | Drop them in a pattern (ring, then middle), so skill beats luck |
| R Avalanche | 7.5 | Dim more, 40% damage. In phase 3 one gold circle cracks and fails, shown 1 s before |
| Charge | 7 | Warn with his feet scraping and breath. In phase 2 he may charge twice |
| Blizzard | 7 | Good. Keep it slow |
| Chunk stun | 9 | Excellent. Never explain it twice |

### Drowned Captain (js/boss/drownedCaptain.js)
| Move | Score | Change |
|---|---|---|
| Plain hit | 5 | Same fix as the Giant |
| Q Anchor Throw | 8.5 | Raise to 25%. Chain should rattle and spark along the floor |
| W Tide Surge | 6.5 | **A roll goes straight through the wave** (a dodge ignores all damage for 0.3 s), so nobody needs the columns. Send two waves in phase 2 and three in phase 3, 0.6 s apart |
| E Call the Crew | 6.5 | Fewer, tougher, and they hold lanterns. Killing a lantern crewman puts out one ship cannon |
| R Broadside | 8 | Raise to 30% per ball. Whole ship should lean when it fires, each salvo with a flash that lights the yard |
| Flood | 7 | Good idea. Add ripples round everyone's feet |
| Snag stun | 9 | Excellent |

### Forge Tyrant (js/boss/forgeTyrant.js)
| Move | Score | Change |
|---|---|---|
| Plain hit | 5 | Same fix |
| Q Magma Lob | 7 | Blobs land one after another in a line toward you, not all around |
| W Flame Sweep | 7 | 35% damage. Phase 2: sweep left, then right. Leave glowing cinders on the floor |
| E Floor Eruption | 8 | Great fit for him. From phase 2, the safe tiles light next (a second pattern right after) |
| R Cataclysm | 8.5 | Raise the touch to 25%. The whole room should shake lower and lower as it closes in |
| Ember Rain | 6 | Random. Aim every second one at where you are running |
| Overheat and vents | 9 | Excellent. Show the heat on his body and in his health bar |

## Making attacks look and sound heavy
**Look:** he stops dead at the top of the swing for 0.15 s, then comes down fast. The hold, shake, lamp and mark from topic 1 at "ultimate" weight. Loose stones hop at the far side of the room a moment later. Slow recovery: the weapon is hard to lift.

**Why our sounds feel small (js/audio.js):**
- Everything is made from simple waves and noise. There is no echo, so the room feels like nothing.
- `glacier` drops from 52 to 20 Hz. Most laptop speakers can't play that at all (general knowledge, not looked up).
- One compressor sits on everything, so the loudest boss hit gets pushed down most.
- Music has its own path straight to the speakers (js/music.js), so it never steps aside.

**What makes a sound huge:** several recordings stacked, each doing one job: a deep one for size, a middle one for body, a sharp one for detail. Lower pitch reads as a bigger creature. The first moment of each layer must line up. ([guide](https://violetrecording.com/how-to-design-a-creature-sound/)) Add a copy of the low layer one octave up so small speakers can play it, a second of silence before, and a long echo after.

### Ways to get better sounds
| Way | Price | Good | Bad | Score |
|---|---|---|---|---|
| **ElevenLabs sound effects** | Free: about 50 a month, **not for commercial use**. Starter $6 a month: about 150, commercial use allowed. Pay-as-you-go $0.12 a minute ([1](https://siftguide.com/elevenlabs-sound-effects-pricing-credits-commercial-use-2026/), [2](https://bigvu.tv/blog/elevenlabs-pricing-2026-plan-worth/), [3](https://www.stork.ai/blog/elevenlabs-sound-effects-2026)) | Made to order, four versions each time, already connected to Claude | You have to pick the best takes by ear | **9** |
| **Sonniss GDC bundles** | Free, no credit needed, commercial use fine ([1](https://bedroomproducersblog.com/2026/03/16/sonniss-gdc-2026-bundle/), [2](https://www.soundverse.ai/blog/article/which-audio-platforms-best-royalty-free-assets-gaming)) | Real recordings, studio quality | The license forbids passing the sounds on as a library. **Our repo is public**, so only our own finished mixes may go in, never the original files | **8.5** |
| Freesound, CC0 filter only | Free ([guide](https://app.cinevva.com/guides/free-sound-effects-music)) | Huge | Quality jumps around, check each license | 7.5 |
| Mirelo | Free plan has 5,000 credits, 3 projects and a watermark on exports ([comparison](https://www.opus.pro/blog/best-ai-sound-effect-tools-for-video)). I could not confirm its paid price | Makes sound to fit a finished video | Built for video, not single game sounds. Good for the opening movie | 6 for the game, 8 for topic 9 |
| Better code sounds | Free | No files | Will not reach "devastating" | 5 |

Prices change. Look at the price page before paying. **My pick:** one month of ElevenLabs Starter for about 60 boss and ultimate sounds, two tries each (120 generations), plus the echo in code.

## What will NOT work for us
- **Pure health increases.** A longer fight with the same moves is boring, not hard. Add strings first, then health.
- **Attacks that must be blocked or parried.** We only have dodge.
- **Long intro movies every time.** People die and retry. Hence the 1.5 s version.
- **Shaking the camera all fight.** It hides warnings.
- **Difficulty by surprise adds behind you.** Our camera can't turn.
- **Two different brains for solo and co-op.** Same moves, but one extra target per string for the second player.

## Build this first
1. **Fairness and bite (small).** In js/data/bossKits.js raise the damage to the targets above, and add `melee.windup: .5`. In each brain, start the melee as an act with a wind-up and a floor arc instead of calling `env.hurt` right away. Run `tools/bots/run.mjs` before and after.
2. **Strings (medium).** Add `strings` per phase to each kit, for example `[['W','W'], ['charge','Q']]`. In `finish(e)`, if a string is running, start the next move after 0.25 s instead of `K.pause`. After the last one, use a 1.3 s pause.
3. **Entrances (medium).** New `js/boss/entrance.js`, with data in a new `js/data/bossEntrances.js` (seconds, camera path, clip names, name style). `spawnBoss` (js/game/bossFight.js) starts it. `updateCamera` (js/game/view.js) asks it first, the way it already asks `stage.update`. `enter()` in js/boss/sculptMotion.js stays as the last beat. Save `hero.metBosses` in js/save.js. Names are Blender letters like the zone titles (docs/ideas/zone-title-screens.md), or CSS first and Blender later.
4. **Sounds (medium).** Let js/audio.js also play files: a new `js/data/sounds.js` (name, files, loudness, pitch spread), loaded like js/music.js does. Add a boss path that skips the shared compressor, an echo made in code, and `duckMusic(seconds)`. If a file is missing, play today's code sound.
5. **Hints twice only.** Count hint toasts per hero, per boss.
6. **Co-op.** The Ice Giant and Tyrant still need `share()` and `mirror()` like the Captain. Do that before their entrances, or the friend sees nothing.

Order of bosses: Captain first (he already works in co-op), then the Ice Giant, then the Tyrant.

## Questions for the owner
1. How long should a dungeon boss last for a good player: 60, 90 or 120 seconds? (My pick: 90.)
2. Should Hard mode bosses get one extra move each, or only bigger numbers? (My pick: one extra move, 9.)
3. OK to spend $6 on one month of ElevenLabs Starter for sounds, if your plan there doesn't already cover it?
4. Should he speak one line in his entrance, or only roar?
