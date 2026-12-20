// Hero base stats from class, level and form (pure rules, no rendering; a co-op server can run this too).
// Numbers live in js/data/classStats.js. Gear, Tidestones and souls are added on top in recalc (js/main.js).
import { CLASS_STATS, FORM_STATS, STAT_CAPS } from './data/classStats.js';
import { RENAMED_CLASSES, formOf } from './data/classLines.js';

const KEYS = ['hp', 'dmg', 'crit', 'critMul', 'as', 'ms', 'regen', 'dr', 'heal', 'pet'];

// One stat at a level: [at level 1, average gain per level to 40, curve] (see classStats.js).
export function grow([lv1, perLv, curve], lvl) {
  const t = Math.max(0, (lvl || 1) - 1) / 39;
  return lv1 + perLv * 39 * Math.pow(t, curve);
}

const r3 = v => Math.round(v * 1000) / 1000;

// A class's base stats at a level, with an optional form id (e.g. 'gladiator'). Returns the same field names
// the hero state uses: maxHp, dmg, crit, critMul, as, ms, regen, dr, heal, pet.
export function classStatsAt(cls, lvl = 1, formId = null) {
  const c = CLASS_STATS[RENAMED_CLASSES[cls] || cls] || CLASS_STATS.warrior, s = {};
  for (const k of KEYS) s[k] = grow(c[k], lvl);
  const f = (formId && FORM_STATS[formId]) || {};
  s.hp *= 1 + (f.hpPct || 0); s.dmg *= 1 + (f.dmgPct || 0);
  for (const k of KEYS) if (k !== 'hp' && k !== 'dmg' && f[k]) s[k] += f[k];
  for (const k in STAT_CAPS) s[k] = Math.min(STAT_CAPS[k], s[k]);
  return { maxHp: Math.round(s.hp), dmg: Math.round(s.dmg), crit: r3(s.crit), critMul: r3(s.critMul), as: r3(s.as), ms: r3(s.ms),
    regen: Math.round(s.regen * 10) / 10, dr: r3(s.dr), heal: r3(s.heal), pet: r3(s.pet), form: formId || null };
}

// The hero's own base stats right now (class + level + current form).
export const heroBase = hero => classStatsAt(hero?.cls, hero?.lvl || 1, formOf(hero)?.id);
