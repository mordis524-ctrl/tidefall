// WHAT THE FLOWER HILLS' CREATURES SEND INTO THE AIR: dandelion seeds with small umbrellas (one instanced mesh for all of them).
// It also keeps one of every warning, ring and flying bit alive far under the ground, so the graphics card has everything ready
// before the first fight (see "Hiccups" in AGENTS.md).
import * as T from 'three';
import { NEW } from '../../data/newLooks.js';
const MOST = 170, S = Math.sin, C = Math.cos;
function seedShape() {                                                       // a stalk and an umbrella of seven rays, in its own colors
  const pos = [], col = [], put = (p, c) => { pos.push(...p); col.push(...c); }, GOLD = [.95, .55, .16], WHITE = [1, .93, .74], SHADE = [.80, .72, .92], N = 7;
  for (const [a, b] of [[.014, 0], [0, .014]]) { put([-a, 0, -b], GOLD); put([a, 0, b], GOLD); put([0, .30, 0], WHITE); }
  for (let i = 0; i < N; i++) { const a = i / N * 6.283, d = 3.1416 / N; put([0, .28, 0], WHITE); put([S(a - d) * .07, .31, C(a - d) * .07], SHADE); put([S(a) * .20, .36, C(a) * .20], WHITE); put([0, .28, 0], WHITE); put([S(a) * .20, .36, C(a) * .20], WHITE); put([S(a + d) * .07, .31, C(a + d) * .07], SHADE); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
}
// NEARFOES: from close by those seven rays are a paper star. The same seed out of the picture of the near bodies: hairs seen from above on a shallow cone, and the whole seed from the side on two crossed cards
function softSeed() {
  const pos = [], uv = [], put = (p, u, v) => { pos.push(...p); uv.push(u / 1024, v / 1024); }, quad = (a, b, c, d, x, y, w, h) => { put(a, x, y + h); put(b, x + w, y + h); put(c, x + w, y); put(a, x, y + h); put(c, x + w, y); put(d, x, y); };
  for (const [a, b] of [[.15, 0], [0, .15]]) quad([-a, -.02, -b], [a, -.02, b], [a, .40, b], [-a, .40, -b], 770, 520, 124, 246);
  for (let i = 0; i < 4; i++) { const a = i * 1.5708, b = a + 1.5708, r = .27, U = t => [896 + 126 * S(t) * 1.4142, 384 + 126 * C(t) * 1.4142]; put([0, .27, 0], 896, 384); put([S(a) * r, .37, C(a) * r], ...U(a + .7854)); put([S(b) * r, .37, C(b) * r], ...U(b + .7854)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return g;
}
const softPaint = () => { const map = new T.TextureLoader().load(new URL('../../../assets/models/blender/bloomland/bloom_near.webp', import.meta.url).href); map.flipY = false; map.colorSpace = T.SRGBColorSpace; return new T.MeshBasicMaterial({ map, color: '#e4d8c6', side: T.DoubleSide, transparent: true, depthWrite: false, toneMapped: false }); };
export function bloomTools(W) {
  const mesh = new T.InstancedMesh(NEW.nearFoes ? softSeed() : seedShape(), NEW.nearFoes ? softPaint() : new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false, ...(NEW.openCamera ? { transparent: true, depthWrite: false } : {}) /* OPENCAM: this sort of thing is raised by the ground under each seed; the other sort by the ground at the middle of the map, so the seeds flew high in the sky (js/land/lift.js) */ }), MOST), list = [], o = new T.Object3D(); o.rotation.order = 'YXZ';
  mesh.frustumCulled = false; mesh.castShadow = false; mesh.userData.painted = mesh.userData.noOutline = true; W.scene.add(mesh); const DEEP = -70;
  const add = s => { if (list.length < MOST - 1) list.push({ t: 0, turn: Math.random() * 6.28, spin: 1 + Math.random() * 3, size: .9 + Math.random() * .5, ...s }); };
  W.seeds = {
    // everything at once, all the way around: the front reaches R after `sec`, then the wind takes them up
    ring(x, z, R, sec, n = 34, y = 1.05) { for (let i = 0; i < n; i++) add({ x, z, y: y + (Math.random() - .5) * .5, a: (i + Math.random() * .6) / n * 6.283, R: R * (.93 + Math.random() * .1), sec, life: sec + (NEW.openCamera ? .22 + Math.random() * .2 : .7 + Math.random() * .7)/* OPENCAM: they rose right into the lens */, size: (NEW.openCamera ? .65 : .9) + Math.random() * .5, ring: true }); },
    // a few that come loose
    puff(x, y, z, n = 5, speed = 1.2) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283; add({ x, y, z, a, vx: S(a) * speed * Math.random(), vz: C(a) * speed * Math.random(), vy: .5 + Math.random(), life: 1.2 + Math.random() }); } },
    get list() { return list; },
  };
  function keep() {
    for (const m of [W.marks.add({ shape: 'circle', x: W.P.x, z: W.P.z, r: 1, wind: 1e9 })]) { m.mesh.position.y = DEEP; m.mesh.frustumCulled = false; m.hidden = true; m.x = m.z = 1e6; }
    W.shocks.add(W.P.x, W.P.z, .1, .1, 1e9, '#ffffff', .01); for (const k of ['chip', 'leaf', 'dust', 'wisp']) W.bits.spray(k, W.P.x, DEEP, W.P.z, 1, ['#ffffff'], { speed: 0, up: 0, size: .01, life: 1e9, pull: 0 });
  }
  keep();
  return {
    update(dt) {
      let n = 1; o.position.set(W.P.x, DEEP, W.P.z); o.rotation.set(0, 0, 0); o.scale.setScalar(.01); o.updateMatrix(); mesh.setMatrixAt(0, o.matrix);
      for (let i = list.length - 1; i >= 0; i--) {
        const s = list[i]; s.t += dt; if (s.t > s.life) { list[i] = list.at(-1); list.pop(); continue; }
        if (s.ring) { const k = s.t / s.sec, r = k < 1 ? .5 + (s.R - .5) * k : s.R + (1 - Math.exp(-(k - 1) * .7)) * 1.6, up = Math.max(0, s.t - s.sec); o.position.set(s.x + S(s.a) * r, s.y + S(k * 5 + s.a * 3) * .08 + up * up * 1.1 - Math.min(1, k) * .25, s.z + C(s.a) * r); o.rotation.set(k < 1 ? 1.25 : 1.25 * Math.exp(-up * 3), s.a, 0); }
        else { s.x += (s.vx + .5) * dt; s.z += s.vz * dt; s.y += s.vy * dt; o.position.set(s.x, s.y, s.z); o.rotation.set(S(s.t * 3 + s.a) * .3, s.turn + s.t * s.spin * .4, S(s.t * 2.3) * .3); }
        o.scale.setScalar(s.size * Math.min(1, s.t * 14, (s.life - s.t) * 2.5) * 1.1); o.updateMatrix(); mesh.setMatrixAt(n++, o.matrix);
      }
      mesh.count = n; mesh.instanceMatrix.needsUpdate = true;
    },
    clear() { list.length = 0; keep(); },
  };
}
