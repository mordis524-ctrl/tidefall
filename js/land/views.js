// The camera of a high land. Two things move it away from its usual place behind the hero:
//   overlooks   stand still on one, and the view tilts up and turns to what it looks at, for as long as you stay
//   look(...)   for films: look({ from:[x,y,z], to:[x,y,z], seconds, ease }) glides there (true heights) and returns a promise.
//               Call it again for the next shot. look(null, { seconds }) gives the camera back. cut:true jumps.
// The usual camera is put back after every drawn frame, so the mouse, the walk and the shake never notice.
import * as THREE from 'three';
import { NEW } from '../data/newLooks.js'; import { cardYaw } from './bloom/cover.js'; const OPEN = NEW.openCamera;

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
  // turning: yaw and pitch each on their own, the short way round, so the horizon never tips over
  const ea = new THREE.Euler(0, 0, 0, 'YXZ'), eb = new THREE.Euler(0, 0, 0, 'YXZ');
  function turn(camera, A, B, k, way = 0) {
    ea.setFromQuaternion(A.q, 'YXZ'); eb.setFromQuaternion(B.q, 'YXZ');
    let d = (eb.y - ea.y) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; if (way && d * way < 0 && Math.abs(d) > 2) d += way * Math.PI * 2;
    ea.set(ea.x + (eb.x - ea.x) * k, ea.y + d * k, 0, 'YXZ'); camera.quaternion.setFromEuler(ea); return ea.y;
  }
  // the first film (film.js) moves the camera itself: drive({x, y, z, yaw, up} at true heights, blend), blend 0 = the film's camera, 1 = the game's own
  const RAD = Math.PI / 180; let driven = null;
  const drive = (o, k = 0) => { driven = o ? { ...o, k } : null; };
  function drove(camera) {
    const { x, y, z, yaw, up: tilt, k } = driven; goal.p.set(x, y - lift.base, z); goal.q.setFromEuler(ea.set(tilt * RAD, -yaw * RAD, 0, 'YXZ'));
    camera.position.lerpVectors(goal.p, start.p, k); turn(camera, goal, start, k); if (scene.fog) scene.fog.density = land.farFog + (fog - land.farFog) * k;
  }
  const mix = (camera, A, B, k) => { camera.position.lerpVectors(A.p, B.p, k); turn(camera, A, B, k); };
  // grass turns its flat side to the camera that is really drawn. It followed the game's own one, so it spun under a picture that stood still (the owner, Jan 1, 2027)
  function frame(camera) {
    if (!blend && !shot && !driven) return; framed(camera); if (OPEN) { const e = ea.setFromQuaternion(camera.quaternion, 'YXZ'); cardYaw.value = -e.y; }
  }
  function framed(camera) {
    pos.copy(camera.position); rot.copy(camera.quaternion); fog = scene.fog?.density;
    start.p.copy(pos); start.q.copy(rot);
    if (driven) return drove(camera);
    if (shot) {
      const k = shot.seconds ? Math.min(1, shot.t / shot.seconds) : 1, e = shot.ease ? smooth(k) : k;
      const A = shot.was ? { p: shot.was.p.clone().setY(shot.was.p.y - lift.base), q: shot.was.q } : start, B = shot.home ? start : place(goal, shot.from, shot.to);
      mix(camera, A, B, e); here.p.copy(camera.position); here.q.copy(camera.quaternion);
      const f = shot.home ? 1 - e : shot.was ? 1 : e; if (scene.fog) scene.fog.density = fog + (shot.fog - fog) * f;
      if (k >= 1) { const done = back; back = null; if (shot.home) shot = null; else { shot.was = null; if (done) shot.held = true; } done?.(); }
      return;
    }
    const y = H.groundAt(...spot.at), e = smooth(blend), [ex, ey, ez] = spot.eye;
    // the camera swings around the hero while it turns, so he stays in the picture the whole way
    place(goal, [spot.at[0] + ex, y + ey, spot.at[1] + ez], spot.to);
    const yaw = turn(camera, start, goal, e, spot.to[0] < spot.at[0] ? 1 : -1), h = player.position, flat = p => Math.hypot(p.x - h.x, p.z - h.z);
    const r = flat(start.p) + (flat(goal.p) - flat(start.p)) * e;
    b.set(h.x + Math.sin(yaw) * r, start.p.y + (goal.p.y - start.p.y) * e, h.z + Math.cos(yaw) * r); a.lerpVectors(b, goal.p, e * e * e); camera.position.copy(a);
    if (scene.fog) scene.fog.density = fog + (land.farFog - fog) * e;
  }
  function restore(camera) {
    if (fog === undefined) return;
    camera.position.copy(pos); camera.quaternion.copy(rot); camera.updateMatrixWorld(); if (scene.fog) scene.fog.density = fog; fog = undefined;
  }
  return { look, drive, lift, H, update, frame, restore, reset() { spot = null; blend = still = 0; shot = null; back?.(); back = null; }, get far() { return Math.max(blend, shot ? 1 : driven ? 1 - driven.k : 0); }, filming: () => !!shot };
}
