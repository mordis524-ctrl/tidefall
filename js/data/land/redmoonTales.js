// THE SMALL THINGS OF THE SHORT STORIES on the Redmoon Coast: what a story talks about, and what stays behind when it's over.
//   id, make = a shape in js/land/talesShapes.js, at [x, z], up = meters over the ground (or y = true height, for the bay), face (0 = toward the camera), s = size
//   on = the words that must be true to see it (js/story/facts.js), left out = always      near = how close he must be before it is drawn (50)
//   blocks = [[x, z, w, d], ...] nobody walks through that, meters from `at` (turned with it)      with = more for the shape
// Rules and moments: js/land/tales.js. Where the camera looks: redmoonShots.js.
import { AT } from '../quests/redmoon/places.js';
const R = 'redmoon.', q = (id, ...s) => ({ any: s.map(x => ({ quest: [R + id, x] })) }), not = w => ({ not: w }), by = (p, x, z) => [p[0] + x, p[1] + z];
// The card table: Hector on the west side, Pym on the east one. Hector's own place is AT.dawnTable.
const CARDS = by(AT.dawnTable, 1.12, 0), TOLL = [142.25, -12.1], DOOR = [145, -13.5], FARM = by(AT.eastFarm, .2, -.4);
// Behind the front door of the empty villa, for the eye alone: nobody walks in here (redmoonShots.js looks in).
export const HALL = { at: [-110, -31.6], y: 19.2 };
const HUT = { at: [40, -128], face: .2 }, LINE = [-117.2, -24.6];
export const TALES = [
  // ---- The Ninth Prompt ----
  { id: 'prompt', make: 'prompt', at: AT.eastWall, near: 400 },
  { id: 'letterInHat', make: 'hatLetter', person: 'ansel', at: AT.eastWall, on: q('rooster', 'island') },
  // ---- Two Hundred and Six and a Half ----
  { id: 'oddStep', make: 'oddStep', at: AT.warmStep, face: .16 },
  { id: 'plates', make: 'plates', at: AT.warmStep, on: q('halfStep', 'thirteen'), near: 90 },
  { id: 'cushion', make: 'cushion', at: by(AT.warmStep, 1.95, .05), on: q('halfStep', 'met') },
  // ---- Eleven Years of Oil ----
  { id: 'oldLamp', make: 'oldLamp', at: [51.7, 110.2], y: 0, near: 120, on: not(q('ownLight', 'tired', 'truth')) },
  { id: 'brokenPost', make: 'brokenPost', at: [50.1, 105.6], y: 0, near: 80 },
  { id: 'liviaBoat', make: 'rowboat', at: [53.2, 108.6], y: 0, face: .35, on: q('ownLight', 'boat', 'back'), with: { can: true } },
  { id: 'boatHers', make: 'rowboat', at: [49.4, 101.6], y: 0, face: 1.2, on: q('ownLight', 'truth'), near: 80, with: { color: '#d9a827' } },
  { id: 'boatHis', make: 'rowboat', at: [48.8, 103.6], y: 0, face: 1.32, on: q('ownLight', 'truth'), near: 80, with: { color: '#4a6a8a', lamp: true, net: true } },
  { id: 'quayFlowers', make: 'quayFlowers', at: by(AT.berth, 1.9, 1.7), on: q('ownLight', 'miracle') },
  { id: 'soup', make: 'soupBowls', at: by(AT.berth, -1.05, .75), on: q('ownLight', 'tired') },
  // ---- Your Turn ----
  { id: 'cards', make: 'cardTable', at: CARDS, blocks: [[0, 0, .8, .8]] },
  { id: 'swordH', make: 'duelSword', at: by(CARDS, -2.05, -.35), on: q('dawnDuel', 'new', 'start', 'pym', 'back', 'dreadful'), with: { oiled: q('dawnDuel', 'dreadful') } },
  { id: 'swordP', make: 'duelSword', at: by(CARDS, 2.05, -.35), on: not(q('dawnDuel', 'now', 'truth')), with: { rose: true, oiled: q('dawnDuel', 'dreadful') } },
  { id: 'umbrella', make: 'umbrellaSword', at: by(CARDS, .1, -.85), on: q('dawnDuel', 'truth') },
  { id: 'hatStand', make: 'hatStand', at: by(CARDS, 0, -1.05), on: q('dawnDuel', 'now') },
  // ---- To the Lady of the House ----
  { id: 'sheets3', make: 'sheetLine', at: LINE, on: not(q('ladyOfTheHouse', 'beds')), near: 70, with: { n: 3 }, blocks: [[-3.2, 0, .3, .3], [3.2, 0, .3, .3]] },
  { id: 'sheets10', make: 'sheetLine', at: LINE, on: q('ladyOfTheHouse', 'beds'), near: 70, with: { n: 10, small: true }, blocks: [[-3.2, 0, .3, .3], [3.2, 0, .3, .3]] },
  { id: 'basket', make: 'sheetBasket', at: by(AT.villa, -1.1, .55), on: q('ladyOfTheHouse', 'new', 'start') },
  { id: 'bigWindow', make: 'bigWindow', at: [-104.92, -28.02], up: 7.36, near: 90, with: { open: q('ladyOfTheHouse', 'read'), now: q('ladyOfTheHouse', 'chair') } },
  { id: 'hall', make: 'villaHall', at: HALL.at, y: HALL.y, on: q('ladyOfTheHouse', 'hall', 'letter', 'chair'), near: 40 },
  // ---- Refunds ----
  { id: 'coins', make: 'coinFountain', at: [24, -12], near: 60, with: { pile: [-2.75, 2.95], edge: [1.42, 1.62], basin: [.6, 2.25] } },
  { id: 'wristCoin', make: 'wristCoin', person: 'crane', at: AT.bell, on: q('refunds', 'returned') },
  // ---- Wind ----
  { id: 'tollTable', make: 'tollTable', at: TOLL, blocks: [[0, 0, .9, .8]], with: { names: q('wind', 'read') } },
  { id: 'windDoor', make: 'windDoor', at: DOOR, face: -.62, blocks: [[0, 0, 3.3, .5]], with: { open: q('wind', 'read', 'open'), noLock: q('wind', 'read'), knocks: not(q('wind', 'read', 'open')), back: q('wind', 'wind') } },
  { id: 'twoChairs', make: 'twoChairs', at: by(DOOR, .1, .1), face: -.62, on: q('wind', 'open') },
  { id: 'beans', make: 'beanPot', at: FARM, up: .64 },
  // ---- Small for His Age ----
  { id: 'bucket', make: 'bucketHand', at: by(AT.moorHut, 1.05, .5), on: q('smallForHisAge', 'new', 'start'), near: 60, with: { door: [40.3, -125.6] } },
  { id: 'bigFoot', make: 'bigFoot', at: [42.4, -124.3], on: q('smallForHisAge', 'window'), near: 60 },
  { id: 'tobbAsleep', make: 'tobbAsleep', at: HUT.at, face: HUT.face, on: q('smallForHisAge', 'truth'), near: 90 },
  { id: 'tobbStands', make: 'tobbStands', at: [41.6, -124.6], face: .15, on: q('smallForHisAge', 'say'), near: 60 },
  { id: 'waveOverHill', make: 'waveOverHill', at: [52, -176], face: 0, on: q('smallForHisAge', 'send'), near: 400 },
  { id: 'candle', make: 'candleWindow', at: [41.83, -124.98], face: HUT.face, on: q('smallForHisAge', 'stay'), near: 70 },
  { id: 'sock', make: 'sockLine', at: [45.8, -124.6], face: -.15, on: q('smallForHisAge', 'stay'), near: 70, blocks: [[-1.9, 0, .3, .3], [1.9, 0, .3, .3]] },
];
export const RUMOR = { sizes: { alley: 1, fish: 1, hazel: .82, linnet: .62, tell: .46 }, small: .13 };      // how big he is on every step of his story, 1 = as wide as the alley
