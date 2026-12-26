// Draws the stand-in buildings of the new land (SHAPE step, no final art): one mesh per place, plain painted faces.
// All sizes come from js/data/land/newvale/buildings.js. No lights, no glow, no textures.
import * as T from 'three';
import { TINTS, PLACES, BRIDGES, PIER, CASTLE, KEEP, MILL, GATE, CROSSING } from '../../data/land/newvale/buildings.js';

const TAU = Math.PI * 2, HALF = Math.PI / 2;
const paint = Object.fromEntries(Object.entries(TINTS).map(([k, v]) => [k, new T.Color(v)]));
const rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };   // always the same "chance"

// ---- a small builder: shapes go into two lists, y = up from the ground of the place
function maker(ground, base) {
  const P = [], N = [], v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  let M = new T.Matrix4();
  const tri = (p, q, r, col) => {
    a.set(...p).applyMatrix4(M); b.set(...q).applyMatrix4(M); c.set(...r).applyMatrix4(M);
    for (const s of [a, b, c]) { P.push(s.x, s.y, s.z); N.push(paint[col].r, paint[col].g, paint[col].b); }
  };
  const quad = (p, q, r, s, col) => { tri(p, q, r, col); tri(p, r, s, col); };
  // 3 m below the lowest ground under a piece (never more than 14 m down, for pieces at a cliff)
  const foot = (x, z, w, d) => {
    let low = base;
    for (const [i, j] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(x + i * w / 2, 0, z + j * d / 2).applyMatrix4(M); const g = ground(v.x, v.z); if (g < low) low = g; }
    return Math.max(low - base, -11) - 3;
  };
  // do something in a moved and turned frame
  const at = (x, y, z, yaw, pitch, roll, fn) => {
    const old = M; M = old.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, yaw, roll, 'YXZ')).setPosition(x, y, z)); fn(); M = old;
  };
  // box, y0 = null means "down into the ground"; o.in = how far the top is pulled in, o.top = color of the top
  const box = (x, z, w, d, y0, y1, col, o = {}) => {
    if (o.yaw) return at(x, 0, z, o.yaw, 0, 0, () => box(0, 0, w, d, y0, y1, col, { ...o, yaw: 0 }));
    y0 ??= foot(x, z, w, d);
    const k = o.in || 0, X = w / 2, Z = d / 2, A = [[x - X, y0, z + Z], [x + X, y0, z + Z], [x + X, y0, z - Z], [x - X, y0, z - Z]];
    const B = [[x - X + k, y1, z + Z - k], [x + X - k, y1, z + Z - k], [x + X - k, y1, z - Z + k], [x - X + k, y1, z - Z + k]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(A[i], A[j], B[j], B[i], col); }
    quad(...B, o.top || col); quad(A[3], A[2], A[1], A[0], col);
  };
  // round with n sides; r1 = 0 gives a cone
  const cyl = (x, z, r0, r1, y0, y1, n, col, o = {}) => {
    y0 ??= foot(x, z, r0 * 1.5, r0 * 1.5);
    const p = (i, r, y) => { const t = (i + .5) / n * TAU; return [x + Math.sin(t) * r, y, z + Math.cos(t) * r]; };
    for (let i = 0; i < n; i++) {
      if (r1 > 0) { quad(p(i, r0, y0), p(i + 1, r0, y0), p(i + 1, r1, y1), p(i, r1, y1), col); if (!o.open) tri([x, y1, z], p(i, r1, y1), p(i + 1, r1, y1), o.top || col); }
      else tri(p(i, r0, y0), p(i + 1, r0, y0), [x, y1, z], col);
      if (o.under) tri([x, y0, z], p(i + 1, r0, y0), p(i, r0, y0), o.under);
    }
  };
  // a rod from one point to another
  const rod = (p, q, r, n, col) => {
    const d = new T.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), l = d.length(), old = M;
    M = old.clone().multiply(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).setPosition(...p));
    cyl(0, 0, r, r, 0, l, n, col, { under: col }); M = old;
  };
  // a flat outline (x, y) with holes, made thick from z0 to z1
  const plate = (line, holes, z0, z1, col, rim = col) => {
    const cw = T.ShapeUtils.isClockWise, vec = l => l.map(p => new T.Vector2(p[0], p[1]));
    const L = vec(line), H = holes.map(vec); if (cw(L)) L.reverse(); H.forEach(h => { if (!cw(h)) h.reverse(); });
    const all = [L, ...H].flat();
    for (const [i, j, k] of T.ShapeUtils.triangulateShape(L, H)) { const f = z => [i, j, k].map(n => [all[n].x, all[n].y, z]); tri(...f(z1), col); tri(...f(z0).reverse(), col); }
    for (const l of [L, ...H]) l.forEach((p, i) => { const q = l[(i + 1) % l.length]; quad([p.x, p.y, z0], [q.x, q.y, z0], [q.x, q.y, z1], [p.x, p.y, z1], rim); });
  };
  // steep roof, ridge along z, with its two gable walls
  const gable = (x, z, w, d, y0, y1, roof, wall, over = .8) => {
    const s = (y1 - y0) / (w / 2), X = w / 2 + over, e = y0 - over * s, t = .7;
    at(x, 0, z, 0, 0, 0, () => { plate([[-w / 2, y0], [w / 2, y0], [0, y1]], [], -d / 2, d / 2, wall); plate([[-X, e], [0, y1], [X, e], [X, e + t], [0, y1 + t * 1.4], [-X, e + t]], [], -d / 2 - over, d / 2 + over, roof); });
  };
  const mesh = (name, mat) => {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(N, 3));
    g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new T.Mesh(g, mat); m.name = name; m.castShadow = m.receiveShadow = true; m.userData.painted = true; return m;
  };
  return { at, box, cyl, rod, plate, gable, tri, quad, foot, mesh };
}

// ---- outlines
// door or window with a round top (tall = pointed top)
const arch = (w, h, y = 0, x = 0, tall = 1, n = 8) => {
  const r = w / 2, up = r * tall, out = [[x - r, y], [x + r, y]];
  for (let i = 0; i <= n; i++) { const t = i / n * Math.PI; out.push([x + Math.cos(t) * r, y + h - up + (tall > 1 ? 1 - Math.abs(Math.cos(t)) ** 1.5 : Math.sin(t)) * up]); }
  return out;
};
// dark window set on a wall that looks along +z
const pane = (B, x, y, z, w, h, tall = 1.5) => { B.plate(arch(w + .5, h + .5, y - .25, x, tall, 6), [], z - .3, z + .1, 'shade'); B.plate(arch(w, h, y, x, tall, 6), [], z - .3, z + .26, 'dark'); };
// shut door in a stone frame, looks along +z, front of the frame at z, the wall behind it at z - deep
const door = (B, w, h, z, { frame = 'shade', leaf = 'wood', two = true, wide = 1, deep = .9 } = {}) => {
  B.plate(arch(w + wide * 2, h + wide, 0).map(p => [p[0], p[1] || -3]), [arch(w, h, -.1, 0)], z - deep, z, frame);
  const f = z - deep * .55; B.plate(arch(w, h, -.1, 0), [], z - deep - .3, f, leaf);
  for (let i = 1; i < w / .9; i++) B.box(-w / 2 + i * .9, f, .08, .06, 0, h * .55, 'woodDark');
  if (two) B.box(0, f, .2, .16, 0, h - .1, 'dark');
  for (const y of [h * .2, h * .52]) B.box(0, f, w - .1, .24, y, y + .32, 'iron');
};

// ---- castle
// slim tower: dark foot, pale shaft, wider head, pointed roof with a soft skirt
function tower(B, [x, z, r, top, tip, roof, gold], { from = null, seed = 1, n = r > 4 ? 16 : 12 } = {}) {
  const head = Math.max(3.2, r * 1.1), R = r * 1.16, y = top - head, hi = tip - top;
  if (from === null) { B.cyl(x, z, r * 1.04, r * 1.03, null, 2.6, n, 'deep'); B.cyl(x, z, r * 1.02, r, 2.6, 5.2, n, 'shade'); }
  B.cyl(x, z, r, r * .94, from ?? 5.2, y, n, 'stone', { open: true });
  for (const k of [.5, .78]) if (y * k > 14 && !from) B.cyl(x, z, r * 1.05, r * 1.05, y * k, y * k + .6, n, 'stoneDim', { under: 'stoneDim' });
  B.cyl(x, z, r * .94, R, y - r * .35, y, n, 'shade', { open: true });
  B.cyl(x, z, R, R, y, top, n, 'stone');
  B.cyl(x, z, R * 1.22, R * .86, top - .3, top + hi * .16, n, roof, { under: 'shade', open: true });
  B.cyl(x, z, R * .86, 0, top + hi * .16, tip, n, roof);
  if (gold) { B.cyl(x, z, .1, .55, tip - 2.2, tip - .7, 6, 'gold'); B.cyl(x, z, .55, 0, tip - .7, tip + 1.2, 6, 'gold'); }
  const slit = (a, yy, rr, w, h) => { const i = Math.round(a / TAU * n - 1), t = (i + 1) / n * TAU; B.at(x, 0, z, t, 0, 0, () => pane(B, 0, yy, rr * Math.cos(Math.PI / n), w, h)); };
  for (let i = 0; i < 6; i++) slit(i / 6 * TAU, y + head * .22, R, .8, head * .55);
  if (!from) for (let yy = 9 + seed % 3, i = 0; yy < y - 6; yy += 7.5, i++) slit((i % 3 - 1) * .8 + seed, yy, r * .985, .8, 2.4), slit((i % 3 - 1) * -.8, yy + 3, r * .98, .8, 2.4);
}
// teeth on top of a wall between two points
const teeth = (B, x0, z0, x1, z1, y, d, col = 'stone') => {
  const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 3), yaw = Math.atan2(-(z1 - z0), x1 - x0);
  for (let i = 0; i < n; i++) { const k = (i + .5) / n; B.box(x0 + (x1 - x0) * k, z0 + (z1 - z0) * k, 1.6, d, y, y + 1.5, col, { yaw }); }
};
function castle(B) {
  const { wall: W, corners, gate, hall, wings, towers, bridges } = CASTLE, t = W.thick;
  // curtain wall with its violet foot, a ledge and teeth
  for (const s of [-1, 1]) {
    for (const [y0, y1, k, col] of [[null, 2.6, .25, 'deep'], [2.6, 4.8, .12, 'shade'], [4.8, W.top - 1.6, 0, 'stone'], [W.top - 1.6, W.top, .3, 'stoneDim']]) {
      B.box(0, s * (W.z - t / 2), W.x * 2, t + k * 2, y0, y1, col); B.box(s * (W.x - t / 2), 0, t + k * 2, W.z * 2, y0, y1, col);
    }
    teeth(B, -W.x, s * (W.z + .05), W.x, s * (W.z + .05), W.top, .7); teeth(B, s * (W.x + .05), -W.z, s * (W.x + .05), W.z, W.top, .7);
    for (const x of [16.5, 23, 29.5]) B.at(s * x, 0, W.z, 0, 0, 0, () => pane(B, 0, 6, .02, .9, 2.6));
  }
  B.box(0, 0, W.x * 2 - 4, W.z * 2 - 4, null, 9, 'shade');                    // closed court
  corners.forEach((c, i) => tower(B, c, { seed: i + 2 }));
  // gatehouse
  B.box(0, gate.z - gate.d / 2, gate.w, gate.d, null, gate.top, 'stone');
  B.box(0, gate.z - gate.d / 2, gate.w, gate.d + .5, gate.top - 1.4, gate.top, 'stoneDim');
  B.gable(0, gate.z - gate.d / 2, gate.w - 3, gate.d, gate.top, gate.ridge, 'teal', 'stone');
  B.at(0, 0, gate.z, 0, 0, 0, () => { door(B, gate.door[0], gate.door[1], .9); pane(B, 0, 11.4, 0, 2.2, 3.4); pane(B, 0, 18.4, 0, 1.8, 3.6); });
  gate.towers.forEach((c, i) => tower(B, c, { seed: i * 2 + 1 }));
  // two wings and the big hall
  wings.forEach(([x, z, w, d, top, ridge], i) => {
    B.box(x, z, w, d, 0, top, 'stone'); B.at(x, 0, z, HALF, 0, 0, () => B.gable(0, 0, d, w, top, ridge, i ? 'sea' : 'teal', 'stone'));
  });
  const h = hall, front = h.z + h.d / 2;
  B.box(h.x, h.z, h.w, h.d, 0, h.top, 'stone'); B.box(h.x, h.z, h.w + .8, h.d + .8, h.top - 1.4, h.top - .2, 'stoneDim');
  B.gable(h.x, h.z, h.w, h.d, h.top, h.ridge, 'teal', 'stone', 1.2);
  B.at(h.x, 0, front, 0, 0, 0, () => { for (const x of [-5, 0, 5]) pane(B, x, 13, .02, 2.6, x ? 11 : 14, 2); B.at(0, 34.5, 0, 0, 0, 0, () => { B.plate(ring(2.6), [], -.3, .15, 'shade'); B.plate(ring(2), [], -.3, .45, 'dark'); }); });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) B.box(h.x + s * (h.w / 2 + .7), front - 2 - i * 5.4, 1.8, 1.6, 0, 23, 'stoneDim', { in: .3 });
    const x = h.x + s * h.w / 2; B.cyl(x, front, 1.5, 1.4, 0, 31, 8, 'stone'); B.cyl(x, front, 1.9, 0, 31, 39, 8, 'sea', { under: 'shade' });
  }
  towers.forEach((c, i) => tower(B, c, { seed: i + 1 }));
  // small towers hanging on the two tallest, high up
  tower(B, [-4.2, -6.4, 1.7, 45, 56, 'sea'], { from: 36, n: 8 }); B.cyl(-4.2, -6.4, .2, 1.7, 32.5, 36, 8, 'shade');
  tower(B, [20.4, -8.6, 1.5, 34, 43, 'rose'], { from: 27, n: 8 }); B.cyl(20.4, -8.6, .2, 1.5, 24, 27, 8, 'shade');
  // arched walkways between towers
  for (const [i, j, y] of bridges) {
    const a = towers[i], b = towers[j], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), x0 = a[2] * .9, x1 = l - b[2] * .9, m = x1 - x0;
    B.at(a[0], 0, a[1], Math.atan2(-dz, dx), 0, 0, () => {
      const under = []; for (let k = 0; k <= 10; k++) { const u = k / 10; under.push([x0 + m * u, y - 5.4 + Math.sin(u * Math.PI) ** .7 * 4.4]); }
      B.plate([...under, [x1, y], [x0, y]], [], -1.3, 1.3, 'stone', 'shade');
      for (const s of [-1, 1]) { B.box((x0 + x1) / 2, s * 1.25, m, .4, y - .2, y + 1.1, 'stoneDim'); }
    });
  }
}
const ring = (r, n = 14) => Array.from({ length: n }, (_, i) => [Math.sin(i / n * TAU) * r, Math.cos(i / n * TAU) * r]);

// ---- the Drowned Keep
// round wall broken off at the top; top(i) = height of piece i
function broken(B, x, z, r, thick, n, top, seed) {
  const p = (t, rr, y) => [x + Math.sin(t) * rr, y, z + Math.cos(t) * rr], low = B.foot(x, z, r * 1.6, r * 1.6), ri = r - thick;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, b = (i + 1) / n * TAU, h = top(i, (a + b) / 2);
    const cuts = [low, 2.4, 8.4, 9.2, 17, h].filter((y, k, l) => k === l.length - 1 || y < h - .3), cols = ['deep', 'deep', 'shade', 'deep', 'deep'];
    for (let k = 0; k + 1 < cuts.length; k++) { const col = rnd(i * 7 + k * 3 + seed) > .78 && k !== 2 ? 'shade' : cols[k], out = k === 2 ? r + .25 : k === 0 ? r + .2 : r; B.quad(p(a, out, cuts[k]), p(b, out, cuts[k]), p(b, k === 0 ? r : out, cuts[k + 1]), p(a, k === 0 ? r : out, cuts[k + 1]), col); if (k === 2) B.quad(p(a, out, cuts[3]), p(b, out, cuts[3]), p(b, r, cuts[3]), p(a, r, cuts[3]), 'moss'); }
    B.quad(p(b, ri, 3), p(a, ri, 3), p(a, ri, h), p(b, ri, h), 'iron');
    B.quad(p(a, r, h), p(b, r, h), p(b, ri, h), p(a, ri, h), rnd(i + seed * 5) > .55 ? 'moss' : 'shade');
    B.quad(p(b, r, 3), p(b, ri, 3), p(b, ri, h), p(b, r, h), 'deep'); B.quad(p(a, ri, 3), p(a, r, 3), p(a, r, h), p(a, ri, h), 'deep');
  }
  B.cyl(x, z, ri + .3, ri + .3, 2, 6, 12, 'moss');                              // rubble floor inside
}
function keep(B) {
  const { tower: t, stump: s, door: d, hall: h, arm, fallen } = KEEP, mid = (t.high + t.low) / 2, half = (t.high - t.low) / 2;
  // sin(a) = 1 in the east, -1 in the west
  broken(B, 0, 0, t.r, t.thick, 24, (i, a) => mid - 1 - half * Math.sin(a) + (rnd(i * 3.3) - .45) * 5 + (i % 2 && Math.sin(a) < -.2 ? 1.8 : 0), 1);
  broken(B, s.x, s.z, s.r, 1.7, 16, (i, a) => (s.high + s.low) / 2 - (s.high - s.low) / 2 * Math.sin(a + .9) + (rnd(i * 5.1) - .5) * 3, 4);
  for (const [a, y, w, hh] of [[.35, 12.5, 1.4, 4], [-.7, 13, 1.4, 4.4], [-1.2, 20, 1.2, 3.6], [-.2, 4, 1, 2.6], [2.6, 12, 1.4, 4]]) B.at(0, 0, 0, Math.round(a / TAU * 24 - .5) / 24 * TAU + TAU / 48, 0, 0, () => pane(B, 0, y, t.r * .995, w, hh));
  // the one door, looks east
  B.at(d.x, 0, 0, HALF, 0, 0, () => {
    const [w, top] = d.porch;
    B.plate([[-w / 2, B.foot(0, 0, w, 2)], [w / 2, B.foot(0, 0, w, 2)], [w / 2, top - 2.2], [w / 2 - 1.2, top - 1.4], [1.4, top], [-1.6, top - .4], [-w / 2, top - .8]], [arch(d.w, d.h, -.1, 0)], -4, 0, 'shade', 'deep');
    B.plate(arch(d.w + .1, d.h, -.1, 0), [], -1.6, -1, 'dark');
    for (let i = 0; i < 5; i++) B.box(-1.6 + i * .8, -.9, .7, .2, 0, 5.5 - Math.abs(i - 2) * .55, i % 2 ? 'wood' : 'woodDark');
    B.at(0, 2.2, -.6, 0, 0, .3, () => B.box(0, 0, d.w - .3, .18, -.25, .25, 'woodPale')); B.at(0, 3.9, -.6, 0, 0, -.22, () => B.box(0, 0, d.w - .5, .18, -.25, .25, 'woodPale'));
    B.box(0, -.1, d.w + 1.4, .3, 2.75, 3.2, 'iron'); for (const x of [-2.5, 2.5]) B.box(x, 0, .5, .5, 2.5, 3.45, 'iron');
  });
  // half a hall: south wall with empty windows, east end with one tall window, low rest in the north
  const X = h.w / 2, Z = h.d / 2;
  B.at(h.x, 0, h.z + Z - .8, 0, 0, 0, () => { const f = B.foot(0, 0, h.w, 2); B.plate([[-X, f], [X, f], [X, 14], [X - 2, 13.6], [X - 3, 12.4], [2.2, 12.9], [.4, 11.6], [-1.6, 12], [-3, 10.6], [-4.4, 10.8], [-5, 8], [-X, 7.4]], [arch(3, 7, 4, 4.6, 1.5), arch(3, 6.4, 4, -.6, 1.5)], -.8, .8, 'shade', 'deep'); B.box(0, .6, h.w, 1, f, 2.4, 'deep'); });
  B.at(h.x + X - .8, 0, h.z, HALF, 0, 0, () => { const f = B.foot(0, 0, h.d, 2); B.plate([[-Z, f], [Z, f], [Z, 7], [Z - 1.4, 8.4], [Z - 2, 11.5], [1.6, 15.4], [0, 17], [-1.5, 16], [-Z, 13]], [arch(4.4, 9, 3.6, 0, 1.6)], -.8, .8, 'shade', 'deep'); B.box(0, .6, h.d, 1, f, 2.4, 'deep'); });
  for (const [x, w, top] of [[-5, 5.6, 5.4], [0, 4.6, 3.6], [5, 5.6, 6]]) B.box(h.x + x, h.z - Z + .8, w, 1.6, null, top, 'deep', { top: 'moss' });
  B.box(h.x, h.z, h.w - 2, h.d - 2, null, 1.6, 'moss');
  // the arm of wall to the cliff edge, and what fell down
  arm.forEach(([x, z, w, dd, top], i) => { B.box(x, z, w, dd, null, top, i % 2 ? 'shade' : 'deep', { top: 'moss' }); B.box(x - w * .3, z, w * .3, dd * .9, top - .2, top + 1.7, 'deep', { top: 'shade' }); B.box(x + w * .3, z, w * .2, dd * .9, top - .2, top + .9, 'shade'); });
  fallen.forEach(([x, z, w, dd, top, yaw], i) => B.at(x, 0, z, yaw, 0, 0, () => { B.box(0, 0, w, dd, null, top * .7, 'deep', { in: .15, top: 'moss' }); B.at(-w * .12, top * .55, 0, .1, .06, .16, () => B.box(0, 0, w * .62, dd * .75, 0, top * .4, i % 2 ? 'deep' : 'shade')); }));
  for (let i = 0; i < 16; i++) { const a = rnd(i) * TAU, r = 13.5 + rnd(i + 40) * 8, q = .5 + rnd(i + 9) * .7, x = Math.sin(a) * r, z = Math.cos(a) * r; if (Math.abs(z) > 4 || x < 0) B.box(x, z, q * 1.5, q, null, q * .5, i % 3 ? 'shade' : 'deep', { yaw: i, in: .12 }); }
}

// ---- the mill
function mill(B) {
  const m = MILL, s = m.store, [x, z, w, d, top] = m.fence, r = y => m.r + (m.r1 - m.r) * y / m.wall;
  B.cyl(0, 0, m.r + .25, m.r + .15, null, 1.6, 8, 'deep'); B.cyl(0, 0, r(1.6), r(3.2), 1.6, 3.2, 8, 'shade');
  B.cyl(0, 0, r(3.2), r(m.wall), 3.2, m.wall, 8, 'stone'); B.cyl(0, 0, r(9) + .15, r(9.6) + .15, 9, 9.5, 8, 'wood', { under: 'wood' });
  B.cyl(0, 0, m.r1 + .3, m.r1 + 1, m.wall - .8, m.wall, 8, 'wood', { under: 'woodDark' }); B.cyl(0, 0, m.r1 + 1.1, m.r1 - .4, m.wall, m.wall + 1.8, 8, 'rose'); B.cyl(0, 0, m.r1 - .4, 0, m.wall + 1.8, m.tip, 8, 'rose');
  B.box(0, m.hub[1] / 2, 1.7, m.hub[1] - .4, m.hub[0] - .9, m.hub[0] + .9, 'woodDark');                 // the beam that carries the sails
  const lean = Math.atan2(m.r - m.r1, m.wall), face = Math.cos(Math.PI / 8);
  B.at(0, 0, m.r * face + .7, 0, 0, 0, () => door(B, 2, 3.1, 0, { two: false, wide: .4, deep: .5 }));
  for (const [a, y] of [[0, 6], [0, 11], [HALF, 7], [-HALF, 10.5], [Math.PI, 8]]) B.at(0, 0, 0, a, 0, 0, () => B.at(0, y, r(y) * face, 0, -lean, 0, () => pane(B, 0, 0, .02, 1.1, 1.8, 1)));
  B.box(s.x, s.z, s.w, s.d, null, .9, 'deep'); B.box(s.x, s.z, s.w - .2, s.d - .2, .9, s.top, 'stoneDim');
  B.at(s.x, 0, s.z, HALF, 0, 0, () => B.gable(0, 0, s.d - .2, s.w - .2, s.top, s.ridge, 'teal', 'wood', .5));
  B.at(s.x - .8, 0, s.z + s.d / 2 + .3, 0, 0, 0, () => door(B, 2.6, 2.7, 0, { wide: .3, deep: .3 }));
  for (let i = 0; i <= 4; i++) B.box(x - w / 2 + w * i / 4, z, .28, .28, null, top + .1, 'woodDark'); for (const y of [.45, .95]) B.box(x, z, w, .12, y, y + .2, 'wood');
}
function sails(B) {                                                            // around the hub, looking along +z
  const L = MILL.sail; B.at(0, 0, -.9, 0, HALF, 0, () => B.cyl(0, 0, .55, .7, 0, 1.5, 8, 'woodDark', { under: 'woodDark' }));
  for (let i = 0; i < 4; i++) B.at(0, 0, 0, 0, 0, i * HALF, () => {
    B.box(0, 0, .38, .34, 0, L, 'woodDark');
    B.plate([[.15, 2], [1.9, 2.3], [2.5, L - .3], [.15, L - .1]], [], -.05, .07, i % 2 ? 'cream' : 'saffron'); B.plate([[-.15, 2], [-.15, L - .1], [-.75, L - .4], [-.65, 2.4]], [], -.05, .07, i % 2 ? 'saffron' : 'cream');
    for (let k = 0; k < 5; k++) { const y = 2.3 + k * (L - 2.7) / 4; B.box(.85 + k * .05, .1, 3 + k * .16, .14, y, y + .16, 'wood'); } B.at(1.9, 2.3, .1, 0, 0, -.081, () => B.box(0, 0, .16, .14, 0, L - 2.6, 'wood'));
  });
}

// ---- the village gate: the main street, hoisted upright
function gate(B) {
  const g = GATE, s = g.shoulder, H2 = g.w / 2, n = 25;
  for (let i = 0; i < n; i++) B.box(0, .1, g.w, .5, g.len * i / n + .02, g.len * (i + 1) / n - .04, ['wood', 'woodPale', 'wood', 'woodDark'][Math.floor(rnd(i) * 4)]);
  for (const k of [-1, 1]) { B.box(k * (H2 - .2), .35, .5, .8, 0, g.len + .2, 'woodDark'); B.box(k * 2, -.35, .5, .5, 0, g.len, 'woodDark'); }
  // things still fixed to the street: in here y points out of the wall, and up the wall is -z
  B.at(0, 0, .35, 0, HALF, 0, () => {
    const stall = (x, up, side, a, b) => B.at(x, 0, -up, 0, 0, 0, () => {
      B.box(0, 0, 1.7, 3.2, 0, 1.05, 'wood', { top: 'woodPale' });
      for (const i of [-1, 1]) for (const j of [-1, 1]) B.box(i * .9, j * 1.6, .16, .16, 0, i === side ? 2.9 : 2.3, 'woodDark');
      B.at(0, 2.62, 0, 0, 0, side * .3, () => { for (let k = 0; k < 6; k++) B.box(0, -1.75 + k * .7, 2.9, .7, 0, .14, k % 2 ? b : a); });
      for (let k = 0; k < 3; k++) B.box(-side * .1, -1 + k, .7, .7, 1.05, 1.45, k % 2 ? 'saffron' : 'rose', { in: .1 });
    });
    stall(-2.9, 6.2, -1, 'rose', 'cream'); stall(2.9, 10.8, 1, 'sea', 'cream'); stall(-2.9, 15.6, -1, 'saffron', 'cream');
    const barrel = (x, up) => { B.cyl(x, -up, .42, .55, 0, .6, 8, 'wood'); B.cyl(x, -up, .55, .42, .6, 1.2, 8, 'wood', { top: 'woodDark' }); B.cyl(x, -up, .58, .58, .5, .7, 8, 'iron', { under: 'iron' }); };
    barrel(3.3, 5.6); barrel(2.2, 6.3); barrel(3.4, 6.9); barrel(-3.3, 11); barrel(3.2, 17.6);
    B.at(-.2, 0, -12.8, 0, 0, 0, () => { B.box(0, 0, .6, 2.6, .5, .66, 'woodPale'); B.box(-.3, 0, .12, 2.6, .8, 1.3, 'woodPale'); for (const j of [-1, 1]) B.box(-.05, j, .5, .2, 0, 1, 'woodDark'); });
  });
  // posts with an arm to the front, ropes that hold the street
  for (const k of [-1, 1]) {
    const x = k * g.post, top = g.postTop;
    B.box(x, .4, 1.1, 1.1, null, top, 'woodDark', { in: .12 }); B.box(x, 1.4, .8, 5.2, top - 1.5, top - .7, 'wood'); B.rod([x, top - 5, .8], [x, top - 1.4, 3.2], .26, 5, 'wood');
    B.cyl(x, .4, .9, 0, top, top + 1.4, 4, 'teal', { under: 'teal' });
    const tip = [x, top - .8, 3.7], hook = [k * (H2 - .1), 9, .7]; B.rod(tip, hook, .17, 6, 'rope'); B.rod(tip, [k * (H2 - .1), g.len - .6, .7], .17, 6, 'rope'); B.rod([x, top - .6, 3.6], [x, 2.2, 1.35], .17, 6, 'rope');
    B.box(...[k * (H2 - .1), .75, .6, .5], 8.7, 9.3, 'iron'); B.at(x, 1.7, 1.2, 0, 0, HALF, () => B.cyl(0, 0, .5, .5, -.6, .6, 8, 'rope', { under: 'rope' }));
  }
  B.box(0, .1, g.post * 2, .7, g.postTop - 2.6, g.postTop - 1.8, 'wood');
  // dark passage behind, and the two stone shoulders
  B.box(0, -5.5, s.x0 * 2 + 1, 2, null, 11, 'dark'); B.box(0, -3, s.x0 * 2 + 1, 6, 10, 11.4, 'dark', { top: 'deep' });
  for (const k of [-1, 1]) {
    B.box(k * (s.x0 + .7), -3.4, 1.4, 6, null, 10, 'dark');
    const zc = (s.z0 + s.z1) / 2, d = s.z1 - s.z0;
    for (const [x0, x1, y, dz, i] of [[5.9, 9, 10.6, 0, .5], [8.6, 12.2, 9.4, -.2, .8], [11.6, 15, 7.4, -.1, 1]]) {
      const x = k * (x0 + x1) / 2, w = x1 - x0;
      B.box(x, zc + dz, w, d, null, y * .34, 'deep', { in: .12 }); B.box(x, zc + dz, w - .3, d - .3, y * .34, y * .7, 'shade', { in: i * .3 }); B.box(x - k * .1, zc + dz, w - .4 - i * .5, d - .5 - i * .5, y * .7, y, 'stoneDim', { in: i * .6, top: 'stone' });
    }
  }
}

// ---- bridges, pier: a = start, b = end; inside, x runs along the way and y = 0 is the ground line
function along(B, { a, b, h }, from, fn) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
  B.at((a[0] + b[0]) / 2 - from[0], (h[0] + h[1]) / 2 - from[2], (a[1] + b[1]) / 2 - from[1], Math.atan2(-dz, dx), 0, Math.atan2(h[1] - h[0], l), () => fn(l));
}
function bridge(B, b, from) {
  along(B, b, from, l => {
    const L = l / 2, W = b.w / 2, span = Math.min(10, l * .42), bow = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI; bow.push([Math.cos(t) * span / 2, -2.6 + Math.sin(t) * 2]); }
    const lip = bow.map(([x, y]) => [x * 1.12, (y + 2.6) * 1.17 - 2.6]);
    B.box(0, 0, l, b.w, -.35, .03, 'shade', { top: 'stoneDim' });
    for (const s of [1, -1]) B.at(0, 0, 0, s > 0 ? 0 : Math.PI, 0, 0, () => {
      B.plate([[-L, -2.6], ...bow.slice().reverse(), [L, -2.6], [L, -.02], [-L, -.02]], [], W - .25, W + .1, 'shade', 'deep');
      B.plate([...lip, ...bow.slice().reverse()], [], W, W + .2, 'stone'); B.plate(bow, [], W - .3, W - .2, 'dark');
      B.box(0, W - .175, l, .35, 0, .62, 'stone'); B.box(0, W - .175, l, .45, .6, .75, 'stoneDim');
      for (const x of [-L + .35, L - .35]) B.box(x, W - .175, .8, .6, -2.6, 1.05, 'stoneDim', { in: .06 });
    });
  });
}
function pier(B, p, from) {
  along(B, p, from, l => {
    const n = Math.round(l / .6), W = p.w / 2;
    for (let i = 0; i < n; i++) B.box(-l / 2 + (i + .5) * l / n, 0, l / n - .05, p.w + (rnd(i) - .5) * .3, -.14, .03, ['wood', 'woodPale', 'wood', 'woodDark'][Math.floor(rnd(i + 3) * 4)]);
    for (const s of [-1, 1]) {
      B.box(0, s * (W - .35), l, .35, -.6, -.15, 'woodDark');
      for (let x = -l / 2 + .3; x < l / 2 - 3; x += 6) B.cyl(x, s * (W - .1), .24, .22, -4, 1, 7, 'woodDark', { top: 'woodPale' });
      B.cyl(l / 2, s * (W - .1), .38, .32, -4, 2.4, 8, 'woodDark', { top: 'woodPale' }); B.cyl(l / 2, s * (W - .1), .44, .44, 1.5, 1.95, 8, 'rope', { under: 'rope' });
    }
  });
}

// ---- the closed way: platform, three stones, a chain
function crossing(B) {
  const c = CROSSING;
  B.cyl(0, 0, c.r, c.r, null, .1, 20, 'deep'); B.cyl(0, 0, c.r, c.r - .1, .1, c.top, 20, 'shade', { top: 'shade' }); B.cyl(0, 0, c.r * .62, c.r * .62, c.top - .05, c.top + .03, 20, 'stoneDim');
  const tips = c.stones.map(([x, z, w, d, h, yaw], i) => {
    B.at(x, 0, z, yaw, 0, 0, () => { B.box(0, 0, w, d, null, h * .45, 'deep', { in: .06 }); B.box(0, 0, w - .12, d - .12, h * .45, h * .85, 'shade', { in: .08 }); B.box(i % 2 ? .06 : -.06, 0, w - .34, d - .32, h * .85, h, 'shade', { in: .2, top: 'moss' }); });
    const k = Math.hypot(x, z); return [x - x / k * d * .55, h * .66, z - z / k * d * .55];
  });
  const [p, q] = tips, n = 18, spot = u => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u - Math.sin(u * Math.PI) * 1.3, p[2] + (q[2] - p[2]) * u];
  for (let i = 0; i < n; i++) {                                                // each link = four short bars
    const a = spot(i / n), b = spot((i + 1) / n), side = i % 2 ? [0, .13, 0] : [(q[2] - p[2]) * .035, 0, -(q[0] - p[0]) * .035], add = (v, k) => v.map((c0, j) => c0 + side[j] * k);
    B.rod(add(a, 1), add(b, 1), .05, 4, 'iron'); B.rod(add(a, -1), add(b, -1), .05, 4, 'iron'); B.rod(add(a, -1), add(a, 1), .05, 4, 'iron'); B.rod(add(b, -1), add(b, 1), .05, 4, 'iron');
  }
  for (const t of [p, q]) B.box(t[0], t[2], .4, .4, t[1] - .25, t[1] + .25, 'iron');
}

// Everything inside root is at true heights: y = meters above the sea.
export function createBuildings({ root, land, H, clock }) {
  const mat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), meshes = [];
  const build = (name, [x, z], h, yaw, fn) => {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const B = maker((lx, lz) => H.groundAt(x + lx * c + lz * s, z - lx * s + lz * c), h); fn(B);
    const m = B.mesh('nv:' + name, mat); m.position.set(x, h, z); m.rotation.y = yaw; root.add(m); meshes.push(m); return m;
  };
  for (const [name, fn] of Object.entries({ castle, keep, mill, gate, crossing })) { const p = PLACES[name]; build(name, p.at, p.h, p.yaw, fn).scale.setScalar(p.size || 1); }
  for (const b of BRIDGES) { const at = [(b.a[0] + b.b[0]) / 2, (b.a[1] + b.b[1]) / 2], h = (b.h[0] + b.h[1]) / 2; build('bridge:' + b.id, at, h, 0, B => bridge(B, b, [...at, h])); }
  const at = [(PIER.a[0] + PIER.b[0]) / 2, (PIER.a[1] + PIER.b[1]) / 2], h = (PIER.h[0] + PIER.h[1]) / 2; build('pier', at, h, 0, B => pier(B, PIER, [...at, h]));
  // the sails turn around their own hub
  const m = PLACES.mill, [up, out] = MILL.hub, turning = build('sails', [m.at[0] + Math.sin(m.yaw) * out, m.at[1] + Math.cos(m.yaw) * out], m.h + up, m.yaw, sails);
  turning.rotation.order = 'YXZ'; turning.rotation.z = .35;
  return {
    meshes,
    frame(cam) {},
    update(dt) { turning.rotation.z = (turning.rotation.z - MILL.turn * dt) % TAU; },
  };
}
