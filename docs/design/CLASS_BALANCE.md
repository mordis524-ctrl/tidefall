# Class balance: base stats and level growth

Every class now has its own health, damage and side stats, grows at its own rate and in its own way, and gets a little stat flavor from its level 20 branch and level 40 evolution.
- Numbers: `js/data/classStats.js` (one line per stat, with a comment).
- Rules: `js/heroStats.js` (`classStatsAt(cls, lvl, formId)`, `heroBase(hero)`), which is pure and server-safe.
- Wiring: `recalc` in `js/main.js` (tag `// BALANCE:`). The class pick screen (`js/menus.js`) reads the same numbers.

## What good ARPGs do (research, short)

| Game | How classes differ | Takeaway for Tidefall |
|---|---|---|
| Diablo 2 | Each class has its own base life, life per level and life per Vitality point. Barbarian: 55 base, +2 per level, +4 per Vitality. Sorceress: 40 base, +1 per level, +2 per Vitality ([maxroll](https://maxroll.gg/d2/resources/life-mana-mechanics)). The Sorceress starts with Vit 10 and Energy 35 ([Blizzard](https://classic.battle.net/diablo2exp/classes/sorceress.shtml)). | Health growth per class is the classic, well-loved way to make a tank and a glass cannon. The gap widens with level: the Barbarian gets twice the Sorceress's life per level. |
| Path of Exile | Every class has the same life (50 base, +12 per level). Only the starting Str/Dex/Int differ: Marauder 32/14/14, Witch 14/14/32 ([PoE wiki](https://pathofexile.fandom.com/wiki/Character_class)). | Same-for-everyone growth makes classes feel alike, which is the problem the owner described. We copy D2 here, not PoE. |
| Grim Dawn | 1 attribute point per level. Physique gives +2.5 health per point, Cunning +1, Spirit +1.5 plus magic damage ([Crate](https://www.grimdawn.com/guide/character/character-basics/)). | Tanky stats also bring regen and defense, and caster stats trade health for damage. We used this: Warrior gets regen and armor, Mage gets damage. |
| Torchlight II | 5 attribute points per level. Strength gives damage and crit damage, Dexterity gives crit and dodge, Focus gives elemental damage, Vitality gives health and armor ([guide](https://www.eliteguias.com/guias/t/tl2/torchlight-ii-p7.php)). | Crit chance plus crit damage is the "rogue" fantasy, and armor belongs with health. |

What we took:
1. A different starting value and a different per-level gain for each class (D2), so classes grow apart as they level.
2. Growth **shape** differs too (late bloomer vs early), so classes feel different along the way, not only at the end.
3. Side stats follow the class fantasy: armor and regen for the tank, crit damage and speed for the rogue, pet power for the summoner (Grim Dawn, Torchlight).
4. No attribute points to spend, for now. Tidefall has no stat screen to spend them on, and fixed curves are easier to balance. Branch forms give the "choice" flavor.

## Review of ChatGPT's old balance branch (commit 0f7bcf3, `chat-balance`)

Files: `docs/balance-baseline.md` and `js/data/balanceBaseline.js` (reference only; never wired in). Read, not merged.

Kept:
- The same level-1 health per class (Warrior 200, Ranger 170/175, Mage 155/160, Rogue 165, Keeper → Summoner 185). These were already in `classes.js` and we kept them.
- The idea of per-class **defense** as a share of damage blocked (Warrior and Keeper highest, Mage none). It became `dr` (armor). The Warrior's armor grows from 0 at level 1 to 10% at 40, so level-1 fights don't change. The Summoner gets 0 to 5%.
- Its sanity checks: time to kill a normal enemy and how long a hero lasts against a normal enemy's damage per second. We used the same kind of check below.
- The cooldowns-only rule: no mana. Unchanged.

Dropped, and why:
- **DPS targets** (Warrior 35 DPS). These are below what the Warrior does now (22 / 0.48 s ≈ 46 DPS), so using them would weaken the Warrior, and the bosses were tuned around today's Warrior.
- **Enemy defense targets** (tough 20%, boss 10%). Enemies have no general defense stat. Adding one would change every fight, and the boss files are off-limits for this task.
- **Boss heal rules** (`maxHealsPerPhase`). These belong to the boss files and are out of scope.
- **"Keeper"**. The class is now named Summoner.
- The sheet only described level 1 and never touched growth. Growth was the real problem.

## The old growth (what was wrong)

All classes played with the Warrior's numbers (200 health, 22 damage). The class pick screen showed `startingStats`, but the game never read them. Each level gave +25 health and **×1.12 damage, compounding**. By level 20 that's 22 × 1.12^19 ≈ 189 damage; by level 40, ≈ 1,830. Health grew in a straight line while damage grew exponentially. Stats were also stored in the save and added up level by level, so they could never be retuned.

## The new model

Stats are worked out fresh from **class + level + form** on every `recalc` (and on level-up), then gear, Tidestones and souls go on top. Each stat in `classStats.js` is `[at level 1, average gain per level up to 40, curve]`:

`value = lv1 + perLevel × 39 × ((level − 1) / 39) ^ curve`

At curve 1 the hero gains the same amount every level. Above 1 the gains start slow and speed up later (Mage damage 1.25, Summoner pet 1.2). Below 1 most of the gain comes early (Rogue speed 0.8).

| Class | Identity in the numbers |
|---|---|
| Warrior | Steady +25 health per level (same as before), steady damage (level 10 = 61, the same as the old curve), armor 0 → 10%, regen 2 → 5. |
| Rogue | Lowest melee health, crit 18 → 32%, crit damage 200 → 230%, +12% attack speed and +6% move speed, mostly early. |
| Ranger | Balanced: middle health, steady damage, crit 14 → 22%, +10% attack speed, a little move speed. Safe at range. |
| Mage | Lowest health (+15 per level), late-blooming damage: about even with the Warrior at 20, highest of all at 40 (236). |
| Summoner | Sturdy (185, +22 per level), lowest own damage, pet damage ×1.25 → ×2.5, healing received +10 → +25%, armor 0 → 5%. |

Branch and evolution bonuses (`FORM_STATS`, the evolved form's numbers are the whole bonus):
- Gladiator: +10% damage, +5% attack speed. Champion: +20% damage, +8% attack speed, +3% crit.
- Emperor: +10% health, +5% armor. Warlord: +20% health, +8% armor, +2 regen.
- Assassin and Nightblade: crit and crit damage. Poisonblade and Venom Queen: damage plus a little health.
- Marksman and Deadeye: damage and crit. Storm Archer and Tempest: attack speed and move speed.
- Pyromancer and Inferno Lord: +12% / +25% damage. Frostweaver and Winter Sovereign: health and armor.
- Elementalist and Archon: pet power plus a little damage. Necromancer and Lich King: pet power, healing and health.

Caps (`STAT_CAPS`): crit 75%, class armor 60%, attack speed +100%, move speed +60%.

New hero-state fields (added, none renamed): `st.base` (the class part), `st.critMul`, `st.as` (class + weapon attack speed), `st.dr`, `st.healBonus` and `st.petMul`. `st.dmg`, `st.maxHp`, `st.crit`, `st.ms`, `st.regen` and `st.gb` keep their old meaning (total, and gear part).

## Test results (real game, headless Chrome)

`?play&wave=2&cls=<id>&lvl=<n>`, read through `globalThis.tfStats.st` (a test hook that exists only for test heroes). **Damage includes the starter weapon** (+6; the Ranger's bow +9). The Ranger's bow is a slow weapon (−10% attack speed), and the Rogue's dagger is fast (+12%).

| Class | Lv | Max health | Damage | Crit | Crit dmg | Atk speed | Move | Regen | Armor | Healing | Pet |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Warrior | 1 | 200 | 28 | 12% | 1.8 | +0% | +0% | 2 | 0% | 0 | 1 |
| Warrior | 20 | 675 | 110 | 13.5% | 1.8 | +0% | +0% | 3.5 | 4.9% | 0 | 1 |
| Warrior | 40 | 1175 | 196 | 15.1% | 1.8 | +0% | +0% | 5 | 10.1% | 0 | 1 |
| Rogue | 1 | 180 | 26 | 18% | 2.0 | +12% | +8% | 1.7 | 0% | 0 | 1 |
| Rogue | 20 | 560 | 96 | 24.8% | 2.15 | +18.8% | +11.3% | 2.8 | 0% | 0 | 1 |
| Rogue | 40 | 960 | 170 | 32% | 2.3 | +24.1% | +13.9% | 4 | 0% | 0 | 1 |
| Ranger | 1 | 170 | 29 | 14% | 1.8 | −10% | +5% | 1.8 | 0% | 0 | 1 |
| Ranger | 20 | 550 | 105 | 18% | 1.8 | −5.1% | +6.9% | 2.9 | 0% | 0 | 1 |
| Ranger | 40 | 950 | 185 | 22.2% | 1.8 | +0.1% | +8.9% | 4 | 0% | 0 | 1 |
| Mage | 1 | 155 | 31 | 10% | 1.8 | +0% | +0% | 1.6 | 0% | 0 | 1 |
| Mage | 20 | 440 | 117 | 12.5% | 1.9 | +0% | +0% | 2.5 | 0% | 0 | 1 |
| Mage | 40 | 740 | 242 | 15.1% | 2.0 | +0% | +0% | 3.5 | 0% | 0 | 1 |
| Summoner | 1 | 185 | 25 | 10% | 1.8 | +0% | +2% | 2 | 0% | +10% | 1.25 |
| Summoner | 20 | 603 | 90 | 10% | 1.8 | +0% | +2% | 3.5 | 2.5% | +17% | 1.78 |
| Summoner | 40 | 1043 | 158 | 10% | 1.8 | +0% | +2% | 5 | 5.1% | +25% | 2.5 |

Forms at level 40 (health / damage / extra):
- Warrior 1175 / 196. Gladiator 1175 / 215, +5% attack speed. Champion 1175 / 234, +8% attack speed, 18% crit.
- Emperor 1293 / 196, 15% armor. Warlord 1410 / 196, 18% armor, 7 regen.
- Summoner pet ×2.5. Necromancer pet ×2.7, healing +35%, 1095 health. Lich King pet ×2.9, healing +45%, 1147 health. Archon pet ×3.0, 173 damage.

The boss test (`?bossTest=captain`) gives the same Warrior as before (200 health, 28 damage with the starter weapon).

### Can low-health classes get one-shot? (enemy damage check)

Enemy hit = `dmg + wave × dmgW` (js/data/enemies.js). Enemies don't scale with hero level unless a zone uses "party" mode in the creator stats.

| Hit | Wave 2 | % of a level-1 Mage (155) |
|---|---|---|
| Sailor | 9 | 6% |
| Skeleton | 10 | 6% |
| Archer arrow | 14 | 9% |
| Frost Titan (Ice Caverns) | 22 (elite 27.5) | 14% (18%) |
| Crab (wave 3+) | 21.5 at wave 3 | 14% |
| Frostshard Colossus (wave 4+) | 38 at wave 4 (elite 47.5) | 25% (31%) |
| Biggest boss kit hit (js/data/bossKits.js) | 38 | 25% |

No normal enemy comes close to one-shotting a level-1 Mage. The worst case (an elite Colossus at wave 4) takes 4 hits.

### Survival check (wave 2, level 1, about 170 s headless)

A bot attacks the nearest enemy with basic attacks only: no abilities, no dodge, no potions. That is much worse than a player.

| Class | Lowest health | Biggest single hit | Died? |
|---|---|---|---|
| Warrior | 138 to 156 / 200 | 13 | no |
| Rogue | 89 / 165 (reached level 2: 183 health, 27 damage) | — | no |
| Ranger | 5 / 170 in one long brawl (saved by the level-up heal); 146 / 170 in a second run | 13 | no |
| Mage | 67 to 131 / 155 (surrounded by 4 while stuck on a Shielded elite) | 13 | no |
| Summoner | 30 / 185 (reached level 2: 207 health) | — | no |

Level-up was checked in play: Rogue 1 → 2 went to 183 health (165 + 18), and the Summoner went to 207 (185 + 22). The health bar refills.

## Dungeon pass, Dec 21 (bot runs as a new hero)

- Rogue: health 165 + 18 per level -> 180 + 20, damage 18 + 3.4 -> 20 + 3.7. It was the only class a careful bot could not get past the Keep's elite room with. The table above already shows the new numbers; the survival check below it is from the old ones.
- Crimson Crab `frontArmor` .5 -> .6 (js/data/enemies.js): only the Warrior's jump flips crabs, so every other class always hits the shell.

## Notes and open points

- **Old saves:** stored `dmg` and `maxHp` are ignored and worked out again on load. Warriors at level 10 or below land on almost exactly the same numbers. Old non-Warrior heroes switch to their own class numbers, which is the point. High-level old Warriors (past about 12) lose some damage, because the old ×1.12 compounding ran away.
- Enemies don't grow with hero level (only with wave). Later zones should use the creator stats "party" level mode (enemies +10% health and +5% damage per level, js/data/creatorStats.js), or a level-40 hero will crush everything. That's for a later zone pass.
- Pet power (`st.petMul`) multiplies the pet's damage hits after its usual cap (js/pets/petCombat.js). Pet heals and shields aren't scaled.
- Healing bonus (`st.healBonus`) applies to potions, regen and ability heals, but not to the pet's heal (that's in js/pets/petCombatView.js; left alone).
- The Mage still shows "Coming soon" on the class pick screen (`status: 'planned'` in classes.js). It can be played with `?cls=mage`.
