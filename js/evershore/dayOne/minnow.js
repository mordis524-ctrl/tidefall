// MINNOW ON THE ISLAND (switch `threeDays`): her body (js/looks/minnowBody.js) in the scenes of day one. Every move is a recorded one, none is a pose by code; only her head turns after whoever she looks at.
//   const kid = createMinnow({ scene });   kid.mode = a name of MODES   kid.eyes = Object3D | Vector3 | null   kid.talk = false | true | [open, shape]   kid.mood = '' | 'happy' | 'sad' | 'surprised'   kid.snap() = at once
// Where she is and where she walks: js/quests/world.js, which moves `root`.
import * as T from 'three';
import { MODELS, gltfLoader } from '../../models.js'; import { createMinnowBody } from '../../looks/minnowBody.js'; import { createFigure } from './figure.js';
const UP = 3.3, TALL = 5.5, S = Math.sin;          // UP = the second of GetUp in which she has pushed herself up and sits, TALL = she stands
const MOVES = {
  lie: { clip: 'own_GetUp', asleep: true }, wake: { clip: 'own_GetUp' }, rise: { clip: 'own_GetUp', then: 'stand', soft: .5 }, back: { clip: 'walk', loop: true, walks: .88 },
};
// mode -> how it begins. still = her head keeps to the clip
const MODES = { lie: ['lie', { from: 0, to: 0, pace: 0 }], wake: ['wake', { from: 0, to: UP, pace: 1.1 }], up: ['lie', { from: UP, to: UP, pace: 0 }], rise: ['rise', { from: UP, to: TALL, pace: 1.3 }], stand: ['stand'], back: ['back', { speed: .8, pace: -1 }], sit: ['sit'] }, STILL = new Set(['wake', 'rise']);
export function createMinnow({ scene }) {
  const her = createMinnowBody({ scene }), root = her.root, head = new T.Vector3(), eye = new T.Vector3(), X = new T.Vector3(); root.name = 'day:minnow'; let left = 1, fig = null, figOf = null, mode = 'lie', fresh = true, walking = false, gait = '', t = 0, speed = 0, was = null, look = [0, 0], age = 0;
  gltfLoader.loadAsync(new URL('../../../assets/films/motions/minnow.glb', import.meta.url).href).then(g => her.learn(g.animations.filter(a => a.name === 'GetUp'), MOVES)).catch(e => console.warn('day one, her motions:', e.message)).finally(() => { left = 0; });
  const begin = (soft = .3) => { const [n, o] = MODES[mode]; her.play(n, { soft, ...o }); age = 0; gait = ''; }, body = () => { const b = her.body; if (b && b !== figOf) { figOf = b; fig = createFigure(b); } return b; };
  const me = {
    id: 'minnow', p: {}, root, fixed: false, yaw: 0, eyes: null, talk: false, mood: '', get mode() { return mode; }, set mode(m) { if (m !== mode) { mode = m; fresh = true; } }, get age() { return age; },
    ready: () => !left && (her.ready() || !!MODELS.minnow.failed), get body() { return her.body; }, get face() { return her.face; }, her,
    walk(on) { walking = on; }, headAt: (out = head) => body() ? fig.point('head', out) : out.copy(root.position).setY(1.5), bone: (k, out) => body() ? fig.point(k, out) : out.copy(root.position).setY(1.3), snap() { if (her.body) { begin(0); fresh = false; } },
    // where her face is, measured from a person who stands there: the camera of a talk and the words beside her ask
    lean() { if (!body()) return [0, 0, 0]; me.headAt(); return [head.x - root.position.x, head.y + .1 - root.position.y - 1.5, head.z - root.position.z]; },
    before() { fig?.before(); },
    after(dt) {
      if (left || !her.ready() || !root.visible) return; body(); t += dt; age += dt; const p = root.position; if (was && dt > 0) speed += (Math.min(6, Math.hypot(p.x - was[0], p.z - was[1]) / dt) - speed) * Math.min(1, dt * 8); was = [p.x, p.z];
      if (walking) { const g = speed > (gait === 'run' ? 2.2 : 2.7) ? 'run' : 'walk'; if (g !== gait) { gait = g; her.play(g, { speed: Math.max(.7, speed), soft: .22 }); } else if (Math.abs(speed - (me.pace || 0)) > .25) { me.pace = speed; her.play(g, { speed: Math.max(g === 'run' ? 2.6 : .7, speed) }); } fresh = true; } else if (fresh || gait) { begin(); fresh = false; }
      her.update(dt); root.updateMatrixWorld(true);
      // her head follows whoever she looks at, never farther than a neck goes; her eyes do the rest
      let yaw = 0, nod = 0; const F = her.face, still = mode === 'lie' || STILL.has(mode) && age < 2.2; if (me.eyes && !walking && !still) { me.headAt(); eye.copy(me.eyes.isObject3D ? me.eyes.getWorldPosition(X) : me.eyes); if (me.eyes.isObject3D && !me.eyes.isBone) eye.y += me.eyes.userData.eye ?? me.eyeY ?? 1.62; eye.sub(head); const sits = mode === 'wake' || mode === 'up'; yaw = Math.atan2(eye.x, eye.z) - root.rotation.y - (sits ? 1.35 : 0) /* she sits sideways then */; yaw = Math.max(-1.15, Math.min(1.15, Math.atan2(S(yaw), Math.cos(yaw)))); nod = Math.max(-.45, Math.min(.5, -Math.atan2(eye.y, Math.hypot(eye.x, eye.z)))) - (sits ? .62 : 0) /* and her head hangs in that clip */; }
      const f = 1 - Math.exp(-dt * 3.6), say = me.talk ? 1 : 0; look[0] += (yaw - look[0]) * f; look[1] += (nod - look[1]) * f; me.yaw = look[0]; fig.pose(still || walking ? {} : { spine: [mode === 'wake' || mode === 'up' ? .022 * S(t * 1.8) : 0, look[0] * .18, 0], head: [look[1] * .7 + say * .035 * S(t * 5.3), look[0] * .62 + say * .03 * S(t * 2.1), .03 * S(t * .7)] }, 9);
      if (F) { F.look = me.eyes; F.lookUp = me.eyes?.userData?.eye ?? me.eyeY ?? 1.62; F.talk = me.talk; F.mood = me.mood || 'calm'; F.closed = mode === 'lie' || mode === 'wake' && age < .35 ? 1 : 0; } fig.after(dt);
    },
  };
  return me;
}
