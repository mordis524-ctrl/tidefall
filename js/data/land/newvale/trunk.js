// TRUNKS: how thick the wood of a tree is, all around and at every height, roots too. One rule for every tree of trees.js, in every land: the picture (js/land/newvale/crown.js),
// the walking (js/land/heights.js through `solids`), jumps and wide bodies (`trunksOf`) and the camera (js/land/newvale/solid.js) all ask here, so what is drawn and what is solid can't drift apart. Pure.
//   stemOf(T)          { top, mid(y), thick(y, a) } at size 1, in the tree's own space; a = the angle around it, height 0 = its foot
//   trunkSolid(p, at)  what goes into land.solids. p = a plant, at(x, z) = the ground. `edge(x, z)` = meters from the place where the MIDDLE of a hero stops (below 0 = inside)
//   trunksOf(H, plants) puts H.wood(x, z, y) and H.keepOff(p, r, to) on the heights of a land
import { TREES } from './trees.js';

const clamp = v => Math.min(1, Math.max(0, v)), ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export function stemOf(T) {
  const high = T.tall - T.clear, ph = T.seed * 1.7, W = T.trunk;
  if (T.bare) { const top = T.clear + high * .62; return { top,
    mid: y => { const k = ease(2, T.clear, y) * T.bent * (1 + .5 * y / T.tall); return [k * (Math.sin(y * .62 + ph) + .35 * Math.sin(y * 1.3)), k * (Math.cos(y * .55 + ph * 1.3) - .2)]; },
    thick: (y, a) => { const peak = .5 + .5 * Math.cos((a + y * .3) * 5); return W * mix(1, .16, ease(0, top, y)) * (1 + .14 * Math.cos((a + y * .3) * 5) + .08 * Math.sin(y * 2.1 + a)) + W * (1.5 * Math.exp(-y / (W * .8)) * (.12 + .88 * peak * peak) + .18 * Math.exp(-y / 1.9) * peak); } }; }
  const top = T.clear + high * .28, roots = 5; return { top,
    mid: y => { const k = ease(2, T.clear * .95, y) * T.bent; /* straight up to the height of the camera */ return [k * (Math.sin(y * .52 + ph) + .35 * Math.sin(y * 1.1)), k * (Math.cos(y * .47 + ph * 1.3) - .2)]; },
    thick: (y, a) => { const twist = a + y * .16, peak = .5 + .5 * Math.cos(twist * roots); return W * mix(1, .50, ease(0, top, y)) * (1 + .10 * Math.cos(twist * roots) + .05 * Math.cos(a * 3 + y * .9) + .06 * Math.sin(y * 2.1 + a)) + W * (1.35 * Math.exp(-y / (W * .8)) * (.12 + .88 * peak * peak) + .16 * Math.exp(-y / 1.9) * peak); } };
}
export const SUNK = .25;          // so deep a tree stands in the ground (js/land/newvale/forest.js)
const stems = TREES.map(stemOf);
// where the wood of a plant is, `up` meters over its foot, in the direction (dx, dz) from its middle: [how far the middle is pushed aside, how thick]. Turned, leaning and sized as it is drawn
export function woodAt(p, up, dx, dz) {
  const S = stems[p.kind], y = Math.max(0, (up + SUNK) / p.s), [mx, mz] = S.mid(y), c = Math.cos(p.turn || 0), s = Math.sin(p.turn || 0), lean = Math.tan(p.lean || 0) * (up + SUNK), X = (mx * c + mz * s) * p.s + lean * Math.sin(p.way || 0), Z = (mz * c - mx * s) * p.s + lean * Math.cos(p.way || 0);
  const u = dx * c - dz * s, v = dx * s + dz * c; return [X, Z, S.thick(y, Math.atan2(-v, u)) * p.s * 1.04];
}
// the trunk as a round post at height y, for the camera: its middle there, the thickest it is, and `air` around it
export function trunkOf(p, x, y, z, air) { const up = Math.max(-SUNK, y - p.y); let r = 0, q; for (let i = 0; i < 10; i++) { q = woodAt(p, up, Math.cos(i * .6283), Math.sin(i * .6283)); r = Math.max(r, q[2]); } return { x: p.x + q[0], z: p.z + q[1], r: r + air }; }
// how far a standing body keeps from the wood: [height over the ground, meters]. Feet may come close to a root, shoulders and arms may not touch the trunk
const BODY = [[.12, .10], [.45, .18], [.95, .30], [1.45, .30]], N = 40, TURN = Math.PI * 2;
export function outline(p, at, body = BODY) {          // the line the middle of a body stays outside of: N distances around the foot
  const dots = []; for (let i = 0; i < N; i++) { const a = i / N * TURN, dx = Math.cos(a), dz = Math.sin(a); for (const [h, r] of body) { const q = woodAt(p, 0, dx, dz)[2], up = at(p.x + dx * q, p.z + dz * q) - p.y + h, [x, z, w] = woodAt(p, Math.max(-SUNK, up), dx, dz), X = x + dx * w, Z = z + dz * w; dots.push([Math.atan2(Z, X), Math.hypot(X, Z), r]); } }
  const far = new Float32Array(N); for (let i = 0; i < N; i++) { const a = i / N * TURN; let best = 0; for (let q = -7 * body.length; q < 8 * body.length; q++) { const [b, d, r] = dots[(i * body.length + q + dots.length) % dots.length], s = d * Math.sin(a - b), c = d * Math.cos(a - b); if (c > 0 && Math.abs(s) < r) best = Math.max(best, c + Math.sqrt(r * r - s * s)); } far[i] = best; }
  // no notches between the roots: whoever runs at a tree slides around it and never gets caught there. So it is the tight line around all of it
  const pt = [...far].map((d, i) => [Math.cos(i / N * TURN) * d, Math.sin(i / N * TURN) * d, i]), turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), from = far.indexOf(Math.max(...far)), ring = [], hull = Float32Array.from(far);
  for (let q = 0; q <= N; q++) { const c = pt[(from + q) % N]; while (ring.length > 1 && turn(ring.at(-2), ring.at(-1), c) <= 0) ring.pop(); ring.push(c); }
  for (let q = 0; q + 1 < ring.length; q++) { const [x1, z1, a] = ring[q], [x2, z2, b] = ring[q + 1]; for (let i = (a + 1) % N; i !== b; i = (i + 1) % N) { const dx = x2 - x1, dz = z2 - z1; hull[i] = (x1 * dz - z1 * dx) / (Math.cos(i / N * TURN) * dz - Math.sin(i / N * TURN) * dx); } }
  return hull;
}
const around = (far, dx, dz) => { let k = Math.atan2(dz, dx) / TURN * N; if (k < 0) k += N; const i = Math.floor(k) % N, f = k - Math.floor(k); return far[i] * (1 - f) + far[(i + 1) % N] * f; };
export function trunkSolid(p, at) { const far = p.foot = outline(p, at), edge = (x, z) => { const dx = x - p.x, dz = z - p.z; return Math.hypot(dx, dz) - around(far, dx, dz); }; return { kind: 'tree', x: p.x, z: p.z, r: Math.max(...far), edge, slim: true }; }

export function trunksOf(H, plants) {
  const CELL = 8, cells = new Map(), list = plants.filter(p => p.foot); for (const p of list) { const r = Math.max(...p.foot) + 3.2; for (let i = Math.floor((p.x - r) / CELL); i <= Math.floor((p.x + r) / CELL); i++) for (let j = Math.floor((p.z - r) / CELL); j <= Math.floor((p.z + r) / CELL); j++) { const k = i * 4096 + j; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p); } }
  const near = (x, z) => cells.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL));
  // is somebody in the air, his feet at height y, inside a trunk? The same line as for feet, so he always comes down where he can stand (js/openCamera/jump.js)
  H.wood = (x, z, y) => { const L = near(x, z); if (L) for (const p of L) if (y > p.y - 2 && y < p.y + TREES[p.kind].clear * p.s && Math.hypot(x - p.x, z - p.z) < around(p.foot, x - p.x, z - p.z)) return true; return false; };
  // whoever is wide keeps more distance: r = half its width. It is moved away from the trunk, and a bit around it toward where it wants to go, so nobody stands behind a tree and pushes
  H.keepOff = (p, r, to) => { const L = r > .35 && near(p.x, p.z); if (!L) return; for (const t of L) { const dx = p.x - t.x, dz = p.z - t.z, d = Math.hypot(dx, dz) || .01, deep = around(t.foot, dx, dz) + r - .3 - d; if (deep <= 0) continue; const m = Math.min(deep, .09), side = to ? Math.sign(dx * (to.z - p.z) - dz * (to.x - p.x)) || 1 : 0; p.x += (dx - dz * side * .7) / d * m; p.z += (dz + dx * side * .7) / d * m; } };
}
