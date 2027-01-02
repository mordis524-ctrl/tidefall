// THE BROKEN BOARD (switch `dayTwo`): it lies in front of what is left of the raft, Nolan picks it up, looks at it and lets it drop. One of day one's boards (assets/models/blender/northland/wreck.glb).
//   board.lie(x, z, yaw)   board.take(hand(out) in true heights, yaw())   board.fall(landed)   board.frame(dt)   board.mesh
import * as T from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { toonOf } from '../../core.js'; import { unpack } from '../../land/unpack.js';
const S = Math.sin, LONG = .62, G = 9.5;
export function createBoard({ root, H }) {
  const mesh = new T.Group(); mesh.name = 'nl:dayBoard'; mesh.rotation.order = 'YXZ'; mesh.visible = false; root.add(mesh); let left = 1, state = 'lies', hand = null, yaw = null, t = 0, v = 0, spin = 0, landed = null, w = 0; const g = (x, z) => H.groundAt(x, z), A = new T.Vector3(), from = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), q0 = new T.Quaternion();
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL('../../../assets/models/blender/northland/wreck.glb', import.meta.url).href).then(f => {
    f.scene.updateMatrixWorld(true); let pick = null; f.scene.traverse(o => { if (o.isMesh && /^Board/.test(o.name) && (!pick || o.name < pick.name)) pick = o; }); const geo = unpack(pick); geo.computeBoundingBox(); const b = geo.boundingBox, c = b.getCenter(new T.Vector3()), d = b.getSize(new T.Vector3()).toArray(), far = d.indexOf(Math.max(...d)); geo.translate(-c.x, -c.y, -c.z); if (far === 2) geo.rotateY(Math.PI / 2); if (far === 1) geo.rotateZ(Math.PI / 2); const k = LONG / d[far]; geo.scale(k, Math.max(k, .035 / d[1] || k), k);          // its long side along x
    const m = new T.Mesh(geo, toonOf(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }))); m.userData.painted = true; m.castShadow = m.receiveShadow = true; mesh.add(m);
  }).catch(x => console.warn('day two, board:', x.message)).finally(() => { left = 0; });
  return {
    mesh, ready: () => !left, warm: () => { const c = mesh.clone(); c.visible = true; c.position.y = -30; return [c]; }, get state() { return state; },
    lie(x, z, a) { state = 'lies'; mesh.visible = true; mesh.position.set(x, g(x, z) + .03, z); mesh.rotation.set(.05, a, .04); }, hide() { mesh.visible = false; },
    take(f, y) { state = 'hand'; hand = f; yaw = y; t = 0; from.copy(mesh.position); q0.copy(mesh.quaternion); }, fall(f) { state = 'falls'; landed = f; v = .15; t = 0; spin = 2.4; w = 0; },
    frame(dt) {
      if (!mesh.visible) return; t += dt;
      if (state === 'hand') { hand(A); const a = yaw(); A.x += S(a) * .05; A.z += Math.cos(a) * .05; A.y += .015; const k = Math.min(1, t / .22); mesh.position.lerpVectors(from, A, k); q.setFromEuler(e.set(-.55, a + .18, .10)); mesh.quaternion.slerpQuaternions(q0, q, Math.min(1, t / .5)); }
      if (state === 'falls') { v -= G * dt; mesh.position.y += v * dt; w += spin * dt; mesh.rotateX(spin * dt); const y = g(mesh.position.x, mesh.position.z) + .03; if (mesh.position.y <= y) { mesh.position.y = y; if (v < -1) { v *= -.18; spin *= -.3; landed?.(); landed = null; } else { state = 'lies'; } e.setFromQuaternion(mesh.quaternion, 'YXZ'); mesh.rotation.set(.04, e.y, .05); } }
    },
  };
}
