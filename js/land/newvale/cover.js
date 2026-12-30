// THE NEW BELLWAKE VALE, the small things on the ground: a carpet of grass around the hero and the flowers in it, two draws, and the pools of flowers far away. The way of js/land/bloom/cover.js,
// with the same plants (coverNear.js); where something grows comes from js/data/land/newvale/flora.js. Everything is worked out from the spot itself, so it is the same when one comes back.
import * as THREE from 'three';
import { roll } from '../paint.js';
import { SMALL } from '../../data/land/bloomColors.js';
import { CLIFFS as VALECLIFFS } from '../../data/land/newvale/rocks.js';
import { BOULDERS as VALESTONES } from '../../data/land/newvale/things.js';
import { paved as valePaved, flowerAt as valeFlowers, FOOT as VALEFOOT } from '../../data/land/newvale/flora.js';
import { MOUTHS as VALEMOUTHS } from '../../data/land/newvale/shape.js';
import { walled as valeWalled } from './walled.js';
import { cardYaw, fightLow } from '../bloom/cover.js';
import { nearPlant, nearPaint, sheetReady } from '../bloom/coverNear.js';

const CELL = .78, REACH = 34, KINDS = Object.keys(SMALL), ID = Object.fromEntries(KINDS.map((k, i) => [k, i]));
const VALEGRASS = { meadow: [.36, .30, 1], shelf: [.42, .34, 1.1], top: [.40, .42, 1.15], wood: [.44, .40, 1.05], clearing: [.26, .16, .7] };          // how high the lawn is, how much higher in waves, how high its islands of long grass are
// grows = another land's own rules, whatever is missing is Halfstorm's (ISLANDBEAUTY: js/data/land/northland/flora.js). no = circles without plants [x, z, r], sandy(x, z, y, q, e) = what grows on its sand, low and farLow = below this height nothing grows, near and far away
export function createCover({ land, H, root, wide, lift, grows: OWN = null }) {
  const { CLIFFS = VALECLIFFS, BOULDERS = VALESTONES, paved = valePaved, flowerAt = valeFlowers, FOOT = VALEFOOT, MOUTHS = VALEMOUTHS, walled = valeWalled, GRASS = VALEGRASS, sandy = null, low = 1.7, farLow = 4, no: bald = [] } = OWN || {};
  const here = new THREE.Vector3(), [x0, z0, x1, z1] = land.bounds, field = new THREE.Vector4(x0, z0, x1 - x0, z1 - z0), paint = far => nearPaint({ land, veil: null, wide, here, cardYaw, fightLow, far, field, ahead: 0, melt: true });
  const near = paint(false), green = nearPlant(3, 0), bloom = nearPlant(2, 7, true);
  // where nothing grows, worked out once: paths, water, the foot of buildings
  const no = new Uint8Array(H.nx * H.nz), mark = (P, half, open) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], r = half + .8, l2 = (c - a) ** 2 + (d - b) ** 2 || 1; for (let j = Math.max(0, Math.floor((Math.min(b, d) - r - H.z0) / H.step)); j <= Math.min(H.nz - 1, (Math.max(b, d) + r - H.z0) / H.step); j++) for (let q = Math.max(0, Math.floor((Math.min(a, c) - r - H.x0) / H.step)); q <= Math.min(H.nx - 1, (Math.max(a, c) + r - H.x0) / H.step); q++) { const x = H.x0 + q * H.step, z = H.z0 + j * H.step, t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / l2)); if (Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) < half + .1 - open * roll(q, j, 71)) no[j * H.nx + q] = 1; } } };
  for (const r of land.roads) mark(r.pts, r.w / 2, .7); for (const s of land.stream) mark(s.pts, s.w / 2 + .1, .3); for (const b of [land.pond, ...land.basins].filter(Boolean)) mark([b.at, [b.at[0] + .01, b.at[1]]], b.r + .3, 0); for (const s of land.stairs) mark(s.pts, s.w / 2 + .3, 0); for (const [x, z, r] of bald) mark([[x, z], [x + .01, z]], r, .2);
  const bare = (x, z) => no[Math.round((z - H.z0) / H.step) * H.nx + Math.round((x - H.x0) / H.step)] || H.groundAt(x, z) < low || H.clearAt(x, z) < -.9 && H.solidHere?.(x, z);
  const over = new Map(); for (const [x, y, z, , fy, , w, , wide_, step] of CLIFFS) { if (step || fy > y - 1.5 || y < 6) continue; const s = Math.sin(w), c = Math.cos(w); for (let t = .5 - wide_ / 2; t < wide_ / 2 - .5; t += .3) for (let o = -.2; o < .95; o += .3) over.set(Math.floor((x + c * t + s * o) * 2) * 4096 + Math.floor((z - s * t + c * o) * 2), [y + .02, w, o]); }          // the turf of the cliff pieces hangs out over the land: real grass stands on it
  const flat = (x, z, most) => { const y = H.groundAt(x, z); for (const [a, b] of [[.7, 0], [-.7, 0], [0, .7], [0, -.7]]) if (Math.abs(H.groundAt(x + a, z + b) - y) > most) return false; return true; }, stones = new Map(); for (const [x, z, s] of BOULDERS) for (let a = -3; a < 4; a++) for (let b = -3; b < 4; b++) stones.set((Math.floor(x) + a) * 4096 + Math.floor(z) + b, [x, z, s]);
  const memo = new Map(), hidden = (x, z, y) => { const w = walled(x, z, y, H.rocks); return w > 1.5 || w > .3 && !flat(x, z, .28); };
  function grows(i, j) {
    const key = i * 65536 + j; let v = memo.get(key); if (v !== undefined) return v; v = null;
    const x = (i + .05 + .9 * roll(i, j, 1)) * CELL, z = (j + .05 + .9 * roll(i, j, 2)) * CELL, e = roll(i, j, 6), q = roll(i, j, 4), y = H.groundAt(x, z);
    const lip = over.get(Math.floor(x * 2) * 4096 + Math.floor(z * 2)); if (lip && y < lip[0] + .5) { const u = Math.sin(lip[1]), w = Math.cos(lip[1]), o = lip[2]; memo.set(key, v = { x, z, y: lip[0] - Math.max(0, o - .35) * .45, green: e < .62 ? 12 : 14, s: 1.25 + .5 * e, tall: .55 + .35 * roll(i, j, 7), a: lip[1] + (e - .5) * 1.1, l: .95 + .1 * e, f: -1, size: 0, nx: u * Math.min(1, .25 + o), nz: w * Math.min(1, .25 + o) }); return v; }
    if (!bare(x, z) && flat(x, z, 1.1) && !hidden(x, z, y)) {          // no grass on the rock behind the cliffs
      const area = land.paintAt(x, z), sand = area === 'sand', stone = stones.get(Math.floor(x) * 4096 + Math.floor(z)), byStone = stone ? Math.hypot(x - stone[0], z - stone[1]) - stone[2] : 9; if (byStone < -.15) { memo.set(key, null); return null; }
      if (area === 'top' && paved(x, z) && q > .10) { memo.set(key, null); return null; }          // only a few blades come up through the paving
      if (sand && sandy) { const p = sandy(x, z, y, q, e, byStone); if (p) { const K = p.flower && SMALL[p.flower]; v = { x, z, y: y - .05, green: p.green, s: p.s, tall: p.tall, a: (e - .5) * 2, l: .92 + .16 * e, f: K ? ID[p.flower] : -1, size: K ? K.size * (.85 + .25 * e) : 0 }; } memo.set(key, v); return v; }
      if (sand) { const dune = Math.sin(x * .16 + 2 * Math.sin(z * .09)) * Math.sin(z * .19 + 1.7 * Math.sin(x * .07)); if (y > 2.9 && (q < .34 * Math.max(0, dune - .25) * 2 || byStone < .8 && q < .4)) v = { x, z, y: y - .05, green: e < .7 ? 15 : 14, s: .9 + .4 * e, tall: .50 + .30 * e, a: (e - .5) * 2, l: .92 + .16 * e, f: e < .07 ? ID.clover : -1, size: .12 }; memo.set(key, v); return v; }
      { let drop = 0, rise = 0, ox = 0, oz = 0; for (let k = 0; k < 8; k++) { const u = Math.sin(k * .785), w = Math.cos(k * .785), d = y - H.groundAt(x + u * .97, z + w * .97); if (d > .8) { drop++; ox += u; oz += w; } if (d < -.6) rise++; }
        if (drop) { const l = Math.hypot(ox, oz) || 1; if (q < .92) { memo.set(key, v = { x: x + ox / l * .15, z: z + oz / l * .15, y: y - .04, green: e < .7 ? 12 : 14, s: 1.25 + .5 * e, tall: .62 + .3 * roll(i, j, 7), a: Math.atan2(ox, oz) + (e - .5) * .8, l: .96 + .1 * e, f: -1, size: 0, nx: ox / l * .85, nz: oz / l * .85 }); return v; } }          // thick grass hangs out over every edge
        if ((rise || byStone < .7) && q < .95) { v = { x, z, y: y - .06, green: e < .6 ? 12 : e < .85 ? 13 : 14, s: 1.25 + .5 * e, tall: .68 + .4 * roll(i, j, 7), a: (e - .5) * 1.6, l: .92 + .12 * e, f: -1, size: 0, nx: 0, nz: 0 }; if (roll(i, j, 33) < .8 * Math.max(0, Math.sin(x * .41 + 1.3 * Math.sin(z * .23)) * Math.sin(z * .37 + 1))) { const k = FOOT[area] || 'daisy'; Object.assign(v, { green: 13, tall: SMALL[k].tall, s: .95, f: ID[k], size: SMALL[k].size * (.85 + .25 * e) }); } memo.set(key, v); return v; } }          // and stands at every foot
      if (!flat(x, z, .66)) { memo.set(key, null); return null; }
      const far1 = roll(i, j, 55) < .06 ? 5 : 1.2, F = flowerAt(area, x + (roll(i, j, 56) - .5) * 2 * far1, z + (roll(i, j, 57) - .5) * 2 * far1), wave = .5 + .5 * Math.sin(x * .19 + Math.sin(z * .15) * 2) * Math.sin(z * .17 + 1.3), s = .80 + .5 * roll(i, j, 7), l = .92 + .16 * roll(i, j, 9), a = (roll(i, j, 8) - .5) * 1.5, [lawn, more, long] = GRASS[area] || GRASS.meadow;
      if (F && q < F.k * .9) { const K = SMALL[F.id]; v = { x, z, y: y - .05, green: 13, s: s * .94, tall: K.tall, a, l, f: ID[F.id], size: K.size * (.9 + .25 * e) }; }
      else if (q < .74 + .26 * wave) { const isle = Math.sin(x * .115 + 2 * Math.sin(z * .071)) * Math.sin(z * .135 + 1.7 * Math.sin(x * .052)) + .12 * (e - .5), tall = isle > .52, rim = isle > .40; v = { x, z, y: y - .05, green: tall ? (e < .75 ? 14 : 12) : rim ? 12 : e < .94 ? 12 : 13, s: s * (tall ? 1.30 : 1.05), tall: tall ? (.95 + .45 * wave) * long : rim ? .70 * long : lawn + more * wave, a, l: tall ? l * 1.10 : l, f: -1, size: 0 }; }          // calm lawn with islands of tall grass
    }
    if (memo.size > 90000) memo.clear(); memo.set(key, v); return v;
  }
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3(), nor = new THREE.Vector3(), lie = new THREE.Quaternion();
  const tilt = v => { const e = .8, a = (H.groundAt(v.x - e, v.z) - H.groundAt(v.x + e, v.z)) / (2 * e), b = (H.groundAt(v.x, v.z - e) - H.groundAt(v.x, v.z + e)) / (2 * e); v.nx = a * .85; v.nz = b * .85; };          // plants on a slope lean with it
  const set = (o, what, n, v) => { if (v.nx === undefined) tilt(v); o.setMatrixAt(n, M.compose(p.set(v.x, v.y, v.z), lie.setFromUnitVectors(up, nor.set(v.nx, 1, v.nz).normalize()).multiply(q.setFromAxisAngle(up, v.a)), s.set(v.s, v.s * v.tall, v.s))); what.setXYZW(n, v.green, v.l, v.f, v.size); };
  // SPEED (Dec 29): the lawn lies in squares of PATCH x PATCH cells. A square is worked out a few plants a picture before he gets there, goes to the graphics card once, and is only drawn when the camera sees it.
  // Before, all 7,600 plants were laid out and sent again (up to 1.5 MB) every 3 meters he ran: a hiccup two or three times a second, and what stood behind the camera was drawn too
  const PATCH = 20, SIDE = PATCH * CELL, HALF = SIDE / 2, AHEAD = REACH + SIDE, patches = new Map(), spare = [], view = new THREE.Frustum(), PV = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), HALF * 1.42 + 2); let open_ = false;
  const mesh = (src, name) => { const g = new THREE.BufferGeometry(), what = new THREE.InstancedBufferAttribute(new Float32Array(PATCH * PATCH * 4), 4); g.setIndex(src.index); for (const a in src.attributes) g.setAttribute(a, src.attributes[a]); g.setAttribute('what', what); const o = new THREE.InstancedMesh(g, near, PATCH * PATCH); o.frustumCulled = false; o.receiveShadow = true; o.count = 0; o.visible = false; o.matrixAutoUpdate = false; o.userData.painted = true; o.name = name; root.add(o); return { o, what, n: 0 }; };
  // how far a square is from him, at its nearest spot
  const gap = (c, x, z) => { const dx = Math.max(0, Math.abs(c.x - x) - HALF), dz = Math.max(0, Math.abs(c.z - z) - HALF); return Math.sqrt(dx * dx + dz * dz); };
  function grow(c, most) { for (; c.at < PATCH * PATCH && most > 0; c.at++, most--) { const v = grows(c.i * PATCH + c.at % PATCH, c.j * PATCH + (c.at / PATCH | 0)); if (!v) continue; const L = v.f < 0 ? c.grass : c.blooms; set(L.o, L.what, L.n++, v); if (v.y < c.lo) c.lo = v.y; if (v.y > c.hi) c.hi = v.y; }
    if (c.at < PATCH * PATCH || c.done) return most; c.done = true; for (const L of [c.grass, c.blooms]) { L.o.count = L.n; if (!L.n) continue; for (const [a, w] of [[L.o.instanceMatrix, 16], [L.what, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, L.n * w); a.needsUpdate = true; } } return most; }
  function update(dt, t, hero) {
    const under = lift.hero.under && H.groundAt(hero.x, hero.z) > lift.heroY + 2; open_ = !under || MOUTHS.some(m => Math.hypot(m.at[0] - hero.x, m.at[1] - hero.z) < REACH + 14);          // in a cave there is nothing to draw, except near its mouth: what grows outside is there before he looks out, not when he steps out (the owner, Dec 27)
    here.set(hero.x, 0, hero.z); if (!open_) return;
    for (const [k, c] of patches) if (gap(c, hero.x, hero.z) > AHEAD + 6) { patches.delete(k); c.grass.o.visible = c.blooms.o.visible = false; spare.push(c); }
    const i0 = Math.floor((hero.x - AHEAD) / SIDE), i1 = Math.floor((hero.x + AHEAD) / SIDE), j0 = Math.floor((hero.z - AHEAD) / SIDE), j1 = Math.floor((hero.z + AHEAD) / SIDE); let next = null, best = 1e9;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = i * 4096 + j; let c = patches.get(k);
      if (!c) { const x = (i + .5) * SIDE, z = (j + .5) * SIDE, dx = Math.max(0, Math.abs(x - hero.x) - HALF), dz = Math.max(0, Math.abs(z - hero.z) - HALF); if (dx * dx + dz * dz > AHEAD * AHEAD) continue; c = spare.pop() || { grass: mesh(green, 'grass'), blooms: mesh(bloom, 'blooms') }; c.i = i; c.j = j; c.x = x; c.z = z; c.at = 0; c.lo = 1e9; c.hi = -1e9; c.done = false; c.grass.n = c.blooms.n = 0; patches.set(k, c); }
      if (c.done) continue; const d = gap(c, hero.x, hero.z); if (d < REACH) grow(c, 1e9); else if (d < best) { best = d; next = c; } }
    if (next) grow(next, 45);          // at a run he needs about 20 a picture
  }
  function show(cam) {
    cam.updateMatrixWorld(); view.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (const c of patches.values()) { let on = open_ && c.done && gap(c, here.x, here.z) < REACH; if (on) { ball.center.set(c.x, (c.lo + c.hi) / 2 - lift.base, c.z); ball.radius = HALF * 1.42 + 2 + (c.hi - c.lo) / 2; on = view.intersectsSphere(ball); } c.grass.o.visible = on && c.grass.n > 0; c.blooms.o.visible = on && c.blooms.n > 0; }
  }
  // ---------- the pools far away: bigger clumps, in place from the start, one draw per square. They hand over to the real ones near the hero ----------
  const far = paint(true), STEP = 2.0, squares = new Map(), G = nearPlant(1, 12), fields = [];
  for (let j = Math.ceil(z0 / STEP); j < z1 / STEP; j++) for (let i = Math.ceil(x0 / STEP); i < x1 / STEP; i++) { const x = (i + .8 * roll(i, j, 81)) * STEP, z = (j + .8 * roll(i, j, 82)) * STEP; if (H.groundAt(x, z) < farLow) continue; const F = flowerAt(land.paintAt(x, z), x, z); if (!F || F.k < .45 || bare(x, z) || !flat(x, z, .66)) continue; const key = Math.floor(x / 50) + ',' + Math.floor(z / 50), K = SMALL[F.id]; if (!squares.has(key)) squares.set(key, []); squares.get(key).push({ x, z, y: H.groundAt(x, z) - .08, green: 13, s: 2.25 + .6 * roll(i, j, 83), tall: .42 * K.tall, a: (roll(i, j, 84) - .5) * 1.4, l: .94 + .14 * roll(i, j, 85), f: ID[F.id], size: K.size * 2.65 }); }
  for (const list of squares.values()) { const g = G.clone(), w = new THREE.InstancedBufferAttribute(new Float32Array(list.length * 4), 4), o = new THREE.InstancedMesh(g, far, list.length); g.setAttribute('what', w); list.forEach((v, n) => set(o, w, n, v)); o.computeBoundingSphere(); o.boundingSphere.radius += 2; o.userData.painted = true; o.matrixAutoUpdate = false; o.name = 'fields'; root.add(o); fields.push(o); }
  // SPEED: one plant for the loading screen (js/game/warmFight.js). Where a hero starts between houses no lawn stands near him, and its paint was built when he walked out
  const warm = () => { const c = mesh(green, 'grass'); c.o.removeFromParent(); c.o.count = 1; c.o.visible = true; c.o.matrixAutoUpdate = true; c.o.setMatrixAt(0, new THREE.Matrix4()); return [c.o]; };
  return { update, warm, ready: sheetReady, frame(cam) { show(cam); for (const o of fields) { const c = o.boundingSphere.center; o.visible = !o.userData.behind && Math.hypot(c.x - cam.position.x, c.z - cam.position.z) < 230; } }, big: () => fields };
}
