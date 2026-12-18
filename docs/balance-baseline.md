# Class balance baseline

Baseline from main at `c69f30c31a107feebf5bcd3cdff72068c15039c6`. This is a reference for a future balance editor, not wired into play. Warrior is the only implemented class. Ranger, Mage, Rogue and Keeper are planned; their listed stats and abilities below are proposals already present in `js/data/classes.js` and `js/data/abilityUpgrades.js`.

## Live damage formula

The live player hit is `d = round(amt × (War Cry buff active ? kit.R.selfDamageMultiplier : 1) × (crit ? 1.8 : 1) × random(0.9, 1.1))`. Critical chance is `st.crit + pet bonus`. Against a front-facing enemy with `frontArmor`, the result is then `round(d × frontArmor)`; for Shellback Crab this is ×0.5. A flipped crab takes ×2 instead. There is no generic defense stat or player armor mitigation in the current combat code.

Basic Warrior hit: `amt = st.dmg`, one selected target, nominal interval 0.48 s, actual hit checks range 2.4 m. Nominal uncritical baseline DPS is `dmg / 0.48`. Cleave and War Cry iterate every qualifying enemy, so target count is not fixed. Spin Attack repeats every 0.25 s for 2 s (nominally eight ticks) and can hit every enemy within 3 m each tick. Jump Attack can hit every enemy within 4 m at landing. Ability and basic hits use the same damage formula above.

Enemy melee hit uses its `dmg` (or `round(dmg + wave × dmgW)` for ordinary enemies) directly as damage. Enemy nominal melee DPS is hit damage divided by `atkCd`, ignoring reach, movement, dodges, shields, healing and interruptions. Archer arrows deal `round(dmg + wave × dmgW)` once on collision. Boss mechanics may use separate literal damage.

## Current class sheet

Costs are all **none**. The current kit uses cooldowns. Cooldown is the reuse gate, not a spendable resource. The class catalog has no mana or energy. Shared Dodge uses Space and a cooldown. Warrior basic attack repeats while held, costs nothing and has no separate cooldown resource.

| Class | Status | HP | Defense now | Speed bonus | Resource | Role |
|---|---|---:|---|---:|---|---|
| Warrior | Live | 200 | No player defense stat | 0% | None | Frontline melee / tank |
| Ranger | Planned | 170 | No player defense stat | +5% | None | Ranged damage / control |
| Mage | Planned | 155 | No player defense stat | 0% | None | Elemental area damage / support |
| Rogue | Planned | 165 | No player defense stat | +8% | None | Mobile melee / poison damage |
| Keeper | Planned | 185 | No player defense stat | +2% | None | Companion support / flexible damage |

| Class | Basic attack | Q | W | E | R | Shared Space |
|---|---|---|---|---|---|---|
| Warrior | Melee; 22 base damage; 0.48 s; 2.4 m hit range; no cost; 1 selected target | Cleave; 1.8× damage (39.6 before formula); 3 s; 3.4 m, 120°; no cost; every enemy in arc | Spin Attack; 0.7× per tick (15.4); 8 s; 3 m radius, 2 s duration, 0.25 s interval; no cost; every enemy per tick | Jump Attack; 2.2× (48.4); 10 s; travel up to 9 m, 4 m impact radius; no cost; every enemy in impact | War Cry; 2.6× (57.2); 60 s; 7.5 m radius; no cost; every enemy in radius, buff doubles damage for 8 s | Dodge; 3 s; 0.3 s at 16 m/s; no damage; no cost |
| Ranger | Ranged; 20; 0.56 s; 8.5 m hit range; no cost; 1 target | Piercing Shot; 1.65× (33); 3 s; 12 m; no cost; up to 3 targets | Arrow Rain; 0.65× per tick (13); 8 s; cast 10 m, radius 3 m, 3 s duration, 0.5 s interval; no cost; every enemy in area each tick | Quickstep; no damage; 10 s; 5 m dash, +12% speed for 3 s; no cost; self | Star Volley; 1.15× per volley (23), 4 volleys; 60 s; cast 12 m, radius 5 m; no cost; every enemy in area per volley |
| Mage | Ranged; 23; 0.65 s; 7.5 m hit range; no cost; 1 target | Firebolt; 1.65× direct (37.95), splash 0.5× (11.5); 3 s; 11 m, splash radius 1.8 m; no cost; direct target plus enemies in splash (exact splash falloff/target cap unclear) | Frost Nova; 1.55× (35.65); 8 s; 4 m radius, 30% slow for 3 s; no cost; every enemy in radius | Arc Step; 1.1× (25.3); 10 s; 6 m, 2 m impact radius; no cost; every enemy in impact radius; 0.8× damage shield for self | Stormfall; 0.75× per tick (17.25); 60 s; cast 10 m, 5 m radius, 4 s duration, 0.5 s interval; no cost; every enemy each tick |
| Rogue | Melee; 18; 0.40 s; 2.2 m hit range; no cost; 1 selected target | Twin Strike; 0.95× per hit, 2 hits (34.2 total); 3 s; 2.8 m, 100°; no cost; target cap unclear | Venom Cloud; 0.9× per tick (16.2); 8 s; cast 5 m, radius 3 m, 4 s duration, 1 s interval; no cost; every enemy in area each tick | Shadowstep; 1.25× (22.5); 10 s; 6 m, 2 m impact radius; no cost; every enemy in impact radius | Nightfall; 1.25× per hit, 4 hits (90 total); 60 s; 5 m radius, 0.25 s interval; no cost; every enemy in radius each hit |
| Keeper | Ranged; 19; 0.60 s; 6 m hit range; no cost; 1 target | Briar Lash; 1.65× (31.35); 3 s; 8 m, width 1.2 m; no cost; up to 3 targets | Pack Signal; 2.4× (45.6); 8 s; cast 8 m, radius 3.5 m; no cost; every enemy in area | Guardian Bond; no damage; 10 s; 6 m radius, 4 s; no cost; self and nearby allies, counts as 1 target group | Wildheart Bloom; 3.5× (66.5); 60 s; 6 m radius; no cost; every enemy in radius; ally healing 2.1× is proposed, not live | Dodge; 3 s; 0.3 s at 16 m/s; no damage; no cost |

Ability DPS cannot be inferred from the table alone for all kits: hit scheduling, animation cadence, cooldown gating, enemy overlap, crit application and some proposed effects are not implemented. Coefficients in the planned kits are multipliers of each class's listed base `dmg`, not guaranteed live output. Listed raw examples omit random rolls, crits, buffs, defenses and path/rank upgrades. The Mage splash, Warrior W/R target counts are uncapped in their loops. Ranger Arrow Rain and Mage/Rogue fields depend on repeated tick logic once implemented. Some planned ability fields (slow, heal, shield, projectile falloff) have no implemented class combat path yet.

## Editor targets (provisional starting knobs)

Defense here is a **future target mitigation fraction**: 0.10 means multiply incoming damage by 0.90. The current game has no general defense system; only Crab's directional 0.5 frontArmor exists. Keep this distinction explicit in a future editor.

| Enemy tier | Starting HP | Defense target |
|---|---:|---:|
| Normal | 60 | 0% |
| Tough | 180 | 20% |
| Boss | 1,600 | 10% |

| Class | Starting HP target | Defense target | Target sustained single-target DPS |
|---|---:|---:|---:|
| Warrior | 200 | 10% | 35 |
| Ranger | 175 | 5% | 34 |
| Mage | 160 | 0% | 36 |
| Rogue | 165 | 5% | 38 |
| Keeper | 185 | 10% | 30 |

| Enemy target | Target damage per second |
|---|---:|
| Normal | 6 |
| Tough | 12 |
| Boss | 18 |

These are baseline tuning targets, not current implemented defense values or performance promises. Class DPS targets assume one target, neutral defense, no crit/buff/pet/gear, and sustained attacks with cooldowns used when ready. They are round design goals, selected near the existing Warrior basic rate (22 / 0.48 ≈ 45.8 raw DPS before live random/crit); they are not calculated from unfinished class skills. To keep class tuning easy, adjust each target directly. No hidden multipliers are encoded in the data.

### Derived checks using target numbers only

- Normal kill time: 60 HP ÷ 35 Warrior DPS ≈ 1.71 s; Ranger 60 ÷ 34 ≈ 1.76 s; Mage 60 ÷ 36 ≈ 1.67 s; Rogue 60 ÷ 38 ≈ 1.58 s; Keeper 60 ÷ 30 = 2 s. This is the ideal single-target DPS check, not a time-to-kill prediction for live combat.
- Against a normal enemy dealing 6 raw DPS, expected incoming damage is 6 × (1 − class defense). Hero survival from full HP is HP ÷ incoming DPS: Warrior 200 ÷ 5.4 ≈ 37.0 s; Ranger 175 ÷ 5.7 ≈ 30.7 s; Mage 160 ÷ 6 = 26.7 s; Rogue 165 ÷ 5.7 ≈ 28.9 s; Keeper 185 ÷ 5.4 ≈ 34.3 s. This deliberately excludes regeneration, potions, dodge, enemy misses and pathing.
- Tough target kill check for Warrior: 180 ÷ (35 × 0.8) ≈ 6.43 s. Boss check for Warrior: 1,600 ÷ (35 × 0.9) ≈ 50.8 s. Defense is applied to the attacker here, per the future target model. Current code only applies damage reduction to attacks against the crab's front, not to player outgoing hits generally, so these are editor-side checks until a defense rule exists.

## Current data flags (report only)

- Warrior basic attack: 22 ÷ 0.48 = 45.8 raw DPS before random/crit; already above its proposed target 35. Live `damageEnemy` adds ±10% random and 12% base crit chance at 1.8×, so real mean damage is higher than raw baseline. The configured `crit` does not apply to enemy attacks.
- Warrior Cleave: 39.6 raw per hit on a 3 s cooldown, before random/crit. Warrior Spin Attack has 8 nominal ticks × 15.4 = 123.2 damage per enemy per activation, or 15.4 ideal DPS over its 8 s cooldown before random/crit. Actual tick count may vary with frame timing.
- Warrior Jump Attack: 48.4 raw per target per 10 s cooldown, and up to every enemy in 4 m, with stun/knockback. War Cry is 57.2 raw per target, affects every enemy in 7.5 m, then doubles Warrior damage for 8 s. In a boss plus adds pack it can scale sharply with target count; target count is uncapped by code.
- Enemy base effective HP at wave 1: Sailor 48 (40+8); Archer 36 (30+6); Crab 154 (130+24). Captain 1,500; Frost Troll 1,800. Wave growth and extra targets make later waves differ.
- Enemy base nominal damage: Sailor 7.5 / 1.2 = 6.25 DPS; Archer 12 / 2.4 = 5 DPS per arrow cadence (arrows can miss); Captain 16 / 1.6 = 10 DPS; Frost Troll 18 / 1.8 = 10 DPS. At wave 1, sailor and archer hits use dmg + wave×dmgW, so sailor 7.5 and archer 12. Crab 16.5 / 1.8 ≈ 9.17 DPS, but its front armor halves player hits. Frost Troll may summon crew and has additional phase damage. Captain hooks and troll waves have separate mechanics, so their total DPS is not represented by melee cadence.
- Levels and equipment change damage and health; companion/pet, path and rank upgrades also change practical output. Those are omitted from the baseline targets to isolate a first-pass comparison.

## Resource and boss limits

All class abilities use cooldowns and have no mana or energy costs. Keep that as the baseline rule. Cooldowns gate repeated actions; adding mana would create another resource bar and balancing system without a current design need. Boss healing can be governed by a per-phase integer limit (for example, `maxHealsPerPhase: 1`) plus a fixed heal amount and a once-only phase trigger. No phase-healing value is present in the current enemy data, so this is a future rule, not an inferred current mechanic.

## Unclear or not implemented

- Only Warrior is playable. Other class stats and kits are proposed catalog values, not implemented combat.
- No general player defense value, enemy defense value, mana, or energy exists in the live combat formula.
- Damage per second against multiple enemies is intentionally not used as a target. Uncapped AoE makes it depend on pack size.
- Warrior attack cadence is tied to animation/game-loop behavior. Actual crit and random roll outcomes vary.
- Damage-over-time, healing, slowing, ability cost, target caps for several skills, and class-specific defense are not fully implemented. Do not treat catalog fields as proven live behavior.
