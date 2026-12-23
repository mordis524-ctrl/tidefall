// A tiny land that shows the lift works: a slope, a stair, a bridge over a path. ?play&zone=redmoon&land=proof
import { PAINTS, SKINS, COLORS, LOOK } from './redmoonColors.js';

export const PROOF = {
  id: 'proof', name: 'Proof of the lift', start: [0, 24], mapSize: 50, bounds: [-54, -54, 54, 54], step: .5, lattice: 1.5, sea: -30, water: -20,
  outline: [[-48, -48], [48, -48], [48, 48], [-48, 48]], moon: [.38, .62, .68], farFog: .003,
  wild: (x, z) => { const t = Math.min(1, Math.max(0, (Math.abs(x) - 24) / 3)); return x > 14 ? Math.min(6, Math.max(0, (14 - z) * .3)) : (z < 8 && z > -30 && x > -40) ? 0 : 0; },
  tall: { house: 6.6 },
  terraces: [{ id: 'low', h: 5, skin: 'market', rail: .5, poly: [[-14, -8], [14, -8], [14, -34], [-14, -34]] }, { id: 'west', h: 5, skin: 'garden', rail: .4, poly: [[-46, -8], [-26, -8], [-26, -34], [-46, -34]] }],
  stairs: [{ id: 'up', skin: 'street', w: 7, pts: [[0, 8, 0], [0, 4, 0], [0, -8, 5], [0, -12, 5]] }],
  roads: [{ skin: 'dirt', w: 4, pts: [[-20, 20], [-20, -44]] }, { skin: 'dirt', w: 4, pts: [[0, 24], [20, 20], [22, -20]] }],
  bridges: [{ id: 'span', a: [-26, -20], b: [-14, -20], w: 5, ha: 5, hb: 5, span: 12 }],
  plots: [{ kind: 'house', x: -8, z: -28, yaw: 0, w: 8, d: 7 }, { kind: 'house', x: 6, z: -28, yaw: 0, w: 9, d: 7 }],
  lamps: [[-4, -10, 5], [4, -10, 5]], paintAt: x => x > 14 ? 'vines' : 'coast', paints: PAINTS, skins: SKINS, ...COLORS, look: LOOK,
  regions: [{ id: 'proof', name: 'Proof', level: [1, 40], poly: [[-60, -60], [60, -60], [60, 60], [-60, 60]] }],
  campRules: { place: 30, remove: 48, leash: 28, again: 200, loot: { gold: [5, 9], stones: 0, potions: 1 } },
  camps: [{ id: 'a', at: [34, -6], foes: ['sailor', 'archer', 'crab'] }],
  spots: [{ id: 'slope', at: [26, 4] }, { id: 'stair', at: [0, -2] }, { id: 'under', at: [-20, -12] }, { id: 'deck', at: [-16, -20] }, { id: 'top', at: [0, -14] }],
  overlooks: [],
};
