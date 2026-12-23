// THE START ISLAND'S GROUND: one height for every spot, how far it is from the sea, the grass edge and the paths, and
// where a hero can stand. Plain numbers only (no three.js, no page), so tools and checks can use it in node too.
import { PLAN as P } from '../data/startIsland.js';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

// A rounded line through the points (Catmull-Rom).
export function curve(pts, closed, steps = 5) {
  const n = pts.length, out = [], at = i => closed ? pts[(i + n) % n] : pts[Math.min(n - 1, Math.max(0, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < steps; k++) {
    const t = k / steps, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push([0, 1].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
export const COAST = curve(P.coast, true), LAWN = curve(P.lawn, true), PATHS = P.paths.map(([w, ...p]) => [w, curve(p, false, 6)]);

function toLine(x, z, L, closed) {
  let m = 1e9;
  for (let i = closed ? 0 : 1, j = closed ? L.length - 1 : 0; i < L.length; j = i++) {
    const ax = L[j][0], az = L[j][1], dx = L[i][0] - ax, dz = L[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    const u = x - ax - dx * t, v = z - az - dz * t, d = u * u + v * v; if (d < m) m = d;
  }
  return Math.sqrt(m);
}
function inside(x, z, L) { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const [a, b] = L[i], [u, v] = L[j]; if ((b > z) !== (v > z) && x < (u - a) * (z - b) / (v - b) + a) c = !c; } return c; }
const inOut = (x, z, L) => toLine(x, z, L, true) * (inside(x, z, L) ? 1 : -1);
// Small bays and points, so no outline runs smooth like a ruler
const wob = (x, z) => .30 * Math.sin(x * .83 + z * .37) + .24 * Math.sin(z * 1.07 - x * .41 + 1.3) + .12 * Math.sin(x * 2.1 + z * 1.7);

const K = P.knoll, S = P.steps, sl = Math.hypot(S.to[0] - S.from[0], S.to[1] - S.from[1]), su = [(S.to[0] - S.from[0]) / sl, (S.to[1] - S.from[1]) / sl];
const knollEdge = (x, z) => { const dx = x - K.at[0], dz = z - K.at[1], a = Math.atan2(dz, dx), k = 1 + .05 * Math.sin(a * 3 + 1) + .035 * Math.sin(a * 5), d = Math.hypot(dx / K.r[0], dz / K.r[1]) || 1e-6; return (k - d) * Math.hypot(dx, dz) / d; };
// how far along the steps (0..1) and how far to the side
export const onSteps = (x, z) => { const dx = x - S.from[0], dz = z - S.from[1]; return [(dx * su[0] + dz * su[1]) / sl, Math.abs(dx * su[1] - dz * su[0])]; };

function raw(x, z) {
  const c = inOut(x, z, COAST) + wob(x, z) * 1.25, l = c < -2 ? c : inOut(x, z, LAWN) + wob(x * 1.3 + 4, z * 1.3) * .8, k = knollEdge(x, z);
  let p = 9; if (c > 0) for (const [w, L] of PATHS) p = Math.min(p, toLine(x, z, L) - w);
  p = Math.min(p, Math.hypot(x - P.plaza.at[0], z - P.plaza.at[1]) - P.plaza.r);
  // beach: a flat wet slope, then dry sand in low dunes
  const dune = .07 * Math.sin(x * .55 + z * .3) + .06 * Math.sin(z * .7 - x * .24);
  let h = c < 0 ? P.water - Math.min(3.2, -c * .16 + c * c * .045) : P.water + .16 * Math.min(c, 1.6) + .34 * (1 - Math.exp(-Math.max(0, c - 1.2) / 2.6)) + dune * smooth(1.5, 4, c);
  h = mix(h, .045 * Math.sin(x * .35 + 1) * Math.sin(z * .4) , smooth(-1.25, .35, l));
  // the knoll: a rock face all round, the steps cut into it
  const [t, side] = onSteps(x, z), up = smooth(-.45, .25, k) * K.top;
  h += k > -.6 ? up : 0;
  if (side < S.half + .5 && t > -.05 && t < 1.25) h = mix(Math.max(0, Math.min(1, t)) * K.top, h, Math.max(smooth(S.half, S.half + .45, side), smooth(1.02, 1.2, t)));
  return [h, c, l, p, k];
}

// Everything above, once, on a fine grid. Lookups are smooth between its points.
export const BOX = { x0: -40, z0: -38, w: 80, d: 80, step: .25 };
const NX = BOX.w / BOX.step + 1, NZ = BOX.d / BOX.step + 1;
let F = null;
export function fields() {
  if (F) return F;
  F = { nx: NX, nz: NZ, h: new Float32Array(NX * NZ), coast: new Float32Array(NX * NZ), lawn: new Float32Array(NX * NZ), path: new Float32Array(NX * NZ), knoll: new Float32Array(NX * NZ) };
  for (let j = 0, n = 0; j < NZ; j++) for (let i = 0; i < NX; i++, n++) { const r = raw(BOX.x0 + i * BOX.step, BOX.z0 + j * BOX.step); F.h[n] = r[0]; F.coast[n] = r[1]; F.lawn[n] = r[2]; F.path[n] = r[3]; F.knoll[n] = r[4]; }
  return F;
}
export function look(name, x, z) {
  const f = fields()[name], u = Math.min(NX - 1.001, Math.max(0, (x - BOX.x0) / BOX.step)), v = Math.min(NZ - 1.001, Math.max(0, (z - BOX.z0) / BOX.step)), i = u | 0, j = v | 0, a = u - i, b = v - j, n = j * NX + i;
  return (f[n] * (1 - a) + f[n + 1] * a) * (1 - b) + (f[n + NX] * (1 - a) + f[n + NX + 1] * a) * b;
}
export const heightAt = (x, z) => look('h', x, z);
export const onDock = (x, z, r = 0) => { const D = P.dock; return Math.abs(x - D.x) < D.half - r && z > D.z0 && z < D.z1 - r; };
export const floorAt = (x, z) => onDock(x, z) ? Math.max(P.dock.deck, heightAt(x, z)) : heightAt(x, z);
// How sandy the shore is here (1 = beach, 0 = rock)
export const sandy = (x, z) => smooth(P.rocky[0], P.rocky[1], z + 1.2 * Math.sin(x));
// Where a hero may stand: the grass, the beach down to the wet sand, the dock, the steps and the top of the knoll.
export function stand(x, z) {
  if (onDock(x, z)) return true;
  if (look('coast', x, z) < .75) return false;
  const k = look('knoll', x, z), [t, side] = onSteps(x, z);
  if (side < S.half - .1 && t > -.1 && t < 1.25) return true;
  if (k > -1.05 && k < .55) return false;                 // the rock face
  if (k < 0 && look('lawn', x, z) < .3 && sandy(x, z) < .6) return false;   // rocks along the north shore
  if (k < .55 && x > 14 && z < -15) return false;         // the narrow strip behind the knoll: no way in, so no leaping in either
  if (k >= .55 && look('lawn', x, z) < .3) return false;
  return true;
}
