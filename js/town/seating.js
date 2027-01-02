// SITTING DOWN AND GETTING UP for townspeople, with the Mixamo motions (switch `townMotions`): he turns his back to the seat, steps back to it, sits down, sits, and gets up before he walks away.
// Used by js/town/bodies.js, which asks every picture. The clips begin where he stands (js/packs/motions.js), so his body only has to stand in the right spot before the seat.
//   const seat = createSeating(b, { back, high })      b = a body of js/packs/people.js   back = how far behind his feet the seat is   high = how high the seat in the clips is (both at size 1)
//   seat.step(dt, { sits, turned, at: [x, y, z], swing })      true = the seat moves him now: seat.off = where his body is, seat.yaw = how it is turned, seat.down = 0..1 how far he sits
//      swing: -1 or 1 = a stool at a table: there is no room to stand before it, so he sits down from its left (-1) or right side and swings his legs under the table
//   seat.plant(bender)      his feet stay on the floor when this seat is higher or lower than the clip's      seat.gone() = he was put somewhere else, or nobody has seen him yet: the next time he simply sits there
import * as T from 'three';
const SOFT = .28, STEP = .85 /* meters a second, backwards */, RUNG = .15 /* a seat that much higher than a chair: his feet rest on the rung, not on the floor */;
const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), G = new T.Vector3(), N = new T.Vector3(), Q = new T.Quaternion(), F = new T.Quaternion(), W = new T.Quaternion();
const ease = (a, b, s) => Math.abs(b - a) <= s ? b : a + Math.sign(b - a) * s;
export function createSeating(b, { back, high, skirt = false /* her hands would brush through the cloth in WalkBack: she takes her own walk backward */ }) {
  const hips = b.body.getObjectByName('pelvis'), size = b.body.scale.y, legs = ['l', 'r'].map(s => ['thigh_', 'calf_', 'foot_'].map(n => b.body.getObjectByName(n + s))), me = { off: [0, 0, 0], yaw: 0, down: 0, state: '' }; let tall = 0, lift = 0, quick = .5, side = 0;
  const height = () => A.setFromMatrixPosition(hips.matrixWorld).y - B.setFromMatrixPosition(b.body.matrixWorld).y, ended = n => { const a = b.action; return b.doing === n && a.time >= a.getClip().duration - .03; };
  const before = (at, yaw) => [at[0] + Math.sin(yaw) * back * size, at[2] + Math.cos(yaw) * back * size];          // where his feet belong, looking that way
  me.step = (dt, { sits, turned, at, swing = 0, still = 'SitIdle' /* what he plays while he sits */ }) => {
    quick = Math.max(0, quick - dt); if (sits) { side = swing * Math.PI / 2; lift = at[1] - high * size; me.at = [...at]; } at = me.at;
    if (!me.state) { if (!sits) return false; if (quick) { me.state = 'sat'; me.down = 1; me.yaw = 0; b.play(still, 0); } else if (!turned) return false; else me.state = 'back'; }
    let spot = before(at, me.state === 'sat' && sits ? me.yaw : side);
    if (me.state === 'back') {
      if (!sits) { me.state = ''; return false; } const dx = spot[0] - me.off[0], dz = spot[1] - me.off[2], l = Math.hypot(dx, dz), s = STEP * dt, a = Math.atan2(dx, dz); me.off[1] = 0;
      if (l > Math.max(.03, s)) { const late = side && l < .35; me.yaw = ease(me.yaw, late || !side ? side : Math.abs(a) < 1.9 ? a : side, dt * 6); me.off[0] += dx / l * s; me.off[2] += dz / l * s; const goesBack = Math.cos(a - me.yaw) < -.2; if (goesBack && !skirt) b.play('WalkBack', .2); else b.play('walk', .2, { back: goesBack }); return true; }
      me.off[0] = spot[0]; me.off[2] = spot[1]; if (me.yaw !== side) { me.yaw = ease(me.yaw, side, dt * 6); return true; } me.state = 'down'; tall = 0; b.play('SitDown', SOFT, { once: true });
    } else if (me.state === 'down') { if (ended('SitDown')) { me.state = 'sat'; b.play('SitIdle', SOFT); } }
    else if (me.state === 'sat') { me.yaw = ease(me.yaw, sits ? 0 : side, dt * 2.4); if (sits) b.play(still, .55); spot = before(at, me.yaw); if (!sits && me.yaw === side) { me.state = 'up'; b.play('StandUp', SOFT, { once: true }); } }
    else if (me.state === 'up' && ended('StandUp')) { me.state = ''; me.down = 0; me.off[1] = 0; return false; }
    // how far he is down, read from his hips: a higher or lower seat comes in with it
    if (me.state === 'sat') me.down += (1 - me.down) * Math.min(1, dt * 6); else if (me.state !== 'back') { const h = height() / size; tall = Math.max(tall, h, high + .3); const u = Math.max(0, Math.min(1, (tall - h) / (tall - high - .1))), k = u * u * (3 - 2 * u); me.down = me.state === 'down' ? Math.max(me.down, k) : Math.min(me.down, k); }
    me.off[0] = spot[0]; me.off[2] = spot[1]; me.off[1] = lift * me.down; return true;
  };
  me.gone = () => { me.state = ''; me.down = me.yaw = 0; me.off = [0, 0, 0]; quick = .4; };
  me.plant = bend => {
    const y = lift * me.down; if (Math.abs(y) < .004 || lift > RUNG) return; b.body.getWorldQuaternion(Q).invert();
    for (const [hip, knee, foot] of legs) {
      A.setFromMatrixPosition(hip.matrixWorld); B.setFromMatrixPosition(knee.matrixWorld); C.setFromMatrixPosition(foot.matrixWorld); foot.getWorldQuaternion(F); const a = A.distanceTo(B), c = B.distanceTo(C); G.copy(C); G.y -= y; const d = Math.min(a + c - .002, A.distanceTo(G)), x = (a * a - c * c + d * d) / (2 * d);
      N.copy(G).sub(A).normalize(); B.sub(A); B.addScaledVector(N, -B.dot(N)).normalize(); B.multiplyScalar(Math.sqrt(Math.max(0, a * a - x * x))).addScaledVector(N, x).applyQuaternion(Q); bend.aim(hip, knee, B.x, B.y, B.z);
      B.copy(G).sub(C.setFromMatrixPosition(knee.matrixWorld)).applyQuaternion(Q); bend.aim(knee, foot, B.x, B.y, B.z); foot.quaternion.copy(foot.parent.getWorldQuaternion(W).invert().multiply(F)); foot.updateMatrixWorld(true);
    }
  };
  return me;
}
