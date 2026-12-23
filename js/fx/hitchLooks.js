// THE LOOKS of the Hitch (js/boss/hitch.js): his body, his frayed ends, the shining first loop, and the things he ties up. Drawing only.
// He is a KNOT and nothing else: no head, no shoulders, no face. Never let him stand like a person.
import * as T from 'three';
import { outline, toonOf, toonRamp } from '../core.js';
import { gltfLoader } from '../models.js';
import { KNOTS, M, Rope, ink, ropePaint, OLD, GOLD } from './hitchRope.js';

let haloMap = null; const halo = () => haloMap ??= (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [k, a] of [[0, 1], [.15, .6], [.4, .2], [1, 0]]) g.addColorStop(k, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return new T.CanvasTexture(cv); })();
const curve = (C, P, n) => { const m = C.length - 1; for (let i = 0; i < n; i++) { const u = i / (n - 1) * m, k = Math.min(m - 1, u | 0), f = u - k, a = C[Math.max(0, k - 1)], b = C[k], c = C[k + 1], d = C[Math.min(m, k + 2)]; for (let e = 0; e < 3; e++) P[i * 3 + e] = .5 * (2 * b[e] + (c[e] - a[e]) * f + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * f * f + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * f * f * f); } };

export function hitchBody(scene, { x, z }, { ends = 7, step } = {}) {
  const root = new T.Group(); root.name = 'hitch'; root.position.set(x, 0, z); scene.add(root);          // everything below is meters from here
  const body = new Rope(M, 12, { closed: true, turns: 34, bump: .12, material: ropePaint(OLD, { glow: .30 }) }); ink(body.mesh, .045); root.add(body.mesh);
  for (const [i, c] of [[18, '#f0d9ae'], [63, '#e8b04a'], [104, '#f0d9ae'], [151, '#5fb8a8'], [188, '#f0d9ae']]) body.band(i, i + 3, c);                 // a hundred years of mending: twine wound round the worn places
  const loop = new Rope(44, 9, { closed: true, turns: 14, bump: .13, material: ropePaint(GOLD, { glow: .75 }) }); ink(loop.mesh, .03); root.add(loop.mesh);
  const shine = new T.Sprite(new T.SpriteMaterial({ map: halo(), color: '#ffb84a', blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); shine.renderOrder = 6; root.add(shine);
  const tuftGeo = (() => { const pos = [], nor = [], col = [], tw = [], ix = []; for (let s = 0; s < 9; s++) { const a = s / 9 * 6.283 + .4, o = s % 3 ? .55 : .2, L = .42 + .16 * ((s * 5) % 4) / 3, base = pos.length / 3, sx = Math.sin(a), cx = Math.cos(a); for (let j = 0; j < 4; j++) { const t = j / 3, r = .055 * (1 - t * .9), out = .07 + o * t * t * .55; for (let k = 0; k < 5; k++) { const b = k / 5 * 6.283; pos.push(sx * out + Math.cos(b) * r, t * L, cx * out + Math.sin(b) * r); nor.push(Math.cos(b), .1, Math.sin(b)); col.push(1, 1, 1); tw.push(t * 2 + s, k / 5); if (j < 3) { const p = base + j * 5 + k, q = base + j * 5 + (k + 1) % 5; ix.push(p, p + 5, q, q, p + 5, q + 5); } } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('twist', new T.Float32BufferAttribute(tw, 2)); g.setIndex(ix); return g; })();
  const endPaint = ropePaint(OLD, { glow: .32 }), E = Array.from({ length: ends }, (_, i) => { const n = 24, rope = new Rope(n, 8, { turns: 11, material: endPaint }); rope.band(n - 4, n - 2, i % 3 === 1 ? '#e8b04a' : '#f0d9ae'); ink(rope.mesh, .035); root.add(rope.mesh); const tuft = new T.Mesh(tuftGeo, endPaint); tuft.castShadow = true; tuft.userData.painted = true; ink(tuft, .025); root.add(tuft); const a = i / ends * 6.283 + .35; return { i, a, rope, tuft, foot: [Math.sin(a) * 3.2, Math.cos(a) * 3.2], from: null, t: 1, k: 0, reach: null, ph: i * 1.7 }; });
  const cur = KNOTS.cinch.P.slice(), delayOf = new Float32Array(M), want = Array(M).fill('cinch'), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), v = new T.Vector3();
  const B = { root, name: 'cinch', x: 0, z: 0, size: 1, breath: 0, thick: 1, sag: 0, limp: 0, rate: 5, slide: 0, slideBy: .012, spin: 0, spinBy: .06, loopAt: [0, 3, 0], shineBy: 1, sinceTie: 9, below: 0, E, body, loop,
    tie(name, rate = 5) { if (B.name === name) return; B.name = name; B.rate = rate; B.sinceTie = 0; },                                     // the new shape runs along the rope from one end to the other
    end(near) { let best = E[0], bd = 1e9; for (const e of E) { if (e.reach) continue; const d = Math.hypot(e.foot[0] - near[0], e.foot[1] - near[1]); if (d < bd) { bd = d; best = e; } } return best; },
    tip(e) { const P = e.rope.P, k = (e.rope.n - 1) * 3; return [P[k], P[k + 1], P[k + 2]]; },
    update(dt, time) {
      B.sinceTie += dt; B.slide += dt * B.slideBy; B.spin += dt * B.spinBy; const c = Math.cos(B.spin), s = Math.sin(B.spin), big = B.size * (1 + .16 * B.breath + .018 * Math.sin(time * 1.7)), k = 1 - Math.exp(-dt * B.rate), P = body.P;
      for (let i = 0; i < M; i++) {
        if (want[i] !== B.name && B.sinceTie > (i / M) * .55) want[i] = B.name; const S = KNOTS[want[i]].P, u = ((i / M + B.slide) % 1 + 1) % 1 * M, a = u | 0, f = u - a, p = a * 3, r = (a + 1) % M * 3;
        for (let e = 0; e < 3; e++) cur[i * 3 + e] += (S[p + e] + (S[r + e] - S[p + e]) * f - cur[i * 3 + e]) * k;
        const lx = cur[i * 3] * big, lz = cur[i * 3 + 2] * big, wx = lx * c + lz * s, wz = lz * c - lx * s, wave = .06 * Math.sin(time * 2.1 + i * .19), R = .385 * B.thick * (.94 + .06 * Math.sin(i * .37)) * (.7 + .3 * big); body.R[i] = R;
        P[i * 3] = B.x + wx; P[i * 3 + 1] = Math.max(R * .92, (cur[i * 3 + 1] + wave - wz * .20 * (1 - B.sag)) * big * (1 - B.sag * .45)) + B.below; P[i * 3 + 2] = B.z + wz;       // leans toward the camera, so every knot can be read from above
      }
      body.build();
      const [ly, ls] = KNOTS[B.name].loop, L = B.loopAt, hk = 1 - Math.exp(-dt * 4); L[0] = B.x; L[2] = B.z + .15; L[1] += (ly * big * (1 - B.sag * .3) + B.below - L[1]) * hk; B.ls = (B.ls ?? 1) + (ls - (B.ls ?? 1)) * hk; const lr = .62 * B.ls, tl = .55 + .12 * Math.sin(time * 1.3);
      for (let i = 0; i < 44; i++) { const a = i / 44 * 6.28319, X = Math.cos(a) * lr * 1.12, Z = Math.sin(a) * lr; loop.P[i * 3] = L[0] + X; loop.P[i * 3 + 1] = Math.max(.14, L[1] - Z * Math.sin(tl) + .05 * Math.sin(a * 3 + time * 3)); loop.P[i * 3 + 2] = L[2] + Z * Math.cos(tl); loop.R[i] = .145 * Math.min(1, B.ls * 1.1); } loop.build(); loop.mesh.visible = shine.visible = B.ls > .05;
      const pulse = B.shineBy * (1 + .12 * Math.sin(time * 4)); shine.position.set(L[0], L[1], L[2]); shine.scale.setScalar(3.6 * B.ls * Math.sqrt(pulse)); shine.material.opacity = Math.min(.95, .5 * pulse); loop.mesh.material.userData.u.rGlow.value = .5 + .45 * pulse;
      let busy = 0; for (const e of E) if (e.t < 1) busy++;
      for (const e of E) {                                                                                              // walking: an end that is left behind swings over to where it belongs
        const hx = B.x + Math.sin(e.a + B.spin * .3) * 3.15 * (.75 + .25 * big), hz = B.z + Math.cos(e.a + B.spin * .3) * 3.15 * (.75 + .25 * big), off = Math.hypot(hx - e.foot[0], hz - e.foot[1]);
        if (e.t >= 1 && !e.reach && off > (busy < 3 ? .85 : 2.2) && !B.limp) { e.t = 0; e.from = [...e.foot]; e.to = [hx + (hx - e.foot[0]) * .35, hz + (hz - e.foot[1]) * .35]; busy++; }
        if (e.t < 1) { e.t = Math.min(1, e.t + dt / .34); const w = e.t * e.t * (3 - 2 * e.t); e.foot[0] = e.from[0] + (e.to[0] - e.from[0]) * w; e.foot[1] = e.from[1] + (e.to[1] - e.from[1]) * w; if (e.t >= 1) step?.(e.foot[0] + x, e.foot[1] + z); }
        const dx = e.foot[0] - B.x, dz = e.foot[1] - B.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, up = e.t < 1 ? Math.sin(Math.PI * e.t) * .85 : 0, feel = Math.max(0, Math.sin(time * .8 + e.ph)) ** 6 * .55 * (1 - B.limp), sw = Math.sin(time * 1.5 + e.ph) * .22 * (1 - B.limp), high = (1.95 - 1.35 * B.sag) * big + B.below;
        let C = [[B.x + ux * .5, .95 * (1 - .4 * B.sag) + B.below, B.z + uz * .5], [B.x + ux * d * .34 - uz * sw, high, B.z + uz * d * .34 + ux * sw], [B.x + ux * d * .72 + uz * sw, .62 * (1 - B.sag * .55) + up * .9 + B.below, B.z + uz * d * .72 - ux * sw], [e.foot[0], .2 + up + B.below, e.foot[1]], [e.foot[0] + ux * .8 - uz * sw * 2.4, .17 + up * .7 + feel + B.below, e.foot[1] + uz * .8 + ux * sw * 2.4]];
        e.k += ((e.reach ? 1 : 0) - e.k) * Math.min(1, dt * 7); if (e.reach) e.goal = e.reach(time); if (e.k > .01 && e.goal) { const g = e.goal, D = [C[0], [B.x + (g[0] - B.x) * .30, Math.max(high, g[1] * .7 + 1.7), B.z + (g[2] - B.z) * .30], [B.x + (g[0] - B.x) * .66, g[1] * .8 + 1.5, B.z + (g[2] - B.z) * .66], [g[0] - (g[0] - B.x) * .10, g[1] + .5, g[2] - (g[2] - B.z) * .10], g], w = e.k * e.k * (3 - 2 * e.k); C = C.map((p, i) => p.map((a, j) => a + (D[i][j] - a) * w)); }
        curve(C, e.rope.P, e.rope.n); for (let i = 0; i < e.rope.n; i++) { const t = i / (e.rope.n - 1); e.rope.R[i] = .27 - .10 * t; if (e.rope.P[i * 3 + 1] < e.rope.R[i] * .9 + B.below) e.rope.P[i * 3 + 1] = e.rope.R[i] * .9 + B.below; } e.rope.build();
        const Q = e.rope.P, m = (e.rope.n - 1) * 3; v.set(Q[m] - Q[m - 3], Q[m + 1] - Q[m - 2], Q[m + 2] - Q[m - 1]).normalize(); e.tuft.position.set(Q[m], Q[m + 1], Q[m + 2]); e.tuft.quaternion.copy(q.setFromUnitVectors(Y, v)); e.tuft.scale.setScalar(1.25);
      }
    },
    hot(h) { body.mesh.material.userData.u.rHot.value = endPaint.userData.u.rHot.value = h; }, get mats() { return [body.mesh.material, endPaint]; },
    dispose() { body.dispose(); loop.dispose(); for (const e of E) { e.rope.mesh.removeFromParent(); e.rope.g.dispose(); e.tuft.removeFromParent(); } tuftGeo.dispose(); endPaint.dispose(); shine.material.dispose(); root.removeFromParent(); } };
  return B;
}

// ---- stone posts: carved, old, one of them cracked
let stone = null; function stoneMap() { if (stone) return stone; const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const c = cv.getContext('2d'); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; c.fillStyle = '#c99a6c'; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) { c.fillStyle = ['#e6bd8355', '#a8745a55', '#8d74a040', '#f3d9a645', '#7f4a5840'][i % 5]; c.beginPath(); c.ellipse(r() * 256, r() * 256, 6 + r() * 26, 3 + r() * 9, r() * .6 - .3, 0, 7); c.fill(); } for (const y of [40, 92, 146, 204]) { c.fillStyle = '#5a2c48'; c.fillRect(0, y, 256, 4); c.fillStyle = '#ffe6b066'; c.fillRect(0, y + 4, 256, 5); }
  for (let i = 0; i < 9; i++) { const X = 14 + i * 28; c.fillStyle = '#7a3a4c'; c.beginPath(); c.moveTo(X, 120); c.lineTo(X + 9, 108); c.lineTo(X + 18, 120); c.lineTo(X + 9, 132); c.fill(); } for (let i = 0; i < 40; i++) { c.fillStyle = ['#2f8a4c88', '#7fb04588'][i % 2]; c.beginPath(); c.ellipse(r() * 256, 226 + r() * 30, 5 + r() * 14, 3 + r() * 7, 0, 0, 7); c.fill(); }
  stone = new T.CanvasTexture(cv); stone.wrapS = T.RepeatWrapping; stone.colorSpace = T.SRGBColorSpace; return stone; }
export function stonePost(root, x, z, cracked) {
  const g = new T.Group(); g.position.set(x, 0, z); root.add(g); const pr = [[0, 0], [.62, 0], [.64, .22], [.52, .30], [.44, .36], [.42, 1.55], [.50, 1.64], [.56, 1.72], [.55, 1.92], [.40, 2.02], [.30, 2.10], [.36, 2.26], [.30, 2.44], [0, 2.52]].map(p => new T.Vector2(...p)), m = new T.Mesh(new T.LatheGeometry(pr, 12), toonOf(new T.MeshStandardMaterial({ map: stoneMap(), emissive: '#5a3a30', emissiveIntensity: .35 }))); m.castShadow = m.receiveShadow = true; g.add(m); outline(m, .035);
  if (cracked) { const c = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#2a0a24', side: T.DoubleSide })), P = []; let a = -.35, y = 1.62; for (let i = 0; i < 7; i++) { const a2 = a + (i % 2 ? -.34 : .42), y2 = y - .21, w = .05 - i * .004, p = (A, h) => [Math.sin(A) * .452, h, Math.cos(A) * .452]; P.push(...p(a, y + w), ...p(a, y - w), ...p(a2, y2 + w), ...p(a, y - w), ...p(a2, y2 - w), ...p(a2, y2 + w)); a = a2; y = y2; } c.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.add(c); m.rotation.z = .05; }
  g.userData.painted = true; return g;
}
// ---- furniture from the city's own pieces (assets/models/blender/redmoon)
export async function furniture(root, id, x, z, yaw = 0) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; root.add(g); try { const m = (await gltfLoader.loadAsync('assets/models/blender/redmoon/' + id + '.glb')).scene; m.traverse(o => { if (o.isMesh) { o.material = toonOf(o.material); if (o.material.map) { o.material.emissiveMap = o.material.map; o.material.emissive?.set(0x4a4a4a); } o.castShadow = true; } }); g.add(m); } catch { const b = new T.Mesh(new T.BoxGeometry(1.4, .8, .8).translate(0, .4, 0), new T.MeshToonMaterial({ color: '#a8623c', gradientMap: toonRamp })); b.castShadow = true; g.add(b); } g.userData.painted = true; return g;
}
