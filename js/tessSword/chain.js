// THE CHAIN ON THE KEEP'S DOOR (switch `tessSword`): two heavy strands across both leaves, through the two rings. Only Tess's sword cuts it: then every link falls and stays lying on the step. Numbers: CHAIN in js/data/tessSword.js.
//   const chain = createChain({ root, y }); chain.set(cut)  how it is when he comes back      chain.cut()  the blow      chain.update(dt)
import * as THREE from 'three';
import { CHAIN as C } from '../data/tessSword.js';
export function createChain({ root, y, sfx = () => {} }) {
  const [ox, oz] = C.out, ax = oz, az = -ox, spot = (a, h, d) => new THREE.Vector3(C.at[0] + a * ax - d * ox, y + h, C.at[1] + a * az - d * oz);          // a = to the side, h = up, d = away from the door
  const g = new THREE.TorusGeometry(C.link[0], C.link[1], 7, 14); g.scale(1, 1.45, 1); const links = [], Y = new THREE.Vector3(0, 1, 0);
  for (const s of C.strands) {          // along a hanging line, every other link turned by a quarter
    const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40; pts.push(spot(s.from[0] + (s.to[0] - s.from[0]) * k, s.from[1] + (s.to[1] - s.from[1]) * k - s.sag * 4 * k * (1 - k), s.d + .05 * Math.sin(k * Math.PI))); }
    const line = new THREE.CatmullRomCurve3(pts), n = Math.round(line.getLength() / C.step); for (let i = 0; i <= n; i++) { const u = i / n, p = line.getPointAt(u), t = line.getTangentAt(u), q = new THREE.Quaternion().setFromUnitVectors(Y, t); q.multiply(new THREE.Quaternion().setFromAxisAngle(Y, (i % 2 ? 1 : 0) * Math.PI / 2 + C.turn + .35 * Math.sin(i * 3.1))); links.push({ p, q, home: p.clone(), turn: q.clone(), v: new THREE.Vector3(), w: new THREE.Vector3(), far: Math.abs(u - .5), down: false }); }
  }
  const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial(), links.length), M = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), c = new THREE.Color(), dq = new THREE.Quaternion(), e = new THREE.Euler(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.painted = true; m.name = 'keepChain';
  links.forEach((l, i) => m.setColorAt(i, c.set(C.colors[(i * 7) % C.colors.length]))); const dice = i => { const s = Math.sin(i * 127.1 + 3) * 43758.5; return s - Math.floor(s); }, draw = () => { links.forEach((l, i) => m.setMatrixAt(i, M.compose(l.p, l.q, one))); m.instanceMatrix.needsUpdate = true; };
  const floor = i => y + C.floor + .05 + .16 * dice(i + 9), lie = (l, i) => { l.q.setFromEuler(e.set(Math.PI / 2 + .5 * (dice(i) - .5), 6.28 * dice(i + 2), 0)); };
  let falls = 0, clock = 0; draw(); root.add(m);
  return {
    mesh: m, get falling() { return falls > 0; },
    set(cut) { falls = 0; links.forEach((l, i) => { l.p.copy(l.home); l.q.copy(l.turn); if (cut) { const a = (dice(i + 5) - .5) * 2.6, d = .35 + 1.15 * dice(i + 7); l.p.copy(spot(a, 0, d)); l.p.y = floor(i); lie(l, i); } }); draw(); },
    cut() { falls = 3; clock = 0; sfx('chainCatch', { volume: 1 }); links.forEach((l, i) => { const k = 1 - l.far; l.down = false; l.wait = l.far * .22; l.v.set(-ox * (.5 + 1.6 * dice(i)) * k + ax * (dice(i + 1) - .5) * 2.2, 1.4 * k * dice(i + 3), -oz * (.5 + 1.6 * dice(i)) * k + az * (dice(i + 1) - .5) * 2.2); l.w.set(dice(i) * 9, dice(i + 4) * 9, dice(i + 6) * 9); }); },
    update(dt) {
      if (!(falls > 0)) return; falls -= dt; const was = clock; clock += dt; if (was < .45 && clock >= .45) sfx('chainLift', { volume: .8, pitch: .8 }); if (was < .75 && clock >= .75) sfx('land', { pitch: .8, volume: .6 });
      links.forEach((l, i) => { if (l.down || clock < l.wait) return; l.v.y -= 11 * dt; l.p.addScaledVector(l.v, dt); dq.setFromEuler(e.set(l.w.x * dt, l.w.y * dt, l.w.z * dt)); l.q.premultiply(dq); if (l.p.y < floor(i)) { l.p.y = floor(i); l.down = true; lie(l, i); } }); draw();
    },
  };
}
