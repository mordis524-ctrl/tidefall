// BALANCE BOTS: plays a dungeon by itself inside the real game (loaded by tools/bots/run.mjs, never by the game).
// The bot only does what a player can: walk, attack, cast, dodge, drink. Three players:
//   careful  reacts in a third of a second, steps out of nearly every warning, drinks early, keeps its distance if ranged
//   good     in between, for final bosses
//   clumsy   reacts slowly, misses almost half of the warnings, drinks late, holds abilities too long, never backs off
import * as I from '/js/game/index.js';
import { newHero } from '/js/save.js';
import { learn } from '/js/skillTree.js';
import { slotsFor, syncSkills, loadout } from '/js/skills.js';
import { isOpen } from '/js/abilityUnlocks.js';
import { PASSIVES, AWAKENINGS } from '/js/data/skillTree.js';
import { makeWeapon } from '/js/stones/weaponDrops.js';
import { CLASSES } from '/js/data/classes.js';
import { walkable, collide } from '/js/world.js';
import { rng } from '/js/core.js';

const { G, st, player, enemies, moveTo } = I;
export const SKILLS = {
  // almost perfect: sees everything in a fifth of a second and hardly ever fails a roll. For bosses you meet too early
  perfect: { react: .2, miss: .01, think: .07, drink: .4, hold: .08, dodgeMiss: .02, kite: true, step: true },
  careful: { react: .33, miss: .05, think: .1, drink: .45, hold: .12, dodgeMiss: .08, kite: true, step: true },
  // between the two: sees most warnings, a bit late, rolls a little too often. The measure for a final boss (3 to 6 tries)
  good: { react: .45, miss: .17, think: .15, drink: .4, hold: .4, dodgeMiss: .2, kite: true, step: true },
  clumsy: { react: .75, miss: .45, think: .3, drink: .28, hold: 1.1, dodgeMiss: .5, kite: false },
};
const DT = 1 / 30, V = globalThis.__v;
const hyp = Math.hypot, P = () => player.position;
const RANGED = c => !!CLASSES[c].basicAttack.bolt;

// A hero of `lvl` with every skill point spent and, above level 1, a rare weapon from about the level before.
function makeHero(cls, lvl, weapon) {
  const h = newHero({ name: 'Bot', cls }); h.lvl = lvl; spend(h);
  if (weapon ?? lvl > 1) h.eq = { weapon: makeWeapon(rng, { rar: typeof weapon === 'string' ? weapon : 'rare', kinds: CLASSES[cls].weapons, level: Math.max(1, lvl - 2) }) };
  return h;
}
function spend(h) {
  syncSkills(h); const s = slotsFor(h), order = ['Q', 'W', 'R', 'E'];
  for (let i = 0; i < 80; i++) {
    const nodes = [...order.flatMap(k => [1, 2, 3].map(r => ({ kind: 'rank', id: s[k], r }))),
      ...order.map(k => ({ kind: 'awaken', id: s[k], j: 0 })).filter(n => AWAKENINGS[n.id] && h.classProgress.tree?.aw?.[n.id] == null),
      ...(PASSIVES[h.cls] || []).map(p => ({ kind: 'passive', id: p.id }))];
    if (!nodes.some(n => learn(h, s, n, true) && (syncSkills(h), true))) break;
  }
}

// ---------- what is dangerous right now: { key, t: seconds until it lands, in(x, z), stay } ----------
function hazards() {
  const out = [], b = G.boss, brain = b && I.BRAINS[b.type], pp = P();
  const circle = (key, x, z, r, t, stay) => out.push({ key, t, stay, in: (px, pz) => hyp(px - x, pz - z) < r + .25 });
  const line = (key, x, z, ang, from, to, w, t, arrow) => { const ux = Math.sin(ang), uz = Math.cos(ang);
    out.push({ key, t, arrow, in: (px, pz) => { const a = (px - x) * ux + (pz - z) * uz; return a > from - w && a < to + w && Math.abs((px - x) * uz - (pz - z) * ux) < w + .2; } }); };
  for (const e of enemies) if (!e.dead && e.aim > 0) line(e.aimM, e.g.position.x, e.g.position.z, Math.atan2(e.ux, e.uz), 0, 16, .7, e.aim + hyp(e.g.position.x - pp.x, e.g.position.z - pp.z) / 20, true);
  for (const a of I.arrows) line(a, a.m.position.x, a.m.position.z, Math.atan2(a.ux, a.uz), 0, 17 - a.dist, .7, Math.max(0, hyp(a.m.position.x - pp.x, a.m.position.z - pp.z) / 20 - .05), true);
  for (const p of globalThis.__patches || []) circle(p, p.x, p.z, 1.05, 0, true);
  if (b?.type === 'orren') {   // the guardian of the castle gate: his numbers come straight from js/boss/orren.js
    const H = brain.hazards(), K = H.K, Q = K.Q, quarter = (s, x, z) => H.inQuarter(s, x, z, .3);
    for (const s of H.swings.list) out.push({ key: s, t: s.t, in: (x, z) => H.swings.reaches(s, x, z) });
    // the long hand: off the lane, and against the clock, not with it
    for (const s of H.stabs) { out.push({ key: s, t: s.t, in: (x, z) => H.inLane(s, x, z) || hyp(x - s.x, z - s.z) < 1.4 }); out.push({ key: s.ang + s.x, t: s.t + Q.sweep.wait + .1, in: (x, z) => quarter(s, x, z) }); }
    for (const s of H.sweeps) if (!s.hit) out.push({ key: s, t: Math.max(0, H.past(s, pp.x, pp.z) - H.handAt(s)) / (Q.sweep.spanDeg * Math.PI / 180) * Q.sweep.seconds + Math.max(0, -s.t), in: (x, z) => quarter(s, x, z) && H.past(s, x, z) > H.handAt(s) - .3 });
    // a ring of larks: into its rest, or roll through
    for (const r of H.rings) if (!r.hit) { const d = hyp(pp.x - r.x, pp.z - r.z), t = Math.max(0, -r.t) + Math.max(0, d - (r.t > 0 ? r.r : K.W.from) - K.W.thickM / 2 - .2) / r.speed; if (r.t > 0 && r.r > d + K.W.thickM / 2 || t > 1.7) continue;
      if (H.inRest({ ...r, half: r.half - .16 }, pp.x, pp.z)) continue; const go = [1.9, 3, 4.5, 6].map(q => ({ x: r.x + Math.sin(r.gap) * q, z: r.z + Math.cos(r.gap) * q })).filter(p => canStand(p.x, p.z)), near = Math.abs(Math.atan2(Math.sin(Math.atan2(pp.x - r.x, pp.z - r.z) - r.gap), Math.cos(Math.atan2(pp.x - r.x, pp.z - r.z) - r.gap))) * d < 4.5 * t + 1;
      if (near) out.push({ key: r, t, goto: go, in: (x, z) => !H.inRest({ ...r, half: r.half - .16 }, x, z) }); else out.push({ key: r, t, roll: true, in: () => true }); }
    for (const c of H.crosses) if (c.t < K.E.windup + .05) out.push({ key: c, t: c.t, in: (x, z) => H.inCross(c, x, z) });
    const n = H.night; if (n && n.i < n.land.length && n.t > .5) { const i = n.i, a = n.at[i]; out.push({ key: 'hour' + i + n.x, t: n.land[i] - n.t, goto: [2.6, 3.4, 4.4].map(q => ({ x: n.x + Math.sin(a) * q, z: n.z + Math.cos(a) * q })), in: (x, z) => !H.safeHour(n, i, x, z) }); }
    return out;
  } else if (b?.type === 'vesperlock') {   // his numbers come straight from js/boss/vesperlock.js
    const H = brain.hazards(), K = H.K;
    for (const s of H.swings.list) out.push({ key: s, t: s.t, in: (x, z) => H.swings.reaches(s, x, z) });
    for (const f of H.fans) out.push({ key: f, t: f.t, in: (x, z) => H.inFan(f, x, z) });
    for (const l of H.lanes) out.push({ key: l, t: l.t, in: (x, z) => H.inLane(l, x, z) });
    for (const s of H.drops) circle(s, s.x, s.z, K.E.radiusM, s.t);
    for (const w of H.walls) if (!w.hit) { const s = (pp.x - w.x) * Math.sin(w.ang) + (pp.z - w.z) * Math.cos(w.ang) - w.d; if (s > -.3) out.push({ key: w, t: Math.max(0, s - .7) / K.R.speed, roll: true, in: () => true }); }
    return out;
  }
  for (const q of globalThis.__mapHaz?.() || []) out.push(q);   // a dungeon map's own dangers (tools/bots/mapBot.js)
  out.push(...globalThis.__more?.() || []);   // warnings of other fights: tools/land/foes.mjs
  for (const h of brain?.dance?.hazards() || []) out.push(h);   // moves that make you move (js/boss/dance.js)
  if (!brain?.haz) return out;
  const H = brain.haz(), a = b.act, K = H.K, x = b.g.position.x, z = b.g.position.z, ph = b.phase - 1;
  for (const s of H.swings.list) out.push({ key: s, t: s.t, in: (px, pz) => H.swings.reaches(s, px, pz) });   // the plain hit
  if (b.type === 'iceTroll') {
    if (a?.kind === 'Q') for (const g of a.angs) line(a, a.x, a.z, g, .8, K.Q.lengthM, K.Q.widthM / 2 + .45, Math.max(0, K.Q.windup - a.t));
    if (a?.kind === 'W' && !a.landed) circle(a, a.x, a.z, K.W.radiusM, a.windup - a.t);
    if (a?.kind === 'charge') line(a, x, z, a.ang, 0, K.charge.lengthM - a.went, K.charge.widthM / 2 + .6, Math.max(0, K.charge.windup - a.t));
    if (a?.kind === 'R' && !a.landed) out.push({ key: a, t: K.R.windup - a.t, goto: a.safe, in: (px, pz) => !a.safe.some(s => hyp(px - s.x, pz - s.z) < K.R.safeRadiusM - .4) });
    for (const m of H.mists) if (!m.hit) { const d = hyp(pp.x - m.x, pp.z - m.z) - m.r - K.W.mist.width / 2 - .3; if (d > 0 && d < 3) out.push({ key: m, t: d / K.W.mist.speed, roll: true, in: () => true }); }
    for (const c of H.icicles) circle(c, c.x, c.z, K.E.radiusM, c.t);
    if (H.blizzard()) { const r = H.radius(); out.push({ key: 'crust', t: 0, stay: true, in: (px, pz) => hyp(px - K.arena.x, pz - K.arena.z) > r - .5 }); }
  } else if (b.type === 'captain') {
    if (a?.kind === 'Q' && a.stage !== 'wrench') {
      const t = a.stage === 'windup' ? K.Q.windup - a.t + K.Q.flight : a.stage === 'flight' ? K.Q.flight - a.t : 9;
      if (t < 5) circle(a, a.tx, a.tz, K.Q.radiusM, t);
      const ang = Math.atan2(a.tx - x, a.tz - z), len = hyp(a.tx - x, a.tz - z);
      if (len > 1.5) line(a, x, z, ang, 0, len, K.Q.yankWidthM / 2 + .6, t > 5 ? Math.max(0, .35 - a.t) : t + .35);
    }
    for (const w of H.waves) if (!w.hit && w.z > pp.z - .5) {
      const c = w.cols.filter(c => !c.gone).sort((p, q) => hyp(p.x - pp.x, p.z - 1.6 - pp.z) - hyp(q.x - pp.x, q.z - 1.6 - pp.z))[0];
      const safe = (px, pz) => w.cols.some(c => !c.gone && pz < c.z && pz > c.z - 5.5 && Math.abs(px - c.x) < c.r + .4);
      out.push({ key: w, t: Math.max(0, (w.z - pp.z - .9) / K.W.waveSpeed), roll: !c && !K.W.noRoll, goto: c && [{ x: c.x, z: c.z - 1.6 }], in: (px, pz) => !safe(px, pz) });
    }
    for (const s of H.shots) circle(s, s.x, s.z, K.R.radiusM, s.t);
  } else if (b.type === 'hush') {
    for (const s of H.drops) circle(s, s.x, s.z, s.r, s.t);
    for (const l of H.cuts) out.push({ key: l, t: l.t, in: (px, pz) => H.inLane(l, px, pz, .4) });
    for (const s of H.rounds) circle(s, s.x, s.z, K.W.strike.radiusM, s.t);
    for (const q of H.plumes) if (!q.down && q.marked && q.land - q.t < 1.1) circle(q, q.x, q.z, K.E.radiusM, q.land - q.t);
    for (const l of H.ice) out.push({ key: l, t: 0, stay: true, in: (px, pz) => H.inLane(l, px, pz) });
  } else if (b.type === 'unfinished') {
    for (const s of H.drops) circle(s, s.x, s.z, s.r, s.t);
    const fan = (s, r0, r1, t, stay) => out.push({ key: s, t, stay, in: (px, pz) => { const d = hyp(px - s.x, pz - s.z); let q = Math.atan2(px - s.x, pz - s.z) - s.ang; q = Math.atan2(Math.sin(q), Math.cos(q)); return d > r0 && d < r1 && Math.abs(q) < s.half + .12; } });
    for (const s of H.swipes) if (s.t < 1.6) fan(s, -1, K.Q.rangeM + .3, s.t);
    for (const f of H.fires) fan(f, f.r0 - .3, f.r1 + .2, 0, true);
    for (const c of H.cuts) if (c.t > -1) out.push({ key: c, t: Math.max(0, c.way.near(pp.x, pp.z)[0] / K.W.speed - c.t), stay: c.t > 0, in: (px, pz) => { const [m, off] = c.way.near(px, pz), ago = c.t - m / K.W.speed; return off < K.W.width + .35 && ago < K.W.burnSeconds; } });
    const w = H.throwing; if (w) { const near = (way, px, pz) => way.near(px, pz)[1] < K.E.widthM / 2 + .6; if (w.t < K.E.out) out.push({ key: w, t: Math.max(0, -w.t), in: (px, pz) => near(w.out, px, pz) || !w.stop && near(w.back, px, pz) }); else if (!w.stop) out.push({ key: w.back, t: Math.max(0, K.E.out + K.E.hang - w.t), in: (px, pz) => near(w.back, px, pz) }); }
    if (H.roar && !H.roar.hit) { const r = H.roar, safe = H.props.anvils.map(q => { const d = hyp(q.x - r.x, q.z - r.z) || 1; return { x: q.x + (q.x - r.x) / d * 2.2, z: q.z + (q.z - r.z) / d * 2.2 }; }); if (r.front > -1 || r.t + r.for > .35) out.push({ key: 'roar' + r.for, t: r.front < 0 ? -r.t : 0, goto: safe, in: (px, pz) => !H.props.cold(r.x, r.z, px, pz) }); }
  } else if (b.type === 'tollkeeper') {
    const dry = (px, pz) => H.props.isDry(px, pz);
    for (const s of H.drops) circle(s, s.x, s.z, s.r, s.t);
    for (const s of H.rings) if (!s.hit && !dry(pp.x, pp.z)) { const d = hyp(pp.x - s.x, pp.z - s.z) - s.r - K.Q.ring.width / 2 - .3; if (d > 0 && d < 3) out.push({ key: s, t: d / K.Q.ring.speed, roll: true, in: () => true }); }
    // the tide: from the moment he rings, on to a stone (a careful player goes already while the crack blazes, seen in `react`)
    if (H.tide.phase === 'rise' || a?.kind === 'W' && a.t > .5) out.push({ key: 'tide', t: H.tide.phase === 'rise' ? K.W.rise - H.tide.t : K.W.windup - a.t + K.W.rise, goto: H.props.stones, in: (px, pz) => !dry(px, pz) });
    for (const s of H.bells) if (s.lit && s.burst - s.t < 1.15) circle(s, s.x, s.z, K.R.radiusM, s.burst - s.t);
    if (a?.kind === 'E' && a.stage === 'windup') { const col = H.props.columns.filter(c => !c.gone).map(c => { const d = hyp(c.x - x, c.z - z) || 1; return { x: c.x + (c.x - x) / d * 1.9, z: c.z + (c.z - z) / d * 1.9 }; }); line(a, x, z, a.ang, 0, K.E.lengthM, K.E.widthM / 2 + .35, K.E.windup - a.t); out.at(-1).goto = col.filter(c => hyp(c.x - pp.x, c.z - pp.z) < 3); }
  } else if (b.type === 'lighthouseCrab') {
    for (const s of H.drops) circle(s, s.x, s.z, s.r, s.t);
    if (a?.kind === 'Q' && !a.shut) circle(a, a.tx, a.tz, K.Q.radiusM, a.windup - a.t);
    const r = H.barrel; if (r) { const ux = Math.sin(r.ang), uz = Math.cos(r.ang), al = (pp.x - r.x) * ux + (pp.z - r.z) * uz, t = r.t < r.warn ? r.warn - r.t + Math.max(0, al - 1.4) / K.E.speed : Math.max(0, (al - 1.4) / K.E.speed - (r.t - r.warn));
      if (r.t < r.warn || al > (r.t - r.warn) * K.E.speed - 1.4) line(r, r.x, r.z, r.ang, 0, r.len, K.E.halfM + .3, t); }
    // the light: walk on in front of it, roll through it at the last moment, or stand behind a shell
    const l = H.beam; if (l) {
      const on = l.t >= l.warn, w = l.kind === 'hunt' ? Math.max(.25, Math.abs(l.vel)) : K.R.speed[l.lvl - 1], way = l.kind === 'hunt' ? Math.sign(l.vel || Math.atan2(Math.sin(l.goal - l.ang), Math.cos(l.goal - l.ang))) || 1 : l.turn, wrap = q => Math.atan2(Math.sin(q), Math.cos(q));
      const ahead = (px, pz, i) => wrap(Math.atan2(px - l.x, pz - l.z) - H.beamAt(i)) * way, half = (px, pz) => Math.atan2(K.W.near + .25 + K.W.widen * 5, Math.max(1.2, hyp(px - l.x, pz - l.z)));
      const lit = (px, pz, soon) => { if (H.props.covers(l.x, l.z, px, pz)) return false; for (let i = 0; i < l.n; i++) { const q = ahead(px, pz, i), h = half(px, pz); if (q > -h && q < h + w * soon) return true; } return false; };
      let t = 9; for (let i = 0; i < l.n; i++) { const q = ahead(pp.x, pp.z, i), h = half(pp.x, pp.z); if (q > -h) t = Math.min(t, Math.max(0, q - h) / w); } if (!on) t += l.warn - l.t;
      const d = Math.max(2.4, hyp(pp.x - l.x, pp.z - l.z)), me = Math.atan2(pp.x - l.x, pp.z - l.z), go = [.35, .6, .9].map(q => ({ x: l.x + Math.sin(me + q * way) * d, z: l.z + Math.cos(me + q * way) * d })).filter(p => canStand(p.x, p.z));
      if (t < 1.6) out.push({ key: l, t, goto: go, in: (px, pz) => lit(px, pz, .7) }); }
  } else {
    for (const s of H.blobs) circle(s, s.x, s.z, K.Q.radiusM, s.t);
    for (const s of H.puddles) circle(s, s.x, s.z, K.Q.puddleRadiusM, 0, true);
    for (const s of H.meteors) circle(s, s.x, s.z, K.emberRain.radiusM, s.t);
    if (a?.kind === 'W' && a.t < a.windup) out.push({ key: a, t: a.windup - a.t, in: (px, pz) => { const d = hyp(px - a.x, pz - a.z); let q = Math.atan2(px - a.x, pz - a.z) - a.ang; q = Math.atan2(Math.sin(q), Math.cos(q)); return d < K.W.range + .3 && Math.abs(q) < K.W.spanDeg * Math.PI / 360 + .1; } });
    const F = H.floor(), now = F?.now();
    if (F) { const hot = F.tiles.filter(k => k.until > now && k.warnAt <= now + .8);
      if (hot.length) { const here = F.tiles[F.tileAt(pp.x, pp.z)];
        out.push({ key: 'lava' + hot[0].until.toFixed(2), t: here && here.until > now ? Math.max(0, here.lavaAt - now) : 1, stay: true, goto: F.tiles.filter(k => k.safeUntil > now), in: (px, pz) => { const k = F.tiles[F.tileAt(px, pz)]; return !!k && k.until > now && k.warnAt <= now + .8; } }); } }
  }
  return out;
}
const canStand = (x, z) => { if (G.boss?.type === 'orren' && (Math.abs(x - 49) > 10.8 || z < -99.1 || z > -85.8)) return false; const p = { x, z }; collide(p, .45); return hyp(p.x - x, p.z - z) < .05 && walkable(x, z); };

// the nearest potion that can be reached (one can fall off the floor), given up on after a few seconds
const given = new WeakMap();
function potion(max = 1e9) { let b = null, bd = 1e9; for (const q of I.pots) { const p = q.g.position, n = given.get(q) || 0, d = hyp(p.x - P().x, p.z - P().z); if (n > 40 || !canStand(p.x, p.z) || d > bd || d > max) continue; b = q; bd = d; } if (b) given.set(b, (given.get(b) || 0) + (bd > 25 ? 0 : 1)); return b?.g.position; }

// sees(e) = optional: which enemies it may go for (a dungeon map has enemies in every room, tools/bots/mapBot.js); fetch = how far it goes for a potion
export function createBot(cls, skill, sees = () => true, fetch = 1e9) {
  const S = SKILLS[skill], ranged = RANGED(cls), seen = new Map();
  let plan = null, think = 0, hold = 0, dodgeIdea = null, stuckT = 0, last = [0, 0], wiggle = 0, side = 1, drinkWait = 0;
  const v = (x, z) => P().clone().set(x, 0, z);
  const walk = (x, z) => { st.target = null; moveTo.set(x, 0, z); G.moving = true; };
  function noticed(list, dt) {   // hazards the player has had time to see (and did not miss)
    const keep = new Map(), out = [];
    for (const h of list) { const k = seen.get(h.key) || keep.get(h.key) || { t: 0, miss: Math.random() < S.miss, roll: Math.random() >= S.dodgeMiss }; if (!keep.has(h.key)) { k.t += dt; keep.set(h.key, k); }
      h.memo = k; if (k.t >= S.react && (!k.miss || k.t > 3)) out.push(h); }
    seen.clear(); for (const [k, x] of keep) seen.set(k, x); return out;
  }
  function escape(list) {        // nearest spot outside every noticed hazard
    const pp = P(), bad = (x, z) => list.reduce((n, h) => n + (!h.roll && h.in(x, z) ? 1 : 0), 0);
    let best = null, score = bad(pp.x, pp.z) * 100;
    for (const h of list) for (const g of h.goto || []) { const s = bad(g.x, g.z) * 100 + hyp(g.x - pp.x, g.z - pp.z); if (s < score) { score = s; best = g; } }
    for (let r = .8; r <= 9; r += .8) for (let i = 0; i < 14; i++) { const q = i / 14 * 6.283, x = pp.x + Math.sin(q) * r, z = pp.z + Math.cos(q) * r, s = bad(x, z) * 100 + r; if (s < score && canStand(x, z)) { score = s; best = { x, z }; } }
    return best;
  }
  return function tick(dt, goal) {
    if (st.dead) return;
    if (I.bossScene?.active) { I.bossScene.skip(true); return; }   // a scene is playing: any key
    const pp = P(), noted = noticed(hazards(), dt);
    drinkWait -= dt; if (st.hp / st.maxHp < S.drink && drinkWait <= 0) { drinkWait = S.think * 3; if (S.kite || Math.random() < .5) I.drink(); }
    // the last-moment dodge roll
    const now = noted.filter(h => h.in(pp.x, pp.z));
    if (st.cd.S <= 0 && !st.dodge && !st.jump) for (const h of now) if (!h.stay && h.t < .16 && h.memo.roll) { I.cast('S'); return; }
    // a careful melee hero also rolls through the big swing of an elite or a heavy enemy
    if (S.kite && !ranged && st.cd.S <= 0 && !st.dodge && !st.jump && !st.spin) for (const e of enemies) {
      if (e.dead || e.stun > 0 || e.aim > 0 || e.def.ranged || e.def.boss || !(e.elite || e.def.dmg > st.maxHp * .07) || e.atk > .1 || hyp(e.g.position.x - pp.x, e.g.position.z - pp.z) > e.def.reach + .1) continue;
      if (Math.random() < .5) { I.cast('S'); return; } }
    think -= dt; if (think > 0) return; think = S.think;
    // stuck on scenery: walk sideways for a moment
    const far = st.target && hyp(st.target.g.position.x - pp.x, st.target.g.position.z - pp.z) > I.basicAttack().rangeM;
    if ((G.moving || far) && hyp(pp.x - last[0], pp.z - last[1]) < .06) stuckT += S.think; else stuckT = 0;
    last = [pp.x, pp.z]; if (stuckT > .5) { stuckT = 0; wiggle = .7; side = -side; }
    if (wiggle > 0) { wiggle -= S.think; const q = Math.random() * 6.283; walk(pp.x + Math.sin(q) * 3, pp.z + Math.cos(q) * 3); return; }
    if (now.some(h => !h.roll && !(h.arrow && h.t > .45))) { const to = escape(noted); if (to) { walk(to.x, to.z); return; } }
    // Vesperlock's doors: a careful hero crosses a threshold toward him, then stands behind it when he folds shut
    if (S.kite && G.boss?.type === 'vesperlock' && !(G.boss.exposed > .4) && G.boss.phase > 2) {
      const H = I.BRAINS.vesperlock.hazards(), e = G.boss.g.position, a = G.boss.act, right = H.prints.find(p => H.right(p));
      if (a?.kind === 'R' && right) { const q = Math.atan2(right.x - e.x, right.z - e.z); walk(right.x + Math.sin(q) * 2.1, right.z + Math.cos(q) * 2.1); return; }
      const p = H.prints[0]; if (p && !right && a?.kind !== 'E') { const q = Math.atan2(e.x - p.x, e.z - p.z), off = hyp(p.x - pp.x, p.z - pp.z), behind = (pp.x - p.x) * Math.sin(q) + (pp.z - p.z) * Math.cos(q) < -.9; plan ??= null; if (off > 1.7 && !behind) { walk(p.x - Math.sin(q) * 2.3 + Math.cos(q) * (Math.abs((pp.x - p.x) * Math.cos(q) - (pp.z - p.z) * Math.sin(q)) < 1.2 ? 2 : 0), p.z - Math.cos(q) * 2.3 - Math.sin(q) * (Math.abs((pp.x - p.x) * Math.cos(q) - (pp.z - p.z) * Math.sin(q)) < 1.2 ? 2 : 0)); return; } walk(p.x + Math.sin(q) * 1.2, p.z + Math.cos(q) * 1.2); return; }
    }
    // who to fight: the boss while he is open, else the closest
    const live = enemies.filter(e => !e.dead && !e.gone && e.spawn >= 1 && sees(e)), d = e => hyp(e.g.position.x - pp.x, e.g.position.z - pp.z);
    let foe = null; for (const e of live) if (!foe || d(e) - (e === G.boss ? 1.5 : 0) < d(foe)) foe = e;
    if (G.boss && !G.boss.dead && G.boss.spawn >= 1 && G.boss.exposed > .4) foe = G.boss;
    if (!foe) { if (goal) walk(goal.x, goal.z); return; }
    const near = r => live.filter(e => d(e) < r + (e.def.size || 1) * .2).length, D = d(foe), at = v(foe.g.position.x, foe.g.position.z), big = foe === G.boss || foe.elite;
    // a careful melee hero fights heavies like this: hit, back off before the big swing, roll in through it when the roll is ready
    if (S.kite && !ranged && !st.spin && !st.jump && st.cd.S > .15) { const h = live.find(e => e !== G.boss && !(e.stun > 0) && !e.def.ranged && e.spd < 2.6 && (e.elite || e.type === 'crab' || e.def.dmg > st.maxHp * .07) && e.atk < .3 && d(e) < e.def.reach + .8);
      if (h) { const q = Math.atan2(pp.x - h.g.position.x, pp.z - h.g.position.z); for (const o of [0, .6, -.6, 1.2, -1.2]) { const x = pp.x + Math.sin(q + o) * 2, z = pp.z + Math.cos(q + o) * 2; if (canStand(x, z)) { walk(x, z); return; } } } }
    // abilities
    hold -= S.think;
    if (hold <= 0 && !st.spin && !st.jump) {
      const use = (k, to) => { if (st.cd[k] > 0 || !isOpen(G.hero, k)) return false; I.cast(k, to); hold = S.hold * (1 + Math.random()); return true; };
      if (cls === 'warrior') {
        if (((foe === G.boss && D < 6) || (S.kite ? near(7) >= 4 && (st.hp < st.maxHp * .5 || globalThis.tfRun?.info().type === 'elite') || foe.elite && D < 4 : near(7) >= 4)) && use('R', at)) return;
        if (S.kite && !G.boss && D <= 3 && (near(4) >= 2 || foe.elite) && use('E', at)) return;
        if (D > 3 && D < 8 && (S.kite || Math.random() < .5) && !noted.some(h => !h.arrow && h.in(at.x, at.z)) && use('E', at)) return;
        if ((near(3) >= 2 || (big && D < 2.8)) && use('W', at)) return;
        if (D < 3.1 && use('Q', at)) return;
      } else {
        const melee = live.filter(e => !e.def.ranged && d(e) < e.def.reach + 1.1).length;
        if (S.kite && melee && st.cd.E <= 0 && isOpen(G.hero, 'E')) { const q = Math.atan2(pp.x - at.x, pp.z - at.z); for (const o of [0, .6, -.6, 1.2, -1.2]) { const x = pp.x + Math.sin(q + o) * 5, z = pp.z + Math.cos(q + o) * 5; if (canStand(x, z)) { use('E', v(x, z)); return; } } }
        if ((foe === G.boss || near(8) >= 4) && D < 9 && use('R', at)) return;
        if (cls === 'mage' ? near(3.6) >= 1 && use('W', at) : D < 9 && (big || near(9) >= 2) && use('W', at)) return;
        if (D < 9 && use('Q', at)) return;
      }
    }
    // potions on the ground, when it is quiet
    if (S.kite && st.pots < 5 && D > 5) { const q = potion(fetch); if (q) { walk(q.x, q.z); return; } }
    // a careful hero steps back between hits (ranged: keeps its distance; melee: out of a normal enemy's reach, never from the boss)
    if (S.kite && st.atkCd > .12 && !st.spin && (ranged || S.step && !G.boss && !foe.elite)) {
      let ax = 0, az = 0; for (const e of live) { const k = d(e), r = e === G.boss ? 5.2 : (e.def.ranged ? 0 : e.def.reach + (ranged ? 2.2 : .45)); if (k < r) { ax += (pp.x - e.g.position.x) / k * (r - k); az += (pp.z - e.g.position.z) / k * (r - k); } }
      if (hyp(ax, az) > .2) { const q = Math.atan2(ax, az); let best = null, bs = -1e9;
        for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6]) for (const L of [ranged ? 2.4 : 1.2]) { const x = pp.x + Math.sin(q + o) * L, z = pp.z + Math.cos(q + o) * L; if (!canStand(x, z) || noted.some(h => h.in(x, z))) continue;
          let s = -Math.abs(o) * .3; for (const e of live) s += Math.min(6, hyp(e.g.position.x - x, e.g.position.z - z)) * .3; if (s > bs) { bs = s; best = { x, z }; } }
        if (best) { walk(best.x, best.z); return; } }
    }
    // do not walk into a noticed hazard to reach a target
    if (!ranged && noted.some(h => !h.roll && !h.arrow && h.in(at.x, at.z) && h.t < 1) && D > 2.6) { G.moving = false; st.target = null; return; }
    st.target = foe; G.moving = false;
  };
}

// ---------- one try: from room `from` (0 = the first) until the boss falls, the hero dies or time runs out ----------
// arms (DUAL, with --new dualWield): one = nothing in the left hand, two = two weapons just as good, weak = the left one has half the damage,
//   big = one two-handed weapon. form = a branch form from level 20, for the Gladiator
function arm(h, arms, form) {
  if (form) h.line = { branch: form, stage: 1 }; if (!arms) return; h.twoWeapons = 1; const w = h.eq?.weapon; if (!w) return; delete h.eq.left;
  const base = { ...structuredClone(w), hands: 1, name: w.name.replace(/Greatsword|Claymore/, 'Broadsword').replace('Warhammer', 'Morningstar') }; if (w.hands === 2) { base.stats.dmg = Math.round(w.stats.dmg / 1.6); base.stats.as = (w.stats.as || 0) + .1; }
  h.eq.weapon = arms === 'big' ? { ...base, name: 'Bot Greatsword', hands: 2, stats: { dmg: Math.round(base.stats.dmg * 1.6), as: (base.stats.as || 0) - .1 } } : base;
  if (arms === 'two' || arms === 'weak') h.eq.left = { ...structuredClone(base), stones: base.stones?.map(() => null), marks: [], stats: { ...base.stats, dmg: Math.round(base.stats.dmg * (arms === 'weak' ? .5 : 1)) } };
}
export async function play({ cls, skill, lvl = 1, weapon, from = 0, only = null, pots = 2, hero = null, seed = 1, limit = 330, arms = '', form = '' }) {
  let s = seed * 7919 >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let i = 0; i < seed * 13; i++) rng();
  V.clearTimers(); G.quickHero = true;
  const h = hero || makeHero(cls, lvl, weapon); h.pots = pots; if (!hero) arm(h, arms, form);
  if (hero) {   // a hero from an earlier dungeon: the strongest weapon it found, and its new skill points
    const best = [h.eq?.weapon, ...(h.inv || []), ...(h.overflow || [])].filter(w => w?.slot === 'weapon' && w.stats).sort((a, b) => b.stats.dmg * (1 + .08 * ((b.marks?.length || 0) + !!b.power)) - a.stats.dmg * (1 + .08 * ((a.marks?.length || 0) + !!a.power)))[0]; if (best) h.eq = { ...h.eq, weapon: best };
    h.inv = []; h.overflow = []; spend(h); }
  I.applyHero(h); I.recalc(); I.restartRun(); I.settleGear?.();
  const run = globalThis.tfRun, rooms = run.layout.rooms, gates = run.layout.gates, lastRoom = rooms.length - 1;
  if (from) run.start(from === 'boss' ? lastRoom : from === 'elite' ? rooms.findIndex(r => r.type === 'elite') : from);
  // the boss door: skip through it before the clock starts
  if (from === 'boss') for (let i = 0; i < 300 && (run.info().cur < lastRoom || !G.boss || I.bossScene?.active); i++) { if (I.bossScene?.active) I.bossScene.skip(true); V.step(DT); }
  st.hp = st.maxHp; st.pots = pots;
  const bot = createBot(cls, skill), log = [], moves = {}; let rec = null, act = null, hp = st.hp, pn = st.pots, t = 0, bossT = 0, bossUp = false, done = false; let potT = 0, potAt = null; let n = 0; const dbg = []; let lvls = st.lvl, rest = 0; const way = { best: 1e9, t: 0, tries: 0, via: null };
  const lvl0 = st.lvl, by = {}, big = {}, dealt = {}; let bossHp;
  globalThis.__hurt = (d, src) => { const k = rec.type[0] + ':' + (src ? (src.elite ? 'elite ' : '') + src.type : G.boss?.act?.kind || 'other'); by[k] = (by[k] || 0) + d / st.maxHp; big[k] = Math.max(big[k] || 0, +(d / st.maxHp).toFixed(2)); };   // big = the heaviest single hit of each kind
  while (t < limit && !st.dead && !done) {
    const inf = run.info(), R = rooms[inf.cur], state = inf.state[inf.cur];
    if (!rec || rec.i !== inf.cur) { if (only != null && rec) break; rec = { i: inf.cur, type: R.type, t: 0, hurt: 0, pots: 0, low: 1, lvl: st.lvl }; log.push(rec); way.best = 1e9; way.t = 0; way.via = null; rest = 0; }
    let goal = null;
    if (R.type === 'treasure' && inf.chest && !inf.chest.open) goal = inf.chest;
    else if (state === 'cleared' && inf.cur < lastRoom) { const g = gates[inf.cur], n = rooms[inf.cur + 1], past = (P().x - g.x) * R.toNext[0] + (P().z - g.z) * R.toNext[1];
      const pot = SKILLS[skill].kite && st.pots < 5 && (potT > 0 || (potT = .3, potAt = potion())) && potAt && I.pots.length && potAt; potT -= DT;
      goal = pot ? pot : past < -.4 ? { x: g.x + R.toNext[0] * .8, z: g.z + R.toNext[1] * .8 } : n.type === 'boss' ? { x: 0, z: 5 } : { x: n.c[0], z: n.c[1] };
      // no progress for a while: go by the middle of the room, then a random spot, and try again
      const far = hyp(goal.x - P().x, goal.z - P().z); if (far < way.best - .4) { way.best = far; way.t = 0; } else way.t += DT;
      if (way.t > 1.5) { way.t = 0; way.best = 1e9; way.tries++; const q = Math.random() * 6.283, r = way.tries % 3 === 1 ? 0 : 5; way.via = { x: R.c[0] + Math.sin(q) * r, z: R.c[1] + Math.cos(q) * r, t: 1.4 }; }
      if (way.via && (way.via.t -= DT) > 0) goal = way.via; }
    else if (R.type === 'boss' && !G.boss) goal = { x: 0, z: 5 };
    // a careful hero spends new skill points and catches a breath before the next door
    if (st.lvl !== lvls) { lvls = st.lvl; I.heroSnapshot(); spend(G.hero); G.kit = loadout(G.hero); I.recalcStats(); }
    if (state === 'cleared' && SKILLS[skill].kite && st.hp < st.maxHp * .75 && rest < 15 && goal !== potAt) { rest += DT; goal = null; G.moving = false; }
    bot(DT, goal); V.step(DT); t += DT;
    if (state === 'active' || R.type === 'boss') rec.t += DT;
    if (globalThis.__dbg && rec.t > 60 && dbg.length < 60 && (n++ % 6 === 0)) dbg.push([G.boss ? [G.boss.act?.kind, +(G.boss.hp / G.boss.max).toFixed(2), G.boss.phase].join() : '', st.hp, P().x, P().z, G.moving, !!st.target, st.atkCd, moveTo.x, moveTo.z, ...enemies.filter(e => !e.dead).map(e => [e.type, e.g.position.x, e.g.position.z, e.hp, e.aim, e.spawn])].map(x => typeof x === 'number' ? +x.toFixed(1) : Array.isArray(x) ? x.map(y => y.toFixed ? +y.toFixed(1) : y).join() : x).join(' '));
    if (st.hp < hp) rec.hurt += (hp - st.hp) / st.maxHp; if (st.pots < pn) rec.pots++; hp = st.hp; pn = st.pots; rec.low = Math.min(rec.low, st.hp / st.maxHp);
    if (G.boss) { const d = Math.round(hyp(G.boss.g.position.x - P().x, G.boss.g.position.z - P().z)), l = (bossHp ?? G.boss.hp) - G.boss.hp; bossHp = G.boss.hp; if (l > 0) dealt[d] = +((dealt[d] || 0) + l / G.boss.max).toFixed(3);   // dealt = from how far away his health was taken
      bossUp = true; if (!G.boss.dying && !G.boss.entering) bossT += DT; if (G.boss.act && G.boss.act !== act) { moves[G.boss.act.kind] = (moves[G.boss.act.kind] || 0) + 1; } act = G.boss.act; rec.left = G.boss.hp / G.boss.max; rec.blvl = G.boss.def.level; rec.phase = G.boss.phase; }
    else if (bossUp && G.bossBeaten) { done = true; rec.left = 0; }
  }
  const out = { cls, skill, lvl: lvl0, end: st.lvl, died: st.dead, won: done, t: +t.toFixed(0), bossT: +bossT.toFixed(1), moves, by, big, dealt, dbg, log, potsLeft: st.pots };
  if (only == null) { I.heroSnapshot(); out.hero = JSON.parse(JSON.stringify(G.hero)); }
  G.boss = null; return out;
}
// ---------- the horde test room (?horde, js/game/hordeTest.js; node tools/bots/duel.mjs --horde <zone>) ----------
export async function hordeRun({ cls, skill, lvl = 10, weapon = 'rare', pots = 3, seed = 1, limit = 240 }) {
  let s = seed * 7919 >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let i = 0; i < seed * 13; i++) rng();
  V.clearTimers(); G.quickHero = true; const h = makeHero(cls, lvl, weapon); h.pots = pots; I.applyHero(h); I.recalc(); I.restartRun(); I.settleGear?.(); st.hp = st.maxHp; st.pots = pots;
  const bot = createBot(cls, skill), H = globalThis.tfHorde, by = {}, xp0 = st.xp; let t = 0, top = 0, sum = 0, n = 0, low = 1, next = st.next, was = st.lvl; const from = [];
  globalThis.__hurt = (d, src) => { const k = src ? (src.elite ? 'elite ' : '') + src.type : 'other'; by[k] = +((by[k] || 0) + d / st.maxHp).toFixed(2); };
  while (t < limit && !st.dead && !H.at.over) { bot(DT, { x: 0, z: 0 }); V.step(DT); t += DT; const a = H.at.alive; if (a) { sum += a; n++; } top = Math.max(top, a); low = Math.min(low, st.hp / st.maxHp); if (H.at.surge >= from.length) from.push(+t.toFixed(0)); }
  return { cls, skill, lvl, won: H.at.over, surge: H.at.surge + 1, t: +t.toFixed(0), from, top, mean: +(sum / Math.max(1, n)).toFixed(1), low: +low.toFixed(2), pots: pots - st.pots, xp: +((st.lvl > was ? next - xp0 + st.xp : st.xp - xp0) / next).toFixed(2), by };
}
// ---------- a duel in the open world: one hero against the boss of ?bossTest=vesperlock (tools/bots/duel.mjs) ----------
export async function duel({ cls, skill, lvl = 35, weapon = 'epic', pots = 5, seed = 1, limit = 420 }) {
  let s = seed * 7919 >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let i = 0; i < seed * 13; i++) rng();
  V.clearTimers(); G.quickHero = true; const h = makeHero(cls, lvl, weapon); h.pots = pots; I.applyHero(h); I.recalc(); I.restartRun(); I.settleGear?.(); I.bossScene.show('later');
  for (let i = 0; i < 200 && (!G.boss || G.boss.entering || I.bossScene.active); i++) { if (I.bossScene.active) I.bossScene.skip(true); V.step(DT); }
  st.hp = st.maxHp; st.pots = pots; const bot = createBot(cls, skill), moves = {}, by = {}, at = []; let t = 0, act = null, hp = st.hp, hurt = 0, tricks = 0, was = 0, ph = 1; const e = G.boss; if (!e) return { cls, skill, none: true };
  globalThis.__hurt = d => { const k = e.act?.kind || 'other'; by[k] = +((by[k] || 0) + d / st.maxHp).toFixed(2); };
  while (t < limit && !st.dead && G.boss) { bot(DT, null); V.step(DT); if (!e.dying) t += DT; if (st.hp < hp) hurt += (hp - st.hp) / st.maxHp; hp = st.hp; if (e.act && e.act !== act) moves[e.act.kind] = (moves[e.act.kind] || 0) + 1; act = e.act; if (e.stun > 3 && was <= 3) tricks++; was = e.stun; if (e.phase !== ph) { ph = e.phase; at.push(+t.toFixed(0)); } }
  return { cls, skill, lvl, boss: e.def.level, hp: e.max, hero: st.maxHp, won: !st.dead && !G.boss, left: +Math.max(0, e.hp / e.max).toFixed(2), t: +t.toFixed(0), at, hurt: +hurt.toFixed(2), pots: pots - st.pots, tricks, moves, by };
}
export { spend, makeHero };
