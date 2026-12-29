// HOIST, the owner's small pieces as shapes (switch `hoistPieces`). Where they stand and their colors: js/data/land/hoist/pieces.js.
//   const P = await loadPieces();   P.shape('StallFish', { tint }) = a geometry in plain meters, ready to be moved and melted.   P.paint = the one material all of them share
// Names: Base, Turn (the wheel), RopeBasket, StallFish, StallFood, StallSea, FlowersA, FlowersB, FlowersC. Front = +z, turning point at the bottom center.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { toonOf } from '../../core.js'; import { VILLAGE_FOLDER } from '../../data/packVillage.js'; import { TINT } from '../../data/land/hoist/pieces.js'; import { unpack } from '../unpack.js';

let once;
export const loadPieces = () => once ??= (async () => {
  const [g, map] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(VILLAGE_FOLDER + 'hoist.glb'), new THREE.TextureLoader().loadAsync(VILLAGE_FOLDER + 'hoist.webp')]);
  map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = 4; g.scene.updateMatrixWorld(true); const shapes = new Map();
  g.scene.traverse(o => { if (o.isMesh) { let n = o; while (n.parent && n.parent !== g.scene) n = n.parent; shapes.set(n.name, unpack(o)); } });
  const paint = toonOf(new THREE.MeshStandardMaterial({ map, vertexColors: true, side: THREE.DoubleSide })); paint.name = 'hoist pieces';
  return { paint, shape(name, { tint = TINT[name] || '#ffffff' } = {}) { const s = shapes.get(name).clone(), c = new THREE.Color(tint), n = s.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); s.setAttribute('color', new THREE.BufferAttribute(a, 3)); return s; } };
})();
