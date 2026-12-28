// THE SOUL FIGHT (switch `soulDemo`, off): a small, flat arena, three crabs, three more, then an ogre with a shield, and Nell and Wick at the hero's side.
// The camera, the Warrior, his swings and his dodge are the game's own (js/openCamera/), nothing of them is changed here. Notes: docs/SOUL_DEMO.md.
//   meters.js  the rings and the two triggers (pure)     powers.js  the powers and the combo          looks.js  their shapes
//   souls.js   Nell and Wick                             foes.js    crabs and ogre                    hud.js    the screen
// js/game/start.js makes it as G.vale, the way it makes a land: the open camera hangs its parts onto `parts`, and the frame loop calls update, vista and reset.
import * as THREE from 'three';
import { ARENA, OGRE, POWERS, SOULS, WAVES, WORDS } from '../data/soulDemo.js';
import { SWINGS } from '../data/openCombat.js';
import { createBits } from '../fx/giantFx.js';
import { createFoes } from './foes.js';
import { createHud } from './hud.js';
import { createLooks } from './looks.js';
import { createPowers } from './powers.js';
import { createRings, createTriggers } from './meters.js';
import { createSouls } from './souls.js';

export async function createSoulDemo(game) {
  const { G, st, player, enemies, scene, camera, collide, walkable, sfx } = game, P = player.position, parts = [], $ = id => document.getElementById(id);
  const D = { game, G, st, P, enemies, scene, eye: camera, clock: 0, over: false, won: false, cd: { nell: 0, wick: 0 }, cdLong: { nell: POWERS.wave.cooldown, wick: POWERS.ray.cooldown }, rings: createRings(), bits: createBits(scene, 200) };
  D.looks = createLooks(scene); D.foes = createFoes(D); D.powers = createPowers(D); D.souls = await createSouls(D);
  const triggers = createTriggers(), { rings, powers, souls, foes, bits } = D; let want = null, wantT = 0, n = -1, wait = 1.4, time = 0, end = 0, warmed = false, tied = null, late = 0;

  // ---------- the buttons (js/openCamera/hands.js asks here first) ----------
  const press = what => {
    if (D.over) return what !== 'lock' && what !== 'zoom'; if (what === 'nell' || what === 'wick') { want = what; wantT = .35; return true; }
    if (what === 'nellUlt' || what === 'wickUlt' || what === 'combo') { triggers.press(what); return true; } return false;
  };
  // how far the two triggers are pulled right now: is the second one already on its way, the first one waits a little longer for it
  function pulled() { let a = 0, b = 0; try { for (const p of navigator.getGamepads?.() || []) if (p?.buttons?.length > 7) { a = Math.max(a, p.buttons[6].value); b = Math.max(b, p.buttons[7].value); } } catch { /* no controller */ } return { nellUlt: a, wickUlt: b }; }
  const free = () => !st.dead && !st.dodge && !st.jump && !(st.frozen > 0) && !G.open.jump.air, face = () => { const p = G.open.fight.spot({ rangeM: 7 }), a = Math.atan2(p.x - P.x, p.z - P.z); player.rotation.y = a; return a; };
  const meant = () => { const O = G.open.fight, L = powers.foes(); if (O.locked && L.includes(O.locked)) return O.locked; const p = O.spot({ rangeM: 7 }); return L.map(e => [Math.hypot(e.g.position.x - p.x, e.g.position.z - p.z), e]).sort((a, b) => a[0] - b[0])[0]?.[1] || null; };
  function cast(id) {          // he does it himself: the same power, with his own hands
    G.open.fight.breakOff(); D.cd[id] = D.cdLong[id]; const e = meant(), a = face(); souls.wait(id);
    if (id === 'nell') { game.heroModel.ability('cleave'); st.swing = .25; powers.wave(P, a, 'hero'); } else { game.heroModel.ability('warCry'); powers.ray(new THREE.Vector3(P.x + Math.sin(a) * .5, P.y + 1.5, P.z + Math.cos(a) * .5), e, 'hero'); }
  }
  function big(what) {
    if (powers.giant || st.dead) return D.hud.no(...(what === 'nellUlt' ? ['nell'] : what === 'wickUlt' ? ['wick'] : ['nell', 'wick']));          // one giant effect at a time. Nothing is used
    if (what === 'combo') { if (!rings.useBoth()) return D.hud.no(...Object.keys(rings.v).filter(k => !rings.full(k))); souls.call('nell'); souls.call('wick'); powers.harbor(); game.banner(WORDS.combo, '', 1.5); return; }
    const id = what === 'nellUlt' ? 'nell' : 'wick'; if (!rings.use(id)) return D.hud.no(id); souls.call(id); if (id === 'nell') powers.surge(G.open.fight.locked ? face() : (s => Math.atan2(s.x, s.z))(G.open.ahead())); else powers.beacon(meant(), player.rotation.y); game.banner(SOULS[id].ultimate.name, '', 1.2);
  }
  function hands(dt) {
    for (const k in D.cd) D.cd[k] = Math.max(0, D.cd[k] - dt); const t = triggers.step(dt, pulled()); if (t) big(t);
    if (want && (wantT -= dt) < 0) { if (D.cd[want] > 0) D.hud.no(want); want = null; } if (want && !(D.cd[want] > 0) && free() && (want !== 'wick' || powers.foes().length)) { cast(want); want = null; }
  }
  // ---------- what fills the rings: his own hits, and a dodge in the last moment. Nothing else ----------
  D.onSkill = () => rings.hit('skill');
  function tie() {          // the open camera is made after us, so its ends are tied on once it is there
    if (tied === G.open || !G.open) return; tied = G.open; tied.souls = { press }; const land = tied.body.land; tied.body.land = name => { land(name); rings.hit(SWINGS[name]?.big ? 'big' : 'light'); };
  }
  { const after = game.treeCombat.afterCleave; game.treeCombat.afterCleave = (hits, ...a) => { const out = after.call(game.treeCombat, hits, ...a); if (hits.length) { rings.hit('skill'); for (const e of hits) if (e.def?.giant) { const f = foes.live.get(e); if (f) foes.crack(f, false); } } return out; }; }
  function dodged() { const l = G.open.fight.late; if (l > late + .2) rings.dodge(); late = l; }          // fight.js: "Just in time!"

  // ---------- how the fight goes ----------
  function bar(e) { if (G.boss) return; G.barFoe = e || null; const b = $('bossBar'); b.style.display = e ? 'block' : 'none'; if (!e) return; b.querySelector('.nm').textContent = OGRE.name; b.querySelector('i').style.width = Math.max(0, e.hp / e.max) * 100 + '%'; b.querySelectorAll('b').forEach(m => { m.style.left = '200%'; }); }
  function next() { n++; const w = WAVES[n]; if (!w) return; if (w.crabs) { ARENA.crabs.slice(0, w.crabs).forEach(([x, z]) => foes.crab(x + Math.random() - .5, z)); if (!n) game.banner(WORDS.start, '', 1.4); sfx('wave'); } else { rings.atLeast(.0); rings.atLeast(D.half); foes.boss(...ARENA.ogre); game.banner(WORDS.ogre, '', 1.8); setTimeout(() => { if (!D.over && foes.theOgre()) game.toast(WORDS.shield); }, 2600); } }
  D.fell = e => { if (e.def.giant) { D.won = D.over = true; end = 3.3; sfx('victory'); game.banner(WORDS.won, 'victory', 2.6); G.open?.fight.letGo(); } };
  function flow(dt) {
    if (D.over) { if (end > 0 && (end -= dt) <= 0) board(); return; } time += dt; const alive = enemies.some(e => !e.dead && !e.dying); if (alive) { wait = 1.1; return; } if ((wait -= dt) <= 0) next();
  }
  function board() { const all = powers.tally.hero + powers.tally.souls || 1, s = Math.round(powers.tally.souls / all * 100); D.hud.board(D.won, [[WORDS.time, `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`], [WORDS.you, `${100 - s}%`], [WORDS.souls, `${s}%`]]); }
  function again() { if (!D.over) return; D.hud.close(); game.restartRun(); }
  D.half = .5; D.hud = createHud(D, { again });
  addEventListener('keydown', e => { if (D.hud.open && (e.code === 'Enter' || e.code === 'Space') && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); again(); } }, true);

  // ---------- the flat ground, in the words the open camera asks for a land (js/openCamera/index.js, jump.js) ----------
  const solid = Object.assign(() => 0, { learn() {}, stone: () => false }), lift = { hero: { under: false, bridge: null, h: 0 }, air: null, base: 0, get heroY() { return lift.air ?? game.groundY(P.x, P.z); } };
  lift.H = { heightAt: () => 0, groundAt: () => 0, deckAt: () => null, bridges: [], land: { water: -9 }, railed: () => 'arena', clearAt(x, z) { if (!walkable(x, z)) return -1; const p = { x, z }; collide(p, .4); return Math.hypot(p.x - x, p.z - z) > .02 ? 0 : 1; } };
  const root = new THREE.Group(); scene.add(root); let bodies = [];
  const live = {
    parts, foes, lift, root, people: [], land: { solids: [], plants: [], farFog: game.ZONE.look ? scene.fog?.density : 0 }, lookFar: true, near: { solid, own: {}, pitch: 12, look: () => 0 }, demo: null, D,
    covered: () => true, stream() {}, waiting: () => !foes.ready(), plain: () => bodies,
    // SPEED: one of everything is drawn behind the loading screen
    warm() { bodies = foes.build(); for (const k of ['drop', 'wisp', 'chip', 'dust']) bits.spray(k, P.x, -50, P.z, 1, '#fff', { speed: 0, up: 0, pull: 0, life: 60 }); bits.update(0); const m = foes.marks.add({ shape: 'circle', x: P.x, z: P.z, r: 1, wind: 99 }); m.mesh.position.y = -50; m.mesh.frustumCulled = false; return bodies; },
    update(dt) {
      if (!warmed) { warmed = true; D.looks.rest(); foes.marks.clear(); bits.clear(); st.pots = ARENA.potions; game.updPots(); } tie(); D.clock += dt; for (const p of parts) p.update?.(dt, D.clock, P); if (!G.open) return;
      dodged(); if (!D.over) hands(dt); foes.update(dt); powers.step(dt); souls.step(dt, !D.over && enemies.some(e => !e.dead && !e.dying && e.spawn >= 1)); bits.update(dt); flow(dt); bar(foes.theOgre()?.e);
    },
    vista(cam) { if (lift.air != null) P.y = lift.air; G.open?.settle(cam); for (const p of parts) p.frame?.(cam); D.hud.step(); },
    // he has no health left: he falls, and the board comes up
    fall() { if (D.over) return true; D.over = true; st.hp = 0; st.dead = true; G.run.died = true; sfx('death'); foes.theOgre(); board(); return true; },
    pace: () => 1, restore() {}, cull() {}, pollDoors() {}, frameScale: () => 1, lookout: () => 0, sway() {}, clickAt: () => false, hands: () => false, clearSeat() {},
    reset() { for (const p of parts) p.reset?.(); powers.clear(); foes.clear(); souls.clear(); bits.clear(); triggers.clear(); rings.reset(); want = null; n = -1; wait = 1.4; time = end = late = 0; D.over = D.won = false; D.cd.nell = D.cd.wick = 0; bar(null); D.hud.close(); if (warmed) { st.pots = ARENA.potions; game.updPots(); } },
  };
  globalThis.tfSouls = { ...D, D, live, press, next, get n() { return n; } };          // for automated checks
  return live;
}
