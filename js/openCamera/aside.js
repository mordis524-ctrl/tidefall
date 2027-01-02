// OPEN CAMERA: he dashed past or right through somebody big, who now stands between him and the camera. Then the view swings around by itself, only as far as it takes until that one
// doesn't cover him any more (the owner, Jan 1, 2027: "I don't know if the camera should just move with you"). Mouse or stick always win. Locked on, the camera turns to the enemy anyway (index.js).
// Numbers: ASIDE in js/data/openCamera.js. For every enemy in every land that is big enough to cover him.
import { ASIDE as A } from '../data/openCamera.js';
const DEG = 180 / Math.PI;
export function createAside(O) {
  const { rig, P, st, enemies, wrap } = O; let dashed = false, left = 0, who = null, way = 0, speed = 0, hand = 0, yaw = 0;
  const wide = e => e.def.half ? e.def.half * e.g.scale.x : A.half * (e.def.size || 1);
  // by how many degrees the view has to turn until e is out of the line from the camera to him: 0 = he is free. The sign says which way is shorter
  function covers(e, far) {
    if (e.dead || e.dying || e.gone || e.away || !e.g.visible || e.spawn < 1) return 0; const w = wide(e), tall = e.def.tall || 1.8 * (e.def.size || 1); if (w < A.least) return 0;
    const dx = e.g.position.x - P.x, dz = e.g.position.z - P.z, d = Math.hypot(dx, dz); if (d > far || d < .05) return 0; const o = rig.out;
    if (A.eye + Math.max(0, d - w) * Math.tan(Math.max(0, o.pitch) / DEG) > tall) return 0;          // one looks over it
    const behind = Math.atan2(-Math.sin(rig.yaw / DEG), Math.cos(rig.yaw / DEG)), b = wrap((Math.atan2(dx, dz) - behind) * DEG), need = Math.asin(Math.min(1, (w + A.air) / d)) * DEG; if (Math.abs(b) >= need) return 0;          // b = how far it stands beside the line to the camera
    return (b < 0 ? -1 : 1) * (need - Math.abs(b));
  }
  // how far the camera would get on that side, so it never swings into a wall when the other side is open
  const room = y => { const p = rig.out.pitch / DEG, a = y / DEG; let d = 1; for (; d < rig.out.dist; d += .6) if (O.height(P.x - Math.sin(a) * d, P.z + Math.cos(a) * d, O.lift.heroY + 1.5 + d * Math.sin(p)) > O.lift.heroY + 1.2 + d * Math.sin(p)) break; return d; };
  return {
    get on() { return left > 0; },
    // once a frame, after his hand has turned the view. true = it turns by itself right now
    step(dt, locked) {
      const turned = Math.abs(wrap(rig.yaw - yaw)); yaw = rig.yaw; if (st.dodge) { dashed = true; left = 0; return false; }
      if (dashed) { dashed = false; hand = 0; speed = 0; who = null; left = locked || !O.playing ? 0 : A.seconds; if (left) for (const e of enemies) { const t = covers(e, rig.out.dist); if (t && (!who || Math.abs(t) > Math.abs(way))) { who = e; way = t; } }
        if (!who) left = 0; else { way = Math.sign(way); const t = Math.abs(covers(who, 99)), d = Math.hypot(who.g.position.x - P.x, who.g.position.z - P.z), other = 2 * Math.asin(Math.min(1, (wide(who) + A.air) / d)) * DEG - t; if (room(rig.yaw + way * t) < Math.min(4, room(rig.yaw - way * other) - 2)) way = -way; } }
      if (left <= 0) return false; if (speed) hand += turned; left -= dt; if (hand > A.hand || locked || O.jump.air || !O.playing) { left = 0; return false; }
      const now = covers(who, 99); if (!now) { left = 0; return false; }
      let go = Math.abs(now); if (Math.sign(now) !== way) { const d = Math.hypot(who.g.position.x - P.x, who.g.position.z - P.z); go = 2 * Math.asin(Math.min(1, (wide(who) + A.air) / d)) * DEG - go; }          // the long way: it goes on the way it began, or it would rock to and fro
      speed = Math.min(A.most, speed + A.gain * dt, Math.max(A.slow, go * A.soft)); rig.drift(way * Math.min(go, speed * dt)); yaw = rig.yaw; return true;
    },
    reset() { left = 0; dashed = false; },
  };
}
