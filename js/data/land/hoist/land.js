// HOIST as a land: everything about it in the words the game knows (js/land/heights.js, js/openCamera/). Shape: shape.js, what stands where: town.js, rooms: rooms.js.
import { at, wild, TERRACES, WAYS, SPANS, STEPS, STREET, HOLLOW } from './shape.js';
import { CHESTS } from './chests.js';
import { townSolids, TREES_AT } from './town.js';
import { ROOMS, houseOf, roomSolids, TAVERN, STORE, spin } from './rooms.js';
import { LOOK } from '../newvale/colors.js'; import { outline } from '../newvale/trunk.js';
import { SHADE, COVER } from '../../../land/newvale/shade.js';

const ring = (from, to, r0, r1, n = 60) => { const P = []; for (let i = 0; i <= n; i++) P.push(at(from + (to - from) * i / n, r1)); for (let i = n; i >= 0; i--) P.push(at(from + (to - from) * i / n, r0)); return P; };
export const HOUSES = ROOMS.map(houseOf);
const gate = at(STREET.deg, STREET.r0 - 3.4), way = at(STREET.deg, STREET.r0 - 9), door = spin(TAVERN, 0, 7.4);
export const HOIST = {
  id: 'hoist', name: 'Hoist', start: gate, bounds: [-96, -54, 96, 106], mapSize: 100, step: .5, lattice: 1.5,
  sea: -6, water: -.75, wild, moon: [-.62, .60, .50], farFog: LOOK.fog.density, bossGround: [0, 0], outline: null, coast: [...ring(-100, 96, 16, 86)],
  stream: [], pond: null, basins: [], tunnels: [],
  terraces: TERRACES, stairs: WAYS.map(w => ({ ...w, kind: 'stair' })), ramps: [], roads: [], bridges: SPANS, plots: [], plants: [], secrets: [], overlooks: [], camps: [], bosses: [], finds: [], rides: [],
  solids: [...townSolids(), ...CHESTS.map(c => ({ x: c.at[0], z: c.at[1], w: 1.7, d: 1.1, yaw: c.face, slim: true, kind: 'thing', top: HOLLOW.h + 1.2 })), ...ROOMS.flatMap(roomSolids)], houses: HOUSES,
  forbidden: [ring(-140, 140, 86, 98, 60)],
  spots: [
    { id: 'gate', name: 'The street', at: gate, look: -84, map: 'arrow' }, { id: 'market', name: 'The market', at: at(3, 38), look: 180, map: 'coin' }, { id: 'tavern', name: 'Patty’s', at: door, look: -21.5, map: 'flower' }, { id: 'pattys', at: spin(TAVERN, 0, 3), look: -21.5 },
    { id: 'quay', name: 'The harbor', at: at(0, 24), look: 0, map: 'anchor' }, { id: 'store', name: 'Marge’s', at: spin(STORE, -1.4, 5.4), look: 13.5, map: 'chest' }, { id: 'inStore', at: spin(STORE, -1.2, 1), look: 13.5 }, { id: 'forge', name: 'The forge', at: at(-56, 21.5), look: -56, map: 'skull' }, { id: 'jetty', name: 'The long jetty', at: at(-8, 9), look: 0 }, { id: 'top', name: 'The upper street', at: at(-6, 56), look: 180 }, { id: 'hollow', at: [-55.4, 18.9], look: -95 } /* in front of the hidden hollow */, { id: 'yard', name: 'The boatyard', at: at(-80, 19.5), look: -80, map: 'wheel' },
  ],
  regions: [{ id: 'hoist', name: 'Hoist', level: [1, 8], noWeapons: true, city: true, poly: [[-200, -200], [200, -200], [200, 200], [-200, 200]] }],
  campRules: { place: 1, remove: 2, leash: 1, again: 999, below: 9, loot: { gold: [1, 1], stones: 0, potions: 0 } },
  look: LOOK, shadeGLSL: SHADE, coverGLSL: COVER,
};
// the trees need to know how high their foot stands
export function plant(H) { HOIST.plants = TREES_AT.map(([deg, r, y, s, kind, look], i) => { const [x, z] = at(deg, r); return { x, z, y: y ?? H.groundAt(x, z), s, kind, look, turn: i * 2.4 }; }); for (const p of HOIST.plants) p.foot = outline(p, H.groundAt); return HOIST.plants; }
