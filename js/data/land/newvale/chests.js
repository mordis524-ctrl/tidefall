// THE HIDDEN CHESTS OF HALFSTORM: one behind each of the four corners nobody has to visit, one behind the water, one in the thieves' camp (the only guarded one).
// Once for every hero. gold, stones, potions as in campRules; weapon = [rarity, level] of a weapon for his class. under = on the floor of the cave there, not on the hill above it. up = it stands on a stone that high. kind = which sculpted chest (js/data/chest.js), traveler when nothing is said.
import { SCULPTED } from '../../chest.js';
export const CHESTS = [
  { id: 'west', at: [-254, -90], face: -1.6, loot: { gold: [34, 46], stones: 1, potions: 1 }, weapon: ['rare', 3] },
  { id: 'north', at: [-152, -200], face: 2.36, loot: { gold: [60, 80], stones: 2, potions: 1 }, weapon: ['epic', 7] },
  { id: 'east', at: [201, -177], face: 1.8, loot: { gold: [50, 66], stones: 2, potions: 1 }, weapon: ['rare', 5] },
  { id: 'south', at: [224, 111], face: -.8, loot: { gold: [30, 40], stones: 1, potions: 1 }, weapon: ['rare', 2] },
  { id: 'falls', kind: 'sunken', at: [-98.35, -125.7], under: true, up: .48, face: .46, loot: { gold: [44, 60], stones: 2, potions: 1 }, weapon: ['epic', 5] },
  { id: 'leader', kind: 'grand', at: [-154, -62], face: 1.6, loot: { gold: [70, 90], stones: 1, potions: 2 }, weapon: ['epic', 5] },
];
export const CHEST_WORDS = { open: 'Open the chest', tomb: 'Fight him again' };
// NEWCHESTS: nobody walks through a sculpted one. The one behind the water stands on a stone that is solid already
export const chestSolids = (list, ground) => list.filter(c => !c.under).map(({ at: [x, z], face, kind = 'traveler' }) => { const [w, d, h] = SCULPTED.kinds[kind].size; return { kind: 'box', x, z, w, d, yaw: face, slim: true, top: ground(x, z) + h }; });
// Only for the test (?chestShow, js/looks/chestShow.js): the three in a row on the flat grass behind the landing
export const CHEST_ROW = [{ kind: 'traveler', name: 'the Traveler', at: [26, 178], face: 0 }, { kind: 'sunken', name: 'the Sunken', at: [30, 178], face: 0 }, { kind: 'grand', name: 'the Grand', at: [34.4, 178], face: 0 }];
