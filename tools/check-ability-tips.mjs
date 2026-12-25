// Every ability any class or form can have on its bar needs a sentence, and every {number} in it must exist.   node tools/check-ability-tips.mjs
import { ABILITIES } from '../js/data/abilityUpgrades.js';
import { ABILITY_TIPS } from '../js/data/abilityTips.js';
import { CLASSES } from '../js/data/classes.js';
import { CLASS_LINES } from '../js/data/classLines.js';
const ids = new Set(['dodge', ...Object.keys(ABILITIES)]), bad = [];
for (const c of Object.values(CLASSES)) for (const id of Object.values(c.loadout || {})) ids.add(id);
for (const l of Object.values(CLASS_LINES)) for (const f of [l.start, ...Object.values(l.branches).flatMap(b => [b.advanced, b.evolved])]) for (const id of Object.values(f.kit || {})) ids.add(id);
for (const id of ids) {
  const t = ABILITY_TIPS[id]; if (!t) { bad.push(id + ': no sentence'); continue; }
  if (t.length > 125) bad.push(`${id}: ${t.length} letters, too long to read in a fight`);
  if ((t.match(/[.!?](\s|$)/g) || []).length > 2) bad.push(id + ': more than two sentences');
  if (/[·—–%]/.test(t)) bad.push(id + ': a sign we don\'t use');
  for (const [, f] of t.matchAll(/\{(\w{2,})\}/g)) if (!(ABILITIES[id].base[f] > 0)) bad.push(`${id}: {${f}} is not one of its numbers`);
}
if (!ABILITY_TIPS.potion) bad.push('potion: no sentence');
for (const id of Object.keys(ABILITY_TIPS)) if (id !== 'potion' && !ids.has(id)) bad.push(id + ': no such ability');
console.log(bad.length ? bad.join('\n') : `all ${ids.size} abilities and the potion have their sentence`); process.exit(bad.length ? 1 : 0);
