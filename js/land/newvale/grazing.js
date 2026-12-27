// HALFSTORM'S PEACEFUL MONSTERS: they eat, look up, and walk on a little. Nobody helps or hits them by accident (js/peace/peace.js); whoever hits one has the whole group against him.
//   graze(group, camp, env)   camp = { at, r, stand(x, z) }     mend(group) after a fight that led too far: they walk home and forget it
import { settle } from '../../peace/peace.js';
const S = Math.sin, C = Math.cos, R = (a, b) => a + Math.random() * (b - a), turn = (a, b, m) => a + Math.max(-m, Math.min(m, Math.atan2(S(b - a), C(b - a))));
const SEES = 6, LOOKS = [1.4, 2.6], EATS = [3.5, 9], WALK = .95;
export function graze(group, camp, env) {
  const P = env.player.position, herd = { foes: group }, r = camp.r || 6;
  function spot(e) { for (let i = 0; i < 12; i++) { const a = R(0, 6.283), d = r * Math.sqrt(Math.random()), x = camp.at[0] + S(a) * d, z = camp.at[1] + C(a) * d; if (camp.stand(x, z) && !group.some(o => o !== e && !o.dead && Math.hypot((o.goal?.[0] ?? 1e9) - x, (o.goal?.[1] ?? 1e9) - z) < 2.6)) return [x, z]; } return [e.g.position.x, e.g.position.z]; }
  function day(e, p, dt) {
    const q = e.g.position, m = e.day ??= { act: 'graze', t: R(0, 6), rest: 0 }, near = Math.hypot(P.x - q.x, P.z - q.z); m.t -= dt; m.rest -= dt; e.calm.mood = m.act === 'graze' ? 'graze' : null;
    if (e.hp < e.max) e.hp = Math.min(e.max, e.hp + e.max * .15 * dt); if (near < SEES && m.rest <= 0 && m.act !== 'look') { m.act = 'look'; m.t = R(...LOOKS); m.rest = m.t + R(6, 11); }
    if (m.act === 'look') { e.face = turn(e.face, Math.atan2(P.x - q.x, P.z - q.z), dt * 1.8); if (m.t < 0) { m.act = 'graze'; m.t = R(...EATS); } return false; }
    if (m.act === 'graze') { if (m.t > 0) return false; e.goal = spot(e); m.act = 'walk'; m.t = 9; return false; }
    const dx = e.goal[0] - q.x, dz = e.goal[1] - q.z, l = Math.hypot(dx, dz), home = Math.hypot(q.x - camp.at[0], q.z - camp.at[1]) > r + 4; if (l < .4 || m.t < 0) { m.act = 'graze'; m.t = R(...EATS); return false; }
    e.face = turn(e.face, Math.atan2(dx, dz), dt * 2.4); e.spd = WALK * (home ? 3 : 1); const s = Math.min(l, e.spd * dt), x = q.x + S(e.face) * s, z = q.z + C(e.face) * s; if (!camp.stand(x, z)) { m.t = 0; m.act = 'graze'; return false; } p.x = x; p.z = z; return true;
  }
  group.forEach(e => { if (e.dead) return; settle(e, herd, day); e.spawn = 1; e.g.scale.setScalar(1); e.face = e.face ?? R(0, 6.283); e.g.rotation.y = e.face; });
}
