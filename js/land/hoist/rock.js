// HOIST, the rock around the village: Halfstorm's own cliffs and its own paint (js/land/newvale/rock.js, ground.js), set in a ring behind the houses, and the bare hills behind them.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rockPaint, SWAP } from '../newvale/rock.js';
import { groundPaint } from '../newvale/ground.js';
import { wallAt } from '../newvale/rockSolid.js';
import { loadPiece } from '../newvale/masonry.js';
import { CLIFFFILE } from '../softCliffs.js';          // SOFTCLIFFS
import { stoneSkin } from '../bloom/rock.js';
import { at, polar, edgeOf, STEPS, STREET, DEG } from '../../data/land/hoist/shape.js';

const dice = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
// one picture of the whole ground: sand at the sea, grass on top
export function soilPicture(land, H) {
  const [x0, z0, x1, z1] = land.bounds, S = 384, c = Object.assign(document.createElement('canvas'), { width: S, height: S }), g = c.getContext('2d'), d = g.createImageData(S, S), A = [[242, 217, 164], [124, 189, 114], [184, 223, 114], [67, 151, 124]];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = x0 + (x1 - x0) * i / S, z = z0 + (z1 - z0) * j / S, h = H.groundAt(x, z), n = .5 + .5 * Math.sin(x * .21 + 1.7 * Math.sin(z * .13)) * Math.sin(z * .19 + 1.3 * Math.sin(x * .11)), k = Math.min(1, Math.max(0, (h - 3.4) / 2.5)), a = A[1], b = n > .5 ? A[2] : A[3], t = Math.abs(n - .5) * 1.3; for (let q = 0; q < 3; q++) d.data[(j * S + i) * 4 + q] = A[0][q] * (1 - k) + (a[q] * (1 - t) + b[q] * t) * k; d.data[(j * S + i) * 4 + 3] = 255; }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function createRock({ root, land, H, clock, wide }) {
  let left = 1; const [x0, z0, x1, z1] = land.bounds, W = x1 - x0, D = z1 - z0;
  { // ---- the ground that nobody built on ----
    const G = 1.5, nx = Math.round(W / G), nz = Math.round(D / G), P = [], U = [], F = [], Y = (x, z) => H.wild(x, z), idx = new Int32Array((nx + 1) * (nz + 1)).fill(-1), I = [];
    const corner = (i, j) => { const k = j * (nx + 1) + i; if (idx[k] >= 0) return idx[k]; const x = x0 + i * G, z = z0 + j * G, h = Y(x, z); let lo = h, hi = h, s = 0; for (let q = 0; q < 8; q++) { const v = Y(x + Math.sin(q * .785) * 1.4, z + Math.cos(q * .785) * 1.4); lo = Math.min(lo, v); hi = Math.max(hi, v); s += h - Y(x + Math.sin(q * .785) * 6, z + Math.cos(q * .785) * 6); } P.push(x, h, z); U.push((x - x0) / W, 1 - (z - z0) / D); F.push(Math.max(-1, Math.min(1, s / 8 / 2.2)), (hi - lo) / 3); return idx[k] = P.length / 3 - 1; };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + .5) * G, z = z0 + (j + .5) * G, [deg, r] = polar(x, z), e = edgeOf(deg); if (r < e - 2.4 && r > 18) continue; const q = [corner(i, j), corner(i + 1, j), corner(i, j + 1), corner(i + 1, j + 1)]; I.push(q[0], q[2], q[1], q[1], q[2], q[3]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('form', new THREE.Float32BufferAttribute(F, 2)); g.setAttribute('walled', new THREE.BufferAttribute(new Float32Array(P.length / 3), 1)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere();
    const skin = groundPaint(land, H, clock), o = new THREE.Mesh(g, skin.paint(wide)); o.name = 'nv:ground'; o.receiveShadow = true; o.userData.painted = true; o.matrixAutoUpdate = false; root.add(o); }
  // ---- the cliffs: pieces shoulder to shoulder, a second row higher and farther back ----
  const L = []; let n = 0; const put = (deg, r, lo, hi, wide, back) => { const [x, z] = at(deg, r + back), [fx, fz] = at(deg, r); L.push([x, hi, z, fx, lo, fz, -deg * DEG + .22 * (dice(n, 1) - .5), hi - lo, wide]); n++; };
  const row = (from, to, r, lo, hi, w, back, skip) => { for (let deg = from; deg < to;) { const wide = w * (.86 + .34 * dice(n, 2)), step = wide * .74 / r / DEG, d = deg + step / 2; if (!skip || !skip(d, r)) put(d, r + 1.2 * (dice(n, 3) - .5), lo - 1.2, hi + 3.6 * (dice(n, 4) - .4), wide, back); else n++; deg += step; } };
  const gap = (d, r) => Math.abs(d - STREET.deg) * DEG * r < STREET.notch + 2.6, U = STEPS.upper, M = STEPS.market;
  row(U.from - 4, U.to + 2, 67.2, U.h, 18.5, 9.5, 2.4, gap); row(U.from - 6, U.to + 6, 72, 13, 29, 13, 4, gap); row(U.to + 1, 100, 53.4, M.h - 1, 17, 9, 2.4, gap); row(U.to + 4, 104, 60, 12, 26, 12, 4, gap); row(-104, U.from + 1, 53.6, M.h - 1, 17.5, 9, 2.4, gap); row(-108, U.from - 2, 60, 12, 27, 12, 4, gap);
  for (const e of [-1, 1]) { const c = Math.cos(STREET.deg * DEG), s = Math.sin(STREET.deg * DEG); for (let i = 0; i < 4; i++) { const out = STREET.r0 + 2.4 + i * 5.2, [x, z] = at(STREET.deg, out), o = e * (STREET.notch + .5), hi = 17 + 3 * dice(i, 40 + e); L.push([x + c * (o + e * 2), hi, z + s * (o + e * 2), x + c * o, -3.4, z + s * o, Math.atan2(-e * c, -e * s), hi + 3.4, 7.4]); } }          // the two sides of the gap
  L.push((() => { const [x, z] = at(STREET.deg, STREET.tunnel - 2.6), [a, b] = at(STREET.deg, STREET.tunnel + 2); return [a, 21, b, x, 3.6, z, -STREET.deg * DEG, 17, 13]; })());
  row(98, 132, 25, -4, 8.5, 8, 3); row(-132, -100, 25, -4, 9, 8, 3); row(100, 136, 40, 3, 15, 11, 4); row(-136, -100, 40, 3, 16, 11, 4);
  const paints = { near: rockPaint(land, wide, 'near'), far: rockPaint(land, wide, 'far') }, show = (o, name) => { o.receiveShadow = true; o.userData.painted = true; o.matrixAutoUpdate = false; o.name = name; root.add(o); return o; }, kind = (c, i) => { const h = c[7]; return h > 14 ? ['hugeA', 'hugeB', 'hugeC'][i * 7 % 3] : h > 9 ? ['tallA', 'tallB', 'tallC'][i * 5 % 3] : ['cliffA', 'cliffB', 'cliffC'][i * 7 % 3]; }, m4 = m => new THREE.Matrix4().set(m[0], m[3], m[6], m[9], m[1], m[4], m[7], m[10], m[2], m[5], m[8], m[11], 0, 0, 0, 1);
  loadPiece(CLIFFFILE).then(G => {
    const kinds = new Map(), far = []; L.forEach((c, i) => { const k = kind(c, i), m = m4(wallAt(c)), s = Math.sin(c[6]), q = Math.cos(c[6]); if (!kinds.has(k)) kinds.set(k, []); kinds.get(k).push([m, s, q]); const g = G[k + 'far'].clone().applyMatrix4(m), n = g.attributes.position.count, w = new Float32Array(n * 2); for (let a = 0; a < n; a++) { w[a * 2] = s; w[a * 2 + 1] = q; } g.setAttribute('inw', new THREE.BufferAttribute(w, 2)); far.push(g); });
    for (const [k, Q] of kinds) { const g = new THREE.BufferGeometry(), src = G[k]; for (const a in src.attributes) g.setAttribute(a, src.attributes[a]); g.setIndex(src.index); g.setAttribute('ends', new THREE.InstancedBufferAttribute(new Float32Array(Q.length * 2).fill(8.5 /* nobody asked: the ring is closed */), 2)); g.setAttribute('inw', new THREE.InstancedBufferAttribute(new Float32Array(Q.flatMap(q => [q[1], q[2]])), 2)); const o = new THREE.InstancedMesh(g, paints.near, Q.length); Q.forEach((q, i) => o.setMatrixAt(i, q[0])); o.computeBoundingSphere(); show(o, 'nv:cliffs'); }
    const f = mergeGeometries(far); f.computeBoundingSphere(); show(new THREE.Mesh(f, paints.far), 'nv:cliffsFar');
  }).catch(e => console.warn('hoist cliffs:', e.message)).finally(() => { left--; });
  return { ready: () => !left && !!stoneSkin().image };
}
export { SWAP };
