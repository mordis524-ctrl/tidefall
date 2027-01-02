// THE CRAB FIGHT ON NOLAN'S ISLAND (switch `rockCrab`, docs/ROCKCRAB.md), the director: from the fire by the lighthouse down to the raft beach, before sunrise. Only the fight: no talking, nothing saved.
//   crabs.js the small ones · js/boss/rockCrab.js the big one · signs.js what is taught · kid.js Minnow · raft.js · light.js · guide.js the butterfly that shows the way · throw.js Minnow's rocks      numbers, places, words: js/data/rockCrab.js
// Stages: way (the small ones) -> beach (he stands on it) -> rise (the boulder gets up) -> big -> fall (he walks off through the raft into the sea) -> after
// For whoever builds the day around it: `crabs.onEnd = () => {...}` comes when the sea has taken him and the sun is up. `crabs.start('way' | 'beach' | 'big')` begins anywhere.
// Tests: ?play&zone=homeIsland&lvl=1&evershore&new=rockCrab, and &crab=beach or &crab=big to begin down there.
import * as THREE from 'three'; import { ENEMIES } from '../../data/enemies.js'; import { enemyStats } from '../../scaling.js';
import { BEACH, BIG, BIG_LOOK, KID, LIGHT, RAFT, SHOW, SMALL, STAR, START, TOP, WAVES } from '../../data/rockCrab.js';
import { camera } from '../../core.js'; import { shore } from '../../data/land/northland/shape.js'; import { LIGHTS } from '../../data/questLook.js'; import { personLight } from '../../quests/lights.js';
import { createStage, lookFrom } from '../../land/newvale/raid/stage.js'; import { menuOpen } from '../../menus.js';
import { big, BIG_BRAIN, bigClear, bigWarm } from '../../boss/rockCrab.js'; import { lesson } from './crabs.js';
import { createSigns } from './signs.js'; import { createLight } from './light.js'; import { createRaft } from './raft.js'; import { createKid } from './kid.js'; import { createGuide } from './guide.js';

const S = Math.sin, C = Math.cos, D = Math.PI / 180, soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a.map((v, i) => v + ((b || a)[i] - v) * k), yawTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
export function createCrabFight({ env, land, H, lift, root, views, air, sea, foes, camp }) {
  const { scene, player, st, sfx, game } = env, G = game.G, P = player.position, g = (x, z) => H.groundAt(x, z), FIRE = [-8.8, -1.6], A = BIG.arena;
  const stage = createStage({ env, views }), sign = createSigns(), light = createLight({ scene, air, sea, root, fireAt: [FIRE[0], g(...FIRE) + .95, FIRE[1]] }), raft = createRaft({ root, H }), kid = createKid({ scene, player, H }), star = personLight(scene), guide = createGuide({ scene, player });
  const ask = new URLSearchParams(location.search).get('crab'), begin = ['beach', 'big'].includes(ask) ? ask : 'way';
  let at = 'off', mine = [], done = 0, floor = 0, boss = null, lost = 0, film = null, later = [], taught = new Set(), starAt = 0, dodging = false, sunk = false;
  big.stand = (x, z) => Math.hypot(x - A.at[0], z - A.at[1]) < A.r && shore(x, z) > A.shore && g(x, z) < 3.6 && H.walk(x, z, null, null, true) && H.clearAt(x, z) > 1.1;
  const wait = (s, f) => later.push({ t: s, f }), live = e => e && !e.dead && !e.gone, rec = e => foes.live.get(e), from = (x, z) => Math.hypot(P.x - x, P.z - z), W = () => foes.W;
  let looking = begin === 'way' ? START.look : TOP.look; const look = (yaw, up = 9) => { looking = yaw; const r = G.open?.rig; r?.look(yaw, up); r?.reset(); }, view = (x, z, up) => look(Math.atan2(x - P.x, -(z - P.z)) / D, up);
  const put = (x, z) => { if (from(x, z) > 6 || lift.hero.under) env.travelTo(x, z); else { P.x = x; P.z = z; } G.moving = G.held = false; };

  // ---------- who comes ----------
  function make(kind, x, z, state, more) {
    const N = SMALL[kind] || BIG, base = ENEMIES[kind], def = { ...base, ...enemyStats(base, 1, 'normal', 1), hp: N.hp, dmg: N.dmg || 1, xp: base.xp, level: 1, tier: 'normal' }, e = env.local(kind, x, z, def); e.spawn = 1; e.g.scale.setScalar(1); e.face = yawTo([x, z], [P.x, P.z]); e.g.rotation.y = e.face; mine.push(e);
    e.begins = { state, more }; return e;
  }
  const set = e => { if (!e.begins) return; const f = rec(e); if (!f) return; const { state, more } = e.begins; e.begins = null; Object.assign(f, more); f.face = e.face; if (state) W().go(f, state); };          // its record is there from the first picture it is drawn in
  function drop(e) { if (!e || e.dead) return; e.gone = true; e.xpPaid = true; e.g.visible = false; e.g.position.x += 900; e.dead = .001; }
  const wave = n => { done = n + 1; for (const [k, x, z] of WAVES[n].foes) make(k, x, z, 'up'); sfx('wave', { volume: .25, pitch: .8 }); };
  let down = []; const beach = () => { down = BEACH.foes.map(([k, x, z, raftSide]) => make(k, x, z, 'busy', { pulls: raftSide ? RAFT.at : [x + S(x) * 2, z + C(z) * 2] })); };
  function boulder() {
    boss = make('rockCrab', ...BIG.at); boss.face = BIG.face; boss.g.rotation.y = BIG.face; boss.begins = { state: 'rock', more: { face: BIG.face } }; boss.valeThink = (p, dt) => foes.think(boss, p, dt, null); boss.def.view = BIG.view || undefined;
    boss.def.yields = e => { const f = rec(e); if (f) BIG_BRAIN.beat(f, W()); return true; };
  }
  function clear() { guide.hide(); for (const e of mine) drop(e); mine = []; down = []; boss = null; bigClear(); env.bar(null); later = []; film = null; stage.end(true); sign.hide(); }

  // ---------- films: one camera, slowly moving. Heights are true ones ----------
  const shots = (list, over, skip = true) => { film = { list, n: 0, t: 0, over, begun: false }; stage.start(skip); };
  function runFilm(dt) {
    const F = film; if (!F) return; if (stage.skipped()) { for (; F.n < F.list.length; F.n++) { if (!F.begun) F.list[F.n].begin?.(); F.begun = false; } film = null; stage.end(); return F.over(true); }
    F.t += dt; let s = F.list[F.n]; if (F.t >= s.s) { F.t = 0; F.begun = false; s = F.list[++F.n]; if (!s) { film = null; stage.end(); return F.over(false); } } if (!F.begun) { F.begun = true; s.begin?.(); }
    const k = soft(F.t / s.s), a = mix(s.from, s.to, k), b = mix(s.at, s.atTo, k); a[1] = Math.max(a[1], g(a[0], a[2]) + .7); stage.look(lookFrom([a[0], a[2]], a[1], [b[0], b[2]], b[1]), s.blend?.(F.t / s.s) || 0); player.visible = true;
  }
  function rises() {
    at = 'rise'; sign.hide(); const [x, z] = BIG.at, y = g(x, z), stand = [x + 2.4, z + 9.6]; put(...stand); player.rotation.y = yawTo(stand, BIG.at); kid.stand(stand[0] + 2.2, stand[1] + 2.6, yawTo(stand, BIG.at)); st.hp = Math.max(st.hp, st.maxHp * .8); light.to(LIGHT.boss, 5);
    shots([
      { s: 1.55, from: [x + 3.3, y + .95, z + 6.0], to: [x + 2.6, y + 1.05, z + 5.1], at: [x - .1, y + 1.25, z + .6], begin() { W().go(rec(boss), 'rise'); } },
      { s: 3.3, from: [x + .9, y + .85, z + 6.6], to: [x - .2, y + 1.5, z + 10.6], at: [x, y + 1.5, z], atTo: [x, y + 2.0, z], begin() { env.banner(BIG.name); }, blend: k => k > .84 ? soft((k - .84) / .16) : 0 },
    ], skipped => { if (skipped) { const f = rec(boss); W().go(f, 'roar'); f.cd = .6; } at = 'big'; view(x, z, 8); });
  }
  const onBig = {
    stuck() { if (!taught.has('back')) { taught.add('back'); sign.show('back', SHOW.back); } }, folded() { if (!taught.has('rock')) { taught.add('rock'); sign.show('rock', SHOW.rock); } }, phase() {},
    beaten() {          // he has had enough: he walks off through the raft, and the sea covers him
      at = 'fall'; sign.hide(); env.bar(null); if (G.open?.fight.locked === boss) G.open.fight.lock();          // nobody to lock on to any more
      st.invuln = Math.max(st.invuln || 0, 14); for (const e of mine) if (live(e) && e !== boss) runsAway(e);
      const [x, z] = RAFT.at, y = g(x, z), safe = [x + 10.5, z + 7]; light.to(LIGHT.sunrise, LIGHT.rise + 5); const begins = () => { const q = boss?.g.position, f = boss && rec(boss); if (q && at === 'fall' && !(f?.state === 'off' && Math.hypot(q.x - x, q.z - z) < 7.5)) return wait(.05, begins); if (at !== 'fall') return;          /* he comes into the picture, never out of the camera */
        put(...safe); player.rotation.y = yawTo([P.x, P.z], [x, z]); kid.stand(P.x + 1.6, P.z + 1.2, yawTo([P.x, P.z], [x, z]));
        shots([{ s: 2.5, from: [x + .6, y + 2.5, z + 12.4], to: [x - .2, y + 2.3, z + 10.4], at: [x + 1.8, y + 1.5, z + 1.6], atTo: [x - .2, y + 1.3, z - 1.2] }, { s: 5.0, from: [x + 5.4, y + 3.4, z + 9.5], to: [x + 4.6, y + 3.9, z + 8.2], at: [x - 1.2, y + 1.0, z - 5], atTo: [x - 4.2, y - .2, z - 19], blend: k => k > .86 ? soft((k - .86) / .14) : 0 }], skipped => { if (skipped) { raft.break(); gone(); } view(x - 3, z - 12, 10); }); }; wait(.4, begins);
    },
    down() { raft.break(); }, gone,
  };
  const runsAway = e => { const f = rec(e), p = e.g.position; if (f && f.state !== 'flee') { f.route = [p.x + 3, -70]; e.proof = () => ''; W().go(f, 'flee'); } };
  // one of Minnow's rocks has landed: a small bump, never the last blow
  function pebble(e, p) { const w = W(); w.sfx('blockNew|block', { pitch: 1.5, volume: .5 }); w.bits.spray('chip', p.x, p.y, p.z, 5, BIG_LOOK.stone, { speed: 2.6, up: 2.6, size: .13, life: .5 }); if (!live(e) || e.proof?.()) return; const d = Math.min(KID.rock.hurt[e === boss ? 1 : 0], Math.ceil(e.hp) - 1); if (d > 0) { e.hp -= d; w.I.num?.(String(d), e.g.position, ''); } }
  const crack = new THREE.Vector3();
  function rock(e) {          // whom she could throw at: whoever is at him. The big one: the crack on his back while it is open, or she would only hit stone
    const f = live(e) && rec(e); if (!f || at === 'fall' || ['rock', 'rise', 'fold', 'folded', 'unfold', 'up', 'flee', 'reel', 'off'].includes(f.state)) return null; const q = e.g.position, his = e === boss, open = his && !!f.open;
    return { far: Math.hypot(q.x - kid.her.root.position.x, q.z - kid.her.root.position.z), open, landed: p => pebble(e, p), aim: v => { if (e.dead || e.gone) return; if (open && boss) { const b = f.bones.chunk1 || f.bones.chunk2; if (b) { b.getWorldPosition(crack); return v.copy(crack); } } v.set(q.x, (e.def.tall || 1) * (his ? .7 : .6), q.z); } };
  }
  function gone() { if (sunk) return; sunk = true; sfx('wave', { volume: .8 }); drop(boss); boss = null; at = 'after'; kid.go = [RAFT.at[0] + 3.6, RAFT.at[1] + 2.4]; game.xp?.(BIG.reward.xp); env.gold(BIG.reward.gold); light.to(LIGHT.sunrise, LIGHT.rise); wait(LIGHT.rise * .6, () => me.onEnd?.()); }

  // ---------- begin, lose, begin again ----------
  // from: n = the first n groups are behind him already, and he never has to go back to them. at: [x, z] = he is standing there, and the picture stays (day two: js/evershore/dayTwo/)
  function start(where, { again = false, from: n = 0, at: here = null } = {}) {
    if (!again) floor = n; clear(); Object.assign(big, { on: onBig }); at = where === 'way' ? 'way' : where; sunk = false; raft.break(false); lost = 0; starAt = 0; st.hp = st.maxHp; st.dead = false; kid.go = null;
    if (where === 'way') { done = again ? Math.max(floor, done - 1) : n; const w = here || (done ? WAVES[done].at : START.at); if (!again) { taught.clear(); lesson.first = !n; lesson.lifted = false; light.set(LIGHT.start); wait(1, () => { if (at === 'way' && done < Math.max(2, n + 1)) sign.show('go', SHOW.go); }); } put(...w); if (!here && done) starAt = Math.min(STAR.length - 1, STAR.findIndex(s => Math.hypot(s[0] - w[0], s[1] - w[1]) < 9) + 1);          /* the star goes on from here, not from the fire */ if (here || done) view(...STAR[starAt], 9); else look(START.look); beach(); boulder(); light.to(LIGHT.beach, 75); }
    else { done = WAVES.length; starAt = STAR.length; put(...TOP.at); look(TOP.look); light.set(where === 'big' ? LIGHT.boss : LIGHT.beach); boulder(); if (where === 'beach') { beach(); at = 'way'; } else { boss.g.position.set(BIG.at[0], 0, BIG.at[1]); if (again) { at = 'big'; boss.begins = { state: 'roar', more: { face: BIG.face, cd: .6 } }; } else at = 'ready'; } }
    const a = yawTo([P.x, P.z], BIG.at); kid.stand(P.x - S(a) * 1.8 + 1, P.z - C(a) * 1.8, a); if (!here) stage.dark(0, .7);
  }
  function lose() { if (lost) return; lost = .001; stage.dark(1, .5); sfx('seaPull', { volume: .8 }); }

  const me = {
    onEnd: null, start, kid, light, raft, sign, big, get at() { return at; }, get boss() { return boss; }, get foes() { return mine.filter(live); }, get film() { return film; }, get wave() { return done; },
    looks: () => looking, ready: () => raft.ready() && kid.ready(), waiting: () => !me.ready() || !foes.W.I, warm: () => [...bigWarm(foes.W), ...raft.warm(), ...kid.arm.warm(), ...guide.warm()], put() { const p = begin === 'way' ? START.at : TOP.at; env.travelTo(...p); at = 'soon'; }, reset() { clear(); at = 'off'; },
    fall() { if (!['way', 'big', 'rise'].includes(at)) return false; st.hp = 1; lose(); return true; },
    frame(cam, dt) { light.frame(dt); },
    update(dt) {
      for (const l of later.slice()) if ((l.t -= dt) <= 0 && later.includes(l)) { later.splice(later.indexOf(l), 1); l.f(); }
      if (at === 'soon' && foes.ready() && foes.W.I && G.running && !later.length) { start(begin); } if (at === 'off' || at === 'soon') { kid.update(dt); return; }
      stage.update(dt); runFilm(dt); sign.update(dt); for (const e of mine) { if (e.begins) set(e); const f = rec(e); if (f?.home) drop(e); } if (mine.length > 30) mine = mine.filter(live);
      if (lost) { lost += dt; st.frozen = Math.max(st.frozen || 0, .2); if (lost > .9) start(at === 'way' ? done >= WAVES.length && from(...TOP.at) < 24 ? 'beach' : 'way' : 'big', { again: true }); return; }
      // the lesson: the sign waits until he has dodged while a claw was up (or had just come down)
      const now = !!st.dodge; if (now && !dodging && !taught.has('dodge') && mine.some(e => { const f = live(e) && rec(e); return f && from(e.g.position.x, e.g.position.z) < 6.5 && (f.state === 'lift' && f.k > .15 || (f.state === 'slam' || f.state === 'stuck') && f.t < .25); })) { taught.add('dodge'); sign.hide('dodge'); sfx('comboReady', { volume: .8 }); } dodging = now;
      if (lesson.lifted && !taught.has('dodge') && sign.id !== 'dodge' && at === 'way') sign.show('dodge');
      if (at === 'way') {
        if (done < WAVES.length) for (let n = done; n < WAVES.length; n++) if (from(...WAVES[n].at) < WAVES[n].near) { done = n; wave(n); break; }
        if (from(...A.at) < 15 && !down.some(live) && boss && G.running) { at = 'ready'; W().I.dropPotion?.(P.x + 1.4, P.z + .8); }
      }
      if (at === 'ready' && from(...BIG.at) < 12.5 && !st.jump && !st.dead && mine.every(e => !live(e) || e === boss || from(e.g.position.x, e.g.position.z) > 14)) { if (rec(boss)) { wait(.5, () => at === 'ready2' && rises()); at = 'ready2'; } }
      if (at === 'big' && live(boss)) env.bar(boss, BIG.name, BIG.phases);
      // who is the nearest danger to her
      let near = null, least = 12, foe = null; for (const e of mine) if (live(e)) { const f = rec(e), q = e.g.position, d = from(q.x, q.z); if (f && !['rock', 'busy', 'flee', 'up'].includes(f.state) && d < (e === boss ? 26 : least)) { near = [q.x, q.z]; foe = e; least = e === boss ? 0 : d; } }
      kid.update(dt, { danger: near, big: at === 'big', marks: big.marks?.live || [], rock: foe && !film ? rock(foe) : null });
      // the light that shows the way
      while (starAt < STAR.length && (from(...STAR[starAt]) < 5 || starAt < STAR.length - 1 && from(...STAR[starAt + 1]) < Math.hypot(STAR[starAt][0] - STAR[starAt + 1][0], STAR[starAt][1] - STAR[starAt + 1][1]))) starAt++;
      const q = at === 'way' && !film ? STAR[starAt] : null; star.show(q ? 'step' : null); if (q) star.update(dt, [q[0], lift.raise(...q) + 2.4 - LIGHTS.height, q[1]], Math.min(1, Math.max(0, (from(...q) - 3) / 3)), menuOpen(), 1, 1.6); else star.update(dt, [0, -50, 0], 0, true);
      guide.update(dt, q, { fight: !!near }, env.camera || camera); sign.goal(at === 'way' ? 'go' : null);
    },
  };
  globalThis.tfCrab = me; if (camp?.fire) camp.fire.level = 1; return me;
}
