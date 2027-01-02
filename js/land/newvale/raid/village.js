// THE PEOPLE ON THE GATE. The drowned can't climb, so they are safe up there, and they help: rocks that knock a blow out of a raider's hands, and nets that hold one in place for a few seconds.
// Who and how often: HELP in js/data/land/newvale/raid.js. Stand-in bodies from the free pack, the same faces as in the village itself.
//   folk.update(dt, clock, { fight, targets, look })      targets = enemies they may aim at      folk.tess = { body, stand(), ... }      folk.cheer(on)
import * as THREE from 'three';
import { createBodies } from '../../../town/bodies.js';
import { PLACES } from '../../../data/land/newvale/buildings.js';
import { HELP, fromGate } from '../../../data/land/newvale/raid.js';
import { NEW } from '../../../data/newLooks.js'; import { GATE_CHAT as CHAT } from '../../../data/townMotions.js';
import { caughtBy } from '../../foes/raiderBrains.js';
const G = PLACES.gate, rnd = (a, b) => a + Math.random() * (b - a), mix = (a, b, k) => a + (b - a) * k;
export async function createFolk({ root, H, env, foes, beach }) {
  const home = new THREE.Group(); home.name = 'nv:raidFolk'; root.add(home); const crew = await createBodies({ scene: home, motions: true, people: HELP.people }); while (!beach.ready()) await new Promise(r => setTimeout(r, 40));
  const W = foes.W, all = HELP.people.map((p, i) => { const m = crew.get(p.id), y = G.h + beach.topAt(...p.at), [x, z] = fromGate(...p.at); m.root.position.set(x, y, z); m.root.rotation.y = G.yaw; m.idle = 'stand'; m.pose('watch'); return { p, m, y, x, z, home: true, wait: p.does === 'net' ? HELP.net.first + i * 3 : rnd(1.5, 4), act: null, t: 0 }; }), tess = all.find(a => a.p.id === 'tess');
  const own = o => { o.userData.painted = true; o.castShadow = true; o.frustumCulled = false; o.position.y = -300; root.add(o); return o; };
  const rocks = Array.from({ length: 5 }, (_, i) => { const o = own(beach.mesh(['Rock_A', 'Rock_B', 'Rock_C'][i % 3])); o.geometry = beach.parts['Loose' + i % 3] || o.geometry; o.scale.setScalar(1.5); return { o, busy: false }; }), nets = Array.from({ length: 2 }, () => ({ o: own(beach.mesh('Net_Fallen')), busy: false }));
  const good = (e, reach, a) => !e.dead && !e.staged && e.g.visible && H.groundAt(e.g.position.x, e.g.position.z) > .4 && Math.hypot(e.g.position.x - a.x, e.g.position.z - a.z) < reach;
  const pick = (a, S, N, net) => { let best = null, far = 1e9; for (const e of S.targets) { if (!good(e, N.reach, a) || e.taker || net && (e.held > 0 || foes.live.get(e)?.state === 'caught')) continue; const d = Math.hypot(e.g.position.x - W.P.x, e.g.position.z - W.P.z) * (net ? 1 : .5) + rnd(0, 7); if (d < far) { far = d; best = e; } } return best; };
  function throwRock(a, e) {
    const q = rocks.find(r => !r.busy); if (!q) return; const N = HELP.rock, f = foes.live.get(e), p = e.g.position, lead = e.mv ? (e.spd || 2) * .55 : 0, fa = f?.face || 0; q.busy = true; q.t = 0; q.from = [a.m.root.position.x, a.m.root.position.y + 1.9, a.m.root.position.z]; q.to = [p.x + Math.sin(fa) * lead, p.z + Math.cos(fa) * lead]; q.e = e; env.sfx('swing', { pitch: .8, volume: .25 });
  }
  function landRock(q) {
    q.busy = false; q.o.position.y = -300; const N = HELP.rock, [x, z] = q.to; W.bits.spray('dust', x, .2, z, 5, ['#f2d9a4', '#e0bd84'], { speed: 2, up: 1.4, size: .45, life: .5, pull: 1 }); W.bits.spray('chip', x, .3, z, 6, ['#6d7487', '#9aa6b8'], { speed: 2.8, up: 3, size: .12, life: .6 }); if (Math.hypot(x - W.P.x, z - W.P.z) < 22) env.sfx('block', { pitch: .55, volume: .45 });
    for (const e of S0.targets) if (!e.proof && good(e, 99, tess) && Math.hypot(e.g.position.x - x, e.g.position.z - z) < N.r + .3 * (e.def.size || 1)) { const d = Math.min(N.most, e.max * N.share); e.hp = Math.max(Math.min(e.hp, e.max * .06 + 1), e.hp - d); if (e.type !== 'hauler') e.stun = Math.max(e.stun || 0, N.stun); }
  }
  function throwNet(a, e) { const q = nets.find(r => !r.busy); if (!q) return false; const p = e.g.position; q.busy = true; q.t = 0; q.held = null; q.from = [a.m.root.position.x, a.m.root.position.y + 1.8, a.m.root.position.z]; q.to = [p.x, p.z]; q.mark = W.marks.add({ shape: 'safe', x: p.x, z: p.z, r: HELP.net.r, wind: HELP.net.fly }); env.sfx('swing', { pitch: .5, volume: .4 }); return true; }
  // while nothing is going on they stand turned to each other and take turns talking (recorded motion, switch `townMotions`)
  const chats = NEW.townMotions ? CHAT.pairs.map(ids => ({ two: ids.map(id => all.find(a => a.p.id === id)), on: false, n: 0, talks: false, left: rnd(0, 2) })) : [];
  const turnTo = (a, yaw, dt) => { const r = a.m.root.rotation, d = Math.atan2(Math.sin(yaw - r.y), Math.cos(yaw - r.y)); r.y += Math.sign(d) * Math.min(Math.abs(d), dt * 1.8); };
  function chat(dt, S) {
    for (const c of chats) {
      const [a, b] = c.two, ok = S.calm && !cheer && a.home && b.home && !a.act && !b.act, seen = ok && Math.hypot(W.P.x - (a.x + b.x) / 2, W.P.z - (a.z + b.z) / 2) < CHAT.near;
      if (!ok || seen) { if (c.on) { c.on = false; for (const q of c.two) { q.m.say(false); if (!S.look) q.m.look(null); } } for (const q of c.two) if (S.calm && q.home && !q.act) turnTo(q, G.yaw, dt); else if (!S.calm && q.home && !q.act && q.turned) { q.m.root.rotation.y = G.yaw; q.turned = false; } continue; }
      c.on = true; if ((c.left -= dt) < 0) { c.talks = !c.talks; if (c.talks) c.n = 1 - c.n; c.left = rnd(...(c.talks ? CHAT.turn : CHAT.pause)); }
      c.two.forEach((q, i) => { const o = c.two[1 - i], w = Math.atan2(o.x - q.x, o.z - q.z), d = Math.atan2(Math.sin(w - G.yaw), Math.cos(w - G.yaw)); turnTo(q, G.yaw + d * CHAT.lean, dt); q.turned = true; q.m.look(o.x, o.z); q.m.say(c.talks && i === c.n); });
    }
  }
  let S0 = { targets: [], fight: false }, cheer = false, slow = 0;
  const flyTo = (q, k, high) => [mix(q.from[0], q.to[0], k), mix(q.from[1], H.groundAt(...q.to), k) + high * 4 * k * (1 - k), mix(q.from[2], q.to[1], k)];
  const me = {
    all, tess, nets, crew,
    cheer(on) { cheer = on; for (const a of all) if (a.home) a.m.pose(on ? 'cheer' : 'watch'); },
    put(a) { a.home = true; a.m.root.position.set(a.x, a.y, a.z); a.m.root.rotation.set(0, G.yaw, 0); a.m.body.rotation.x = 0; a.m.walk(false); a.m.pose(cheer ? 'cheer' : 'watch'); a.act = null; a.wait = rnd(3, 6); },
    clear() { for (const q of [...rocks, ...nets]) { q.busy = false; q.held = null; q.o.position.y = -300; } },
    // the net that is on somebody right now goes where he goes
    drape(q, e, tall) { const p = e.g.position; q.o.position.set(p.x, H.groundAt(p.x, p.z) + .02, p.z); q.o.rotation.set(0, q.turn || 0, 0); q.o.scale.set(.92, tall / 1.0, .92); },
    update(dt, clock, S) {
      S0 = S; for (const a of all) {
        if (!a.home) continue; if (S.look) a.m.look(S.look.x, S.look.z); a.wait -= dt * (S.fight ? 1 : 0); if (cheer) continue; if (!a.act) a.m.pose(S.calm ? '' : 'watch');
        if (a.act) { a.t += dt; const up = a.p.does === 'net' ? .75 : .55; if (!a.done && a.t > up) { a.done = true; a.m.pose(a.p.does === 'net' ? 'letGo' : 'hurl'); if (!a.act.dead) a.p.does === 'net' ? throwNet(a, a.act) : throwRock(a, a.act); } if (a.t > up + .7) { a.act = null; a.m.pose('watch'); } continue; }
        if (!S.fight || a.wait > 0 || a.busy) continue; const net = a.p.does === 'net', N = net ? HELP.net : HELP.rock, e = pick(a, S, N, net); if (!e || net && nets.some(q => q.busy)) { a.wait = .8; continue; } a.wait = rnd(...N.every); a.act = e; a.t = 0; a.done = false; a.m.pose(net ? 'heave' : 'windUp'); a.m.root.rotation.y = Math.atan2(e.g.position.x - a.x, e.g.position.z - a.z);
      }
      for (const q of rocks) if (q.busy) { q.t += dt; const k = q.t / HELP.rock.fly; if (k >= 1) { landRock(q); continue; } const [x, y, z] = flyTo(q, k, 1.6); q.o.position.set(x, y, z); q.o.rotation.set(q.t * 9, q.t * 5, 0); }
      for (const q of nets) if (q.busy) {
        q.t += dt; const N = HELP.net; if (q.held) { q.left -= dt; if (q.held.dead || q.left <= 0 || foes.live.get(q.held)?.state !== 'caught') { q.sink = (q.sink ?? 1) - dt * 2.4; q.o.scale.y = Math.max(.04, q.o.scale.y - dt * 5); if (q.sink <= 0) { q.busy = false; q.held = null; q.sink = 1; q.o.position.y = -300; } } else me.drape(q, q.held, q.tall * (1 + .05 * Math.sin(clock * 17))); continue; }
        const k = Math.min(1, q.t / N.fly), [x, y, z] = flyTo(q, k, 2.4), s = .25 + .67 * Math.min(1, k * 1.6); if (k < 1) { q.o.position.set(x, y, z); q.o.rotation.set(.25 * Math.sin(q.t * 5), q.t * 2.4, .2); q.o.scale.set(s, s * .6, s); continue; }
        let best = null, d = N.r; for (const e of S.targets) { const L = Math.hypot(e.g.position.x - q.to[0], e.g.position.z - q.to[1]); if (good(e, 99, tess) && !e.taker && L < d) { d = L; best = e; } } q.turn = q.t * 2.4; W.bits.spray('dust', ...[q.to[0], .2, q.to[1]], 7, ['#f2d9a4', '#e0bd84'], { speed: 2.6, up: 1.2, size: .5, life: .5, pull: 1 }); env.sfx('latch', { pitch: .8, volume: .7 });
        if (best) { q.held = best; q.sink = 1; q.left = best.type === 'hauler' ? N.big : N.seconds; q.tall = best.type === 'hauler' ? 2.35 : best.type === 'tableBoy' ? 1.25 : 1.65; caughtBy(W, best, q.left); } else { q.held = { dead: true }; q.sink = 2.2; q.o.position.set(q.to[0], H.groundAt(...q.to) + .02, q.to[1]); q.o.scale.set(.92, .12, .92); }
      }
      chat(dt, S); crew.update(dt, W.P);
      // SPEED: up on the wall their shadows fall on nothing one can see, and from the sand nobody sees the ink line. Tess on the beach has both
      if ((slow -= dt) < 0) { slow = .3; for (const a of all) { const down = !a.home, d = Math.hypot(a.m.root.position.x - W.P.x, a.m.root.position.z - W.P.z); a.m.root.traverse(o => { if (o.userData.ol) o.visible = down && d < 18; else if (o.isMesh) o.castShadow = down; }); } }
    },
  };
  return me;
}
