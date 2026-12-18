# Ability upgrades — numerical rank preview

Generated here from the proposed data for easy review. The canonical definitions are in [abilityUpgrades.js](../../js/data/abilityUpgrades.js); if they change, regenerate this reference rather than wiring these numbers into game code.

Rank 0 is automatic, ranks 1–3 each consume one earned point. Hero level gates: 4 / 10 / 18. Each row shows every field that changes; other fields carry over from the previous rank. × is a multiplier of current damage (including heal/shield quantities); percentage values are absolute fractions.

Paths add their modifiers *after* ranks. Existing Warrior numbers at rank 0 match the current cooldowns and baseline skill shape; proposed class abilities are not live. See [class paths](class-paths.md) for point grants, implementation and ordering.

| Class · ability | Rank 1 (level 4) | Rank 2 (level 10) | Rank 3 (level 18) |
|---|---|---|---|
| Warrior · Cleave (Q) | damage 1.8× → 2× | range 3.4 m → 3.8 m; arc 120° → 140° | cooldown 3 s → 2.6 s; damage 2× → 2.2× |
| Warrior · Spin Attack (W) | damage per tick 0.7× → 0.76× | radius 3 m → 3.4 m | duration 2 s → 2.25 s; cooldown 8 s → 7.5 s |
| Warrior · Jump Attack (E) | damage 2.2× → 2.4× | radius 4 m → 4.5 m; range 9 m → 10 m | cooldown 10 s → 9 s; damage 2.4× → 2.6× |
| Warrior · War Cry (R) | damage 2.6× → 2.9× | buff duration 8 s → 9 s; radius 7.5 m → 8 m | cooldown 60 s → 55 s; buff duration 9 s → 10 s |
| Ranger · Piercing Shot (Q) | damage 1.65× → 1.85× | width 0.9 m → 1.2 m; max targets 3 → 4 | cooldown 3 s → 2.7 s; damage 1.85× → 2.05× |
| Ranger · Arrow Rain (W) | radius 3 m → 3.4 m | damage per tick 0.65× → 0.75× | duration 3 s → 3.5 s; cooldown 8 s → 7.5 s |
| Ranger · Quickstep (E) | range 5 m → 5.8 m | movement bonus 12% → 18%; buff duration 3 s → 4 s | cooldown 10 s → 8.5 s |
| Ranger · Star Volley (R) | damage per volley 1.15× → 1.3× | radius 5 m → 5.8 m | volleys 4 → 5; cooldown 60 s → 55 s |
| Mage · Firebolt (Q) | damage 1.65× → 1.85× | splash radius 1.8 m → 2.3 m; splash damage 0.5× → 0.6× | cooldown 3 s → 2.7 s; damage 1.85× → 2.05× |
| Mage · Frost Nova (W) | radius 4 m → 4.5 m | damage 1.55× → 1.8×; slow duration 3 s → 3.5 s | cooldown 8 s → 7 s; slow 30% → 40% |
| Mage · Arc Step (E) | range 6 m → 7 m | self shield 0.8× → 1.1×; radius 2 m → 2.4 m | cooldown 10 s → 8.5 s; damage 1.1× → 1.35× |
| Mage · Stormfall (R) | damage per tick 0.75× → 0.85× | radius 5 m → 6 m | duration 4 s → 4.5 s; cooldown 60 s → 55 s |
| Rogue · Twin Strike (Q) | damage per hit 0.95× → 1.08× | range 2.8 m → 3.1 m; arc 100° → 120° | cooldown 3 s → 2.6 s; damage per hit 1.08× → 1.18× |
| Rogue · Venom Cloud (W) | damage per tick 0.9× → 1.05× | radius 3 m → 3.6 m; slow 15% → 20% | duration 4 s → 5 s; cooldown 8 s → 7.5 s |
| Rogue · Shadowstep (E) | range 6 m → 7 m | damage 1.25× → 1.55×; radius 2 m → 2.5 m | cooldown 10 s → 8.5 s |
| Rogue · Nightfall (R) | damage per hit 1.25× → 1.4× | radius 5 m → 5.8 m | hits 4 → 5; cooldown 60 s → 55 s |
| Keeper · Briar Lash (Q) | damage 1.65× → 1.85× | width 1.2 m → 1.5 m; max targets 3 → 4 | cooldown 3 s → 2.7 s; damage 1.85× → 2.05× |
| Keeper · Pack Signal (W) | damage 2.4× → 2.7× | radius 3.5 m → 4.2 m; slow duration 2 s → 2.5 s | cooldown 8 s → 7 s; damage 2.7× → 3× |
| Keeper · Guardian Bond (E) | self shield 1.4× → 1.65×; ally shield 1× → 1.2× | radius 6 m → 7 m; shield duration 4 s → 5 s | cooldown 10 s → 9 s; ally shield 1.2× → 1.4× |
| Keeper · Wildheart Bloom (R) | damage 3.5× → 3.9× | radius 6 m → 7 m; ally heal 2.1× → 2.5× | cooldown 60 s → 55 s; damage 3.9× → 4.4× |
| Shared · Dodge (Space) | move speed 16 m/s → 17 m/s | cooldown 3 s → 2.8 s | duration 0.3 s → 0.32 s; cooldown 2.8 s → 2.6 s |

Dodge is a shared movement skill; basic attacks and the regular health potion are not ranked. Dodge distance is speed × duration before collisions (rank 0: 4.8 m; rank 1: 5.1 m; rank 3: 5.44 m). No new ability bar slots or mandatory combos.
