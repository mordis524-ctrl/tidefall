// THE PEACEFUL HERDS OF BELLWAKE (switch `wanderers`): who stands where, and how they spend the day. Places and numbers: js/data/wanderers.js.
// Meadowbacks wander from one patch of grass to the next, eat, and lift their heads when you come close. Tiptoes walk in a line behind the first one;
// when you stand still and they see you, all of them stand still too, one foot in the air, as if you couldn't see them. Rules of being left in
// peace: js/peace/peace.js. What they do when somebody hit them: js/land/foes/wanderBrains.js.
import { DAYS, HERDS as H, PEACE } from '../data/wanderers.js';
import { stand } from '../zones/bellwake.js';
import { settle } from '../peace/peace.js';
import { ENEMIES } from '../data/enemies.js';

const S = Math.sin, C = Math.cos, R = (a, b) => a + Math.random() * (b - a), turn = (a, b, m) => a + Math.max(-m, Math.min(m, Math.atan2(S(b - a), C(b - a))));
export function createHerds(env) {
  const P = env.player.position, herds = H.list.map((spec, id) => ({ ...spec, id, foes: null, ready: 0, trail: [], day: DAYS[spec.kind] })); let clock = 0, still = 0, x0 = P.x, z0 = P.z;
  const far = (x, z) => Math.hypot(P.x - x, P.z - z), at = e => e.g.position;
  // one step toward (x, z): true while it gets somewhere
  function go(e, p, x, z, v, dt, spin = 3) {
    const q = at(e), dx = x - q.x, dz = z - q.z, l = Math.hypot(dx, dz); if (l < .12) return false; e.face = turn(e.face, Math.atan2(dx, dz), dt * spin);
    const s = Math.min(l, v * dt), u = q.x + S(e.face) * s, w = q.z + C(e.face) * s; e.spd = v; if (!stand(u, w)) return false; p.x = u; p.z = w; return true;
  }
  function spot(h, e) { for (let i = 0; i < 12; i++) { const a = R(0, 6.283), d = h.r * Math.sqrt(Math.random()), x = h.at[0] + S(a) * d, z = h.at[1] + C(a) * d; if (stand(x, z) && stand(x + 1, z) && stand(x - 1, z) && !h.foes.some(o => o !== e && !o.dead && Math.hypot((o.goal?.[0] ?? at(o).x) - x, (o.goal?.[1] ?? at(o).z) - z) < h.day.gap)) return [x, z]; } return [...h.at]; }
  const days = {
    meadowback(h, e, p, dt) {
      const D = h.day, m = e.day ??= { act: 'graze', t: R(0, 6), rest: 0, stuck: 0 }, d = far(at(e).x, at(e).z); m.t -= dt; m.rest -= dt;
      if (d < D.near && m.rest <= 0 && m.act !== 'look') { m.act = 'look'; m.t = R(...D.looks); m.rest = D.again + m.t; if (Math.random() < .6) env.sfx('meadowLow'); }
      e.calm.mood = m.act === 'walk' ? null : m.act;
      if (m.act === 'look') { e.face = turn(e.face, Math.atan2(P.x - at(e).x, P.z - at(e).z), dt * .7); if (m.t <= 0) { m.act = 'graze'; m.t = R(...D.graze); } return false; }
      if (m.act === 'graze' || m.act === 'idle') { if (m.t > 0) return false; if (m.act === 'graze' && Math.random() < .4) { m.act = 'idle'; m.t = R(...D.stand); return false; } e.goal = spot(h, e); m.act = 'walk'; m.stuck = 0; m.x = at(e).x; m.z = at(e).z; m.t = 14; return false; }
      const on = go(e, p, ...e.goal, D.walk, dt, 1.1); m.stuck = Math.hypot(at(e).x - m.x, at(e).z - m.z) < D.walk * dt * .3 ? m.stuck + dt : 0; m.x = at(e).x; m.z = at(e).z;
      if (!on || m.t <= 0 || m.stuck > .8 || Math.hypot(e.goal[0] - at(e).x, e.goal[1] - at(e).z) < .5) { m.act = 'graze'; m.t = R(...D.graze); } return on;
    },
    // the first one leads, everybody else walks where he has walked
    tiptoe(h, e, p, dt) {
      const D = h.day, line = h.line || h.foes, i = line.indexOf(e), m = h.mood; if (i < 0) return false;
      if (m.act === 'freeze') { e.calm.mood = 'freeze'; e.calm.k = 1; return false; }
      if (m.act === 'peck') { e.calm.mood = 'graze'; e.calm.k = (clock * .9 + i * .37) % 1; return false; } e.calm.mood = null;
      const v = m.hurry > 0 ? D.hurry : D.walk;
      if (!i) { const on = go(e, p, ...h.goal, v, dt, 3.4); if (!on || Math.hypot(h.goal[0] - at(e).x, h.goal[1] - at(e).z) < .6 || (h.lost = Math.hypot(at(e).x - h.lx, at(e).z - h.lz) < v * dt * .3 ? (h.lost || 0) + dt : 0) > .6) { h.goal = spot(h, e); h.lost = 0; } h.lx = at(e).x; h.lz = at(e).z; return on; }
      const want = i * D.gap; let sum = 0, q = at(line[0]), T = h.trail, to = null; for (let k = T.length - 1; k >= 0 && !to; k--) { sum += Math.hypot(T[k][0] - q.x, T[k][1] - q.z); q = { x: T[k][0], z: T[k][1] }; if (sum >= want) to = T[k]; }
      if (!to) { const a = at(line[i - 1]); if (Math.hypot(a.x - at(e).x, a.z - at(e).z) < D.gap) return false; to = [a.x, a.z]; } const l = Math.hypot(to[0] - at(e).x, to[1] - at(e).z); return l > .15 && go(e, p, ...to, v * Math.min(1.5, .55 + l), dt, 7);
    },
  };
  function place(h) {
    const [x, z] = h.at; h.trail = []; h.lost = 0; h.mood = { act: 'walk', t: R(...(h.day.stroll || [5, 9])), hurry: 0 };
    h.foes = Array.from({ length: h.n }, (_, i) => { const e = env.local(h.kind, h.kind === 'tiptoe' ? x : x + S(i * 2.6 + h.id) * 3.2 * Math.min(1, i + .4), h.kind === 'tiptoe' ? z - i * h.day.gap : z + C(i * 2.6 + h.id) * 3.2 * Math.min(1, i + .4)); e.spawn = 1; e.g.scale.setScalar(1); e.face = h.kind === 'tiptoe' ? 0 : R(0, 6.283); e.g.rotation.y = e.face; e.herd = h; settle(e, h, (o, p, dt) => days[h.kind](h, o, p, dt)); return e; });
    h.goal = spot(h, h.foes[0]); h.line = h.foes;
  }
  function remove(h) { for (const e of h.foes || []) if (!e.dead) e.dead = .001; h.foes = null; }
  // the line thinks as one: do they see him, does he stand still
  function mood(h, dt) {
    const D = h.day, m = h.mood, line = h.line = h.foes.filter(e => !e.dead && e.peace); if (!line.length) return; const near = Math.min(...line.map(e => far(at(e).x, at(e).z))), first = at(line[0]), T = h.trail, end = T.at(-1);
    if (!end || Math.hypot(first.x - end[0], first.z - end[1]) > .25) { T.push([first.x, first.z]); if (T.length > 90) T.shift(); }
    m.t -= dt; m.hurry -= dt; m.wait = (m.wait || 0) - dt;
    if (near < D.shy && still < .3) { m.act = 'walk'; m.hurry = 1.4; m.t = Math.max(m.t, 3); if (m.wait < -2) { const a = Math.atan2(first.x - P.x, first.z - P.z), x = first.x + S(a) * 6, z = first.z + C(a) * 6; h.goal = stand(x, z) && Math.hypot(x - h.at[0], z - h.at[1]) < h.r + 5 ? [x, z] : spot(h, line[0]); m.wait = 0; env.sfx('tipAlarm'); } return; }
    if (m.act === 'freeze') { if (still < .15 || m.t <= 0) { m.act = 'walk'; m.t = R(...D.stroll); m.shut = m.t <= 0 ? 0 : still > .1 ? 6 : 0; } return; }
    if (still < .1) m.shut = 0; if (near < D.sees && still > .22 && !(m.shut > 0)) { m.act = 'freeze'; m.t = R(...D.freeze); m.shut = 99; env.sfx('tipPeep'); return; }
    if (m.t <= 0) { m.act = m.act === 'walk' ? 'peck' : 'walk'; m.t = R(...(m.act === 'peck' ? D.peck : D.stroll)); }
  }
  return {
    herds, spots: H.list.map(h => h.at),
    reset() { for (const h of herds) { remove(h); h.ready = 0; } },
    update(dt, busy = false) {
      clock += dt; const v = Math.hypot(P.x - x0, P.z - z0) / Math.max(dt, 1e-3); x0 = P.x; z0 = P.z; still = v < .25 ? still + dt : 0;
      for (const h of herds) {
        const d = far(...h.at);
        if (!h.foes) { if (!busy && d < H.place && clock >= h.ready && (d > H.place - 12 || clock < 3 || h.ready === 0) && ENEMIES[h.kind]) place(h); continue; }
        if (h.foes.every(e => e.dead)) { h.foes = null; h.ready = clock + H.again; continue; }
        if (busy || d > H.remove) { remove(h); h.ready = Math.min(h.ready || clock, clock); continue; }
        const up = h.foes.filter(e => !e.dead && !e.peace);
        if (up.length) { h.over = d > PEACE.leash || env.st.dead ? (h.over || 0) + dt : 0; if (h.over > PEACE.calm) { h.over = 0; for (const e of up) { settle(e, h, (o, p, t) => days[h.kind](h, o, p, t)); e.day = null; e.goal = null; } h.trail = []; h.mood.act = 'walk'; h.goal = [...h.at]; } }
        for (const e of h.foes) if (e.peace && !e.dead) { if (e.stun > 0) e.stun = 0; if (e.hp < e.max) e.hp = Math.min(e.max, e.hp + e.max * .12 * dt); }
        if (h.kind === 'tiptoe') mood(h, dt);
      }
    },
  };
}
