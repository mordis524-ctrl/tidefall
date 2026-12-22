import { PAVING, SEA_MEADOW } from '../data/keepLooks.js';
import { harborPieces } from './scenery.js';
// RUNS (Dec 20): the keep is a run now: rooms on a drowned causeway in the sea lead back to the courtyard (the boss room).
import { RUNS } from '../data/runs.js';
import { layoutRun } from '../runs/runLayout.js';
import { pickRun, runSeed } from '../runs/runPicker.js';   // SHUFFLE: rooms picked from the run's pool by this page's seed
const POOLS = harborPieces.filter(p => p.type === 'tidePool').map(p => [p.x, p.z]);
const SEED = runSeed(), RUN = layoutRun(pickRun(RUNS.drownedKeep, SEED));
// ZONE FILE: The Drowned Keep courtyard.
// Everything in the zone is a kit piece from js/kit.js, built in this order.
// To change the level: edit, add or remove entries here. (The creator mode will write files like this.)
// Note: pieces that use randomness share one random stream, so reordering pieces reshuffles later random details.

export const DROWNED_KEEP = {
  id: 'drownedKeep',
  name: 'The Drowned Keep',
  seaSlate: true, // opt the shared shoreline and masonry pieces into the Keep palette
  // TRAVEL: mark expedition zones.
  kind: 'combat',
  run: 'drownedKeep', walkMore: RUN.walks, runSeed: SEED,   // RUNS: the causeway's rooms and corridors (js/data/runs.js)
  size: 18,                // courtyard half-width (walls sit at +/- size)
  shape: 'coast',          // ground shape: grass with a shoreline to the south
  playerStart: [0, 8],
  bossSpawn: [0, -13],
  enemySpawns: [[0, -14.5], [-14.5, 4.2], [14.5, -6.2], [-1, 15.5]],

  pieces: [
    // KEEPLOOK: the paved floor is its own piece (keepFloor) and the keep has its own dusk light.
    { type: 'coastTerrain', floor: .01 },
    { type: 'keepDusk' },
    { type: 'keepFloor', seaSlate: true, tile: PAVING.repeat },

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

    { type: 'rubble', count: 50, cool: true, rim: 3.2 },   // slate rubble; TRIM: only along the walls, the fighting floor stays clear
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

    // Keep the legacy scatter positions and draw count. All clump details use the meadow's own seed.
    { type: 'meadowGrass', look: 'clumps', seed: 3471, clumpStyle: SEA_MEADOW, keepClear: true,
      avoid: [[0,0,5,5], [0,14,3,5], [0,-13,3,6], [-14,4.2,5,2], [14,-6.2,5,2]],
      open: { half: 13.2, near: POOLS.map(([x, z]) => [x, z, 2.9]) } },   // TRIM: grass along the walls and pools only
    { type: 'tidalRocks', count: 40 },
    // RUNS: the old dock is gone (the causeway runs where it stood); the wreck sits clear of the rooms
    { type: 'wreck', x: 24, z: 60 },
    { type: 'sea', z: 60, rough: .55, color: '#138e98' },   // RUNS: softer sun glare, a touch deeper teal
    { type: 'motes' },
    ...[[-8,-15.6],[11,-15.65],[14.7,8.1],[-12,15.5]]   // TRIM: one coral garden per corner (was 8)
      .map(([x,z])=>({type:'reefGarden',x,z})),
    ...[[-10,-23,6],[10,-23,6],[-23,-7,5],[23,5,5]]
      .map(([x,z,height])=>({type:'watchSpire',x,z,height})),
    ...harborPieces.filter(p => p.type !== 'netBarrels' && p.type !== 'tornPennant'),   // TRIM: the anchor stays, the filler goes
    // KEEPLOOK: frame, height and wet ground.
    // Raised ledges along the inside of the walls (gaps left for the side gates, reefs, columns and torches).
    ...[[-17.3,-13.3,4.2],[-17.3,-7.7,2.2],[-17.3,-.9,5.4],[-17.3,7.5,1.4],[-17.3,13.2,4.4]].map(([x,z,length])=>({type:'keepLedge',x,z,length,face:'e'})),
    ...[[17.3,-12.1,6.6],[17.3,-2.55,2.5],[17.3,4.05,5.5],[17.3,12.45,5.9]].map(([x,z,length])=>({type:'keepLedge',x,z,length,face:'w'})),
    ...[[-12.4,-17.3,6],[7.6,-17.3,4],[14.1,-17.3,2.6]].map(([x,z,length])=>({type:'keepLedge',x,z,length,face:'s'})),
    { type: 'keepFallenColumn', x: -10.2, z: -5.2, dx: 3.4, dz: 2.6 },
    { type: 'keepFallenColumn', x: 11.6, z: 3.4, dx: -2.6, dz: -2.6, stump: false },
    // TRIM: the loose slabs and puddles are painted into the floor now (js/kit/floorPaint.js).
    { type: 'keepFloorPaint', cracked: 12,
      avoid: [[0,0,5.8],[0,8,2.6],[-10.2,-5.2,4],[11,2,3],[-9.8,-12.3,2],[-14,2,2],[8.8,-11.2,2],...POOLS.map(([x,z])=>[x,z,2.9]),[-8,5,1.6],[8,5,1.6],[-6,-7,1.6],[6,-7,1.6],[-7,12,1.6],[7,12,1.6]],
      puddles: [[-8.2,6.7,2,1.1,.3],[7.7,6.8,1.7,1,-.4],[-5.5,-5.3,1.5,.9,.6],[6.5,-5.5,1.9,1.1,-.2],[-6.6,13.7,2.1,1.2,.1],[7.4,13.6,1.6,1,.5],
        [5.2,-14.2,1.6,.9,.2],[-4.7,-14.1,1.4,.8,-.3],[-2.8,16.3,1.3,.7,0],[2.6,10.4,1.2,.7,.8]].map(([x,z,w,d,rot])=>[x,z,w*1.3,d*1.3,rot]) },
    // Teal sea glow by the pools and the broken sea wall; kelp in the wet corners.
    ...[[-11,4],[10.5,9],[10,-4],[5,-12],[-10,11.5],[-13,-2],[13,2]].map(([x,z])=>({type:'keepGlow',x,z,size:5.5,color:'#0f8f95'})),
    ...[[-6,17],[4.5,17.2],[-15.2,16.2],[15.6,15.8]].map(([x,z])=>({type:'keepGlow',x,z,size:6,color:'#127e8c'})),
    { type: 'keepFireflies' },
    ...[[-3.4,16.8],[3.2,17],[-15.4,15.4],[15.3,13.8],[-12.4,-.2],[12.4,-2.2]].map(([x,z])=>({type:'keepKelp',x,z})),
    ...RUN.pieces,   // RUNS: causeway floor + room decor
    // LEVEL WALLS (Dec 21): the courtyard is the boss room and nothing past its walls is walkable (js/world.js FENCE),
    // so the side gaps and the north gate are choked with fallen masonry: you can see why you can't walk out.
    // Plain brokenWall pieces: repaint them with `colors` like any wall (js/kitInfo.js wallParts). Kept last so the
    // pieces above keep their random details.
    ...[[-18, 3.15], [-18, 5.35]].map(([x, z], i) => ({ type: 'brokenWall', axis: 'z', x, z, length: 2.3, height: i ? 1.1 : .85 })),
    ...[[18, -7.35], [18, -5.15]].map(([x, z], i) => ({ type: 'brokenWall', axis: 'z', x, z, length: 2.3, height: i ? .9 : 1.15 })),
    ...[[-1.3, -18], [1.3, -18]].map(([x, z], i) => ({ type: 'brokenWall', axis: 'x', x, z, length: 2.6, height: i ? .95 : 1.2 })),
    // No return portal at the start: the way home opens when the boss falls (js/travel.js addArena).
  ],
};
