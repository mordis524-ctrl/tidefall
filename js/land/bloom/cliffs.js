// THE CLIFFS of the Dandledown: sculpted ledges with turf hanging over them, set like bricks along every steep edge. The land itself is a grid of heights and can only be a smooth slope there.
// Each piece is stretched between the top and the foot of the real slope, so nothing stands where one can walk. Where: CLIFFS in js/data/land/bloomCliffs.js, worked out from the shape of the land by tools/land/bakeCliffs.mjs.
// Shapes: tools/atelier/bloomland/cliffs.py (Blender). Paint: rockPaint (cut) in rocks.js. Looks only.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { CLIFFS } from '../../data/land/bloomCliffs.js';
import { rockPaint, stoneSkin } from './rocks.js';
import { NEAR } from './rock.js';
import { CLIFFFILE } from '../softCliffs.js';          // SOFTCLIFFS

const FILE = new URL('../../../assets/models/blender/bloomland/' + CLIFFFILE + '.glb', import.meta.url).href, SQUARE = 44;
// NEARBLOOM: who stands next to whom, and how far is he turned? [left, right] for every piece, 9 = nobody. rocks.js lets the light run on from one to the other
function neighbors(L) {
  const end = (c, e) => [c[0] + e * .5 * c[8] * Math.cos(c[6]), c[2] - e * .5 * c[8] * Math.sin(c[6])], ends = L.flatMap((c, i) => [-1, 1].map(e => [...end(c, e), i, e])), cells = new Map(), key = (x, z) => Math.floor(x / 4) + ',' + Math.floor(z / 4), out = L.map(() => [9, 9]);
  for (const q of ends) { const k = key(q[0], q[1]); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(q); }
  for (const [x, z, i, e] of ends) { let best = 4.4; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of cells.get(key(x + a * 4, z + b * 4)) || []) { if (q[3] === e || q[2] === i) continue; const c = L[i], n = L[q[2]], d = Math.hypot(q[0] - x, q[1] - z) + .05 * Math.abs(n[4] - c[4]), turn = Math.atan2(Math.sin(n[6] - c[6]), Math.cos(n[6] - c[6])); if (d < best && Math.abs(turn) < 1.7 && n[1] > c[4] + 1 && c[1] > n[4] + 1) { best = d; out[i][e < 0 ? 0 : 1] = turn; } } }
  for (const [i, o] of out.entries()) if (L[i][7] > 5) for (const e of [0, 1]) if (o[e] === 9) o[e] = 8.5;          // SOFTCLIFFS: only the low end of a row goes down into the ground
  return new Map(L.map((c, i) => [c, out[i]]));
}
export function createCliffs({ land, root, wide, veil }) {
  let ready = false; const pairs = [], stone = () => rockPaint(land, .8, wide, true), m = veil ? veil.paint(stone(), 'hole') : stone(), mist = veil?.paint(stone(), 'mist');
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(FILE, ({ scene }) => {
    const next = NEAR && neighbors(CLIFFS), G = {}, sets = new Map(), M = new THREE.Matrix4(); scene.updateMatrixWorld(true); scene.traverse(o => { if (!o.isMesh) return; const g = o.geometry, P = g.attributes.position; if (!P.isInterleavedBufferAttribute && P.array instanceof Float32Array) { G[o.name.replace(/\W.*/, '')] = g; return; } const pos = new Float32Array(P.count * 3), v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).toArray(pos, i * 3); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.computeBoundingSphere(); g.computeBoundingBox(); G[(o.name || o.parent.name).replace(/\W.*/, '')] = g; });          // SOFTCLIFFS: a packed file keeps small numbers, turned back into meters once
    CLIFFS.forEach((c, i) => { const [x, y, z, , , , , h, , step] = c, k = (step ? ['stepA', 'stepB'][i % 2] : h > 12.5 ? ['tallA', 'tallB'][i % 2] : ['cliffA', 'cliffB', 'cliffC'][(i * 7 + (i >> 2)) % 3]) + ':' + Math.floor(x / SQUARE) + ',' + Math.floor(z / SQUARE); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(c); });
    for (const [k, L] of sets) pairs.push(['', 'far'].map(far => { let g = G[k.split(':')[0] + far]; if (next) { const own = new THREE.BufferGeometry(); for (const a in g.attributes) own.setAttribute(a, g.attributes[a]); own.setIndex(g.index); own.boundingSphere = g.boundingSphere; own.setAttribute('ends', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(c => next.get(c))), 2)); g = own; }
      const o = new THREE.InstancedMesh(g, m, L.length);
      L.forEach(([x, y, z, fx, fy, fz, w, , wide], i) => { const s = Math.sin(w), c = Math.cos(w); M.set(c * wide, x - fx, s, fx, 0, y - fy, 0, fy, -s * wide, z - fz, c, fz, 0, 0, 0, 1); o.setMatrixAt(i, M); });
      o.computeBoundingSphere(); o.receiveShadow = true;          /* SPEED: they cast none, the slope behind them does */ o.userData.painted = true; o.matrixAutoUpdate = false; o.name = 'cliffs' + far; root.add(o); return o; }));
    if (veil) for (const [a] of pairs) veil.twin(a, mist, p => a.visible && Math.hypot(a.boundingSphere.center.x - p.x, a.boundingSphere.center.z - p.z) < a.boundingSphere.radius + 12);          // a hill in front of the hero turns to mist, and its rock with it (veil.js)
    ready = true;
  }, undefined, e => { console.warn('cliffs:', e.message); ready = true; });
  return { ready: () => ready && !!stoneSkin().image, frame(cam) { for (const [a, b] of pairs) { const c = a.boundingSphere.center; a.visible = !(b.visible = Math.hypot(c.x - cam.position.x, c.z - cam.position.z) > 56); } } };          // far away a simpler one stands in
}
