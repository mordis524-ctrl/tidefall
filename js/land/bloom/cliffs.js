// THE CLIFFS of the Dandledown: sculpted ledges with turf hanging over them, set like bricks along every steep edge. The land itself is a grid of heights and can only be a smooth slope there.
// Each piece is stretched between the top and the foot of the real slope, so nothing stands where one can walk. Where: CLIFFS in js/data/land/bloomCliffs.js, worked out from the shape of the land by tools/land/bakeCliffs.mjs.
// Shapes: tools/atelier/bloomland/cliffs.py (Blender). Paint: rockPaint (cut) in rocks.js. Looks only.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CLIFFS } from '../../data/land/bloomCliffs.js';
import { rockPaint, stoneSkin } from './rocks.js';

const FILE = new URL('../../../assets/models/blender/bloomland/cliffs.glb', import.meta.url).href, SQUARE = 44;
export function createCliffs({ land, root, wide, veil }) {
  let ready = false; const pairs = [], stone = () => rockPaint(land, .8, wide, true), m = veil ? veil.paint(stone(), 'hole') : stone(), mist = veil?.paint(stone(), 'mist');
  new GLTFLoader().load(FILE, ({ scene }) => {
    const G = {}, sets = new Map(), M = new THREE.Matrix4(); scene.traverse(o => { if (o.isMesh) G[o.name.replace(/\W.*/, '')] = o.geometry; });
    CLIFFS.forEach((c, i) => { const [x, y, z, , , , , h, , step] = c, k = (step ? ['stepA', 'stepB'][i % 2] : h > 12.5 ? ['tallA', 'tallB'][i % 2] : ['cliffA', 'cliffB', 'cliffC'][(i * 7 + (i >> 2)) % 3]) + ':' + Math.floor(x / SQUARE) + ',' + Math.floor(z / SQUARE); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(c); });
    for (const [k, L] of sets) pairs.push(['', 'far'].map(far => { const o = new THREE.InstancedMesh(G[k.split(':')[0] + far], m, L.length);
      L.forEach(([x, y, z, fx, fy, fz, w, , wide], i) => { const s = Math.sin(w), c = Math.cos(w); M.set(c * wide, x - fx, s, fx, 0, y - fy, 0, fy, -s * wide, z - fz, c, fz, 0, 0, 0, 1); o.setMatrixAt(i, M); });
      o.computeBoundingSphere(); o.receiveShadow = true;          /* SPEED: they cast none, the slope behind them does */ o.userData.painted = true; o.matrixAutoUpdate = false; o.name = 'cliffs' + far; root.add(o); return o; }));
    if (veil) for (const [a] of pairs) veil.twin(a, mist, p => a.visible && Math.hypot(a.boundingSphere.center.x - p.x, a.boundingSphere.center.z - p.z) < a.boundingSphere.radius + 12);          // a hill in front of the hero turns to mist, and its rock with it (veil.js)
    ready = true;
  }, undefined, e => { console.warn('cliffs:', e.message); ready = true; });
  return { ready: () => ready && !!stoneSkin().image, frame(cam) { for (const [a, b] of pairs) { const c = a.boundingSphere.center; a.visible = !(b.visible = Math.hypot(c.x - cam.position.x, c.z - cam.position.z) > 56); } } };          // far away a simpler one stands in
}
