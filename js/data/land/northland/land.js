// THE HOME ISLAND as a land: everything about it in the words the game knows (js/land/heights.js, js/openCamera/). Shape: shape.js, the lighthouse one climbs: tower.js, what stands where: things.js, colors: colors.js.
// Step 1 of 3 is the shape: nobody lives here yet, no enemies, no words. What each spot is for: docs/NORTHLAND.md.
import { ground, RAMPS, COAST, COVE, LIGHT, out, along, shore } from './shape.js';
import { solidsOf, TREES_AT } from './things.js';
import { PAINTS, SKINS } from './colors.js';
import { LOOK } from '../newvale/colors.js';
import { TREES } from '../newvale/trees.js';
import { SHADE, COVER } from '../../../land/newvale/shade.js';

const road = (pts, w) => ({ skin: 'path', w, pts: pts.map(p => [p[0], p[1]]) }), on = id => RAMPS.find(r => r.id === id).pts;
const roads = [
  road([[10, 54], ...on('beachWay'), ...on('hillWay'), [1, -1], [-.6, -4.4]], 2.6),          // beach, grass, the door
  road([[4, 23.5], [20, 21], [30, 9], ...on('tongueWay')], 2.2), road([[30, 9], [38, -6], ...on('raftWay'), [28, -51]], 2),
  road([[3, 24], [-12, 22.5], ...[...on('steps')].reverse()], 1.8), road([[5, 0], [9, -10], [3, -20], [-12, -30], [-26, -36], [-38, -37]], 1.8),
];
const plants = TREES_AT.map(([kind, x, z, s, look], i) => ({ kind, x, z, s, look, y: ground(x, z), turn: i * 2.4 })), trunks = plants.map(p => ({ x: p.x, z: p.z, r: TREES[p.kind].trunk * p.s + .15, slim: true }));
const ring = (at, r, n = 24) => Array.from({ length: n }, (_, i) => [at[0] + Math.sin(i / n * 6.2832) * r, at[1] + Math.cos(i / n * 6.2832) * r]);
const paintAt = (x, z) => { const h = ground(x, z); return h < 5.3 ? 'sand' : h < 10.4 ? 'meadow' : 'hill'; };
export const NORTHLAND = {
  id: 'homeIsland', name: 'Home', start: [-.6, -2.6], bounds: [-90, -75, 172, 78], mapSize: 172, step: .5, lattice: 1.25, dab: 1.1,
  sea: -6, water: -.75, wild: ground, moon: [-.62, .60, .50], farFog: LOOK.fog.density, bossGround: COVE.at, outline: null, coast: COAST,
  stream: [], pond: null, basins: [], tunnels: [], terraces: [], stairs: [], ramps: RAMPS, roads, bridges: [], plots: [], plants, secrets: [], overlooks: [], camps: [], bosses: [], finds: [], rides: [], houses: [], forbidden: [],
  solids: [...solidsOf(ground), ...trunks],
  spots: [          // `&spot=<id>` starts there
    { id: 'home', name: 'Home', at: [-.6, -2.6], look: 180, map: 'tower' }, { id: 'top', name: 'The lamp', at: [LIGHT[0] + 3.0, LIGHT[1] + .6], look: 128 }, { id: 'beach', name: 'The beach', at: [10, 50], look: 0, map: 'anchor' }, { id: 'raft', name: 'The raft', at: [31, -51], look: 250, map: 'wheel' },
    { id: 'cove', name: 'The cove', at: [-52, 20], look: 0, map: 'skull' }, { id: 'lookout', name: 'The lookout', at: [-37, -36], look: 250, map: 'flag' }, { id: 'pool', name: 'The tide pool', at: [48, 27], look: 140, map: 'drop' }, { id: 'tongue', name: 'The long sand', at: out(56), look: 108 }, { id: 'end', name: 'The far end', at: out(114), look: 288, map: 'flower' },
  ],
  regions: [   // first match wins
    { id: 'cove', name: 'The cove', level: [1, 2], poly: ring(COVE.at, COVE.r + 3) }, { id: 'hill', name: 'Home', level: [1, 2], poly: ring(LIGHT, 26) }, { id: 'lookout', name: 'The lookout', level: [1, 2], poly: ring([-38, -38], 15) },
    { id: 'tongue', name: 'The long sand', level: [1, 2], poly: [out(50, -22), out(170, -22), out(170, 22), out(50, 22)] }, { id: 'raft', name: 'The raft beach', level: [1, 2], poly: [[12, -75], [70, -75], [70, -36], [24, -36]] }, { id: 'beach', name: 'The beach', level: [1, 2], poly: [[-300, -300], [300, -300], [300, 300], [-300, 300]] },
  ],
  campRules: { place: 58, remove: 74, leash: 27, again: 260, below: 9, loot: { gold: [1, 2], stones: 0, potions: 0 } },
  paints: PAINTS, skins: SKINS, shade: '#4a3a6c', curb: '#ffe0b0', sand: ['#fff3d2', '#f4e2bb', '#d8c39a', '#6cc8c0'], blooms: ['#fff6dc', '#ffd98a', '#9ae0d4', '#ffffff'], lampColor: '#ffe0a0', walls: { tint: [1, 1, 1] }, look: LOOK, paintAt, shadeGLSL: SHADE, coverGLSL: COVER,
};
export { along, shore };
