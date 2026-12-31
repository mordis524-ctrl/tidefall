// MINNOW ON THE ISLAND (switch `threeDays`): her body, and how she lies, sits up, stands, waits and sits by the fire. Where she is and where she walks: js/quests/world.js, which moves `root`.
//   const kid = createMinnow({ scene });   kid.mode = 'lie' | 'sand' | 'stand' | 'gasp' | 'cheer' | 'knees'   kid.eyes = Object3D | Vector3 | null   kid.snap()   kid.before(), kid.after(dt)
import * as T from 'three';
import { MODELS, needModel, spawnModel } from '../../models.js';
import { createFigure } from './figure.js';
const HIP = .93;          // meters from her feet to her hips
const STAND = { RA: [-.21, -1, .02], RF: [-.02, -1, .20], LA: [.24, -1, -.02], LF: [.02, -1, .18] };
// tilt = how far she leans back from standing (radians), hip = how high her hips are, then her limbs
const MODES = {
  stand: { tilt: 0, hip: HIP, limbs: STAND },
  lie: { tilt: -1.50, hip: .15, limbs: { RL: [-.10, -1, .06], RK: [-.02, -1, -.04], LL: [.16, -1, .30], LK: [.08, -1, -.34], RA: [-.92, -.42, -.10], RF: [-.62, .70, .05], LA: [.55, -1, .05], LF: [-.42, -.55, .42], head: [.10, .55, 0], spine: [0, .06, 0] } },
  sand: { tilt: -.20, hip: .15, limbs: { RL: [-.18, .16, 1], RK: [-.08, -.36, 1], LL: [.16, .62, .86], LK: [.06, -1, .42], RA: [-.36, -1, -.52], RF: [-.12, -1, -.10], LA: [.16, -.66, .62], LF: [-.10, .06, 1] } },
  knees: { tilt: -.06, hip: .15, limbs: { RL: [-.10, .66, .84], RK: [-.02, -1, .40], LL: [.10, .60, .88], LK: [.02, -1, .44], RA: [-.14, -.74, .66], RF: [.42, .02, .92], LA: [.14, -.74, .66], LF: [-.46, .10, .90], spine: [.12, 0, 0] } },
  gasp: { tilt: 0, hip: HIP, limbs: { RA: [-.25, -.9, .42], RF: [.45, .95, .35], LA: [.25, -.9, .42], LF: [-.45, .95, .35] } },
  cheer: { tilt: 0, hip: HIP, limbs: { RA: [-.85, -.5, .42], RF: [.10, 1, .34], LA: [.85, -.5, .42], LF: [-.10, 1, .34] } },
};
export function createMinnow({ scene }) {
  needModel('minnow'); const root = new T.Group(), lean = new T.Group(); root.name = 'day:minnow'; root.add(lean); scene.add(root); const head = new T.Vector3(), eye = new T.Vector3();
  let mdl = null, fig = null, now = '', act = null, quiet = 0, t = 0, tilt = MODES.lie.tilt, hip = MODES.lie.hip, walking = false, look = [0, 0], speed = 0, was = null; const near = [0, 0, 0];
  function build() {
    if (mdl || !MODELS.minnow.ready) return !!mdl; mdl = spawnModel('minnow'); lean.add(mdl.body); mdl.body.traverse(o => { if (o.isMesh && !o.userData.ol) { o.castShadow = true; o.frustumCulled = false; } }); fig = createFigure(mdl.body); for (const a of new Set(Object.values(mdl.acts))) a.stop();
    // her own idle turns her around: in the quiet scenes she stays near the moment in which she looks ahead most (as in js/looks/castShow.js)
    const idle = mdl.acts.idle, m = new T.Matrix4(), v = new T.Vector3(); let sk = null, top = -9; mdl.body.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol) sk = o.skeleton; }); idle.play(); idle.paused = true; const parts = ['Head', 'Spine2'].map(n => sk.bones.findIndex(o => o.name.replace(':', '') === 'mixamorig' + n)).filter(n => n >= 0);
    for (let i = 0; i < 60; i++) { idle.time = idle.getClip().duration * i / 60; mdl.mixer.update(0); mdl.body.updateMatrixWorld(true); let k = 0; for (const n of parts) k += v.set(0, 0, 1).transformDirection(m.multiplyMatrices(sk.bones[n].matrixWorld, sk.boneInverses[n])).z; if (k > top) { top = k; quiet = idle.time; } } idle.stop(); return true;
  }
  function play(name) { if (name === now) return; const next = mdl.acts[name] || mdl.acts.walk || mdl.acts.run; now = name; if (act && act !== next) act.fadeOut(.18); next.reset(); next.paused = false; next.setEffectiveWeight(1); next.play(); if (act && act !== next) next.fadeIn(.18); act = next; }
  const me = {
    id: 'minnow', p: {}, root, fixed: false, yaw: 0, mode: 'lie', eyes: null, talking: false, ready: () => build() || !!MODELS.minnow.failed, get body() { return mdl?.body; },
    walk(on) { walking = on; }, headAt: (out = head) => fig ? fig.point('head', out) : out.copy(root.position).setY(1.5), snap() { const M = MODES[me.mode]; tilt = M.tilt; hip = M.hip; if (fig) { fig.pose(M.limbs); fig.snap(); } },
    // where her face is, measured from a person who stands there: the camera of a talk and the words beside her ask
    lean() { if (!fig) return [0, 0, 0]; me.headAt(); return [head.x - root.position.x, head.y + .1 - root.position.y - 1.5, head.z - root.position.z]; },
    before() { build(); fig?.before(); },
    after(dt) {
      if (!mdl || !root.visible) return; t += dt; const M = MODES[me.mode], up = walking || M.hip > .5, k = 1 - Math.exp(-dt * 3.4); tilt += ((walking ? 0 : M.tilt) - tilt) * k; hip += ((walking ? HIP : M.hip) - hip) * k;
      const p = root.position; if (was && dt > 0) speed += (Math.min(6, Math.hypot(p.x - was[0], p.z - was[1]) / dt) - speed) * Math.min(1, dt * 8); was = [p.x, p.z];
      if (walking && hip > .6) { play(speed > 2.7 ? 'run' : 'walk'); act.timeScale = speed > 2.7 ? .85 : 1; } else { play('idle'); act.paused = true; act.time = Math.max(0, quiet + .045 * Math.sin(t * 1.3)); }
      mdl.mixer.update(dt); lean.rotation.x = tilt; lean.position.set(0, hip - HIP * Math.cos(tilt) + (me.mode === 'cheer' && !walking ? .08 * Math.abs(Math.sin(t * 7)) : 0), -HIP * Math.sin(tilt)); root.updateMatrixWorld(true);
      // her head follows whoever she looks at, never farther than a neck goes
      let yaw = 0, nod = 0; if (me.eyes && !walking && me.mode !== 'lie') { me.headAt(); eye.copy(me.eyes.isObject3D ? me.eyes.position : me.eyes); if (me.eyes.isObject3D) eye.y += me.eyeY ?? 1.62; eye.sub(head); yaw = Math.atan2(eye.x, eye.z) - root.rotation.y; yaw = Math.max(-1.05, Math.min(1.05, Math.atan2(Math.sin(yaw), Math.cos(yaw)))); nod = Math.max(-.45, Math.min(.5, -Math.atan2(eye.y, Math.hypot(eye.x, eye.z)))); }
      const f = 1 - Math.exp(-dt * 4.5); look[0] += (yaw - look[0]) * f; look[1] += (nod - look[1]) * f; me.yaw = look[0]; const breath = Math.sin(t * 1.7), say = me.talking ? 1 : 0;
      near[0] = look[1] * .8 + .03 * Math.sin(t * .9) + say * .05 * Math.sin(t * 5.3); near[1] = look[0] * .8 + say * .05 * Math.sin(t * 2.1); near[2] = .04 * Math.sin(t * .7) - tilt * 0;
      if (walking) fig.pose({}, 12); else { const L = { ...M.limbs, spine: M.limbs.spine ? [M.limbs.spine[0] + .016 * breath, M.limbs.spine[1], 0] : [.015 * breath, look[0] * .15, 0], head: M.limbs.head || near }; if (say && up) { const g = Math.sin(t * 2.3); L.RA = [-.24, -.95, .22 + .1 * g]; L.RF = [.10 + .12 * g, -.28 + .2 * g, .95]; } fig.pose(L, me.mode === 'gasp' ? 13 : 6); }
      fig.after(dt);
    },
  };
  return me;
}
