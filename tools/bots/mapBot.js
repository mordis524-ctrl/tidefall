// BOTS FOR DUNGEON MAPS (js/runs/mapDirector.js), loaded by tools/bots/map.mjs inside the real game.
//   walkAll   no enemies: walks every way in both directions with the tide held low or high, and reports time and every place it got stuck
//   play      plays the whole dungeon like a player: fights, wheel, ropes, bells, coin, secrets, the Captain, the great door
import * as I from '/js/game/index.js';
import { newHero } from '/js/save.js';
import { createBot, spend } from '/tools/bots/bot.js';
import { loadout } from '/js/skills.js';
import { walkable } from '/js/world.js';
import { rng } from '/js/core.js';
import { makeWeapon } from '/js/stones/weaponDrops.js';
import { CLASSES } from '/js/data/classes.js';
const { G, st, player, enemies, moveTo } = I, V = globalThis.__v, DT = 1 / 30, hyp = Math.hypot, P = () => player.position;
const run = () => globalThis.tfRun, L = () => run().layout, S = () => run().info().S;
let budget = 0; const breathe = async () => { if (++budget % 300 === 0) await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); }); };

// ---------- finding the way ----------
// The next spot to walk to on the way to (x, z): along the ways between rooms, then straight on.
// a long bending room (js/data/dungeons/iceCaverns.js): along its middle until the target is near
function bend(q, from) { const r = L().roomAt(from.x, from.z); if (!q || !r?.hall) return q; const a = r.hall.along(from.x, from.z), b = r.hall.along(q.x, q.z), d = b.s - a.s; if (Math.abs(d) < 2.6) return q; const n = r.hall.at(a.s + Math.sign(d) * 2.4); return { x: n.x, z: n.z }; }
export function steer(x, z, from = P()) { return bend(steer0(x, z, from), from); }
function steer0(x, z, from) {
  const l = L(), d = run().director, a = l.sideOf(from.x, from.z), b = l.sideOf(x, z), room = l.roomAt(from.x, from.z), on = room ? null : l.pathAt(from.x, from.z);
  const follow = (p, dir) => { const s = p.along(from.x, from.z), q = p.at(Math.max(0, Math.min(p.length, s + dir * 2.4))); return { x: q.x, z: q.z }; };
  if (a === b) { if (on && l.roomAt(x, z)) return follow(on, on.from === a ? -1 : 1); if (on === l.pathAt(x, z)) return { x, z }; if (on) return follow(on, on.from === a ? -1 : 1); const t = l.roomAt(x, z) ? null : l.pathAt(x, z); if (t && t !== on) return mouth(t, a, from); return { x, z }; }
  const r = l.route(a, b, d.passable); if (!r) return null; const p = r[1].path, dir = p.from === a ? 1 : -1;
  if (on === p) return follow(p, dir); if (on) return follow(on, on.from === a ? -1 : 1); return mouth(p, a, from);
}
function mouth(p, a, from) { const dir = p.from === a ? 1 : -1, s = dir > 0 ? p.sa - .6 : p.sb + .6, q = p.at(s); return hyp(from.x - q.x, from.z - q.z) < 1.1 ? (() => { const n = p.at(s + dir * 2.6); return { x: n.x, z: n.z }; })() : { x: q.x, z: q.z }; }

function fresh(cls, lvl, room = 0) { V.clearTimers(); G.quickHero = true; const h = newHero({ name: 'Bot', cls }); h.lvl = lvl; h.gold = 20; spend(h); if (lvl > 6) h.eq = { weapon: makeWeapon(rng, { rar: 'rare', kinds: CLASSES[cls].weapons, level: lvl - 2 }) }; /* nobody comes this far with the first sword */ I.applyHero(h); I.recalc(); I.restartRun(); if (room) run().start(room); st.hp = st.maxHp; return h; }

// ---------- every way, both directions ----------
export async function walkAll({ tide = 'low', seed = 1 }) {
  fresh('warrior', 20); const l = L(), d = run().director, out = { tide, legs: 0, stuck: [], off: 0, worst: 0, metres: 0, slow: 0, still: [] }, s = S();
  // everything open, nobody home
  for (const p of l.paths) if (p.def.opens !== 'final') s.open[p.id] = 1; for (const r of l.rooms) s.st[r.i] = 'cleared'; for (const g of d.groups()) g.left = []; s.flags.calm = 0; for (const c of l.rooms) if (c.def.chest) s.flags['chest:' + c.id] = 1;
  const hold = () => { if (!run().map.tide) return; s.flags.stair = 1; s.tide = tide; }; hold(); for (let i = 0; i < 150; i++) { hold(); V.step(DT); }
  const goTo = async (r, via) => {   // via = the way it has to take
    let t = 0, best = 1e9, bt = 0; const far0 = via.length / 6.5 + 14 + (r.hall ? r.hall.length / 4 : 0);
    for (; t < far0 * 3; t += DT) {
      hold(); st.hp = st.maxHp; const p = P(), end = via.from === r.i ? via.at(Math.max(0, via.sa - 1.5)) : via.at(Math.min(via.length, via.sb + 1.5)), here = l.pathAt(p.x, p.z) === via && !l.roomAt(p.x, p.z), dir = via.from === r.i ? -1 : 1;
      if (hyp(p.x - end.x, p.z - end.z) < .8) return t; const q = here ? via.at(Math.max(0, Math.min(via.length, via.along(p.x, p.z) + dir * 2))) : l.roomAt(p.x, p.z) === r ? end : mouth(via, l.sideOf(p.x, p.z), p);
      { const n = bend(q, p); moveTo.set(n.x, 0, n.z); } G.moving = true; st.target = null; const x0 = p.x, z0 = p.z; V.step(DT); await breathe(); out.metres += hyp(p.x - x0, p.z - z0); if (!walkable(p.x, p.z)) out.off++;
      const left = hyp(p.x - end.x, p.z - end.z) + (here ? 0 : 0); if (left < best - .3) { best = left; bt = 0; } else if ((bt += DT) > (l.rooms.some(q => q.hall) ? 14 : 6)) return -1;
    } return -1; };
  // the one way the water shuts (from above only: whoever is down there can always come up)
  const shut = (p, back) => p.id === 'stair' && tide === 'high' && !back;
  for (const p of l.paths) if (p.def.opens !== 'final') for (const back of [false, true]) {
    const a = back ? l.rooms[p.to] : l.rooms[p.from], b = back ? l.rooms[p.from] : l.rooms[p.to]; run().teleport(...standing(a), 0); for (let i = 0; i < 4; i++) { hold(); V.step(DT); }
    const t = await goTo(b, p); out.legs++; if (shut(p, back)) { if (t >= 0) out.stuck.push([p.id, 'should be under water']); } else if (t < 0) out.stuck.push([p.id, back ? 'back' : 'there', +P().x.toFixed(1), +P().z.toFixed(1)]); else out.worst = Math.max(out.worst, t / (p.length / 6.5)); }
  // from the middle and the rim of every room to each of its ways
  for (const r of l.rooms) { if (r.closed) continue; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, x = r.c[0] + Math.sin(a) * r.rx * .8, z = r.c[1] + Math.cos(a) * r.rz * .8, q = { x, z }; if (!l.inPoly(x, z, r.poly) || l.polyEdgeDist(x, z, r.poly) < .7) continue;
    for (const p of l.paths.filter(p => (p.from === r.i || p.to === r.i) && p.def.opens !== 'final' && !shut(p, p.to === r.i))) { run().teleport(x, z, 0); let t = 0, ok = false, last = 1e9, since = 0, side = null, sideT = 0; const e = p.from === r.i ? p.at(p.sa + 1.2) : p.at(p.sb - 1.2);
      for (; t < 14; t += DT) { hold(); const c = P(), D = hyp(c.x - e.x, c.z - e.z); if (D < 1) { ok = true; break; } if (D < last - .2 || r.hall && hyp(c.x - (r.wx ?? 0), c.z - (r.wz ?? 0)) > 1) { last = D; since = 0; r.wx = c.x; r.wz = c.z; } else since += DT; if (since > .7) { side = Math.random() < .5 ? Math.atan2(r.c[0] - c.x, r.c[1] - c.z) : Math.random() * 6.283; sideT = .4 + Math.random(); since = 0; last = 1e9; out.slow++; }
        if ((sideT -= DT) > 0) moveTo.set(c.x + Math.sin(side) * 3, 0, c.z + Math.cos(side) * 3); else { const n = bend(e, c); moveTo.set(n.x, 0, n.z); } G.moving = true; st.target = null; V.step(DT); await breathe(); }
      out.legs++; if (!ok) out.stuck.push([r.id + ' rim ' + k, p.id, +P().x.toFixed(1), +P().z.toFixed(1)]); } } }
  return out;
}
function standing(r) { for (let k = 0; k < 40; k++) { const a = k * 2.4, d = k * .16, x = r.c[0] + Math.sin(a) * d * 1.5, z = r.c[1] + Math.cos(a) * d * 1.5, p = { x, z }; const w = r.c && walkable(x, z); if (!w) continue; const c = p; I.BRAINS; if (free(c)) return [x, z]; } return r.c; }
import { collide } from '/js/world.js';
function free(p) { const q = { ...p }; collide(q, .5); return hyp(q.x - p.x, q.z - p.z) < .02; }

// ---------- what a player does next ----------
// Returns { x, z } to stand at, or null = wait. secrets = look for all three
export function nextGoal({ secrets = true, later = false }) {
  const other = GOALS[run().map.rules]; if (other) return other({ secrets, later }, tools());
  const l = L(), s = S(), d = run().director, R = d.rules.spots, by = l.by, m = run().map, done = id => s.st[by[id].i] === 'cleared', c = id => ({ x: by[id].c[0], z: by[id].c[1] }), chest = id => ({ x: by[id].c[0] + by[id].def.chest[0], z: by[id].c[1] + by[id].def.chest[1] + 1.4 });
  const group = id => { const g = d.groups().find(g => g.room === by[id].i && !g.done && g.def.job !== 'perch'); const f = g?.def.job === 'coat' && g.foes.find(e => !e.dead); return f ? { x: f.g.position.x, z: f.g.position.z + 1 } : g ? { x: g.x, z: g.z } : null; }, me = P(), at = (p, r) => hyp(me.x - p.x, me.z - p.z) < r;
  if (!m.rules) { for (const r of l.shown) if (s.st[r.i] !== 'cleared') return group(r.id) || c(r.id); return s.flags['chest:end'] ? null : chest('end'); }
  if (s.flags.home) return null; if (s.st[by.end.i] !== 'ahead') return { x: by.end.c[0], z: by.end.c[1] + 3 };
  if (!later) {
    if (!done('beach')) return c('beach'); if (!done('toll')) return c('toll'); if (!done('causeway')) return group('causeway') || c('causeway');
    if (secrets && !s.flags['chest:pocket']) return s.flags.stair ? chest('pocket') : { x: by.causeway.c[0], z: by.causeway.c[1] };
  }
  if (!s.open.ladder) { const g = l.gates.find(g => g.path.id === 'ladder'); return { x: g.x - g.ux * 1.6, z: g.z - g.uz * 1.6 }; }
  if (!done('drying')) return group('drying') || c('drying'); if (secrets && !s.flags.coat) return R.coat;
  if (!done('lock')) { const inside = l.roomAt(me.x, me.z)?.id === 'lock'; if (!inside) return { x: by.lock.c[0], z: by.lock.c[1] + 6 }; return at(R.wheel, 1.5) ? null : R.wheel; }
  if (!done('table')) return { x: 0, z: 3 };
  if (!done('chapel')) return { x: by.chapel.c[0], z: by.chapel.c[1] - 8 };
  if (secrets && !s.open.altar) { const n = (s.flags.seq || []).length, k = R.tune[n], b = R.bells[k]; if (R.bells.some((q, i) => i !== k && at(q, 1.9)) || nextGoal.back > 0) { nextGoal.back = nextGoal.back > 0 ? nextGoal.back - 1 : 12; } return nextGoal.gap || !at(b, 3.2) ? via(R, k) : b; }
  if (secrets && !done('crypt')) return c('crypt'); if (secrets && !s.flags['chest:crypt']) return chest('crypt');
  if (!done('ropes')) { const left = R.ropes.filter(r => R.wet.has(r.k) && !s.flags['rope:' + r.k]); if (s.st[by.ropes.i] !== 'active' || !left.length || d.rules.level(by.ropes, 0) < .25) return s.st[by.ropes.i] === 'active' ? null : c('ropes'); const r = left.sort((a, b) => hyp(a.x - me.x, a.z - me.z) - hyp(b.x - me.x, b.z - me.z))[0]; return { x: r.x + (by.ropes.c[0] - r.x) * .08, z: r.z + (by.ropes.c[1] - r.z) * .08, force: true }; }
  if (!done('unpaid')) return c('unpaid'); if (!s.flags['chest:unpaid']) return chest('unpaid'); if (I.bossChest.waiting && !later) return { x: I.bossChest.spot.x, z: I.bossChest.spot.z + 1.4 };
  const pile = R.piles.findIndex((_, k) => !s.flags['pile:' + k]); if (pile >= 0) return R.piles[pile]; if (!s.flags.coin) return R.hand;
  if (!s.open.road) { const g = l.gates.find(g => g.path.id === 'road'); return { x: g.x - g.ux * 1.4, z: g.z - g.uz * 1.4 }; }
  const g = R.door; return { x: g.x - g.ux * 2.4, z: g.z - g.uz * 2.4 };
}
const tools = () => { const l = L(), s = S(), d = run().director, by = l.by, me = P(); return { l, s, d, by, me, R: d.rules.spots, m: run().map, done: id => s.st[by[id].i] === 'cleared', active: id => s.st[by[id].i] === 'active', c: id => ({ x: by[id].c[0], z: by[id].c[1] }), chest: id => ({ x: by[id].c[0] + by[id].def.chest[0], z: by[id].c[1] + by[id].def.chest[1] + 1.4 }), near: (p, r) => hyp(me.x - p.x, me.z - p.z) < r,
  group: id => { const g = d.groups().find(g => g.room === by[id].i && !g.done); const f = g?.def.job === 'coat' && g.foes.find(e => !e.dead); return f ? { x: f.g.position.x, z: f.g.position.z + 1 } : g ? { x: g.x, z: g.z } : null; }, gate: (id, far = 1.5) => { const g = l.gates.find(g => g.path.id === id); return { x: g.x - g.ux * far, z: g.z - g.uz * far }; }, boss: I.bossChest }; };
// ---------- the Ember Depths ----------
const GOALS = { ember({ secrets, later }, { s, d, by, m, R, done, active, c, chest, near, group, gate, boss }) {
  if (s.flags.home) return null;
  if (!later) {
    if (!done('stove')) return c('stove'); if (!done('bellows')) return c('bellows'); if (!s.open.flue) return R.bellows; if (!done('ladle')) return c('ladle');
    if (secrets && !s.flags.key) { const p = R.levers[1], good = Array.from({ length: R.n }, (_, k) => R.ladleX(k)).some(x => x > R.mold.x - 1.9 && x < R.mold.x + .2); return good || s.flags.tries >= 12 ? { ...p, force: true } : { x: p.x - 2.4, z: p.z }; }
    if (secrets && !s.flags['chest:vault']) return s.open.keyway ? chest('vault') : gate('keyway', 2);
  }
  if (!s.open.lift) return done('yard') ? gate('lift') : { x: by.yard.c[0] + 4, z: by.yard.c[1] + 5 };
  if (!done('rejects')) return group('rejects') || c('rejects'); if (!done('molds')) return { x: by.molds.c[0] - 3.4, z: by.molds.c[1] + 3 };
  if (secrets && !s.flags['chest:bed']) return chest('bed'); if (secrets && !s.flags.tool) return R.drawings[m.drawings.right];
  if (!done('tyrant')) return { x: 0, z: 3 }; if (!done('drop')) return c('drop'); if (!done('quench')) return { x: by.quench.c[0] + 3, z: by.quench.c[1] + 5 }; if (!s.flags['chest:quench']) return chest('quench');
  if (boss.waiting && !later) return { x: boss.spot.x, z: boss.spot.z + 1.4 }; if (secrets && !s.flags.dive) return R.pool;
  const g = R.door; return { x: g.x - g.ux * 2.4, z: g.z - g.uz * 2.4 };
},
// ---------- the Ice Caverns ----------
ice({ secrets, later }, { s, d, by, me, R, done, active, c, chest, near, group, gate, boss }) {
  if (s.flags.home) return null; const H = d.rules.hunt, wall = { x: R.hole.x - R.hole.ux * 1.4, z: R.hole.z - R.hole.uz * 1.4 };
  if (!later) {
    if (!done('mouth')) return c('mouth'); if (secrets && s.flags.knock && !s.flags.out && d.rules.clock() > 5.2) { const w = R.wall('den'); return { x: w.x, z: w.z + 2, force: true }; }
    if (!done('knocking') || d.rules.clock() >= 0) return { x: by.knocking.c[0] + 4, z: by.knocking.c[1] + 6 }; if (secrets && s.open.denway && !s.flags.egg) return R.egg;
    if (!done('wide')) return group('wide') || c('wide');
  }
  if (!s.open.tunnel) return done('kettle') ? gate('tunnel') : { x: by.kettle.c[0] + 3, z: by.kettle.c[1] + 4 };
  if (!done('cuts')) { if (secrets && !s.open.cacheway && (s.flags.chase || 0) < 7) { if (H.on) return { ...wall, force: true }; if ((s.flags.chase || 0) < 6) { const q = by.narrow.hall.at(15); return q; } } if (secrets && s.open.cacheway && !s.flags['chest:cache']) return chest('cache'); return c('cuts'); }
  if (secrets && !s.flags.still) return R.stand; if (!done('slope')) return c('slope'); if (!done('giant')) return { x: 0, z: 3 }; if (!done('stair')) return c('stair'); if (!done('rack')) return c('rack'); if (!s.flags['chest:rack']) return chest('rack');
  if (boss.waiting && !later) return { x: boss.spot.x, z: boss.spot.z + 1.4 }; const g = R.door; return { x: g.x - g.ux * 2.4, z: g.z - g.uz * 2.4 };
} };
// what of the map itself is dangerous now
const HAZ = { ember({ s, d, by, m, me }) { const out = []; if (d.rules.lava.at(me.x, me.z)) out.push({ key: 'lava', t: 0, stay: true, in: (x, z) => !!d.rules.lava.at(x, z) });
  for (const q of d.rules.danger()) out.push({ key: q.key, t: q.t, stay: q.t <= 0, in: q.in }); return out; }, ice({ d }) { return d.rules.danger().map(q => ({ key: q.key, t: q.t, in: q.in })); } };
// to bell k without brushing the other bells: along the row of space in front of the benches
function via(R, k) { const me = P(), b = R.bells[k], lane = Math.max(...R.bells.map(q => q.z)) + 1.75; if (Math.abs(me.x - b.x) > .5 && me.z < lane - .3) return { x: me.x, z: lane }; if (Math.abs(me.x - b.x) > .5) return { x: b.x, z: lane }; return b; }

export async function play({ cls = 'warrior', skill = 'careful', lvl = 1, later = false, secrets = true, seed = 1, limit = 1800, room = 0, tries = 20, pots = 3 }) {
  let q = seed * 7919 >>> 0; Math.random = () => { q = (q + 0x6D2B79F5) | 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  fresh(cls, lvl, room); st.pots = pots; if (later) for (const p of L().paths) if (p.def.keep) S().open[p.id] = 1; globalThis.__mapHaz = HAZ[run().map.rules] ? () => HAZ[run().map.rules](tools()) : null; const l = L();
  const mineRoom = () => l.sideOf(P().x, P().z), sees = e => !e.coat && !e.perch && !(e.entering) && l.sideOf(e.g.position.x, e.g.position.z) === mineRoom() && hyp(e.g.position.x - P().x, e.g.position.z - P().z) < 16 && (!later || !e.calm || ['drying'].includes(l.rooms[e.place]?.id));
  const bot = createBot(cls, skill, sees, 9), log = {}, out = { cls, skill, later, seed, t: 0, walked: 0, deaths: [], stuck: [], kills: 0, rooms: log }; let deadAt = false, lv = st.lvl, way = { best: 1e9, t: 0, via: null, viaT: 0 }, key = '', bossT = 0, seenT = 0, tick = 0;
  while (out.t < limit) {
    const d = run().info(), s = S(); if (s.flags.home || (run().director.last() && s.st[run().director.last().i] === 'cleared') || (!run().map.rules && s.flags['chest:end'])) { out.won = true; break; }
    if (st.dead) { if (!deadAt) { deadAt = true; out.deaths.push([l.rooms[mineRoom()]?.id || '?', Math.round(out.t)]); if (out.deaths.length > tries) break; } V.step(DT); out.t += DT; await breathe(); continue; } deadAt = false;
    if (document.getElementById('treasure').open || document.getElementById('hatch').classList.contains('on')) { I.bossChest.clear(); document.getElementById('treasure').open && document.getElementById('treasure').close?.(); document.getElementById('hatch').classList.remove('on'); G.paused = false; G.running = true; }
    if (st.lvl !== lv) { lv = st.lvl; I.heroSnapshot(); spend(G.hero); G.kit = loadout(G.hero); I.recalcStats(); }
    if (G.boss && !G.boss.entering) bossT += DT;
    const id = l.rooms[mineRoom()]?.id || '?'; log[id] = +((log[id] || 0) + DT).toFixed(2);
    let g = nextGoal({ secrets, later }), to = g && steer(g.x, g.z); const foe = enemies.some(e => !e.dead && sees(e) && !e.calm);
    // a breather before a locked room
    if (skill === 'careful' && !foe && st.hp < st.maxHp * .7 && s.st.every(v => v !== 'active')) to = null;
    // no headway for a while: a step aside, and it is noted
    if (to && !foe && !G.boss) { const k = Math.round(g.x) + ',' + Math.round(g.z), far = hyp(g.x - P().x, g.z - P().z); if (k !== key) { key = k; way.best = 1e9; way.t = 0; } const sp = hyp(P().x - (way.x ?? 0), P().z - (way.z ?? 0)); if ((way.w = (way.w || 0) + DT) > 1.5) { if (sp < .7 && far > 1.6) { way.t++; const a = Math.random() * 6.283; way.via = { x: P().x + Math.sin(a) * 4, z: P().z + Math.cos(a) * 4 }; way.viaT = .8; if (way.t === 3) out.stuck.push([id, k, +P().x.toFixed(1), +P().z.toFixed(1), Math.round(out.t)]); } else if (sp > 3) way.t = 0; way.w = 0; way.x = P().x; way.z = P().z; } if ((way.viaT -= DT) > 0) to = way.via; }
    const x0 = P().x, z0 = P().z; if (g?.force && to) { st.target = null; moveTo.set(to.x, 0, to.z); G.moving = true; } else bot(DT, to); V.step(DT); out.t += DT; out.walked += Math.min(1, hyp(P().x - x0, P().z - z0)); await breathe();
  }
  Object.assign(out, { t: Math.round(out.t), walked: Math.round(out.walked), bossT: Math.round(bossT), lvl: st.lvl, kills: st.kills, gold: st.gold, at: [mineRoom(), +P().x.toFixed(1), +P().z.toFixed(1)], flags: S().flags, st: S().st, open: Object.keys(S().open), foes: enemies.filter(e => !e.dead && !e.calm).map(e => [e.type, e.place, +e.g.position.x.toFixed(1), +e.g.position.z.toFixed(1), Math.round(e.hp)]) });
  for (const k in log) log[k] = Math.round(log[k]); return out;
}
