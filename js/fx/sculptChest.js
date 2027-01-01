// THE THREE SCULPTED CHESTS (switch `newChests`): traveler, sunken, grand. Looks only. Sizes, colors, which one stands where: js/data/chest.js.
//   const c = await loadSculpt('grand');   c.box, c.lid (its middle is the hinge), c.pool (the light inside), c.hinge [x, y, z]      the lid turns on x, backwards
// All three share one picture and one paint, each is its own small file, fetched only when a land needs it.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { toonOf } from '../core.js'; import { unpack } from '../land/unpack.js';
import { SCULPTED as S } from '../data/chest.js';

const files = new Map(); let paints = null, shade = null;
// a soft dark rim on the ground, so it stands there instead of hovering: the sun's own shadow starts a hand's width away from things
function foot([w, d]) {
  const g = new THREE.BufferGeometry(), P = [], A = [], I = [], R = [[-.06, .62], [.05, .46], [.16, .16], [.3, 0]], N = 32;
  for (const [o, a] of R) for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), k = p => Math.sign(p) * Math.abs(p) ** .45; P.push(k(c) * (w / 2 + o), .014, k(s) * (d / 2 + o)); A.push(.03, .01, .05, a); }
  for (let r = 0; r < R.length - 1; r++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = r * N + i, b = r * N + j; I.push(a, b, a + N, b, b + N, a + N); }
  for (let i = 2; i < N; i++) I.push(0, i - 1, i);          // and the dark underneath
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
  shade ??= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const m = new THREE.Mesh(g, shade); m.userData.painted = true; return m;
}
const paint = () => paints ??= new THREE.TextureLoader().loadAsync(S.folder + S.picture).then(map => {
  map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = 4;
  const body = toonOf(new THREE.MeshStandardMaterial({ map, color: S.tint, side: THREE.DoubleSide })); body.name = 'chests';
  // the Grand's glass shines a little by itself. toonOf drops the glow picture, so it is handed over here: the keyhole stays dark
  const gem = toonOf(new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: S.gem })); gem.emissiveMap = map; gem.name = 'chest glass';
  return { Paint: body, Gem: gem };
});
export function loadSculpt(kind) {
  if (!files.has(kind)) files.set(kind, Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(S.folder + kind + '.glb'), paint()]).then(([g, P]) => {
    const { hinge } = S.kinds[kind], out = { box: [], lid: [], pool: null }; g.scene.updateMatrixWorld(true);
    g.scene.traverse(o => {
      if (!o.isMesh) return; let n = o; while (n && n.name !== 'Lid' && n.name !== 'Glow') n = n.parent; const shape = unpack(o);
      if (n?.name === 'Glow') { out.pool = shape; return; }
      if (n) shape.translate(-hinge[0], -hinge[1], -hinge[2]); (n ? out.lid : out.box).push([shape, P[o.material.name] || P.Paint]);
    });
    return out;
  }));
  return files.get(kind).then(f => {
    const group = list => { const q = new THREE.Group(); for (const [shape, mat] of list) { const m = new THREE.Mesh(shape, mat); m.castShadow = true; q.add(m); } return q; };
    // light only adds: where the shape is black there is none. Its own paint for every chest, because each fades by itself
    const pool = new THREE.Mesh(f.pool, new THREE.MeshBasicMaterial({ color: new THREE.Color(...S.pool), vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
    pool.renderOrder = 1; pool.userData.painted = true;
    return { box: group(f.box).add(foot(S.kinds[kind].size)), lid: group(f.lid), pool, hinge: S.kinds[kind].hinge };
  });
}
