// THE NEW BELLWAKE VALE, how a tree or a bush is made: a pile of corners built once from a few numbers (js/data/land/newvale/trees.js). No drawing here, see leafPaint.js.
//   wood   the bent trunk with its flutes and roots, the boughs one sees from below, and the dark inside of the crown (a few round lumps)
//   crown  a few hundred pictures of blossoms and leaves on those lumps. Each knows its middle, where it looks and which way is up on it: the paint turns it to the camera
//   far, farther    everything in one, with few big pictures
//   shade  a rough copy that only throws the shadow
import * as THREE from 'three';

const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const ROLE = { bloom: 0, leaf: 1, flat: 2, solid: 3, bark: 4 };
export const stream = n => () => ((n = Math.imul(1664525, n) + 1013904223 | 0) >>> 0) / 4294967296;
// position = the middle of a card (or a real corner), normal = where it looks, up = its upper edge, uv = place in leaves.webp, card = half width, half height, value 0 dark to 1 light, role
export function pile() {
  const P = [], N = [], U = [], T = [], K = [], I = []; let n = 0;
  const put = (x, y, z, a, b, c, ux, uy, uz, u, v, w, h, value, role) => { P.push(x, y, z); N.push(a, b, c); U.push(ux, uy, uz); T.push(u, v); K.push(w, h, value, role); return n++; };
  return { put, tri: (...i) => I.push(...i), get n() { return n; }, get tris() { return I.length / 3; },
    card(x, y, z, a, b, c, ux, uy, uz, w, h, value, role, cell) { const s = n, u0 = cell % 4 / 4, v0 = (cell >> 2) / 2; for (let i = 0; i < 4; i++) { const e = i % 2, f = i >> 1; put(x, y, z, a, b, c, ux, uy, uz, u0 + (.003 + .994 * e) / 4, v0 + (.003 + .994 * f) / 2, (e * 2 - 1) * w, (f * 2 - 1) * h, value, role); } I.push(s, s + 1, s + 2, s + 1, s + 3, s + 2); },
    done() { const g = new THREE.BufferGeometry(); g.setIndex(I); for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['up', U, 3], ['uv', T, 2], ['card', K, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); return g; } };
}
const ico = [0, 1, 2].map(d => { const g = new THREE.IcosahedronGeometry(1, d), p = g.attributes.position, seen = new Map(), v = [], i = []; for (let k = 0; k < p.count; k++) { const q = [p.getX(k), p.getY(k), p.getZ(k)], id = q.map(a => a.toFixed(3)).join(); if (!seen.has(id)) { seen.set(id, v.length); v.push(q); } i.push(seen.get(id)); } return { v, i }; });
function lump(M, L, k, fine, value) {          // the dark inside: a round lump, a little crooked
  const { v, i } = ico[fine], b = M.n; for (const [x, y, z] of v) { const w = k * (1 + .07 * Math.sin(x * 5 + L.x) * Math.cos(z * 5 + y * 3)); M.put(L.x + x * L.r * w, L.y + y * L.h * w, L.z + z * L.r * w, x, y, z, 0, 1, 0, 0, 0, 0, 0, value(L.y + y * L.h * w, y), ROLE.solid); } M.tri(...i.map(q => q + b));
}
function tube(M, at, radius, sides, rings, tall, role, u0 = 0, dark = [0, 1]) {          // at(t) = middle, radius(t, angle) = how thick, dark = from .55 to 1 the bark goes over into the shade under the leaves
  const b = M.n, p = new THREE.Vector3(), q = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(); X.set(1, 0, .01);
  for (let j = 0; j <= rings; j++) { const t = j / rings; p.copy(at(t)); Y.copy(at(Math.min(1, t + .01))).sub(at(Math.max(0, t - .01))).normalize(); Z.crossVectors(X, Y).normalize(); X.crossVectors(Y, Z).normalize(); for (let i = 0; i <= sides; i++) { const a = i / sides * TAU, r = radius(t, a), e = .02, slope = (radius(t, a + e) - radius(t, a - e)) / (2 * e * r); q.copy(X).multiplyScalar(Math.cos(a)).addScaledVector(Z, -Math.sin(a)); const s = X.clone().multiplyScalar(Math.sin(a)).addScaledVector(Z, Math.cos(a)); const nn = q.clone().addScaledVector(s, slope).normalize(); M.put(p.x + q.x * r, p.y + q.y * r, p.z + q.z * r, nn.x, nn.y, nn.z, Y.x, Y.y, Y.z, u0 + i / sides * (sides > 6 ? 2 : 1), t * tall / 6, 0, 0, mix(dark[0], dark[1], t), role); } }
  for (let j = 0; j < rings; j++) for (let i = 0; i < sides; i++) { const k = b + j * (sides + 1) + i; M.tri(k, k + 1, k + sides + 1, k + 1, k + sides + 2, k + sides + 1); }
}
// ---------- the lumps a crown is made of: T.rows = [how many, how far out, how high (0 to 1), how wide], all in parts of the crown ----------
export function lumps(T) {
  const R = stream(T.seed), high = T.tall - T.clear, out = [];
  for (const [n, far, up, big] of T.rows) for (let i = 0; i < n; i++) { const a = i / n * TAU + up * 7 + (R() - .5) * .7 / Math.max(1, n / 5), r = big * T.wide * mix(.88, 1.14, R()), h = Math.min(r * mix(.74, .86, R()), high * .46), d = Math.min(far * T.wide * mix(.86, 1.08, R()), T.wide - r - .45); let y = T.clear + high * up + (R() - .32) * high * .17; y = clamp(y, T.clear + h + .55, T.tall - h - .3); out.push({ x: Math.sin(a) * Math.max(0, d), y, z: Math.cos(a) * Math.max(0, d), r, h }); }
  return out;
}
const inside = (L, x, y, z, k) => ((x - L.x) ** 2 + (z - L.z) ** 2) / (L.r * k) ** 2 + (y - L.y) ** 2 / (L.h * k) ** 2 < 1;
function dress(M, T, lum, count, size, seed, dim = 1) {          // the pictures on the lumps
  const R = stream(seed), high = T.tall - T.clear, all = lum.reduce((a, L) => a + L.r * L.h, 0), low = T.clear;
  let kept = 0, tried = 0; for (const L of lum) for (let i = 0; i < 60; i++) { const y = 1 - (i + .5) / 30, a = i * 2.39996, e = Math.sqrt(1 - y * y); tried += L.r * L.h; if (!lum.some(q => q !== L && inside(q, L.x + Math.cos(a) * e * L.r, L.y + y * L.h, L.z + Math.sin(a) * e * L.r, .86))) kept += L.r * L.h; }          // some lie inside a neighbor: more tries, so that `count` stay
  for (const L of lum) { const n = Math.round(count * L.r * L.h / all * tried / kept), spin = R() * TAU;
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + .5) / n, a = i * 2.39996 + spin + (R() - .5) * .5, e = Math.sqrt(1 - y * y); let nx = Math.cos(a) * e, ny = y, nz = Math.sin(a) * e, k = .92 + .12 * R(), x = L.x + nx * L.r * k, Y = L.y + ny * L.h * k, z = L.z + nz * L.r * k; if (lum.some(q => q !== L && inside(q, x, Y, z, .86))) continue;
      const out = Math.hypot(nx, nz), edge = Math.hypot(x, z) / T.wide, hang = T.hang && ny < .12 && ny > -.62 && edge > .5 && R() < T.hang, half = size * mix(.82, 1.18, R()) / 2; let l = Math.hypot(nx / L.r, ny / L.h, nz / L.r); nx /= L.r * l; ny /= L.h * l; nz /= L.r * l;
      const value = clamp(.56 * ((Y - low) / high) ** 1.1 + .30 * (ny * .5 + .5) + .10 * edge - .06 + .09 * (R() - .5), 0, 1) * dim, bloom = R() < T.blooms * mix(.45, 1.5, (Y - low) / high), lift = bloom && dim < 1 ? .12 : 0;
      if (hang) { ny = -.12; l = Math.hypot(nx, nz); nx /= l; nz /= l; const h = half * 1.12; Y = Math.max(low + h, Y - half * .5); M.card(x, Y, z, nx, ny, nz, 0, 1, 0, h * .95, h, value - .03, bloom ? ROLE.bloom : ROLE.leaf, bloom ? 4 : 5); continue; }
      Y = Math.max(low + half, Y);          // no leaf hangs lower than `clear`
      let ux = -nx * ny, uy = 1 - ny * ny, uz = -nz * ny; l = Math.hypot(ux, uy, uz); if (l < .05) { ux = Math.cos(a); uy = 0; uz = Math.sin(a); l = 1; } ux /= l; uy /= l; uz /= l; const roll = (R() - .5) * 1.5, c = Math.cos(roll), s = Math.sin(roll), bx = uy * nz - uz * ny, by = uz * nx - ux * nz, bz = ux * ny - uy * nx;
      const w = R() < .5 ? -half : half; M.card(x, Y, z, nx, ny, nz, ux * c + bx * s, uy * c + by * s, uz * c + bz * s, w, half, value + lift, bloom ? ROLE.bloom : ROLE.leaf, (bloom ? 0 : 2) + (R() < .5 ? 1 : 0));
    } }
}
// A dead one: a crooked trunk, boughs like claws, each with three arms and their fingers, and a few rags of leaves that nobody has picked. Same five shapes as makeTree
function makeBare(T) {
  const lum = lumps(T), V = new THREE.Vector3(), ph = T.seed * 1.7, high = T.tall - T.clear, top = T.clear + high * .62, mid = y => { const k = ease(2, T.clear, y) * T.bent * (1 + .5 * y / T.tall); return V.set(k * (Math.sin(y * .62 + ph) + .35 * Math.sin(y * 1.3)), y, k * (Math.cos(y * .55 + ph * 1.3) - .2)).clone(); };
  const wood = (M, sides, rings, bs, br, arms, fingers) => { const R = stream(T.seed + 5), y0 = -.9, len = top - y0, at = t => mid(y0 + len * t ** 1.15);
    tube(M, at, (t, a) => { const y = Math.max(0, y0 + len * t ** 1.15), peak = .5 + .5 * Math.cos((a + y * .3) * 5); return T.trunk * mix(1, .16, ease(0, top, y)) * (1 + .14 * Math.cos((a + y * .3) * 5) + .08 * Math.sin(y * 2.1 + a)) + T.trunk * (1.5 * Math.exp(-y / (T.trunk * .8)) * (.12 + .88 * peak * peak) + .18 * Math.exp(-y / 1.9) * peak); }, sides, rings, len, ROLE.bark, 0, [0, .3]);
    const limb = (a, b, r0, s, n, sag) => { const k = a.clone().lerp(b, .5); k.x += (R() - .5) * 1.8; k.z += (R() - .5) * 1.8; k.y += sag; const c = new THREE.QuadraticBezierCurve3(a, k, b), l = a.distanceTo(b); tube(M, t => c.getPoint(t), t => Math.max(.018, mix(r0, r0 * .16, t ** .8)), s, n, l, ROLE.bark, R(), [0, .3]); return c; };
    lum.forEach((L, i) => { const y = Math.min(top - .6, T.clear * (.66 + .05 * (i % 3)) + (L.y - T.clear) * .62), a = mid(y), out = Math.hypot(L.x, L.z) || 1, e = new THREE.Vector3(L.x / out * T.wide * (.55 + .4 * R()), L.y + 1.2, L.z / out * T.wide * (.55 + .4 * R())), c = limb(a, e, T.trunk * mix(.34, .46, R()), bs, br, -.4 + 1.2 * R());
      for (let q = 0; q < 3; q++) { const t = .42 + .24 * q, p = c.getPoint(t), w = Math.atan2(L.x, L.z) + (q % 2 ? 1 : -1) * (.7 + .5 * R()), l = 1.5 + 1.5 * R(), f = new THREE.Vector3(p.x + Math.sin(w) * l, Math.max(T.clear, p.y + .3 + 1.6 * R()), p.z + Math.cos(w) * l), m = Math.hypot(f.x, f.z); if (m > T.wide) { f.x *= T.wide / m; f.z *= T.wide / m; } if (!arms) { R(); R(); R(); continue; } const d = limb(p, f, T.trunk * .13, 4 - (arms < 2), arms, .3);
        for (let u = 0; u < 2; u++) { const g = d.getPoint(.55 + .4 * u), v = w + (u ? -1 : 1) * (.5 + .7 * R()), n = .7 + .8 * R(); if (fingers) limb(g, new THREE.Vector3(g.x + Math.sin(v) * n, Math.max(T.clear, g.y + (.1 + .9 * R()) * n), g.z + Math.cos(v) * n), .045, 3, 2, .1); else R(); } } }); };
  const W = pile(), C = pile(), F = pile(), X = pile(), D = pile(); wood(W, 13, 12, 6, 6, 3, true); dress(C, T, lum, T.cards, T.leaf, T.seed + 11, .8); wood(F, 6, 6, 3, 3, 1, false); dress(F, { ...T, hang: 0 }, lum, T.cardsFar, T.leaf * 1.2, T.seed + 23, .8); wood(X, 4, 3, 3, 2, 0, false); dress(X, { ...T, hang: 0 }, lum, Math.round(T.cardsFar * .5), T.leaf * 1.7, T.seed + 31, .8); wood(D, 5, 6, 3, 3, 1, false);
  return { wood: W.done(), crown: C.done(), far: F.done(), farther: X.done(), shade: D.done(), tris: { wood: W.tris, crown: C.tris, far: F.tris, farther: X.tris, shade: D.tris } };
}
export function makeTree(T) {
  if (T.bare) return makeBare(T);
  const lum = lumps(T), high = T.tall - T.clear, value = (y, up) => clamp(.46 * (y - T.clear) / high + .20 * (up * .5 + .5) - .10), V = new THREE.Vector3(), R = stream(T.seed + 5), ph = T.seed * 1.7, top = T.clear + high * .28;
  const mid = y => { const k = ease(2, T.clear * .95, y) * T.bent; /* straight up to the height of the camera */ return V.set(k * (Math.sin(y * .52 + ph) + .35 * Math.sin(y * 1.1)), y, k * (Math.cos(y * .47 + ph * 1.3) - .2)).clone(); };
  const wood = (M, sides, rings, bs, br, many, role) => {
    const y0 = -.9, len = top - y0, roots = 5, at = t => mid(y0 + len * t ** 1.25);
    tube(M, at, (t, a) => { const y = Math.max(0, y0 + len * t ** 1.25), twist = a + y * .16, r = T.trunk * mix(1, .50, ease(0, top, y)), peak = .5 + .5 * Math.cos(twist * roots); return r * (1 + .10 * Math.cos(twist * roots) + .05 * Math.cos(a * 3 + y * .9) + .06 * Math.sin(y * 2.1 + a)) + T.trunk * (1.35 * Math.exp(-y / (T.trunk * .8)) * (.12 + .88 * peak * peak) + .16 * Math.exp(-y / 1.9) * peak); }, sides, rings, len, role);
    const order = [...lum].map((L, i) => ({ L, i })).sort((p, q) => p.L.y - q.L.y).slice(0, many);
    for (const { L, i } of order) { const s = clamp(.60 + .30 * (L.y - T.clear) / high + (i % 3) * .05, .5, .95), y = T.clear * s + (top - T.clear) * .35 * s, a = mid(y), e = V.set(L.x * .92, L.y - L.h * .15, L.z * .92).clone(), k = a.clone().lerp(e, .5); k.y = Math.max(mix(a.y, e.y, .5) - .45, a.y + .2); k.x += (R() - .5) * 1.0; k.z += (R() - .5) * 1.0; const c = new THREE.QuadraticBezierCurve3(a, k, e), l = a.distanceTo(e), r0 = T.trunk * mix(.40, .52, R()); tube(M, t => c.getPoint(t), (t, q) => mix(r0, r0 * .14, t ** .8) * (1 + .10 * Math.cos(q * 3 + t * 5)), bs, br, l, role, R(), [.58, 1.2]); }          // they sink into the dark under the leaves
  };
  const W = pile(), C = pile(), F = pile(), X = pile();
  wood(W, 15, 10, 6, 5, Math.min(T.boughs, lum.length), ROLE.bark); for (const L of lum) lump(W, L, .84, lum.length > 12 ? 0 : 1, value);
  dress(C, T, lum, T.cards, T.leaf, T.seed + 11);
  wood(F, 7, 5, 3, 1, 4, ROLE.bark); for (const L of lum) lump(F, L, .90, lum.length > 9 ? 0 : 1, value); dress(F, { ...T, hang: 0 }, lum, T.cardsFar, T.leaf * 1.42, T.seed + 23);
  wood(X, 5, 2, 3, 1, 0, ROLE.bark); for (const L of lum) lump(X, L, .96, 0, value); dress(X, { ...T, hang: 0 }, lum, Math.round(T.cardsFar * .42), T.leaf * 2.1, T.seed + 31);          // and very far
  const D = pile(); wood(D, 6, 5, 3, 1, 4, ROLE.bark); for (const L of lum) lump(D, L, .92, lum.length > 12 ? 0 : 1, () => 0);          // what throws the shadow
  return { wood: W.done(), crown: C.done(), far: F.done(), farther: X.done(), shade: D.done(), tris: { wood: W.tris, crown: C.tris, far: F.tris, farther: X.tris, shade: D.tris } };
}
// ---------- undergrowth: a round bush in the same art, a fern, a rosette of big leaves. All stay under 1.1 m ----------
export function makeBush(B) {
  const M = pile(), lum = lumps({ ...B, clear: -.12 }), value = (y, up) => clamp(.34 * y / B.tall + .16 * (up * .5 + .5) - .06); for (const L of lum) lump(M, L, .82, 0, value); dress(M, { ...B, clear: -.12, hang: 0 }, lum, B.cards, B.leaf, B.seed + 3, .64); return M.done();
}
export function makeFern(B) {          // fronds that rise and bow over. cell 6: left half the fern, right half the big leaf
  const M = pile(), R = stream(B.seed), u0 = 2 / 4 + (B.big ? .5 : 0) / 4, segs = 4;
  for (let i = 0; i < B.fronds; i++) { const ring = i % 2, a = i / B.fronds * TAU + (R() - .5) * .4, l = B.long * mix(.8, 1.12, R()) * (ring ? .8 : 1), bow = mix(.9, 1.35, R()) * (ring ? .75 : 1), c = Math.sin(a), s = Math.cos(a), w = l * (B.big ? .27 : .25), b = M.n; let r = .03, y = -.04, t0 = ring ? 1.35 : 1.1;
    for (let j = 0; j <= segs; j++) { const t = j / segs, up = t0 - bow * t * 1.1; if (j) { r += Math.cos(up) * l / segs; y += Math.sin(up) * l / segs; } const nx = -Math.sin(up) * c, ny = Math.cos(up), nz = -Math.sin(up) * s; for (const e of [-1, 1]) M.put(c * r + s * w * e, Math.min(1.0, y) + (B.big ? .06 : .03) * l, s * r - c * w * e, nx, Math.max(.25, ny), nz, c * .3, 1, s * .3, u0 + (e * .47 + .5) / 8, .5 + (.01 + .98 * t) / 2, 0, 0, clamp(.08 + .46 * t + .1 * (R() - .5)), ROLE.flat); }
    for (let j = 0; j < segs; j++) { const k = b + j * 2; M.tri(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  return M.done();
}
export function makeLitter() { const M = pile(), c = 7; for (let i = 0; i < 4; i++) { const e = i % 2, f = i >> 1; M.put(e - .5, .035, .5 - f, 0, 1, 0, 0, 1, 0, .75 + (.01 + .98 * e) / 4, .5 + (.01 + .98 * f) / 2, 0, 0, .20, ROLE.flat); } M.tri(0, 1, 2, 1, 3, 2); return M.done(); }
