// LEVEL SCALING: every number for the XP curve, enemy levels, enemy strength per level and difficulty tiers.
// ONE place to tune them. The math that reads them is js/scaling.js (rules only, no drawing), used by
// js/data/creatorStats.js (spawnStats), js/main.js (XP, gold) and js/travel.js (the Normal / Hard toggle).
// Working for the curve (XP per run, hours to 20 and 40) is in HANDOFF.md, "Dec 20 – scaling agent".
import { NEW } from './tonight.js';   // STORY

// ---------- the hero's XP curve ----------
// XP needed to go from level L to L+1 = base + perLevel2 x L x L.
//   Estimate behind it: a run (5 rooms + boss, ~53 mobs) pays ~1,500 XP at level 1 and takes ~10 minutes.
//   Kill XP grows with the enemy's level (xpPerLevel below), so the rate grows too: 400 + 44 L^2 gives
//   level 2 in ~3 minutes, level 10 in ~1.6 hours, level 20 in ~6 hours and level 40 in ~30 hours on Normal
//   (Drowned Keep at your level; the higher floors of Ice Caverns and Ember Depths pay more early on).
// cap: the hero stops gaining levels here (the evolution happens at 40).
// first (UNLOCK, Dec 23, only with the switch `abilityUnlocks`): XP for the first three levels, so a new hero has all four
//   abilities before the Captain: level 2 in the first room, 3 in the second, 4 by the elite room (checked over 3,000 shuffled runs
//   with tools/check-unlocks.mjs). From level 4 on every level costs what it always did.
// demo (EVERSHORE, only with the switch `evershore`; slower since his playtest of Dec 28): level 4 after 12 to 15 fights (a fight = one camp), 5 when the village is won,
//   about 7 at the end of the Keep. Its enemies stand at the hero's own level. Check: node tools/evershore/levels.mjs
export const XP_CURVE = { base: 400, perLevel2: 44, cap: 40, first: { 1: 130, 2: 220, 3: 300 }, demo: { 1: 220, 2: 380, 3: 580, 4: 620, 5: 900, 6: 1250, 7: 1700, 8: 2300, 9: 3100 } };

// ---------- enemy level ----------
// An enemy is the hero's level, never below its zone's floor. Bosses have their own floor (zone floor + boss).
// trail: from `from` on, enemies sit 1 level under the hero for every `per` levels past it
//   (hero 20 = enemies 20, hero 30 = 29, hero 40 = 38), so the top levels feel strong without being trivial.
// Zones not listed here (towns, custom builder zones) use `defaultFloor`.
export const ENEMY_LEVEL = {
  floors: { drownedKeep: 1, iceCaverns: 8, emberDepths: 15 },
  defaultFloor: 1,
  boss: 2,
  trail: { from: 20, per: 10 },
};
// Which boss belongs to which zone: beating it unlocks the zone's higher tiers. Also used to carry over
// old saves that beat bosses before tiers existed.
export const ZONE_BOSSES = { drownedKeep: 'captain', iceCaverns: 'iceTroll', emberDepths: 'emberTyrant' };

// ---------- enemy strength ----------
// Level 1 numbers = the enemy's base plus one wave's growth (hp + hpW, dmg + dmgW in js/data/enemies.js),
// i.e. exactly what room 1 always had. Every level above 1 adds a share of that (straight line, not compounding,
// so it keeps pace with the hero, whose own stats also grow in a straight line: js/data/classStats.js).
//   level 40 enemy = 4.5x health and 3.3x damage of level 1; the hero's base damage grows ~8.6x and health ~5.9x,
//   plus gear, so a level 40 hero kills a little faster than a level 1 hero (power you can feel).
// room: rooms in a run (and waves in ?wave=N test mode) get a bit stronger as you go: +8% per room after the
//   first (rooms 1-4: +0 / +8 / +16 / +24%). Bosses ignore it (their level floor does the job).
export const ENEMY_GROWTH = {
  hpPerLevel: .09,
  dmgPerLevel: .06,
  room: { hp: .08, dmg: .08 },
};

// EVERSHORE (his playtest of Dec 28): every ordinary enemy of the demo has this much more health and damage. Bosses and people with a name of their own (`named`) don't, nor whoever says `soft`.
export const DEMO_FOES = { hp: 1.5, dmg: 1.35 };

// Bosses grow in their own way: js/data/bossRules.js.

// ---------- rewards per kill ----------
// XP = the enemy's xp (js/data/enemies.js) x (1 + xpPerLevel x (level - 1)): a level 40 sailor pays 4.9x a level 1 one.
// Gold per coin drop = a roll between gold.min and gold.max, x (1 + gold.perLevel x (level - 1)), + gold.perRoom per room.
export const KILL_REWARDS = {
  xpPerLevel: .10,
  gold: { min: 3, max: 8, perLevel: .05, perRoom: 1 },
};

// ---------- difficulty tiers ----------
// Picked on the travel screen (Normal / Hard). Each tier multiplies enemy health and damage and the XP and gold
// they pay. unlock: 'always', or 'zoneBoss' = beat that zone's boss once on this hero. `?tier=hard` always works (tests).
// `after` = the tier you must have beaten this zone's boss on (default: any tier). bossHp / bossDmg (optional) = on top, for
// dungeon bosses only.
// Never call Story easy to players.
// STORY (owner, Dec 24; switch `storyMode`): for people who want the world and the story without hard fights. Same places, same
//   bosses, same moves, same warnings; what lands on you hurts far less, and fights are shorter. XP and gold a little smaller.
//   Always open. A boss beaten on Story counts like any other win, so nothing stays locked behind it. How it was tuned, with bots:
//   docs/handover/tonight-play.md. Order in this list = order on screen, and Hard falls back to the row before it where it is locked.
export const TIERS = {
  ...(NEW.storyMode ? { story: { name: 'Story', hp: .8, dmg: .38, bossHp: .95, bossDmg: .95, xp: .85, gold: .85, unlock: 'always', blurb: 'For the story. Fights forgive mistakes.' } } : {}),
  normal: { name: 'Normal', hp: 1, dmg: 1, xp: 1, gold: 1, unlock: 'always' },
  hard:   { name: 'Hard', hp: 1.6, dmg: 1.3, xp: 1.4, gold: 1.4, unlock: 'zoneBoss' },
};
export const DEFAULT_TIER = 'normal';

// ---------- chest gold (SCALING, Dec 20 level fix) ----------
// Treasure-room coins and the boss treasure's gold follow the enemy level and the tier, the same way kill gold does:
//   gold x (1 + perLevel x (level - 1)) x the tier's gold (Hard +40%).
//   Treasure room: level = the run's mobs (the last one you killed); boss treasure: the boss's own level.
// roomStep: treasure-room gold also grows +10% per run room level (the rule it always had: room 4 = +40%).
export const CHEST_GOLD = { perLevel: .05, roomStep: .1 };

// ---------- pet XP (SCALING, Dec 20 level fix) ----------
// Pets have their own flat curve (js/data/pets.js PET_RULES.xpPerLevel), so they must NOT get the hero's extra XP for
// higher-level enemies, or they max out far faster than before. A pet gets the kill's XP without the level bonus
// (the enemy's own xp, elite bonus included) + perRoom x the room level: exactly what pets got before level scaling.
// tier: true = pets share the tier's XP bonus (Hard +40%), false = Normal pace on every tier.
// Owner (Dec 21): false. Pets should not level faster on Hard; a new pet-raising system will replace kill XP later.
export const PET_XP = { perRoom: 2, tier: false };
