// Fills the Bag of a test hero (`&gear=all`). The list: js/data/testBag.js. Real heroes never come here.
import { TEST_BAG } from './data/testBag.js';
import { NAMED, RAR, TWO_HANDED, WEAPON, weaponNamesFor } from './data/items.js';
import { namedWeapon, orangesFor } from './stones/weaponDrops.js';
import { fitSockets } from './stones/stoneRules.js';
import { CLASSES } from './data/classes.js';

const D = WEAPON.damage;
// bare = no rim of light in the color of its rarity, so the steel shows as it was made (js/data/weaponGlow.js)
export function testWeapon(name, rar, level = 1) {
  const two = TWO_HANDED.includes(name);
  return fitSockets({ name, rar, slot: 'weapon', icon: 'sword', hands: two ? 2 : 1, bare: true, stats: { dmg: Math.round((D.base + D.perLevel * level) * RAR[rar].m * (two ? D.twoHand : 1)), as: 0 } });
}
// every weapon this hero can hold, the ones to try first
export function testBag(hero, rng = Math.random) {
  const level = hero.lvl || 1, kinds = CLASSES[hero.cls]?.weapons;
  return [...(TEST_BAG[hero.cls] || []).map(([name, rar]) => testWeapon(name, rar, level)), ...weaponNamesFor(kinds).map(name => testWeapon(name, 'common', level)),
    ...orangesFor(kinds).filter(id => NAMED[id].name).map(id => namedWeapon(id, level, rng, kinds?.[0]))];
}
