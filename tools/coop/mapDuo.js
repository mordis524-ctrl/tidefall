// CO-OP BOTS FOR DUNGEON MAPS: one of the two players. The host plays like a player on their own (tools/bots/mapBot.js); the friend follows
// the host, fights what is near, and goes in where the host waits. Loaded by tools/coop/map.mjs only.
import * as I from '/js/game/index.js';
import { coop } from '/js/coop/state.js';
import { createBot } from '/tools/bots/bot.js';
import { nextGoal, steer } from '/tools/bots/mapBot.js';
const { G, st, player, enemies, moveTo } = I, hyp = Math.hypot, P = () => player.position, run = () => globalThis.tfRun, L = () => run().layout, S = () => run().info().S;
export const log = { downs: 0, raised: 0, rooms: [], stuck: [], shutOut: 0, t: 0, hurt: 0, boss: 0 };
let bot = null, dead = false, room = -1, way = { x: 0, z: 0, w: 0, n: 0, via: null, viaT: 0 }, wait = 0, opts = {}, hp = 0;
const mine = () => L().sideOf(P().x, P().z);
export function start(o = {}) { opts = o; const sees = e => !e.coat && !e.perch && !e.calm && !(e.entering) && L().sideOf(e.g.position.x, e.g.position.z) === mine() && hyp(e.g.position.x - P().x, e.g.position.z - P().z) < 16; bot = createBot('warrior', o.skill || 'careful', sees, 9); st.pots = Math.max(st.pots, 3); }
export function tick(dt) {
  if (!coop.live || !bot) return; log.t += dt; const s = S(); if (!s) return;
  if (document.getElementById('treasure').open || document.getElementById('hatch').classList.contains('on')) { I.bossChest.clear(); document.getElementById('treasure').close?.(); document.getElementById('hatch').classList.remove('on'); G.paused = false; G.running = true; }
  if (mine() !== room) { room = mine(); if (room >= 0) log.rooms.push([L().rooms[room].id, Math.round(log.t)]); }
  if (st.dead !== dead) { dead = st.dead; if (dead) log.downs++; else log.raised++; } if (st.hp < hp) log.hurt += hp - st.hp; hp = st.hp; if (G.boss && !G.boss.entering) log.boss += dt;
  if (st.dead || opts.idle) return; const f = coop.friend;
  // the friend is down: go there and raise them
  if (f?.dead && !opts.noRaise) { const d = hyp(f.x - P().x, f.z - P().z); if (d > 3) { const to = steer(f.x, f.z); if (to) { st.target = null; moveTo.set(to.x, 0, to.z); G.moving = true; } return; } const near = enemies.filter(e => !e.dead && !e.calm && hyp(e.g.position.x - f.x, e.g.position.z - f.z) < 4).length; if (!near || st.hp > st.maxHp * .6) { if ((wait -= dt) <= 0) { if (coop.clickAt({ x: f.x - .84, z: f.z - .33 })) wait = 6; } return; } } else wait = 0;
  const foe = enemies.some(e => !e.dead && !e.calm && !e.perch && !e.coat && L().sideOf(e.g.position.x, e.g.position.z) === mine() && hyp(e.g.position.x - P().x, e.g.position.z - P().z) < 12);
  let g = null; if (coop.host) g = nextGoal(opts); else if (f) { const d = hyp(f.x - P().x, f.z - P().z), a = L().roomAt(f.x, f.z), b = L().roomAt(P().x, P().z); if (d > 3.4 || a !== b) g = { x: f.x, z: f.z }; }
  let to = g && steer(g.x, g.z); if (coop.host && f && !f.dead && !foe && hyp(f.x - P().x, f.z - P().z) > 14 && s.st.every(v => v !== 'active')) to = null;   // wait for the friend
  if (!foe && st.hp < st.maxHp * .6 && s.st.every(v => v !== 'active')) to = null;
  // no headway: a step aside, noted
  if (to && !foe) { way.w += dt; if (way.w > 1.5) { const d = hyp(P().x - way.x, P().z - way.z); if (d < .7 && hyp(g.x - P().x, g.z - P().z) > 1.8) { way.n++; const a = Math.random() * 6.283; way.via = { x: P().x + Math.sin(a) * 4, z: P().z + Math.cos(a) * 4 }; way.viaT = .8; if (way.n === 4) log.stuck.push([L().rooms[Math.max(0, mine())].id, +P().x.toFixed(1), +P().z.toFixed(1), Math.round(g.x), Math.round(g.z), Math.round(log.t)]); } else if (d > 3) way.n = 0; way.w = 0; way.x = P().x; way.z = P().z; } if ((way.viaT -= dt) > 0) to = way.via; }
  if (g?.force && to) { st.target = null; moveTo.set(to.x, 0, to.z); G.moving = true; } else bot(dt, to);
}
export { I, coop };
export const state = () => ({ x: +P().x.toFixed(1), z: +P().z.toFixed(1), side: mine(), dead: st.dead, hp: Math.round(st.hp), lvl: st.lvl, gold: st.gold, foes: enemies.filter(e => !e.dead).length, boss: G.boss?.type, beaten: G.bossBeaten, S: S() && JSON.parse(JSON.stringify(S())), level: +(run().director.water?.() ?? 0) });
