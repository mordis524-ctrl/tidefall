// WHAT DAY ONE NEEDS TO HAVE AROUND (switch `threeDays`): the old wreck with the sword in it, the rod with its line, the fish. Places: AT in js/data/dayOne/story.js
import * as T from 'three';
import { gltfLoader } from '../../models.js'; import { toonOf } from '../../core.js'; import { unpack } from '../../land/unpack.js';
import { splitRod } from '../../films/rodParts.js'; import { loadNorth } from '../../land/northland/pieces.js'; import { AT } from '../../data/dayOne/story.js';
const S = Math.sin, C = Math.cos;
const own = (o, name) => { o.name = name; o.userData.painted = true; o.castShadow = o.receiveShadow = true; return o; };
// a fat little fish, as long as a forearm. Its mouth looks along +z
export function makeFish() {
  const g = new T.Group(), b = new T.SphereGeometry(1, 22, 14), P = b.attributes.position, col = new Float32Array(P.count * 3), top = new T.Color('#2f7fa8'), side = new T.Color('#f08a5a'), low = new T.Color('#fff0d2'), c = new T.Color();
  for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const k = 1 - .62 * Math.max(0, -z) ** 1.4 - .16 * Math.max(0, z) ** 3; c.copy(low).lerp(side, Math.min(1, Math.max(0, (y + .45) * 2.4))).lerp(top, Math.min(1, Math.max(0, (y - .12) * 3))); if (z < .52 && z > .44) c.multiplyScalar(.72); col.set([c.r, c.g, c.b], i * 3); P.setXYZ(i, x * .058 * k, y * .092 * k, z * .17); }
  b.setAttribute('color', new T.BufferAttribute(col, 3)); b.computeVertexNormals(); g.add(own(new T.Mesh(b, toonOf(new T.MeshStandardMaterial({ vertexColors: true }))), 'day:fish'));
  const fin = (pts, color) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))), m = own(new T.Mesh(new T.ExtrudeGeometry(s, { depth: .008, bevelEnabled: false }).translate(0, 0, -.004), toonOf(new T.MeshStandardMaterial({ color, side: T.DoubleSide }))), 'day:fin'); m.rotation.y = -Math.PI / 2; g.add(m); return m; };
  fin([[-.15, 0], [-.27, .085], [-.245, 0], [-.27, -.085]], '#f08a5a'); fin([[.06, .078], [-.02, .145], [-.09, .125], [-.08, .062]], '#2f7fa8'); fin([[.02, -.075], [-.05, -.125], [-.06, -.06]], '#f08a5a');
  for (const x of [-1, 1]) { const e = own(new T.Mesh(new T.SphereGeometry(.0165, 10, 8), toonOf(new T.MeshStandardMaterial({ color: '#fffdf4' }))), 'day:eye'), p = own(new T.Mesh(new T.SphereGeometry(.0092, 8, 6), new T.MeshBasicMaterial({ color: '#14202c' })), 'day:pupil'); e.position.set(x * .043, .026, .105); p.position.set(x * .055, .027, .110); g.add(e, p); }
  g.name = 'day:catch'; g.visible = false; return g;
}
export function createThings({ scene, root, H }) {
  let left = 2; const W = AT.wreck, wreck = new T.Group(); wreck.position.set(W.at[0], H.groundAt(...W.at) - .16, W.at[1]); wreck.rotation.y = W.yaw; wreck.scale.setScalar(W.size); wreck.name = 'nl:wreck'; root.add(wreck);
  gltfLoader.loadAsync('assets/models/blender/newvale/raidBeach.glb').then(g => { g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh && /^Wreck_/.test(o.name)) wreck.add(own(new T.Mesh(unpack(o), toonOf(o.material)), 'nl:' + o.name)); }); }).catch(e => console.warn('day one, wreck:', e.message)).finally(() => { left--; });
  // the rod: ChatGPT's, stuck in the sand. Its line hangs in a soft bow, and the float dances on the water
  const rod = new T.Group(), [rx, rz] = AT.rod; rod.position.set(rx, H.groundAt(rx, rz) - .06, rz); rod.name = 'nl:dayRod'; root.add(rod); const tip = new T.Vector3(0, 2.3, .4), lifted = [], held = new T.Group(); held.name = 'nl:rodHeld'; held.visible = false; root.add(held);          // held: the rod in his hands (js/films/rodParts.js), the stand stays
  loadNorth().then(P => { const g = P.shape('FishingRod'); g.computeBoundingBox(); const R = splitRod(g); for (const k of ['stand', 'loose', 'rod']) { const m = own(new T.Mesh(R[k], P.paint), 'nl:rod:' + k); if (k === 'rod') { m.applyMatrix4(R.turn.clone().invert()); const h = own(new T.Mesh(R.rod, P.paint), 'nl:rod:held'); h.frustumCulled = false; held.add(h); } const o = new T.Group(); o.rotation.y = Math.PI; o.add(m); rod.add(o); if (k !== 'stand') lifted.push(m); } held.userData.tip = R.tip; const p = g.attributes.position; let best = -9; for (let i = 0; i < p.count; i++) if (p.getY(i) > best) { best = p.getY(i); tip.set(-p.getX(i), p.getY(i), -p.getZ(i)); } }).catch(e => console.warn('day one, rod:', e.message)).finally(() => { left--; });
  const N = 18, line = new T.Line(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)), new T.LineBasicMaterial({ color: '#fff8e6', transparent: true, opacity: .8 })); line.frustumCulled = false; line.userData.painted = true; line.name = 'nl:line'; line.visible = false; root.add(line);
  const float = new T.Group(); for (const [y, r, c] of [[.06, .085, '#e8503a'], [-.03, .08, '#fff6e2']]) { const m = own(new T.Mesh(new T.SphereGeometry(r, 14, 10), toonOf(new T.MeshStandardMaterial({ color: c }))), 'nl:float'); m.position.y = y; float.add(m); } float.visible = false; root.add(float);
  const fish = makeFish(); scene.add(fish); const a = new T.Vector3();
  return { wreck, rod, held, lift(v) { held.visible = v; for (const m of lifted) m.visible = !v; }, float, line, fish, ready: () => !left,
    // from the tip of the rod to [x, y, z] (true heights), or away
    cast(to, slack = 1) { line.visible = float.visible = !!to; if (!to) return; a.copy(tip).add(rod.position); const p = line.geometry.attributes.position; for (let i = 0; i < N; i++) { const k = i / (N - 1); p.setXYZ(i, a.x + (to[0] - a.x) * k, a.y + (to[1] - a.y) * k - slack * 4 * k * (1 - k), a.z + (to[2] - a.z) * k); } p.needsUpdate = true; float.position.set(...to); } };
}
void S; void C;
