// NELL HERSELF, for hills, stairs and floors above each other: her body, her oar and her cape (js/soulDemo/soulBody.js, nellWave.js) at one common height.
// js/land/lift.js raises everything at the top of the scene by the ground under itself, so on a slope the oar would leave her hand. All three stand in one group the lift leaves alone (tfLand), and stand at true heights here.
//   const n = await createSpirit(O);   n.mode = 'away' | 'sits' | 'out'   n.at(x, z, face)   n.x, n.z, n.face   n.play('Lift')   n.show(true, seconds)   n.frame(dt, cam)
import * as THREE from 'three';
import { SOUL_BODIES } from '../data/soulBodies.js';
import { createSoulBody } from '../soulDemo/soulBody.js';
import { createNellWave } from '../soulDemo/nellWave.js';
import { graphics } from '../graphics/preferences.js';

const soft = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
export async function createSpirit(O) {
  const K = SOUL_BODIES.nell, group = new THREE.Group(); group.name = 'nell:spirit'; group.userData.tfLand = true; O.scene.add(group);
  const body = await createSoulBody(K, { scene: group, sits: 'nell' }), cape = createNellWave(group), at = new THREE.Vector3(), eyes = new THREE.Vector3(), HANG = { left: new THREE.Vector3(), right: new THREE.Vector3(), hips: new THREE.Vector3() };
  let y = null, Y0 = 0, a = 0, want = 0, pace = 8, first = true, was = { x: 0, z: 0 };
  const me = {
    group, body, cape, x: 0, z: 0, face: 0, sit: 0, seat: .8, rise: 0 /* she gets up with the recorded motion */, still: true, guard: false, hot: 0, eyes: null, get a() { return a; }, get Y() { return Y0; }, head: out => body.bones.Head.getWorldPosition(out),
    put(x, z, face) { me.x = x; me.z = z; me.face = face; y = null; first = true; was = { x, z }; }, move(x, z, face = me.face) { me.x = x; me.z = z; me.face = face; }, play: (n, o) => body.play(n, o),
    show(on, seconds = .25) { want = on ? 1 : 0; pace = 1 / Math.max(.02, seconds); }, gone() { a = want = 0; body.stop(); cape.clear(); first = true; },
    // the picture: after the ground and the camera are settled, before anything is drawn. dt = seconds since the last one
    frame(dt, cam) {
      a = want > a ? Math.min(want, a + dt * pace) : Math.max(want, a - dt * pace); const on = a > .004; if (group.visible !== on) group.visible = on; if (!on) { y = null; return; }
      const g = O.ground(me.x, me.z); y = y === null || Math.abs(g - y) > 2.5 ? g : y + (g - y) * (1 - Math.exp(-dt * 14)); const Y = Y0 = y - O.base, vx = dt > 0 ? (me.x - was.x) / dt : 0, vz = dt > 0 ? (me.z - was.z) / dt : 0; was = { x: me.x, z: me.z };
      // closer to the camera than this she fades: she never stands in front of the picture
      const far = Math.hypot(cam.position.x - me.x, cam.position.y - Y - 1.2, cam.position.z - me.z), near = soft((far - 1.5) / 1.5), seen = soft(a) * near, step = first ? 0 : Math.min(dt, .05), quick = Math.hypot(vx, vz) > 13 ? 0 : 1;          // faster than that she was put somewhere, she didn't run
      body.step(step, { x: me.x, y: Y, z: me.z, face: me.face, vx: vx * quick, vz: vz * quick, fight: me.guard, down: false, a: seen, look: me.eyes ? eyes.copy(me.eyes) : null, watch: !!me.eyes, hot: me.hot, sit: me.sit, seat: me.seat, rise: me.rise });
      body.shoulder(HANG.left, 'left'); body.shoulder(HANG.right, 'right'); body.hips(HANG.hips);
      cape.step(step, { at: body.shoulder(at), ...HANG, yaw: me.face, vx: vx * quick, vz: vz * quick, eye: cam.position, a: seen * soft((far - 2.2) / 2), down: false, clear: false, low: !graphics.high, jump: first, ground: Y + (me.sit > .5 ? me.sit * .55 : 0) }); cape.frame(cam); first = false;
    },
    // SPEED: drawn once behind the loading screen, far under everything
    warm() { group.visible = true; body.root.visible = body.oar.visible = true; body.root.position.y = -80; cape.root.position.y = -80; cape.warm(); for (const v of body.veils) v.visible = true; }, rest() { group.visible = false; },
  };
  return me;
}
