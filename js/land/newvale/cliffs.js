// THE NEW BELLWAKE VALE, its cliffs and loose rocks: sculpted pieces with turf hanging over them, set like bricks along every steep edge. The land itself is a grid of heights and can only be a smooth slope there.
// Where: CLIFFS and SCREE in js/data/land/newvale/rocks.js, worked out by tools/land/bakeVale.mjs. Shapes: tools/atelier/newvale/cliffs.py, and the Dandledown's rocks. Paint: rock.js. The way of js/land/bloom/cliffs.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CLIFFS, SCREE } from '../../data/land/newvale/rocks.js';
import { BOULDERS } from '../../data/land/newvale/things.js';
import { rockPaint, SWAP } from './rock.js';
import { stoneSkin } from '../bloom/rock.js';
import { CLIFFFILE } from '../softCliffs.js';          // SOFTCLIFFS
import { walled } from './walled.js';
import { loadPiece } from './masonry.js';
import { kindOf, wallAt, screeAt, boulderAt } from './rockSolid.js';          // where each piece stands: the same numbers stop the hero and the camera

const SQUARE = 50, PIECE = 9 /* meters a piece reaches beyond the point it is measured from */, ROCKS = new URL('../../../assets/models/blender/bloomland/rocks.glb', import.meta.url).href, square = (x, z) => Math.floor(x / SQUARE) + ',' + Math.floor(z / SQUARE);
function neighbors(L) {          // who stands next to whom, and how far is he turned? [left, right], 9 = nobody: the light runs on from one to the other
  const end = (c, e) => [c[0] + e * .5 * c[8] * Math.cos(c[6]), c[2] - e * .5 * c[8] * Math.sin(c[6])], ends = L.flatMap((c, i) => [-1, 1].map(e => [...end(c, e), i, e])), cells = new Map(), key = (x, z) => Math.floor(x / 5) + ',' + Math.floor(z / 5), out = L.map(() => [9, 9]);
  for (const q of ends) { const k = key(q[0], q[1]); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(q); }
  for (const [x, z, i, e] of ends) { let best = 5.4; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of cells.get(key(x + a * 5, z + b * 5)) || []) { if (q[3] === e || q[2] === i) continue; const c = L[i], n = L[q[2]], d = Math.hypot(q[0] - x, q[1] - z) + .05 * Math.abs(n[4] - c[4]), turn = Math.atan2(Math.sin(n[6] - c[6]), Math.cos(n[6] - c[6])); if (d < best && Math.abs(turn) < 1.7 && n[1] > c[4] + 1 && c[1] > n[4] + 1) { best = d; out[i][e < 0 ? 0 : 1] = turn; } } }
  return out;
}
export function createCliffs({ land, H, root, wide }) {
  let ready = 0; const pairs = [], small = [], M = new THREE.Matrix4(), paints = { near: rockPaint(land, wide, 'near'), far: rockPaint(land, wide, 'far'), loose: rockPaint(land, wide, 'loose') };
  const show = (o, name) => { o.receiveShadow = true; o.userData.painted = true; o.matrixAutoUpdate = false; o.name = name; root.add(o); return o; };          // SPEED: the walls throw no shadow, the slope behind them does
  loadPiece(CLIFFFILE).then(G => {
    const next = neighbors(CLIFFS), squares = new Map(), put12 = m => M.set(m[0], m[3], m[6], m[9], m[1], m[4], m[7], m[10], m[2], m[5], m[8], m[11], 0, 0, 0, 1), place = c => put12(wallAt(c));
    CLIFFS.forEach((c, i) => { const k = kindOf(c, i), id = square(c[0], c[2]); if (!squares.has(id)) squares.set(id, []); squares.get(id).push([c, k, next[i]]); });
    for (const L of squares.values()) {
      const kinds = new Map(), far = [], near = []; for (const q of L) { if (!kinds.has(q[1])) kinds.set(q[1], []); kinds.get(q[1]).push(q); const g = G[q[1] + 'far'].clone(); g.applyMatrix4(place(q[0])); const s = Math.sin(q[0][6]), c = Math.cos(q[0][6]), n = g.attributes.position.count, w = new Float32Array(n * 2); for (let i = 0; i < n; i++) { w[i * 2] = s; w[i * 2 + 1] = c; } g.setAttribute('inw', new THREE.BufferAttribute(w, 2)); far.push(g); }
      for (const [k, Q] of kinds) { const g = new THREE.BufferGeometry(), src = G[k]; for (const a in src.attributes) g.setAttribute(a, src.attributes[a]); g.setIndex(src.index); g.boundingSphere = src.boundingSphere; g.setAttribute('ends', new THREE.InstancedBufferAttribute(new Float32Array(Q.flatMap(q => q[2])), 2)); g.setAttribute('inw', new THREE.InstancedBufferAttribute(new Float32Array(Q.flatMap(q => [Math.sin(q[0][6]), Math.cos(q[0][6])])), 2));
        const o = new THREE.InstancedMesh(g, paints.near, Q.length); Q.forEach((q, i) => o.setMatrixAt(i, place(q[0]))); o.computeBoundingSphere(); near.push(show(o, 'nv:cliffs')); }
      const f = mergeGeometries(far); f.computeBoundingSphere(); pairs.push([near, show(new THREE.Mesh(f, paints.far), 'nv:cliffsFar'), L.map(q => [q[0][0], q[0][2]])]);
    }
    ready++;
  }).catch(e => { console.warn('cliffs:', e.message); ready++; });
  new GLTFLoader().load(ROCKS, ({ scene }) => {
    const G = {}, sets = new Map(); scene.traverse(o => { if (o.isMesh) G[o.name.replace(/\W.*/, '')] = o.geometry; });
    const put = (k, x, z, m, y) => { const id = k + ':' + square(x, z); if (!sets.has(id)) sets.set(id, []); sets.get(id).push([m, walled(x, z, y) > 0 ? 1 : 0]); };          // stuck in a wall: no grass on it, or it shows through the cracks like a meadow behind the cliff
    const m12 = m => new THREE.Matrix4().set(m[0], m[3], m[6], m[9], m[1], m[4], m[7], m[10], m[2], m[5], m[8], m[11], 0, 0, 0, 1);
    SCREE.forEach((c, i) => { const [k, m] = screeAt(c, i); put(k, c[0], c[1], m12(m), c[2]); });
    BOULDERS.forEach((c, i) => { const y = H.groundAt(c[0], c[1]), [k, m] = boulderAt(c, i, y); put(k, c[0], c[1], m12(m), y); });
    for (const [k, L] of sets) { const src = G[k.split(':')[0]], g = new THREE.BufferGeometry(); for (const a in src.attributes) g.setAttribute(a, src.attributes[a]); g.setIndex(src.index); g.setAttribute('bald', new THREE.InstancedBufferAttribute(new Float32Array(L.map(q => q[1])), 1)); const o = new THREE.InstancedMesh(g, paints.loose, L.length); L.forEach((q, i) => o.setMatrixAt(i, q[0])); o.computeBoundingSphere(); show(o, 'nv:rocks').castShadow = true; small.push([o, k.startsWith('rock') ? 200 : 110]); }
    ready++;
  }, undefined, e => { console.warn('rocks:', e.message); ready++; });
  return { ready: () => ready > 1 && !!stoneSkin().image, frame(cam) {
    const X = cam.position.x, Z = cam.position.z; for (const [near, far, at] of pairs) { let d = 1e9, e = 0; for (const [x, z] of at) { const r = Math.hypot(x - X, z - Z); d = Math.min(d, r); e = Math.max(e, r); } const close = d < SWAP[1] + PIECE; for (const o of near) o.visible = close; far.visible = e > SWAP[0] - PIECE && !far.userData.behind; }          // both are there while one turns into the other, dot by dot (rock.js)
    for (const [o, r] of small) { const c = o.boundingSphere.center; o.visible = !o.userData.behind && Math.hypot(c.x - X, c.z - Z) < r + o.boundingSphere.radius; } }, big: () => [...pairs.map(p => p[1]), ...small.map(p => p[0])] };
}
