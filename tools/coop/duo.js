// CO-OP BOTS: one of the two players, driven by the balance bot (tools/bots/bot.js). Loaded by tools/coop/run.mjs only.
import * as I from '/js/game/index.js';
import { coop } from '/js/coop/state.js';
import { createBot, makeHero } from '/tools/bots/bot.js';
import { learn } from '/js/skillTree.js';
import { slotsFor, syncSkills, loadout } from '/js/skills.js';

const { G, st, player, enemies, moveTo } = I, hyp = Math.hypot;
let bot = null, way = null, raiseWait = 0, lastRoom = -1;
export const log = { hurt: {}, downs: 0, raised: 0, restarts: 0, rooms: [], boss: null, t: 0, feed: [] };
globalThis.__hurt = (d, src) => { const k = src ? (src.elite ? 'elite ' : '') + src.type : G.boss?.act?.kind || 'other'; log.hurt[k] = Math.round((log.hurt[k] || 0) + d); };
// lvl: a hero of that level with every point spent and a rare weapon, instead of the new hero of the test page
export function start(skill = 'careful', lvl = 0) { if (lvl) { const h = makeHero('warrior', lvl); h.name = I.G.hero?.name || h.name; h.pots = 5; I.applyHero(h); I.recalc(); st.hp = st.maxHp; st.pots = 5; } bot = createBot(I.G.hero?.cls || 'warrior', skill); way = { best: 1e9, t: 0, tries: 0, via: null }; }
// a hero of the demo spends his points when he gets them: every ability once, then again
export function spend() { const h = I.G.hero, s = slotsFor(h); h.lvl = st.lvl; syncSkills(h); let any = false; for (let r = 1; r < 4; r++) for (const k of ['Q', 'W', 'E', 'R']) if (h.classProgress.points > 0 && learn(h, s, { kind: 'rank', id: s[k], r }, true)) { syncSkills(h); any = true; } if (any) { G.kit = loadout(h); I.recalcStats(); } }
let lastLvl = 0;
let wasDead = false, idle = 0;
export function tick(dt, { afk = false } = {}) {
  log.t += dt; if (!coop.live) return;
  if (coop.demo && st.lvl !== lastLvl) { lastLvl = st.lvl; log.levels = [...(log.levels || []), [st.lvl, Math.round(log.t)]]; spend(); }
  const inf = globalThis.tfRun.info(), run = globalThis.tfRun, rooms = run.layout.rooms, gates = run.layout.gates, pp = player.position;
  if (inf.cur !== lastRoom) { if (inf.cur < lastRoom) log.restarts++; lastRoom = inf.cur; log.rooms.push([inf.cur, +log.t.toFixed(0)]); way = { best: 1e9, t: 0, tries: 0, via: null }; }
  if (st.dead !== wasDead) { wasDead = st.dead; if (st.dead) log.downs++; else log.raised++; }
  if (st.dead || afk) return;
  const f = coop.friend;
  // raise a friend: when nothing is close, or when we are healthy
  if (f?.dead) {
    const near = enemies.filter(e => !e.dead && hyp(e.g.position.x - f.x, e.g.position.z - f.z) < 4).length;
    if (!near || st.hp > st.maxHp * .6) { if ((raiseWait -= dt) <= 0) { if (coop.clickAt({ x: f.x - .84, z: f.z - .33 })) raiseWait = 6; } return; }
  } else raiseWait = 0;
  const R = rooms[inf.cur], state = inf.state[inf.cur]; let goal = null;
  if (R.type === 'treasure' && inf.chest && !inf.chest.open) goal = inf.chest;
  else if (state === 'cleared' && inf.cur < rooms.length - 1) {
    const g = gates[inf.cur], n = rooms[inf.cur + 1], past = (pp.x - g.x) * R.toNext[0] + (pp.z - g.z) * R.toNext[1];
    goal = past < -.4 ? { x: g.x + R.toNext[0] * .8, z: g.z + R.toNext[1] * .8 } : n.type === 'boss' ? { x: coop.host ? -1.5 : 1.5, z: 5 } : { x: n.c[0], z: n.c[1] };
    const far = hyp(goal.x - pp.x, goal.z - pp.z); if (far < way.best - .4) { way.best = far; way.t = 0; } else way.t += dt;
    if (way.t > 1.5 && far > 2) { way.t = 0; way.best = 1e9; way.tries++; const q = Math.random() * 6.283, r = way.tries % 3 === 1 ? 0 : 5; way.via = { x: R.c[0] + Math.sin(q) * r, z: R.c[1] + Math.cos(q) * r, t: 1.4 }; }
    if (way.via && (way.via.t -= dt) > 0) goal = way.via;
    if (st.hp < st.maxHp * .7 && idle < 12) { idle += dt; goal = null; G.moving = false; } else if (state !== 'cleared') idle = 0;
  } else { idle = 0; if (R.type === 'boss' && !G.boss) goal = { x: coop.host ? -1.5 : 1.5, z: 5 }; }
  bot(dt, goal);
}
export function state() {
  const f = coop.friend, inf = globalThis.tfRun?.info() || { cur: 0, state: ['cleared'] };
  return { live: coop.live, room: inf.cur, st: inf.state[inf.cur], hp: Math.round(st.hp), max: st.maxHp, lvl: st.lvl, dead: st.dead, pots: st.pots, x: +player.position.x.toFixed(2), z: +player.position.z.toFixed(2),
    foes: enemies.filter(e => !e.dead).map(e => ({ n: e.nid, type: e.type, hp: Math.round(e.hp), max: e.max, x: +e.g.position.x.toFixed(1), z: +e.g.position.z.toFixed(1), el: !!e.elite, prey: !!e.prey })), boss: G.boss ? { hp: Math.round(G.boss.hp), max: G.boss.max, phase: G.boss.phase, act: G.boss.act?.kind, stage: G.boss.act?.stage } : null,
    beaten: G.bossBeaten, friend: f && { x: +f.x.toFixed(2), z: +f.z.toFixed(2), hp: f.hp, dead: !!f.dead, name: f.name }, card: document.querySelector('.coCard h2')?.textContent, cardOn: !document.querySelector('.coCard')?.hidden, xp: Math.round(st.xp), gold: st.gold, inv: st.inv.length, treasure: G.hero.treasure ? { gold: G.hero.treasure.gold, items: G.hero.treasure.items?.map(i => i.name) } : null };
}
export { I, coop };
