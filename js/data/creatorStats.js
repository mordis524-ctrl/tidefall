import { ENEMIES } from './enemies.js';
import { ABILITIES } from './abilityUpgrades.js';
import { CLASSES } from './classes.js';
import { enemyLevel, enemyStats, bossOver } from '../scaling.js';

export const RULES = {
  // SCALING: health/damage per level and the Hard tier's numbers moved to js/data/scaling.js
  level: 1, offset: 2, hardLegendaryBonus: .04,
  legendaryChance: .01, slam: 38, slamPerPhase: 8, tide: 32
};
export const enemyTypes = ENEMIES;
export const attacks = { basic: { name: 'Basic attack', multiplier: CLASSES.warrior.basicAttack.damageMultiplier } };
for (const id of Object.values(CLASSES.warrior.loadout)) {
  const { name, base } = ABILITIES[id];
  attacks[id] = { name, multiplier: base.damageMultiplier ?? base.damageMultiplierPerTick };
}

const key = 'tf_creator_stats_v1';
export function readSettings() {
  try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
}
export function saveSettings(settings) { localStorage.setItem(key, JSON.stringify(settings)); }
export const settings = readSettings();

export function attackScale(id, config = settings) {
  if (!Object.hasOwn(attacks, id)) return 1;
  const pct = config.attacks?.[id];
  return pct == null ? 1 : pct / (100 * attacks[id].multiplier);
}

// An enemy's numbers for one spawn. The level, health, damage and XP math is js/scaling.js (numbers in
// js/data/scaling.js); this wrapper only layers the Creator's Stats Editor overrides (tf_creator_stats_v1) on top:
//   enemy row: base health / damage / speeds; a row Level above 1 pins that enemy to that level.
//   zone row:  'fixed' = every mob at one level, 'party' = party level + offset (old modes, still honored),
//              default ('enemy') = the new rule: hero level, never below the zone's floor (enemyLevel).
//              Its Hard checkbox forces the Hard tier in that zone.
// room = the run room's level (or the ?wave=N wave); tier = 'normal' | 'hard' (js/data/scaling.js TIERS).
export function spawnStats(type, room, partyLevels, zone, tier = 'normal', config = settings) {
  const base = ENEMIES[type], edit = config.enemies?.[type] || {};
  const rule = config.zones?.[zone] || {};
  const party = partyLevels.reduce((a,b) => a+b, 0) / Math.max(1, partyLevels.length);
  let level = enemyLevel(party, zone, !!base.boss);
  if (edit.level > RULES.level) level = edit.level;
  else if (!base.boss && rule.mode === 'fixed') level = rule.fixed;
  else if (!base.boss && rule.mode === 'party') level = Math.max(1, Math.round(party) + rule.offset);
  if (rule.hard && tier === 'normal') tier = 'hard';
  const damage = edit.dmg ?? base.dmg;
  const s = enemyStats({ ...base, baseHp: edit.hp ?? base.hp, baseDmg: damage }, level, tier, room,
    base.boss && !(edit.level > RULES.level) ? bossOver(party, zone) : undefined);   // a boss pinned to a level keeps that level's numbers
  return { ...base, level: s.level, tier: s.tier, room, hp: s.hp, dmg: s.dmg, xp: s.xp,
    spd: [edit.min ?? base.spd[0], edit.max ?? base.spd[1]],
    specialScale: damage/base.dmg*s.dmgMul };
}
export function legendaryChance(zone) {
  return RULES.legendaryChance + (settings.zones?.[zone]?.hard ? RULES.hardLegendaryBonus : 0);
}
