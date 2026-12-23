// The camera of a high land. Two things move it away from its usual place behind the hero:
//   overlooks   stand still on one, and the view tilts up and turns to what it looks at, for as long as you stay
//   look(...)   for films: look({ from:[x,y,z], to:[x,y,z], seconds, ease }) glides there (true heights) and returns a promise.
//               Call it again for the next shot. look(null, { seconds }) gives the camera back. cut:true jumps.
// The usual camera is put back after every drawn frame, so the mouse, the walk and the shake never notice.
import * as THREE from 'three';

const smooth = k => k * k * k * (k * (k * 6 - 15) + 10);
export function createViews({ player, st, enemies, scene, land, lift, toast }) {
  const spots = land.overlooks || [], H = lift.H;
  const pos = new THREE.Vector3(), rot = new THREE.Quaternion(), aim = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3();
  const pose = () => ({ p: new THREE.Vector3(), q: new THREE.Quaternion() });
  let spot = null, still = 0, blend = 0, told = false, fog, px = 0, pz = 0, fovWas;
  let shot = null, back = null;                                   // the film: from pose A to pose B
  const here = pose(), goal = pose(), start = pose();
  const place = (o, from, to) => { a.set(from[0], from[1] - lift.base, from[2]); b.set(to[0], to[1] - lift.base, to[2]); o.p.copy(a); o.q.setFromRotationMatrix(aim.lookAt(a, b, up)); return o; };

  function look(to, opt = {}) {
    back?.(); return new Promise(done => {
      back = done; const s = { ...(to || {}), ...opt }, home = !to;
      shot = { home, from: s.from, to: s.to, seconds: s.cut ? 0 : s.seconds ?? 3, ease: s.ease !== false, t: 0, was: shot ? { p: here.p.clone().setY(here.p.y + lift.base), q: here.q.clone() } : null, fog: s.fog ?? land.farFog };
    });
  }
  function update(dt) {
    const { x, z } = player.position, moved = Math.hypot(x - px, z - pz) > .012; px = x; pz = z;
    const at = spots.find(s => Math.hypot(x - s.at[0], z - s.at[1]) < (s.r || 2.4) && Math.abs(H.groundAt(...s.at) - lift.heroY) < 1);
    const busy = moved || !at || shot || st.jump || st.dodge || st.dead || enemies.some(e => !e.dead && !e.calm && Math.hypot(e.g.position.x - x, e.g.position.z - z) < 24);
    still = busy ? 0 : still + dt;
    if (still > .45) { if (spot !== at) { if (blend < .02) { spot = at; toast(at.name); } } }
    const on = still > .45 && spot === at;
    blend = Math.max(0, Math.min(1, blend + (on ? dt / 2.2 : -dt / .8)));
    if (!blend && !on) spot = null;
    if (shot) shot.t += dt;
  }
  const mix = (camera, A, B, k) => { camera.position.lerpVectors(A.p, B.p, k); camera.quaternion.slerpQuaternions(A.q, B.q, k); };
  function frame(camera) {
    if (!blend && !shot) return;
    pos.copy(camera.position); rot.copy(camera.quaternion); fog = scene.fog?.density;
    start.p.copy(pos); start.q.copy(rot);
    if (shot) {
      const k = shot.seconds ? Math.min(1, shot.t / shot.seconds) : 1, e = shot.ease ? smooth(k) : k;
      const A = shot.was ? { p: shot.was.p.clone().setY(shot.was.p.y - lift.base), q: shot.was.q } : start, B = shot.home ? start : place(goal, shot.from, shot.to);
      mix(camera, A, B, e); here.p.copy(camera.position); here.q.copy(camera.quaternion);
      const f = shot.home ? 1 - e : shot.was ? 1 : e; if (scene.fog) scene.fog.density = fog + (shot.fog - fog) * f;
      if (k >= 1) { const done = back; back = null; if (shot.home) shot = null; else { shot.was = null; if (done) shot.held = true; } done?.(); }
      return;
    }
    const y = H.groundAt(...spot.at), e = smooth(blend), [ex, ey, ez] = spot.eye;
    place(goal, [spot.at[0] + ex, y + ey, spot.at[1] + ez], spot.to);
    mix(camera, start, goal, e); camera.position.y += Math.sin(Math.PI * e) * 1.5;
    if (scene.fog) scene.fog.density = fog + (land.farFog - fog) * e;
  }
  function restore(camera) {
    if (fog === undefined) return;
    camera.position.copy(pos); camera.quaternion.copy(rot); camera.updateMatrixWorld(); if (scene.fog) scene.fog.density = fog; fog = undefined;
  }
  return { look, update, frame, restore, reset() { spot = null; blend = still = 0; shot = null; back?.(); back = null; }, get far() { return Math.max(blend, shot ? 1 : 0); }, filming: () => !!shot };
}
