// THE ATTACK ON HALFSTORM'S VILLAGE (switch `villageRaid`, off). It tells what happens and when; the plan, the places and all numbers are data: js/data/land/newvale/raid.js. Notes: docs/NEWBELLWAKE.md "The attack".
//   evening.js the light · tide.js ripples · clip.js the cutscene · beach.js the pieces and the street · village.js the people on the gate · catch.js how he gets Tess · tow.js his rope · stage.js the dark, the film's camera, skipping
// How it goes:  idle > dusk (the light goes) > film (the owner's cutscene, once) > fight (four waves) > grab (the Hauler: nothing hurts him, through the barricade, to the wall) > catch (he throws a rope and pulls Tess off the wall) > drag (get there in time) > last (he is left) > leave (the others go home) > fall (the street) > done
// Loses the hero or Tess: the picture goes dark, and it starts again from the last `check`: the wave, the Hauler (5), or the moment Tess is on the sand (6). The cutscene isn't shown again.
// The link: &raid=now starts it at once, &raid=grab at the moment the Hauler comes, &raid=off keeps the beach quiet, &raid=won shows it afterwards.
import * as THREE from 'three';
import { ENEMIES } from '../../../data/enemies.js';
import { enemyStats } from '../../../scaling.js';
import { valeScene } from '../../foes/valeBodies.js';
import { toonOf } from '../../../core.js'; import { unpack } from '../../unpack.js';
import { quietWorld } from '../../../audio.js'; import { holdMusic } from '../../../music.js';
import { storyFight } from '../../../places/calm.js'; import { storyState } from '../../../story/facts.js';
import { PLACES } from '../../../data/land/newvale/buildings.js';
import { BARRICADES, CARRY, CLIP, CREW, RAID, RISE, STREET, TAKE, WAVES, forLevel, fromGate, layStreet } from '../../../data/land/newvale/raid.js';
import { ON as SWORD, mark } from '../../../tessSword/rules.js'; import { createSnap } from '../../../tessSword/snap.js'; import { WORDS as SWORDWORDS } from '../../../data/tessSword.js';   // TESSSWORD
import { createBeach } from './beach.js'; import { createEvening } from './evening.js'; import { createTide } from './tide.js'; import { createClip } from './clip.js'; import { createFolk } from './village.js'; import { createStage, lookFrom } from './stage.js'; import { createTow } from './tow.js'; import { createCatch } from './catch.js'; import { createCarry } from './carry.js'; import { NEW } from '../../../data/newLooks.js'; import { heightOn } from '../../lift.js';

const S = Math.sin, C = Math.cos, G = PLACES.gate, ease = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); }, FIGHTS = new Set(['fight', 'grab', 'drag', 'last']);
export function createRaid({ env, H, root, scene, foes, views, air, sea, params }) {
  const { st, player, sfx } = env, P = player.position, W = foes.W, how = params.get('raid'), beach = createBeach({ root, H }), evening = createEvening({ scene, air, sea }), tide = createTide({ root, H }), stage = createStage({ env, views }), tow = createTow({ root, H, rec: e => foes.live.get(e) }), carry = NEW.haulerCarry && NEW.haulerBack && NEW.newHauler ? createCarry({ rec: e => foes.live.get(e), groundAt: (x, z) => H.groundAt(x, z), heightOn }) : null, film = createCatch({ env, H, W, stage, tow, carry, rec: e => foes.live.get(e) }), clip = createClip({ G: env.game.G, file: CLIP.file, seconds: CLIP.seconds });
  const snap = SWORD ? createSnap({ root, H, sfx, bits: W.bits }) : null;          // TESSSWORD: his sword breaks on the last blow
  function breaks() { const h = env.hero(); if (!snap || !h || h.story?.done?.['hoist.sword']) return false; const hand = player.getObjectByName('mixamorigRightHand'), at = hand ? hand.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(P.x, 1, P.z); root.worldToLocal(at); snap.go(at, player.rotation.y); storyState(h); mark(h, 'broke'); env.shake(.25); return true; }
  let folk = null, phase = 'idle', t = 0, wave = 0, check = null, clock = 0, crew = [], taker = null, given = 0, inside = 0, hero = null, gone = 0, asked = how === 'now' || how === 'grab', fell = 0, spare = null, seen = false, cut = 0, told = false; const sacks = []; layStreet(H);
  createFolk({ root, H, env, foes, beach }).then(async f => { if (carry) { await carry.load(); carry.her(f.tess.m); } folk = f; tow.tess = f.tess; }).catch(e => console.warn('raid folk', e.message)); valeScene('cook').then(s => { s.updateMatrixWorld(true); s.traverse(o => { if (o.isMesh && o.name === 'Sack' && !sacks.length) { const g = unpack(o); g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new THREE.Vector3()); g.translate(-c.x, -b.min.y, -c.z); const m = toonOf(o.material); if (o.material.map) m.map = o.material.map; for (let i = 0; i < 5; i++) { const q = new THREE.Mesh(g, m); q.userData.painted = true; q.castShadow = true; q.position.y = -300; q.name = 'nv:raidSack'; root.add(q); sacks.push(q); } } }); }).catch(() => {});
  const book = () => { const h = env.hero(); return h ? (h.halfstorm ??= {}) : {}; }, go = (p, at = 0) => { phase = p; t = at; }, up = c => c.e && !c.e.dead, active = () => crew.filter(c => up(c) && c.state === 'fights'), rec = c => foes.live.get(c.e);

  // ---------- one of the crew ----------
  const deep = (x, y) => { for (let z = 187; z < 214; z += .4) if (H.groundAt(x, z) <= y) return z; return 212; };
  const SINK = { tableBoy: -1.95, cook: -2.35, harpooner: -2.5, hauler: -3.45 }, TALL = { tableBoy: 1.7, cook: 1.96, harpooner: 2.2, hauler: 3.15 };
  function make(d, i) {
    const base = ENEMIES[d.kind], level = RAID.foes[d.kind], stats = enemyStats(base, level, 'normal', 1), x = d.x, z = deep(x, SINK[d.kind]), e = env.local(d.kind, x, z, { ...base, ...stats, level, tier: 'normal' });
    e.spawn = 1; e.g.scale.setScalar(1); e.staged = e.away = true;/* away = no level over his head, nobody aims at him */ e.face = Math.PI; e.g.rotation.y = Math.PI; e.raid = true; e.taker = !!d.takes; e.g.visible = false;
    const c = { ...d, e, tall: TALL[d.kind], ph: (i * .37) % 1, state: 'deep', x, low: 0 }; tags(c, false); return c;
  }
  const tags = (c, on) => { for (const o of c.e.g.children) if (o.isSprite) o.visible = on; };
  function pose(c, s) { const f = rec(c); if (f && f.state !== s) W.go(f, s); }
  function walkTo(c, x, z, speed, dt, s) { const p = c.e.g.position, dx = x - p.x, dz = z - p.z, L = Math.hypot(dx, dz); pose(c, s); if (L < .06) return true; const q = Math.min(1, speed * dt / L); p.x += dx * q; p.z += dz * q; turn(c, Math.atan2(dx, dz), dt * 3.2); c.e.mv = true; return L < speed * dt + .06; }
  function turn(c, a, m) { const d = Math.atan2(S(a - c.e.face), C(a - c.e.face)); c.e.face += Math.max(-m, Math.min(m, d)); c.e.g.rotation.y = c.e.face; const f = rec(c); if (f) f.face = c.e.face; }
  // his turn: he starts close to the shore, under water, and comes up while he walks. quick = he is up already (after the cutscene)
  function call(c, quick) { const e = c.e, p = e.g.position; c.state = 'comes'; c.wait = quick ? 0 : c.takes ? .4 : c.ph * RISE.apart; c.rise = quick ? 1 : 0; p.set(c.x, 0, deep(c.x, quick ? RISE.free - .12 - .35 * c.ph : RISE.deep[c.kind])); e.face = Math.PI; e.g.rotation.y = Math.PI; under(c); }
  const under = c => { const p = c.e.g.position, k = c.rise; c.low = k >= 1 ? 0 : (1 - k * k * (3 - 2 * k)) * Math.max(0, c.tall + .25 + H.groundAt(p.x, p.z)); const f = rec(c); if (f) f.low = c.low; c.e.g.visible = c.wait <= 0; };
  function free(c) { c.low = 0; const f = rec(c); if (f) f.low = 0; c.e.staged = c.e.away = false; c.state = 'fights'; tags(c, true); }          // from here on his own head
  // SPEED: whoever stands far out in the sea throws no shadow, and the ink line is only drawn on those close by
  const NEAR = 17, eye = new THREE.Vector3(), ahead = new THREE.Vector3(); function light(c, dt) { if ((c.look = (c.look ?? c.ph) - dt) > 0) return; c.look = .25; const p = c.e.g.position, d = Math.hypot(p.x - eye.x, p.z - eye.z), sea = c.e.staged && phase !== 'leave' && c !== taker, ink = d < NEAR && !(sea && d > 9), shade = !sea && d < 34, k = ink * 2 + shade; if (k === c.lit) return; c.lit = k; c.e.g.traverse(o => { if (o.userData.ol) o.visible = ink; else if (o.isMesh) o.castShadow = shade; }); }
  // where one comes ashore: through a gap of the barricades, spread along the beach
  const GAPS = [-176.5, -168.3, -160.6]; const gap = x => GAPS.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a);
  function step(c, dt) {
    const p = c.e.g.position; if (!up(c)) return;
    if (c.state === 'comes') {
      if (c.wait > 0) { if ((c.wait -= dt) <= 0) sfx('wave', { volume: .22, pitch: c.kind === 'hauler' ? .8 : 1.25 }); under(c); return; }
      c.rise = Math.min(1, c.rise + dt / RISE.seconds[c.kind]); walkTo(c, c.x + (gap(c.x) - c.x) * .3, 184, RISE.speed[c.kind], dt, 'wade'); under(c); if (c.rise < 1 || H.groundAt(p.x, p.z) < RISE.free) return; free(c); if (c.takes) { march(c); return; }
      c.e.orders = { to: [gap(c.x) + (c.ph - .5) * 1.2, 170.2], speed: RAID.walk * (c.kind === 'tableBoy' ? 1.25 : 1.05), until: d => { const y = H.groundAt(p.x, p.z); return d < 3 || y > .15 && d < 8 || y > 2.2 && d < 15; } };
      if (c.guards) c.e.guards = c.watch = { x: p.x, z: p.z };
    }
    if (c.watch && taker?.e && phase === 'drag') { c.watch.x = taker.e.g.position.x; c.watch.z = taker.e.g.position.z; } else if (c.watch) c.e.guards = null;
  }
  // THE HAULER on his way to the wall. He doesn't look at the hero at all, and nothing hurts him until he has Tess in both hands
  function march(c) {
    const e = c.e, mid = BARRICADES.find(b => b.breaks), way = (to, more) => ({ to, speed: TAKE.come, straight: true, firm: true, near: .5, ...more }), wall = () => way(fromGate(...TAKE.throw), { near: .35, done: () => { c.there = true; } });
    e.proof = pet => {          // every blow bounces off: a dull clang, sparks where it hit, one word over his head
      if (clock - (c.rang ?? -9) < .12) return; c.rang = clock; const p = e.g.position, a = Math.atan2(P.x - p.x, P.z - p.z), x = p.x + S(a) * 1.0, z = p.z + C(a) * 1.0; W.bits.spray('chip', x, 1.35, z, 7, ['#fff3c4', '#ffd36b', '#c9d4e6'], { speed: 5.2, up: 3.2, size: .11, life: .38 }); if (pet) return;
      sfx('blockNew|block', { pitch: .7, volume: .9 }); env.shake(.07); if (!told) { told = true; env.banner('Nothing hurts him!', '', 2.4); } return 'No damage';
    };
    const roars = o => NEW.haulerBack && NEW.newHauler ? way([(e.g.position.x + mid.at[0]) / 2, 178.6], { done(f) { W.go(f, 'roar'); e.orders = { ...o, wait: 3.9 }; } }) : o;          // HAULERBACK: the first thing he does on the sand
    const past = () => way([mid.at[0], mid.at[1] - 3], { done: () => { e.orders = wall(); } });
    e.orders = roars(beach.broken ? past() : way([mid.at[0] + S(mid.yaw) * 2.6, mid.at[1] + C(mid.yaw) * 2.6], { done(f) { e.onSlam = () => { e.onSlam = null; if (!beach.broken) { beach.smash(); splinters(); } e.orders = { ...past(), wait: .7 }; }; W.go(f, 'wind', { face: mid.yaw + Math.PI }); } }));
  }
  const splinters = () => { const [x, z] = BARRICADES.find(b => b.breaks).at; W.bits.spray('chip', x, .9, z, 26, ['#a0562e', '#d48a4c', '#2f8f88', '#5c3428'], { speed: 6, up: 6, size: .26, life: 1.1, spread: 1.2 }); W.bits.spray('dust', x, .5, z, 12, ['#e8d2a8', '#c9a87c'], { speed: 3.4, up: 2.2, size: 1.1, life: .8, pull: .8, spread: 1 }); env.shake(.5); sfx('wallBurst', { volume: .9 }); };
  function clearCrew() { film.stop(taker); carry?.off(); tow.off(); for (const c of crew) if (c.e && !c.e.gone) { c.e.gone = true; c.e.staged = false; c.e.orders = null; c.e.xpPaid = true; c.e.g.visible = false; c.e.g.position.set(c.e.g.position.x + 900, 0, c.e.g.position.z); c.e.dead ||= .001; } crew = []; taker = null; told = false; tide.clear(); folk?.clear(); W.harpoons?.clear(); W.marks.clear(); env.bar(null); if (folk) for (const a of folk.all) folk.put(a); }

  // ---------- starting, and starting again ----------
  function begin(from = 1) {
    clearCrew(); storyFight.begin('raid'); W.detour = around; check = from; wave = from - 1; given = 0; crew = CREW.filter(d => d.wave >= Math.min(from, 5) || !d.wave).map(make); if (from > 5) beach.smash(); else beach.mend(); evening.want = 1; if (from > 1) evening.level = 1;
  }
  function again() {          // under the dark: the last check, a fresh hero, the same evening
    const from = check || 1; begin(from); st.hp = st.maxHp; st.dead = false; st.invuln = .8; if (from > 5) { taker = crew.find(c => c.takes); drop(true); const [x, z] = fromGate(3, 12.5); env.travelTo(x, z); player.rotation.y = Math.atan2(taker.e.g.position.x - x, taker.e.g.position.z - z); } else { env.travelTo(...RAID.beach); player.rotation.y = 0; if (from === 5) lastWave(); else { go('fight'); for (const c of crew) if (c.wave === from) call(c); } } face(from > 5 ? Math.atan2(taker.e.g.position.x - P.x, P.z - taker.e.g.position.z) * 180 / Math.PI : 180);
  }
  // the last ones: the Hauler, and two who keep the hero busy
  function lastWave() { wave = 5; check = 5; go('grab'); taker = crew.find(c => c.takes); for (const c of crew) if (c.wave === 5) call(c); }
  // under the dark, after the cutscene (or without it): the hero stands on the beach and looks at the sea, and the first ones are wading ashore already
  function ashore() { clip.end(); stage.end(true); holdMusic(false); quietWorld([[0, 1]]); wave = check = 1; env.travelTo(...RAID.beach); face(180); for (const c of crew) if (c.wave === 1) call(c, true); go('fight'); stage.dark(0, 1.1); }
  // which way hero and camera look. A few pictures long, because a hero who was just put somewhere else turns his camera himself
  let facing = null; const face = (yaw, up = 8) => { facing = { yaw, up, n: 5 }; turnHim(); }, turnHim = () => { const r = env.game.G.open?.rig; r?.look(facing.yaw, facing.up); if (facing.n === 5) r?.reset(); player.rotation.y = Math.PI - facing.yaw * Math.PI / 180; if (!--facing.n) facing = null; };
  function lose() { if (phase === 'dark') return; go('dark'); stage.dark(1, .7); sfx('seaPull', { volume: .8 }); }
  // the way around a barricade, for the crew
  function around(p, x, z) {
    for (const b of beach.blocks()) { const c = C(b.yaw), s = S(b.yaw), L = (X, Z) => { const dx = X - b.x, dz = Z - b.z; return [dx * c - dz * s, dx * s + dz * c]; }, [ax, az] = L(p.x, p.z), [bx, bz] = L(x, z), hw = b.w / 2 + .6, hd = b.d / 2 + .6; if (az * bz > 0 && Math.min(Math.abs(az), Math.abs(bz)) > hd || Math.abs(az) < hd && Math.abs(ax) > hw) continue; const k = az === bz ? .5 : az / (az - bz), cx = ax + (bx - ax) * Math.min(1, Math.max(0, k)); if (Math.abs(cx) > hw || Math.sign(az) === Math.sign(bz) && Math.abs(bz) > hd) continue; const side = Math.sign(cx || ax || 1), ux = side * (hw + .35), there = Math.abs(ax - ux) < .3 && Math.abs(az) < hd + .4, uz = there ? -Math.sign(az) * (hd + .2) : Math.sign(az) * Math.min(Math.abs(az), hd + .2);/* at the corner already: on along its side, or he would stand there for ever */ return [b.x + ux * c + uz * s, b.z - ux * s + uz * c]; }
    return null;
  }

  // ---------- Tess ----------
  const T = { mode: 'home', t: 0 }, tessAt = (x, y, z) => folk.tess.m.root.position.set(x, y, z);
  function tessStep(dt) {
    if (!folk || T.mode === 'home') return; const a = folk.tess, r = a.m.root, p = taker?.e?.g.position; T.t += dt;
    if (T.mode === 'carried') return;          // CARRY: she goes where he goes (carry.js)
    if (T.mode === 'down') { a.m.pose('duck'); a.m.body.rotation.x = 0; }
    else if (T.mode === 'dragged' && p) { /* she comes after him on the rope, never closer than it is long; he reels in what is left of it first */ const dx = r.position.x - p.x, dz = r.position.z - p.z, L = Math.hypot(dx, dz) || 1; T.rope = Math.max(TAKE.rope, Math.min(T.rope ?? L, L + .3) - dt * 1.1); if (L > T.rope) { r.position.x = p.x + dx / L * T.rope; r.position.z = p.z + dz / L * T.rope; } tow.hold(taker.e, .9); r.position.y = H.groundAt(r.position.x, r.position.z); r.rotation.y = Math.atan2(p.x - r.position.x, p.z - r.position.z); a.m.pose('pulled'); a.m.body.rotation.x = -.42 + .05 * S(clock * 8); if ((T.dust = (T.dust || 0) - dt) < 0) { T.dust = .16; W.bits.spray('dust', r.position.x, .1, r.position.z, 1, ['#f2d9a4', '#e0bd84'], { speed: .8, up: .7, size: .4, life: .5, pull: .8 }); } }
    else if (T.mode === 'free') { a.m.body.rotation.x *= Math.max(0, 1 - dt * 6); if (T.t < .9) { a.m.pose('duck'); a.m.walk(false); return; } const [x, z] = fromGate(...TAKE.safe), dx = x - r.position.x, dz = z - r.position.z, L = Math.hypot(dx, dz); if (L < .2) { T.mode = 'safe'; a.m.walk(false); return; } let q = around(r.position, x, z) || [x, z]; const ux = q[0] - r.position.x, uz = q[1] - r.position.z, l = Math.hypot(ux, uz) || 1, s = Math.min(L, 4.3 * dt); r.position.x += ux / l * s; r.position.z += uz / l * s; r.position.y = H.groundAt(r.position.x, r.position.z); r.rotation.y = Math.atan2(ux, uz); a.m.pose(''); a.m.walk(true); }
    else if (T.mode === 'safe') { a.m.pose(phase === 'leave' || phase === 'last' || phase === 'fall' ? 'watch' : phase === 'done' ? (T.t % 14 < 3 ? 'wave' : '') : 'duck'); const l = phase === 'leave' ? [-165, 190] : [P.x, P.z]; r.rotation.y += Math.atan2(S(Math.atan2(l[0] - r.position.x, l[1] - r.position.z) - r.rotation.y), C(Math.atan2(l[0] - r.position.x, l[1] - r.position.z) - r.rotation.y)) * Math.min(1, dt * 3); }
  }
  const tess = m => { T.mode = m; T.t = 0; T.rope = null; if (m === 'free' && !carry) tow.drop(); else if (m === 'home') tow.off(); if (folk) folk.tess.home = m === 'home'; };
  // he has her: from here on it counts. quick = right after a new start
  function drop(quick) {
    taker = crew.find(c => c.takes); if (!taker) return; const [x, z] = fromGate(...TAKE.land), e = taker.e, p = e.g.position; if (quick) { const w = TAKE.way[0]; p.set(x + (w[0] - x) * .3, 0, z + (w[1] - z) * .3); tessAt(x, H.groundAt(x, z), z); for (const c of crew) if (c.wave === 5 && c !== taker) call(c); }
    tess(carry ? 'carried' : 'dragged'); if (carry) { carry.held(e); folk.tess.m.pose(''); folk.tess.m.walk(false); } e.proof = null; e.g.visible = true; free(taker); let i = 0; const next = () => { e.orders = i < TAKE.way.length ? { to: TAKE.way[i++], speed: TAKE.speed, pose: carry ? 'carry' : 'haul', ...(carry ? { round: CARRY.round } : {}), near: .5, stagger: TAKE.stagger, done: next } : null; }; next(); if (!carry || quick) { taker.e.face = Math.atan2(TAKE.way[0][0] - p.x, TAKE.way[0][1] - p.z); if (carry && rec(taker)) rec(taker).face = e.face; } env.banner('He has Tess! Now you can hurt him', '', 3.4); check = 6; go('drag');
  }

  // ---------- the catch: he throws a hooked rope up at her and pulls her off the wall (catch.js) ----------
  function catching(dt, was) { for (const c of crew) if (up(c) && c.state === 'fights') c.e.stun = .3;/* everybody holds still while one looks */ if (!film.step(taker, folk.tess, t, was, dt, tess)) return; film.stop(taker); stage.end(); face(Math.atan2(taker.e.g.position.x - P.x, P.z - taker.e.g.position.z) * 180 / Math.PI); drop(false); }

  // ---------- it is over ----------
  function won() {
    env.bar(null); breaks(); go('leave'); stage.start(); W.marks.clear(); let i = 0; for (const c of crew) if (!c.wave && up(c)) { c.e.g.visible = true; c.low = 0; c.e.g.position.set(c.x, 0, 183.6); c.e.face = c.e.g.rotation.y = Math.PI; } for (const c of crew) if (up(c)) { c.e.proof = null; c.e.orders = null; c.e.guards = null; c.e.staged = c.e.away = true; tags(c, false); c.state = 'leaves'; c.wait = 1.9 + c.ph * 1.1; c.sack = c.neck = null; c.e.g.traverse(o => { if (o.name === 'Sack') c.sack = o; if (o.name === 'Neck') c.neck = o; }); c.n = i++; pose(c, 'stand'); }
    quietWorld([[.1, .25], [2.6, .25], [5, 1]]); sfx('tideEbb', { volume: .7 });
  }
  function leaving(dt) {
    let left = 0; for (const c of crew) {
      if (!up(c) || c.state !== 'leaves') continue; const p = c.e.g.position; if (t < c.wait) { pose(c, 'stand'); left++; continue; }
      if (!c.put) { c.put = true; const q = c.sack && sacks.find(s => s.position.y < -200); if (q) { c.sack.visible = false; if (c.neck) c.neck.visible = false; const f = c.e.face, x = p.x + C(f) * .8, z = p.z - S(f) * .8, gy = H.groundAt(x, z); q.position.set(x, Math.max(gy, -.25) - .03, z); q.rotation.set(0, f, .25); sfx('land', { pitch: .7, volume: .4 }); } if (c.kind === 'harpooner') rec(c)?.B.show(true); }
      const z = deep(p.x, SINK[c.kind] - .2); if (walkTo(c, p.x + (c.ph - .5) * 2 * dt, z, .92, dt, 'leave') || H.groundAt(p.x, p.z) < SINK[c.kind] + .05) { c.state = 'gone'; c.e.g.visible = false; } else left++;
    }
    return left;
  }
  function reward() {
    const [x, z] = fromGate(0, 6), b = book(), h = env.hero(); b.raid = 1; if (h) storyState(h).done['hoist.gate'] = 1; env.paid({ level: 5, tier: 'normal' }); env.reward(RAID.loot, x, z); if (h?.story?.done?.['hoist.swordBroke']) setTimeout(() => env.toast(SWORDWORDS.broke), 2600); else env.weapon(...RAID.weapon, x, z + 1.5, 'raid' /* FIRST SWORDS */); const rest = Math.max(0, RAID.xp - given); if (rest) env.game.xp(rest); env.banner('Halfstorm is safe tonight', 'victory', 4); env.save();
  }
  // the street: it hangs a moment longer, the ropes groan, it leans back, and then it is quick
  const falling = u => u < .12 ? .015 * ease(u, 0, .12) : u < .86 ? .015 + .985 * ((u - .12) / .74) ** 2.3 : 1 - .035 * S((u - .86) / .14 * Math.PI) * (1 - (u - .86) / .14);

  const me = { door: fromGate(0, STREET.end + 2.6), step: fromGate(0, STREET.end + 6), stepLook: (([a, b], [c, d]) => Math.atan2(c - a, b - d) * 180 / Math.PI)(fromGate(0, STREET.end + 6), fromGate(0, 6)),          // step: whoever comes out of the village stands here
   
    beach, evening, tide, clip, get folk() { return folk; }, get crew() { return crew; }, get phase() { return phase; }, get t() { return t; }, get wave() { return wave; }, get taker() { return taker; }, get tess() { return T.mode; }, begin, won, around, again() { book().raid = 0; seen = false; phase = 'x'; me.reset(); evening.level = 0; }, check: n => { check = n; again(); },
    ready: () => beach.ready() && !!folk && sacks.length > 0, waiting: () => !me.ready(), things: function* () {},
    // everything that only shows later is drawn once under the loading screen
    // (the paint of the warnings is forgotten by the graphics card as soon as no warning is left: one of them stays, deep under the sea)
    warm() { if (!spare) { const m = W.marks.add({ shape: 'circle', x: P.x, z: P.z, r: 1, wind: 1 }); spare = new THREE.Mesh(m.mesh.geometry.clone(), m.mesh.material.clone()); spare.position.set(P.x, -60, P.z); spare.frustumCulled = false; spare.userData.painted = true; root.add(spare); m.mesh.visible = false; m.gone = true; } return []; },
    fall() { if (phase === 'idle' || phase === 'done' || phase === 'fall' || phase === 'leave') return false; st.hp = 1; lose(); return true; },
    update(dt) {
      clock += dt; snap?.update(dt); if (spare?.visible && clock > 6) spare.visible = false; const was = t; t += dt; beach.tick(dt); if (!me.ready()) return; if (facing) turnHim(); if (env.hero() !== hero) { hero = env.hero(); if (hero && phase === 'idle' && (book().raid && !asked || how === 'won')) { beach.street(1); beach.smash(); go('done'); T.mode = 'home'; } }
      carry?.before(); for (const c of crew) { if (c.e.dead && !c.counted) { c.counted = true; if (!c.e.xpPaid) given += c.e.def.xp || 0; } if (phase !== 'leave') step(c, dt); if (up(c)) light(c, dt); }
      folk.update(dt, clock, { calm: phase === 'idle' || phase === 'done', fight: phase === 'fight' || phase === 'grab' || phase === 'drag' || phase === 'last', targets: crew.filter(c => up(c) && c.state === 'fights').map(c => c.e), look: phase === 'idle' || phase === 'done' ? Math.hypot(P.x - G.at[0], P.z - G.at[1]) < 26 ? P : null : { x: -164, z: 190 } }); tessStep(dt);
      if (phase !== 'idle' && phase !== 'done' && phase !== 'dark' && Math.hypot(P.x - RAID.at[0], P.z - RAID.at[1]) > 95) { me.reset(); return; }          // he walked away: they are gone, and come again when he comes back

      if (phase === 'idle') {
        if (how === 'off' || !hero || st.dead || st.lvl < RAID.level && !asked) return; if (!seen && (how === 'now' || !book().raidFilm)) { if (Math.hypot(P.x - RAID.at[0], P.z - RAID.at[1]) < CLIP.near) clip.load(); } else seen = true; inside = Math.hypot(P.x - RAID.at[0], P.z - RAID.at[1]) < RAID.near ? inside + dt : 0; if (inside < .7) return; inside = 0;
        if (how === 'grab' && asked) { asked = false; seen = true; check = 5; evening.level = 1; again(); return; } asked = false; begin(1); go('dusk'); holdMusic(true); sfx('tideEbb', { volume: .8 });
      } else if (phase === 'dusk') {
        if (was < 1.4 && t >= 1.4) quietWorld([[0, .3], [20, 1]]); const none = seen || clip.state === 'failed', late = t > CLIP.wait; if (t < 3) return; if (!none && clip.state !== 'ready' && !late) return;
        if (!cut) { cut = t; stage.dark(1, .5); } if (t > cut + .55) { cut = 0; if (!none && clip.play()) { seen = true; book().raidFilm = 1; env.save(); go('film'); stage.start(true, true); stage.dark(0, .15); } else ashore(); }
      } else if (phase === 'film') {          // the video lies over everything. It ends in black, and in the black everybody takes his place
        stage.hold(); if (!cut && (clip.state !== 'on' || stage.skipped())) { cut = t || .001; stage.dark(1, clip.state === 'on' ? .3 : 0); } if (cut && t > cut + .35) { cut = 0; ashore(); }
      } else if (phase === 'fight') {
        const on = crew.filter(c => up(c) && c.wave && c.wave <= wave), last = wave >= 4, left = last ? WAVES.grab.left : WAVES.left, wait = last ? WAVES.grab.wait : forLevel(WAVES.wait, st.lvl); if (on.length <= left || !last && t > forLevel(WAVES.most, st.lvl)) gone += dt; else gone = 0;
        if (gone > wait) { gone = 0; t = 0; wave++; if (last) lastWave(); else { check = wave; for (const c of crew) if (c.wave === wave) call(c); } }
      } else if (phase === 'grab') {
        const e = taker.e; if (e.proof) { e.hp = e.max; env.bar(e, e.def.name); } if (taker.there || t > 50) { e.orders = null; e.staged = e.away = true; tags(taker, false); taker.state = 'takes'; taker.there = false; env.bar(null); go('catch'); stage.start(false); }
      } else if (phase === 'catch') catching(dt, was);
      else if (phase === 'drag') {
        const e = taker.e; env.bar(up(taker) ? e : null, e.def.name, [TAKE.grip]); if (!up(taker) || e.hp <= e.max * TAKE.grip) { if (up(taker)) { e.orders = null; const f = rec(taker); if (f) { W.go(f, carry ? 'letgo' : 'caught', carry ? {} : { s: 1.1 }); f.cd = .3; } if (carry) { T.mode = 'falls'; carry.falls(e, () => { T.mode = 'free'; T.t = .9; }); } } if (!carry || T.mode !== 'falls') tess('free'); sfx('chainCatch', { volume: .7 }); go('last'); } else if (e.g.position.z > TAKE.lost) lose();
      } else if (phase === 'last') { env.bar(up(taker) ? taker.e : null, taker.e.def.name); if (!up(taker)) won(); }
      else if (phase === 'dark') { st.frozen = Math.max(st.frozen || 0, .2); if (t > 1.25) { again(); stage.dark(0, .9); } }
      else if (phase === 'leave') { leaving(dt); if (stage.on) stage.look(lookFrom([-157.6 - .22 * t, 175.4 + .34 * t], 3.7 - .12 * t, [-163.4, 189], .9), 0); if (was < 6 && t >= 6) folk.cheer(true); if (t > 9.2 || stage.skipped() && t > 1) { go('fall'); fell = 0; } }
      else if (phase === 'fall') {
        leaving(dt); const u = Math.min(1, t / STREET.seconds), at = s => was < s && t >= s; if (at(.02)) { sfx('lockGroan', { volume: .9 }); sfx('chainLift', { volume: .6 }); } if (at(1.4)) sfx('gateOpen', { volume: .8 }); if (at(3)) sfx('creak', { pitch: .5, volume: .9 });
        beach.street(falling(u)); if (stage.on) stage.look(lookFrom(fromGate(7.5 - 6.5 * ease(u, 0, 1), 19 - 6 * ease(u, 0, 1)), 5.4, fromGate(0, -2 - 5 * ease(u, .5, 1)), 9.5 - 5.2 * ease(u, .25, .95)), ease(u, .93, 1)); if (stage.skipped() && u < .85) t = STREET.seconds * .85; if (!fell && u >= .86) { fell = 1; env.shake(.7); sfx('stampDown', { volume: 1 }); sfx('giantStep', { volume: 1 }); for (let i = 0; i < 9; i++) { const [x, z] = fromGate((i % 2 ? 1 : -1) * 4.4, -i * 2.2); W.bits.spray('dust', x, .3, z, 5, ['#e8dcc4', '#c4b294'], { speed: 3, up: 2.2, size: 1.3, life: 1.1, pull: .6 }); } } if (u >= 1) { stage.end(); beach.street(1); reward(); go('done'); storyFight.end('raid'); W.detour = null; for (const c of crew) if (up(c)) { c.e.xpPaid = true; c.e.g.visible = false; c.e.g.position.x += 900; c.e.staged = false; c.e.dead ||= .001; } crew = []; fell = 0; }
      } else if (phase === 'done') { if (was < 9 && t >= 9) folk.cheer(false); }
      if (FIGHTS.has(phase) && crew.some(c => c.state === 'fights' && up(c))) for (const c of crew) if (c.state === 'fights' && up(c) && !c.e.orders && H.groundAt(c.e.g.position.x, c.e.g.position.z) < (H.groundAt(P.x, P.z) < 0 ? -.9 : -.3) && !c.takes) c.e.orders = { to: [gap(c.x), 180], speed: 2, near: 1 };          // nobody stays in the sea while the hero is on the sand
      for (const c of crew) if (c.e.staged && c.e.g.visible && up(c)) c.e.mdl?.play?.(c.e, dt);          // the game leaves a body alone while a scene has it (`staged`), so whoever wades ashore, throws his rope or goes home is moved here
      tide.update(clock, crew); stage.update(dt);
    },
    frame(cam, dt) { tow.frame(dt); carry?.frame(dt); eye.copy(cam.position); evening.frame(dt); beach.night(evening.level); beach.see(cam.position.x, cam.position.z); if (!folk) return; cam.getWorldDirection(ahead); const far = Math.hypot(cam.position.x - G.at[0], cam.position.z - G.at[1]) > 130; for (const a of folk.all) { const r = a.m.root.position, dx = r.x - cam.position.x, dz = r.z - cam.position.z; a.m.root.visible = !far && (Math.hypot(dx, dz) < 9 || dx * ahead.x + dz * ahead.z > 0) && !(a === folk.tess && me.elsewhere?.() /* EVERSHORE: she stands by the drawbridge as somebody one can talk to */); } },
    reset() { if (phase === 'done' && book().raid) return; clearCrew(); if (phase === 'film') clip.end(); if (cut) stage.dark(0, .3); cut = 0; stage.end(true); storyFight.end('raid'); holdMusic(false); W.detour = null; evening.want = 0; tess('home'); if (folk) { folk.cheer(false); folk.put(folk.tess); } for (const s of sacks) s.position.y = -300; beach.street(0); beach.mend(); gone = fell = 0; check = null; hero = null; go('idle'); inside = 0; },
  };
  globalThis.tfRaid = me; return me;
}
