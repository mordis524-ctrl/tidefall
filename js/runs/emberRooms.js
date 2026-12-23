// WHAT EACH ROOM OF THE EMBER DEPTHS DOES (the map: js/data/dungeons/emberDepths.js, the director: js/runs/mapDirector.js).
// Same outside as js/runs/keepRooms.js: host() only writes S.flags and S.open, flag() and frame() run in both browsers.
// Everything is done by standing at a thing, so the friend needs no messages of their own.
import { createLava } from './lavaFront.js';
const hyp = Math.hypot;

export function emberRules(D, looks) {
  const { map: M, layout: L, hooks, by, say } = D, lava = createLava(M.lava, L), E = M.bellows, R = M.rail, W = M.flow, P = M.pool, X = M.drop;
  const at = (id, [dx, dz]) => ({ x: by[id].c[0] + dx, z: by[id].c[1] + dz }), near = (h, p, d) => hyp(h.x - p.x, h.z - p.z) < d;
  const bellows = at('bellows', E.at), levers = R.levers.map(p => at('ladle', p)), mold = at('ladle', [R.mold, R.z]), drawings = M.drawings.spots.map(p => at('bed', p)), hook = at('stove', M.hook.at), pool = at('quench', P.at);
  const railX0 = by.ladle.c[0] - by.ladle.rx, railL = by.ladle.rx * 2, n = Math.round(railL / R.gap), railZ = by.ladle.c[1] + R.z, door = L.gates.find(g => g.path.id === 'final');
  const hung = by.rejects.def.groups[0].spots.map(p => at('rejects', p));
  let hold = {}, ride = 0, leverT = 0, flowT = 0, dropT = 0, burnT = 0, beatT = 0, quietT = -1, pours = [], strip = null, moldT = 0, climbed = -1;
  looks?.build?.({ bellows, levers, mold, drawings, hook, pool, hung, door, rail: { x0: railX0, length: railL, z: railZ, n, gap: railL / n }, lava });
  const stood = (key, heroes, p, d, sec, dt) => { hold[key] = heroes.some(h => near(h, p, d)) ? (hold[key] || 0) + dt : 0; return hold[key] >= sec; };
  const done = (S, id) => S.st[by[id].i] === 'cleared', active = (S, id) => S.st[by[id].i] === 'active';
  const ladleX = k => railX0 + (((ride + k * railL / n) % railL) + railL) % railL;
  const tries = S => S.flags.tries || 0; let toldMold = false;

  function host(dt, S, heroes) {
    const F = S.flags;
    // 2 the door wants heat: work the bellows (only once the room is quiet)
    if (done(S, 'bellows') && !S.open.flue) { if (stood('pump', heroes, bellows, E.reach, E.pump, dt)) { F.pump = (F.pump || 0) + 1; hold.pump = 0; if (F.pump >= E.pumps) S.open.flue = 1; } }
    // 3 the ladles: a lever tips the nearest one
    leverT -= dt; if (leverT <= 0 && !F.stay) levers.forEach((p, k) => {
      if (leverT > 0 || !stood('lever' + k, heroes, p, R.reach, R.hold, dt)) return; hold['lever' + k] = 0; leverT = R.rest;
      const xs = Array.from({ length: n }, (_, i) => ladleX(i)).filter(x => x > railX0 + 1.5 && x < railX0 + railL - 1.5), x = xs.sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x))[0]; if (x === undefined) return;
      const hit = !F.key && Math.abs(x - mold.x) < R.close * (tries(S) >= R.eases ? 1.7 : 1); if (k === 1 && !F.key && !hit && done(S, 'ladle')) F.tries = tries(S) + 1;
      F.pour = [+(hit ? mold.x : x).toFixed(2), (F.pour?.[1] || 0) + 1, +ride.toFixed(2), hit ? 1 : 0];
    });
    if (F.key && !S.open.keyway && heroes.some(h => { const g = L.gates.find(g => g.path.id === 'keyway'); return hyp(h.x - g.x, h.z - g.z) < 3; })) S.open.keyway = 1;
    // 6 the channel between the two lanes: dry, a glow, then lava
    if (S.st[by.molds.i] !== 'ahead' && (F.flow || heroes.some(h => L.roomAt(h.x, h.z) === by.molds))) { if ((flowT -= dt) <= 0) { F.flow = ((F.flow || 0) + 1) % 3; flowT = [W.dry, W.warn, W.runs][F.flow]; } }
    // 7 the third drawing, and 1 the hook it belongs to
    if (!F.tool && stood('drawing', heroes, drawings[M.drawings.right], M.drawings.reach, M.drawings.seconds, dt)) F.tool = 1;
    if (F.tool && !F.stove && stood('hook', heroes, hook, M.hook.reach, M.hook.seconds, dt)) F.stove = 1;
    // 9 lava falls along one side of the lift
    if (active(S, 'drop')) { if ((dropT -= dt) <= 0) { dropT = X.every; F.fall = [Math.floor(hooks.rand() * 4), (F.fall?.[1] || 0) + 1]; } } else dropT = 4;
    // 10 the footprints lead out of the water. What is in it?
    if (!F.dive && stood('pool', heroes, pool, P.inner, P.seconds, dt)) F.dive = 1;
    // the lava: what has happened, and who is resting
    const rest = heroes.some(h => { const i = L.sideOf(h.x, h.z), r = L.roomAt(h.x, h.z); return i >= 0 && M.lava.waits.includes((r || L.rooms[i]).id); });
    lava.think(F, what => what === 'heat' ? !!S.open.flue : what === 'tyrant' ? !!F.mini : done(S, what), rest);
    // the last door
    if (F.mini && done(S, 'quench') && D.last()) S.open.final = 1; else if (!F.home && done(S, 'quench') && F.mini && heroes.some(h => near(h, door, 6.5))) F.home = 1;
  }

  const homeSpot = () => at('quench', [-3.4, 4.6]), bossSpot = () => at('quench', by.quench.def.bossChest), xz = p => [p.x, p.z];
  function flag(name, v, quiet) {
    const [what, k] = name.split(':'); looks?.flag?.(name, v, quiet); if (what === 'lava') { const c = lava.courses.find(c => c.id === k), was = c.goal; lava.told(k, v, quiet); if (!quiet && v[0] > was + .1) { hooks.sfx('forgeWave', { volume: .5 }); if (k === 'a' ? was > 0 : true) hooks.toast(say.climbs); climbed = 0; } return; }
    if (quiet) { if (what === 'mini' && v) hooks.bossChest(...xz(bossSpot())); if (what === 'home' && v) hooks.home(...xz(homeSpot())); return; }
    if (what === 'pump' && v) { hooks.sfx('forgeWave'); if (v === 1) hooks.toast(say.pump); }
    else if (what === 'pour') { ride = v[2]; pours.push({ x: v[0], t: R.falls, hit: false }); hooks.sfx('gateOpen', { volume: .6 }); looks?.pour?.(v[0], R.falls); if (v[3]) moldT = R.falls + .1; }
    else if (what === 'key') { hooks.sfx('coolIron'); hooks.toast(say.key); hooks.secret('key'); }
    else if (what === 'fall') strip = { side: v[0], t: 0 };
    else if (what === 'tool') { hooks.toast(say.tool); hooks.sfx('coin'); hooks.secret('tool'); }
    else if (what === 'stove') { hooks.toast(say.hook); hooks.sfx('heatUp'); hooks.secret('stove'); hooks.treasureAt({ gold: [60, 90], coins: 10, stones: 1, potions: 1 }, hook.x, hook.z + 2.4); }
    else if (what === 'dive') { hooks.dye(P.dye, say.dive); hooks.secret('dive'); }
    else if (what === 'mini') { quietT = M.hammer.last; hooks.toast(say.hush); hooks.potions(0, 4); setTimeout(() => hooks.toast(say.barred), 6500); hooks.bossChest(...xz(bossSpot())); }
    else if (what === 'home') { hooks.toast(say.home); hooks.home(...xz(homeSpot())); }
  }

  // the strip of the lift's floor under a lava fall
  function inStrip(p, side) { const r = by.drop, dx = p.x - r.c[0], dz = p.z - r.c[1]; if (Math.abs(dx) > r.rx || Math.abs(dz) > r.rz) return false; return side === 0 ? dx < -r.rx + X.deep : side === 1 ? dx > r.rx - X.deep : side === 2 ? dz < -r.rz + X.deep : dz > r.rz - X.deep; }
  const inFlow = (p, S) => S.flags.flow === 2 && L.roomAt(p.x, p.z)?.id === 'molds' && Math.abs(p.x - by.molds.c[0]) < W.half;
  function frame(dt, t, S) {
    const h = D.me(); lava.move(dt); ride += R.speed * dt * (moldT > 0 ? 0 : 1);
    // ---- the hammer, from far below: the clock of the whole place. It stops when he falls. Then one more stroke ----
    if (!S.flags.mini) { if ((beatT -= dt) <= 0) { beatT = M.hammer.every; if (!active(S, 'tyrant')) hooks.sfx('anvil', { volume: .12 + .5 * Math.min(1, S.cur / 7) }); looks?.beat?.(); } }
    else if (quietT > 0 && (quietT -= dt) <= 0) { hooks.sfx('forgeWave'); hooks.sfx('anvil', { volume: .9 }); hooks.toast(say.stroke); looks?.beat?.(true); hooks.shake(.3); }
    // ---- a ladle pours ----
    if (moldT > 0 && (moldT -= dt) <= 0 && D.host()) S.flags.key = 1;
    for (let i = pours.length - 1; i >= 0; i--) { const q = pours[i]; if ((q.t -= dt) > 0) continue; pours.splice(i, 1); hooks.sfx('forgeWave'); hooks.shake(.2);
      if (near(h, { x: q.x, z: railZ }, R.radius)) hooks.burn(R.hero, 0);
      if (D.host()) for (const e of hooks.foes()) { if (e.dead || e.place !== by.ladle.i) continue; const p = e.g.position; if (hyp(p.x - q.x, p.z - railZ) > R.radius) continue; if (e.type === 'lavaBeetle' || e.type === 'cinderSnail') e.hp = Math.min(e.max, e.hp + e.max * R.heals); else hooks.damage(e, e.max * R.hurts); } }
    // ---- standing in it burns, and only that ----
    if (strip && (strip.t += dt) > X.warn + X.burns) strip = null;
    const hot = lava.at(h.x, h.z) || inFlow(h, S) || (strip && strip.t > X.warn && inStrip(h, strip.side));
    if (hot && !hooks.inAir()) { if ((burnT -= dt) <= 0) { burnT = M.lava.tick; hooks.burn(M.lava.burn, M.lava.spare); } } else burnT = Math.min(burnT, .12);
    // three suits of armor that aren't empty
    for (const e of hooks.foes()) if (e.type === 'basaltBrute') { const k = hung.findIndex(p => Math.abs(e.g.position.x - p.x) < .2 && Math.abs(e.g.position.z - p.z) < .2); if (k >= 0) { e.hung = true; e.g.visible = !!S.flags['sprung:' + k]; } else if (e.hung) { e.hung = false; e.g.visible = true; } }
    if (!toldMold && !S.flags.key && done(S, 'ladle') && near(h, mold, 2)) { toldMold = true; hooks.toast(say.mold); }
    if (climbed >= 0 && (climbed += dt) > 1 && lava.courses[0].head >= lava.courses[0].length - .2) { climbed = -1; if (L.roomAt(h.x, h.z)?.id === 'yard') hooks.toast(say.edge); }
    looks?.frame?.(dt, t, S, { ride, ladleX, strip: strip && { side: strip.side, k: strip.t < X.warn ? strip.t / X.warn : 1, hot: strip.t >= X.warn }, flow: S.flags.flow || 0, moldT });
  }
  function look(p) { for (const r of L.rooms) { const q = r.def.look; if (q && near(p, { x: r.c[0] + q.at[0], z: r.c[1] + q.at[1] }, q.reach || 1.5)) return q.to; } return null; }
  const calm = () => { hold = {}; leverT = flowT = burnT = 0; dropT = 4; pours = []; strip = null; moldT = 0; };
  // for the bots (tools/bots/mapBot.js): what is about to burn, and when
  const danger = () => [...pours.map(q => ({ key: q, t: q.t, in: (x, z) => hyp(x - q.x, z - railZ) < R.radius + .3 })), ...(strip ? [{ key: strip, t: Math.max(0, X.warn - strip.t), in: (x, z) => inStrip({ x, z }, strip.side) }] : []), ...(D.S.flags.flow ? [{ key: 'flow' + D.S.flags.flow, t: D.S.flags.flow === 1 ? .5 : 0, in: (x, z) => L.roomAt(x, z)?.id === 'molds' && Math.abs(x - by.molds.c[0]) < W.half + .4 }] : [])];
  return { host, flag, frame, look, danger, moveScale: () => 1, lava, sprung: k => { D.S.flags['sprung:' + k] = 1; }, start(r) { if (r.id === 'drop') hooks.toast(say.drop); },
    reset(S) { calm(); lava.reset(); toldMold = false; if (done(S, 'bellows')) { S.open.flue = 1; S.flags.pump = E.pumps; } ride = beatT = 0; quietT = -1; climbed = -1; for (const k in S.flags) if (k.startsWith('lava:')) lava.told(k.slice(5), S.flags[k], true); if (hooks.has('tool')) S.flags.tool = 1; if (hooks.has('stove')) S.flags.stove = 1; looks?.reset?.(S); },
    again(S) { calm(); looks?.reset?.(S); }, spots: { bellows, levers, mold, drawings, hook, pool, hung, door, ladleX, n } };
}
