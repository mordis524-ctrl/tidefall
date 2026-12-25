// THE FREE VINES BETWEEN THE GALLERY AND THE WHEEL. Real ropes: they hang, swing, and in the waking film they are pulled straight, get thin and pale,
// lose one strand after the other and tear. What is left hangs from the rail for good. Everything here is in the mill's own meters (before `size`).
// Where their ends are: `ropes` in mill.json (made by tools/atelier/bloomland/mill/mill.py). Numbers and times: ROPES and WAKE in js/data/land/bloomMill.js.
import * as THREE from 'three';
import { ROPES as R } from '../../data/land/bloomMill.js';

const S = Math.sin, C = Math.cos, TAU = Math.PI * 2, sat = v => Math.min(1, Math.max(0, v)), ease = k => k * k * (3 - 2 * k);
const NODES = 34, MOST = 84, STRANDS = 3, STEP = 1 / 60;
export function createRopes(info, materials, stream) {
  const root = new THREE.Group(); root.name = 'mill:ropes'; const r = stream(41), col = n => new THREE.Color(n), v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const bark = R.bark.map(col), leafA = R.leaf[0].map(col), leafB = R.leaf[1].map(col), pale = col(R.pale), core = R.core.map(col), petal = [col('#ffd2dc'), col('#fffdf6')], gold = [col('#f0a020'), col('#ffe070')];
  // a place on the wheel, seen from the foot of the mill
  const onWheel = (k, d, angle, out) => { const a = k / 8 * TAU + angle, x = S(a) * d, y = C(a) * d, z = R.front, c = C(info.tilt), s = S(info.tilt); return out.set(info.hub[0] + x, info.hub[1] + y * c + z * s, info.hub[2] - y * s + z * c); };
  // ---------- the shape: strands as rings, leaves as small bent sheets that ride on a ring ----------
  function shape(rope) {
    const RINGS = rope.R, SIDES = rope.S;
    const pos = [], idx = [], ring = [], kind = [], color = [], loc = [], nor = [];
    const add = (i, k, c, l, n) => { ring.push(i); kind.push(k); color.push(c.r, c.g, c.b); loc.push(...l); nor.push(...n); pos.push(0, 0, 0); return ring.length - 1; };
    for (let s = 0; s < STRANDS; s++) { const o = ring.length, rb = rope.rb[s]; for (let i = 0; i < RINGS; i++) for (let j = 0; j < SIDES; j++) { const t = i / (RINGS - 1), a = j / SIDES * TAU, out = .5 + .5 * S(a + s / STRANDS * TAU + t * rope.rest * R.twist), g = Math.min(bark.length - 1.001, (.12 + .75 * t + .10 * s) * (bark.length - 1)), c = bark[g | 0].clone().lerp(bark[(g | 0) + 1], g % 1).multiplyScalar((.90 + .30 * Math.max(0, out - .6) + .07 * S(a * 3 + i * .35)) * (.40 + .60 * Math.min(1, out * 1.5))); add(i, s, c, [0, C(a), S(a)], [0, C(a), S(a)]); }
      for (let i = 0; i < RINGS - 1; i++) if (i !== rb) for (let j = 0; j < SIDES; j++) { const a = o + i * SIDES + j, b = o + i * SIDES + (j + 1) % SIDES; idx.push(a, b + SIDES, b, a, a + SIDES, b + SIDES); } }
    let stems = idx.length; const gapA = Math.round(rope.tear * (RINGS - 1)), lined = idx.filter((_, i) => { const t = i - i % 3; return Math.abs(ring[idx[t]] - gapA) > 9; });      // no ink line where it tears, on thin ends it turns into scribble
    // a thin tube that rides on ring `at`: tendrils (kind 9), and the fibers of the torn ends (kind 8, they grow while it tears)
    const thread = (at, k0, way, thick, c0, c1, M = 9, n = 5) => { const o = ring.length, t0 = v3(), t1 = v3(), t2 = v3(); for (let i = 0; i <= M; i++) { const k = i / M, c = way(k); t0.subVectors(way(k + .02), way(k - .02)).normalize(); t1.set(.3, .2, .9).addScaledVector(t0, -(t0.x * .3 + t0.y * .2 + t0.z * .9)).normalize(); t2.crossVectors(t0, t1); const w = thick * (1 - k) ** .6 + .004; for (let j = 0; j < n; j++) { const a = j / n * TAU, n0 = t1.clone().multiplyScalar(C(a)).addScaledVector(t2, S(a)); add(at, k0, c0.clone().lerp(c1, Math.min(1, k * 1.6)), c.clone().addScaledVector(n0, w).toArray(), n0.toArray()); } }
      for (let i = 0; i < M; i++) for (let j = 0; j < n; j++) { const a = o + i * n + j, b = o + i * n + (j + 1) % n; idx.push(a, b + n, b, a, a + n, b + n); } };
    for (const up of [0, 1]) for (let f = 0; f < R.fibers; f++) { const a0 = f * 2.4 + up, d0 = Math.sqrt((f + .5) / R.fibers) * .55, L = (.35 + 1.15 * r() * r()) * rope.r * 6, bend = (r() - .3) * 1.1, droop = .5 * r(); thread(up ? gapA + 1 : gapA, 8, k => v3((up ? -1 : 1) * (L * k - 2.4 * rope.r), C(a0 + k * bend) * rope.r * (d0 + .9 * k * k * (.4 + droop)), S(a0 + k * bend) * rope.r * (d0 + .9 * k * k * (.4 + droop))), rope.r * (.12 + .10 * r()), bark[3], core[f % 2]); }
    for (let i = 0; i < rope.rest * .35; i++) { const at = Math.round(3 + r() * (RINGS - 7)), a0 = r() * TAU, L = .35 + .4 * r(), way = r() < .5 ? 1 : -1; if (Math.abs(at - gapA) > 8) thread(at, 9, k => { const q = k * k * 8, h = rope.r + L * k * (1 - .35 * k); return v3(S(q) * way * L * .3, C(a0) * h, S(a0) * h + (1 - C(q)) * L * .25); }, .048, bark[3], bark[4], 13, 5); }
    // sheet: from b along d, facing n, all in the ring's axes (0 along the vine, 1 and 2 across)
    const sheet = (i, b, d, n, wide, c0, c1, rows, cols, curl, heart, full, tip) => { const w = d.clone().cross(n).normalize().multiplyScalar(d.length() * wide), up = w.clone().cross(d).normalize(), L = d.length(), o = ring.length, p = v3(), c = col('#fff'); for (let y = 0; y <= rows; y++) { const t = y / rows, k = y < rows ? S(Math.PI * Math.min(1, .10 + .90 * t ** full)) ** .8 : tip; for (let x = 0; x <= cols; x++) { const u = cols === 4 ? [-1, -.82, 0, .82, 1][x] : x / cols * 2 - 1; p.copy(b).addScaledVector(d, t - heart * Math.abs(u) ** 1.6 * (1 - t) ** 2).addScaledVector(w, u * k).addScaledVector(up, L * (.22 * Math.abs(u) * k - curl * t * t)); c.copy(c0).lerp(c1, .15 + .75 * t + .3 * Math.max(0, 1 - Math.abs(u) * 3)).multiplyScalar(Math.abs(u) > .95 || (cols === 4 && y === rows) ? (cols === 4 ? .46 : .8) : 1); const q = up.clone().multiplyScalar(.55).addScaledVector(d, .1 / L); add(i, 9, c, p.toArray(), q.toArray()); } }
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const a = o + y * (cols + 1) + x; idx.push(a, a + 1, a + cols + 2, a, a + cols + 2, a + cols + 1); } };
    const n = Math.round(rope.rest * R.leaves); let turn = r() * TAU;
    for (let i = 0; i < n; i++) {
      const at = Math.round(2 + (i + .3 + .5 * r()) / n * (RINGS - 5)); turn += 2.4; const a = turn + (r() - .5) * .8, out = v3(0, C(a), S(a)), big = r() < .6; if (rope.main && Math.abs(at / RINGS - rope.tear) < .07) continue;
      const L = (big ? .42 + .22 * r() : .24 + .14 * r()), d = out.clone().multiplyScalar(.75).add(v3((r() - .5) * 1.1, 0, 0)).normalize().multiplyScalar(L), f = v3(-.35 + .5 * r(), S(a) * .4, .8).normalize(); sheet(at, out.clone().multiplyScalar(rope.r), d, f, .44 + .08 * r(), leafA[r() * leafA.length | 0], leafB[r() * leafB.length | 0], big ? 5 : 3, big ? 4 : 2, .14 + .2 * r(), .20, .62, .03);
      if (r() < R.blooms) { const c = out.clone().multiplyScalar(rope.r + .06).add(v3(0, 0, .10)), ax = v3(0, S(a) * .4, .9).normalize(), x = ax.clone().cross(v3(1, .2, 0)).normalize(), y = ax.clone().cross(x), z = .30 + .1 * r(); for (let k = 0; k < 6; k++) { const q = k / 6 * TAU, e = x.clone().multiplyScalar(C(q)).addScaledVector(y, S(q)); sheet(at, c.clone().addScaledVector(e, z * .1), e.clone().multiplyScalar(z).addScaledVector(ax, z * .22), ax.clone().addScaledVector(e, -.25), .46, petal[0], petal[1], 4, 2, .3, -.14, .92, .42); if (k < 5) sheet(at, c.clone().addScaledVector(ax, z * .06), e.clone().multiplyScalar(z * .24).addScaledVector(ax, z * .26), ax.clone().sub(e), .5, gold[0], gold[1], 2, 1, -.1, 0, .62, .03); } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor.slice(), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.Float32BufferAttribute(color.slice(), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(ring.length * 2), 2)); g.setAttribute('uv1', new THREE.Float32BufferAttribute(new Float32Array(ring.length * 2), 2)); g.setIndex(idx);
    const line = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'uv1']) line.setAttribute(k, g.attributes[k]); line.setIndex(lined); const m = new THREE.Mesh(g, materials.paint), edge = new THREE.Mesh(line, materials.ink); edge.frustumCulled = false; edge.raycast = () => {}; edge.userData.ol = edge.userData.painted = true; m.add(edge); m.customDepthMaterial = materials.shade; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.painted = true; m.name = 'mill:rope'; root.add(m); return { m, g, ring: Uint8Array.from(ring), kind: Uint8Array.from(kind), color: Float32Array.from(color), loc: Float32Array.from(loc), nor: Float32Array.from(nor) };
  }
  const a = v3(), b = v3(), T = v3(), N = v3(), B = v3(), P = v3(), Z = v3(0, 0, 1);
  const ropes = info.ropes.map((q, i) => {
    const A = v3(...q.a), e = onWheel(q.k, q.d, R.sleeps, v3()), rest = A.distanceTo(e) * R.slack[i], n = Array.from({ length: NODES }, (_, j) => { const t = j / (NODES - 1), p = A.clone().lerp(e, t); p.y -= S(t * Math.PI) * .3; return { p, o: p.clone() }; });
    const o = { ...q, i, main: !i, A, e, rest, n, r: R.thick[i], tear: R.tear[i], torn: false, loose: false, open: [0, 0, 0], cut: [false, false, false], len: new Float32Array(NODES).fill(1), t: r() * 9 }; o.nb = Math.round(o.tear * (NODES - 1)); o.at = [o.tear - .045, o.tear + .04, o.tear]; o.burst = 0; o.R = i ? 46 : MOST; o.S = i ? 5 : 8; o.rb = o.at.map(t => Math.round(t * (o.R - 1))); o.shape = shape(o); o.strain = 0; return o;
  });
  // ---------- one small step of the ropes: every knot keeps its speed, then the pieces between the knots are put right again ----------
  function step(o, angle, h) {
    o.t += h; const seg = o.rest / (NODES - 1), n = o.n, last = NODES - 1; onWheel(o.k, o.d, angle, o.e);
    for (let i = 1; i < NODES; i++) { if (i === last && !o.loose) break; const q = n[i], w = R.wind * (.6 + .4 * S(o.t * .7 + o.i)), vx = (q.p.x - q.o.x) * .988, vy = (q.p.y - q.o.y) * .988, vz = (q.p.z - q.o.z) * .988; q.o.copy(q.p); q.p.x += vx + w * S(o.t * 1.5 + i * .16 + o.i) * h * h; q.p.y += vy - 7.6 * h * h; q.p.z += vz + w * S(o.t * 1.1 + i * .22) * h * h; }
    n[0].p.copy(o.A); if (!o.loose) { n[last].o.copy(n[last].p); n[last].p.copy(o.e); }
    for (let it = 0; it < 16; it++) for (let i = 0; i < last; i++) { if (o.torn && i === o.nb) continue; const p = n[i].p, q = n[i + 1].p, dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, wa = i ? 1 : 0, wb = i + 1 === last && !o.loose ? 0 : 1; if (!(wa + wb)) continue; const k = (d - seg) / d / (wa + wb); p.x += dx * k * wa; p.y += dy * k * wa; p.z += dz * k * wa; q.x -= dx * k * wb; q.y -= dy * k * wb; q.z -= dz * k * wb; }
    for (let i = 0; i < last; i++) o.len[i] = n[i].p.distanceTo(n[i + 1].p) / seg; for (let s = 0; s < STRANDS; s++) if (o.cut[s]) o.open[s] = Math.min(1, o.open[s] + h * 3.2); { const goal = o.torn ? 1 : o.cut[0] ? (o.cut[1] ? .62 : .4) : 0; o.burst += Math.sign(goal - o.burst) * Math.min(Math.abs(goal - o.burst), h * 6); }
  }
  // a point on the curve through the knots, x = 0 .. NODES-1. After the tear each half is a curve of its own
  function along(o, x, out, tan) { const lo = o.torn && x > o.nb + .5 ? o.nb + 1 : 0, hi = o.torn && x <= o.nb + .5 ? o.nb : NODES - 1; x = Math.min(hi, Math.max(lo, x)); const i = Math.min(hi - 1, x | 0), t = x - i, n = o.n, p0 = n[Math.max(lo, i - 1)].p, p1 = n[i].p, p2 = n[i + 1].p, p3 = n[Math.min(hi, i + 2)].p, t2 = t * t, t3 = t2 * t, f = k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3), g = k => p2[k] - p0[k] + 2 * t * (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) + 3 * t2 * (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]); out.set(f('x'), f('y'), f('z')); tan.set(g('x'), g('y'), g('z')).normalize(); return i; }
  const F = Array.from({ length: STRANDS + 1 }, () => new Float32Array(MOST * 13));      // for every ring: middle, three axes, thickness
  function draw(o) {
    const RINGS = o.R;
    const { g, ring, kind, color, loc, nor } = o.shape, X = g.attributes.position.array, Y = g.attributes.normal.array, K = g.attributes.color.array, last = NODES - 1;
    for (let s = 0; s <= STRANDS; s++) for (let i = 0; i < RINGS; i++) {
      const free = s === STRANDS, tb = free ? o.tear : o.at[s], rb = free ? Math.round(tb * (RINGS - 1)) : o.rb[s], low = i <= rb, open = ease(free ? Math.min(...o.open) : o.open[s]); let u = low ? i / rb * tb : tb + (i - rb - 1) / (RINGS - 2 - rb) * (1 - tb); const near = low ? (rb - i) / RINGS : (i - rb - 1) / RINGS;
      if (o.torn) u = low ? u / tb * (o.nb / last) : (o.nb + 1) / last + (u - tb) / (1 - tb) * (1 - (o.nb + 1) / last);
      if (open) u = low ? u * (1 - .055 * open * (1 + s * .5)) : 1 - (1 - u) * (1 - .055 * open * (1 + s * .5));
      const j = along(o, u * last, P, T); N.copy(Z).addScaledVector(T, -Z.dot(T)); if (N.lengthSq() < 1e-4) N.set(1, 0, 0).addScaledVector(T, -T.x); N.normalize(); B.crossVectors(T, N);
      const L = o.len[Math.min(j, last - 1)], pull = o.torn ? 0 : o.strain, neck = Math.exp(-((u - o.tear) ** 2) / .009), thin = Math.min(1.1, Math.max(.42, L ** -2.1)) * (1 - .58 * pull * neck), ends = .35 + .65 * Math.sqrt(sat(Math.min(u, 1 - u) / .035)), knob = 1 + .16 * Math.max(0, S(u * o.rest * 2.1 + o.i)) ** 6, R0 = o.r * (1 - .25 * u) * thin, f = F[s], k = i * 13;
      if (!free) { const ph = s / STRANDS * TAU + u * o.rest * R.twist, q = sat(1 - near / .15) * open, wide = R0 * .52 * (1 + .6 * q) + q * q * R.fray, a0 = ph + q * q * 2.4; P.addScaledVector(N, C(a0) * wide).addScaledVector(B, S(a0) * wide); }
      const tip = !free && open ? sat(near / .11) ** .7 : 1; f[k] = P.x; f[k + 1] = P.y; f[k + 2] = P.z; f[k + 3] = T.x; f[k + 4] = T.y; f[k + 5] = T.z; f[k + 6] = N.x; f[k + 7] = N.y; f[k + 8] = N.z; f[k + 9] = B.x; f[k + 10] = B.y; f[k + 11] = B.z; f[k + 12] = free ? 1 : R0 * knob * ends * [.76, .66, .54][s] * (1 - open + open * tip);
    }
    for (let v = 0; v < ring.length; v++) {
      const s = Math.min(STRANDS, kind[v]), f = F[s], k = ring[v] * 13, h = kind[v] === 8 ? o.burst : f[k + 12], q = v * 3, tight = kind[v] === 9 ? 1 - .5 * o.strain * (o.torn ? .3 : 1) : 1, l1 = loc[q + 1] * h * tight, l2 = loc[q + 2] * h * tight, l0 = loc[q] * h + (1 - tight) * 1.5 * Math.hypot(l1, l2), n0 = nor[q], n1 = nor[q + 1], n2 = nor[q + 2];
      // leaves know up and down: their second axis is turned toward the ground a little by weight, stems are round and don't care
      for (let c = 0; c < 3; c++) { X[q + c] = f[k + c] + f[k + 3 + c] * l0 + f[k + 9 + c] * l1 + f[k + 6 + c] * l2; Y[q + c] = f[k + 3 + c] * n0 + f[k + 9 + c] * n1 + f[k + 6 + c] * n2; } if (kind[v] === 9) { X[q + 1] -= Math.hypot(l1, l2) * .35; Y[q + 1] += .45; }
      if (o.pulled || o.strain) { const u = ring[v] / (RINGS - 1), w = s === STRANDS ? 0 : sat(o.strain * .36 + o.strain * .95 * Math.exp(-((u - o.tear) ** 2) / .014)) * .85; K[q] = color[q] + (pale.r - color[q]) * w; K[q + 1] = color[q + 1] + (pale.g - color[q + 1]) * w; K[q + 2] = color[q + 2] + (pale.b - color[q + 2]) * w; }
    }
    if (o.pulled || o.strain) { g.attributes.color.needsUpdate = true; o.pulled = true; } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }
  let left = 0, beat = 0, angle = R.sleeps;
  const api = {
    root, ropes,
    // where rope i is weakest, in the mill's meters
    weak(i, out = v3()) { along(ropes[i], ropes[i].tear * (NODES - 1), out, T); return out; },
    pop(i, s) { ropes[i].cut[s] = true; },                                          // one strand gives way
    tear(i) { const o = ropes[i]; if (o.torn) return; o.torn = true; o.cut = [true, true, true]; o.open = o.open.map(v => Math.max(v, .75)); o.burst = Math.max(o.burst, .8); const p = o.n[o.nb].p, q = o.n[o.nb + 1].p; b.subVectors(q, p).normalize(); for (let j = 0; j < NODES; j++) { const w = Math.exp(-((j - o.nb) ** 2) / 40) * R.whip * STEP, d = j <= o.nb ? 1 : -1; o.n[j].o.addScaledVector(b, d * w); o.n[j].o.y -= w * .5; } },
    drop() { for (const o of ropes) o.loose = true; },                                 // the half on the wheel lets go and falls
    // strain 0..1 = how much they are pulled, only for the looks
    update(dt, at, strain = 0, close = true) { angle = at; if (!close) return; left = Math.min(.1, left + dt); let k = 0; while (left >= STEP) { left -= STEP; for (const o of ropes) step(o, angle, STEP); k++; } if (!k) return; for (const o of ropes) { o.strain += ((o.torn ? 0 : strain * (o.i === 3 ? .4 : 1)) - o.strain) * Math.min(1, dt * (o.torn ? 1.2 : 9)); } if (strain || (beat = !beat)) for (const o of ropes) draw(o); },
    settle(torn) { for (const o of ropes) { if (torn) { o.torn = o.loose = true; o.cut = [true, true, true]; o.open = [1, 1, 1]; o.burst = 1; for (let j = 0; j < NODES; j++) { const q = o.n[j]; if (j > o.nb) q.p.set(o.A.x, -40 - j * .1, o.A.z); else q.p.set(o.A.x + .02 * j, o.A.y - j * o.rest / (NODES - 1), o.A.z + .02 * j); q.o.copy(q.p); } } for (let i = 0; i < 240; i++) step(o, angle, STEP); draw(o); } },
  };
  api.settle(false); return api;
}
