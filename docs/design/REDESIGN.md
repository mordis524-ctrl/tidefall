# Tidefall redesign: class lines, looks, Tidestones, souls, elites (owner-approved, Dec 19)

Source of truth for the owner's design doc "Tidefall class lines, looks and Tidestones" (Claude Doc). This file is the copy agents read.
Rules that always apply: AGENTS.md (no real money, data-driven, 9/10 quality bar, max 2 attempts, test only what you changed).

## Core idea
Your class is your look. Each class line has a fixed hero model per form; armor never changes the body. The only gear is a weapon socketed with Tidestones. Enemy souls fill a Soul Altar in place of rings and armor. Players personalize with dye and auras.

## Class lines (decided)
| Starting class | Gender (alpha, fixed for the line) | Branch A at 20 -> evolved at 40 | Branch B at 20 -> evolved at 40 | Stand-in model now |
| --- | --- | --- | --- | --- |
| Warrior | male | Gladiator -> Champion | Emperor -> Warlord | hero_m_knight (heroMKnight) |
| Rogue | female | Assassin -> Nightblade | Poisonblade -> Venom Queen | hero_f (heroF) |
| Ranger | female | Marksman -> Deadeye | Storm Archer -> Tempest | hero_f (heroF) |
| Mage | male | Pyromancer -> Inferno Lord | Frostweaver -> Winter Sovereign | hero_m_robe (heroMRobe) |
| Summoner (replaces Keeper) | male | Elementalist -> Archon | Necromancer -> Lich King | hero_m_robe (heroMRobe) |
- Advance at level 20, evolve at 40 (XP tuned later). Each form is its own complete model (owner makes them in Meshy; stand-ins until then).
- Advancing always changes the ultimate (new, or a big addition), plus 1 or 2 other skills depending on the class. Evolving upgrades those. The alpha builds only the system and the starting classes; branch kits come later (Warrior line first).
- Re-pick your branch in town: first pick free, then gold. Keeps level, weapons, pets, souls.
- Class-up is a big moment: flash, the new model appears, a title card.
- Hero creation: pick a class (class sets gender in the alpha), hair color, starting dye. Old class paths (js/data/classPaths.js number boosts) are replaced.

## Looks
- Dye: each class model gets a dye map (a hidden mask texture) with 3 zones: main (cloth/plate), trim (edges, straps, belts), metal (buckles, studs, crowns). Dye swaps color but keeps the model's own light and shade. Skin, face, hair, eyes never take dye. Reuse ideas from js/armorDye.js. Basic colors buyable in town shops; special dyes (metallic shine, slow color shift, faint glow) are rare finds. Rarity decided after a dye test page with the real models.
- Auras: looping cosmetic effects around the hero (petal drift, rune orbit, ember wake, frost breath, shadow veil, starfall crown). One at a time. Earned, never bought; mostly from cosmetic souls. Each aura is an Animation Library look.

## Weapons and Tidestones
- One weapon slot. No rings, no armor, no off-hand loot (off-hands only as part of a class model's look).
- Rarity sets sockets: Common 1, Magic 2, Rare 3, Epic 3, Legendary 4. Named weapons (Last Watch) have fixed sockets and one power.
- Weapon base gives damage and attack speed only. Weapons come from boss treasure, the Gambler and quests. Mostly find-and-replace; higher tiers reuse a model recolored. (Later: a few rare "living weapons" that level and evolve in 3 stages, same model grown up in code.)
- Tidestones drop from bosses (always) and elites (sometimes, about 1 in 4). Each has one effect, ranks I to V. Starter 12: Ember (fire damage), Frost (slow on hit), Storm (chance of lightning chain), Venom (poison over time), Tide (health), Bulwark (defense), Swift (move speed), Fury (crit chance), Leech (life on hit), Echo (cooldown speed), Gold (gold found), Bloom (healing received).
- The Stonecutter (town service): socket/unsocket free, combine 3 of a stone into the next rank. Stones move with you when you swap weapons.
- Stonewords: certain stones in order on one weapon make a special effect. Starter 5: Thunderspin (Storm, Echo: spin/area ability throws a lightning chain every second), Frostbite Edge (Frost, Fury, Frost: crits on slowed enemies freeze 1 s, not bosses), Wildfire (Ember, Ember, Swift: kills burst into spreading fire), Undertow (Tide, Leech, Bulwark: below 30% health a water shield absorbs the next big hit, 60 s cooldown), Stormcaller's Crown (Storm, Storm, Echo, Fury: ultimate calls a lightning storm). Class-free. A Stonewords book fills in only after you discover one.

## Health and defense
Mostly from class and level (tank lines much tougher). Tide and Bulwark stones and souls add to it. Pets keep their bonuses.

## Souls
- Every enemy type has a soul: all current enemies (sailor, archer, crab, skeleton, frostTitan, frostColossus) and the three bosses (captain, iceTroll, emberTyrant).
- Drop: a glowing orb on death (rarity color, soft chime); walk over it to collect.
- Tiered odds (tunable): normal minion souls 1 in 150; strong minion souls 1 in 400; elite kills 1 in 25 for that enemy's soul; boss souls 1 in 15 to 1 in 25 by boss; a few legendary souls about 1 in 100 boss kills.
- Soul Altar per hero: 1 boss soul in the center + 5 minion souls around it. Minion souls: a stat, a small power, or a cosmetic (auras come from cosmetic souls). Boss souls: one big power tied to that boss. Swap freely in town.
- The Spirit Medium (town): ranks souls I to V using duplicate souls + spirit essence (from releasing unwanted souls). Also sells some souls for boss tokens (every boss kill gives a token); legendary and secret souls are never for sale.
- Soul Codex: every soul; found ones show art and power, the rest are dark silhouettes with the enemy name hidden until met.

## Elites
- Any normal enemy can spawn as an elite, about 1 in 40 spawns (more in hard mode). Bigger, 3x health, gold name over the head.
- Must look dangerous: colored outline matching its trait, slow pulsing glow, a spawn flare (burst of light + warning sound).
- Traits (1 or 2, shown under the name): Frenzied (attacks faster), Frost-Touched (slows on hit), Shielded (blocks the first hits), Vampiric (heals when it hits), Splitting (splits in two at half health), Molten (leaves fire as it walks).
- Drops: a Tidestone about 1 in 4, its own soul more often (1 in 25).

## Discover it yourself
Teach how systems work (short tooltips, a first-time hint each). Hide what is possible: which stonewords exist, which souls exist, rare rotating shop stock, special dyes, super-rare combos. Give hints, not answers (rumors, a book that fills in on discovery, big fanfare on first find).

## Power budget (tunable in the Stats Editor)
Class and level ~60% of a fully geared hero's power; weapon + Tidestones ~25%; souls ~15%. A hero with no upgrades still finishes normal content; hard mode and boss rushes expect all three.

## Existing heroes (one-time save conversion, versioned)
Keep level, gold, pets, weapons. Every armor piece becomes Tidestones (one per Rare-or-better piece) and gold. Class stays; Keeper heroes become Summoner. Past level 20: pick a branch free on the next town visit.

## Undecided / later (do NOT build yet)
- Borrowing ultimates between class lines (rules undecided).
- Ideas for later: a secret boss in plain sight summoned by bringing certain items; a rare surprise boss that can spawn anywhere with a big warning (like Belial in Diablo); a random red portal to an extraction altar (extract a soul or an ultimate); Tidestones that grant or change ultimates; living weapons.
