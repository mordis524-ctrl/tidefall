// WHAT EACH ROOM OF THE ICE CAVERNS DOES (the map: js/data/dungeons/iceCaverns.js, the director: js/runs/mapDirector.js).
// Same outside as js/runs/keepRooms.js: host() only writes S.flags and S.open, flag() and frame() run in both browsers. The one thing that
// moves between messages is the Ice Giant on his hunt (js/runs/hunt.js).
import { createHunt } from './hunt.js';
const hyp = Math.hypot;
// his visit in the Knocking Hall, in seconds: three knocks, through the wall, two blows, out again
const K = { knocks: [0, .9, 1.8], breaks: 2.8, walk1: 4, warn1: 4.1, hit1: 5, walk2: 6.3, warn2: 6.4, hit2: 7.3, picks: 7.5, go: 8.3, out: 9.8, end: 10.8 };

export function iceRules(D, looks) {
  const { map: M, layout: L, hooks, by, say } = D, T = M.thin, Z = M.sleds, A = M.stand, N = M.knock;
  const at = (id, [dx, dz]) => ({ x: by[id].c[0] + dx, z: by[id].c[1] + dz }), near = (h, p, d) => hyp(h.x - p.x, h.z - p.z) < d;
  const thin = T.spots.map(p => at('wide', p)), ropes = Z.x.map(x => at('slope', [x, Z.rope])), stand = at('cuts', A.at), egg = at('den', M.egg.at), door = L.gates.find(g => g.path.id === 'final'), hole = L.gates.find(g => g.path.id === 'cacheway');
  const wallZ = by.knocking.c[1] - by.knocking.rz, wall = k => ({ x: by.knocking.c[0] + N.spots[k], z: wallZ }), p1 = at('knocking', [-6, -.6]), p2 = at('knocking', [2.4, 2.4]);
  let hold = {}, knockT = -1, done1 = 0, holeT = [], sleds = [], again = 0, wasIn = false, sinkT = -1, quietT = 0, told = {}, passT = -1, mine = 0;
  const hunt = createHunt(M.hunt, L, { hooks: { tell: hooks.tell, lost: () => hooks.say(say.lost) },   // (say = both players read it)
    onSwing(p, hit) { const F = D.S.flags; if (hyp(p.x - hole.x, p.z - hole.z) < M.hunt.wallReach && !D.S.open.cacheway) { D.S.open.cacheway = 1; F.bumped = 1; } else if (!hit) F.miss = (F.miss || 0) + 1; },
    onEnd() { again = M.hunt.again; hooks.say(say.gone); } });
  looks?.build?.({ thin, ropes, stand, egg, door, hole, wall, p1, p2, hunt });
  const stood = (key, heroes, p, d, sec, dt) => { hold[key] = heroes.some(h => near(h, p, d)) ? (hold[key] || 0) + dt : 0; return hold[key] >= sec; };
  const done = (S, id) => S.st[by[id].i] === 'cleared', active = (S, id) => S.st[by[id].i] === 'active';

  function host(dt, S, heroes) {
    const F = S.flags;
    // 1 something large walks past behind the wall
    if (!F.pass && heroes.some(h => L.roomAt(h.x, h.z)?.id === 'mouth')) { passT = passT < 0 ? 0 : passT + dt; if (passT > 2.5) F.pass = 1; }
    // 2 three knocks inside the wall
    if (!F.knock && active(S, 'knocking') && D.waves().wave >= 1 && !D.waves().queued) F.knock = 1;
    if (F.knock && !F.out && knockT >= K.picks) F.out = heroes.some(h => near(h, wall('den'), N.stand)) ? 'den' : 'out';
    if (F.out === 'den' && knockT >= K.out && !S.open.denway) S.open.denway = 1;
    if (!F.egg && stood('egg', heroes, egg, M.egg.reach, .3, dt)) F.egg = 1;
    // 3 the lake: thin ice carries you, but nobody heavy
    thin.forEach((p, k) => { if (holeT[k] > 0 && (holeT[k] -= dt) <= 0) F['hole:' + k] = 0; });
    for (const e of hooks.foes()) if (!e.dead && T.heavy.includes(e.type) && e.spawn >= 1 && !e.calm) thin.forEach((p, k) => { if (!e.dead && hyp(e.g.position.x - p.x, e.g.position.z - p.z) < T.r) { F['hole:' + k] = 1; holeT[k] = T.shut; hooks.damage(e, e.hp + e.max); } });
    // 5 he comes after you in the Narrow
    again -= dt; const deep = heroes.some(h => L.roomAt(h.x, h.z) === by.narrow && !hunt.hidden(h) && by.narrow.hall.along(h.x, h.z).s > M.hunt.from);
    if (!hunt.on && deep && again <= 0 && (F.chase || 0) < M.hunt.times && (!F.chase || !S.open.cacheway) && !(done(S, 'giant'))) { F.chase = (F.chase || 0) + 1; hunt.start(); }
    hunt.host(dt, heroes);
    // 6 stand still on the empty stand
    if (!F.still && stood('stand', heroes, stand, A.reach, A.seconds, dt)) F.still = 1;
    // 7 cut a rope and the sled goes down through everyone
    if (S.st[by.slope.i] !== 'ahead') ropes.forEach((p, k) => { if (!F['sled:' + k] && stood('rope' + k, heroes, p, Z.reach, Z.hold, dt)) F['sled:' + k] = 1; });
    // 8 at 30 percent the ice breaks under him
    const b = F.mini ? null : hooks.boss(); if (b && b.type === M.sinks.boss && !b.dead && !b.dying) {
      if (!b.tired) { b.tired = true; const cost = Math.min(M.tired.most, (F.miss || 0) * M.tired.miss + (F.bumped ? M.tired.wall : 0)); if (cost > 0) b.hp = Math.round(b.max * (1 - cost)); }
      if (!F.sinks && b.hp <= b.max * M.sinks.at && !(b.lift > .5)) F.sinks = 1;
      if (F.sinks) { b.stun = Math.max(b.stun, .5); b.hp = Math.max(1, b.hp); if (sinkT > M.sinks.seconds) { b.buried = true; hooks.kill(b); } }
    }
    // the last door
    if (F.mini && done(S, 'rack') && D.last()) S.open.final = 1; else if (!F.home && done(S, 'rack') && F.mini && heroes.some(h => near(h, door, 6.5))) F.home = 1;
  }

  const homeSpot = () => at('rack', [-3.4, 4.4]), bossSpot = () => at('rack', by.rack.def.bossChest), xz = p => [p.x, p.z];
  function flag(name, v, quiet) {
    const [what, k] = name.split(':'); looks?.flag?.(name, v, quiet, D.S);
    if (quiet) { if (what === 'mini' && v) hooks.bossChest(...xz(bossSpot())); if (what === 'home' && v) hooks.home(...xz(homeSpot())); return; }
    if (what === 'pass') looks?.pass?.();
    else if (what === 'knock' && v) { knockT = 0; done1 = 0; hooks.toast(say.knock); }
    else if (what === 'hole' && v) { hooks.sfx('iceCrack'); hooks.sfx('shatter', { volume: .6 }); hooks.splash(thin[k].x, thin[k].z); }
    else if (what === 'miss') { hooks.toast(say.miss); hooks.sfx('iceCrack'); }
    else if (what === 'chase' && v) { hooks.sfx('roar'); hooks.toast(say.chase); }
    else if (what === 'egg') { hooks.egg(M.egg.pet, say.egg, say.eggOwned, egg); hooks.secret('egg'); }
    else if (what === 'sled' && v) { sleds.push({ k: +k, x: ropes[k].x, z: ropes[k].z - 1.4, hit: new Set(), me: false }); hooks.sfx('gateOpen', { volume: .7 }); if (!told.sled) { told.sled = 1; hooks.toast(say.sled); } }
    else if (what === 'still') { hooks.aura(A.aura, say.still); hooks.secret('still'); }
    else if (what === 'sinks' && v) { sinkT = 0; hooks.banner(say.sunk, 'victory', 3); hooks.toast(say.sinks); hooks.sfx('iceCrack'); hooks.sfx('glacier', { volume: .7 }); hooks.shake(.6); }
    else if (what === 'mini') { hooks.potions(0, 4); setTimeout(() => hooks.toast(say.barred), 3400); hooks.bossChest(...xz(bossSpot())); }
    else if (what === 'home') { hooks.toast(say.home); hooks.home(...xz(homeSpot())); }
  }

  // a blow on the floor at p, felt by this browser's own hero
  function blow(p, r) { hooks.sfx('slam'); hooks.shake(.3); looks?.crack?.(p, r); if (near(D.me(), p, r) && !hooks.inAir()) { hooks.burn(M.hunt.blow, M.hunt.spare); hooks.knock(p.x, p.z, 2.4); } }
  function visit(dt, S) {   // his visit in the hall, the same clock in both browsers
    const t0 = knockT; knockT += dt; const passed = v => t0 < v && knockT >= v || (v === 0 && t0 === 0), inn = wall('in'), out = wall(S.flags.out || 'out'), mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }), go = (a, b, from, to) => looks?.giant?.walk(mix(a, b, Math.max(0, Math.min(1, (knockT - from) / (to - from)))), Math.atan2(b.x - a.x, b.z - a.z), true);
    for (const k of K.knocks) if (passed(k)) { hooks.sfx('iceThud'); hooks.shake(.12); looks?.dust?.(inn); }
    const from = { x: inn.x, z: inn.z - 2.4 }, f1 = { x: p1.x, z: p1.z - 2.4 }, f2 = { x: p2.x, z: p2.z - 2.4 }, away = { x: out.x, z: out.z - 3.4 };
    if (passed(K.breaks)) { hooks.sfx('iceBurst'); hooks.sfx('shatter'); hooks.shake(.5); looks?.smash?.('in'); looks?.giant?.show(from, 0); }
    if (knockT > K.breaks && knockT < K.walk1) go(from, f1, K.breaks, K.walk1);
    if (passed(K.warn1)) looks?.giant?.swing(f1, 0, p1, N.reach, K.hit1 - K.warn1); if (passed(K.hit1)) { blow(p1, N.reach); strike(p1); }
    if (knockT > K.hit1 + .3 && knockT < K.walk2) go(f1, f2, K.hit1 + .3, K.walk2);
    if (passed(K.warn2)) looks?.giant?.swing(f2, 0, p2, N.reach, K.hit2 - K.warn2); if (passed(K.hit2)) { blow(p2, N.reach); strike(p2); }
    if (knockT > K.go && knockT < K.out) go(f2, out, K.go, K.out); if (passed(K.out)) { hooks.sfx('iceBurst'); hooks.shake(.4); looks?.smash?.(S.flags.out || 'out'); } if (knockT > K.out && knockT < K.end) go(out, away, K.out, K.end);
    if (passed(K.end)) { looks?.giant?.hide(); hooks.toast(say.gone); knockT = -1; if (D.host()) S.flags.out ||= 'out'; }
  }
  const strike = p => { if (D.host()) for (const e of hooks.foes()) if (!e.dead && e.spawn >= 1 && hyp(e.g.position.x - p.x, e.g.position.z - p.z) < N.reach) hooks.damage(e, e.max * .6); };

  function frame(dt, t, S) {
    const h = D.me(), room = L.roomAt(h.x, h.z)?.id;
    if (knockT >= 0) visit(dt, S);
    // ---- the hunt: his body, his blow ----
    if (!D.host()) hunt.follow(dt); const H = hunt.state;
    if (H.act && knockT < 0) { if (mine !== H.n) { mine = H.n; if (H.act === 2) { const p = hunt.target(); looks?.giant?.swing(H, H.yaw, p, M.hunt.reach, M.hunt.warn); blowAt = { p, t: M.hunt.warn }; } else if (H.act === 3) { looks?.giant?.roar(); hooks.sfx('roar', { volume: .6 }); } else if (H.act === 4) { looks?.giant?.leap(); hooks.sfx('climb'); } } looks?.giant?.walk(H, H.yaw, H.act === 1); wasIn = true; }
    else if (wasIn && knockT < 0) { wasIn = false; looks?.giant?.hide(); }
    if (blowAt && (blowAt.t -= dt) <= 0) { const p = blowAt.p; blowAt = null; blow(p, M.hunt.reach); }
    // ---- sleds ----
    for (let i = sleds.length - 1; i >= 0; i--) { const s = sleds[i], end = by.slope.c[1] + by.slope.rz - 1.6; s.v = Math.min(Z.speed, (s.v || 1) + dt * 14); s.z += s.v * dt; looks?.sled?.(s.k, s.z);
      const inWay = p => Math.abs(p.x - s.x) < Z.half && Math.abs(p.z - s.z) < 1.5; if (!s.me && inWay(h) && !hooks.inAir()) { s.me = true; hooks.burn(Z.hero, 0); hooks.knock(s.x, s.z - 1, 2.5); }
      if (D.host()) for (const e of hooks.foes()) if (!e.dead && e.spawn >= 1 && !s.hit.has(e) && inWay(e.g.position)) { s.hit.add(e); hooks.damage(e, e.max * Z.hurts); }
      if (s.z >= end) { sleds.splice(i, 1); hooks.sfx('shatter'); hooks.shake(.2); looks?.sledEnd?.(s.k); } }
    // ---- he goes under ----
    if (sinkT >= 0) { sinkT += dt; const b = hooks.boss(); if (b?.type === M.sinks.boss) { b.lift = -Math.max(0, sinkT - .5) * 3.4; looks?.sink?.(b.g.position, Math.min(1, sinkT / .6)); } if (sinkT > M.sinks.seconds + 1) sinkT = -1; }
    // ---- after him it is quiet ----
    if (S.flags.mini && ['stair', 'rack'].includes(room)) { if ((quietT -= dt) <= 0) { quietT = 1; hooks.hush(2.2); } if (!told.quiet && room === 'stair') { told.quiet = 1; hooks.toast(say.quiet); } }
    // a line the first time you come close
    const once = (k, cond, text) => { if (!told[k] && cond) { told[k] = 1; hooks.toast(text); } };
    once('crack', !S.open.denway && near(h, { x: wall('den').x, z: wallZ + 1.6 }, 2.6) && knockT < 0, say.crack); once('crack2', !S.open.cacheway && near(h, hole, 3), say.crack); once('thin', thin.some(p => near(h, p, T.r)), say.thin); once('stand', !S.flags.still && near(h, stand, 2.4), say.stand);
    looks?.frame?.(dt, t, S, { hero: h, hold: hold.stand || 0 });
  }
  let blowAt = null;
  function look(p) { for (const r of L.rooms) { const q = r.def.look; if (q && near(p, { x: r.c[0] + q.at[0], z: r.c[1] + q.at[1] }, q.reach || 1.5)) return q.to; } return null; }
  // open water in a hole slows you, nothing more
  const moveScale = p => D.S && thin.some((q, k) => D.S.flags['hole:' + k] && near(p, q, T.r)) ? .6 : 1;
  const calm = () => { hold = {}; knockT = sinkT = -1; holeT = []; sleds = []; blowAt = null; hunt.reset(); again = 0; looks?.giant?.hide(); };
  // for the bots (tools/bots/mapBot.js)
  const danger = () => [...(knockT >= 0 && knockT < K.hit1 && knockT > K.warn1 ? [{ key: 'k1', t: K.hit1 - knockT, in: (x, z) => hyp(x - p1.x, z - p1.z) < N.reach + .3 }] : []), ...(knockT > K.warn2 && knockT < K.hit2 ? [{ key: 'k2', t: K.hit2 - knockT, in: (x, z) => hyp(x - p2.x, z - p2.z) < N.reach + .3 }] : []), ...(blowAt ? [{ key: blowAt, t: blowAt.t, in: (x, z) => hyp(x - blowAt.p.x, z - blowAt.p.z) < M.hunt.reach + .3 }] : []), ...sleds.map(s => ({ key: s, t: Math.max(0, (D.me().z - s.z) / Z.speed), in: (x, z) => Math.abs(x - s.x) < Z.half + .4 && z > s.z - 1 }))];
  return { host, flag, frame, look, moveScale, danger, hunt, hear(what, v) { if (what === 'hunt') hunt.hear(v); },
    // he can't be finished: the last blow only sends him under
    spared(e) { if (e.type !== M.sinks.boss || e.buried || D.S.flags.mini) return false; e.hp = 1; if (D.host() && !D.S.flags.sinks) D.S.flags.sinks = 1; return true; },
    reset(S) { calm(); told = {}; passT = -1; if (hooks.has('egg')) S.flags.egg = 1; if (hooks.has('still')) S.flags.still = 1; looks?.reset?.(S); },
    again(S) { const F = S.flags; if (F.knock && !F.out) delete F.knock; delete F.sinks; if (S.st[by.slope.i] !== 'cleared') for (const k in F) if (k.startsWith('sled:')) delete F[k]; for (const k in F) if (k.startsWith('hole:')) F[k] = 0; calm(); looks?.reset?.(S); },
    spots: { thin, ropes, stand, egg, door, hole, wall, p1, p2 }, clock: () => knockT };
}
