// THE NEW BELLWAKE VALE, where every tree and every bush stands. land.js calls growTrees once; growBushes runs behind the loading screen (js/land/newvale/bushes.js). Pure, runs in node.
// One mood per place: the forest turquoise, the meadow pink with gold around the mill, the high shelf lilac and pink, the castle level pink. A big old one here and there.
import { ground, inland, inForest, toPath, dice, ease, noise, RAMPS, STREAM, POND, BASINS, MOUTHS, COVE, CLEARING, ARENA, COURT, GROTTO, KEEPAT } from './shape.js';
import { TREES } from './trees.js';
import { trunkSolid } from './trunk.js';
import { LEAF } from './route.js';

const near = (at, x, z) => Math.hypot(at[0] - x, at[1] - z), steep = (x, z, e = 1) => Math.hypot(ground(x + e, z) - ground(x - e, z), ground(x, z + e) - ground(x, z - e)) / (2 * e);
export const BAD = 57, LOW = 6.5;          // no leaf hangs lower over the ground
// The view from the boat to the castle stays open: nothing may stand up into it
const BOAT = [30, 214], GATE = [0, -174];
function inTheView(x, z, top, wide) { const dx = GATE[0] - BOAT[0], dz = GATE[1] - BOAT[1], l = Math.hypot(dx, dz), t = ((x - BOAT[0]) * dx + (z - BOAT[1]) * dz) / l / l; if (t < 0 || t > 1) return false; return Math.abs((x - BOAT[0]) * dz - (z - BOAT[1]) * dx) / l - wide < 6 + 46 * t && top > 5 + 65 * t; }
const quiet = (x, z, r) => near(ARENA.at, x, z) > ARENA.r + 8 + r && near(COURT.at, x, z) > COURT.r + 9 + r && !(Math.abs(x) < 26 + r && z > -166 && z < -96) && near(GROTTO.at, x, z) > GROTTO.r + 2 + r && MOUTHS.every(m => near(m.at, x, z) > 8 + r) && near(COVE.at, x, z) > COVE.r + 9 + r && near(KEEPAT.at, x, z) > KEEPAT.half + r;

export function growTrees({ roads, spots, SOLIDS, ROUTE, GIANT }) {
  const plants = [], T = TREES;
  const free = (x, z, r) => quiet(x, z, r) && inland(x, z) > 3 && roads.every(w => toPath(w.pts, x, z)[0] > w.w / 2 + .9 + r) && RAMPS.every(w => toPath(w.pts, x, z)[0] > w.w / 2 + 1 + r) && toPath(ROUTE, x, z)[0] > GIANT + r && spots.every(s => near(s.at, x, z) > 3.5 + r) && STREAM.every(s => toPath(s.pts, x, z)[0] > s.w / 2 + 1.5 + r) && near(POND.at, x, z) > POND.r + 2 + r && BASINS.every(b => near(b.at, x, z) > b.r + 2 + r) && SOLIDS.every(s => near([s.x, s.z], x, z) > (s.r || Math.hypot(s.w, s.d) / 2) + 3 + r);
  // the ground under a crown may rise: then the tree has to be taller, or it doesn't grow there
  const size = (x, z, s, kind) => { const K = T[kind], y = ground(x, z) - .25, most = kind === 4 ? 1.22 : 1.36; for (let again = 0; again < 4; again++) { let up = -9; for (const r of [.2, .4, .6, .8, .95, 1.05]) for (let i = 0; i < 24; i++) up = Math.max(up, ground(x + Math.sin(i * .2618) * r * K.wide * s, z + Math.cos(i * .2618) * r * K.wide * s) - y); const need = (LOW + .12 + Math.max(.25, up)) / K.clear; if (need <= s) return +s.toFixed(3); s = need + .01; if (s > most) return 0; } return 0; };
  function tree(x, z, want, kind, look, gap = 6, more = {}) {
    if (ground(x, z) > BAD) { look = dice(x, z, 71) < .5 ? 'dead' : 'ash'; if (kind !== 4) kind = dice(x, z, 72) < .62 ? 5 : 2; }          // nothing healthy grows around the castle
    const K = T[kind], s = size(x, z, want, kind); if (!s || !free(x, z, K.trunk * s * 1.7) || toPath(ROUTE, x, z)[0] < LEAF + K.wide * s || steep(x, z) > .7 || steep(x, z, 2.5) > .8) return null; const y = ground(x, z); if (inTheView(x, z, y + K.tall * s, K.wide * s) || plants.some(p => near([p.x, p.z], x, z) < gap + (kind === 4 || p.kind === 4 ? 4 : 0))) return null;
    const p = { x: +x.toFixed(2), z: +z.toFixed(2), y, s, kind, look, turn: dice(x, z, 7) * 6.283, ...more }; plants.push(p); return p;
  }
  // the ring around the clearing: the oldest ones, open only where a path or his walk comes in
  for (let i = 0; i < 17; i++) { const a = i / 17 * 6.2832 + .1, r = CLEARING.r + 6.5 + 2.5 * dice(i, 3), x = CLEARING.at[0] + Math.sin(a) * r, z = CLEARING.at[1] + Math.cos(a) * r; if (inForest(x, z) > 1) tree(x, z, .92 + .2 * dice(i, 5), 4, i % 6 === 3 ? 'violet' : i % 2 ? 'deep' : 'sea', 7.5, { ring: true }); }
  // single ones of great age, each with room around it
  for (const [x, z, k] of [[-118, 52, 'gold'], [74, 118, 'pink'], [-34, 22, 'pink'], [-152, -40, 'lilac'], [84, -32, 'lilac'], [-66, -148, 'pink'], [62, -182, 'pink'], [-196, 62, 'gold'], [166, 84, 'deep'], [226, 40, 'sea'], [150, -40, 'violet'], [222, -104, 'deep'], [178, -128, 'sea']]) for (let q = 0; q < 24; q++) { const a = q * 2.4, r = q * .55; if (tree(x + Math.sin(a) * r, z + Math.cos(a) * r, .9 + .15 * dice(x, z), 4, k, 9)) break; }
  // the forest
  const STEP = 7.6;
  for (let j = -23; j < 17; j++) for (let i = 14; i < 36; i++) {
    const x = (i + .12 + .76 * dice(i, j, 1)) * STEP + (j % 2 ? STEP / 2 : 0), z = (j + .12 + .76 * dice(i, j, 2)) * STEP, d = inForest(x, z); if (d < 1.5 || dice(i, j, 4) > .66 + .03 * d || near(CLEARING.at, x, z) < CLEARING.r + 14) continue;
    const mood = noise(x / 34 + 3, z / 34 + 9), old = dice(i, j, 5) < .36; tree(x, z, .92 + .36 * dice(i, j, 3), old ? 1 : 0, mood > .70 ? 'violet' : dice(i, j, 6) < .5 ? 'sea' : dice(i, j, 6) < .82 ? 'lagoon' : 'deep', 5.4);
  }
  // groves of 3 to 7 on the levels: [x, z, how many, how wide, kind, colors]
  for (const [a, b, n, w, k, look] of [
    [-84, 86, 4, 13, 3, 'gold'], [-54, 48, 5, 13, 3, 'amber'], [-74, 32, 4, 12, 3, 'gold'], [-124, 106, 6, 16, 3, 'gold'], [-122, 72, 3, 11, 3, 'amber'], [-150, 54, 5, 14, 3, 'gold'], [-46, 104, 4, 11, 3, 'gold'], [-128, 28, 4, 12, 3, 'amber'],
    [-190, 44, 6, 16, 2, 'pink'], [-214, -4, 6, 16, 2, 'pink'], [-174, 90, 5, 13, 2, 'pink'], [-226, 48, 4, 13, 2, 'pink'], [-200, 16, 4, 13, 2, 'pink'], [-232, -40, 4, 12, 2, 'pink'], [-228, 82, 4, 12, 2, 'pink'], [-150, 20, 3, 11, 2, 'pink'],
    [30, 108, 4, 12, 2, 'pink'], [66, 106, 5, 14, 2, 'pink'], [98, 104, 5, 13, 2, 'pink'], [112, 82, 4, 12, 3, 'gold'], [-6, 76, 4, 12, 2, 'pink'], [20, 74, 3, 10, 2, 'pink'], [80, 76, 3, 10, 3, 'amber'], [28, 46, 4, 12, 2, 'pink'], [74, 44, 4, 12, 2, 'pink'], [-30, 128, 3, 11, 2, 'pink'], [52, 128, 5, 14, 2, 'pink'], [100, 122, 4, 13, 2, 'pink'], [84, 22, 3, 12, 2, 'pink'],
    [-128, -4, 6, 16, 2, 'lilac'], [-62, 10, 5, 13, 2, 'pink'], [-30, 20, 3, 11, 2, 'lilac'], [14, 10, 4, 12, 2, 'pink'], [44, 14, 4, 12, 2, 'pink'], [72, -46, 6, 15, 2, 'pink'], [100, -52, 5, 14, 2, 'lilac'], [100, -16, 4, 12, 2, 'pink'], [-112, -88, 4, 13, 2, 'lilac'], [-150, -26, 5, 14, 2, 'pink'], [-182, -36, 4, 12, 2, 'lilac'], [-144, -62, 5, 14, 2, 'lilac'], [-68, -62, 4, 12, 2, 'pink'], [54, -62, 4, 12, 3, 'coral'], [6, -72, 3, 10, 2, 'pink'], [-146, -134, 5, 13, 2, 'lilac'], [-172, -92, 3, 9, 2, 'lilac'], [106, -92, 4, 12, 2, 'lilac'], [-64, -28, 3, 10, 2, 'lilac'], [30, -34, 3, 10, 3, 'coral'],
    [-100, -180, 6, 16, 2, 'pink'], [-126, -152, 5, 14, 2, 'pink'], [70, -188, 5, 14, 2, 'pink'], [98, -202, 5, 13, 3, 'coral'], [58, -118, 4, 12, 2, 'pink'], [-54, -118, 5, 14, 2, 'pink'], [-68, -200, 5, 14, 2, 'pink'], [122, -198, 4, 12, 2, 'pink'], [-48, -88, 3, 10, 2, 'pink'], [-104, -128, 4, 12, 2, 'pink'], [42, -114, 3, 10, 3, 'coral'], [104, -172, 3, 10, 2, 'pink'],
    [-8, 186, 3, 11, 2, 'pink'], [-54, 184, 4, 12, 3, 'gold'], [-150, 172, 3, 12, 3, 'gold'], [124, 178, 4, 13, 0, 'sea'], [150, 160, 4, 13, 1, 'lagoon'], [106, 156, 3, 12, 2, 'pink'], [-232, 116, 3, 11, 2, 'pink']])
    for (let q = 0, got = 0; q < n * 4 && got < n; q++) { const r = Math.sqrt(dice(a, q, 1)) * w, t = dice(b, q, 2) * 6.283; if (tree(a + Math.sin(t) * r, b + Math.cos(t) * r, .94 + .3 * dice(a, q, 3), k, look, 5.8)) got++; }
  // on the edges of the cliffs: single ones that lean out over the drop
  for (let j = -42; j < 34; j++) for (let i = -46; i < 46; i++) {
    if (dice(i, j, 21) > .30) continue; const x = (i + dice(i, j, 22)) * 5.6, z = (j + dice(i, j, 23)) * 5.6, y = ground(x, z); if (y < 13 || inForest(x, z) > -4) continue; let drop = 0, way = 0; for (let k = 0; k < 12; k++) { const a = k * .5236, d = y - ground(x + Math.sin(a) * 7, z + Math.cos(a) * 7); if (d > drop) { drop = d; way = a; } } if (drop < 8) continue;
    const gold = y < 34 && (x < -36 && x > -165 || dice(i, j, 24) < .2), p = tree(x, z, .92 + .22 * dice(i, j, 25), gold ? 3 : 2, gold ? (dice(i, j, 26) < .5 ? 'gold' : 'amber') : y > 34 && y < 58 && dice(i, j, 26) < .5 ? 'lilac' : 'pink', 11); if (!p) continue; const K = T[p.kind]; let lean = .07 + .09 * dice(i, j, 27); for (const r of [.4, .7, 1.05]) for (let q = 0; q < 24; q++) { const a = q * .2618, d = r * K.wide * p.s, room = p.y - .25 + K.clear * p.s - LOW - .05 - ground(p.x + Math.sin(a) * d, p.z + Math.cos(a) * d), side = Math.cos(a - way) * d; if (side > 0) lean = Math.min(lean, Math.asin(Math.min(1, Math.max(0, room) / side))); } if (lean > .03) { p.lean = +lean.toFixed(3); p.way = way; }
  }
  return { plants, solids: plants.map(p => trunkSolid(p, ground)) };          // the wood as it is drawn, roots too: trunk.js
}

// ---------- undergrowth: { t: which (BUSHES in trees.js), x, z, y, s, turn, a, b = color rows of leaves and blossoms }. `at(x, z)` = the ground as the game has it ----------
export function growBushes({ roads, plants, at = ground, SOLIDS = [] }) {
  const out = []; const boxes = roads.map(w => { const X = w.pts.map(p => p[0]), Z = w.pts.map(p => p[1]); return [Math.min(...X) - 6, Math.min(...Z) - 6, Math.max(...X) + 6, Math.max(...Z) + 6]; }), toRoad = (x, z) => { let m = 9; roads.forEach((w, i) => { const b = boxes[i]; if (x > b[0] && x < b[2] && z > b[1] && z < b[3]) m = Math.min(m, toPath(w.pts, x, z)[0] - w.w / 2); }); return m; };
  const slope = (x, z) => Math.hypot(at(x + .7, z) - at(x - .7, z), at(x, z + .7) - at(x, z - .7)) / 1.4, wet = (x, z) => at(x, z) < 2.4 || STREAM.some(s => { const [d, , y] = toPath(s.pts, x, z); return d < s.w / 2 + .8 && Math.abs(at(x, z) - y) < 3; }) || near(POND.at, x, z) < POND.r + .8 || BASINS.some(b => near(b.at, x, z) < b.r + .8);
  const open = (x, z, r) => near(ARENA.at, x, z) > ARENA.r + 1 && near(COURT.at, x, z) > COURT.r + 3 && near(COVE.at, x, z) > COVE.r + 8 && near(KEEPAT.at, x, z) > 24 && MOUTHS.every(m => near(m.at, x, z) > 5) && toRoad(x, z) > r && !SOLIDS.some(s => near([s.x, s.z], x, z) < (s.r || Math.hypot(s.w, s.d) / 2) + .6);
  const put = (t, x, z, s, a, b, most = .75, r = .7) => { if (t !== 3 && at(x, z) > BAD) a = 'briar'; if (!open(x, z, r) || wet(x, z) || slope(x, z) > most) return; out.push({ t, x: +x.toFixed(2), z: +z.toFixed(2), y: at(x, z), s, a, b, turn: dice(x, z, 3) * 6.283 }); };
  const bloomAt = (x, z, d) => { const y = at(x, z); return inForest(x, z) > 0 ? (d < .55 ? 'violet' : d < .9 ? 'lagoon' : 'lilac') : y < 34 ? (x < -36 && x > -170 ? (d < .55 ? 'amber' : d < .85 ? 'coral' : 'pink') : d < .55 ? 'coral' : d < .8 ? 'amber' : 'pink') : y < BAD ? (d < .55 ? 'lilac' : d < .75 ? 'cream' : 'violet') : d < .7 ? 'dead' : 'ash'; };
  // around the trunks, and what has fallen from them
  plants.forEach((p, i) => { const wood = inForest(p.x, p.z) > 0, K = TREES[p.kind], foot = K.trunk * p.s * 2.1, n = wood ? 3 : 4; for (let q = 0; q < n; q++) { const a = dice(i, q, 31) * 6.283, r = foot + .5 + 1.5 * dice(i, q, 32), x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, k = dice(i, q, 33); put(wood ? (k < .55 ? 1 : k < .75 ? 2 : 0) : k < .72 ? 0 : 1, x, z, .72 + .36 * dice(i, q, 34), wood ? 'fern' : 'leaf', bloomAt(p.x, p.z, dice(i, 35))); }
    for (let q = 0; q < (p.kind === 4 ? 8 : wood ? 2 : 5); q++) { const a = q * 2.4 + dice(i, q, 36), r = K.wide * p.s * (.18 + .72 * Math.sqrt(dice(i, q, 37))), x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; put(3, x, z, 1.9 + 1.5 * dice(i, q, 38), p.look, p.look, .6, -9); } });
  // at the foot of cliffs and along the roads, in clumps: a big one, smaller ones around it
  for (let j = -82; j < 82; j++) for (let i = -98; i < 98; i++) {
    const x = (i + dice(i, j, 41)) * 2.7, z = (j + dice(i, j, 42)) * 2.7; if (inland(x, z) < 6) continue; const y = at(x, z), wood = inForest(x, z) > 0, d = dice(i, j, 43), m = noise(x / 13 + 7, z / 13), patch = noise(x / 6 + 2, z / 6 + 5);
    const road = toRoad(x, z), wall = y > 2.5 && Math.max(...[0, 1, 2, 3, 4, 5].map(k => at(x + Math.sin(k * 1.047) * 3.2, z + Math.cos(k * 1.047) * 3.2))) - y > 3.6;
    const want = wall ? .62 : road > .8 && road < 2.6 ? .34 * ease(.42, .62, m) + .03 : wood ? .30 * ease(.45, .7, patch) + .02 : .10 * ease(.62, .8, patch); if (d > want) continue;
    const k = dice(i, j, 44), t = wood ? (k < .62 ? 1 : k < .84 ? 2 : 0) : k < .80 ? 0 : k < .92 ? 1 : 2, a = wood ? 'fern' : 'leaf', b = bloomAt(x, z, noise(x / 19, z / 19 + 4)); put(t, x, z, .78 + .32 * dice(i, j, 45), a, b); for (let q = 0, n = t ? 1 : 1 + 2.4 * dice(i, j, 46) | 0; q < n; q++) { const g = dice(i, j, 47) * 6.283 + q * 2.2, r = t ? 1 : 1.35; put(t && q ? 0 : t, x + Math.sin(g) * r, z + Math.cos(g) * r, .50 + .30 * dice(i, q, 49), a, b); }
  }
  // a hedge of flowers around the mill
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, r = 10.5 + 5 * dice(i, 51); if (noise(i / 4, 3) > .42) put(0, -78 + Math.sin(a) * r, 58 + Math.cos(a) * r, .8 + .3 * dice(i, 52), 'leaf', i % 5 < 3 ? 'amber' : 'coral'); }
  return out;
}
