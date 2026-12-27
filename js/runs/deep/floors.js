// A DUNGEON WITH FLOORS ABOVE EACH OTHER (switch `newKeep`, docs/NEWKEEP.md). Pure: no three.js, no page, runs in node (tools/deep/check.mjs).
// The game asks "how high is the floor at (x, z)?" and expects one answer. Here a spot can have five. So the building is a list of SURFACES (halls, passages,
// landings, stairs), and every question is answered from the height of the one who asks: he stands on the highest floor that is not above his knees.
// For questions without a height the hero's own counts (`me.y`). Enemies always stand on the lowest floor of a spot; none of them live on stairs.
//   surface { id, room | path (its number in the layout), kind: 'room' | 'way' | 'landing' | 'stair', open: its edge is an edge, not a wall,
//             inside(x, z) meters to its edge, below 0 = outside, h(x, z) its height, roof: meters from floor to ceiling, box }
import { layoutMap } from '../mapLayout.js';
import { SHAFT, PASSAGE, around } from '../../data/dungeons/newKeep.js';

const RAD = Math.PI / 180, hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
export const KNEE = .9, WALL = 900, SLAB = .55, SIDE = .42, REACH = 3.6;          // a step up he may take · what the camera hears for solid rock · how thick floors in the shaft are · nobody's middle comes closer to an edge · so far above a floor he still belongs to it
const [SX, SZ] = SHAFT.at, R = SHAFT.r;
const wrap = a => { a %= 360; return a < -180 ? a + 360 : a >= 180 ? a - 360 : a; }, angleAt = (x, z) => Math.atan2(x - SX, SZ - z) / RAD, distAt = (x, z) => hyp(x - SX, z - SZ);

// a way through given points, bent softly in the corners. [x, z, height]
export function bent(P, r = 2.2, step = .5) {
  const L = [P[0]]; for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1], la = hyp(b[0] - a[0], b[1] - a[1]), lc = hyp(c[0] - b[0], c[1] - b[1]), q = Math.min(r, la * .45, lc * .45), A = b.map((v, k) => v + (a[k] - v) * q / la), C = b.map((v, k) => v + (c[k] - v) * q / lc);
    for (let k = 0; k <= 6; k++) { const t = k / 6; L.push(b.map((v, n) => A[n] * (1 - t) ** 2 + 2 * v * t * (1 - t) + C[n] * t * t)); }
  } L.push(P.at(-1));
  const out = []; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], n = Math.max(1, Math.ceil(hyp(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < n; k++) out.push(a.map((v, q) => v + (b[q] - v) * k / n)); } out.push(L.at(-1)); return out;
}
const boxOf = P => [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))];

// ---------- the shapes ----------
function polySurface(poly) {          // any outline without dents
  const E = poly.map((p, i) => { const q = poly[(i + 1) % poly.length], l = hyp(q[0] - p[0], q[1] - p[1]) || 1; return [p[0], p[1], (q[1] - p[1]) / l, -(q[0] - p[0]) / l]; }), mx = poly.reduce((a, p) => a + p[0], 0) / poly.length, mz = poly.reduce((a, p) => a + p[1], 0) / poly.length;
  for (const e of E) if ((mx - e[0]) * e[2] + (mz - e[1]) * e[3] > 0) { e[2] *= -1; e[3] *= -1; }
  return { box: boxOf(poly), inside(x, z) { let d = 1e9; for (const e of E) { const q = -((x - e[0]) * e[2] + (z - e[1]) * e[3]); if (q < d) d = q; } return d; } };
}
function waySurface(line, w) {
  const S = []; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], dx = b[0] - a[0], dz = b[1] - a[1]; S.push([a[0], a[1], dx, dz, dx * dx + dz * dz || 1e-9, a[2], b[2]]); } const b = boxOf(line), half = w / 2; let kx, kz, kd, kh;
  const near = (x, z) => { if (x === kx && z === kz) return; kx = x; kz = z; kd = 1e9; for (const s of S) { const t = clamp(((x - s[0]) * s[2] + (z - s[1]) * s[3]) / s[4], 0, 1), d = (x - s[0] - s[2] * t) ** 2 + (z - s[1] - s[3] * t) ** 2; if (d < kd) { kd = d; kh = s[5] + (s[6] - s[5]) * t; } } kd = Math.sqrt(kd); };
  return { box: [b[0] - half, b[1] - half, b[2] + half, b[3] + half], inside(x, z) { near(x, z); return half - kd; }, h(x, z) { near(x, z); return kh; } };
}
// a piece of a ring in the shaft: from angle a to angle b, clockwise. top, bottom = its heights at a + flat and at b - flat
function arcSurface(a, b, r0, r1, ha, hb, flatA = 0, flatB = 0) {
  const mid = (a + b) / 2, half = (b - a) / 2, turn = (x, z) => { const q = wrap(angleAt(x, z) - mid); return q; };
  return { arc: { a, b, r0, r1 }, box: [SX - r1, SZ - r1, SX + r1, SZ + r1], inside(x, z) { const d = distAt(x, z); if (d > r1 + 2.5 || d < r0 - 2.5) return -2.5; return Math.min(d - r0, r1 - d, (half - Math.abs(turn(x, z))) * RAD * Math.max(d, 1)); },
    h(x, z) { return ha + (hb - ha) * clamp((turn(x, z) + half - flatA) / (2 * half - flatA - flatB), 0, 1); } };
}

export function deepLayout(map, me = { y: 0 }) {
  const { half: HALF, overlap: OVER, stair: [S0, S1], landing: [L0, L1] } = SHAFT;
  // ---------- the stairs as lines of points, so the director can treat them like any other way ----------
  const halfOf = id => map.places.find(p => p.id === id)?.half || HALF, paths = map.paths.map(p => {
    if (!p.stair) return { ...p, line: bent(p.pts) }; const { a, b, top, bottom } = p.stair, fa = halfOf(p.from), last = p.to === 'ropes', fb = last ? 0 : HALF, mid = (S0 + S1) / 2, pts = [], start = p.from === 'landing' ? [SX, SZ, top] : around(a, mid, top);
    pts.push(start); if (p.from === 'landing') pts.push(around(a, mid - 1, top)); for (let q = a; q <= b + .01; q += 4) pts.push(around(q, mid, top + (bottom - top) * clamp((q - a - fa) / (b - a - fa - fb), 0, 1)));
    if (last) pts.push(around(b + 3, mid, bottom), around(b + 9, 12, bottom)); if (p.to === 'landing') pts.push(around(b, mid - 1, bottom), [SX, SZ, bottom]); return { ...p, pts, line: pts, w: S1 - S0 };
  });
  const L = layoutMap({ ...map, paths }), { rooms, by, gates } = L, list = [];
  for (const [i, p] of L.paths.entries()) {          // heights come from the points, not from the two rooms
    const P = paths[i].pts, at = []; let s = 0; P.forEach((q, k) => { if (k) s += hyp(q[0] - P[k - 1][0], q[1] - P[k - 1][1]); at.push(s); });
    p.heightAt = d => { let k = at.findIndex(v => v >= d); if (k < 0) k = at.length - 1; if (k < 1) return P[0][2]; return P[k - 1][2] + (P[k][2] - P[k - 1][2]) * ((d - at[k - 1]) / (at[k] - at[k - 1] || 1)); }; p.i = i; p.line = paths[i].line;
  }
  for (const g of gates) { g.y = g.path.heightAt(g.path.gs); if (g.path.def.opens !== 'final') g.w = Math.max(1.4, g.w - 2.2); }          // the posts stand inside the walls and not in them

  // ---------- the surfaces ----------
  const add = s => { list.push(s); return s; }, flat = y => () => y;
  for (const r of rooms) {
    if (r.def.link || ['tower', 'landing'].includes(r.id)) continue; const steps = r.def.steps || [], shape = r.id === 'ropes' ? { box: r.box, inside: (x, z) => R - distAt(x, z) } : polySurface(r.poly);
    const h = !steps.length ? flat(r.y) : (x, z) => { let y = 0; for (const q of steps) { const d = Math.min(q.r[0] - Math.abs(x - r.c[0] - q.at[0]), q.r[1] - Math.abs(z - r.c[1] - q.at[1])); if (d > 0) y = Math.max(y, q.y * soft(d / (q.rim ?? .8))); } return r.y + y; };
    add({ id: r.id, room: r.i, kind: 'room', open: r.def.stand === 'deck', roof: r.def.roof || 6, ...shape, h });
  }
  for (const p of L.paths) if (!paths[p.i].stair) add({ id: p.id, path: p.i, kind: 'way', open: false, roof: p.def.secret ? 4.4 : PASSAGE.high, ...waySurface(p.line, p.w) });
  const landing = (id, a, y, half = HALF, r0 = L0) => add({ id, room: by[id].i, kind: 'landing', open: true, roof: 0, ...arcSurface(a - half, a + half, r0, L1, y, y) });
  landing('tower', 70, 47, by.tower.def.half, 8.5); for (const r of rooms) if (r.def.link) landing(r.id, r.def.dir, r.y);
  { const q = by.landing, d = q.def.dir, u = Math.sin(d * RAD), v = -Math.cos(d * RAD); landing('landing', d, q.y); landing('landing', d + 180, q.y);
    add({ id: 'landing', room: q.i, kind: 'landing', bridge: true, open: true, roof: 0, box: [SX - R, SZ - R, SX + R, SZ + R], h: flat(q.y), inside(x, z) { const dx = x - SX, dz = z - SZ; return Math.max(q.rx - hyp(dx, dz), Math.min(q.def.bridge / 2 - Math.abs(dx * v - dz * u), 16 - Math.abs(dx * u + dz * v))); } }); }
  for (const p of L.paths) { const d = paths[p.i].stair; if (!d) continue; const fa = halfOf(p.def.from), last = p.def.to === 'ropes', a = d.a + fa - OVER, b = d.b - (last ? 0 : HALF - OVER); add({ id: p.id, path: p.i, kind: 'stair', open: true, roof: 0, last, ...arcSurface(a, b, S0, S1, d.top, d.bottom, OVER, last ? 0 : OVER) }); }

  // ---------- who is near: a grid of 4 meters, so a question looks at three or four surfaces and not at thirty ----------
  const C = 4, all = list.map(s => s.box), X0 = Math.min(...all.map(b => b[0])) - 8, Z0 = Math.min(...all.map(b => b[1])) - 8, X1 = Math.max(...all.map(b => b[2])) + 8, Z1 = Math.max(...all.map(b => b[3])) + 8, NX = Math.ceil((X1 - X0) / C), NZ = Math.ceil((Z1 - Z0) / C), cells = Array.from({ length: NX * NZ }, () => []), none = [];
  for (const s of list) for (let i = Math.floor((s.box[0] - 3 - X0) / C); i <= Math.floor((s.box[2] + 3 - X0) / C); i++) for (let j = Math.floor((s.box[1] - 3 - Z0) / C); j <= Math.floor((s.box[3] + 3 - Z0) / C); j++) { if (i < 0 || j < 0 || i >= NX || j >= NZ) continue; let near = false; for (let u = 0; u <= 4 && !near; u++) for (let v = 0; v <= 4 && !near; v++) near = s.inside(X0 + (i + u / 4) * C, Z0 + (j + v / 4) * C) > -2.4; if (near) cells[j * NX + i].push(s); }
  const around4 = (x, z) => { const i = Math.floor((x - X0) / C), j = Math.floor((z - Z0) / C); return i < 0 || j < 0 || i >= NX || j >= NZ ? none : cells[j * NX + i]; };
  const inShaft = (x, z) => (x - SX) ** 2 + (z - SZ) ** 2 < R * R;
  // under the last steps of the stairs nobody can stand: that corner is filled with stone
  const lastStair = list.find(s => s.last), filled = (x, z) => { if (lastStair.inside(x, z) <= 0) return false; const h = lastStair.h(x, z) - SHAFT.bottom; return h > .3 && h < 5.2; };

  // ---------- one floor for one height ----------
  // the highest surface at (x, z) that is not higher than y + knee; if all of them are higher, the lowest. `out` = how far outside of its edge it still counts
  function pick(x, z, y, knee = KNEE, out = 0) {
    let best = null, bh = -1e9, low = null, lh = 1e9; for (const s of around4(x, z)) { const d = s.inside(x, z); if (d < -out) continue; if (s.id === 'ropes' && filled(x, z)) continue; const h = s.h(x, z); if (h <= y + knee && (h > bh + .02 || h > bh - .02 && s.kind === 'room')) { best = s; bh = h; } if (h < lh) { low = s; lh = h; } } return best || low;
  }
  const lowest = (x, z) => pick(x, z, -1e9), heightFrom = (x, z, y) => { const s = pick(x, z, y); return s ? s.h(x, z) : null; };
  // meters to the next edge or wall for somebody at height y. Where two surfaces overlap the better one counts, so doors and landings have no seam
  function clear(x, z, y, reach = KNEE) { let c = -1; for (const s of around4(x, z)) { const d = s.inside(x, z); if (d <= c) continue; if (s.id === 'ropes' && filled(x, z)) continue; if (Math.abs(s.h(x, z) - y) <= reach) c = d; } return c; }

  // ---------- what the camera and a jump feel: rock, or the floor below ----------
  function solid(x, z, y) {
    let air = inShaft(x, z) && y > SHAFT.bottom - 1, top = -99; for (const s of around4(x, z)) { if (s.inside(x, z) < 0) continue; const h = s.h(x, z); if (h <= y + .35 || s.open && h - SLAB < y) top = Math.max(top, h); if (!s.open && y > h - .8 && y < h + s.roof) air = true; }
    if (!air) return WALL; if (filled(x, z)) top = Math.max(top, lastStair.h(x, z)); return top;
  }
  // the underside of whatever is over the head of somebody at height y
  function ceiling(x, z, y) { let top = -1e9, lid = 1e9; if (inShaft(x, z)) top = 1e9; for (const s of around4(x, z)) { if (s.inside(x, z) < 0) continue; const h = s.h(x, z); if (!s.open && h <= y + 1 && y < h + s.roof) top = Math.max(top, h + s.roof - .4 - (s.kind === 'way' && s.roof > 5 ? 1.5 * Math.max(0, 1 - s.inside(x, z) / 1.7) ** 2 : 0) /* the vault comes down toward the walls */); if (s.open && h - SLAB > y + 1) lid = Math.min(lid, h - SLAB - .25); } return top < -1e8 ? 1e9 : Math.min(top, lid); }

  // ---------- the director's questions (js/runs/mapDirector.js), from the hero's height ----------
  const own = (x, z) => { const s = pick(x, z, me.y); return s && me.y - s.h(x, z) < REACH && (!me.air || s === me.stand) ? s : null; };          // in the air he belongs to the place he jumped from, or to none
  const roomAt = (x, z) => { const s = own(x, z); return s?.room !== undefined ? rooms[s.room] : null; }, pathAt = (x, z) => { const s = own(x, z); return s?.path !== undefined ? L.paths[s.path] : null; };
  function sideOf(x, z) { const s = own(x, z); if (!s) return -1; if (s.room !== undefined) return s.room; const p = L.paths[s.path], d = p.along(x, z); return d < (p.gs ?? p.length / 2) ? p.from : p.to; }
  const entry = i => { const e = L.entry(i), p = L.paths.find(p => p.to === i && !p.def.opens) || L.paths.find(p => p.to === i); e.y = rooms[i].def.start || !p ? rooms[i].y : p.heightAt(p.gs == null ? p.sb + 1.5 : Math.max(p.sa, p.gs - 2.6)); return e; };
  const shown = rooms.filter(r => !r.secret && !r.def.link), halls = L.paths.filter(p => !paths[p.i].stair && !p.secret);
  return { ...L, me, list, shown, corridors: halls.flatMap(p => p.polys), roomAt, pathAt, sideOf, entry, floorAt: () => 0, stand: (x, z) => clear(x, z, lowest(x, z)?.h(x, z) ?? 0) >= SIDE,
    pick, lowest, heightFrom, clear, solid, ceiling, inShaft, filled, around4, box: [X0, Z0, X1, Z1], shaft: SHAFT };
}
