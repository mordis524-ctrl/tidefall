# Classes, paths and ability ranks

Design proposal, not wired into the game. Preserve Warrior's current kit and save ID. The other classes need their attacks, models, weapons, icons and progression tested before being made selectable. The [class catalog](../../js/data/classes.js) is the source for base identities, weapons, roles, starting stats, companion budget and skill IDs. [Path data](../../js/data/classPaths.js) owns all choices, gates, gold fees and modifiers; [ability data](../../js/data/abilityUpgrades.js) owns proposed ability fields and rank patches. The documents explain the experience; don't copy the tables into menu code.

## Five base classes

| Class | Weapon | Identity and party role | Q / W / E / R |
|---|---|---|---|
| Warrior (live) | Sword | Durable melee, pack control, burst rally | Cleave / Spin Attack / Jump Attack / War Cry |
| Ranger | Bow | Ranged damage, area control, distance management | Piercing Shot / Arrow Rain / Quickstep / Star Volley |
| Mage | Staff | Elemental projectile and area spells; optional healing | Firebolt / Frost Nova / Arc Step / Stormfall |
| Rogue | Daggers | Fast melee, poison damage and repositioning | Twin Strike / Venom Cloud / Shadowstep / Nightfall |
| Keeper | Totem staff | Companion-focused flexible damage, shields and healing | Briar Lash / Pack Signal / Guardian Bond / Wildheart Bloom |

All five can complete expeditions solo. Use the current controls and cooldown-only approach, no mana, rotations that require timing combos, or extra hotbar slots. Hold left-click on an enemy to basic attack; ranged attacks stop at their own preferred range. Space is shared Dodge; 2 is the existing common potion. Each planned class starts with its own kit rather than borrowing Warrior's attacks. Equipped weapons and armor remain compatible with the current seven-slot inventory; dagger pairs and totem staff are visual weapon families and don't imply extra equipment slots.

Keeper implements the earlier [pet budget proposal](pets.md): up to three active pets, a total of 120% of one companion's power divided equally between all active pets, including passives, with shared utility cooldowns. Other classes have one companion and 100%. Never multiply hero ability damage or shielding by the number of pets. Keeper commands produce one hero-owned effect regardless of pet count; pets who are down contribute no active power but their budget does not redistribute until deliberately changing equipped pets in town. Pet rarity is never a damage multiplier.

## Two milestones, three paths per class

At level 20 the hero picks one **primary** path; at level 40 they choose one different **secondary** path from the same three choices. Primary grants the full row of numerical modifiers; secondary grants its smaller identity bonus. Both stay tied to the original class; a Paladin/Gladiator is still a Warrior and uses Warrior equipment and skills. Level 40 doesn't automatically upgrade or replace the first choice. You can defer a choice indefinitely and play the base class.

| Class | Primary/secondary choices | Example primary effects (additional to ability ranks) |
|---|---|---|
| Warrior | Paladin · Gladiator · Vanguard | Paladin: War Cry shields for 12% target max HP; Jump grants 1.2× damage worth of shield. Gladiator: Cleave +0.35× and Spin tick +0.14×. Vanguard: Jump +0.6 m radius, +0.3 s stun, −0.5 s cooldown. |
| Ranger | Marksman · Storm Archer · Trailwarden | Marksman: Piercing Shot +0.35×, +2 m range. Storm Archer: Arrow Rain tick +0.15×, Star Volley +0.7 m. Trailwarden: Rain slows 25 percentage points for 1.2 s; Quickstep −1 s. |
| Mage | Pyromancer · Frostweaver · Lightkeeper | Pyromancer: Firebolt direct hit ignites for 0.22×/s over 3 s and +0.4 m splash. Frostweaver: Nova +15 percentage points slow, +1 s duration; Arc Step shield +0.5×. Lightkeeper: Nova heals 1.4×, Stormfall heals 0.25× per tick. |
| Rogue | Assassin · Poisonblade · Duelist | Assassin: Twin Strike +0.18× per hit, Shadowstep +0.3×. Poisonblade: Venom Cloud +0.2×/tick, +0.5 m radius. Duelist: Shadowstep shield 1.2× for 3 s, Dodge −0.25 s. |
| Keeper | Wildcaller · Beastwarden · Lifebinder | Wildcaller: Pack Signal +0.5×, Briar Lash +1 target. Beastwarden: ally shield +0.45×, shield +1 s. Lifebinder: Wildheart Bloom heal +0.9× and +1 m radius. |

### Choose and re-pick

In the Hall in town preview all current and future paths with exact stat differences and a short animation or text description. At level 20 and 40, first selection is free. **First re-pick per hero is free** (one total, persistent); subsequent primary re-picks deduct 250 earned gold, secondary re-picks deduct 500. If changing both in the same confirmed transaction use the higher applicable fee, not both fees. The first choice of a previously unselected slot never spends the free re-pick. Choosing the same selection does nothing.

No path changes mid-fight, no reset of cooldowns, no reroll of gear, no stat growth changes and no removal of earned ability ranks, equipment, pet progress or cosmetics. At level 40 swapping the primary to the current secondary requires selecting a different secondary together; if the selected pair is unchanged the action is a no-op. Validate class, level, town, distinct paths, sufficient gold and saved hero ID before committing. On failed persistence, restore both gold and selections. No timers or external currency.

Example: level-20 Warrior chooses Paladin, then tries Gladiator for free, then tries Vanguard using 250 earned gold. At 40 they select Paladin as the second path for free; replacing it with Gladiator later uses 500 earned gold. Path choices are per hero, not account-wide.

## Ability rank rules (proposed)

Every Q/W/E/R ability and shared Dodge has rank 0 plus three sequential *earned* improvements. Spend one point per rank, earn 1 point per two hero levels from level 2 through 40, with rank gates at 4 / 10 / 18. Ranks must be unlocked sequentially. At level 20 a hero has 10 points, so choosing where to invest matters; by level 30 all 15 ranks of five abilities can be unlocked, leaving 5 points at 40 for future content. Refund spent points freely in town and allow them to be reassigned, not in combat. Do not reset a running cooldown by refunding. Basic attacks and potion remain fixed controls/equipment scaling; neither is an additional ranked skill.

The [rank data](../../js/data/abilityUpgrades.js) lists numbers as absolute field replacements, not cumulative additive values. Start from base; apply rank 1 then rank 2 then rank 3 up to the purchased rank. Apply primary then secondary path modifiers as additions to the resulting field values. For example rank-3 Cleave is 2.2× damage, 3.8 m, 140° and 2.6 s, and Gladiator primary makes its damage 2.55×. Vanguard secondary only affects Jump. The shared Dodge is keyed as `S` in the legacy cooldown system, shown as Space.

Preview rank 0 → 1 → 2 → 3, show each changed value and leave unchanged fields visible. The full numeric table is in the data, with a human-readable breakdown in [ability-upgrades.md](ability-upgrades.md).

### Combat/integration contract

- Damage/heal/shield multipliers reference current derived hero damage (including gear). Damage crit/variance and boss rules remain in the combat system; healing and shield numbers don't crit or get War Cry's damage buff. A fraction such as .30 means 30%, not thirty points. A max-HP shield uses the recipient's max HP, others use caster damage. War Cry has a data-defined ally shield duration. Round once after calculations, and don't apply both rank and hardcoded base values.
- Enemy targeting uses server/host authority, stable target order (distance then ID), one hit per target per declared pulse/volley, and signed cast/target IDs. Shots and area effects don't accidentally aggro unengaged packs more than the ordinary skill would. Radius/range are world metres, arcs are full widths, max targets is a cap. Ground skills clamp casts to range and a valid zone position; dash follows collision, blink/leap use a walkable landing and cannot cross locked zone boundaries. Only Dodge owns its normal evasion window; do not grant blanket invulnerability to planned mobility skills.
- Periodic ground and moving effects tick once on start, then at equal intervals strictly before their duration ends. Refresh a same-caster same-ability DOT/slow on reapply; don't create multiple overlapping copies from that hero. Pyromancer burns the directly hit target only, ticks once per second starting at impact, refreshes instead of stacking. For different casters, allow individual damage contributions but use strongest slow (ordinary cap 60%, boss cap 15% proposal). Retain actual boss knockback immunity and 0.35 s stun cap. Jump's special crab flip still uses the live three seconds.
- Party heals and shields affect the caster and up to three in-range living allied heroes (owner, then lowest health fraction and stable ID). Never heal enemies, duplicate a recipient, or revive the dead. Party shields of identical source type keep the stronger remaining amount, do not add, and expire on depletion/timeout. Cap each hero's active shield pool at 25% max HP. Apply damage/heal as authored once per cast or tick, not per pet, visual or client. No party composition requirement, no aggro requirement to heal a living ally in an active combat encounter.
- Save proposal: per hero `classProgress: { primary: null, secondary: null, freeRepicksUsed: 0, ranks: {} }`. Keys in ranks are ability IDs; derive earned/remaining points from current level and spend, never save computed stats or a duplicate ability definition. Existing Warrior saves with no classProgress default to rank zero and no paths. Keep `hero.cls` as is. Any future migration should preserve existing equipment/gold/progress and avoid double-applying the saved Warrior base stats. Hero level XP ramps by 1.35 per level today; reaching 20/40 needs a progression pacing pass before these gates go live.
- Host resolves level gains, cooldown timestamps, damage, targets, healing and account/hero persistence. Client requests actions, displays validated state, and plays VFX. Re-pick/refund requires safe town + an idempotent request ID, commits one transaction and never advances the host clock or refills cooldowns. No new global state or renderer dependencies in these definitions.

All numbers for planned classes, path gold and skill ranks are initial balance hypotheses. Playtest solo kill time, boss phase duration, support uptime, ranged targeting, collision and mixed 2–4-player parties before tuning. Keep class changes out of the existing live menu until the corresponding kit is actually implemented.
