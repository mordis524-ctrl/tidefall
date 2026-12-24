// SPEED: a few real lamps instead of all of them (numbers: js/data/lampPool.js).
// The zone's own lamps stay where they are, with their color, flicker and dimming, and every file may go on changing them. They are only
// taken out of the camera's sight, and a fixed handful of real lamps copies the ones that light something in this picture.
// The number of lamps never changes while you play: another number would make every paint in the zone build a new program.
//   const lamps = createLampPool(scene, { real, skip: o => false })      lamps.gather() until the zone is complete
//   lamps.update(camera, focus, dt)                                       once per frame, after the camera and before drawing
import * as T from 'three';
import { LAMPS } from '../data/lampPool.js';

const HIDDEN = 31;   // a layer no camera looks at
export function createLampPool(scene, { real = LAMPS.real, skip = () => false } = {}) {
  const all = [], slots = [], known = new Set(), frustum = new T.Frustum(), pv = new T.Matrix4(), ball = new T.Sphere(), old = new T.Vector3(NaN);
  let on = false;

  // finds lamps; the pool starts once there are more than it holds. A lamp that is dark now (a flash, a portal still closed) stays a real one.
  function gather() {
    scene.traverse(o => {
      if (!o.isPointLight || known.has(o) || o.userData.pool || !(o.intensity > 0) || !(o.distance > 0) || skip(o)) return;
      known.add(o); all.push({ o, at: new T.Vector3(), seen: false, worth: 0, slot: null, k: 0 });
      if (on) o.layers.set(HIDDEN);
    });
    if (on || all.length <= real) return on;
    on = true; for (const l of all) l.o.layers.set(HIDDEN);
    for (let i = 0; i < real; i++) { const lamp = new T.PointLight(0xffffff, 0, 10, 2); lamp.userData.pool = true; scene.add(lamp); slots.push({ lamp, of: null, k: 0 }); }
    return true;
  }
  const lit = o => { for (let p = o; p && p !== scene; p = p.parent) if (!p.visible) return false; return true; };

  function update(camera, focus, dt) {
    if (!on) return;
    camera.updateMatrixWorld(); frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const jump = !(old.distanceToSquared(focus) < 36); old.copy(focus);
    for (const l of all) {
      l.was = l.seen && !jump; l.at.setFromMatrixPosition(l.o.matrixWorld); ball.set(l.at, l.o.distance);
      l.seen = l.o.intensity > .01 && l.o.parent !== null && frustum.intersectsSphere(ball) && lit(l.o);
      const d = Math.hypot(l.at.x - focus.x, l.at.z - focus.z);
      l.worth = l.seen ? l.o.intensity * l.o.distance ** 2 / (d + 3) ** 2 * (l.slot ? LAMPS.keep : 1) : 0;
    }
    all.sort((a, b) => b.worth - a.worth);
    for (let i = 0; i < all.length; i++) all[i].want = i < real && all[i].worth > 0;
    // out of the picture = free at once, nobody sees it. Still in the picture but not wanted = fades first
    for (const s of slots) if (s.of && (!s.of.seen || jump || (!s.of.want && s.k <= 0))) { s.of.slot = null; s.of = null; }
    for (const l of all) if (l.want && !l.slot) { const s = slots.find(q => !q.of); if (!s) break; s.of = l; l.slot = s; s.k = l.was ? 0 : 1; }
    for (const s of slots) {
      const l = s.of, p = s.lamp; if (!l) { p.intensity = 0; continue; }
      s.k = Math.min(1, Math.max(0, s.k + (l.want ? dt : -dt) / LAMPS.fade));
      p.position.copy(l.at); p.color.copy(l.o.color); p.distance = l.o.distance; p.decay = l.o.decay; p.intensity = l.o.intensity * s.k * s.k * (3 - 2 * s.k);
    }
  }
  return { gather, update, get on() { return on; }, all, slots };
}
