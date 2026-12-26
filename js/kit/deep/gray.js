// THE NEW DROWNED KEEP, step 1: the shape in plain gray (switch `newKeep`, docs/NEWKEEP.md). Builds everything that stands still from the surfaces of
// js/runs/deep/floors.js, at its true height. One mesh for each room or way (three for the shaft), so what nobody can see isn't drawn (js/openCamera/deepKeep.js).
// Only step 1 needs this file: step 2 brings its own stones. Numbers and places: js/data/dungeons/newKeep.js. Tones: js/data/deepLooks.js.
import * as T from 'three';
import { toonRamp } from '../../core.js';
import { DEEP_GRAY as C } from '../../data/deepLooks.js';
import { SHAFT, around } from '../../data/dungeons/newKeep.js';
import { SLAB } from '../../runs/deep/floors.js';

const RAD = Math.PI / 180, hyp = Math.hypot, [SX, SZ] = SHAFT.at, R = SHAFT.r, tone = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, new T.Color(v)])), mixed = new T.Color();
// one growing mesh: flat faces, a color on every corner
class Part {
  constructor(id) { this.id = id; this.p = []; this.n = []; this.c = []; }
  tri(a, b, c, col) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = hyp(nx, ny, nz); if (l < 1e-7) return; nx /= l; ny /= l; nz /= l; for (const q of [a, b, c]) { this.p.push(q[0], q[1], q[2]); this.n.push(nx, ny, nz); this.c.push(col.r, col.g, col.b); } }
  // a, b, c, d around the face; `to` = a direction it has to look at
  quad(a, b, c, d, col, to) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], s = to ? (uy * vz - uz * vy) * to[0] + (uz * vx - ux * vz) * to[1] + (ux * vy - uy * vx) * to[2] : 1; if (s >= 0) { this.tri(a, b, c, col); this.tri(a, c, d, col); } else { this.tri(a, c, b, col); this.tri(a, d, c, col); } }
  flat(P, y, col, up = 1) { const g = new T.ShapeGeometry(new T.Shape(P.map(([x, z]) => new T.Vector2(x, z)))), q = g.attributes.position, i = g.index.array, at = k => [q.getX(k), y, q.getY(k)]; for (let k = 0; k < i.length; k += 3) { const a = at(i[k]), b = at(i[k + 1]), c = at(i[k + 2]), s = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); if (s * up > 0) this.tri(a, b, c, col); else this.tri(a, c, b, col); } g.dispose(); }
  box(x, y, z, w, h, d, col, yaw = 0) { const c = Math.cos(yaw), s = Math.sin(yaw), v = (i, j, k) => { const a = i * w / 2, b = k * d / 2; return [x + a * c + b * s, y + j * h / 2, z - a * s + b * c]; }; for (const [a, b, e, f, to] of [[[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1], [0, 1, 0]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [0, -1, 0]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [s, 0, c]], [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-s, 0, -c]], [[1, -1, -1], [1, -1, 1], [1, 1, 1], [1, 1, -1], [c, 0, -s]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-c, 0, s]]]) this.quad(v(...a), v(...b), v(...e), v(...f), col, to); }
  mesh(mat) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); g.computeBoundingBox(); const m = new T.Mesh(g, mat); m.name = 'deep:' + this.id; m.userData.painted = true; m.receiveShadow = true; m.matrixAutoUpdate = false; return m; }
}
// deeper stone is darker, so one reads how far down it goes
const wallTone = y => mixed.copy(tone.wallLow).lerp(tone.wall, Math.max(0, Math.min(1, (y + 28) / 60))).clone();

export function buildDeep(L) {
  const parts = new Map(), part = id => { if (!parts.has(id)) parts.set(id, new Part(id)); return parts.get(id); }, lights = new Part('lamps'), wet = [], { list } = L;
  const closed = list.filter(s => !s.open && s.id !== 'ropes'), shaftPart = y => part(y < -5 ? 'shaft:low' : y < 20 ? 'shaft:mid' : 'shaft:high');
  // what is open in a wall at (x, z): the ways that go through it, [from, to] in height
  function gaps(x, z, but) { const out = []; for (const s of closed) { if (s === but || s.kind !== 'way' || s.inside(x, z) <= .17) continue; const h = s.h(x, z); out.push([h, h + s.roof]); } if (but.def?.hole) { const o = but.def.hole; if (Math.abs(x - o.x) < .4 && z > o.z[0] && z < o.z[1]) out.push(o.y); } return out.sort((a, b) => a[0] - b[0]); }
  // a wall from a to b that looks at `to`, with everything cut out that leads through it
  function wall(P, a, b, lo, hi, owner, to, step = .25) {
    const l = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)), at = k => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; let from = 0, was = null, open = null;
    for (let k = 0; k <= n; k++) { const m = k < n ? at(k + .5) : null, g = m ? gaps(m[0], m[1], owner) : null, key = g ? g.map(q => q.map(v => v.toFixed(1))).join() : 'end'; if (key === was) continue; if (was !== null) { const p = at(from), q = at(k); let y = lo; for (const [u, v] of [...open, [hi, hi]]) { const top = Math.min(u, hi); if (top > y + .02) face(P, p, q, y, top, to); y = Math.max(y, v); } } from = k; was = key; open = g; }
  }
  // high walls in slices, so the tone can follow the depth
  function face(P, p, q, y0, y1, to) { for (let y = y0; y < y1 - .01;) { const t = Math.min(y1, y + 12); P.quad([p[0], y, p[1]], [q[0], y, q[1]], [q[0], t, q[1]], [p[0], t, p[1]], wallTone((y + t) / 2), to); y = t; } }
  // the open rooms other than `own` at (x, z): [from, to] in height. Walls and roofs of a passage end there
  const others = (x, z, own) => { const out = []; if (hyp(x - SX, z - SZ) < R - .2) out.push([SHAFT.bottom, 99]); for (const s of closed) if (s !== own && s.inside(x, z) > .2) { const h = s.h(x, z); out.push([h - .3, h + s.roof]); } return out.sort((a, b) => a[0] - b[0]); };

  // ---------- halls ----------
  for (const s of list) {
    if (s.kind !== 'room') continue; const r = L.rooms[s.room], d = r.def, P = part(s.id), y = r.y; s.def = d;
    if (s.id === 'ropes') { P.flat(Array.from({ length: 72 }, (_, k) => around(k * 5, R)), y, tone.floor); wet.push([Array.from({ length: 72 }, (_, k) => around(k * 5, R)), y + d.water, 'ropes']); continue; }
    P.flat(r.poly, y, tone.floor); if (d.water) wet.push([r.poly, y + d.water, s.id]);
    if (s.open) { deck(P, r); continue; }
    P.flat(r.poly, y + s.roof, tone.ceiling, -1);
    r.poly.forEach((a, i) => { const b = r.poly[(i + 1) % r.poly.length], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; wall(P, a, b, y, y + s.roof, s, [r.c[0] - mx, 0, r.c[1] - mz]); });
    for (const q of d.steps || []) { const x = r.c[0] + q.at[0], z = r.c[1] + q.at[1], n = 3; for (let k = 0; k < n; k++) { const f = (k + 1) / n, w = q.rim * (k + .35) / n; P.box(x, y + q.y * f / 2, z, 2 * (q.r[0] - w), q.y * f, 2 * (q.r[1] - w), k === n - 1 ? tone.tread : tone.riser); } }
  }
  // the Lookout hangs on the wall over the Captain's room
  function deck(P, r) { const [x0, z0, x1, z1] = [r.c[0] - r.rx, r.c[1] - r.rz, r.c[0] + r.rx, r.c[1] + r.rz], y = r.y; P.box(r.c[0], y - SLAB / 2 - .01, r.c[1], r.rx * 2, SLAB, r.rz * 2, tone.slab); P.box(r.c[0], y + .38, z1 - .12, r.rx * 2, .76, .24, tone.rail); for (const x of [x0 + .12, x1 - .12]) P.box(x, y + .38, (z0 + z1) / 2, .24, .76, r.rz * 2, tone.rail); }

  // ---------- passages: floor in steps, two walls, a flat roof ----------
  for (const s of list) {
    if (s.kind !== 'way') continue; const p = L.paths[s.path], P = part(s.id), N = p.line, w = p.w / 2, side = N.map((q, i) => { const a = N[Math.max(0, i - 1)], b = N[Math.min(N.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = hyp(dx, dz) || 1; return [-dz / l, dx / l]; }); let was = null;
    for (let i = 1; i < N.length; i++) {
      const a = N[i - 1], b = N[i], [ax, az] = side[i - 1], [bx, bz] = side[i], y = (a[2] + b[2]) / 2 - .012, pt = (q, n, k, h) => [q[0] + n[0] * w * k, h, q[1] + n[1] * w * k];
      P.quad(pt(a, [ax, az], -1, y), pt(b, [bx, bz], -1, y), pt(b, [bx, bz], 1, y), pt(a, [ax, az], 1, y), i % 2 ? tone.tread : tone.floor, [0, 1, 0]);
      if (was !== null && Math.abs(was - y) > .01) P.quad(pt(a, [ax, az], -1, was), pt(a, [ax, az], 1, was), pt(a, [ax, az], 1, y), pt(a, [ax, az], -1, y), tone.riser, was > y ? [b[0] - a[0], 0, b[1] - a[1]] : [a[0] - b[0], 0, a[1] - b[1]]); was = y;
      for (let half = 0; half < 2; half++) {
        const at = q => { const t = (half + q) / 2; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }, na = [ax + (bx - ax) * half / 2, az + (bz - az) * half / 2], nb = [ax + (bx - ax) * (half + 1) / 2, az + (bz - az) * (half + 1) / 2], A = at(0), B = at(1), M = at(.5), n = [(na[0] + nb[0]) / 2, (na[1] + nb[1]) / 2], top = M[2] + s.roof;
        for (let j = 0, from = null; j <= 8; j++) { const v = j / 4 - 1, c = v + .125, shut = j < 8 && !others(M[0] + n[0] * w * c, M[1] + n[1] * w * c, s).some(([lo, hi]) => top > lo && top < hi - .02); if (shut) { from ??= v; continue; } if (from === null) continue; const u = from; from = null; P.quad(pt(A, na, u, A[2] + s.roof), pt(B, nb, u, B[2] + s.roof), pt(B, nb, v, B[2] + s.roof), pt(A, na, v, A[2] + s.roof), tone.ceiling, [0, -1, 0]); }
        for (const k of [-1, 1]) { let from = M[2] - .3; for (const [lo, hi] of [...others(M[0] + n[0] * w * k, M[1] + n[1] * w * k, s), [top, top]]) { const end = Math.min(lo, top); if (end > from + .02) { const d = end >= top - .01, da = d ? A[2] + s.roof : end, db = d ? B[2] + s.roof : end; P.quad(pt(A, na, k, from), pt(B, nb, k, from), pt(B, nb, k, db), pt(A, na, k, da), wallTone(M[2]), [-n[0] * k, 0, -n[1] * k]); } from = Math.max(from, hi); } }
      }
    }
  }

  // ---------- the shaft: its wall, rings of stone, landings, stairs ----------
  for (let a = 0; a < 360; a++) {
    const p = around(a, R), q = around(a + 1, R), m = around(a + .5, R + .02), g = gaps(m[0], m[1], {}), crown = 51 + 5 * Math.abs(Math.sin(a * RAD * 1.5 + .4)) + 3 * Math.sin(a * RAD * 7) * Math.sin(a * RAD * 3 + 1); let y = SHAFT.bottom;
    for (const [u, v] of [...g, [crown, crown]]) { for (let h = y; h < u - .01;) { const t = Math.min(u, h < -5 ? -5 : h < 20 ? 20 : 99, h + 12); face(shaftPart(h), p, q, h, t, [SX - p[0], 0, SZ - p[1]]); h = t; } y = Math.max(y, v); }
  }
  for (const h of SHAFT.ledges) { const P = shaftPart(h); for (let a = 0; a < 360; a += 5) { const m = around(a + 2.5, R - .3); if (gaps(...m, {}).some(([u, v]) => h > u - 1 && h < v + .6) || list.some(s => s.open && s.inside(...m) > -.5 && Math.abs(s.h(...m) - h) < 1.2)) continue; ring(P, a, a + 5, R - .45, R, h, h, .5, tone.frame, 1); } }
  // a piece of a ring: top, underside, the face to the middle
  function ring(P, a, b, r0, r1, h0, h1, thick, col, n = 1) { for (let k = 0; k < n; k++) { const u = a + (b - a) * k / n, v = a + (b - a) * (k + 1) / n, y0 = h0 + (h1 - h0) * (k + .5) / n, A = around(u, r0), B = around(v, r0), E = around(v, r1), F = around(u, r1), low = typeof thick === 'function' ? thick(y0) : y0 - thick; P.quad([A[0], y0, A[1]], [B[0], y0, B[1]], [E[0], y0, E[1]], [F[0], y0, F[1]], k % 2 ? tone.tread : col, [0, 1, 0]); P.quad([A[0], low, A[1]], [B[0], low, B[1]], [E[0], low, E[1]], [F[0], low, F[1]], tone.slab, [0, -1, 0]); P.quad([A[0], low, A[1]], [B[0], low, B[1]], [B[0], y0, B[1]], [A[0], y0, A[1]], tone.slab, [SX - A[0], 0, SZ - A[1]]); if (Math.abs(h1 - h0) > .01) { const y2 = y0 + (h1 - h0) / n; P.quad([B[0], Math.min(y0, y2), B[1]], [E[0], Math.min(y0, y2), E[1]], [E[0], Math.max(y0, y2), E[1]], [B[0], Math.max(y0, y2), B[1]], tone.riser, h1 < h0 ? [B[0] - A[0], 0, B[1] - A[1]] : [A[0] - B[0], 0, A[1] - B[1]]); } } }
  // a low wall on the open side, wherever nothing goes on
  function rail(P, line, y) { for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, h = y(i), out = [mx - (a[2] ?? 0), mz - (a[3] ?? 0)]; if (list.some(s => s.open && s.inside(out[0], out[1]) > .02 && Math.abs(s.h(out[0], out[1]) - h) < .7)) continue; P.box(mx, h + .3, mz, hyp(b[0] - a[0], b[1] - a[1]) + .04, .9, .26, tone.rail, Math.atan2(a[1] - b[1], b[0] - a[0])); } }
  const arcLine = (a, b, r, n) => Array.from({ length: n + 1 }, (_, k) => { const q = a + (b - a) * k / n, [x, z] = around(q, r); return [x, z, Math.sin(q * RAD) * .45, -Math.cos(q * RAD) * .45]; });
  for (const s of list) {
    if (s.kind === 'stair') { const p = L.paths[s.path], { a, b } = s.arc, P0 = q => s.h(...around(q, 16));
      // from landing to landing only: inside the landings their own floor is drawn
      const from = a + SHAFT.overlap, to = s.last ? b : b - SHAFT.overlap, m = Math.round((to - from) * RAD * 16 / .5); for (let k = 0; k < m; k += 12) { const u = from + (to - from) * k / m, v = from + (to - from) * Math.min(m, k + 12) / m; ring(shaftPart(P0(u)), u, v, SHAFT.stair[0], R, P0(u), P0(v), y => s.last && y - SHAFT.bottom < 5.4 ? SHAFT.bottom : y - SLAB, tone.floor, Math.min(12, m - k)); }
      rail(shaftPart((P0(from) + P0(to)) / 2), arcLine(from, s.last ? to - 3 : to, SHAFT.stair[0] + .13, Math.round(m / 3)), i => P0(from + (to - from) * (i - .5) / Math.round(m / 3))); }
    if (s.kind === 'landing' && !s.bridge) { const { a, b, r0 } = s.arc, y = s.h(0, 0), P = shaftPart(y), n = Math.max(4, Math.round((b - a) / 4)); ring(P, a, b, r0, R, y, y, SLAB, tone.floor, n); rail(P, arcLine(a, b, r0 + .13, n), () => y); for (const e of [a, b]) { const A = around(e, r0), B = around(e, SHAFT.stair[0] + .1), E = around(e, R), out = e === a ? -1 : 1, t = [Math.cos(e * RAD) * out, 0, Math.sin(e * RAD) * out]; P.quad([A[0], y - SLAB, A[1]], [E[0], y - SLAB, E[1]], [E[0], y, E[1]], [A[0], y, A[1]], tone.slab, t); const more = around(e + out * 1.5, 16); if (!list.some(q => q !== s && q.open && q.inside(...more) > 0 && Math.abs(q.h(...more) - y) < 1)) P.box((B[0] + E[0]) / 2, y + .3, (B[1] + E[1]) / 2, 4, .9, .26, tone.rail, Math.atan2(A[1] - E[1], E[0] - A[0])); const j = around(e, (r0 + SHAFT.stair[0]) / 2); P.box(j[0], y + .3, j[1], SHAFT.stair[0] - r0, .9, .26, tone.rail, Math.atan2(A[1] - E[1], E[0] - A[0])); } }
    if (s.bridge) { const d = L.by.landing.def, y = L.by.landing.y, P = shaftPart(y), rr = L.by.landing.rx, u = [Math.sin(d.dir * RAD), -Math.cos(d.dir * RAD)], yaw = Math.atan2(-u[1], u[0]), wide = d.bridge, long = SHAFT.landing[0] + .3; for (const e of [-1, 1]) P.box(SX + u[0] * e * (long + rr * .8) / 2, y - SLAB / 2 - .005, SZ + u[1] * e * (long + rr * .8) / 2, long - rr * .8, SLAB, wide, tone.tread, yaw);
      const O = Array.from({ length: 48 }, (_, k) => [SX + Math.sin(k / 48 * 6.2832) * rr, SZ - Math.cos(k / 48 * 6.2832) * rr]); P.flat(O, y, tone.floor); P.flat(O, y - 2.2, tone.slab, -1); O.forEach((a, k) => { const b = O[(k + 1) % 48]; P.quad([a[0], y - 2.2, a[1]], [b[0], y - 2.2, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], tone.slab, [a[0] - SX, 0, a[1] - SZ]); const mx = (a[0] + b[0]) / 2 - SX, mz = (a[1] + b[1]) / 2 - SZ; if (Math.abs(mx * u[1] - mz * u[0]) > wide / 2 - .1) P.box(SX + mx * .975, y + .3, SZ + mz * .975, hyp(b[0] - a[0], b[1] - a[1]) + .04, .9, .26, tone.rail, Math.atan2(a[1] - b[1], b[0] - a[0])); });
      for (const e of [-1, 1]) for (const k of [-1, 1]) { const from = Math.sqrt(rr * rr - wide * wide / 4), mid = (from + long) / 2; P.box(SX + u[0] * e * mid - u[1] * k * (wide / 2 - .13), y + .3, SZ + u[1] * e * mid + u[0] * k * (wide / 2 - .13), long - from, .9, .26, tone.rail, yaw); } }
  }
  // the edge of the last stair: a face where the solid corner begins
  { const s = list.find(q => q.last); let a = s.arc.a; while (a < s.arc.b && s.h(...around(a, 16)) - SHAFT.bottom > 5.4) a += .5; const A = around(a, SHAFT.stair[0]), E = around(a, R), y = s.h(...around(a, 16)); part('shaft:low').quad([A[0], SHAFT.bottom, A[1]], [E[0], SHAFT.bottom, E[1]], [E[0], y, E[1]], [A[0], y, A[1]], tone.slab, [-Math.cos(a * RAD), 0, -Math.sin(a * RAD)]); }
  // eleven ropes from the top to the bottom
  for (let k = 0; k < SHAFT.ropes.count; k++) { const q = (k + .5) / SHAFT.ropes.count * 360, [x, z] = around(q, SHAFT.ropes.ring); if (Math.abs((x - SX) * Math.cos(95 * RAD) + (z - SZ) * Math.sin(95 * RAD)) < 3.1) continue; for (const [lo, hi] of [[SHAFT.ropes.end, -5], [-5, 20], [20, 58]]) shaftPart(lo).box(x, (lo + hi) / 2, z, SHAFT.ropes.thick * 2, hi - lo, SHAFT.ropes.thick * 2, tone.rope, q * RAD); }
  // a light frame around every door into the shaft, and two lamps: the next door is found from far away
  for (const p of L.paths) { const s = list.find(q => q.path === p.i); if (!s || s.kind !== 'way') continue; const N = p.line; for (const i of [0, N.length - 1]) { if (!L.inShaft(N[i][0], N[i][1])) continue; const a = Math.atan2(N[i][0] - SX, SZ - N[i][1]) / RAD, y = N[i][2], [x, z] = around(a, R - .1), tx = Math.cos(a * RAD), tz = Math.sin(a * RAD), yaw = -a * RAD, w = p.w / 2 + .3, P = shaftPart(y); for (const k of [-1, 1]) { P.box(x + tx * w * k, y + 3, z + tz * w * k, .6, 6.2, .8, tone.frame, yaw); lights.box(x + tx * (w + .1) * k - Math.sin(a * RAD) * .55, y + 2.6, z + tz * (w + .1) * k + Math.cos(a * RAD) * .55, .3, .5, .3, tone.lamp, yaw); } P.box(x, y + 6.3, z, p.w + 1.8, .6, .8, tone.frame, yaw); } }
  return { parts, lights, wet, part, tone, L };
}
export function meshes({ parts, lights, wet }) {
  const mat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: toonRamp }), glow = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), root = new T.Group(); root.name = 'deepKeep'; root.userData.keep = true;
  for (const p of parts.values()) if (p.p.length) { const m = p.mesh(mat); m.userData.deep = p.id; root.add(m); } { const m = lights.mesh(glow); m.userData.deep = 'shaft:lamps'; root.add(m); }
  const water = new T.MeshBasicMaterial({ color: C.water, transparent: true, opacity: .5, depthWrite: false });
  for (const [P, y, id] of wet) { const g = new T.ShapeGeometry(new T.Shape(P.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(-Math.PI / 2), m = new T.Mesh(g, water); m.position.y = y; m.renderOrder = 1; m.userData.painted = true; m.userData.deep = id; m.name = 'deep:water'; root.add(m); }
  return root;
}
