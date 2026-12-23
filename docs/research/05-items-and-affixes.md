# 5. Items, affixes and balance

Research chat, Dec 22 2026. Advice only. Decided already (docs/NEXT_PLAN.md, "Items and looks"): colors go white, blue, yellow, orange, then purple. Added affixes: white 0, blue 1, yellow 2, orange 3. "Tidemarks" is only a suggested name.

## The short answer
1. **We only have one gear slot, so few and loud beats many and small.** Every affix must be something you can see or hear in a fight.
2. No visible prefixes and suffixes. But put affixes in three groups, **Strike, Skill and Guard**, and give an orange one from each. That does the balancing job that prefixes do elsewhere (9).
3. **Fix this first:** an orange weapon today is already about 1.8 times a white one from damage and sockets alone. Add three affixes and it becomes 2.25. Flatten the damage part and it lands at 1.6 (9.5).
4. Every affix is worth about 8% power. That is the whole balance system.
5. An effect may never set off another effect. The code already has that rule for Tidestones, reuse it.

## What other games teach
| Game | What it does | Lesson |
|---|---|---|
| Diablo 4 at launch | Many affixes with fussy conditions | Players made fun of them ([forum](https://eu.forums.blizzard.com/en/d4/t/the-loot-rework-is-the-opposite-of-what-diablo-4-needs/16039)). Its big rework cut rares to 2 affixes and legendaries to 3, and removed many conditional ones ([Wowhead](https://www.wowhead.com/news=339150/diablo-4-season-4-loot-reborn-developer-update-livestream-summary)). **Our 0, 1, 2, 3 is right where they ended up** |
| Diablo 4 rework | The goal was less sorting and more fighting ([Blizzard Watch](https://blizzardwatch.com/2024/03/21/diablo-4-itemization-changes-season-4/)) | Make a drop readable in two seconds |
| Diablo 4 rework | "Greater Affixes", a rare stronger roll, was thought up two weeks before the deadline and became its strongest kind of item bonus ([GamesRadar](https://www.gamesradar.com/games/diablo/blizzard-came-up-with-diablo-4s-most-powerful-item-modifiers-at-the-last-minute-literally-we-had-2-weeks-left-in-the-development-schedule)) | Give each affix a rare "deep" version |
| Path of Exile 2 | Prefixes and suffixes come from two separate pools, so you can't stack only one kind ([Sportskeeda](https://sportskeeda.com/mmo/path-exile-2-item-rarity-affixes-poe2)) | The split is really a limiter. We can have the limiter without the grammar |
| Last Epoch | You can add, raise and move affixes, limited by a budget on each item ([Icy Veins](https://www.icy-veins.com/last-epoch/crafting-guide)) | People love steering their own item. Good for our blacksmith |
| Last Epoch | Players complain when class items roll useless affixes ([Steam](https://steamcommunity.com/app/899770/discussions/0/597401650324347553)), and some long-time players say few affixes get dull ([forum](https://forum.lastepoch.com/t/more-affixes-on-items-perhaps-even-uncraftable-modifiers/26199)) | Never roll something a class can't use. Fight dullness with **strange** affixes, not more of them |
| Diablo 2, Diablo 3, Grim Dawn, Torchlight | (From general knowledge, not looked up tonight.) Named combinations, set bonuses, and gear that adds a new skill are what people remember | Change what you do, not only how much |

**What players love:** extra hits, explosions on kill, things that change a skill, anything that saves your life. **What they ignore:** plus 3% of anything, bonuses against one kind of enemy, and rules with two conditions.

## Ideas
| Idea | Score | Cost |
|---|---|---|
| Flatten the damage by color | 9.5 | Small |
| Three groups, one of each on an orange | 9 | Small |
| 24 affixes that change how you fight | 9.5 | Medium |
| "Deep" rolls: 1 in 12, half again as strong, with a glowing line | 9 | Small |
| Item name made from its affix ("Restless Cutlass") | 8.5 | Small |
| Last Watch stops dropping every time | 9 | Small |
| Never the same orange twice in a row | 8.5 | Small |
| A line that says "stronger than yours: +9%" | 8.5 | Small |

## How much each color should add
Worked out from js/data/items.js and js/data/classStats.js for a Warrior. White is 1.00. The result is nearly the same at level 5, 20 and 40.

| Color | Damage now (`m`) | Damage and sockets now | Today plus affixes | **Suggested `m`** | **Suggested total** |
|---|---|---|---|---|---|
| White, 0 affixes, 1 socket | 1.0 | 1.00 | 1.00 | 1.0 | **1.00** |
| Blue, 1 affix, 2 sockets | 1.3 | 1.14 | 1.23 | 1.1 | **1.17** |
| Yellow, 2 affixes, 3 sockets | 1.7 (2.2 for the strong kind) | 1.32 | 1.54 | 1.2 for both | **1.38** |
| Orange, 3 affixes, 4 sockets | 3.0 | 1.78 | 2.24 | 1.35 | **1.63** |

It counts a Tidestone as 6% and an affix as 8%. (Ember and Venom are far stronger than that today. Topic 12 shows the numbers and the fix, and it should go in together with this one.) My guess for purple: 1.75 when it has just grown a step, and a little under a fresh orange before the next step, as already suggested in NEXT_PLAN.

## The simple math
Call the hero's damage number **D**. A Warrior who keeps fighting one enemy deals about **3 D a second** (basics about 2, abilities about 1).
- One affix is worth 8%, so about **0.24 D a second**, or the same worth in staying alive.
- **Worth of an effect = how often a second × how hard (in D) × enemies usually hit.** Count one enemy for bosses.
- Aim for 0.18 to 0.28. Under 0.15 nobody feels it. Over 0.35 needs a longer wait.
- Everything is a share of D or of health, so an affix never gets old as you level. No tiers needed.

**What keeps one lucky item from breaking the game**
1. Effects are drawn as "proc" hits: no crits, no second effect (`petHit` in js/game/combat.js does this).
2. Effects that depend on luck have a minimum wait. Otherwise the Rogue, who crits far more, gets double.
3. Affix bonuses to damage add together, they never multiply each other.
4. Stuns, pulls and freezes: half on elites, none on bosses.
5. A drop is made at the boss's level, never higher than yours plus 2.
6. Total cooldown savings stop at 35%, move speed at 30%.

## The first 24
Strike changes basic attacks, Skill changes abilities, Guard changes moving and surviving. All 24 work for all five classes. Worth is in D a second on one enemy, my estimate.

**Strike**
| Name | What it does | Worth |
|---|---|---|
| Third Wave | Every third hit sends a wave 5 m forward for 35% | 0.24 |
| Knock Twice | A crit is followed by a second blow for 100%, once every 3 s at most | 0.15 to 0.23 |
| Stubborn | Each hit on the same enemy does 3% more, up to 15% | 0.25 |
| Splinters | Every 4 s a hit throws shards at two others for 45% | 0.22 in groups |
| Long Reach | You hit 20% farther, and every fifth hit strikes all around you for 50% | 0.21 |
| Grudge | After you are hit, your next strike does 150% more, once every 4 s | 0.20 |
| Next! | After a kill, your next strike jumps to an enemy within 5 m for 100% | Groups only |
| Opening Move | The first hit on a full-health enemy does 120% more | Groups only |

**Skill**
| Name | What it does | Worth |
|---|---|---|
| Echoing Q | Every second Q happens again, half a second later, for 80% | 0.24 |
| Lingering W | W leaves glowing ground for 3 s, 30% each half second | 0.23 |
| Left Behind | E leaves a copy of you that enemies attack for 2 s | Safety |
| Marked | Ability hits mark an enemy, your next strike pops it for 60% | 0.24 |
| Again! | 12% chance that Q, W or E is ready again at once | 0.15 plus joy |
| Patience | After 3 s without an ability, the next one does 60% more | 0.20 |
| Hungry Crown | Each kill takes 1 s off your ultimate, up to 15 s per cast | Groups |
| Afterglow | For 10 s after your ultimate, strikes also hit in a ring for 60% | 0.20 |

**Guard**
| Name | What it does |
|---|---|
| Close Call | Dodge through an attack and the dodge is ready again, once every 6 s |
| Ripple Step | Your dodge pushes back everything where you started |
| Still Water | Stand still for 1 s to get a shield worth 8% health, once every 10 s |
| Bad Idea | When your shield breaks it bursts for 120% |
| Second Wind | Under 35% health you run 25% faster for 4 s, once every 20 s |
| Shared Cup | Your potion also heals pets, minions and friends within 8 m, and pushes enemies away |
| Bright Spoils | Elites and rares drop a light that heals 12% |
| Not Yet | A killing blow leaves you at 1 health, once every 2 minutes. Rarest of all |

## Prefixes and suffixes: worth it?
**Not as something players see (4).** With one item and three lines, "Prefix 1 of 1" is homework. Keep the three groups inside the data. Rules: blue rolls any one, yellow rolls two from different groups, orange rolls one of each. The small group icon beside each line is all a player sees.

## What will NOT work for us
- **Plain numbers as affixes** (+health, +crit, burn, slow). Tidestones already do those.
- **Element damage and resistances.** Too much for one slot.
- **Affixes only one class can use, in the shared pool.** Save those for the class epics.
- **Hundreds of affixes at the start.** 24 good ones, then 8 per chapter.
- **Letting an orange drop from any small enemy.** Gear comes from bosses, and that keeps it special.

## Build this first
1. js/data/items.js: change `m` to 1, 1.1, 1.2, 1.2, 1.35. Weapons already in saves store their finished damage, so rescale them once in js/stones/migrate.js, with a new version number.
2. New `js/data/tidemarks.js`: the 24, each with `group`, `text(v)`, `value`, `deep`, `wait`, and `classes` when needed.
3. js/stones/weaponDrops.js: `rollMarks(rng, rar, kinds)` inside `makeWeapon`. Store them as `it.marks = [{ id, deep }]`, never as text.
4. New `js/items/markCombat.js`, built like js/stones/stoneCombat.js, with hooks `onHit`, `onCast`, `onHurt`, `onKill`, `onDodge`, `tick`. Call them in the same places as the lines tagged `STONES:`.
5. Show them on the Bag card (js/stones/bagUi.js) and the reward cards, with the group icon.
6. `bossLoot`: Last Watch only for classes that use swords, at 4%, and certain by the 25th boss. Same table later for the other oranges.
7. Co-op: damage goes through `damageEnemy`, so it reaches the host by itself. Pushes and decoys need a message (rule in HANDOFF.md, "Rule for new abilities").
8. Test link `?marks=thirdWave,echoingQ,notYet`. Then run tools/bots/run.mjs with a white and an orange weapon at levels 5 and 20. **Done means the orange fight is 35 to 45% shorter, not more.**

Build in this order: Third Wave, Echoing Q, Close Call, Not Yet, Marked, Next!. Those six show whether the idea is fun before the other 18 are made.

## Questions for the owner
1. Is "Tidemarks" the name?
2. How rare should Last Watch be? (My pick: 4% a boss, certain by 25.)
3. Should an orange keep its three affixes fixed (every Bellringer the same) or roll them? (My pick: one fixed special power, two rolled, 9.)
4. May white weapons still drop from bosses at all, or start at blue?
