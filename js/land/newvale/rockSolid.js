// THE NEW BELLWAKE VALE: where there is rock, exactly as it is drawn. Pure, runs in node. The land itself only knows heights, but the sculpted cliffs stand out in front of them by up to four meters:
// whoever walks, jumps or looks (the camera) asks here, so nobody gets into a wall. Every piece is asked in its own space through a small picture of depths (rockShapes.js, tools/land/bakeRockShapes.mjs).
// The pictures in cliffs.js use the same places (kindOf, screeAt, boulderAt), so what is drawn and what is solid can't drift apart.
import { NEW } from '../../data/newLooks.js';
import { unsunk } from '../../data/softCliffs.js';
import { SHAPES as SOFT } from '../../data/land/newvale/rockShapesSoft.js';          // SOFTCLIFFS: the cliffs sculpted anew stop hero and camera where THEY stand
import { SHAPES as OLD, SHUT } from '../../data/land/newvale/rockShapes.js';
import { CLIFFS, SCREE } from '../../data/land/newvale/rocks.js';
import { BOULDERS } from '../../data/land/newvale/things.js';

export function neighbors(L) {          // who stands next to whom, and how far is he turned? [left, right], 9 = nobody: the light runs on from one to the other
  const end = (c, e) => [c[0] + e * .5 * c[8] * Math.cos(c[6]), c[2] - e * .5 * c[8] * Math.sin(c[6])], ends = L.flatMap((c, i) => [-1, 1].map(e => [...end(c, e), i, e])), cells = new Map(), key = (x, z) => Math.floor(x / 5) + ',' + Math.floor(z / 5), out = L.map(() => [9, 9]);
  for (const q of ends) { const k = key(q[0], q[1]); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(q); }
  for (const [x, z, i, e] of ends) { let best = 5.4; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of cells.get(key(x + a * 5, z + b * 5)) || []) { if (q[3] === e || q[2] === i) continue; const c = L[i], n = L[q[2]], d = Math.hypot(q[0] - x, q[1] - z) + .05 * Math.abs(n[4] - c[4]), turn = Math.atan2(Math.sin(n[6] - c[6]), Math.cos(n[6] - c[6])); if (d < best && Math.abs(turn) < 1.7 && n[1] > c[4] + 1 && c[1] > n[4] + 1) { best = d; out[i][e < 0 ? 0 : 1] = turn; } } }
  for (const [i, o] of out.entries()) if (L[i][7] > 5) for (const e of [0, 1]) if (o[e] === 9) o[e] = 8.5;          // SOFTCLIFFS: only the low end of a row goes down into the ground (js/land/softCliffs.js), a tall one stands
  return out;
}
export const kindOf = (c, i) => { const h = c[7]; return c[9] ? ['stepA', 'stepB'][i % 2] : h > 17.5 ? ['hugeA', 'hugeB', 'hugeC'][(i * 7 + (i >> 2)) % 3] : h > 10 ? ['tallA', 'tallB', 'tallC'][(i * 5 + (i >> 1)) % 3] : ['cliffA', 'cliffB', 'cliffC'][(i * 7 + (i >> 2)) % 3]; };
// a place as 12 numbers: the three columns of its turn and size, then where it stands
export const wallAt = ([x, y, z, fx, fy, fz, w, , wide]) => { const s = Math.sin(w), c = Math.cos(w); return [c * wide, 0, -s * wide, x - fx, y - fy, z - fz, s, 0, c, fx, fy, fz]; };
const turned = (a, sx, sy, sz, x, y, z) => { const c = Math.cos(a), s = Math.sin(a); return [c * sx, 0, -s * sx, 0, sy, 0, s * sz, 0, c * sz, x, y, z]; };
const tipped = (m, ax, az, t) => { const c = Math.cos(t), s = Math.sin(t), k = 1 - c; for (let i = 0; i < 9; i += 3) { const [x, y, z] = [m[i], m[i + 1], m[i + 2]], d = (ax * x + az * z) * k; m[i] = x * c + (0 * z - az * y) * s + ax * d; m[i + 1] = y * c + (az * x - ax * z) * s; m[i + 2] = z * c + (ax * y - 0 * x) * s + az * d; } return m; };          // turned around a level axis (ax, 0, az)
export const screeAt = ([x, z, y, s, a], i) => [['screeB', 'screeA', 'screeC', 'screeB'][i % 4], tipped(turned(i * 2.4, s * 1.15, s * (.95 + .5 * ((i * 7) % 5) / 5), s * 1.15, x, y - .38 * s, z), Math.cos(a), -Math.sin(a), -.22)];
export const boulderAt = ([x, z, s, a], i, y) => [['rockA', 'rockB', 'rockC', 'rockD'][i % 4], turned(a, s, s, s, x, y - .12 * s, z)];

const SHAPES = NEW.softCliffs ? { ...OLD, ...SOFT } : OLD;
const shapes = Object.fromEntries(Object.entries(SHAPES).map(([k, [na, nb, a0, a1, b0, b1, lo, hi, pic]]) => { const s = atob(pic), D = new Float32Array(na * nb); for (let i = 0; i < D.length; i++) { const v = s.charCodeAt(i); D[i] = v ? lo + (v - 1) / 254 * (hi - lo) : -99; } return [k, { na, nb, a0, a1, b0, b1, lo, hi, D }]; }));
function read(S, a, b) {          // between the four nearest cells, those with nothing in them left out
  const u = (a - S.a0) / (S.a1 - S.a0) * S.na - .5, v = (b - S.b0) / (S.b1 - S.b0) * S.nb - .5; if (u < -.5 || v < -.5 || u > S.na - .5 || v > S.nb - .5) return -99; const i = Math.min(S.na - 2, Math.max(0, Math.floor(u))), j = Math.min(S.nb - 2, Math.max(0, Math.floor(v))), f = Math.min(1, Math.max(0, u - i)), g = Math.min(1, Math.max(0, v - j)); let t = 0, w = 0;
  for (const [k, q] of [[j * S.na + i, (1 - f) * (1 - g)], [j * S.na + i + 1, f * (1 - g)], [j * S.na + S.na + i, (1 - f) * g], [j * S.na + S.na + i + 1, f * g]]) if (S.D[k] > -90) { t += S.D[k] * q; w += q; } return w > .3 ? t / w : -99;
}
// own = the cliffs of another land: { list, kind(c, i) } (Hoist, js/zones/hoist.js), or all of its rock in Halfstorm's own way: { cliffs, scree, boulders } (HOMEISLAND, js/zones/homeIsland.js)
export function createRocks(groundAt, own = null) {
  const CELL = 4, cells = new Map(), key = (i, j) => i * 4096 + j, all = [];
  const add = (k, m, wall, ends) => { const S = shapes[k], det = m[0] * (m[4] * m[8] - m[5] * m[7]) - m[3] * (m[1] * m[8] - m[2] * m[7]) + m[6] * (m[1] * m[5] - m[2] * m[4]), q = [m[4] * m[8] - m[7] * m[5], m[6] * m[5] - m[3] * m[8], m[3] * m[7] - m[6] * m[4], m[7] * m[2] - m[1] * m[8], m[0] * m[8] - m[6] * m[2], m[6] * m[1] - m[0] * m[7], m[1] * m[5] - m[4] * m[2], m[3] * m[2] - m[0] * m[5], m[0] * m[4] - m[3] * m[1]].map(v => v / det);
    let X0 = 1e9, X1 = -1e9, Z0 = 1e9, Z1 = -1e9, Y0 = 1e9, Y1 = -1e9; for (const a of [S.a0, S.a1]) for (const b of [S.b0, S.b1]) for (const c of wall ? [-1.2, S.hi] : [S.lo, S.hi]) { const [p, r, t] = wall ? [a, b, c] : [a, c, b], x = m[0] * p + m[3] * r + m[6] * t + m[9], y = m[1] * p + m[4] * r + m[7] * t + m[10], z = m[2] * p + m[5] * r + m[8] * t + m[11]; X0 = Math.min(X0, x); X1 = Math.max(X1, x); Y0 = Math.min(Y0, y); Y1 = Math.max(Y1, y); Z0 = Math.min(Z0, z); Z1 = Math.max(Z1, z); }
    const o = { S, ends, q, x: m[9], y: m[10], z: m[11], wall, y0: Y0, y1: Y1, box: [X0, Z0, X1, Z1], wide: wall ? Math.hypot(m[0], m[2]) : Math.hypot(m[0], m[1], m[2]) }; all.push(o); for (let i = Math.floor((X0 - .6) / CELL); i <= Math.floor((X1 + .6) / CELL); i++) for (let j = Math.floor((Z0 - .6) / CELL); j <= Math.floor((Z1 + .6) / CELL); j++) { const n = key(i, j); if (!cells.has(n)) cells.set(n, []); cells.get(n).push(o); } };
  if (own?.list) own.list.forEach((c, i) => add(own.kind(c, i), wallAt(c), true, NEW.softCliffs && [8.5, 8.5]));
  else { const { cliffs = CLIFFS, scree = SCREE, boulders = BOULDERS } = own || {}, next = NEW.softCliffs && neighbors(cliffs); cliffs.forEach((c, i) => add(kindOf(c, i), wallAt(c), true, next && next[i])); scree.forEach((c, i) => add(...screeAt(c, i), false)); boulders.forEach((c, i) => add(...boulderAt(c, i, groundAt(c[0], c[1])), false)); }
  // is (x, y, z) in the rock, or nearer to it than `skin`?
  function inside(x, y, z, skin = 0) {
    const L = cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))); if (!L) return false;
    for (const o of L) { if (y < o.y0 - skin || y > o.y1 + skin) continue; const q = o.q, dx = x - o.x, dy = y - o.y, dz = z - o.z, a = q[0] * dx + q[1] * dy + q[2] * dz, b = q[3] * dx + q[4] * dy + q[5] * dz, c = q[6] * dx + q[7] * dy + q[8] * dz, S = o.S;
      if (o.wall) { if (c < -1.2 || c > S.hi + skin) continue; const e = skin / o.wide, A = a < S.a0 && a > S.a0 - e ? S.a0 : a > S.a1 && a < S.a1 + e ? S.a1 : a; if (c < read(S, A, o.ends ? unsunk(A, b, o.ends) : b) + skin) return true; }
      else { const e = skin / o.wide; if (a < S.a0 - e || a > S.a1 + e || c < S.b0 - e || c > S.b1 + e) continue; const r = Math.hypot(a, c), k = r > e ? (r - e) / r : 0, t = Math.max(read(S, a * k, c * k), read(S, a, c)); if (t > -90 && b < t + e * .7) return true; } }
    return false;
  }
  // how high the rock reaches here when one stands at height y in it: the first free height above. null = no rock at y
  function top(x, y, z, skin = 0) { if (!inside(x, y, z, skin)) return null; let t = y; for (let n = 0; n < 90 && inside(x, t, z, skin); n++) t += .35; for (let n = 0; n < 7 && !inside(x, t, z, skin); n++) t -= .05; return t; }
  // somebody in the air: is there rock in his body at (x, z) when his feet are at y? And if so, a small step that gets him out, or null
  const blocked = (x, y, z) => AIR.at.some(h => inside(x, y + h, z, AIR.r));
  function nudge(x, y, z) { for (const r of [.08, .16, .28, .45, .7, 1.1]) for (let i = 0; i < 12; i++) { const a = i * .5236, u = Math.sin(a), v = Math.cos(a); if (!blocked(x + u * r, y, z + v * r)) return [u * Math.min(r, .3), v * Math.min(r, .3)]; } return null; }
  return { inside, top, blocked, nudge, all };
}
// no feet where the drawn rock would stand in a body: a round one, from the knee to over the head
export const BODY = { r: .36, at: [.42, .75, 1.05, 1.35, 1.65, 1.9] }, AIR = { r: .34, at: [.55, 1, 1.45, 1.8] };
export function shutRock(H, rocks, distances, shut = SHUT) {
  const mark = new Uint8Array(H.nx * H.nz); let n = 0;
  for (const o of rocks.all) { const [a, b, c, d] = o.box; for (let j = Math.max(0, Math.ceil((b - .5 - H.z0) / H.step)); j <= Math.min(H.nz - 1, (d + .5 - H.z0) / H.step); j++) for (let i = Math.max(0, Math.ceil((a - .5 - H.x0) / H.step)); i <= Math.min(H.nx - 1, (c + .5 - H.x0) / H.step); i++) { const k = j * H.nx + i; if (mark[k] || H.clear[k] < 0) continue; const x = H.x0 + i * H.step, z = H.z0 + j * H.step, y = H.ground[k]; if (BODY.at.some(h => rocks.inside(x, y + h, z, BODY.r))) { mark[k] = 1; n++; } } }
  for (let q = 0, k = 0; q < shut.length; q += 2) { k += shut[q]; for (let e = 0; e < shut[q + 1]; e++) mark[k + e] = 1; k += shut[q + 1] - 1; }
  const d = distances(mark, H.nx, H.nz); for (let k = 0; k < mark.length; k++) { const c = Math.sqrt(d[k]) * H.step - H.step * .6; if (c < H.clear[k]) H.clear[k] = c; } return n;
}
