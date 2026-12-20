// TEST SHORTCUT ?stones (throwaway Tester hero only): a pouch with 3 of every Tidestone at rank I, one of each at II,
// plus a Common, Uncommon, Rare and Legendary weapon in the Bag (1, 2, 3 and 4 sockets).
// ?stones=thunderspin (or any id in js/data/stonewords.js) also equips a weapon with that stoneword already set.
import { STONE_ORDER, stoneKey } from '../data/tidestones.js';
import { STONEWORDS } from '../data/stonewords.js';
import { giveStone } from './stoneRules.js';
import { makeWeapon } from './weaponDrops.js';

const RAR_FOR = { 1: 'common', 2: 'magic', 3: 'rare', 4: 'legendary' };
export function stoneTestKit(hero, st, word, { kinds, rng = Math.random } = {}) {
  for (const id of STONE_ORDER) { giveStone(hero, stoneKey(id, 1), 3); giveStone(hero, stoneKey(id, 2), 1); }
  for (const rar of ['common', 'magic', 'rare', 'legendary']) st.inv.push(makeWeapon(rng, { rar, kinds, level: 5 }));
  const w = STONEWORDS[word];
  if (w) { const it = makeWeapon(rng, { rar: RAR_FOR[w.stones.length], kinds, level: 5 }); it.stones = w.stones.map(s => stoneKey(s, 1)); st.eq.weapon = it; }
}
