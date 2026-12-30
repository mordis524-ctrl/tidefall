// THE HOME ISLAND, Nolan's camp and what the sea has left (switch `islandBeauty`). Places: js/data/land/northland/camp.js. All pieces of one part of the island are one drawing in the island's one paint.
// What moves: the washing on its line, the wind spinners, the little fire under the pot. Nothing of it is built later than behind the loading screen.
import * as THREE from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadNorth } from './pieces.js'; import { CAMP } from '../../data/land/northland/camp.js'; import { PIECE } from '../../data/land/northland/colors.js';
import { glow } from '../bloom/kit.js'; import { toonOf } from '../../core.js';
const D = Math.PI / 180, POT = [0, .55, .15];          // the fire under the pot, in the piece's own meters
export function createCamp({ root, H, clock }) {
  let left = 1; const spin = [], fires = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), T = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), S = new THREE.Vector3(), V = new THREE.Vector3(), N = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const place = c => { const e = .7, y = H.bed(c.x, c.z); N.set(H.bed(c.x - e, c.z) - H.bed(c.x + e, c.z), 2 * e, H.bed(c.x, c.z - e) - H.bed(c.x, c.z + e)).normalize(); T.setFromUnitVectors(UP, N); if (!c.sand) T.slerp(new THREE.Quaternion(), .6);          /* what washed up lies as the sand lies, what he built stands nearly straight */
    return M.compose(V.set(c.x, y - c.sunk + (c.up || 0), c.z), T.multiply(Q.setFromEuler(E.set(0, c.deg * D, 0))), S.setScalar(c.size)).clone(); };
  loadNorth().then(P => {
    const show = (g, name, paint = P.paint) => { g.computeBoundingSphere(); const o = new THREE.Mesh(g, paint); o.name = 'nl:' + name; o.userData.painted = true; o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; root.add(o); return o; }, lots = { home: [], south: [], north: [], sand: [] };
    for (const c of CAMP) { const m = place(c); if (c.name === 'Clothesline') { const o = show(P.shape(c.name), 'washing', washing(P.paint)); o.matrix.copy(m); continue; }
      (lots[!c.sand ? 'home' : c.x > 60 ? 'sand' : c.z < 0 ? 'north' : 'south']).push(P.shape(c.name, PIECE.all).applyMatrix4(m));
      if (c.name === 'WindSpinner') { const g = P.shape('WindSpinner:Turn'); g.computeBoundingBox(); const b = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-b.x, -b.y, -b.z); const o = show(g, 'spinner'); spin.push({ o, m: m.clone().multiply(new THREE.Matrix4().makeTranslation(b.x, b.y, b.z)), v: 1.5 + .35 * spin.length, a: spin.length }); o.matrix.copy(spin.at(-1).m); }
      if (c.name === 'CookSpot') { const p = new THREE.Vector3(...POT).applyMatrix4(m); fires.push(p); } }
    for (const [n, L] of Object.entries(lots)) if (L.length) show(mergeGeometries(L), 'things camp ' + n);
    for (const f of fires) { const g = new THREE.Group(); g.position.copy(f); g.position.y -= .30; const pool = glow('#ff9a40', 3.6, { flat: true, strength: .7 }); pool.position.y = -.12; g.add(pool); f.flames = [0, 1, 2].map(i => { const q = glow(['#ffb050', '#ff7a30', '#ffe08a'][i], 1, { strength: 1.4 }); g.add(q); return q; }); f.pool = pool; f.g = g; g.name = 'nl:fire'; root.add(g); }
  }).catch(e => console.warn('home island, camp:', e.message)).finally(() => { left = 0; });
  // the washing: the same paint, only everything below the rope swings with the wind
  function washing(paint) { const m = toonOf(new THREE.MeshStandardMaterial({ map: paint.map, vertexColors: true, side: THREE.DoubleSide })), old = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m); m.name = 'northland washing'; m.customProgramCacheKey = () => (key ? key() : '') + 'nl-washing';
    m.onBeforeCompile = (sh, r) => { old?.call(m, sh, r); sh.uniforms.wTime = clock; sh.vertexShader = 'uniform float wTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { float hang=max(0.,1.58-position.y)*step(abs(position.x),1.18),g=.55+.45*sin(wTime*.8),w=sin(wTime*2.6+position.x*2.3+position.y*1.6); transformed.z+=hang*(.22*g+.16*w); transformed.x+=hang*.05*sin(wTime*3.1+position.x*4.); transformed.y+=hang*hang*.10*g; }'); }; return m; }
  return { ready: () => !left,
    update(dt, t) { for (const s of spin) { s.a += dt * s.v * (1.6 + 1.1 * Math.sin(t * .5 + s.v * 7)); s.o.matrix.copy(s.m).multiply(M.makeRotationZ(s.a)); s.o.matrixWorldNeedsUpdate = true; }
      for (const f of fires) if (f.flames) { f.flames.forEach((o, i) => { const u = (t * (1.1 + i * .17) + i / 3) % 1; o.position.set(.07 * Math.sin(t * 5 + i * 2), .06 + u * .32, .07 * Math.cos(t * 4 + i * 3)); o.scale.set(.46 - u * .26, .62 - u * .26, 1); o.material.opacity = Math.min(1, u * 6) * (1 - u); }); f.pool.material.opacity = .6 + .12 * Math.sin(t * 9) * Math.sin(t * 5.3); } } };
}
