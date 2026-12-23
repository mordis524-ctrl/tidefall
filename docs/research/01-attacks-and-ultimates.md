# 1. Attacks, weapons and ultimates that feel amazing

Research chat, Dec 22 2026. Advice only, no game code was changed. "In our code" means I read it in the file named. I have not watched these moves in motion, so every score is from the code and still needs the owner's eyes.

## The short answer
1. **Enemies don't react when you hit them.** No flash, no flinch, no pause. Fixing that lifts every class at once (9.5).
2. **Our ultimates use less impact than the Gladiator's third basic hit.** He gets the light, the camera punch and the tiny freeze. No ultimate does (9.5).
3. **Four of the five ultimates play the same War Cry sound the fifth one does.** Each needs its own (9).
4. Give every ultimate the same five beats: gather, hit, big shape, mark on the ground, calm.
5. Weakest today: Nightfall and Stormfall. Best base to copy: Star Volley and Jump Attack.

## What makes a hit feel strong
| Beat | What good games do | Ours today |
|---|---|---|
| Wind-up | A short pull back, so the eye is ready | Basic: 0.1 s (js/game/heroUpdate.js). Cleave and most spells: none, damage lands on the key press |
| Pause on impact | A tiny freeze that grows with the weight of the hit | Exists (`hold`, js/graphics/impactCamera.js) but only bosses and the Gladiator's third hit use it |
| Enemy reaction | Flash, shake, lean back | Only a push. `damageEnemy` (js/game/combat.js) never touches the enemy's look |
| Camera | Strong for a moment, then gone | Shake is random jitter that fades in a straight line (js/game/view.js) |
| Light | The hit lights the floor and the enemies | One shared lamp exists, no player ability uses it |
| Sound | A low thump, a mid crack, a bright top | All made in code. `hit` and `crit` are decent. Big moves are thin |
| What stays | Cracks, scorch, petals for a second or two | Bosses leave marks (`scorch`, js/fx/impact.js). Heroes leave nothing |

Where the ideas come from:
- Masahiro Sakurai (Smash Bros.) lists eight ways to improve a hit pause. Three we can use: shake the one who got hit more than the attacker, let the shake fade, and keep the attacker moving slightly. ([summary 1](https://nintendowire.com/?p=180395), [summary 2](https://nintendowire.com/news/2022/12/12/this-week-in-sakurai-12-5-12-11-fine-tuning-hit-stop-and-cheating-the-system/), [his video](https://www.youtube.com/watch?v=tycbMSjDDLg))
- Hit pause has a cost in crowds: a Zelda fan example is a spin attack freezing you again and again in a big group. ([My Nintendo News](https://mynintendonews.com/2015/11/12/sakurai-talks-about-the-term-hitstop-used-in-fighting-games/)) So ours must be capped.
- A common rule of thumb is 2 to 3 frames for light hits, and past about 20 it feels like a bug. ([Game Juice](https://gamejuice.pages.dev/articles/hit-stop-frame-trick), one writer's opinion)
- Riot's rule for League of Legends: how loud a spell looks should match how much it matters. ([Riot](https://nexus.leagueoflegends.com/en-us/2017/10/dev-leagues-vfx-style-guide/)) Riot artists also score each spell from 1 to 10 before drawing it. ([Real Time VFX](https://realtimevfx.com/t/anatomy-of-a-league-of-legends-missile-part-2-what-are-we-communicating-with-our-vfx/13062))
- A study of action games found that poor hit pause, sound or camera work is enough to spoil the feel. ([Lin and others](https://faculty.washington.edu/zkwen/articles/lin22features.pdf))

## Ideas
| Idea | From | Score | Cost |
|---|---|---|---|
| Enemy flash and flinch on every hit | Fighting games, Sakurai | 9.5 | Small |
| One "hit weight" table all abilities read | Riot's 1 to 10 list | 9.5 | Small |
| Five-beat ultimates with the world dimming | Riot, our own boss code | 9.5 | Medium |
| A sound of its own for every ultimate | Our gap | 9 | Small |
| War Cry's 8 seconds of double damage gets a look | Our gap | 9 | Small |
| Marks on the ground after big hits | Our boss code | 8.5 | Small |
| Basic attacks alternate: left, right, overhead | Action games in general | 8.5 | Medium |
| Kills by an ultimate throw the enemy before the poof | Opinion | 8 | Small |
| Camera kicks away from the hit instead of random jitter | Opinion | 8 | Small |
| Other sounds dip for half a second under an ultimate | Opinion, common in mixing | 8 | Small |

## Every class, scored from the code
Numbers are in js/data/abilityUpgrades.js, looks in js/data/animations.js, basic attacks in js/data/classes.js.

### Warrior
| Move | Score | Why | Change |
|---|---|---|---|
| Basic | 6.5 | Same left slash and blue arc every time | Alternate the arc's direction. Every third hit comes down from above |
| Q Cleave | 7.5 | Gets bigger with ranks, but lands on the key press | 0.08 s wind-up, medium weight, a short scratch arc on the floor |
| W Spin Attack | 7 | Clear and readable | Dust ring at the feet, and a wide last swing with a heavy hit |
| E Jump Attack | 8 | Best Warrior move: arc, shards, landing thump | Heavy weight, cracks stay 1.5 s |
| **R War Cry** | **6** | Over in 0.74 s. The double damage lasts 8 s and **nothing shows it** | See below |

### Ranger
| Move | Score | Why | Change |
|---|---|---|---|
| Basic | 5.5 | The "arrow" is drawn as a glowing ball with a trail (`draw:'orb'`) | A real streak: long thin arrow, bright tip, thin tail. Stick in the ground for a second on a miss |
| Q Piercing Shot | 5.5 | **Exactly the same look as the basic arrow** | Twice as long, bow glows first, a ring each time it goes through an enemy |
| W Arrow Rain | 7 | Reads well | Arrows stay standing in the ground until it ends |
| E Quickstep | 5.5 | Dodge sparks and a small whirl | Leave a feathered after-image where she stood |
| **R Star Volley** | **8** | Real falling stars with trails and landing bursts | Copy this standard. Add one last giant star, dimming, its own sound |

### Mage (planned class, plays with the Lab or a test link)
| Move | Score | Why | Change |
|---|---|---|---|
| Basic | 6.5 | Small violet orb and pop | Fine. Add the enemy flash |
| Q Firebolt | 7.5 | Grows with ranks | Scorch mark, medium weight |
| W Frost Nova | 7.5 | Ice shards plus a ring | Floor frost that fades over 2 s, enemies tinted blue while slowed |
| E Arc Step | 6 | Lightning on arrival, nothing in between | A bright line from start to end |
| **R Stormfall** | **5** | Teal rings, then one small bolt every half second on **one** random enemy, though everyone inside is hit | See below |

### Rogue
| Move | Score | Why | Change |
|---|---|---|---|
| Basic | 5 | The Warrior's blue swing, a bit faster | Two short crossing cuts in her own color |
| Q Twin Strike | 6.5 | Two quick crimson arcs | Second cut bigger than the first, light weight |
| W Venom Cloud | 4.5 | **Purple smoke, not poison.** The same `smoke` look as Shadowstep and Nightfall | Low green fog with bubbles that pop. Green numbers |
| E Shadowstep | 6 | Smoke, then a slash | Enemies between the two spots get a thin cut |
| **R Nightfall** | **4.5** | One second long, the shortest ultimate. Dark smoke (90% solid) sits on top of the hero | See below |

### Summoner
| Move | Score | Why | Change |
|---|---|---|---|
| Basic | 4.5 | Exactly the Mage's violet bolt | A small green-gold spirit that curls on its way |
| Q Briar Lash | 7 | Thorn, then roots grab the enemy | Roots stay as long as the stun |
| W Pack Signal | 6.5 | Big teal orb. It also uses the War Cry sound | Shape it like a running animal. Its own howl |
| E Guardian Bond | 6 | Heal sparkle and a ring | A visible shell while the shield lasts |
| **R Wildheart Bloom** | **7.5** | Lovely flower, but **the damage lands at once and the flower opens over a second later** | Hit when the petals open (about 0.6 s) |

## The five ultimates, rebuilt
Same five beats for all, about 2.5 to 3.5 s in total, and the player keeps control after the first 0.35 s:
1. **Gather, 0.35 s.** The world dims by a quarter (`arenaTint`, the bosses already use it). The hero stays bright.
2. **Hit.** Hold 0.06 s, camera punch 0.05, lamp at full, one deep sound.
3. **The shape.** The biggest thing on screen, thin in the middle so the hero and enemy warnings show through.
4. **The mark.** Cracks, petals or scorch for 2 s.
5. **Calm.** Light comes back over 0.5 s.

- **War Cry, "The banner rises."** Sword up, then a gold wall of sound rolls out and a tall light banner stands behind him. For the full 8 s: a gold edge on his body, gold swings, and small sparks from his weapon. When it ends, the edge blinks twice.
- **Star Volley.** Keep it. The last tick is one huge star in the middle.
- **Stormfall, "The sky opens."** Dark storm clouds turn slowly above the ring, drawn as a ring with a hole. Each strike hits **every** enemy inside with its own thin bolt, joined by crawling lightning on the floor. Violet and white, no teal. The last strike is one thick column.
- **Nightfall, "She is everywhere."** Longer: 1.6 s, same total damage. The ring goes dark on the **floor** only. Six silver after-images dash across it, each leaving a thin line, then all lines flash red at once and every enemy takes the last cut. No smoke above knee height.
- **Wildheart Bloom.** Damage and heal when the flower opens. Loose petals drift toward the hero as the heal.

## What will NOT work for us
- **Really freezing time.** Co-op runs on two computers. Our `hold` only freezes the picture for the player who hit, which is right. Keep it that way.
- **A freeze on every enemy in a spin.** At most one hold every 0.25 s.
- **Full-screen white flashes.** They hide boss warnings, and there is a Reduced flashes setting to respect.
- **More lights.** Changing the number of real lights makes the graphics card rebuild every material, which causes hiccups. Share the one lamp in impactCamera.js.
- **Every ability at full power.** Then ultimates stop feeling like ultimates.
- **The friend's ultimate at full strength on your screen.** Show it at about 60% with no dimming and no hold.

## Build this first
**Job A: hits that land (about half a day of agent work, all classes)**
1. New file `js/data/hitFeel.js`, one row per weight:

| Weight | Hold | Punch | Shake | Lamp | Enemy lean | Used by |
|---|---|---|---|---|---|---|
| light | 0 | 0 | 0 | 0 | 0.08 m | basic attacks, ticks |
| medium | 0.02 | 0.01 | 0.06 | 15 | 0.15 m | Q and W |
| heavy | 0.04 | 0.025 | 0.15 | 40 | 0.25 m | E, last hits, crits that kill |
| ultimate | 0.06 | 0.05 | 0.3 | 120 | 0.35 m | R |

2. New file `js/game/hitReact.js`. On a hit: swap the enemy's materials to a bright copy for 0.06 s, then back. Make that copy once per model in `js/models.js` and draw it once in `js/game/warmFight.js`, so nothing is built mid-fight. Bosses get a softer flash and no lean.
3. Call it from `damageEnemy` in `js/game/combat.js`. `petHit` and damage over time get no reaction.
4. Add `weight` to each entry in `js/data/abilityUpgrades.js`. `cast` (js/game/heroMoves.js) and `js/abilityEngine.js` pass it to `lens.impact` (js/game/effects.js) at the moment of the hit, once per cast, not once per enemy.
5. The friend's browser shows the flash too: it already hears about hits (js/game/coopFoes.js).
6. Check with `?lab`, one class at a time, and with Reduced shake and Reduced flashes on.

**Job B: ultimates**
1. Write `js/fx/ultimates.js` with one drawing per ultimate, and register it in `js/combatFx.js` beside the other effect files. Colors in `js/data/animations.js`.
2. Add `delaySeconds` to `nova` and `field` in `js/abilityEngine.js`, so the damage waits for the picture. Set Wildheart Bloom and Stormfall first.
3. New sounds in `js/audio.js`: `ultWar`, `ultStars`, `ultStorm`, `ultNight`, `ultBloom`, `packHowl`. Change the `sound` lines in `js/data/abilityUpgrades.js`. Topic 2 explains how to make them big.
4. A look for the War Cry buff that runs while `st.buff > 0`.
5. Limit per ultimate: 12 draws, no new lights, no more than 400 particles. Done means the owner scores each one 9 or more.

**Order:** Job A, War Cry, Stormfall, Nightfall, Bloom, Star Volley, then the basic attacks of the Rogue, Summoner and Ranger.

## Questions for the owner
1. During the 0.35 s gather of an ultimate, should the hero be impossible to hurt? (My pick: yes, 8.5.)
2. Rogue color: crimson, silver or poison green? Today she has all of crimson, blue and purple.
3. Should Nightfall keep her in place or dash her to the last enemy at the end?
4. Is a strong dim behind ultimates fine for you, or would you like it lighter?
