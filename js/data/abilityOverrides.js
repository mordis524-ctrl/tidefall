// ABILITY LAB SAVES: the owner's edits from the Ability Lab (?lab), applied on top of the default data at startup.
// Stored per browser under tf_ability_lab_v1 (separate from hero saves). The defaults stay in abilityUpgrades.js,
// animations.js and classes.js; "Reset" in the Lab simply removes the saved copy.
// Saved shape: { abilities: {id: ability entry}, animations: {id: animation entry}, loadouts: {classId: {Q, W, E, R}} }
// A saved entry is merged over the default, so new default fields added later still show up.
import { ABILITIES } from './abilityUpgrades.js';
import { ANIMATIONS } from './animations.js';
import { CLASSES } from './classes.js';

const KEY = 'tf_ability_lab_v1';
const clone = o => JSON.parse(JSON.stringify(o));
export const DEFAULTS = {
  abilities: clone(ABILITIES),
  animations: Object.fromEntries(ANIMATIONS.map(a => [a.id, clone(a)])),
  loadouts: Object.fromEntries(Object.entries(CLASSES).map(([k, c]) => [k, { ...c.loadout }])),
};

export function readLab() {
  try { const lab = JSON.parse(localStorage.getItem(KEY)); return lab && typeof lab === 'object' ? lab : {}; } catch { return {}; }
}
export function saveLab(lab) { localStorage.setItem(KEY, JSON.stringify(lab)); }

function mergeAbility(id, saved) {
  const d = DEFAULTS.abilities[id];
  if (!d) return clone(saved);   // a new ability made in the Lab
  return { ...clone(d), ...clone(saved), base: { ...d.base, ...saved.base }, look: { ...d.look, ...saved.look }, ranks: clone(saved.ranks || d.ranks) };
}
function mergeAnimation(id, saved) {
  const d = DEFAULTS.animations[id];
  if (!d) return clone(saved);
  return { ...clone(d), ...clone(saved), settings: { ...d.settings, ...saved.settings }, levels: clone(saved.levels || d.levels || {}) };
}

export function applyLab(lab = readLab()) {
  for (const [id, a] of Object.entries(lab.abilities || {})) if (a && a.base && a.effect) ABILITIES[id] = mergeAbility(id, a);
  for (const [id, a] of Object.entries(lab.animations || {})) {
    if (!a || !a.draw) continue;
    const merged = mergeAnimation(id, a), i = ANIMATIONS.findIndex(x => x.id === id);
    // keep the same object: the effects renderer holds references to these entries
    if (i >= 0) { for (const k of Object.keys(ANIMATIONS[i])) delete ANIMATIONS[i][k]; Object.assign(ANIMATIONS[i], merged); }
    else ANIMATIONS.push(merged);
  }
  for (const [cls, lo] of Object.entries(lab.loadouts || {})) {
    if (!CLASSES[cls]) continue;
    for (const [k, id] of Object.entries(lo || {})) if (['Q', 'W', 'E', 'R'].includes(k) && ABILITIES[id]) CLASSES[cls].loadout[k] = id;
  }
}
applyLab();
