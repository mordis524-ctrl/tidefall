// THE FIRE ISLAND as two lands, in the words the game knows (js/land/heights.js, js/openCamera/). Shapes: shape.js (the top), foot.js (the landing and the pillar). Places, ways and what is still open: docs/FIREISLAND.md.
import * as T from './shape.js';
import * as F from './foot.js';
import { solidsOfTop, solidsOfFoot } from './things.js';
import { PAINTS, SKINS } from '../northland/colors.js';
import { LOOK, SHADE } from './colors.js';
const ring = (at, r, n = 24) => Array.from({ length: n }, (_, i) => [at[0] + Math.sin(i / n * 6.2832) * r, at[1] + Math.cos(i / n * 6.2832) * r]), all = [[-900, -900], [900, -900], [900, 900], [-900, 900]], down = deg => T.DOWN.spot(deg * Math.PI / 180);
const common = { step: .5, lattice: 1.25, sea: -6, water: -.75, moon: [-.46, .74, .50], farFog: LOOK.fog.density, outline: null, stream: [], pond: null, basins: [], terraces: [], stairs: [], bridges: [], plots: [], plants: [], secrets: [], overlooks: [], camps: [], bosses: [], finds: [], rides: [], houses: [], forbidden: [], roads: [], ramps: [],
  campRules: { place: 58, remove: 74, leash: 27, again: 260, below: 9, loot: { gold: [1, 2], stones: 0, potions: 0 } }, paints: PAINTS, skins: SKINS, shade: '#4a3a6c', curb: '#ffe0b0', sand: ['#fff3d2', '#f4e2bb', '#d8c39a', '#6cc8c0'], blooms: ['#fff6dc'], lampColor: '#ffe0a0', walls: { tint: [1, 1, 1] }, look: LOOK, shadeGLSL: SHADE, paintAt: () => 'sand' };
export const FIREISLAND = { ...common,
  id: 'fireIsland', name: 'The Fire Island', start: [0, 300], bounds: [-345, -345, 345, 345], mapSize: 345, wild: T.ground, coast: T.COAST, tunnels: T.TUNNELS, bossGround: T.HOLE.at, solids: solidsOfTop(T.ground),
  spots: [          // `&spot=<id>` starts there. at = x, z, look = degrees from north, under = on the floor below
    { id: 'pier', name: 'The landing', at: [0, 302], look: 0, map: 'anchor' }, { id: 'town', name: 'Volcano’s Way', at: [2, 236], look: 0, map: 'home' }, { id: 'rim', name: 'The rim', at: [10, 138], look: 0, map: 'flag' }, { id: 'way', name: 'The way down', at: down(30), look: 70 }, { id: 'floor', name: 'The floor', at: [14, 30], look: 0, map: 'skull' },
    { id: 'crafter', name: 'Crafter’s Town', at: [14, -172], look: 300, map: 'anvil' }, { id: 'stairs', name: 'The steps in the wave', at: [-44, -167], look: 290 }, { id: 'glass', name: 'The cave in the glass', at: [-80, -194], under: true, look: 270 }, { id: 'ledge', name: 'The ledge under the wave', at: [-84, -147], look: 140, map: 'flag' },
    { id: 'pools', name: 'The hot steps', at: [-168, 24], look: 270, map: 'drop' }, { id: 'spring', name: 'The backward spring', at: [-134, -62], look: 270 }, { id: 'bridge', name: 'The bridge', at: [194, -4], look: 330 }, { id: 'waves', name: 'The small waves', at: [170, 124], look: 80 }, { id: 'den', name: 'The den', at: [202, 119], look: 92 }, { id: 'source', name: 'Where the river starts', at: [212, -224], look: 210, map: 'flag' },
    { id: 'arm', name: 'The arm', at: T.polar(T.ARM.deg, 124), look: 105 }, { id: 'behind', name: 'Behind the fall', at: down(64), look: 20 }, { id: 'hike', name: 'The way out', at: [54, 259], look: 325 },
  ],
  regions: [ { id: 'town', name: 'Volcano’s Way', level: [1, 2], noWeapons: true, poly: ring(T.TOWN.at, 50) }, { id: 'crafter', name: 'Crafter’s Town', level: [1, 2], noWeapons: true, poly: ring(T.CRAFT.at, 54) }, { id: 'hole', name: 'The reverse volcano', level: [1, 2], poly: ring(T.HOLE.at, 128, 40) }, { id: 'pools', name: 'The hot steps', level: [1, 2], poly: ring([-212, 14], 62) }, { id: 'waves', name: 'The small waves', level: [1, 2], poly: ring([196, 122], 62) }, { id: 'all', name: 'The Fire Island', level: [1, 2], poly: all } ],
};
export const FIREFOOT = { ...common,
  id: 'fireFoot', name: 'The Fire Island', start: [0, 302], bounds: [-175, -175, 175, 347], mapSize: 347, wild: F.ground, coast: F.COAST, tunnels: F.TUNNELS, bossGround: [0, 150], solids: solidsOfFoot(F.ground),
  spots: [ { id: 'dock', name: 'The landing', at: [0, 302], look: 0, map: 'anchor' }, { id: 'sand', name: 'The sand', at: [-8, 190], look: 0 }, { id: 'climb', name: 'The climb', at: F.UP.spot(.2), look: 60, map: 'flag' }, { id: 'high', name: 'Halfway', at: F.UP.spot(5.6), look: 0 }, { id: 'end', name: 'The last stretch', at: F.UP.spot(F.UP.all - .25), look: 0 } ],
  regions: [{ id: 'all', name: 'The Fire Island', level: [1, 2], poly: all }],
};
