// THE HOME ISLAND, curved pieces of broken tower and loose blocks (what and where: js/data/land/northland/fallen.js). Built from single blocks with cut edges, painted from the same card as the lighthouse.
//   fallenShapes(low) = [[part of the island, geometry], ...]      low(x, z) = the height of the ground
import * as THREE from 'three';
import { CHUNKS, BLOCKS, COLS, topOf } from '../../data/land/northland/fallen.js'; import { dice } from '../../data/land/northland/shape.js';
const D = Math.PI / 180, SPOT = { cream: [.02, .77], pale: [.27, .77], dark: [.52, .77], blue: [.77, .77] };          // corners of the four stones on the card
const TINT = { cream: [.97, .97, 1], pale: [1.08, 1.1, 1.2], dark: [1.05, 1.08, 1.2], blue: [.95, 1, 1.04] };
export function fallenShapes(low) {
  const parts = {}, A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3();
  const into = n => parts[n] ??= { p: [], n: [], u: [], c: [] };
  // one flat side, its corners in order around it
  const side = (o, P, face, mid, seed) => {
    A.subVectors(P[1], P[0]); B.subVectors(P[2], P[0]); N.crossVectors(A, B).normalize(); A.copy(P[0]).add(P[2]).multiplyScalar(.5).sub(mid); const L = N.dot(A) < 0 ? [...P].reverse() : P; if (L !== P) N.negate();
    const [x, y] = SPOT[face], u = x + .15 * dice(seed, 1), v = y + .15 * dice(seed, 2), k = TINT[face], g = .93 + .12 * dice(seed, 3);
    for (const [a, i] of [[0, 0], [1, 1], [2, 2], [0, 0], [2, 2], [3, 3]]) { o.p.push(L[a].x, L[a].y, L[a].z); o.n.push(N.x, N.y, N.z); o.u.push(u + (i === 1 || i === 2 ? .055 : 0), v + (i > 1 ? .055 : 0)); o.c.push(k[0] * g, k[1] * g, k[2] * g); } };
  // a block: at(a, b, d) puts a corner in its place; a, b along the wall, d = 0 outside, 1 inside. Its outer edges are cut
  const block = (o, at, a0, a1, b0, b1, face, seed) => {
    const q = .09, ca = (a1 - a0) * q, cb = (b1 - b0) * q, P = (a, b, d) => at(a, b, d), ring = (d, x, y) => [P(a0 + x, b0 + y, d), P(a1 - x, b0 + y, d), P(a1 - x, b1 - y, d), P(a0 + x, b1 - y, d)];
    const out = -.10 * dice(seed, 5), F = ring(out, ca, cb), E = ring(out + .13, ca * .12, cb * .12), K = ring(.9, ca * .12, cb * .12), I = ring(1, ca, cb), mid = new THREE.Vector3(); for (const v of [...F, ...I]) mid.addScaledVector(v, 1 / 8);
    const bare = face === 'dark' ? 'dark' : 'pale'; side(o, F, face, mid, seed); side(o, I, dice(seed, 6) < .3 ? 'dark' : 'pale', mid, seed + 1);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; side(o, [F[i], F[j], E[j], E[i]], face, mid, seed + 2 + i); side(o, [E[i], E[j], K[j], K[i]], bare, mid, seed + 6 + i); side(o, [K[i], K[j], I[j], I[i]], bare, mid, seed + 10 + i); } };
  const faceOf = (up, band, seed) => { const r = dice(seed, 7); return r < .13 ? 'dark' : r < .3 ? 'pale' : band && up > band[0] && up < band[1] ? 'blue' : 'cream'; };
  CHUNKS.forEach((c, q) => {
    const o = into(c.part), M = new THREE.Matrix4().compose(new THREE.Vector3(c.x, low(c.x, c.z) - c.sunk, c.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, c.deg * D, 0)), new THREE.Vector3(1, 1, 1));
    if (c.kind === 'arc') {
      const lean = new THREE.Matrix4().makeRotationX(-c.lean * D), n = COLS(c), H = .62, rows = Math.ceil(c.high / H); M.multiply(lean);
      const at = (a, b, d) => { const w = (a - .5) * c.turn * D, R = c.r - d * c.thick - b * .035; return new THREE.Vector3(Math.sin(w) * R, b, Math.cos(w) * R - c.r).applyMatrix4(M); };
      for (let j = -1; j < rows; j++) for (let i = 0; i <= n; i++) { const odd = j & 1 ? .5 : 0, a0 = Math.max(0, (i - odd) / n), a1 = Math.min(1, (i + 1 - odd) / n), b0 = j * H, b1 = b0 + H, m = (a0 + a1) / 2, seed = q * 977 + j * 61 + i * 7 + 13; if (a1 - a0 < .2 / n || b0 + H * .6 > topOf(c, m, i)) continue;
        if (c.hole && Math.abs((m - .5) * c.turn - c.hole[0]) < 8 && b0 > c.hole[1] - .1 && b0 < c.hole[1] + 1.6) continue; block(o, at, a0, a1, b0, b1, faceOf(b0 + H / 2, c.band, seed), seed); }
    } else {
      const n = 16, H = 1.03, rows = Math.round(c.long / H), from = -12, to = 192, at = (a, b, d) => { const w = (from + (to - from) * a) * D, R = c.r - d * c.thick - b * .03; return new THREE.Vector3(Math.cos(w) * R, Math.sin(w) * R, b - c.long / 2).applyMatrix4(M); };
      // each of its ends is broken: how many rows are gone from the front and from the back at every stone around it. Two neighbors never differ by more than two, so nothing hangs in the air
      const gone = [0, 0, 1, 0, 1, 2, 2, 3, 2, 1, 0, 1, 0, 1, 0, 0, 0], back = [0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0];
      for (let j = 0; j < rows; j++) for (let i = 0; i <= n; i++) { const odd = j & 1 ? .5 : 0, a0 = Math.max(0, (i - odd) / n), a1 = Math.min(1, (i + 1 - odd) / n), k = Math.min(n, i), seed = q * 977 + j * 61 + i * 7 + 13; if (a1 - a0 < .1 / n || j < back[k] || j >= rows - gone[k]) continue; block(o, at, a0, a1, j * H, (j + 1) * H, faceOf(j * H + H / 2, c.band, seed), seed); }
    }
  });
  const E = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(); BLOCKS.forEach(([x, z, k, part], i) => { E.set((dice(i, 21) - .5) * .7, dice(i, 22) * 6.28, (dice(i, 23) - .5) * .8); Q.setFromEuler(E); const y = low(x, z), at = (a, b, d) => new THREE.Vector3((a - .5) * k * 1.35, (b - .5) * k * .85, (.5 - d) * k).applyQuaternion(Q).add(V.set(x, y + k * .12, z)); block(into(part), at, 0, 1, 0, 1, dice(i, 24) < .3 ? 'blue' : dice(i, 24) < .7 ? 'cream' : 'pale', 5000 + i * 17); });
  return Object.entries(parts).map(([n, o]) => { const g = new THREE.BufferGeometry(); for (const [k, L, s] of [['position', o.p, 3], ['normal', o.n, 3], ['uv', o.u, 2], ['color', o.c, 3]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(L), s)); return [n, g]; });
}
