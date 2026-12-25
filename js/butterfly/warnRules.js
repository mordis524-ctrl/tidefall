// WHOM THE BUTTERFLY WARNS ABOUT. Pure rules: no three.js, no page. Numbers and words: js/data/butterflyFriend.js.
// Saved per hero, only while the switch is on: hero.flutter = { warned: { [boss id]: 1 }, met, n }   met = the first moment is over, n = the short lines so far
import { SAYS, WARN } from '../data/butterflyFriend.js';
import { awake, bossId, dangerOf, isSecret, winsOver } from '../marks/markRules.js';

export function openFlutter(hero) {
  const b = hero.flutter, ok = b && typeof b === 'object' && !Array.isArray(b);
  return hero.flutter = { warned: ok && b.warned && typeof b.warned === 'object' ? b.warned : {}, met: ok && !!b.met, n: ok && +b.n || 0 };
}
export const rangeOf = id => WARN.special[id] ?? WARN.at;
// The boss to warn about, or null. foes = everybody who stands around ({ type, g, def }), at = the hero, busy = he is fighting somebody else
export function whom(foes, hero, level, at, { busy = false, fighting = () => false } = {}) {
  let best = null, least = Infinity;
  for (const e of foes) {
    if (!e.def?.level || e.dead || e.def.giantPart || isSecret(e)) continue;
    const id = bossId(e); if (!id || hero.flutter.warned[id] || winsOver(hero, id) > 0) continue;
    if (dangerOf(e.def.level, level) !== 'crushing' || !awake(e) || fighting(e)) continue;
    const p = e.g.position, d = Math.hypot(p.x - at.x, p.z - at.z); if (d > rangeOf(id) || d >= least) continue;
    if (busy && d > WARN.late) continue;                                     // it waits until he can look
    best = { id, e, x: p.x, z: p.z, d }; least = d;
  }
  return best;
}
// What it says now. The small story moment comes once, and never in the middle of a fight.
export function lineFor(book, busy) {
  if (!book.met && !busy) return { ...SAYS.first, first: true };
  return { ...SAYS.short[book.n % SAYS.short.length], first: false };
}
export function warned(book, id, line) { book.warned[id] = 1; if (line.first) book.met = true; else book.n++; }
