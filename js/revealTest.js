// TEST LINK for the treasure cards (test heroes only, never saved):
//   ?play&reveal            a mix: gold, common, rare, epic and legendary weapons, a Tidestone and an egg
//   ?play&reveal=legendary  one kind: common | rare | epic | legendary | named | stones | eggs | weapons (one card per weapon the class can use)
//   &gear=Moon Staff        that weapon on every weapon card; &cls=mage changes the class
import { makeWeapon, namedWeapon } from './stones/weaponDrops.js';
import { stoneItem } from './data/tidestones.js';
import { SLOTS, weaponNamesFor } from './data/items.js';

// the same weapon with another base name, prefix kept
const as = (it, base) => { const old = base && SLOTS.weapon.names.filter(n => it.name.endsWith(' ' + n)).sort((a, b) => b.length - a.length)[0]; return old ? { ...it, name: it.name.slice(0, -old.length) + base } : it; };
export function testTreasure(hero, kinds, what, base) {
  const w = (rar, b = base) => as(makeWeapon(Math.random, { rar, kinds, level: 5 }), b), s = (id, r) => stoneItem(id, r), names = weaponNamesFor(kinds), order = ['common', 'magic', 'rare', 'epic', 'legendary'];
  const sets = {
    mix: () => [[w('common'), w('rare'), w('epic'), s('ember', 3), w('legendary')], ['pip']],
    stones: () => [[s('frost', 1), s('venom', 2), s('ember', 3), s('storm', 4), s('fury', 5)], []],
    eggs: () => [[], ['pip', 'kip', 'scoop', 'folio', 'raven']],
    weapons: () => [names.slice(0, 8).map((n, i) => w(order[i % 5], n)), []],
    named: () => [[namedWeapon('lastWatch')], []],
  };
  const [items, eggs] = (sets[what] || (order.includes(what) ? () => [[w(what)], []] : sets.mix))();
  hero.overflow = items.filter(it => !it.stone);
  hero.treasure = { id: 'test-' + Date.now(), zoneName: 'Test treasure', enemy: 'captain', gold: 240, sigils: 0, items, eggs };
}
