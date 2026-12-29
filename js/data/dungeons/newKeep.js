// THE NEW DROWNED KEEP, step 1: the shape (switch `newKeep`, off; docs/NEWKEEP.md). One deep shaft, halls around it like petals. Pure data.
// Heights are meters above the sea. x = east, z = south. The Captain's Table stays at 0, 0: his fight is made for it.
// Directions around the shaft are degrees seen from above: 0 = north, 90 = east, clockwise. Every stair winds clockwise on its way down.
//   place, path   like in drownedKeep.js, and:  place.link  a landing in the shaft in front of a hall (not on the map, not counted)
//   place.roof    how high the room is.  place.stand 'deck' = it hangs over something, its edge is open
//   path.pts      [x, z, height].  path.stair { a, b, top, bottom } = winds down inside the shaft, from the middle of one landing to the middle of the next (degrees, meters)
// Geometry and all questions about it: js/runs/deep/floors.js. What the rooms do: js/runs/deep/rules.js. The gray picture: js/kit/deep/.
export const SHAFT = {
  at: [45.3, 0], r: 18, bottom: -28, top: 60,          // `top`: the walls of the broken tower end here, in the open sky
  stair: [14, 18], landing: [12.6, 18],                 // from, to: meters from the middle
  half: 10,                                             // a landing reaches this many degrees to both sides of its door
  overlap: 10,                                          // stairs reach this many degrees into a landing
  ropes: { count: 11, ring: 9.3, thick: .075, end: -26.6 },
  ledges: [38, 34, 14, 4, -7, -21],                     // rings of stone on the wall: only to see how deep it goes
};
export const PASSAGE = { w: 5, high: 6, secret: 3.4 };          // the walled ways between shaft and halls
const [SX, SZ] = SHAFT.at, RAD = Math.PI / 180;
export const around = (a, d, y) => { const p = [+(SX + Math.sin(a * RAD) * d).toFixed(2), +(SZ - Math.cos(a * RAD) * d).toFixed(2)]; if (y !== undefined) p.push(y); return p; };
// a spot in a hall that faces the shaft: `out` = away from the shaft, `side` = clockwise, seen from the hall's middle
const turned = (a, out, side) => [+(Math.sin(a * RAD) * out + Math.cos(a * RAD) * side).toFixed(2), +(-Math.cos(a * RAD) * out + Math.sin(a * RAD) * side).toFixed(2)];
const box = (a, deep, wide) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([o, s]) => turned(a, o * deep / 2, s * wide / 2));
// the halls: direction, distance of the middle, floor
const TOLL = [330.5, 40.5, 29], DRY = [27.5, 40.5, 24], LOCK = [84.5, 40.5, 8], CHAPEL = [141.5, 40.5, -14], CELLS = [141.5, 63, -14], TABLE = 270, END = 203.9;
const at = ([a, d], out = 0, side = 0) => { const [x, z] = around(a, d), [u, v] = turned(a, out, side); return [+(x + u).toFixed(2), +(z + v).toFixed(2)]; };
const spot = (H, out, side, y = H[2]) => [...at(H, out, side), y];
const hall = (H, deep, wide) => ({ at: at(H), r: [Math.max(deep, wide) / 2, Math.max(deep, wide) / 2], shape: 'poly', poly: box(H[0], deep, wide), y: H[2], turn: H[0], deep, wide });
const door = (id, H, to, more) => ({ id, from: 's' + id, to, pts: [around(H[0], 15.4, H[2]), around(H[0], 30.5, H[2])], w: PASSAGE.w, gate: .55, ...more });
const link = (id, a, y, parent) => ({ id: 's' + id, name: '', type: 'calm', at: around(a, 15.4), r: [2.2, 2.2], y, lump: 0, link: true, parent, dir: a });
const sailors = { sailor: 3, skeleton: 1 }, mixed = { sailor: 2, skeleton: 2, archer: 1 };
const E = [22, 50];          // the Toll House

// WHO WAITS IN THE HALLS WITH THE SWITCH `keepCrew`: the Captain's own crew (js/data/raiders.js, docs/RAIDERS.md). Every hall teaches one thing more, and none is mixed like another.
// waves = two versions, one is drawn for each run. count and mix = the many, plus = exactly these besides. share = how much of their strength on the beach they have here, and what they are worth
const boys = (count, plus, more) => ({ count, mix: { tableBoy: 1 }, ...(plus && { plus }), ...more });
export const CREW = {
  share: { tableBoy: { hp: .42, dmg: .85, xp: 1.1 }, cook: { hp: .40, dmg: .85, xp: 1.4 }, harpooner: { hp: .50, dmg: .8, xp: 1.3 }, hauler: { hp: .36, dmg: .85, xp: 1.3 } },
  halls: {
    toll: { waves: [[boys(3), boys(3, { cook: 1 })], [boys(3), boys(2, { harpooner: 1, cook: 1 })]] },          // the boys, then somebody who stands in the way
    drying: { groups: [{ at: [0, 0], count: 4, mix: { tableBoy: 1 }, job: 'coat', spots: [turned(DRY[0], -5, -7), turned(DRY[0], 3, 0), turned(DRY[0], 7, 7), turned(DRY[0], -2, 7)] }] },          // boys who hide between the coats
    lock: { waves: [[boys(2, { cook: 1, harpooner: 1 }), boys(3, { harpooner: 2 })], [boys(3, { harpooner: 2 }), boys(2, { cook: 2 })]] },          // a Cook in front, harpoons over his shoulder
    cellar: { groups: [{ at: [2, 2], count: 3, mix: { cook: 1, tableBoy: 2 }, job: 'camp' }] },
    ropes: { waves: [[boys(4, { harpooner: 1 }), boys(3, { cook: 1, harpooner: 1 }), boys(3, { hauler: 1 }, { elites: 1, eliteMix: { tableBoy: 1 } })],          // and at the bottom the Hauler
      [boys(3, { cook: 1, harpooner: 1 }), boys(4, { harpooner: 2 }), boys(2, { hauler: 1, harpooner: 1 }, { elites: 1, eliteMix: { harpooner: 1 } })]] },
  },
};

export const NEWKEEP_MAP = {
  id: 'newKeep', name: 'The Drowned Keep', gates: 'deep', pathWidth: PASSAGE.w, deep: true, drops: true /* a boss drops his loot: no chest, no portal (the owner, Dec 26) */,
  places: [
    { id: 'tower', name: 'The Broken Tower', type: 'calm', at: around(70, 14), r: [3, 3], y: 47, lump: 0, level: 1, half: 30, start: [0, 0], yaw: Math.atan2(-Math.sin(70 * RAD), Math.cos(70 * RAD)) },
    { id: 'toll', name: 'The Toll Gate', type: 'fight', ...hall(TOLL, 25, 30), roof: 10, level: 1, lock: true,
      waves: [[{ count: 4, mix: { sailor: 1 } }, { count: 4, mix: sailors }], [{ count: 3, mix: { skeleton: 1 } }, { count: 5, mix: { sailor: 2, skeleton: 1 } }]] },
    { id: 'drying', name: 'The Drying Room', type: 'strange', ...hall(DRY, 25, 30), roof: 10, level: 2, lines: [-7, 0, 7],
      groups: [{ at: [0, 0], count: 4, mix: { sailor: 1 }, job: 'coat', spots: [turned(DRY[0], -5, -7), turned(DRY[0], 3, 0), turned(DRY[0], 7, 7), turned(DRY[0], -2, 7)] }] },
    { id: 'landing', name: 'The Landing', type: 'rest', at: [SX, SZ], r: [5.6, 5.6], y: 19, lump: 0, level: 3, dir: 95, bridge: 5 },
    { id: 'lock', name: 'The Lock', type: 'fight', ...hall(LOCK, 25, 30), roof: 10, level: 3, lock: true,
      waves: [[{ count: 5, mix: { sailor: 2 }, plus: { crab: 1 } }, { count: 5, mix: { sailor: 3, skeleton: 1 }, plus: { crab: 1 } }], [{ count: 5, mix: { sailor: 1, archer: 1 }, plus: { crab: 1 } }, { count: 6, mix: { sailor: 3 }, plus: { crab: 1 } }]] },
    { id: 'table', name: 'The Captain\'s Table', type: 'mini', at: [0, 0], r: [17.3, 17.3], shape: 'box', corner: .8, y: 1, roof: 16, level: 4, lock: true, boss: true,
      steps: [{ at: [0, 8], r: [6.6, 1.9], y: .75, rim: .7 }], seat: [8.1, 8] /* he sits at the head of his table, his face to the window */, hole: { x: -17.3, z: [-6.5, 6.5], y: [2.3, 13] } },
    { id: 'chapel', name: 'The Drowned Chapel', type: 'strange', ...hall(CHAPEL, 25, 30), roof: 10, level: 4, water: .45 },
    { id: 'cells', name: 'The Cells', type: 'rest', ...hall(CELLS, 12, 12), roof: 6.4, level: 4 },
    { id: 'ropes', name: 'Eleven Ropes', type: 'fight', at: [SX, SZ], r: [17.95, 17.95], y: -28, lump: 0, roof: 88, level: 4, lock: true, water: .45,
      waves: [[{ count: 5, mix: mixed }, { count: 6, mix: mixed, elites: 1, eliteMix: { sailor: 1 } }, { count: 6, mix: { sailor: 2, skeleton: 1 }, elites: 1, eliteMix: { crab: 1 } }],
        [{ count: 5, mix: { skeleton: 3, archer: 1 } }, { count: 6, mix: mixed, elites: 1, eliteMix: { skeleton: 1 } }, { count: 6, mix: { sailor: 1, skeleton: 1 }, elites: 1, eliteMix: { archer: 1 } }]] },
    { id: 'end', name: 'The Toll House', type: 'boss', at: E, r: [20, 20], shape: 'box', corner: 2, y: -28, roof: 17, level: 6, lock: true, boss: true, last: true, water: .45 },
    // the landings of the stairs, one in front of every hall
    link('Toll', TOLL[0], 29, 'toll'), link('Dry', DRY[0], 24, 'drying'), link('Lock', LOCK[0], 8, 'lock'), link('Table', TABLE, 1, 'table'), link('Chap', CHAPEL[0], -14, 'chapel'),
    // the two side paths, and the secrets (always last: they are not on the map)
    // the hall behind the big gate at the water: only the stair from the bottom leads here, its gate stays shut until step 3 (the blacksmith's key)
    { id: 'seaGate', name: 'The Sea Gate', type: 'calm', at: [-17, -52], r: [8.5, 8], shape: 'box', corner: 1, y: 1, roof: 11, level: 6, secret: true, quiet: true, parent: 'ropes' },
    { id: 'lookout', name: 'The Lookout', type: 'calm', at: [-5, -15], r: [9, 2.3], shape: 'box', corner: .2, y: 11, roof: 6, level: 3, secret: true, quiet: true, stand: 'deck', parent: 'table' },
    { id: 'cellar', name: 'The Flooded Cellar', type: 'fight', at: [108, 38], r: [7.5, 6.5], shape: 'box', corner: 1.5, y: -9, roof: 6.4, level: 4, secret: true, quiet: true, parent: 'chapel', water: .5,
      groups: [{ at: [2, 2], count: 3, mix: sailors, job: 'camp' }] },
    { id: 'nook', name: 'Beside the Lookout', type: 'treasure', at: [-33, -28], r: [4.6, 4.6], lump: .04, y: 16.4, roof: 5, level: 3, secret: true, parent: 'toll', chest: [-1.8, 0], face: Math.PI / 2, loot: { gold: [90, 120], coins: 16, stones: 1, potions: 1, weapon: ['rare', 6] } },
    { id: 'behind', name: 'Behind the Lock', type: 'treasure', at: [112, -17], r: [4.6, 4.6], lump: .04, y: 5, roof: 5, level: 4, secret: true, parent: 'lock', chest: [0, -1.8], face: 0, loot: { gold: [50, 80], coins: 8, stones: 3, potions: 1, weapon: ['rare', 6] } },
    { id: 'crypt', name: 'Under the Altar', type: 'fight', at: at(CHAPEL, 0, 2), r: [8, 8], lump: .04, y: -22.5, roof: 5.6, level: 6, lock: true, secret: true, parent: 'chapel', chest: [0, -3.5], face: 0, loot: { gold: [90, 130], coins: 12, stones: 3, potions: 2, weapon: ['epic', 7] },
      waves: [[{ count: 5, mix: { skeleton: 1 }, elites: 1, eliteMix: { skeleton: 1 } }, { count: 4, mix: { archer: 1, sailor: 1 }, elites: 1, eliteMix: { sailor: 1 } }]] },
  ],
  paths: [
    // ---------- the way down the shaft ----------
    { id: 'way0', from: 'tower', to: 'sToll', stair: { a: 70, b: TOLL[0], top: 47, bottom: 29 } },
    { id: 'way1', from: 'sToll', to: 'sDry', stair: { a: TOLL[0], b: DRY[0] + 360, top: 29, bottom: 24 }, gate: .5, opens: 'toll' },
    { id: 'way2', from: 'sDry', to: 'landing', stair: { a: DRY[0], b: 95, top: 24, bottom: 19 } },
    { id: 'way3', from: 'landing', to: 'sLock', stair: { a: 275, b: LOCK[0] + 360, top: 19, bottom: 8 } },
    { id: 'way4', from: 'sLock', to: 'sTable', stair: { a: LOCK[0], b: TABLE, top: 8, bottom: 1 }, gate: .12, opens: 'lockOrTable', hint: 'lockFirst' },
    { id: 'way5', from: 'sTable', to: 'sChap', stair: { a: TABLE, b: CHAPEL[0] + 360, top: 1, bottom: -14 }, gate: .1, opens: 'down', hint: 'downShut' },
    { id: 'way6', from: 'sChap', to: 'ropes', stair: { a: CHAPEL[0], b: 319, top: -14, bottom: -28 }, gate: .12, opens: 'deep', hint: 'deepShut' },
    // ---------- from the landings into the halls ----------
    door('Toll', TOLL, 'toll'), door('Dry', DRY, 'drying'), door('Lock', LOCK, 'lock'), door('Chap', CHAPEL, 'chapel'),
    { id: 'Table', from: 'sTable', to: 'table', pts: [around(TABLE, 15.4, 1), [14.6, 0, 1]], w: PASSAGE.w, gate: .5, opens: 'press' },
    { id: 'cellDoor', from: 'chapel', to: 'cells', pts: [spot(CHAPEL, 10.4, 0), spot(CELLS, -4, 0)], w: 4, gate: .5, opens: 'table', hint: 'cellsShut' },
    { id: 'final', from: 'ropes', to: 'end', pts: [around(END, 15.4, -28), around(END, 20.5, -28), [31.6, 25, -28], [31.6, 34, -28]], w: 6.4, gate: .62, opens: 'final' },
    // ---------- from the bottom, outside the Toll House, up to the big gate at the water: 29 m, with two flat places to rest ----------
    { id: 'seaStair', from: 'ropes', to: 'seaGate', side: true, w: 5, gate: .07, pts: [around(357, 15.4, -28), around(357, 25.6, -28), [41, -46, -17.6], [39.4, -52, -17.6], [32.6, -52, -17.6], [14.2, -52, -8.4], [10, -52, -8.4], [-7.4, -52, 1], [-13, -52, 1]] },
    // ---------- side path one: Toll Gate, a secret, the Lookout over the Captain, down to him ----------
    { id: 'look1', from: 'toll', to: 'lookout', side: true, pts: [spot(TOLL, 3, -12.6), spot(TOLL, 3, -17.2), [3, -30.5, 26.6], [-10, -31.2, 20.4], [-18.4, -29.8, 16.4], [-24.8, -28.2, 16.4], [-25.4, -25.2, 16.3], [-24.6, -22, 14.8], [-19, -21.4, 12.8], [-12.4, -21, 11], [-11.4, -15, 11]], w: 3.8 },
    { id: 'nookWay', from: 'toll', /* leaves look1 halfway */ to: 'nook', secret: true, pts: [[-21.2, -29.1, 16.4], [-31, -28.3, 16.4]], w: 3 },
    { id: 'look2', from: 'lookout', to: 'table', side: true, pts: [[1.4, -15, 11], [2.4, -21, 11], [8, -22.6, 9.6], [18, -21.6, 5.4], [22, -18, 3.6], [22, -12, 1.4], [20.4, -10.4, 1], [15, -10.2, 1]], w: 3.8, gate: .8, opens: 'press' },
    // ---------- side path two: the Lock, a secret, the flooded cellar, the back of the chapel ----------
    { id: 'wet1', from: 'lock', to: 'cellar', side: true, pts: [spot(LOCK, 10.2, 3), spot(LOCK, 16, 3), [107, -1, 5], [112.6, 2, 5], [113.4, 7, 2.9], [113, 19, -2.2], [110.5, 28.4, -6.4], [108.6, 34, -9]], w: 3.8 },
    { id: 'behindWay', from: 'lock', /* leaves wet1 halfway */ to: 'behind', secret: true, pts: [[108.6, -.2, 5], [111.4, -14.4, 5]], w: 3 },
    { id: 'wet2', from: 'cellar', to: 'chapel', side: true, pts: [[102, 38, -9], [98.8, 37.2, -9], [95.2, 35.2, -10.8], [90.4, 31, -13.6], spot(CHAPEL, 6, -12.4)], w: 3.8 },
    // ---------- under the altar ----------
    { id: 'altar', from: 'chapel', to: 'crypt', secret: true, w: PASSAGE.secret, gate: .1, opens: 'altar', pts: [spot(CHAPEL, 8.6, 13), spot(CHAPEL, 8.6, 18.4), spot(CHAPEL, 5, 21.4, -15.6), spot(CHAPEL, -6, 21.2, -21.4), spot(CHAPEL, -8.6, 18, -22.5), spot(CHAPEL, -5, 9, -22.5), spot(CHAPEL, -2, 5, -22.5)] },
  ],
  // the Tollkeeper. One comes in from the north here, so he stands in the south. stones, columns = dry places and cover, seen from the middle of the room
  last: { room: 'end', boss: 'tollkeeper', at: [0, 6], half: 16.4, stones: [[-9, 6.4], [9, 6.4], [-9, -6.2], [9, -6.2]], columns: [[-5.5, 7.9], [5.5, 7.9], [-5.5, -4], [5.5, -4]] },
  // THE BOSS DOORS (the owner, Dec 26): they open only when he presses the button, never by walking up to them. room = who waits behind it, wide = from how close
  chestPress: true /* the chests of the three secrets open with the button too, like Halfstorm's. loot.weapon = [rarity, level], once for every hero */, press: [{ id: 'Table', room: 'table' }, { id: 'look2', room: 'table' }, { id: 'final', room: 'end' }], pressFar: 3.6,
  wayUp: around(70, 17.2),          // up in the tower, where one came in
  wheel: { at: at(LOCK, 7.5, 0), r: 3.6 }, altar: { at: at(CHAPEL, 8.6, 9.6), reach: 2.2 }, fire: [SX, SZ],
  say: {
    press: 'Open the door', chest: 'Open the chest', outside: 'Go back outside', shut: 'It will not open yet.', far: 'It opens from the other side.', secret: 'A secret place!', mini: 'The Captain is down.', altar: 'The altar slides aside.',
    lockFirst: 'The gate is shut. Clear the Lock first.', downShut: 'The gate is shut. The Captain still sits at his table.', deepShut: 'The gate is shut. First the Lock and the Captain.', cellsShut: 'Locked. The Captain has the key.',
    lockOrTable: 'The gate to the lower stairs is open.', back: 'You pull yourself out at the last safe place.', fell: 'Back to the door of this room. What you opened stays open.', home: 'The big gate at the water stands open. Take the long stair from the bottom of the shaft.', gateShut: 'The big gate is shut, from outside too.',
  },
};
