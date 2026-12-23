// NIGHT TITLE: the camera. REST is the clean spot: at t = 0 the camera stands exactly there, still, and only then starts its
// slow drift. The opening movie can end on restShot(aspect) and call arriveAtTitle() (js/title/titleScene.js) without a cut.
// The camera moves by itself and never follows the mouse.
import { Vector3, Quaternion, Matrix4, MathUtils } from 'three';
export const REST = { pos: [0, 6, 46], pitch: 4.7, fov: 38 };   // pitch = degrees up; fov = vertical, for a 16:9 window
const DRIFT = 110, SWAY = 2.6;                                  // seconds for one loop, metres to each side
const UP = new Vector3(0, 1, 0), p = new Vector3(), q = new Vector3(), m = new Matrix4();

// Where the view goes for a window shape: narrow windows see a wider angle and turn towards the castle and the lighthouse.
function frame(aspect) {
  const half = Math.tan(MathUtils.degToRad(REST.fov / 2)), narrow = MathUtils.clamp((1.6 - aspect) / .9, 0, 1);
  const wide = Math.max(half * Math.min(aspect, 2.4), MathUtils.lerp(.585, .40, narrow)), tan = Math.max(aspect > 2.4 ? wide / 2.4 : 0, wide / Math.max(aspect, .3));
  return { fov: MathUtils.radToDeg(Math.atan(aspect >= 1.7 ? half : Math.max(half, tan))) * 2, yaw: narrow * .19, pitch: MathUtils.degToRad(REST.pitch + narrow * 1.5) };
}
// { position, quaternion, fov } of the resting camera for this window shape.
export function restShot(aspect) { return shotAt(0, aspect); }
export function shotAt(t, aspect) {
  const f = frame(aspect), a = t / DRIFT * Math.PI * 2, k = MathUtils.smoothstep(t, 0, 14) * MathUtils.clamp(aspect / 1.6, .4, 1);
  const dx = Math.sin(a) * SWAY * k, dy = (Math.sin(a * 2 + .6) * .22) * k, dz = -(1 - Math.cos(a)) * .9 * k;
  p.set(REST.pos[0] + dx, REST.pos[1] + dy, REST.pos[2] + dz);
  const yaw = f.yaw - dx * .0065;                               // the aim gives way a little, so near things slide against far ones
  q.set(p.x + Math.sin(yaw), p.y + Math.tan(f.pitch), p.z - Math.cos(yaw));
  return { position: p.clone(), quaternion: new Quaternion().setFromRotationMatrix(m.lookAt(p, q, UP)), fov: f.fov };
}
export function placeCamera(cam, t) {
  const s = shotAt(t, cam.aspect); cam.position.copy(s.position); cam.quaternion.copy(s.quaternion);
  if (Math.abs(cam.fov - s.fov) > 1e-4) { cam.fov = s.fov; cam.updateProjectionMatrix(); }
}
