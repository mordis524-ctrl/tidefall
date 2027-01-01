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
const AX = new T.Vector3(1, 0, 0);
export function createThings({ scene, root, H, acting }) {
  let left = 2; const W = AT.wreck, wreck = new T.Group(); wreck.position.set(W.at[0], H.groundAt(...W.at) - .16, W.at[1]); wreck.rotation.y = W.yaw; wreck.scale.setScalar(W.size); wreck.name = 'nl:wreck'; root.add(wreck);
  gltfLoader.loadAsync('assets/models/blender/newvale/raidBeach.glb').then(g => { g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh && /^Wreck_/.test(o.name)) wreck.add(own(new T.Mesh(unpack(o), toonOf(o.material)), 'nl:' + o.name)); }); }).catch(e => console.warn('day one, wreck:', e.message)).finally(() => { left--; });
  // the rod: ChatGPT's, in its boot in the sand, bowed to the sea. The boot stands still, the pole leans and bends (js/evershore/dayOne/acting.js says how far). The little weight on its string is gone: the real line hangs there
  const rod = new T.Group(), [rx, rz] = AT.rod; rod.position.set(rx, H.groundAt(rx, rz) - .06, rz); rod.name = 'nl:dayRod'; root.add(rod); const tip = new T.Vector3(0, 2.38, .46), lean = new T.Group(), BOW = 1.06/* above this height, from where it turns, it bends */; rod.add(lean); const held = new T.Group(); held.name = 'nl:rodHeld'; held.visible = false; root.add(held);          // held: the rod out of its stand, for the film body (js/films/rodParts.js, the long fishing in fishing.js)
  const straightTip = new T.Vector3(), bentTip = new T.Vector3(); let pole = null, straight = null, was = 0;
  let long = null, rest = null, bent = 0, end = null;
  loadNorth().then(async P => {
    while (!acting.ready()) await new Promise(r => setTimeout(r, 30)); const g = P.shape('FishingRod').clone().applyMatrix4(new T.Matrix4().makeRotationY(-Math.PI / 2)), I = g.index.array, d = acting.data, boot = new Set(d?.boot), gone = new Set(d?.gone), a = [], b = []; for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]]; if (!t.some(v => gone.has(v))) (t.some(v => boot.has(v)) ? a : b).push(...t); }
    const still = g.clone(); still.setIndex(a); rod.add(own(new T.Mesh(still, P.paint), 'nl:rodBoot')); const at = d?.pivot || [0, 0, 0]; lean.position.set(...at); g.setIndex(b); g.translate(-at[0], -at[1], -at[2]); long = own(new T.Mesh(g, P.paint), 'nl:rod'); long.frustumCulled = false; lean.add(long); rest = g.attributes.position.clone();
    const R = splitRod(P.shape('FishingRod')), h = own(new T.Mesh(R.rod, P.paint), 'nl:rod:held'); h.frustumCulled = false; held.add(h); pole = h.geometry.attributes.position; straight = pole.array.slice(); straightTip.copy(R.tip); bentTip.copy(R.tip);
    let best = -9; for (const i of b) if (rest.getY(i) > best) { best = rest.getY(i); end = i; }
  }).catch(e => console.warn('day one, rod:', e.message)).finally(() => { left--; });
  function bow(turn = 0, bend = 0) {
    lean.rotation.x = turn; if (!long) return; if (bend !== bent) { bent = bend; const p = long.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const u = rest.getY(i) - BOW; if (u > 0) p.setXYZ(i, rest.getX(i), rest.getY(i) - bend * u * u * .5, rest.getZ(i) + bend * u * u); } p.needsUpdate = true; }
    tip.fromBufferAttribute(long.geometry.attributes.position, end).applyAxisAngle(AX, turn).add(lean.position);
  }
  const N = 18, line = new T.Line(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)), new T.LineBasicMaterial({ color: '#fff8e6', transparent: true, opacity: .8 })); line.frustumCulled = false; line.userData.painted = true; line.name = 'nl:line'; line.visible = false; root.add(line);
  const float = new T.Group(); for (const [y, r, c] of [[.06, .085, '#e8503a'], [-.03, .08, '#fff6e2']]) { const m = own(new T.Mesh(new T.SphereGeometry(r, 14, 10), toonOf(new T.MeshStandardMaterial({ color: c }))), 'nl:float'); m.position.y = y; float.add(m); } float.visible = false; float.scale.setScalar(1.9); root.add(float);
  const fish = makeFish(); scene.add(fish); const a = new T.Vector3();
  return { wreck, rod, held, lift(v) { held.visible = v; lean.visible = !v; float.scale.setScalar(v ? 1 : 1.9); },
    // the rod in his hands gives way, 1 = as far as it goes: nothing at his hands, most at its tip      tipAt(v) = where the line leaves it, true heights
    bend(k) { if (!pole || Math.abs(k - was) < .002) return; was = k; const L = straightTip.y, by = y => Math.max(0, y / L) ** 2.1 * k * .78; for (let i = 0; i < pole.count; i++) { const y = straight[i * 3 + 1], d = by(y); pole.setXYZ(i, straight[i * 3] + d, y - d * Math.abs(k) * .42, straight[i * 3 + 2]); } pole.needsUpdate = true; const d = by(L); bentTip.set(straightTip.x + d, L - d * Math.abs(k) * .42, 0); },
    tipAt: v => v.copy(bentTip).applyQuaternion(held.quaternion).add(held.position),
    float, line, fish, bow, ready: () => !left,
    // from the tip of the rod to [x, y, z] (true heights), or away
    cast(to, slack = 1, bob = true, by = null) { line.visible = !!to; float.visible = !!to && bob; if (!to) return; if (by) a.copy(by); else a.copy(tip).add(rod.position); const p = line.geometry.attributes.position; for (let i = 0; i < N; i++) { const k = i / (N - 1); p.setXYZ(i, a.x + (to[0] - a.x) * k, a.y + (to[1] - a.y) * k - slack * 4 * k * (1 - k), a.z + (to[2] - a.z) * k); } p.needsUpdate = true; float.position.set(...to); } };
}
void S; void C;
