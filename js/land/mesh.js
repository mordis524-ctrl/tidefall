// Turns a land's data into shapes: ground tops, stair steps, retaining walls with copings, bridges. All at true heights.
// Everything is cut into square tiles so only the ones on screen are drawn. No textures here (js/land/paint.js).
import * as THREE from 'three';
import { ribbon } from './heights.js';

export const TILE = 45;
export const tileKey = (i, j) => i + ',' + j;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// A pile of triangles that becomes one geometry. Corners are not shared: floors are flat, painted facets. A corner with 8 numbers brings its
// own normal (wild ground), so hills and cliffs are round and the line where rock begins isn't a saw.
export function pile() {
  const pos = [], nor = [], uv = [], col = [];
  const a = V(), b = V(), n = V();
  return {
    pos, nor, uv, col, get empty() { return !pos.length; },
    tri(p, q, r, up, tint) {                       // p, q, r = [x, y, z, u?, v?]
      a.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); b.set(r[0] - p[0], r[1] - p[1], r[2] - p[2]); n.crossVectors(a, b).normalize();
      if (up && n.y < 0) { [q, r] = [r, q]; n.negate(); }
      for (const c of [p, q, r]) { pos.push(c[0], c[1], c[2]); c.length > 7 ? nor.push(c[5], c[6], c[7]) : nor.push(n.x, n.y, n.z); uv.push(c[3] ?? 0, c[4] ?? 0); if (tint) col.push(tint[0], tint[1], tint[2]); }
    },
    quad(p, q, r, s, up, tint) { this.tri(p, q, r, up, tint); this.tri(p, r, s, up, tint); },
    box(cx, cy, cz, w, h, d, yaw, tint) {          // six sides, uv in meters
      const c = Math.cos(yaw), s = Math.sin(yaw), P = (x, y, z, u, v) => [cx + x * c + z * s, cy + y, cz - x * s + z * c, u, v], X = w / 2, Y = h / 2, Z = d / 2;
      this.quad(P(-X, -Y, Z, 0, 0), P(X, -Y, Z, w, 0), P(X, Y, Z, w, h), P(-X, Y, Z, 0, h), false, tint);
      this.quad(P(X, -Y, -Z, 0, 0), P(-X, -Y, -Z, w, 0), P(-X, Y, -Z, w, h), P(X, Y, -Z, 0, h), false, tint);
      this.quad(P(X, -Y, Z, 0, 0), P(X, -Y, -Z, d, 0), P(X, Y, -Z, d, h), P(X, Y, Z, 0, h), false, tint);
      this.quad(P(-X, -Y, -Z, 0, 0), P(-X, -Y, Z, d, 0), P(-X, Y, Z, d, h), P(-X, Y, -Z, 0, h), false, tint);
      this.quad(P(-X, Y, Z, 0, 0), P(X, Y, Z, w, 0), P(X, Y, -Z, w, d), P(-X, Y, -Z, 0, d), false, tint);
    },
    geometry(extra) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      if (col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      extra?.(g); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
    },
  };
}

// Cut a convex shape with one straight line. keep: axis 0 = x, 2 = z.
function clip(P, axis, at, sign) {
  const out = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], da = (a[axis] - at) * sign, db = (b[axis] - at) * sign;
    if (da >= 0) out.push(a);
    if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db); out.push(a.map((v, k) => v + (b[k] - v) * t)); }
  }
  return out;
}
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };

// Points every `s` meters or less along a line, corners kept.
export function stepsAlong(pts, s, closed) {
  const out = [], n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = pts[i], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(l / s));
    for (let q = 0; q < k; q++) out.push(a.map((v, c) => v + (b[c] - v) * q / k));
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
export function buildLand(land, H, dressed = false) {      // dressed: real steps, rails and walls come from the kit, so only their beds are drawn here
  const [x0, z0, x1, z1] = land.bounds, tiles = new Map();
  const tileAt = (x, z) => {
    const i = Math.floor(x / TILE), j = Math.floor(z / TILE), k = tileKey(i, j);
    if (!tiles.has(k)) tiles.set(k, { i, j, key: k, x: i * TILE, z: j * TILE, top: pile(), wall: pile() });
    return tiles.get(k);
  };
  // any flat-ish triangle, cut along the tile lines
  let floor = null, lift = 0;                      // which paving the next triangles wear, and a hair of height so a street wins over the square it crosses
  function lay(p, q, r) {
    if (lift) [p, q, r] = [p, q, r].map(v => [v[0], v[1] + lift, v[2]]);
    const I0 = Math.floor(Math.min(p[0], q[0], r[0]) / TILE), I1 = Math.floor(Math.max(p[0], q[0], r[0]) / TILE), J0 = Math.floor(Math.min(p[2], q[2], r[2]) / TILE), J1 = Math.floor(Math.max(p[2], q[2], r[2]) / TILE);
    if (I0 === I1 && J0 === J1) { tileAt(p[0], p[2]).top.tri(p, q, r, true, floor); return; }
    for (let i = I0; i <= I1; i++) for (let j = J0; j <= J1; j++) {
      let P = clip(clip(clip(clip([p, q, r], 0, i * TILE, 1), 0, (i + 1) * TILE, -1), 2, j * TILE, 1), 2, (j + 1) * TILE, -1);
      const t = tileAt((i + .5) * TILE, (j + .5) * TILE).top;
      for (let k = 2; k < P.length; k++) t.tri(P[0], P[k - 1], P[k], true, floor);
    }
  }
  const pave = skin => { floor = land.crisp ? land.skins[skin]?.pave || [0, 1, 0] : null; };
  // ---- wild ground ----
  pave();
  if (land.wild) {
    const s = H.wild.size, ni = Math.round((x1 - x0) / s), nj = Math.round((z1 - z0) / s), own = (x, z) => {
      const i = Math.round((x - x0) / H.step), j = Math.round((z - z0) / H.step); return i < 0 || j < 0 || i >= H.nx || j >= H.nz ? -1 : j * H.nx + i;
    };
    const covered = (x, z) => { const k = own(x, z); return k >= 0 && H.owner[k] >= 0; };
    const corner = (i, j) => { const x = x0 + i * s, z = z0 + j * s, k = own(x, z); let y = H.wild.at(i, j); if (k >= 0 && H.owner[k] >= 0) y = Math.min(y, H.ground[k] - .3); const u = (H.wild.at(i - 1, j) - H.wild.at(i + 1, j)) / 2 / s, v = (H.wild.at(i, j - 1) - H.wild.at(i, j + 1)) / 2 / s, l = Math.hypot(u, 1, v); return [x, y, z, 0, 0, u / l, 1 / l, v / l]; };
    for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) {
      const x = x0 + i * s, z = z0 + j * s, e = s / 2, d = s * .98;
      if (covered(x, z) && covered(x + d, z) && covered(x, z + d) && covered(x + d, z + d) && covered(x + e, z + e)) continue;
      const a = corner(i, j), b = corner(i + 1, j), c = corner(i, j + 1), f = corner(i + 1, j + 1);
      if (Math.max(a[1], b[1], c[1], f[1]) < (land.sea ?? -99) - 2.5) continue;      // deep under the bay
      lay(a, b, c); lay(b, f, c);
    }
  }
  // ---- terraces ----
  for (const t of land.terraces || []) {      // show: what is drawn when that isn't the same as where one walks (a model brings its own ground), false = nothing
    if (t.show === false) continue; const poly = t.show || t.poly;
    pave(t.skin); const shape = poly.map(p => new THREE.Vector2(p[0], p[1]));
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(shape, [])) lay(...[a, b, c].map(k => [poly[k][0], t.h, poly[k][1]]));
    const edge = stepsAlong(poly, 1, true), turn = THREE.ShapeUtils.area(shape) > 0 ? 1 : -1;
    side(edge.map(p => [p[0], p[1], t.h]), turn, t, true);
  }
  // ---- stairs, ramps and paths that climb ----
  for (const w of land.stairs || []) {
    pave(w.skin); lift = dressed ? .014 : 0; const steps = w.kind !== 'ramp' && !(dressed && w.id !== 'palaceSteps'), bed = dressed && w.kind !== 'ramp' ? .3 : 0, line = stepsAlong(w.pts, steps ? .38 : 1.5), R = ribbon(line, w.w);
    for (let i = 1; i < R.length; i++) {
      const a = R[i - 1], b = R[i];
      if (!steps || Math.abs(a.h - b.h) < .02) { const d = Math.abs(a.h - b.h) < .02 ? 0 : bed; if (d) continue; lay(at(a.l, a.h - d), at(a.r, a.h - d), at(b.r, b.h - d)); lay(at(a.l, a.h - d), at(b.r, b.h - d), at(b.l, b.h - d)); continue; }
      const y = Math.max(a.h, b.h) - .02, low = Math.min(a.h, b.h) - .04, lo = a.h < b.h ? a : b;          // one tread and its riser
      lay(at(a.l, y), at(a.r, y), at(b.r, y)); lay(at(a.l, y), at(b.r, y), at(b.l, y));
      const t = tileAt((a.l[0] + a.r[0]) / 2, (a.l[1] + a.r[1]) / 2).wall, k = [1.12, 1.05, .95];
      const f = [at(lo.r, low, 0, .1), at(lo.l, low, .1, .1), at(lo.l, y, .1, .12), at(lo.r, y, 0, .12)];
      a.h < b.h ? t.quad(f[0], f[1], f[2], f[3], false, k) : t.quad(f[1], f[0], f[3], f[2], false, k);
    }
    // `landing` = so many meters in front of both ends a flat strip of the same ground lies over the wild one. The wild ground dips under everything built, and at the end of a bridge one saw into that dip.
    // The ground in shape has to be level with the end that far
    if (w.landing) for (const k of [0, R.length - 1]) { const e = R[k], ux = w.pts[k ? w.pts.length - 1 : 0][0] - w.pts[k ? w.pts.length - 2 : 1][0], uz = w.pts[k ? w.pts.length - 1 : 0][1] - w.pts[k ? w.pts.length - 2 : 1][1], l = Math.hypot(ux, uz), dx = ux / l, dz = uz / l, b = .5;
      const P = (c, s, wide) => [c[0] + dx * s + (c === e.l ? 1 : -1) * wide * (e.l[0] - e.r[0]) / w.w, e.h + .004, c[1] + dz * s + (c === e.l ? 1 : -1) * wide * (e.l[1] - e.r[1]) / w.w], A = P(e.l, -.06, b), B = P(e.r, -.06, b), C = P(e.r, w.landing, b), D = P(e.l, w.landing, b); lay(A, B, C); lay(A, C, D); }
    lift = 0; side(R.map(p => [...p.l, p.h]), -1, w, false); side(R.map(p => [...p.r, p.h]), 1, w, false);
  }
  function at(p, y, u, v) { return [p[0], y, p[1], u, v]; }
  // A wall hangs from an edge wherever the ground outside is lower. line = [[x, z, height], ...]; turn = which side is outside.
  function side(line, turn, what, closed) {
    const n = line.length, look = what.wall || land.walls || {}, tint = look.tint || [1, 1, 1], lip = look.lip ?? .3, rail = dressed ? (closed ? 0 : .12) : what.rail ?? look.rail ?? 0;
    let run = 0;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = line[i], b = line[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 1e-4) continue;
      const ox = dz / l * turn, oz = -dx / l * turn, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, mh = (a[2] + b[2]) / 2;
      const under = (x, z) => Math.min(H.groundAt(x + ox * .8, z + oz * .8), H.groundAt(x + ox * .55, z + oz * .55)), here = under(mx, mz);
      const low = Math.min(here, under(a[0] + dx * .1, a[1] + dz * .1), under(a[0] + dx * .9, a[1] + dz * .9));   // no gap where a stair joins halfway
      const drop = mh - low, open = mh - here < .5, deck = H.bridges.some(q => { const m = q.at(mx, mz); return m.along > -.6 && m.along < q.long + .6 && Math.abs(m.off) < q.w / 2 - .1; });
      run += l;
      if (drop < .32) continue;
      const T = tileAt(mx, mz).wall, y0 = low - .8, shade = .9 + .16 * hash(Math.round(mx), Math.round(mz)), k = tint.map(v => v * shade), u = run - l, v0 = -drop - .8;
      const face = [[a[0], y0, a[1], u, v0], [b[0], y0, b[1], run, v0], [b[0], b[2], b[1], run, 0], [a[0], a[2], a[1], u, 0]];
      turn > 0 ? T.quad(face[1], face[0], face[3], face[2], false, k) : T.quad(...face, false, k);
      if (!lip || deck || open) continue;
      // the coping: a pale stone lip, and where people could fall a low rail wall
      const tall = .16 + rail * Math.min(1, Math.max(0, (Math.min(drop, mh - here) - .5) / .9)), c = (look.cap || [1.25, 1.18, 1.05]).map(v => v * (closed ? .96 + .08 * hash(Math.round(mz / 4), Math.round(mx / 4)) : 1));
      const P = (p, out, y) => [p[0] + ox * out, p[2] + y, p[1] + oz * out, out === lip ? 0 : .4, y];
      const A = [P(a, .12, -.12), P(a, .12, tall), P(a, -lip, tall), P(a, -lip, 0)], B = [P(b, .12, -.12), P(b, .12, tall), P(b, -lip, tall), P(b, -lip, 0)];
      for (let q = 0; q < 3; q++) turn > 0 ? T.quad(B[q], A[q], A[q + 1], B[q + 1], false, c) : T.quad(A[q], B[q], B[q + 1], A[q + 1], false, c);
    }
  }
  const toWall = p => p.geometry(), toTop = t => t.top.geometry(g => {
    const P = g.attributes.position, uv = g.attributes.uv, far = new Float32Array(P.count * 2);
    for (let k = 0; k < P.count; k++) {
      const x = P.getX(k), z = P.getZ(k);
      uv.setXY(k, (x - t.x) / TILE, 1 - (z - t.z) / TILE); far[k * 2] = (x - x0) / (x1 - x0); far[k * 2 + 1] = 1 - (z - z0) / (z1 - z0);
    }
    g.setAttribute('uv1', new THREE.BufferAttribute(far, 2)); if (g.attributes.color) { g.setAttribute('paving', g.attributes.color); g.deleteAttribute('color'); }
  });
  return [...tiles.values()].map(t => ({ i: t.i, j: t.j, key: t.key, x: t.x, z: t.z, top: t.top.empty ? null : toTop(t), wall: t.wall.empty ? null : toWall(t.wall) }));
}

// A stone bridge on arches: the deck, its rails and the row of arches down to the ground. Its own mesh, so it can fade.
export function buildBridge(b, H) {
  const P = pile(), L = b.long, half = b.w / 2, yaw = Math.atan2(b.ux, b.uz), at = (s, off, y, u, v) => [b.a[0] + b.ux * s - b.uz * off, y, b.a[1] + b.uz * s + b.ux * off, u, v];
  const y = s => b.height(b.a[0] + b.ux * s, b.a[1] + b.uz * s), n = Math.ceil(L / 1.5), warm = [1.08, 1, .9], cap = [1.25, 1.18, 1.05], dark = [.62, .58, .62];
  const thick = b.thick || .7;
  for (let i = 0; i < n; i++) {
    const s = L * i / n, e = L * (i + 1) / n, h = y(s), g = y(e);
    P.quad(at(s, -half, h, s, 0), at(s, half, h, s, b.w), at(e, half, g, e, b.w), at(e, -half, g, e, 0), true, warm);
    P.quad(at(s, half, h - thick, s, 0), at(s, -half, h - thick, s, b.w), at(e, -half, g - thick, e, b.w), at(e, half, g - thick, e, 0), false, dark);
    for (const o of [-1, 1]) {
      const p = o * half, q = o * (half - .32), rail = b.rail ?? .8;
      const face = (a1, a2, k) => o > 0 ? P.quad(a1[0], a1[1], a2[1], a2[0], false, k) : P.quad(a1[1], a1[0], a2[0], a2[1], false, k);
      face([at(e, p, g - thick, e, 0), at(s, p, h - thick, s, 0)], [at(e, p, g + rail, e, thick + rail), at(s, p, h + rail, s, thick + rail)], warm);
      face([at(e, p, g + rail, e, 0), at(s, p, h + rail, s, 0)], [at(e, q, g + rail, e, .3), at(s, q, h + rail, s, .3)], cap);
      face([at(e, q, g + rail, e, rail), at(s, q, h + rail, s, rail)], [at(e, q, g, e, 0), at(s, q, h, s, 0)], warm);
    }
  }
  if (b.span) {                                                                // arches
    const count = Math.max(1, Math.round(L / b.span)), W = L / count, pier = Math.min(2.4, W * .2), inset = .25, zf = half - inset;
    for (let k = 0; k < count; k++) {
      const s0 = W * k, s1 = W * (k + 1), a = s0 + pier / 2, c = s1 - pier / 2, r = (c - a) / 2, mid = (a + c) / 2;
      const crown = Math.min(y(a), y(mid), y(c)) - thick - .5, spring = crown - r * .95, N = 12;
      const arch = Array.from({ length: N + 1 }, (_, i) => { const t = Math.PI * i / N; return [mid - Math.cos(t) * r, spring + Math.sin(t) * r * .95]; });
      for (const o of [-1, 1]) for (let i = 0; i < N; i++) {
        const [u, v] = arch[i], [m, w] = arch[i + 1], q = [at(u, o * zf, v, u, v), at(m, o * zf, w, m, w), at(m, o * zf, y(m) - thick, m, y(m)), at(u, o * zf, y(u) - thick, u, y(u))];
        o > 0 ? P.quad(q[1], q[0], q[3], q[2], false, warm) : P.quad(...q, false, warm);
      }
      for (let i = 0; i < N; i++) { const [u, v] = arch[i], [m, w] = arch[i + 1]; P.quad(at(u, -zf, v, 0, i), at(m, -zf, w, 0, i + 1), at(m, zf, w, b.w, i + 1), at(u, zf, v, b.w, i), false, dark); }
    }
    for (let k = 0; k <= count; k++) {
      const s = Math.min(L - pier / 4, Math.max(pier / 4, W * k)), w = k && k < count ? pier : pier / 2, x = b.a[0] + b.ux * s, z = b.a[1] + b.uz * s, low = Math.min(H.groundAt(x, z), H.groundAt(x + b.uz * half, z - b.ux * half), H.groundAt(x - b.uz * half, z + b.ux * half)) - 1, top = y(s) - thick;
      P.box(x, (low + top) / 2, z, zf * 2, top - low, w, yaw, warm);
    }
  }
  return P.geometry();
}
