import { harborPieces } from './scenery.js';
// ZONE FILE: The Drowned Keep courtyard.
// Everything in the zone is a kit piece from js/kit.js, built in this order.
// To change the level: edit, add or remove entries here. (The creator mode will write files like this.)
// Note: pieces that use randomness share one random stream, so reordering pieces reshuffles later random details.

export const DROWNED_KEEP = {
  id: 'drownedKeep',
  name: 'The Drowned Keep',
  // TRAVEL: mark expedition zones.
  kind: 'combat',
  size: 18,                // courtyard half-width (walls sit at +/- size)
  shape: 'coast',          // ground shape: grass with a shoreline to the south
  playerStart: [0, 8],
  bossSpawn: [0, -13],
  enemySpawns: [[0, -14.5], [-14.5, 4.2], [14.5, -6.2], [-1, 15.5]],

  pieces: [
    { type: 'coastTerrain' },

    // walls: north, west, east, south (south is low and broken)
    { type: 'wallRun', axis: 'x', at: -18, from: -15.4, to: 15.4, height: [2.6, 3.6], gaps: [[-2.6, 2.6]] },
    { type: 'wallRun', axis: 'z', at: -18, from: -15.4, to: 15.4, height: [1.8, 3.2], gaps: [[2, 6.5]] },
    { type: 'wallRun', axis: 'z', at: 18, from: -15.4, to: 15.4, height: [1.6, 3], gaps: [[-8.5, -4]] },
    { type: 'wallRun', axis: 'x', at: 18, from: -15.4, to: 15.4, height: [.5, 1.3], gaps: [[-5.5, 4]] },
    { type: 'gate', x: 0, z: -18, width: 6.8, height: 5.2 },

    // corner towers
    { type: 'tower', x: -18, z: -18, height: 7.6, roof: 'A', lean: .6 },
    { type: 'tower', x: 18, z: -18, height: 6, roof: 'B', lean: -.5 },
    { type: 'tower', x: -18, z: 18, height: 2.2 },
    { type: 'tower', x: 18, z: 18, height: 3 },

    { type: 'rubble', count: 50 },
    { type: 'courtyardDetails', seed: 733 },
    { type: 'runeDais', x: 0, z: 0 },
    { type: 'blossomTree', x: -9.8, z: -12.3, scale: .63 },
    { type: 'glowFlora' },

    { type: 'torch', x: -5, z: -15.8 },
    { type: 'torch', x: 5, z: -15.8 },
    { type: 'torch', x: -9, z: 15.6 },
    { type: 'torch', x: 9, z: 15.6 },
    { type: 'banner', x: -9, z: -17 },
    { type: 'banner', x: 9, z: -17 },

    { type: 'grassAndFlowers' },
    { type: 'tidalRocks', count: 40 },
    { type: 'dock', x0: -2, x1: 1, z0: 17, z1: 36 },
    { type: 'wreck', x: 15, z: 44 },
    { type: 'sea', z: 60 },
    { type: 'motes' },
    ...[[-8,-15.6],[11,-15.65],[-14.5,-5],[14.6,0],[-14.6,9.6],[14.7,8.1],[-12,15.5],[5,15.6]]
      .map(([x,z])=>({type:'reefGarden',x,z})),
    ...[[-10,-23,6],[10,-23,6],[-23,-7,5],[23,5,5]]
      .map(([x,z,height])=>({type:'watchSpire',x,z,height})),
    ...harborPieces,
    // No return portal at the start: the way home opens when the boss falls (js/travel.js addArena).
  ],
};
