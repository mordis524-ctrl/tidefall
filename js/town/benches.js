// NOLAN SITS DOWN on a town's benches while the hours go by (switch `benchSit`). js/town/town.js makes one and calls sit() from the line "Sit until evening". For any town whose data has `sits` and bench places.
//   const benches = createBenches({ env, clock, H, places, people, talking })
//   benches.sit(at, () => clock.skip(20))      he walks there, sits down, the second thing happens once he sits, and he stands up when clock.flying is over
//   benches.on = he is at it      benches.update(dt) before the hero moves      benches.stop()
// The motion: js/looks/sitMotion.js. It is laid over his own clips through heroModel.over. Only for a hero whose motions are fitted (WHO); anybody else waits standing, as before.
import { NEW } from '../data/newLooks.js';
import { createSit, sitClips } from '../looks/sitMotion.js';

const WHO = { heroNolan: 'nolan' }, SEAT = .506, ROOM = .5 /* between two people */, SPOTS = [0, .45, -.45, .9, -.9], SOFT = .3, END = 1.75, TURN = 6, REST = 1.1 /* seconds he sits at least */;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), soft = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
export function createBenches({ env, clock, H, places, people, talking }) {
  const { player, st } = env, P = player.position, { G } = env.game, hero = () => G.filmKit?.hero /* js/heroModel.js */, list = Object.values(places).filter(q => /^bench/.test(q.id) && q.seat); let clips = null, sit = null, body = null, now = null;
  sitClips('nolan').then(c => { clips = c; }).catch(e => console.warn('benches:', e.message));
  const known = () => { const b = NEW.newNolan && clips && hero()?.body; return b && WHO[b.userData.modelKey] ? b : null; };
  function ready() { const b = known(); if (!b) return false; if (b !== body) { body = b; sit = createSit(b, clips); } return true; }
  const D = .556;          // where he stands before he sits: this far in front of the middle of the bench (0.436, out of the motion, + .12: he sits a little toward the front)
  const free = (x, z) => H.walk(x, z) && env.circles.every(c => Math.hypot(c.x - x, c.z - z) > c.r + .3);
  // a place on this bench where nobody sits or stands, and if there is a choice, not where somebody always sits
  function spot(at) {
    const q = list.find(q => Math.hypot(q.seat[0] - at[0], q.seat[1] - at[1]) < 1.2); if (!q) return null; const a = q.face, taken = people().filter(b => b.root.visible && !b.home).map(b => { const o = b.seated?.() || [b.root.position.x, b.root.position.z]; return o; });
    let best = null, most = -1; for (const s of SPOTS) { const x = at[0] + Math.cos(a) * s, z = at[1] - Math.sin(a) * s, near = Math.min(9, ...taken.map(o => Math.abs((o[0] - x) * Math.cos(a) - (o[1] - z) * Math.sin(a)) + (Math.hypot(o[0] - x, o[1] - z) > 1.3 ? 9 : 0))), own = Math.min(1, ...list.filter(o => Math.hypot(o.seat[0] - at[0], o.seat[1] - at[1]) < 1.2).map(o => Math.hypot(o.seat[0] - x, o.seat[1] - z))); const v = Math.min(near, 1) * 2 + own; if (near >= ROOM && v > most + .01 && free(x + Math.sin(a) * D, z + Math.cos(a) * D)) { most = v; best = [x, z]; } }
    return best && { x: best[0], z: best[1], face: a };
  }
  const over = {
    before() { if (now?.laid) { body.position.copy(now.was); now.laid = false; } for (const [b, q] of raw) b.quaternion.copy(q); raw.length = 0; if (hip) { hip[0].position.copy(hip[1]); hip = null; } },          // a clip doesn't write a bone again that stands still
    after(b, dt) {
      if (!now || b !== body) return; const n = now; n.t += dt; if (n.step === 'go') return;
      P.x = n.x; P.z = n.z; const L = sit.long; if (n.step === 'turn') { const d = wrap(n.face - player.rotation.y), go = Math.min(Math.abs(d), TURN * dt); player.rotation.y += Math.sign(d) * go; if (Math.abs(d) > .02) return; n.step = 'down'; n.t = 0; } player.rotation.y = n.face;
      let clip = 'SitDown', t = n.t, k = soft(n.t / SOFT);
      if (n.step === 'down' && n.t >= L.SitDown) { n.step = 'sits'; n.t = 0; n.then?.(); n.then = null; } if (n.step === 'sits') { clip = 'SitIdle'; t = n.t % L.SitIdle; k = 1; if (n.t > REST && (!clock.flying || talking())) { n.step = 'up'; n.t = 0; } }          // the clips begin where the last one ends
      if (n.step === 'up') { clip = 'StandUp'; t = n.t; k = soft((L.StandUp - n.t) / SOFT); if (n.t >= L.StandUp) { stop(); return; } }
      for (const o of Object.values(sit.bones)) raw.push([o, o.quaternion.clone()]); hip = [sit.bones.Hips, sit.bones.Hips.position.clone()]; n.was.copy(b.position); n.laid = true; b.position.z -= sit.ahead * k; sit.pose(clip, t, { k, high: SEAT });
    },
  }, raw = []; let hip = null;
  function stop() { if (!now) return; now = null; }
  return {
    get on() { return !!now; }, get step() { return now?.step || null; }, ready, stop, spot, get fit() { return sit; },
    sit(at, then) {
      const s = ready() && spot(at); if (!s) return then(); hero().over = over; const x = s.x + Math.sin(s.face) * D, z = s.z + Math.cos(s.face) * D;
      const F = [Math.sin(s.face), Math.cos(s.face)], dx = P.x - at[0], dz = P.z - at[1], ahead = dx * F[0] + dz * F[1], side = dx * F[1] - dz * F[0], way = [[x, z]];
      if (ahead < .3) {          // he comes from behind: around the end of the bench, the near one if nothing stands there
        const end = u => [.55, -.1].map(d => [at[0] + F[1] * u + F[0] * d, at[1] - F[0] * u + F[1] * d]), u = side < 0 ? -END : END, ends = [end(u), end(-u)].find(e => e.every(q => free(...q))) || end(u); way.unshift(ends[1], ends[0]);
      }
      now = { x, z, way, face: s.face, step: 'go', t: 0, then, was: body.position.clone(), laid: false }; env.walkTo(...way[0]);
    },
    update(dt) {
      if (!now && clips && known() && known() !== body) ready();          // SPEED: fitted behind the loading screen
      if (!now) return; if (st.dead || body !== hero()?.body) return stop();
      if (now.step === 'go') { const w = now.way, d = Math.hypot(P.x - w[0][0], P.z - w[0][1]); if (w.length > 1) { if (d < .35) { w.shift(); now.t = 0; env.walkTo(...w[0]); } else if (now.t > 2.2) { const f = now.then; stop(); f?.(); } return; } if (d < .22) { now.step = 'turn'; now.t = 0; G.moving = G.held = false; } else if (now.t > 2.2) { const f = now.then; stop(); f?.(); return; } else return; }          // something is in his way: he waits standing
      st.frozen = Math.max(st.frozen || 0, .12); st.target = null; G.moving = G.held = false;
    },
  };
}
