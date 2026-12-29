// THE HOME ISLAND: what stands where. Pure data. Pieces: assets/models/blender/northland/northland.glb (tools/atelier/packs/northland.mjs), drawn by js/land/northland/pieces.js.
// [piece, x, z, degrees (0 = its front looks south), size, meters sunk into the ground]
import { LIGHT, ARCH, POOL, out, TURN, TONGUE, dice, shore } from './shape.js';
import { MORE, fallenSolids } from './fallen.js';
const D = 180 / Math.PI, W = ['OldWall_E', 'OldWall_C', 'OldWall_F', 'OldWall_B', 'OldWall_D', 'OldWall_A'];
export const SIZES = { OldWall_A: [1.5, 1.1, 1.1], OldWall_B: [2.4, 1.4, 1.8], OldWall_C: [3.0, 1.7, 1.4], OldWall_D: [3.7, 1.9, 2.5], OldWall_E: [4.9, 2.4, 2.4], OldWall_F: [6.0, 2.7, 3.3] };          // wide, deep, high
// how high they are from one end to the other, measured on the pieces: [from, to, high]. Broken low ends and gaps are really low
const STEPS = { OldWall_A: [[-.75, .25, 1], [.25, .75, .7]], OldWall_B: [[-1.2, 0, 1.65], [0, .6, 1.25], [.6, 1.2, .8]], OldWall_C: [[-1.5, -.5, 1.2], [-.5, .5, .7], [.5, 1.5, 1.3]], OldWall_D: [[-1.85, .3, 2.25], [.3, 1.2, 1.45], [1.2, 1.85, 1]], OldWall_E: [[-2.45, 2.45, 2]], OldWall_F: [[-3, -2.5, 2], [-2.5, 1, 3.1], [1, 3, 1.2]] };
// the old rocks around the lighthouse, about 17 m from it, their worn side out: a circle nobody notices at first. Open where the way comes up and in front of the door
const RING = [-168, -146, -121, -99, -74, -52, -30, 62, 84, 108, 131, 153, 176].map((a, i) => { const r = 17 + .9 * (dice(i, 1) - .5), t = a / D; return [W[i % 6], LIGHT[0] + Math.sin(t) * r, LIGHT[1] + Math.cos(t) * r, a + 180 + 9 * (dice(i, 2) - .5), 1 + .16 * dice(i, 3), .35 + .3 * dice(i, 4)]; });
// two rows out to sea, closer together the farther out, with gaps the water has torn
const ROWS = [-1, 1].flatMap(e => { const L = []; for (let s = e < 0 ? 49 : 52, i = 0; s < 118; i++) { const k = (s - 17) / 110, o = e * (15.6 - 3.6 * k + 1.2 * (dice(i, 5, e) - .5)), n = W[(i * 5 + (e > 0 ? 2 : 0)) % 6], [x, z] = out(s, o), size = 1.35 + .45 * dice(i, 6, e); L.push([n, x, z, TURN * D + (e < 0 ? 0 : 180) + 12 * (dice(i, 7, e) - .5), size, .4 + .7 * dice(i, 8, e)]); s += SIZES[n][0] * size + (dice(i, 9, e) < .3 ? 7 : 2.2) + 2.4 * dice(i, 10, e); } return L; });
// and at its end once more a circle, half of it gone
const END = [-34, 14, 52, 90, 128, 166].map((a, i) => { const [cx, cz] = out(TONGUE.to - 15, 0), t = a / D, r = 10.6 + dice(i, 11); return [W[(i * 5 + 1) % 6], cx + Math.sin(t) * r, cz + Math.cos(t) * r, a + 180, 1.3 + .4 * dice(i, 12), .5 + .4 * dice(i, 13)]; });
// the broken arch (OldWall_F) is the one everybody remembers: only three of them, far apart. Every second wall of a kind is a mirror image (last value true)
const OTHER = { 8: 'OldWall_E', 12: 'OldWall_B', 17: 'OldWall_E' }, seen = {};
export const OLDWALLS = [...RING, ...ROWS, ...END].map(([n, ...v], i) => { n = OTHER[i] || n; seen[n] = (seen[n] || 0) + 1; return [n, ...v, seen[n] % 2 === 0]; }).concat(MORE);
export const TIDEPOOL = [POOL.at[0], POOL.at[1]];
const lie = (n, s, o, deg, size = 1, sunk = .3) => [n, ...out(s, o), TURN * D + deg, size, sunk];
export const THINGS = [
  ['BigCrabArch', ...ARCH.at, ARCH.yaw * D, ARCH.size, .25], ['BeachSteps', -25, 30.65, -17, 1, 0], ['LookoutPost', -41.5, -38.5, -62, 1.05, .05],
  ['TidePool', ...TIDEPOOL, 25, 1.25, .12], ['RaftYard', 21, -50.5, 150, 1, 0], ['Raft_Half', 27.5, -55, 164, 1, .02],
  ['OldRing', ...out(127, -5.2), 40, 1.15, .12], ['SandHole:SandHole', ...out(121.5, 2.6), 20, 1.05, .16], ['SandHole:Buried_Brass', ...out(121.5, 2.6), 20, 1.05, .16],
  lie('OldStep_C', 58, 3.6, 78, 1.1, .34), lie('OldStep_A', 65, -2.8, 98, 1, .22), lie('OldStep_B', 73, 1.6, 84, 1.05, .30), lie('OldStep_A', 83, -4.5, 110, 1.1, .26), lie('OldStep_C', 92, .6, 90, 1, .38), lie('OldStep_B', 104, 3.8, 70, 1, .3), lie('OldStep_A', 112, -1.4, 95, 1.1, .22),
];
// how one is stopped: [wide, deep, high, forward] for a box, or a number for a round thing. The core has a top, the slim one around it only stops the feet
const CORE = { BigCrabArch: null, RaftYard: [3.2, 2, 1.1], Raft_Half: [3.2, 2.4, .7], OldRing: null, TidePool: null, LookoutPost: null };
export function solidsOf(ground) {
  const S = [], add = (x, z, deg, w, d, high, y, o = [0, 0]) => { const yaw = deg / D, c = Math.cos(yaw), s = Math.sin(yaw), X = x + o[0] * c + o[1] * s, Z = z - o[0] * s + o[1] * c; S.push({ x: X, z: Z, w, d, yaw, top: y + high }, { x: X, z: Z, w: w + .5, d: d + .5, yaw, slim: true }); };
  for (const [n, x, z, deg, k, sunk, mirror] of OLDWALLS) { if (shore(x, z) <= -6) continue; const [w, d] = SIZES[n], yaw = deg / D, y = ground(x, z), e = mirror ? -1 : 1;
    for (const [a, b, h] of STEPS[n]) { const o = e * (a + b) / 2 * k; S.push({ x: x + o * Math.cos(yaw), z: z - o * Math.sin(yaw), w: (b - a) * k, d: d * k * .97, yaw, top: y + h * k - sunk }); }
    S.push({ x, z, w: w * k + .3, d: d * k + .3, yaw, slim: true }); }
  for (const [n, x, z, deg, k, sunk] of THINGS) { const y = ground(x, z), b = CORE[n]; if (b) add(x, z, deg, b[0] * k, b[1] * k, b[2] * k - sunk, y);
    if (n === 'BigCrabArch') for (const e of [-1, 1]) add(x, z, deg, 1.75 * k, 3.1 * k, 5.6 * k, y, [e * 3.62 * k, 0]);
    if (n === 'OldRing') for (const e of [-1, 1]) add(x, z, deg, .8 * k, .8 * k, .9, y, [e * 1.6 * k, 0]);
    if (n === 'LookoutPost') for (const e of [-1, 1]) for (const f of [-1, 1]) { const yaw = deg / D, c = Math.cos(yaw), s = Math.sin(yaw), a = e * 1.12 * k, b2 = -.29 + f * .95 * k; S.push({ x: x + a * c + b2 * s, z: z - a * s + b2 * c, r: .2, slim: true }); } }
  // the lighthouse: what the camera and a jump run into (feet: tower.js), and the lean-to beside it
  S.push({ x: LIGHT[0], z: LIGHT[1], r: 3.5, top: ground(...LIGHT) + 13.6 }); S.push(...fallenSolids(ground)); return S;
}
// the trees: kind (js/data/land/newvale/trees.js), x, z, size, whose colors (TREE.ramps). Few of them, the wind owns this place
export const TREES_AT = [[1, -27, 14, .98, 'sea'], [0, -36.5, 11, .92, 'lagoon'], [2, 30, 16, .94, 'cream'], [1, 40, -9, .96, 'sea'], [0, 35.5, -13, .90, 'lagoon'], [1, -21, -39, .95, 'lagoon'], [0, -30, -40, .92, 'sea'], [0, 9, -33.5, .90, 'sea'], [2, -12.5, 20.5, .92, 'cream'], [0, 24, 20.5, .92, 'sea']];
