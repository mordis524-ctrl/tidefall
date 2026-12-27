// The hero's own boat beside the pier of the new Bellwake Vale (switch `playerBoat`, off). Pure data and rules. The boat itself: js/data/playerBoat.js. Drawn by js/land/newvale/boat.js.
// Bow to the sea (+z), the plank from its left side to the pier. A TEST PLACE until the story hands the boat over.
import { DECK, LANE, LONGER, deckWalls } from '../../playerBoat.js';
import { PIER } from './buildings.js';
import { ground } from './shape.js';
export const AT = [39, 216], SIDE = -1;
const EDGE = PIER.a[0] + PIER.w / 2, LINE = AT[1] + LANE.z, pierAt = z => PIER.h[0] + (PIER.h[1] - PIER.h[0]) * (z - PIER.a[1]) / (PIER.b[1] - PIER.a[1]);
const LIP = 1.36, IN = AT[0] - 2.75, DOWN = IN + .7;          // the plank ends on the boat's rim, one step over the deck
export const PLANK = { x0: EDGE - .1, x1: IN, y0: pierAt(LINE) + .06, y1: LIP + .02 };          // from the pier to the rim
export const SPOT = { id: 'boat', name: 'Your boat', at: [31.2, 213], look: 118 }, ABOARD = { id: 'deck', name: 'Your boat', at: [38.2, 219.5], look: 0 };
export const CABIN = [[-2.3, 1.2, -8], [2.3, 6.8, -3.6]];          // corners of its box in boat meters. The camera may go through it: the cabin turns to a faint shape while it is in the way (js/land/newvale/boat.js)
export function moor(land) { land.spots = [...land.spots, SPOT, ABOARD]; }
// How high one stands here, or null. Wider than the boat: who jumps over the rail comes down beside it and is slid back on deck. H.railed = nobody is helped over an edge here (js/openCamera/jump.js)
const OUT = [10, 13, 14.5 + LONGER];
export function deckAt(x, z) {
  if (Math.abs(z - LINE) <= 2 && x > EDGE && x < DOWN) return x < IN ? pierAt(z) + (LIP - pierAt(z)) * (x - EDGE) / (IN - EDGE) : LIP + (DECK - LIP) * (x - IN) / (DOWN - IN);
  return x > EDGE && x < AT[0] + OUT[0] && z > AT[1] - OUT[1] && z < AT[1] + OUT[2] ? DECK : null;
}
// The deck goes into the finished grid: no cliffs around it, and nothing of it is drawn as earth. H.bed = the bottom of the sea, for the water
export function deckGround(H) {
  const { step, x0, z0, nx } = H, plain = H.groundAt; H.railed = (x, z) => deckAt(x, z) !== null; H.bed = (x, z) => deckAt(x, z) !== null || Math.abs(x - PIER.a[0]) < 5 && z > 198 ? ground(x, z) : plain(x, z);          // under the pier too: from the boat one looks in below it
 
  for (let j = Math.floor((AT[1] - OUT[1] - 1 - z0) / step); j * step + z0 < AT[1] + OUT[2] + 1; j++) for (let i = Math.floor((EDGE - 2 - x0) / step); i * step + x0 < AT[0] + OUT[0] + 1; i++) { const x = x0 + i * step, z = z0 + j * step, y = deckAt(x, z), k = j * nx + i; if (y !== null) { H.ground[k] = y; H.clear[k] = 5; } else if (x <= EDGE && Math.abs(z - LINE) <= 1.5) H.clear[k] = 5; }
}
// everything that stops the feet, for H.block('ownBoat', ...)
export function boatWalls(state) {
  const out = deckWalls(state, SIDE).map(b => ({ ...b, x: b.x + AT[0], z: b.z + AT[1] }));
  for (const b of out) if (b.x + b.w / 2 < AT[0] - 1 && b.yaw === 0) { const right = b.x + b.w / 2, left = Math.max(b.x - b.w / 2, EDGE + .1); b.x = (right + left) / 2; b.w = right - left; }          // the walls on the pier's side end at the pier
  if (!state.plank) out.push({ x: EDGE + 1.2, z: LINE, w: 2.2, d: 4, yaw: 0 }); return out;
}
