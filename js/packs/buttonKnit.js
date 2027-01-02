// THE KNITTED LAND: cliffs out of fat braids in any row one likes, lace over their edge, and the great wave of cloth one can walk up to its crest. Looks and ways only.
//   const cliffs = await createKnitCliffs({ scene, rows: [{ at: [x, z], face, row: 'SSOSI', y, lace, colors }] })      S straight, O a corner that comes forward, I one that goes back, each 12 m. y = its foot, the land on top is 10 m higher
//   cliffs.near(x, z) -> { d, over, y }: how far in front of the line (behind it = less than 0), how far past the row's ends, its foot      cliffs.land(x, z, low, high) = the height of the ground that fits behind and in front      cliffs.walls() for land.solids
//   const wave = await createKnitWave({ scene, at: [x, z], y, face })      wave.floorAt(x, z) = how high its back is there, or null      wave.inside(x, z) = in the thick of its foot      wave.walls()      wave.spot(x, y, z) = a place on it, in the world
//   .update(dt) every frame   .dispose()      knitPieces({ scene, things }) = only pieces
// The paint is the castle's (js/packs/buttonCastle.js). How the kit was made: docs/BUTTONKNIT.md
import * as T from 'three';
import { createButtonPieces, loadKit } from './buttonCastle.js'; import { DYE } from '../data/buttonCastle.js'; import { DYES, KNIT_KIT as KIT, OWN, WAVE as W } from '../data/buttonKnit.js';

// cloth.w = how far a cord swings in the wind, 255 = 2 m
const GROW = 'if (cloth.w > .5) { float w = cloth.w / 127.5, a = kitTime * .95 + position.x * .11 + position.z * .17 + look.z; transformed.x += w * (sin(a) + .25 * sin(a * 2.7)); transformed.z += w * .8 * sin(a * .83 + 1.3); }';
let kit = null, map = null; export const knitKit = () => kit ||= loadKit({ KIT, DYE, DYES, OWN, GROW, WAVE: '', name: 'buttonKnit', rim: .5 });
export const knitPieces = o => createButtonPieces({ ...o, from: knitKit() });

// ---- a row of cliffs ------------------------------------------------------------------------------------------------------
const L = KIT.long, R = KIT.bend, Q = Math.PI / 2, KIND = { S: '', O: 'Out', I: 'In' };
export function layCliffs({ at, face = 0, row, y = 0, lace = true, colors }) {          // -> every piece with its place, and the line itself
  let [x, z] = at, h = face; const go = (s, d) => [x + Math.cos(h) * s + Math.sin(h) * d, z - Math.sin(h) * s + Math.cos(h) * d];
  return [...row].map(k => { const o = { k, y, from: [x, z], h }; if (k === 'S') { o.at = go(L / 2, 0); o.face = h; [x, z] = go(L, 0); } else { const g = k === 'O' ? 1 : -1, [cx, cz] = o.mid = go(0, -R * g); o.g = g; o.face = h + g * Q / 2; o.at = [cx + Math.sin(o.face) * R * g, cz + Math.cos(o.face) * R * g]; h += g * Q; x = cx + Math.sin(h) * R * g; z = cz + Math.cos(h) * R * g; }
    const own = { at: o.at, y, face: o.face, colors }; o.pieces = [{ piece: 'cliff' + KIND[k], ...own }]; if (lace) o.pieces.push({ piece: 'lace' + KIND[k], ...own }); return o; });
}
const turn = a => { a %= 2 * Math.PI; return a > Math.PI ? a - 2 * Math.PI : a < -Math.PI ? a + 2 * Math.PI : a; };
function toLine(o, x, z) {          // -> [d, over]
  if (o.k === 'S') { const dx = x - o.from[0], dz = z - o.from[1], s = dx * Math.cos(o.h) - dz * Math.sin(o.h); return [dx * Math.sin(o.h) + dz * Math.cos(o.h), Math.max(0, -s, s - L)]; }
  const dx = x - o.mid[0], dz = z - o.mid[1], r = Math.hypot(dx, dz), a = turn(Math.atan2(dx * o.g, dz * o.g) - o.face); return [(r - R) * o.g, Math.max(0, Math.abs(a) - Q / 2) * Math.max(r, 2)];
}
const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export async function createKnitCliffs({ scene, rows }) {
  const all = rows.flatMap(layCliffs), things = all.flatMap(o => o.pieces), pieces = await knitPieces({ scene, things });
  const near = (x, z) => { let best = null, far = 1e9; for (const o of all) { const [d, over] = toLine(o, x, z), e = Math.hypot(Math.max(0, Math.abs(d)), over * 1.0001); if (e < far) { far = e; best = { d, over, y: o.y }; } } return best; };
  const walls = all.flatMap(o => { const out = [], put = (s, w) => { const p = (d, s) => { if (o.k === 'S') return [o.at[0] + Math.cos(o.h) * s + Math.sin(o.h) * d, o.at[1] - Math.sin(o.h) * s + Math.cos(o.h) * d, o.h]; const a = o.face + s / R * o.g, r = (R + d * o.g) * o.g; return [o.mid[0] + Math.sin(a) * r, o.mid[1] + Math.cos(a) * r, a]; }; const [x, z, yaw] = p(.3, s), [a, b] = p(KIT.lip + .25, s); out.push({ x, z, w, d: 3.1, yaw, high: o.y + KIT.high - .6, foot: true }, { x: a, z: b, w, d: .3, yaw, high: o.y + KIT.high + 1, rail: true }); }; if (o.k === 'S') put(0, L); else for (const s of [-4.5, -1.5, 1.5, 4.5]) put(s, 3.3); return out; });
  return Object.assign(pieces, { line: all, near, walls: () => walls /* foot: only for those below, rail: only for those on top, as on the castle's bridge */,
    land(x, z, low, high) { const n = near(x, z); return n.over > 0 ? (n.d > 0 ? low : high) : low + (high - low) * smooth((-1.15 - n.d) / .5); } /* the step hides inside the cliff. Past a row's ends both heights have to be the same */ });
}

// ---- the wave --------------------------------------------------------------------------------------------------------------
const walkMap = () => map ||= fetch(KIT.folder + '_walk.bin').then(r => r.arrayBuffer()).then(b => new Uint16Array(b));
export async function createKnitWave({ scene, at = [0, 0], y = 0, face = 0, colors, needles = W.needles }) {
  const [k, H] = await Promise.all([knitKit(), walkMap()]), { walk: M, outline } = k.K, c = Math.cos(face), s = Math.sin(face), all = await knitPieces({ scene, things: [{ piece: 'wave', at: [0, 0], colors }], at, y, face }), pins = needles.length ? await createButtonPieces({ scene, things: needles.map(n => ({ piece: 'needle', at: [n.at[0], n.at[2]], y: n.at[1], face: n.face, tilt: [0, n.lift], size: n.size })), at, y, face }) : null;
  const local = (x, z) => { const dx = x - at[0], dz = z - at[1]; return [dx * c - dz * s, dz * c + dx * s]; }, world = (x, z) => [at[0] + x * c + z * s, at[1] + z * c - x * s];
  const shafts = needles.map(n => { const r = 15 * n.size * Math.cos(n.lift), dx = Math.cos(n.face), dz = -Math.sin(n.face); return { x: n.at[0], z: n.at[2], dx, dz, r, y: n.at[1], up: Math.tan(n.lift), thick: .5 * n.size }; });
  const cell = (i, j) => i < 0 || j < 0 || i >= M.nx || j >= M.nz ? 0 : H[j * M.nx + i];
  function floorAt(wx, wz) {
    const [x, z] = local(wx, wz), u = (x - M.x) / M.step, v = (z - M.z) / M.step, i = Math.floor(u), j = Math.floor(v), a = cell(i, j), b = cell(i + 1, j), d = cell(i, j + 1), e = cell(i + 1, j + 1); if (!a || !b || !d || !e) return null; const f = u - i, g = v - j, h = ((a * (1 - f) + b * f) * (1 - g) + (d * (1 - f) + e * f) * g) * M.unit + M.low;
    for (const n of shafts) { const p = (x - n.x) * n.dx + (z - n.z) * n.dz; if (Math.abs(p) < n.r && Math.abs((x - n.x) * n.dz - (z - n.z) * n.dx) < n.thick + .35) { const q = n.y + p * n.up; if (q > h - .6 && q < h + 2.3) return null; } } return y + h;          // nobody walks through a needle
  }
  function inside(wx, wz, room = 0) { const [x, z] = local(wx, wz); let on = false, near = 1e9; for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) { const [a, b] = outline[i], [d, e] = outline[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) on = !on; if (room) { const t = Math.min(1, Math.max(0, ((x - a) * (d - a) + (z - b) * (e - b)) / ((d - a) ** 2 + (e - b) ** 2 || 1))); near = Math.min(near, Math.hypot(x - a - (d - a) * t, z - b - (e - b) * t)); } } return on || near < room; }
  const walls = outline.filter(([x, z]) => floorAt(...world(x + 1, z)) === null).map(([x, z]) => { const [a, b] = world(x, z); return { x: a, z: b, r: 1.5, high: y + 9 }; }), base = all.update, gone = all.dispose;
  return Object.assign(all, { needles: pins, floorAt, inside, world, local, spot: (x, h, z) => { const [a, b] = world(x, z); return new T.Vector3(a, y + h, b); }, top: world(...W.top), walls: () => walls /* around its foot, open at the back where the path goes up. Up there floorAt() is null where nobody may go */,
    update(dt = 0) { base(dt); if (pins) { pins.light = all.light; pins.update(dt); } }, night(x) { k.night.value = x; }, dispose() { gone(); pins?.dispose(); } });
}
