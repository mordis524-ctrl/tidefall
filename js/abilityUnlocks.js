// LEARNING YOUR ABILITIES: which ability a hero may use. Pure rules, no drawing; numbers in js/data/abilityUnlocks.js.
//   opensAt(cls, slot)       the level a slot opens at
//   isOpen(hero, slot)       may this hero use it now?
//   opensNow(hero, level)    the slots that open on reaching `level`, in key order
//   keepLearned(hero, slots) once per hero, when a save is loaded
// hero.learned = { v: 1, kept: ['W'], all?: true }   kept = slots an older hero already had skill points in when the locks came;
//   all = a test hero with everything (js/game/boot.js), never saved. A hero has no `learned` while the switch is off.
import { NEW } from './data/newLooks.js';
import { OPENS, CLASS_OPENS } from './data/abilityUnlocks.js';

export const SLOTS = Object.keys(OPENS);
export const opensAt = (cls, slot) => CLASS_OPENS[cls]?.[slot] ?? OPENS[slot] ?? 1;
export function isOpen(h, slot, level = h?.lvl || 1) {
  if (!NEW.abilityUnlocks || !h) return true;
  return level >= opensAt(h.cls, slot) || !!h.learned?.all || !!h.learned?.kept?.includes(slot);
}
export const opensNow = (h, level) => SLOTS.filter(k => opensAt(h?.cls, k) === level && !isOpen(h, k, level - 1));
// slots = { Q: abilityId, ... }. Runs before js/skills.js syncSkills tidies the ranks, so an old hero's points still count.
export function keepLearned(h, slots) {
  if (!NEW.abilityUnlocks || h.learned?.v) return;
  const p = h.classProgress || {};
  h.learned = { v: 1, kept: SLOTS.filter(k => p.ranks?.[slots[k]] > 0 || p.tree?.aw?.[slots[k]] != null) };
}
