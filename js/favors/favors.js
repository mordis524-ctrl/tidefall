// FAVORS: the people you helped show up in a fight. Ties the rules (rules.js), the deeds (deeds.js, sway.js) and the pictures (looks/) to the game.
//
//   G.favors = createFavors(game)      game = everything js/game/index.js and js/world.js export (js/game/start.js, tagged FAVORS:)
//     .update(dt)      every frame, after the camera has moved and before the picture is drawn
//     .call(place)     0 or 1: call the worn favor (the key, the button)        .key(event)   true = the key was ours
//     .state()         { worn, unlocked, places, running, wait }                 .unlocked()   ids this hero has earned
//     .wear(id)        take one along or put it back (not in a fight)            .openPage()   "People who owe you one"
// Test: ?play&wave=2&favor=lightsOn or &favor=lightsOn:thole (which answer), &favor=all. A hero without favors: nothing here runs.
// CO-OP: calling tells the friend one small message ('favor'); each browser draws it, the host's enemies feel it.
import * as T from 'three';
import { camera, renderer, scene } from '../core.js';
import { sfx } from '../audio.js';
import { raise } from '../land/lift.js';
import { coop } from '../coop/state.js';
import { FAVOR_KEYS } from '../data/controls.js';
import { absorb } from '../pets/petCombat.js';
import { FAVORS, BEATS, PLACE, FREE, RULES } from '../data/favors.js';
import { picked } from '../story/facts.js';
import * as R from './rules.js';
import { DEEDS } from './deeds.js';
import { createSway } from './sway.js';
import { createStage } from './show.js';
import { createSlots } from './slot.js';

const LOOKS = Object.fromEntries(R.IDS.map(id => [id, () => import(`./looks/${id}.js`)]));
export function createFavors(game) {
  const { G, st, player, enemies, damageEnemy, toast = () => {}, PARAMS, IS_TOWN, collide, groundY, walkable, ZONE } = game, now = () => ({ zone: ZONE?.id, coop: !!coop.on }), hero = () => G.hero;
  const guest = () => !!coop.guest, p0 = new T.Vector3();
  // the nearest floor on the way from here to there
  function floor(x, z, fx, fz) { for (let k = 1; k >= 0; k -= .1) { const p = { x: fx + (x - fx) * k, z: fz + (z - fz) * k }; collide(p, .45); if (walkable(p.x, p.z)) return p; } return { x: fx, z: fz }; }
  const env = { ZONE, painted: game.painted, scene, camera, player, enemies, st, damageEnemy, guest, raise, groundY, floor, clearAim: game.clearAim, impact: (s, at) => game.visuals?.impact(s, at), pixels: () => renderer.domElement.height, still: game.still, endure, standUp };
  const sway = createSway(env), stage = createStage(env), clock = R.createClock(), shows = new Map(), runs = [];
  let runId = null, look = 0, who = null, sig = '', safe = 0, down = null, newsT = 1.5;

  // ---------- the pictures: loaded and built when a favor is taken along, drawn once far under the floor, then kept ----------
  function ready(id, friend) {
    const key = id + (friend ? '*' : ''); if (shows.has(key)) return shows.get(key); const s = { id, key, K: null, look: null, state: 'load', shown: 0 }; shows.set(key, s);
    LOOKS[id]().then(async m => { if (friend) { await new Promise(r => { const w = () => shows.get(id)?.state === 'load' ? setTimeout(w, 200) : r(); w(); }); } s.K = stage.kit(R.withAnswer(id, FAVORS[id].answers.at(-1))); s.look = m.default(s.K); s.state = 'built'; }).catch(e => { s.state = 'broken'; console.error('Favor', id, e); }); return s;
  }
  // Two drawn frames under the floor, so that no picture is built in the middle of a fight (js/game/warmFight.js does the same for the rest).
  function warm() {
    for (const s of shows.values()) {
      if (s.state === 'built') { if (!s.K.ready) continue; s.K.group.position.set(player.position.x, -70, player.position.z); s.K.group.visible = true; s.hid = []; s.K.group.traverse(o => { if (!o.visible) { s.hid.push(o); o.visible = true; } if (o.isInstancedMesh && !o.count) o.count = 1; }); for (const p of s.K.people) p.update(.01); for (const c of s.K.clouds) { c.add({ at: [0, 0, 0], life: 9 }); c.update(.05); } stage.warm(true); s.state = 'drawn'; s.shown = 0; }
      else if (s.state === 'drawn' && ++s.shown >= 2) { for (const o of s.hid) o.visible = false; s.hid = null; s.K.group.visible = false; s.K.group.traverse(o => { if (o.material?.uniforms?.power && o.isMesh && !o.isInstancedMesh) o.visible = false; }); s.K.clear(); stage.warm(false); s.state = 'ready'; s.look.rest?.(); }
    }
  }
  const busy = () => [...shows.values()].some(s => s.state === 'built' || s.state === 'drawn');

  // ---------- calling ----------
  const awake = () => enemies.some(e => !e.dead && !e.calm?.camp?.radius && (!e.calm || e.calm.favor) && Math.hypot(e.g.position.x - player.position.x, e.g.position.z - player.position.z) < RULES.near);
  function crowd(x, z, r) { const l = sway.near(x, z, 9); let best = null, most = 0; for (const e of l) { const c = l.filter(o => Math.hypot(o.g.position.x - e.g.position.x, o.g.position.z - e.g.position.z) < r * .8), k = c.length - Math.hypot(e.g.position.x - x, e.g.position.z - z) * .03; if (k > most) { most = k; best = c; } } if (!best) return { x: x + Math.sin(player.rotation.y) * 4, z: z + Math.cos(player.rotation.y) * 4 }; return { x: best.reduce((s, e) => s + e.g.position.x, 0) / best.length, z: best.reduce((s, e) => s + e.g.position.z, 0) / best.length }; }
  function call(n = 0) {
    if (G.vale?.alone?.()) { toast('One name against one name. They’re all up on the benches'); return false; }   // LAND: the Big Ring
    const h = hero(); if (!h || st.dead) return false; const id = R.worn(h, now())[n]; if (!id) return false; const F = R.favorOf(h, id, now()), say = t => { toast(t); return false; };
    if (F.itself) return say(`${F.name} works by itself. Let’s hope you never see it.`); if (game.bossScene?.active) return false; if (IS_TOWN) return say('Not here. Everybody’s having a nice evening.');
    const left = clock.wait(h, id); if (left > 0) return say(`${F.name}: ${Math.ceil(left)} seconds. They have their own things to do, too.`); if (shows.get(id)?.state !== 'ready') return say('They’re on their way.'); if (runs.some(r => r.f.id === id && r.mine)) return false;
    const { x, z } = player.position; if (!FREE.includes(id) && !sway.near(x, z, RULES.reach).length) return say('Nobody here needs it. Save it.');
    let at = { x, z }; if (PLACE[id] === 'crowd') at = crowd(x, z, F.power.radius); else if (PLACE[id] === 'strong') { const e = sway.strongest(sway.near(x, z, 13)); if (e) at = { x: e.g.position.x, z: e.g.position.z }; }
    let a = player.rotation.y; const l = sway.near(x, z, RULES.reach); if (id === 'theHaul' && l.length) { const mx = l.reduce((s, e) => s + e.g.position.x - x, 0), mz = l.reduce((s, e) => s + e.g.position.z - z, 0); if (Math.hypot(mx, mz) > .5) a = Math.atan2(mx * .5, mz); }   // rather across the picture than up and down: that is where the street has room
    clock.used(h, id); R.said(h, id); G.saveSoon = true; const m = R.callOf(F, at.x, at.z, a, st.dmg, Math.floor(Math.random() * 997)); if (F.titles) m.title = picked(h, 'redmoon.oswinTitle') || PARAMS?.get('title'); if (coop.on) coop.tell('favor', m); return begin(m, true);
  }
  // Starts one, ours or the friend's.
  function begin(m, mine) {
    const f = R.withAnswer(m.id, m.answer, m.n), s = shows.get(m.id + (mine ? '' : '*')); if (s?.state !== 'ready') return false; const old = runs.find(r => r.s === s); if (old) finish(old);
    const c = { f, P: f.power, B: BEATS[m.id], F: f, id: m.id, x: m.x, z: m.z, a: m.a, dmg: m.dmg, seed: m.seed, mine, s, t: 0, dt: 0, env, sway, todo: [], foes: [], D: DEEDS[m.id], who: mine ? player : coop.friend?.root || player };
    c.later = (sec, run) => c.todo.push([c.t + sec, run]); c.foes = c.D.pick?.(c, sway) || []; if (m.id === 'asFresh') { let r = m.seed * 7919 + 13; const R1 = () => (r = r * 16807 % 2147483647) / 2147483647; R1(); c.spots = c.B.hits.map((_, i) => { if (!i) return { x: c.x, z: c.z }; const e = c.foes[i % Math.max(1, c.foes.length)], a = R1() * 6.283, d = c.P.radius * (.35 + .5 * R1()); return e && i % 2 ? { x: c.x + (e.g.position.x - c.x) * .9, z: c.z + (e.g.position.z - c.z) * .9 } : { x: c.x + Math.sin(a) * d, z: c.z + Math.cos(a) * d }; }); }
    c.todo.push(...c.D.at(c, sway)); const K = s.K; K.F = f; K.title = f.titles?.[m.title] || 'Good evening.'; K.mine = mine; K.who = c.who; K.fade = 1; K.group.position.set(c.x, 0, c.z); K.group.visible = true; let rr = m.seed + 1; K.rand = () => (rr = (rr * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 3; i++) K.rand();
    s.look.start(c); runs.push(c); return true;
  }
  function finish(c) { const i = runs.indexOf(c); if (i < 0) return; runs.splice(i, 1); c.D.end?.(c, sway); c.s.look.end?.(c); c.s.K.clear(); c.s.K.group.visible = false; if (caught?.c === c) caught = null; }
  function run(c, dt) {
    c.t += dt; c.dt = dt; if (c.todo.length) { const due = c.todo.filter(d => d[0] <= c.t); if (due.length) { c.todo = c.todo.filter(d => d[0] > c.t); for (const d of due.sort((a, b) => a[0] - b[0])) d[1](); } }
    c.D.during?.(c, sway, c.t); c.s.look.update(c.t, dt, c); c.s.K.tick(dt); if (c.t >= c.f.seconds && !c.stay) finish(c);
  }

  // ---------- the two that catch a blow meant for the hero ----------
  // A ward (js/skills.js) that takes the whole blow, so we can say what is left of it. Only there while it is needed.
  let caught = null; const MOST = 2 ** 40, ward = { time: 1, get shield() { return caught ? MOST : 0; }, set shield(v) { const d = MOST - v; if (caught && d > 0) blow(d); } };
  function endure(c, seconds) { caught = { c, left: seconds, kind: 'nine' }; }
  function blow(d) {
    if (game.companion) d = absorb(game.companion, d); if (d && game.stones) d = game.stones.onHurt(d); if (!d) return; if (st.dr > 0) d = Math.max(1, Math.round(d * (1 - st.dr)));
    if (caught.kind === 'save' && st.hp - d <= 0) { st.hp = 1; st.invuln = 9; const k = caught; caught = null; rescue(k.id, true); return; }
    st.hp = Math.max(1, st.hp - d); game.souls?.onHurt(d); game.num?.('-' + d, player.position, 'hurt'); sfx('hurt'); if (caught.kind === 'nine') { caught.c.D.wound(caught.c, sway); caught.c.s.look.wound?.(caught.c); }
  }
  // Not Tonight: he fell. The world waits, the boat comes, he stands up.
  function rescue(id, live) { const h = hero(), F = R.favorOf(h, id, now()); clock.used(h, id); R.said(h, id); G.saveSoon = true; const p = player.position; down = { live, rot: player.rotation.y, t: 0 }; const m = R.callOf(F, p.x, p.z, player.rotation.y, st.dmg, Math.floor(Math.random() * 997)); if (coop.on) coop.tell('favor', m); if (!begin(m, true)) { down = null; if (live) { st.invuln = 1; safe = 1; st.hp = Math.round(st.maxHp * F.power.health); } return false; } if (!live) { const el = document.getElementById('dead'); if (el) el.style.display = 'none'; } sway.clear(); return true; }
  function standUp(health, seconds) { st.dead = false; st.hp = Math.max(st.hp, Math.round(st.maxHp * health)); st.invuln = seconds; safe = seconds; st.safeShown = performance.now() + seconds * 1000; if (G.run) G.run.died = false; down = down && { ...down, up: 0 }; G.moving = false; st.target = null; const el = document.getElementById('dead'); if (el) el.style.display = 'none'; }
  // he lies on his side, the way a downed friend does in co-op (js/coop/friendView.js)
  function lying(dt) {
    if (!down) return; const p = player.position; let k; if (down.up === undefined) { down.t += dt; k = Math.min(1, down.t / .4) ** 2; if (down.live) st.frozen = .2; } else { down.up += dt; k = (1 - Math.min(1, down.up / .35)) ** 2; }
    player.rotation.set(-1.57 * k, down.rot * (1 - k), 1.2 * k); p.y = groundY(p.x, p.z) + .2 * k; if (down.up >= .35) { player.rotation.set(0, down.rot, 0); down = null; }
  }

  // ---------- co-op: hear the friend ----------
  if (coop.on) { // his favor is still being fetched here: it comes as soon as it is there, a little late rather than never
    const hear = (m, tries = 60) => { const s = ready(m.id, true); if (s.state === 'ready' || s.state === 'broken' || tries <= 0) begin(m, false); else setTimeout(() => hear(m, tries - 1), 100); }, bring = l => { for (const id of l) if (FAVORS[id]) ready(id, true); }; for (const t of [game.HOST_HEARS, game.GUEST_HEARS]) if (t) { t.favor = m => hear(m); t.favors = bring; } }

  // ---------- the hero: what he has, what is new ----------
  function test(h) { const q = PARAMS?.get('favor'); if (!q || !G.quickHero || h.favors?.test) return; const s = R.favorState(h); s.test = {}; for (const one of q === 'all' ? R.IDS : q.split(',')) { const [id, a] = one.split(':'); if (FAVORS[id]) { s.test[id] = a || true; s.told[id] = 1; if (s.worn.length < 2) s.worn.push(id); } } }
  function check(h) {
    if (h !== who) { who = h; clock.clear(); while (runs.length) finish(runs[0]); sway.clear(); stage.clear(); if (h) test(h); sig = ''; }
    if (!h) return; const n = now(), w = R.worn(h, n), s = w.join() + '|' + R.unlocked(h, n).length + (coop.on && coop.friend ? '|friend' : ''); if (s === sig) return; sig = s; for (const id of w) ready(id); if (coop.on && coop.friend) coop.tell('favors', w); slots.show(w.map(id => R.favorOf(h, id, n)), R.unlocked(h, n).length, R.places(h));
  }
  function tellNews() { const h = hero(), l = R.news(h, now()); for (const id of l) slots.offer(R.favorOf(h, id, now()), R.offerOf(h, id, now())); if (l.length) { sig = ''; G.saveSoon = true; } }

  const api = {
    call, wear(id) { const h = hero(), ok = h && R.wear(h, id, now(), clock.fighting && !IS_TOWN); if (ok) { sig = ''; G.saveSoon = true; check(h); } return !!ok; }, unlocked: () => R.unlocked(hero(), now()),
    state: () => { const h = hero(); return { worn: h ? R.worn(h, now()) : [], unlocked: api.unlocked(), places: h ? R.places(h) : 1, fighting: clock.fighting, running: runs.map(r => ({ id: r.f.id, t: r.t, mine: r.mine })), shows: Object.fromEntries([...shows].map(([k, s]) => [k, s.state])), wait: h ? Object.fromEntries(R.worn(h, now()).map(id => [id, clock.wait(h, id)])) : {} }; },
    openPage: () => slots.page(), closePage: () => slots.close(), get pageOpen() { return slots.open; }, begin, runs, shows, sway, clock, env, stage,
    key(e) { const n = FAVOR_KEYS[e.code]; if (n === undefined || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !hero()) return false; const w = R.worn(hero(), now()); if (!w.length && !api.unlocked().length) return false; e.preventDefault(); if (e.shiftKey || !w[n]) slots.page(); else call(n); return true; },
    reset() { while (runs.length) finish(runs[0]); sway.clear(); stage.clear(); caught = down = null; safe = 0; },
    // where = 'warm' while the loading screen is up
    update(dt) {
      const h = hero(); if (h !== who || (look -= dt) <= 0) { look = .5; check(h); } if (!h || !shows.size && !runs.length) return; if (shows.size) warm();
      if (G.run && G.run.id !== runId) { runId = G.run.id; api.reset(); }   // a new run, or this one from the start
      const going = G.running && !G.paused && !game.bossScene?.active, asleep = st.dead && !coop.on, w = R.worn(h, now());
      if (safe > 0 && going) { safe -= dt; if (safe <= 0) { safe = 0; st.invuln = 0; } }
      // fell: does somebody say no?
      if (st.dead && !coop.on && !down && w.includes('notTonight') && clock.ready(h, 'notTonight') && shows.get('notTonight')?.state === 'ready') rescue('notTonight', false);
      else if (st.dead && !coop.on /* the friend's favor may be what saves him */ && !down && runs.length) { while (runs.length) finish(runs[0]); sway.clear(); }
      if (coop.on && !caught && !st.dead && w.includes('notTonight') && clock.ready(h, 'notTonight') && shows.get('notTonight')?.state === 'ready') caught = { kind: 'save', id: 'notTonight' };
      if (caught?.kind === 'nine' && going && (caught.left -= dt) <= 0) caught = null; if (caught) { ward.time = 1; G.wards.favor = ward; } else if (G.wards.favor === ward) delete G.wards.favor;
      stage.before(); if (going || down) { if (!IS_TOWN && going) clock.tick(dt, awake()); sway.update(going ? dt : 0); for (const c of [...runs]) if (going || c.id === 'notTonight') run(c, dt); lying(dt); }
      stage.after(dt); if (going && (newsT -= dt) < 0) { newsT = 2; if (!clock.fighting) tellNews(); }
      slots.update(dt, i => { const id = w[i]; if (!id) return null; const F = FAVORS[id]; return { left: clock.wait(h, id), total: F.cooldown, on: runs.some(r => r.mine && r.f.id === id), town: IS_TOWN }; });
    },
  };
  const slots = createSlots({ api, hero, now, toast, sfx, G, st, coop, setPaused: on => { if (coop.on) return; G.paused = on; G.running = !on && !!G.hero && !st.dead; } });
  globalThis.tfFavors = api; return api;
}
