// CO-OP: the same enemies on both screens. The host's browser runs them (js/game/enemyUpdate.js) and sends 20 pictures a
// second; the guest's browser moves its copies along those pictures and sends back every hit it lands.
import { coop } from '../coop/state.js';
import { mix, mixAngle } from '../coop/playback.js';
import { createAggro } from '../coop/aggro.js';
import { NEW } from '../data/newLooks.js';
import { COOP } from '../data/coop.js';
import { WEIGHTS } from '../data/hitFeel.js';
import { status } from '../status/store.js';   // STATUS
import * as THREE from 'three';
import { onRouse, rouse } from '../peace/peace.js';   // PEACE
import { G, bossScene, arrows, burst, clearAim, comeAndGo, elites, enemies, fireArrow, hurtPlayer, interrupt, killEnemy, makeEnemy, player, poseEnemy, 
  rares, reactTo, spawnBoss, st, startAim, treeCombat, updAim, weightAt } from './index.js';

let next = 1, hits = 0, pending = [], dragging = null;   // pending = hits of ours the host hasn't counted yet
const known = new Map();                // the host's number -> our enemy
const r2 = v => Math.round(v * 100) / 100, dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const spawnCol = new THREE.Color(2.4, .9, .3);

export const foeOf = n => known.get(n);
export function forgetFoes() { known.clear(); pending = []; for (const e of enemies) e.told = false; }
export function tellAgain() { for (const e of enemies) e.told = false; }

// ================= host =================
// Everything the friend's browser needs to make the same enemy.
function announce(e) {
  if (e.told || e.dead) return; e.told = true;
  if ((e.elite || e.rare) && !e.nid && !e.elite?.child && coop.friend) { const k = COOP.health.elite / COOP.health.normal; e.max = Math.round(e.max * k); e.hp = Math.min(e.max, Math.round(e.hp * k)); } e.nid ??= next++; known.set(e.nid, e);
  const d = e.def, el = e.elite;
  coop.tell('foe', { n: e.nid, y: e.type, so: e.soulOf, x: r2(e.g.position.x), z: r2(e.g.position.z), hp: e.hp, max: e.max, sp: r2(e.spd), d: d.dmg, l: d.level, ti: d.tier, xp: d.xp, ac: d.atkCd, sz: d.size, sc: d.specialScale, up: r2(e.spawn),
    el: el ? { traits: el.traits, child: el.child, shield: el.shield } : 0, ra: e.rare ? 1 : 0, b: e === G.boss ? 1 : 0, en: e.entering ? 1 : 0 });
}
export function announceAll() { for (const e of enemies) announce(e); }
// One picture: number, x, z, turn, health, flags (1 walks, 2 aims, 4 goes for the guest, 8 busy with a move), stun, flip, time to its next hit, swing
export function foePicture() {
  const out = [];
  for (const e of enemies) if (e.told && !e.dead) out.push([e.nid, r2(e.g.position.x), r2(e.g.position.z), r2(e.g.rotation.y % 6.2832), e.hp,
    (e.mv ? 1 : 0) | (e.aim > 0 ? 2 : 0) | (e.prey ? 4 : 0) | (e.act ? 8 : 0), r2(e.stun), r2(e.flip), r2(Math.min(9, e.def.boss ? e.melee || 0 : e.atk)), r2(e.swing || 0)]);
  return out;
}
export const ackHits = () => hits, freshHits = () => { hits = 0; };   // freshHits: a friend who (re)joined counts from one again

const aggro = NEW.coopAggro ? createAggro(COOP.aggro) : null;
coop.blame = (e, d, friend) => aggro?.blame(e, d, friend);   // host: whose hit it was
// Who an enemy goes for: null = this browser's own hero, else the friend ({ friend, x, z, jump }).
coop.prey = (e, dt = 0) => {
  const f = coop.friend; if (!coop.host || !f) { if (e) e.prey = false; return null; }
  if (f.dead || st.dead) e.prey = !f.dead;
  else if (aggro) aggro.think(e, [player.position, f.at], enemies, dt);
  else if (!e.act && (e.preyT = (e.preyT || 0) - dt) <= 0) {
    const x = e.g.position.x, z = e.g.position.z, mine = dist(x, z, player.position.x, player.position.z), theirs = dist(x, z, f.at.x, f.at.z);
    if (e.prey === undefined) e.prey = theirs < mine; else if (e.prey ? mine < theirs * COOP.aggro.closer : theirs < mine * COOP.aggro.closer) e.prey = !e.prey;
    e.preyT = COOP.aggro.every;
  }
  return e.prey ? f.at : null;
};
// A blow lands on whoever the enemy goes for. The friend's own browser decides whether it really reached them.
coop.strike = (e, d) => { if (coop.prey(e)) coop.tellFoe('hurt', e, d, e.def.reach || 2); else hurtPlayer(d, e); };
coop.health = df => coop.friend ? Math.round(df.hp * COOP.health[df.boss ? 'boss' : 'normal']) : df.hp;
coop.tellFoe = (what, e, ...a) => { if (coop.host) announce(e); if (e.nid) coop.tell(what, e.nid, ...a); };
coop.blocked = e => coop.tellFoe('ward', e, e.elite.shield);
// True = go on with the kill. The host tells the friend; the guest waits to be told.
coop.fell = e => {
  if (coop.host) { announce(e); if (e.nid) { known.delete(e.nid); coop.tell('dead', e.nid, r2(e.g.position.x), r2(e.g.position.z)); } return true; }
  if (coop.byHost) return true;
  coop.tellFoe('kill', e); return false;
};

onRouse(e => { if (coop.host) coop.tellFoe('roused', e); });   // PEACE
// What the guest did to an enemy, arriving at the host.
export const HOST_HEARS = {
  hit(n, d, kx, kz, stun, seq, w) {
    hits = Math.max(hits, seq); const e = known.get(n); if (!e || e.dead || e.entering || e.dying || !(d >= 0)) return;
    rouse(e);   // PEACE: the friend's blow counts like the host's
    e.hp -= d; coop.blame(e, d, true); e.kb.x += kx; e.kb.z += kz; if (stun) e.stun = Math.max(e.stun, e.def.boss ? Math.min(stun, .35) : stun);
    if (e.elite) elites.afterHit(e);
    const f = coop.friend?.at, how = weightAt(w); if (f) reactTo(e, how, e.g.position.x - f.x, e.g.position.z - f.z);   // HITFEEL
    if (e.hp <= 0) killEnemy(e); else interrupt(e, how);
  },
  kill(n) { const e = known.get(n); if (e && !e.dead && !e.def.boss) killEnemy(e); },
  ward(n) { const e = known.get(n); if (e?.elite && !e.dead) elites.blocks(e); },
  flip(n, s) { const e = known.get(n); if (e) { e.flip = s; e.stun = Math.max(e.stun, s); } },
  freeze(n, s) { const e = known.get(n); if (e) e.stun = Math.max(e.stun, s); },
  slow(n, f, s) { const e = known.get(n); if (!e) return; status.set(e, 'chill', { seconds: s, slow: Math.min(.9, f), told: true, from: coop.friend?.name });/* STATUS */ e.baseSpd ??= e.spd; e.slowT = Math.max(e.slowT || 0, s); e.spd = Math.min(e.spd, e.baseSpd * (1 - Math.min(.9, f))); },
  // the friend's Cyclone pulls enemies toward them: on until the next word (or .3 s of silence)
  drag(radius, mps) { dragging = radius > 0 ? { radius, mps, t: .3 } : null; },
  nudge(n, what) { const e = known.get(n); if (e && !e.dead) G.vale?.foes?.nudge(e, what); },   // LAND: the friend went through a gate, or into a coat (js/land/foes/)
  heal(n, h) { const e = known.get(n); if (e && !e.dead) e.hp = Math.min(e.max, e.hp + h); },
};

export function dragFoes(dt) {   // host, every frame
  const f = coop.friend; if (!dragging) return; if (!f || f.dead || (dragging.t -= dt) <= 0) { dragging = null; return; }
  treeCombat.pullTo(f.at, dragging.radius, dragging.mps, dt);
}

// ================= guest =================
let dragT = 0;
coop.drag = (radius, mps, dt) => { if (!radius) { if (dragT !== 0) coop.tell('drag', 0, 0); dragT = 0; } else if ((dragT -= dt) <= 0) { dragT = .1; coop.tell('drag', radius, mps); } return true; };
coop.sendHit = (e, d, kb, stun, weight = 'none') => {
  if (!e.nid) return; hits++; pending.push({ seq: hits, n: e.nid, d });
  coop.tell('hit', e.nid, d, kb ? r2(kb.x) : 0, kb ? r2(kb.z) : 0, r2(stun || 0), hits, WEIGHTS.indexOf(weight));
};
export const GUEST_HEARS = {
  roused(n) { const e = known.get(n); if (e) rouse(e, true); },   // PEACE: the host's hero hit it
  foe(r) {
    if (known.has(r.n)) return;
    let e;
    if (r.b) { spawnBoss(!r.en); e = G.boss; } else { makeEnemy(r.y, r.x, r.z); e = enemies.at(-1); }
    e.nid = r.n; known.set(r.n, e); e.soulOf = r.so; e.g.position.x = r.x; e.g.position.z = r.z;
    if (r.el) { elites.makeElite(e, r.el); if (Math.abs((e.def.size || 1) - (r.sz || 1)) > .01) elites.sizeTo(e, r.sz || 1); }
    else if (r.ra) rares.makeRare(e);
    if (r.up > e.spawn) { e.spawn = r.up; e.g.scale.setScalar(Math.max(.01, Math.min(1, r.up))); }   // already grown up over there: a friend who came back saw none of them
    Object.assign(e, { hp: r.hp, max: r.max, spd: r.sp }); Object.assign(e.def, { dmg: r.d, level: r.l, tier: r.ti, xp: r.xp, atkCd: r.ac, specialScale: r.sc });
    if (!r.b) burst(r.x, .6, r.z, spawnCol, 10);
  },
  falls(n) { const e = known.get(n); if (e && !e.dead) bossScene.die(e); },   // BOSS SCENES: his death scene starts here too
  dead(n, x, z) {
    const e = known.get(n); if (bossScene.hold(e, () => GUEST_HEARS.dead(n, x, z))) return; known.delete(n); if (!e || e.dead) return;
    e.g.position.x = x; e.g.position.z = z; e.hp = 0;
    coop.byHost = true; try { killEnemy(e); } finally { coop.byHost = false; }
  },
  aim(n, ux, uz) { const e = known.get(n); if (!e || e.dead) return; clearAim(e); startAim(e, { x: e.g.position.x + ux * 5, z: e.g.position.z + uz * 5 }); },
  shot(n, ux, uz, x, z) { const e = known.get(n); if (!e || e.dead) return; e.aim = 0; e.ux = ux; e.uz = uz; fireArrow(e); const a = arrows.at(-1); a.m.position.x = x; a.m.position.z = z; },
  does(n, state, a) { const e = known.get(n); if (e && !e.dead) G.vale?.foes?.hear(e, state, a, foeOf); },   // LAND: what a creature of the coast starts to do
  split(n, size, max) { const e = known.get(n); if (e?.elite) { e.elite.split = true; e.max = max; elites.sizeTo(e, size); } },
  ward(n, left) { const e = known.get(n); if (e?.elite) while (e.elite.shield > left) elites.blocks(e); },
  struck(n, w, dx, dz) { const e = known.get(n); if (e && !e.dead) reactTo(e, weightAt(w), dx, dz); },   // HITFEEL: a hit by the host
  hurt(n, d, reach) {   // a blow the host's enemy aimed at us: it misses if we are clearly out of its reach on our screen
    const e = known.get(n); if (e && dist(e.g.position.x, e.g.position.z, player.position.x, player.position.z) > reach + 1.5 * (e.def.size || 1)) return;
    hurtPlayer(d, e);
  },
};
// One frame of every enemy in the guest's browser.
export function moveFoes(play, dt) {
  const S = play.around(), f = coop.friend; if (S) pending = pending.filter(p => p.seq > (S.now.ack || 0));
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i], g = e.g;
    if (comeAndGo(e, i, dt)) continue;
    if (e.staged || e.dying) continue;   // BOSS SCENES
    e.stun = Math.max(0, e.stun - dt); e.atk = Math.max(0, e.atk - dt); e.flip = Math.max(0, e.flip - dt); if (e.melee) e.melee = Math.max(0, e.melee - dt);
    const a = S?.a.f.get(e.nid), b = S?.b.f.get(e.nid), now = S && (S.now.f.get(e.nid) || a || b);
    if (!now) { if (S && (e.lost = (e.lost || 0) + dt) > 2.5) e.dead = .001; poseEnemy(e, e.def, 9, null, null, false, dt); continue; }   // the host no longer has it
    e.lost = 0;
    const p = a || b, q = b || a, k = S.k;
    g.position.x = mix(p[1], q[1], k); g.position.z = mix(p[2], q[2], k); g.rotation.y = mixAngle(p[3], q[3], Math.min(1, k));
    const F = now[5]; e.mv = !!(F & 1); e.forMe = !!(F & 4);
    if (now !== e.pic) {
      e.pic = now; e.stun = now[6]; e.flip = now[7]; if (e.def.boss) e.melee = now[8]; e.atk = now[8];
      if (now[9] > (e.swing || 0) + .05) e.swing = now[9];
      // his move is over once three pictures in a row say so (one alone can be older than the message that started it)
      if (e.def.boss) { e.calm = F & 8 ? 0 : (e.calm || 0) + 1; if (e.calm >= 3) e.act = null; else if (!e.act && F & 8) e.act = { kind: 'busy' }; }
    }
    if (e.aim > 0) { e.aim = Math.max(.02, e.aim - dt); e.aimAge = (e.aimAge || 0) + dt; updAim(e); if (!(F & 2) && e.aimAge > .25) { e.aim = 0; clearAim(e); } } else e.aimAge = 0;
    let hp = now[4]; for (const h of pending) if (h.n === e.nid) hp -= h.d; e.hp = Math.min(e.max, hp);
    if (e.hp <= 0) for (const ev of play.early(ev => ev[0] === 'dead' && ev[1] === e.nid)) GUEST_HEARS.dead(...ev.slice(1));
    if (e.dead) continue;
    const at = F & 4 || !f ? player.position : f.root.position;
    poseEnemy(e, e.def, dist(g.position.x, g.position.z, at.x, at.z), null, null, !!(F & 4 ? st.jump : f?.jump), dt);
  }
}
// An arrow that reaches the friend stops there; their own browser counts the damage.
coop.arrowStops = p => { const f = coop.friend; return !!f && !f.dead && !f.dodge && !f.jump && dist(p.x, p.z, f.root.position.x, f.root.position.z) < .7; };
