// WHAT DAY ONE NEEDS TO HAVE AROUND (switch `threeDays`): the front of a smashed ship with a sword in it, loose boards all over the sand, the fishing line, the fish, two logs by the fire. Places: AT in js/data/dayOne/story.js
import * as T from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { toonOf } from '../../core.js'; import { unpack } from '../../land/unpack.js';
import { loadNorth } from '../../land/northland/pieces.js'; import { AT, WOOD } from '../../data/dayOne/story.js';
import { loadWeaponModel } from '../../weapons.js'; import { dice } from '../../data/land/northland/shape.js';
const S = Math.sin, C = Math.cos;
const own = (o, name) => { o.name = name; o.userData.painted = true; o.castShadow = o.receiveShadow = true; return o; };
// ---------- the fish (the owner's trout, tools/atelier/northland/day_fish.py): whole, and roasted in two halves on sticks. Its mouth looks along +z ----------
export const FISH = .70;          // how long it is, meters
const wood = (r, l, color) => own(new T.Mesh(new T.CylinderGeometry(r, r * .8, l, 8).rotateX(Math.PI / 2), toonOf(new T.MeshStandardMaterial({ color }))), 'day:stick');
function makeFish() {
  const fish = new T.Group(), cord = own(new T.Mesh(new T.CylinderGeometry(.0045, .0045, 1, 6).rotateX(Math.PI / 2), toonOf(new T.MeshStandardMaterial({ color: '#f3ead2' }))), 'day:cord'), mine = new T.Group(), hers = new T.Group(); let mesh = null, rest = null, bent = false; const V = new T.Vector3(), Z = new T.Vector3(0, 0, 1);
  fish.name = 'day:catch'; mine.name = 'day:mine'; hers.name = 'day:hers'; cord.castShadow = false; fish.add(cord); for (const o of [fish, mine, hers]) o.visible = false; cord.visible = false;
  const done = new GLTFLoader().loadAsync(new URL('../../../assets/models/blender/northland/dayfish.glb', import.meta.url).href).then(G => {
    const map = G.scene.getObjectByName('Fish').material.map, paint = toonOf(new T.MeshStandardMaterial({ map, side: T.DoubleSide })), one = n => { const o = own(new T.Mesh(G.scene.getObjectByName(n).geometry, paint), 'day:' + n); o.frustumCulled = false; return o; };
    mesh = one('Fish'); mesh.scale.setScalar(FISH); fish.add(mesh); rest = mesh.geometry.attributes.position.clone();
    // each half sits on a stick: the hand is at 0, the fish begins a hand's width above it. Front half: its cut end is below
    for (const [g, n, at, turn] of [[mine, 'HalfA', .22, 0], [hers, 'HalfB', .24, Math.PI]]) { const h = one(n); h.scale.setScalar(.62); h.rotation.y = turn; h.position.set(0, -.02, at); const k = wood(.0085, .62, '#8a6038'); k.position.z = .19; g.add(h, k); }
  }).catch(e => console.warn('day one, fish:', e.message));
  return { fish, mine, hers, done,
    // it beats with its body: k = how much, 0 = it hangs straight
    beat(t, k) { if (!mesh || !k && !bent) return; bent = !!k; const P = mesh.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const z = rest.getZ(i), u = .5 - z; P.setX(i, rest.getX(i) + k * .16 * u * u * S(t * 15 - z * 3)); } P.needsUpdate = true; },
    // the line from its mouth to his hand, both in the scene's places. null = no line
    line(hand) { cord.visible = !!hand; if (!hand) return; fish.updateMatrixWorld(true); V.copy(hand); fish.worldToLocal(V); const m = [0, .012 * FISH, .485 * FISH]; V.x -= m[0]; V.y -= m[1]; V.z -= m[2]; const l = V.length() || .001; cord.scale.set(1, 1, l); cord.quaternion.setFromUnitVectors(Z, V.clone().divideScalar(l)); cord.position.set(m[0], m[1], m[2]).addScaledVector(V, .5); } };
}
const Y = new T.Vector3(0, 1, 0);
export function createThings({ root, H }) {
  let left = 3; const g = (x, z) => H.groundAt(x, z), a = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion(), K = new T.Quaternion(), N = new T.Vector3(), E = new T.Euler(0, 0, 0, 'YXZ'), V = new T.Vector3(), Z = new T.Vector3();
  // how the sand lies there, for what lies on it
  const lie = (x, z, e = .5) => Q.setFromUnitVectors(Y, N.set(g(x - e, z) - g(x + e, z), 2 * e, g(x, z - e) - g(x, z + e)).normalize());
  // ---------- the wreck, and the boards (tools/atelier/northland/day_wreck.py) ----------
  const W = AT.wreck, wreck = new T.Group(), sword = new T.Group(); wreck.name = 'nl:wreck'; wreck.position.set(W.at[0], g(...W.at) - W.sunk, W.at[1]); wreck.rotation.y = W.yaw; root.add(wreck);
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL('../../../assets/models/blender/northland/wreck.glb', import.meta.url).href).then(G => {
    G.scene.updateMatrixWorld(true); const paint = toonOf(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide })), lots = {}; G.scene.traverse(o => { if (o.isMesh) lots[o.name] = unpack(o); }); wreck.add(own(new T.Mesh(lots.Wreck, paint), 'nl:wreckShip'));
    // more and more boards toward the wreck, thrown about, half in the sand
    const kinds = Object.keys(lots).filter(n => /^Board/.test(n)).sort(), places = kinds.map(() => []); let made = 0;
    for (let i = 0; made < WOOD.n && i < 4000; i++) { const r = 2.2 + 26 * dice(i, 1, 77) ** 1.5, w = dice(i, 2, 77) * 6.283, x = W.at[0] + 2 + S(w) * r * 1.35, z = W.at[1] + .5 + C(w) * r * .55, h = g(x, z); if (h < .12 || h > 2.7 || z < 46 || H.clearAt(x, z) < .15 || WOOD.free.some(f => Math.hypot(x - f[0], z - f[1]) < f[2] + 1.1)) continue;
      const n = Math.floor(dice(i, 3, 77) * kinds.length), yaw = dice(i, 4, 77) * 6.283, tip = (dice(i, 5, 77) - .5) * .22, size = .8 + .45 * dice(i, 6, 77); K.setFromEuler(E.set(tip, yaw, (dice(i, 7, 77) - .5) * .20)); places[n].push(M.compose(V.set(x, h - .03 - .05 * dice(i, 8, 77), z), lie(x, z).multiply(K), Z.setScalar(size)).clone()); made++; }
    places.forEach((L, n) => { if (!L.length) return; const o = own(new T.InstancedMesh(lots[kinds[n]], paint, L.length), 'nl:boards' + n); L.forEach((m, i) => o.setMatrixAt(i, m)); o.computeBoundingSphere(); root.add(o); });
  }).catch(e => console.warn('day one, wreck:', e.message)).finally(() => { left--; });
  // the sword: it stuck in the sand beside the ship, blade down, until he pulls it out
  sword.position.set(AT.sword[0], g(...AT.sword), AT.sword[1]); sword.name = 'nl:daySword'; root.add(sword);
  const blade = id => { if (!id || sword.userData.id === id) return; sword.userData.id = id; loadWeaponModel(id).then(({ obj, length }) => { if (sword.userData.id !== id) return; const o = obj.clone(true); sword.clear(); o.scale.multiplyScalar(length * 1.35); o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()), h = b.max.y - b.min.y; o.position.sub(c); const turn = new T.Group(); turn.add(o); turn.rotation.set(Math.PI + .20, .5, .16); turn.position.y = h * .5 - .30; turn.traverse(m => { if (m.isMesh) { m.castShadow = true; m.userData.painted = true; } }); sword.add(turn); }).catch(() => {}); };
  // ---------- the fishing line: his rod in its stand, and the line out into the water ----------
  const rod = new T.Group(), [rx, rz] = AT.rod; rod.position.set(rx, g(rx, rz) - .06, rz); rod.name = 'nl:dayRod'; root.add(rod); let pole = null, rest = null, top = 0; const tip = new T.Vector3(), tip0 = new T.Vector3();
  loadNorth().then(P => { const G = P.shape('FishingRod').clone().applyMatrix4(new T.Matrix4().makeRotationY(-Math.PI / 2)); pole = own(new T.Mesh(G, P.paint), 'nl:rod'); pole.frustumCulled = false; rod.add(pole); rest = G.attributes.position.clone(); for (let i = 0; i < rest.count; i++) if (rest.getY(i) > top) { top = rest.getY(i); tip0.fromBufferAttribute(rest, i); } tip.copy(tip0); }).catch(e => console.warn('day one, rod:', e.message)).finally(() => { left--; });
  // the middle of the pole at that height, as it is bent now
  const spots = high => { const o = new T.Vector3(0, high, 0); if (!pole) return o; const P = pole.geometry.attributes.position; let n = 0, x = 0, z = 0; for (let i = 0; i < P.count; i++) if (Math.abs(rest.getY(i) - high) < .16 && Math.hypot(rest.getX(i) - tip0.x * high / top, rest.getZ(i) - tip0.z * high / top) < .10) { x += P.getX(i); z += P.getZ(i); n++; } return n ? o.set(x / n, high, z / n) : o; };
  const N_ = 26, line = new T.Line(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(N_ * 3), 3)), new T.LineBasicMaterial({ color: '#f4f0e2', transparent: true, opacity: .8 })); line.frustumCulled = false; line.visible = false; line.name = 'nl:dayLine'; line.userData.painted = true; root.add(line);
  const caught = makeFish(), { fish, mine, hers } = caught; caught.done.finally(() => { left--; });
  // ---------- two logs by the fire ----------
  const bark = toonOf(new T.MeshStandardMaterial({ vertexColors: true })); const logs = [[AT.hers, .5], [AT.his, .1]].map(([at, yaw], n) => {
    const G = new T.CylinderGeometry(.20, .22, 1.25, 14, 5).rotateZ(Math.PI / 2), P = G.attributes.position, c = new T.Color(), col = []; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), w = Math.atan2(y, z), end = Math.abs(x) > .62 && Math.hypot(y, z) < .19, k = 1 + .10 * S(w * 5 + n * 2 + x * 3) * S(x * 4 + n); P.setXYZ(i, x + (end ? 0 : .03 * S(w * 3)), y * k, z * k); c.set(end ? '#c99a66' : ['#5d4230', '#6e4f38', '#4f3829'][Math.abs(Math.round(w * 4 + x * 5)) % 3]); col.push(c.r, c.g, c.b); }
    G.setAttribute('color', new T.Float32BufferAttribute(col, 3)); G.computeVertexNormals(); const o = own(new T.Mesh(G, bark), 'nl:log'); o.rotation.y = yaw; root.add(o); return o; });
  const me = {
    wreck, sword, blade, rod, line, fish, mine, hers, caught, logs, ready: () => !left,
    // a log goes under whoever sits at [x, z] looking along `face`; high = how high his seat is
    seat(n, [x, z], face, back, high) { const o = logs[n], u = x - S(face) * back, w = z - C(face) * back; o.position.set(u, g(x, z) + high - .20, w); o.rotation.y = face; },
    // the pole leans back toward him, k = 0..1
    lean(k) { rod.rotation.x = -.20 * k; },
    // a place on the pole, `high` meters over its foot (true heights), and which way the pole goes there
    onPole(high, out, way = null) { const p = spots(high); out.copy(p).applyQuaternion(rod.quaternion).add(rod.position); if (way) way.copy(spots(high + .12)).sub(p).normalize().applyQuaternion(rod.quaternion); return out; },
    // the pole bends toward the water, 0 = not at all, 1 = as far as it goes, and the line goes from its tip to [x, y, z] (true heights), or away
    bend(k, side = 0) { if (!pole) return; const P = pole.geometry.attributes.position, by = y => Math.max(0, (y - .9) / (top - .9)) ** 2; for (let i = 0; i < P.count; i++) { const y = rest.getY(i), d = by(y); P.setXYZ(i, rest.getX(i) + d * side * .25, y - d * k * .42, rest.getZ(i) + d * k * .62); } P.needsUpdate = true; tip.set(tip0.x + side * .25, tip0.y - k * .42, tip0.z + k * .62); },
    cast(to, slack = .3) { line.visible = !!to; if (!to) return; rod.updateMatrix(); a.copy(tip).applyQuaternion(rod.quaternion).add(rod.position); const p = line.geometry.attributes.position; for (let i = 0; i < N_; i++) { const k = i / (N_ - 1); p.setXYZ(i, a.x + (to[0] - a.x) * k, a.y + (to[1] - a.y) * k - slack * 4 * k * (1 - k), a.z + (to[2] - a.z) * k); } p.needsUpdate = true; },
  };
  return me;
}
