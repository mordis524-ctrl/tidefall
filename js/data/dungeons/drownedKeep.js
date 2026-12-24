// THE DROWNED KEEP AS A REAL MAP (?play&zone=drownedKeep&map=new): eleven rooms that never move, the tide, two shortcuts, three secrets.
// Plan: docs/research/13-great-dungeons.md. Geometry: js/runs/mapLayout.js. Rules: js/runs/mapDirector.js (every map), js/runs/keepRooms.js
// (what each of these rooms does), js/runs/tide.js. x = right, z = toward the camera. The courtyard stays at 0, 0: the Captain's fight is made for it.
//   place.type    calm | fight | rest | strange | mini | treasure | boss (icons on the map and the top bar)
//   place.lock    the gates shut while its waves last. Without it enemies stand there already, in `groups`, and nobody has to fight them
//   groups        [{ at: [dx, dz], count, mix, job: 'camp' | 'guard' | 'perch' | 'coat', spots }]     one is picked when an entry is a list
//   waves         [version A, version B]: the run's seed picks one
//   place.walls   how high the wall behind the room is (none = open to the sea)
//   path.opens    what opens its gate for good: '<place id>' = that room is done, 'far' = a hero comes to it from the `from` side, 'final' = not yet
//   path.keep     stays open on every later visit (saved on the hero)
const sailors = { sailor: 3, skeleton: 1 }, mixed = { sailor: 2, skeleton: 2, archer: 1 };

export const KEEP_MAP = {
  id: 'drownedKeep', name: 'The Drowned Keep', gates: 'keep', pathWidth: 5, rules: 'keep',
  places: [
    { id: 'beach', name: 'The Beach of Bells', type: 'calm', at: [-84, 94], r: [10.5, 8.5], y: 0, lump: .1, level: 1, sand: true, start: [-4.5, 1.5], yaw: 1.6,
      look: { at: [2.2, -3.4], to: [0, -2.8] } },
    { id: 'toll', name: 'The Toll Gate', type: 'fight', at: [-58.8, 106], r: [12.2, 9], y: 0, level: 1, lock: true,
      steps: [{ at: [-4.5, -4.2], r: [3.6, 2.6], y: .6 }, { at: [5.5, 3.6], r: [3.4, 2.6], y: .6 }],
      waves: [[{ count: 4, mix: { sailor: 1 } }, { count: 4, mix: sailors }], [{ count: 3, mix: { skeleton: 1 } }, { count: 5, mix: { sailor: 2, skeleton: 1 } }]] },
    { id: 'causeway', name: 'The Long Causeway', type: 'fight', at: [-40, 84], r: [3.9, 25], shape: 'box', y: 0, level: 2,
      steps: [{ at: [0, 13], r: [2.9, 2.8], y: .6 }, { at: [0, 0], r: [2.9, 2.8], y: .6 }, { at: [0, -14], r: [2.9, 2.8], y: .6 }],
      look: { at: [0, 0], to: [-5, -2.5] },
      groups: [
        [{ at: [0, 7], count: 3, mix: sailors, job: 'camp' }, { at: [0, 7], count: 3, mix: { skeleton: 1 }, job: 'guard' }],
        [{ at: [0, -7], count: 4, mix: sailors, job: 'guard' }, { at: [0, -7], count: 2, mix: { sailor: 1 }, job: 'camp', elite: 1 }],
        [{ at: [0, -20], count: 3, mix: sailors, job: 'camp' }, { at: [0, -20], count: 4, mix: { skeleton: 1 }, job: 'camp' }],
        // out at sea, on broken columns. Up with the water, gone with it
        { at: [0, 0], count: 4, mix: { archer: 1 }, job: 'perch', spots: [[5.5, 9.5], [5.5, -6], [-5.5, 6], [-5.5, -10.5]] }] },
    { id: 'cross', name: 'The Cross', type: 'rest', at: [-40, 44], r: [10.5, 10.5], y: .7, lump: 0, level: 2,
      look: { at: [0, -.5], to: [0, -2.8], reach: 5, bare: true } },   // by the fire you see the great door
    { id: 'drying', name: 'The Drying Room', type: 'strange', walls: 2.6, at: [-4, 48], r: [14, 8], shape: 'box', y: .7, level: 3,
      groups: [{ at: [0, 0], count: 3, mix: { sailor: 1 }, job: 'coat', spots: [[-3.6, -2.6], [3.2, 2.2], [7.6, -2.6]] }] },
    { id: 'lock', name: 'The Lock', type: 'fight', walls: 1.4, at: [38, 26], r: [12, 11], shape: 'box', y: 0, level: 3, lock: true, dry: true,
      steps: [{ at: [0, 0], r: [2.6, 11], y: .6 }],
      waves: [[{ count: 5, mix: { sailor: 2 }, plus: { crab: 1 } }, { count: 5, mix: { sailor: 3, skeleton: 1 }, plus: { crab: 1 } }], [{ count: 5, mix: { sailor: 1, archer: 1 }, plus: { crab: 1 } }, { count: 6, mix: { sailor: 3 }, plus: { crab: 1 } }]] },
    { id: 'table', name: 'The Captain\'s Table', type: 'mini', at: [0, 0], r: [17.3, 17.3], shape: 'box', corner: .8, y: 0, level: 4, lock: true, boss: true,
      steps: [{ at: [0, -8], r: [6.6, 1.9], y: .75, rim: .7 }] },
    { id: 'chapel', name: 'The Drowned Chapel', type: 'strange', walls: 3.4, sides: 3, at: [-10, -43], r: [10, 12], shape: 'box', corner: 2.5, y: -.8, level: 4, dry: true },
    { id: 'ropes', name: 'Eleven Ropes', type: 'fight', walls: 2.4, at: [-42, -46], r: [11.5, 11.5], y: 0, lump: 0, level: 4, lock: true, dry: true,
      steps: [{ at: [0, 0], r: [3.4, 3.4], y: .75, round: true }],
      waves: [[{ count: 5, mix: mixed }, { count: 6, mix: mixed, elites: 1, eliteMix: { sailor: 1 } }, { count: 5, mix: { sailor: 2, skeleton: 1 }, elites: 1, eliteMix: { crab: 1 } }],
        [{ count: 5, mix: { skeleton: 3, archer: 1 } }, { count: 6, mix: mixed, elites: 1, eliteMix: { skeleton: 1 } }, { count: 5, mix: { sailor: 1, skeleton: 1 }, elites: 1, eliteMix: { archer: 1 } }]] },
    { id: 'unpaid', name: 'The Unpaid Toll', type: 'treasure', walls: 2.2, at: [-70, -20], r: [7.5, 7.5], y: .7, lump: .04, level: 5, chest: [-2.4, -2.6], bossChest: [2.4, -2.6],
      loot: { gold: [80, 120], coins: 12, stones: 2, potions: 2 } },
    { id: 'end', name: 'The Toll House', type: 'boss', walls: 3.6, at: [-40, 9], r: [16.6, 16.6], shape: 'box', corner: 2, y: .7, level: 6, closed: true },
    // the secrets (always last: they are not on the map)
    { id: 'pocket', name: 'The Air Pocket', type: 'treasure', walls: 2.4, at: [-56, 82], r: [4.8, 4.6], y: -1.4, lump: .06, level: 3, secret: true, dry: true, parent: 'causeway', chest: [-1.6, -1.6], loot: { gold: [40, 60], coins: 8, stones: 1, potions: 1 } },
    { id: 'crypt', name: 'Under the Altar', type: 'fight', walls: 2.6, at: [-10, -72], r: [8.5, 7.5], y: -1.8, lump: .05, level: 6, lock: true, secret: true, dry: true, parent: 'chapel', chest: [0, -3.5], loot: { gold: [90, 130], coins: 12, stones: 3, potions: 1 },
      waves: [[{ count: 5, mix: { skeleton: 1 }, elites: 1, eliteMix: { skeleton: 1 } }, { count: 4, mix: { archer: 1, sailor: 1 }, elites: 1, eliteMix: { sailor: 1 } }]] },
  ],
  paths: [
    { id: 'shore', from: 'beach', to: 'toll', pts: [[-78, 97.5], [-67, 103]], gate: .5 },
    { id: 'tollgate', from: 'toll', to: 'causeway', pts: [[-50, 105], [-40, 104.5]], gate: .45, opens: 'toll' },
    { id: 'steps', from: 'causeway', to: 'cross', pts: [[-40, 63], [-40, 50]] },
    { id: 'hall', from: 'cross', to: 'drying', pts: [[-34, 46], [-13, 47]] },
    { id: 'sluice', from: 'drying', to: 'lock', pts: [[5, 47.5], [22, 46], [36, 42], [38, 33]], gate: .82 },
    { id: 'quay', from: 'lock', to: 'table', pts: [[38, 19], [38, 12], [32, 1.5], [26, -6.2], [13, -6.2]], w: 4.2, gate: .72, opens: 'lock' },
    { id: 'arch', from: 'table', to: 'chapel', pts: [[0, -14], [0, -24], [-10, -34.5]], gate: .3, opens: 'table' },
    { id: 'gallery', from: 'chapel', to: 'ropes', pts: [[-15, -44], [-35, -45.5]], gate: .5 },
    { id: 'tower', from: 'ropes', to: 'unpaid', pts: [[-49, -40], [-59, -32], [-67, -24]], gate: .3, opens: 'ropes' },
    { id: 'road', from: 'unpaid', to: 'cross', pts: [[-70, -15], [-70, 24], [-62, 38], [-46, 43]], gate: .9, opens: 'far' },
    { id: 'final', from: 'cross', to: 'end', pts: [[-40, 38], [-40, 18]], w: 6.4, gate: .12, opens: 'final' },
    // the two shortcuts
    { id: 'ladder', from: 'cross', to: 'beach', pts: [[-46, 49], [-60, 62], [-80, 88]], gate: .12, opens: 'far', keep: true, slope: [.12, .4] },
    { id: 'barred', from: 'table', to: 'cross', pts: [[-.75, 14], [-.75, 25], [-14, 31], [-34, 40.5]], gate: .16, opens: 'table' },
    { id: 'stair', from: 'causeway', to: 'pocket', pts: [[-41.5, 82], [-54, 82]], w: 3.4, gate: .06, slope: [.12, .8], secret: true },
    { id: 'altar', from: 'chapel', to: 'crypt', pts: [[-10, -51], [-10, -68]], w: 4.4, gate: .02, opens: 'bells', secret: true },
  ],

  // ---------- who waits behind the great door ----------
  // The Tollkeeper (js/data/tollkeeper.js). His door opens once the Captain is down and room 10 is solved. The fight starts in `startLast` in
  // js/runs/mapGame.js, nowhere else. boss: null (or &last=none on the link) = nobody lives there: the door stays shut and the way home opens
  // in front of it. half = how far his water reaches from the middle of the room.
  // at = where the boss stands, seen from the middle of the room. stones, columns = dry places and cover (ZONE.tollRoom, in the zone's meters).
  last: { room: 'end', boss: 'tollkeeper', at: [0, -6], half: 16.4, stones: [[-9, -6.4], [9, -6.4], [-9, 6.2], [9, 6.2]], columns: [[-5.5, -7.9], [5.5, -7.9], [-5.5, 4], [5.5, 4]] },

  // ---------- the tide ----------
  // levels = water height; a hero on ground lower than the water by `wades` or more is slower. It starts when somebody reaches `from`,
  // and stands still (low) in the rooms in `still`.
  tide: { low: -.75, high: .34, seconds: { low: 30, warn: 4, high: 18 }, moves: 3, wades: .12, slow: .75, from: 'toll', still: ['table', 'chapel', 'end'], tells: 3 },   // tells = how often it is said in words
  lock: { full: .4, empty: -.5, moves: 1.4, turn: .7, rest: 4, reach: 1.9, wash: { every: .8, share: .16 } },
  ropes: { count: 11, right: 3, ring: 9.3, reach: 1.15, pull: .45, climbs: 40, top: .62, hint: 80, order: 5 },
  coat: { at: [-10.6, 4.4], reach: 1.3, seconds: 1.6, dye: 'tollTeal', wake: 3 },
  bells: { spots: [[-5.6, -4.6], [0, -5.6], [5.6, -4.6]], reach: 1.4, quiet: 1.1, beach: [[-1, -2.6], [2.6, 2.8], [6, -1.6]], every: 11, echo: 40 },   // echo = seconds in the chapel until its bells help
  coin: { at: [4.6, 3], reach: 1.5, seconds: .8 },
  piles: [[-4.6, 1.4], [-3, 4], [-.4, 4.9], [2, 1.2], [-1.2, 1.2], [4.8, -.4]],

  // ---------- words ----------
  say: {
    shut: 'It will not open yet.', far: 'It opens from the other side.', ladder: 'You drop the ladder. It stays down for good.', road: 'The grate opens. You are back at the Cross.',
    barred: 'Somewhere behind you, a heavy bar falls.', warn: 'A bell, far away. The water is coming.', first: 'The bell rings. Water runs in over the stones.', stair: 'Low water. Steps lead down on the left.',
    wheel: 'The wheel turns. One side drains, the other fills.', rope: 'The water drops!', wrong: 'Nothing. That rope is dry.', drip: 'Three of the ropes are dripping wet.', coat: 'This one fits you.', coin: 'You leave one coin in the stone hand.',
    bells: 'The altar slides aside.', bellsWrong: 'The bells fall silent.', echo: 'The bells remember a tune.', hum: 'The bells in the sand hum along.', secret: 'A secret place!', mini: 'The Captain is down. The bell is very close now.',
    fell: 'Back to the door of this room. What you opened stays open.', home: 'The door stays shut. The way home is open.',
  },
};
