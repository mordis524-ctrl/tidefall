import { ENEMIES } from './enemies.js';
import { ABILITIES } from './abilityUpgrades.js';
import { CLASSES } from './classes.js';

export const RULES = {
  level: 1, offset: 2, healthPerLevel: .10, damagePerLevel: .05,
  hardHealth: 1.5, hardDamage: 1.25, hardLegendaryBonus: .04,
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

export function spawnStats(type, wave, partyLevels, zone, config = settings) {
  const base = ENEMIES[type], edit = config.enemies?.[type] || {};
  const rule = config.zones?.[zone] || {};
  let level = edit.level ?? RULES.level;
  if (!base.boss && rule.mode === 'fixed') level = rule.fixed;
  if (!base.boss && rule.mode === 'party') {
    const average = partyLevels.reduce((a,b) => a+b, 0) / partyLevels.length;
    level = Math.max(1, Math.round(average) + rule.offset);
  }
  const hpScale = (1 + (level-1)*RULES.healthPerLevel) * (rule.hard ? RULES.hardHealth : 1);
  const dmgScale = (1 + (level-1)*RULES.damagePerLevel) * (rule.hard ? RULES.hardDamage : 1);
  const damage = edit.dmg ?? base.dmg;
  return { ...base, level, hp: Math.round(((edit.hp ?? base.hp) + wave*base.hpW)*hpScale),
    dmg: Math.round((damage + wave*base.dmgW)*dmgScale),
    spd: [edit.min ?? base.spd[0], edit.max ?? base.spd[1]],
    specialScale: damage/base.dmg*dmgScale };
}
export function legendaryChance(zone) {
  return RULES.legendaryChance + (settings.zones?.[zone]?.hard ? RULES.hardLegendaryBonus : 0);
}
