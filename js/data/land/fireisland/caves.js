// THE FIRE ISLAND, how it looks inside its caves. wall, wall2 = the rock, vein = lines in it that shine a little, dim = the light that is everywhere, day = what comes in at the mouth, lamps = x, y, z, how far, color, how strong (six at most)
import { TUNNELS, DRAIN } from './shape.js';
import { TUNNELS as LOW } from './foot.js';
const at = (L, id, i, up = 2, o = [0, 0]) => { const p = L.find(t => t.id === id).pts; const q = p[i < 0 ? p.length + i : i]; return [q[0] + o[0], q[2] + up, q[1] + o[1]]; };
const W = TUNNELS.find(t => t.id === 'wave').pts;          // hull = from here to there the way leads through the old ship: planks and ribs
export const CAVES = {
  fall:  { wall: '#8a6a7c', wall2: '#5c4864', vein: '#ffb060', floor: '#b89a86', floor2: '#7c6674', dim: '#7c6a98', day: '#d89468', lamps: [[...at(TUNNELS, 'fall', 4, 1), 7, '#58e0d0', 1.1], [...at(TUNNELS, 'fall', -1, 5), 6, '#ffb070', .9], [...at(TUNNELS, 'fall', 1, 3), 4, '#ff9a50', .45]] },
  den:   { wall: '#7a4c4c', wall2: '#4a3044', vein: '#ff7a2c', floor: '#a07a60', floor2: '#654a50', dim: '#70507c', day: '#ffe2c0', lamps: [[...at(TUNNELS, 'den', 5, 1, [5, 3]), 6, '#ff8a34', 1.5], [...at(TUNNELS, 'den', 5, 1, [-6, 4]), 5, '#ffa83c', 1.2], [...at(TUNNELS, 'den', 6, 1), 6, '#ff6a2a', 1.3], [...at(TUNNELS, 'den', 4, 1.5), 3, '#ff9a4a', .7]] },
  wave:  { wall: '#4a3468', wall2: '#2a1c40', vein: '#ff9a3c', floor: '#6a5688', floor2: '#3c2e58', dim: '#8478b8', day: '#dfeaff', glass: true, hull: [W[4][0] + (W[5][0] - W[4][0]) * .45, W[4][1] + (W[5][1] - W[4][1]) * .45, W[6][0] + (W[7][0] - W[6][0]) * .35, W[6][1] + (W[7][1] - W[6][1]) * .35], lamps: [[...at(TUNNELS, 'wave', 3, 12, [-6, 0]), 11, '#ffb068', 1.5], [...at(TUNNELS, 'wave', 4, 9, [-5, 3]), 9, '#f07ab8', 1.3], [...at(TUNNELS, 'wave', 2, 6), 6, '#9ab0ff', .8], [...at(TUNNELS, 'wave', 5, 4), 5, '#ffb878', .8]] },
  hike:  { wall: '#a08490', wall2: '#6c5670', vein: '#63c6bb', floor: '#d0b498', floor2: '#98808a', dim: '#9488b4', day: '#fff0d4', lamps: [[...at(TUNNELS, 'hike', 3, 2.4), 4, '#ffd09a', .8]] },
  drain: { wall: '#4f8a92', wall2: '#2f5470', vein: '#8ff4e0', floor: '#9ac8bc', floor2: '#5a8c94', dim: '#6a90b8', day: '#dffcf4', lamps: [[...at(TUNNELS, 'drain', 4, 4), 9, '#6cf0e0', 1.3], [...at(TUNNELS, 'drain', 5, 3, [-3, 2]), 7, '#a8e8ff', 1], [...at(TUNNELS, 'drain', 3, 2), 4, '#7ce8d8', .8]] },
  up:    { wall: '#a08490', wall2: '#6c5670', vein: '#63c6bb', floor: '#d0b498', floor2: '#98808a', dim: '#9488b4', day: '#fff0d4', lamps: [[...at(LOW, 'up', 2, 2.4), 4, '#ffd09a', .8]] },
  rest:  { wall: '#7c8ca0', wall2: '#566080', vein: '#8ff4e0', floor: '#c8b8a8', floor2: '#8c8898', dim: '#8c9cc4', day: '#fff0d4', lamps: [[...at(LOW, 'rest', 3, 2), 7, '#7ce8dc', 1.1]] },
};
