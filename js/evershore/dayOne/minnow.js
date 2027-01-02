// MINNOW ON THE ISLAND (switch `threeDays`): her body (js/looks/minnowBody.js) in the scenes of day one. Every move is a recorded one; only her head turns after whoever she looks at, and her hands can be folded in front of her.
//   const kid = createMinnow({ scene });   kid.mode = a name of MODES   kid.eyes = Object3D | Vector3 | null   kid.talk = false | true | [open, shape]   kid.mood = '' | 'happy' | 'sad' | 'surprised'   kid.snap() = at once
//   kid.shut = null | 0 open .. 1 shut (her lids, null = as the mode says)      kid.folded = her hands lie in each other in front of her while she stands      kid.log = [a, b, r] what she sits on, for her skirt (js/looks/longCloth.js)
// Nobody ever sees her lie down, sit up or stand up (the owner, Jan 1, 2027: her dress bunches and her head hung): the camera is on somebody else for that moment, and snap() puts her in the new pose with a skirt that begins anew.
// Where she is and where she walks: js/quests/world.js, which moves `root`.
import * as T from 'three';
import { MODELS, gltfLoader } from '../../models.js'; import { createMinnowBody } from '../../looks/minnowBody.js'; import { createFigure } from './figure.js'; import { createGrip, FOLDED } from './grip.js';
const UP = 3.3, S = Math.sin, C = Math.cos;          // UP = the second of GetUp in which she has pushed herself up and sits on the ground
const MOVES = { up: { clip: 'own_GetUp' } };
// mode -> how it begins
const MODES = { lie: ['sleep'], up: ['up', { from: UP, to: UP, pace: 0 }], stand: ['stand'], back: ['walkBack', { speed: .8 }], sit: ['sit'] };
export function createMinnow({ scene }) {
  const her = createMinnowBody({ scene }), root = her.root, head = new T.Vector3(), eye = new T.Vector3(), X = new T.Vector3(); root.name = 'day:minnow'; let left = 1, fig = null, grip = null, figOf = null, mode = 'lie', fresh = true, walking = false, gait = '', t = 0, speed = 0, was = null, look = [0, 0], age = 0, now = false;
  gltfLoader.loadAsync(new URL('../../../assets/films/motions/minnow.glb', import.meta.url).href).then(g => { her.learn(g.animations.filter(a => a.name === 'GetUp'), MOVES); return her.more(); }).catch(e => console.warn('day one, her motions:', e.message)).finally(() => { left = 0; });
  const begin = (soft = .3) => { const [n, o] = MODES[mode]; her.play(n, { soft, ...o }); age = 0; gait = ''; }, body = () => { const b = her.body; if (b && b !== figOf) { figOf = b; fig = createFigure(b); grip = createGrip(b); } return b; };
  // in front of her belt, the right hand over the left, both palms toward her
  const V = () => new T.Vector3(), mine = (x, y, z, out) => { const a = root.rotation.y, p = root.position; return out.set(p.x + x * C(a) + z * S(a), y, p.z - x * S(a) + z * C(a)); }, way = (x, y, z, out) => { const a = root.rotation.y; return out.set(x * C(a) + z * S(a), y, -x * S(a) + z * C(a)); };
  const L = { at: V(), axis: V(), palm: V(), fingers: FOLDED }, R = { at: V(), axis: V(), palm: V(), fingers: FOLDED }, leftHand = () => { mine(.035, .945, .165, L.at); way(.25, 1, .15, L.axis); way(0, .1, -1, L.palm); return L; }, rightHand = () => { mine(-.030, .925, .200, R.at); way(-.25, 1, .15, R.axis); way(0, .1, -1, R.palm); return R; };
  // asleep: the hand in front of her lies on the sand, where the motion holds it a little over it
  const Z = { at: V(), axis: V(), palm: V(), fingers: FOLDED }, rests = () => { grip.point('Left', Z.at); Z.at.y = me.ground(Z.at.x, Z.at.z) + .012; grip.axis('Left', Z.axis); Z.axis.y = 0; Z.palm.set(0, -1, 0); return Z; };
  const me = {
    ground: () => 0 /* how high the ground lies at a place, counted from where she is */, tilt: null /* how the ground leans there, for lying and sitting on it */,
    id: 'minnow', p: {}, root, fixed: false, yaw: 0, eyes: null, talk: false, mood: '', shut: null, folded: false, log: null, get mode() { return mode; }, set mode(m) { if (m !== mode) { mode = m; fresh = true; } }, get age() { return age; },
    ready: () => !left && (her.ready() || !!MODELS.minnow.failed), get body() { return her.body; }, get face() { return her.face; }, her,
    walk(on) { walking = on; }, headAt: (out = head) => body() ? fig.point('head', out) : out.copy(root.position).setY(1.5), bone: (k, out) => body() ? fig.point(k, out) : out.copy(root.position).setY(1.3), snap() { if (her.body) { begin(0); fresh = false; now = true; look = [0, 0]; cloth().fresh = true; } },
    // where her face is, measured from a person who stands there: the camera of a talk and the words beside her ask
    lean() { if (!body()) return [0, 0, 0]; me.headAt(); return [head.x - root.position.x, head.y + .1 - root.position.y - 1.5, head.z - root.position.z]; },
    before() { grip?.before(); fig?.before(); },
    after(dt) {
      if (left || !her.ready() || !root.visible) return; body(); t += dt; age += dt; const p = root.position; if (was && dt > 0) speed += (Math.min(6, Math.hypot(p.x - was[0], p.z - was[1]) / dt) - speed) * Math.min(1, dt * 8); was = [p.x, p.z];
      // after walking she always stands: what she did before she walked never begins again
      if (walking) { const g = speed > (gait === 'run' ? 2.2 : 2.7) ? 'run' : 'walk'; if (g !== gait) { gait = g; her.play(g, { speed: Math.max(.7, speed), soft: .22 }); } else if (Math.abs(speed - (me.pace || 0)) > .25) { me.pace = speed; her.play(g, { speed: Math.max(g === 'run' ? 2.6 : .7, speed) }); } mode = 'stand'; fresh = true; } else if (fresh || gait) { begin(); fresh = false; }
      cloth().over = mode === 'sit' ? me.log : null; her.update(dt); const flat = mode === 'lie' || mode === 'up'; if (her.body) { if (flat && me.tilt) her.body.quaternion.copy(me.tilt); else her.body.quaternion.identity(); } root.updateMatrixWorld(true);
      // her head follows whoever she looks at, never farther than a neck goes; her eyes do the rest
      let yaw = 0, nod = 0; const F = her.face, still = mode === 'lie', low = mode === 'up'; if (me.eyes && !walking && !still) { me.headAt(); eye.copy(me.eyes.isObject3D ? me.eyes.getWorldPosition(X) : me.eyes); if (me.eyes.isObject3D && !me.eyes.isBone) eye.y += me.eyes.userData.eye ?? me.eyeY ?? 1.62; eye.sub(head); yaw = Math.atan2(eye.x, eye.z) - root.rotation.y - (low ? 1.35 : 0) /* she sits sideways then */; yaw = Math.max(-1.15, Math.min(1.15, Math.atan2(S(yaw), C(yaw)))); nod = Math.max(-.45, Math.min(.5, -Math.atan2(eye.y, Math.hypot(eye.x, eye.z)))); } if (low) nod -= .62;          // her head hangs in that one pose, and she holds it in no other
      const f = now ? 1 : 1 - Math.exp(-dt * 3.6), say = me.talk ? 1 : 0; now = false; look[0] += (yaw - look[0]) * f; look[1] += (nod - look[1]) * f; me.yaw = look[0]; fig.pose(still || walking ? {} : { spine: [low ? .022 * S(t * 1.8) : 0, look[0] * .18, 0], head: [look[1] * .7 + say * .035 * S(t * 5.3), look[0] * .62 + say * .03 * S(t * 2.1), .03 * S(t * .7)] }, 9); if (f === 1) fig.snap();
      if (F) { F.look = me.eyes; F.lookUp = me.eyes?.userData?.eye ?? me.eyeY ?? 1.62; F.talk = me.talk; F.mood = me.mood || 'calm'; F.closed = me.shut ?? (still ? 1 : 0); } fig.after(dt);
      if (grip) { const on = me.folded && mode === 'stand' && !walking; grip.hold('Left', on ? leftHand : still ? rests : null, 5); grip.hold('Right', on ? rightHand : null, 5); if (f === 1) grip.snap(); grip.after(dt); }
    },
  };
  const cloth = () => her.body ? her.body.userData.cloth ??= {} : {};
  return me;
}
