// TWO WEAPONS AT ONCE, the rules (pure: no drawing, no DOM). Numbers and what it is for: js/data/dualWield.js.
//   canDual(hero)                may this hero hold a second weapon?      holdsTwo(hero, eq)   does he right now?
//   nextHand(H, big, now)        whose turn it is: 'right', 'left' or 'both'. H = { n, at }, never saved
//   strikes(hand, st, big)       what this strike does: [{ left, damage }], the first one counts as the basic attack for stones and marks
//   leftShare(base, eq)          how hard the left hand hits next to the right one
import { CLASSES } from './data/classes.js';
import { formOf } from './data/classLines.js';
import { DUAL } from './data/dualWield.js';
import { twoHanded } from './equip.js';

export const canDual = hero => !!(DUAL.on && hero && (CLASSES[hero.cls]?.powers?.includes('dualWield') || formOf(hero)?.powers?.includes('dualWield')));
export const fitsLeft = it => it?.slot === 'weapon' && !twoHanded(it);
export const holdsTwo = (hero, eq) => !!(eq?.left && eq.weapon && canDual(hero) && !twoHanded(eq.weapon));

export function nextHand(H, big, now) {
  if (now - (H.at ?? -99) > DUAL.pause) H.n = 0; H.at = now;
  if (big) { H.n = 0; return 'both'; }
  const hand = DUAL.order[(H.n || 0) % DUAL.order.length]; H.n = (H.n || 0) + 1; return hand;
}
// A form with a combo of its own (Gladiator) keeps `both` for its big hit: until then right and left take turns.
export function nextHandCombo(H, big, now) { const h = nextHand(H, big, now); if (h !== 'both' || big) return h; H.n = 1; return 'right'; }

export const leftShare = (base, eq) => (base + (eq.left?.stats?.dmg || 0)) / Math.max(1, base + (eq.weapon?.stats?.dmg || 0));
export function strikes(hand, st, big) {
  const S = DUAL.strike, dmg = st.dmg * (st.basicMul || 1), left = dmg * (st.leftK || 1);
  if (hand === 'left') return [{ left: true, damage: left * S.left }];
  if (hand === 'both') { const k = big ? S.bigBoth : S.both; return [{ left: false, damage: dmg * k }, { left: true, damage: left * k }]; }
  return [{ left: false, damage: dmg * S.right }];
}
