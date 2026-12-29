// HOIST, where the village ends (the owner's first walk, Dec 28: "you can run through the wall here and fall through the earth"). Pure, runs in node (tools/open/hoistEdge.mjs).
// `inside` = every spot one gets to on foot from the gate, and what stands between them (houses, tubs, walls between the steps). Everything else is closed, on foot AND in the air:
// the drawn rock, the ground behind it, the open water. H.fence(x, z) says it (js/openCamera/jump.js asks), H.clear says it to the feet.
import { shutRock } from '../newvale/rockSolid.js';
import { boxDist } from '../heights.js';
import { STREET, alongStreet } from '../../data/land/hoist/shape.js';
const LOWEST = .9;          // lower than the lowest planks: there is only water
const BODY = [[0, 0], [.35, 0], [-.35, 0], [0, .35], [0, -.35]];
export function closeTown(H, rocks, distances, start, bars = []) {
  const N = H.nx * H.nz, X = k => H.x0 + (k % H.nx) * H.step, Z = k => H.z0 + Math.floor(k / H.nx) * H.step; shutRock(H, rocks, distances, []);
  // ---- on foot from the gate, over bridges and jetties too ----
  const seen = new Uint8Array(N), Q = [], start0 = Math.round((start[1] - H.z0) / H.step) * H.nx + Math.round((start[0] - H.x0) / H.step), high = k => H.heightAt(X(k), Z(k)), free = k => { const b = H.bridgeAt(X(k), Z(k)); return b ? b.strip(X(k), Z(k), .3) || H.clear[k] >= 0 : H.clear[k] >= 0; };
  seen[start0] = 1; Q.push(start0); while (Q.length) { const k = Q.pop(), h = high(k); for (const d of [1, -1, H.nx, -H.nx]) { const j = k + d; if (j < 0 || j >= N || seen[j] || !free(j) || Math.abs(high(j) - h) > .9) continue; seen[j] = 1; Q.push(j); } }
  // ---- what is built and lies between: houses, things, the edges of the steps. Rock doesn't count ----
  const shut = new Uint8Array(N); let closed = 0;
  for (let k = 0; k < N; k++) { if (seen[k]) continue; const x = X(k), z = Z(k), y = H.ground[k], own = H.owner[k] >= 0 && ![.6, 1.4, 2.2].some(h => rocks.inside(x, y + h, z, .3)), [out, off] = alongStreet(x, z); if (own || out > STREET.r0 && out < STREET.r1 && Math.abs(off) < STREET.w / 2 - .3) continue; shut[k] = 1; }
  // a pocket behind a piece of rock: built, nothing in the way, but nobody gets there. Closed as well
  { for (let k = 0; k < N; k++) if (!seen[k] && !shut[k] && H.clear[k] > .3 && !H.railed?.(X(k), Z(k)) && !H.bridgeAt(X(k), Z(k))) shut[k] = 1; }
  const d = distances(shut, H.nx, H.nz); for (let k = 0; k < N; k++) { if (shut[k]) { closed++; H.clear[k] = Math.min(H.clear[k], -.5); } else H.clear[k] = Math.min(H.clear[k], Math.sqrt(d[k]) * H.step - .45); /* half a cell more, so nobody on foot ever stands on a closed one */ }
  const cell = (x, z) => { const i = Math.round((x - H.x0) / H.step), j = Math.round((z - H.z0) / H.step); return i < 0 || j < 0 || i >= H.nx || j >= H.nz ? -1 : j * H.nx + i; };
  // over the sea, the drawn rock, or the gap while the street hangs up on its ropes: nobody gets there, whatever he jumps from
  H.streetUp = false; H.fence = (x, z) => { const k = cell(x, z); if (k < 0 || shut[k] || H.heightAt(x, z) < LOWEST) return true; if (H.streetUp) { const [out, off] = alongStreet(x, z); if (out > STREET.r0 + .1 && out < STREET.r1 + 1 && Math.abs(off) < 4.4) return true; } return false; };
  // THE EDGE OF THE WATER (the owner, Dec 29: "it's just like you can't move forward anymore"): where nobody can stand and the water is close. Docks and the street are dry. In the air it holds him like on foot (js/openCamera/jump.js)
  const wet = new Uint8Array(N); for (let k = 0; k < N; k++) if (H.ground[k] < LOWEST) wet[k] = 1; const w = distances(wet, H.nx, H.nz), NEAR = (2.8 / H.step) ** 2;
  H.brink = (x, z) => { const k = cell(x, z); if (k < 0 || w[k] > NEAR || H.clearAt(x, z) >= .07) return false; const b = H.bridgeAt(x, z); return !b?.strip(x, z, .56); };
  // shut at the height of a body: the hillside as it is drawn (behind the houses he jumped into it; floor = the ground under him now, so it is a wall however high he jumps), and `bars` = [{ x, z, w, d, yaw, top }]
  H.bar = (x, z, y, floor = y) => { for (const b of bars) if (y < b.top && boxDist(x, z, b) < .3) return true; for (const [a, c] of BODY) if (H.wild(x + a, z + c) > floor + .5) return true; return false; };
  H.reach = (x, z) => { const k = cell(x, z); return k >= 0 && !!seen[k]; };
  return { closed, seen: seen.reduce((a, b) => a + b, 0) };
}

