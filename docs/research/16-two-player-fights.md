# Two-player fights: who enemies go for, and how minions stay alive

Dec 24 2026. The three changes at the end are built and on (switch `coopAggro`, owner's go Dec 24, 1:07 pm). The minion part is not. Scores are out of 10, for Tidefall.

**Words (owner, Dec 24):** **minions** are everything that fights for you and can die: the Necromancer's skeletons now, other kinds later. **Pets** are only the small cute ones. When the owner says "pets" about fighting or dying, he usually means minions. Everything about dodging and staying alive below is for minions.

## The game today

**Who an enemy goes for.** Every enemy, elite and boss goes for the closest hero. It looks again every half second and only changes its mind when the other hero is clearly closer. A hero who is down is left alone. How hard you hit it doesn't matter.
So one hero can stand in front all night while the other hits it from behind for free.
Captain Barnabus already aims two moves at both heroes: the Tide Surge puts a column near each, and one row of the Broadside is for the other hero.

**Health for two:** normal x1.4, elites x1.2, bosses x1.8. Damage stays the same.

**Pets.**
- The small pets and the Summoner's pet have no health. They can't die.
- Only the Necromancer's skeletons can die, and a Summoner first becomes one at level 20. Nobody meets them in the demo.
- Bosses don't go for skeletons, and the dungeon bosses' area attacks and the elites' puddles don't touch them. Blows from normal enemies, arrows, and some attacks of the enemies out in the lands do.
- Measured, 3 skeletons, hero standing still, enemies that can't die, 40 seconds, 4 fights each (12 skeletons per row):

| Where | Around them | Skeletons that died | First one fell after |
|---|---|---|---|
| Ice, level 20 | 6 small ones | 3 of 12 | 28 s |
| Ice, level 20 | 1 elite and 5 small ones | 7 of 12 | 23 s |
| Ember, level 22 | 6 small ones | 3 of 12 | 33 s |
| Ember, level 22 | 1 elite and 5 small ones | 2 of 12 | 31 s |

Not measured: more than one elite, a real player moving around, and boss rooms.

## How other games do it

- **Diablo:** closest one, hero or pet. ([wiki](https://di.diablowiki.net/Hate))
- **World of Warcraft:** whoever is the biggest threat, but a new one has to beat the old one by 10% up close or 30% from afar, so it doesn't flip back and forth. ([wiki](https://warcraft.wiki.gg/wiki/threat))
- **Guild Wars 2:** differs per enemy and per attack: closest, farthest, toughest. ([wiki](https://wiki.guildwars2.com/wiki/Aggro))
- **Diablo 3** once made monsters hit harder in a group, and took it out within weeks. Only health grows now. ([PC Gamer](https://www.pcgamer.com/diablo-3-hotfix-removes-monster-damage-boost-in-co-op-inferno-teams-breathe-sigh-of-relief))
- **Path of Exile 2**, second player: +50% health for normal ones, +80% for rares, +100% for bosses. ([wiki](https://www.poe2wiki.net/wiki/Party)) We are close to that.
- **Pets, World of Warcraft:** they take 80 to 90% less from area attacks. ([wiki](https://warcraft.wiki.gg/wiki/Pet_abilities))
- **Pets, Diablo 4:** skeletons were made to die often on purpose. Players hated it, and it was fixed the same weekend. ([Escapist](https://escapistmagazine.com/?p=144641))
- **Pets, Path of Exile 2:** they heal when left alone, and stand up again by themselves after about 8 seconds. ([glossary](https://metabot.gg/en/path-of-exile-2/glossary/reviving-minions))
- **Dice, Path of Exile:** a dodge chance that keeps count, so there are no lucky or unlucky streaks. ([wiki](https://poe2wiki.net/wiki/Evasion)) Baldur's Gate 3 has the same thought in its karmic dice. ([Escapist](https://www.escapistmagazine.com/how-do-karmic-rolls-work-in-baldurs-gate-3/))

I found no trustworthy source for how Elden Ring or Monster Hunter bosses pick between players, so nothing here leans on them.

## Recommendation: three kinds of enemies, three simple rules

Only while two heroes play. Alone, nothing changes.

1. **Normal enemies: the closest hero, but the pack splits. 8/10.** When both heroes are near, no more than about two thirds of a pack goes for the same one.
2. **Elites: they hold a grudge. 8/10.** Closest at first. Then whoever has hurt it clearly more in the last few seconds (30% more, so it doesn't flip). This is the owner's "go for the strongest" idea. For every enemy at once it would be a 4: the stronger hero drowns, the other is bored.
3. **Bosses: they take turns with you. 9/10.** The boss picks a hero between two strings of attacks, never in the middle of one. Closeness and damage count, and after two strings on the same hero the other one is next. A mark on the ground shows who it is, so one gets ready and the other gets his free hits.

**More all-around attacks: 7/10.** One per boss and per big enemy, used when both heroes stand close. Not on small enemies: with several of them around you, there would be nowhere to stand.

**More damage because there are two of you: 2/10.** Diablo 3 tried it.

### In the Drowned Keep

| Enemy | Change for two | Score |
|---|---|---|
| Captain | Rule 3 and the mark. Later: an anchor swing all the way round when both stand close | 9 |
| Elites | Rule 2 | 8 |
| Sailors, skeletons | Rule 1 | 8 |
| Plunder Crab | Turns to the hero behind it now and then, since its shell only covers the front | 7 |
| Puffer Gunner | Shoots at the hero farther away, so nobody stands at the back for free | 7 |

## Minions: the dice idea

**The owner's idea, a dice roll to dodge: 8/10**, with two changes. As a plain dice roll it's a 5: with a 25% chance, three skeletons in one big blow all get hit 4 times out of 10, and that is the moment it looks broken.

1. **Dice that keep count.** At 25%, every fourth blow misses. Never eight bad ones in a row. The skeleton hops aside, so you see it.
2. **Area attacks work like a saving throw in D&D.** Made it: it jumps clear. Missed it: it takes a small part of the damage, not all of it.

Then, for later: **heals when nobody has hit it for a few seconds (8/10)**, and **stands up again by itself (7/10)**. That second one makes the Necromancer's Q less important, so it needs its own look.

**For every kind of minion, not only skeletons:** the rules go into the shared minion code (js/minions/minionRules.js), and each kind gets its own numbers in js/data/minions.js. Small quick ones dodge often and have little health. Big ones hardly dodge and simply take less.

**When:** together with the Necromancer, not for the demo. It matters most on the day bosses' area attacks start to hit skeletons. Today they go right through them.

## What helps most for the demo

1. The Captain takes turns, with the mark
2. Packs split
3. Elites hold a grudge

Built. Measured with one hero in front of the Captain and one hitting him harder from behind: before, 16 of 16 moves went at the one in front. Now 5 at him and 10 at the other.
