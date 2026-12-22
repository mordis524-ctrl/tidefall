// COMBO RULES: counting basic attacks in a row and how hard the next one hits. Pure rules: no drawing, no sound, no
// game state of its own, so a co-op server can run it for every hero. Numbers in js/data/combos.js.
//
//   const s = newStreak();                    one per hero
//   nextHit(s, combo)  -> { big, multiplier } what the next basic hit does (asking changes nothing)
//   landed(s, combo)   -> { big, ready }      call once when that hit really did damage (ready = the next one is big)
//   tickStreak(s, combo, dt)                  every frame: a pause that is too long starts the count over
//   resetStreak(s)                            death, new run, new zone
import { COMBOS } from './data/combos.js';

// The combo of a class form (id from js/data/classLines.js), or null: then every hit is a normal one.
export const comboFor = formId => Object.values(COMBOS).find(c => c.forms.includes(formId)) || null;

export const newStreak = () => ({ hits: 0, idle: 0 });
export function resetStreak(s) { s.hits = 0; s.idle = 0; }

const isBig = (s, combo) => !!combo && s.hits + 1 >= combo.everyHits;

export function nextHit(s, combo) {
  const big = isBig(s, combo);
  return { big, multiplier: big ? combo.damageMultiplier : 1 };
}

export function landed(s, combo) {
  if (!combo) { resetStreak(s); return { big: false, ready: false }; }
  const big = isBig(s, combo);
  s.hits = big ? 0 : s.hits + 1; s.idle = 0;
  return { big, ready: !big && isBig(s, combo) };
}

export function tickStreak(s, combo, dt) {
  if (!s.hits) return;
  s.idle += dt;
  if (!combo || s.idle > combo.pauseSeconds) resetStreak(s);
}

// One plain sentence for the class text, written from the numbers so it is always right.
const NTH = ['', '', 'second', 'third', 'fourth', 'fifth', 'sixth'];
export function comboText(formId) {
  const c = comboFor(formId); if (!c) return '';
  return `Every ${NTH[c.everyHits] || c.everyHits + 'th'} hit in a row strikes for ${c.damageMultiplier}x damage.`;
}
