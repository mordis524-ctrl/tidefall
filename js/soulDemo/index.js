// THE SOUL FIGHT (switch `soulDemo`, off): a small, flat arena, three crabs, three more, then an ogre with a shield, and Nell and Wick at the hero's side.
// The camera, the Warrior, his swings and his dodge are the game's own (js/openCamera/), nothing of them is changed here. Notes: docs/SOUL_DEMO.md.
//   hero.js    his three abilities                       powers.js  the souls' powers and the combo   looks.js  all shapes
//   souls.js   Nell and Wick                             foes.js    crabs and ogre                    hud.js    the screen
//   lesson.js  the lessons of the first fight, the game stands still while he reads      gift.js   the one more soul flame he can find
//   meters.js  the rings, his marks, the two bumpers (pure)                                          sign.js   the lightning when the combo is ready
// js/game/start.js makes it as G.vale, the way it makes a land: the open camera hangs its parts onto `parts`, and the frame loop calls update, vista and reset.
import * as THREE from 'three';
import { ARENA, GIFT, OGRE, SOULS, WAVES, WORDS } from '../data/soulDemo.js';
import { SWINGS } from '../data/openCombat.js';
import { createBits } from '../fx/giantFx.js';
import { createFoes } from './foes.js';
import { createGift } from './gift.js';
import { createHero } from './hero.js';
import { createHud } from './hud.js';
import { createLesson } from './lesson.js';
import { createLooks } from './looks.js';
import { createPowers } from './powers.js';
import { createRings, createTriggers } from './meters.js';
import { createSign } from './sign.js';
import { createSouls } from './souls.js';

export async function createSoulDemo(game) {
  const { G, st, player, enemies, scene, camera, collide, walkable, sfx } = game, P = player.position, parts = [], $ = id => document.getElementById(id);
  const D = { game, G, st, P, enemies, scene, eye: camera, clock: 0, over: false, won: false, edge: ARENA.r, real: 0, stop: 0, get slow() { return D.stop > 0 ? .04 : 1; }, rings: createRings(), bits: createBits(scene, 200) };
  D.looks = createLooks(scene); D.foes = createFoes(D); D.powers = createPowers(D); D.souls = await createSouls(D); D.sign = createSign(D);
  // the flat ground, in the words the open camera asks for a land (js/openCamera/index.js, jump.js). lift.air = how high he is
  const solid = Object.assign(() => 0, { learn() {}, stone: () => false }), lift = { hero: { under: false, bridge: null, h: 0 }, air: null, base: 0, get heroY() { return lift.air ?? game.groundY(P.x, P.z); } }, hero = D.hero = createHero(D, lift);
  const triggers = createTriggers(), { rings, powers, souls, foes, bits } = D; let n = -1, wait = 1.4, time = 0, end = 0, warmed = false, tied = null, late = 0;

  // ---------- the buttons (js/openCamera/hands.js asks here first) ----------
  const press = what => {
    if (D.over) return what !== 'lock' && what !== 'zoom'; if (what === 'leap' || what === 'dash' || what === 'hang') return hero.press(what);
    if (what === 'attack' || what === 'guard' || what === 'back') { if (souls.order !== what || what !== 'guard' && souls.list.some(s => s.order !== what)) { souls.tell(what); sfx('cardTick', { volume: .8 }); } D.hud.told(what); if (what === 'guard') souls.help(); D.lesson.did('order'); return true; }
    if (what === 'nellUlt' || what === 'wickUlt' || what === 'combo') { triggers.press(what); return true; } return false;
  };
  const face = () => { const p = G.open.fight.spot({ rangeM: 7 }), a = Math.atan2(p.x - P.x, p.z - P.z); if (!st.jump) player.rotation.y = a; return a; };
  const meant = () => { const O = G.open.fight, L = powers.foes(); if (O.locked && L.includes(O.locked)) return O.locked; const p = O.spot({ rangeM: 7 }); return L.map(e => [Math.hypot(e.g.position.x - p.x, e.g.position.z - p.z), e]).sort((a, b) => a[0] - b[0])[0]?.[1] || null; };
  function big(what) {
    if (powers.giant || st.dead) return D.hud.no(...(what === 'nellUlt' ? ['nell'] : what === 'wickUlt' ? ['wick'] : ['nell', 'wick']));          // one giant effect at a time. Nothing is used
    if (what !== 'wickUlt' && !souls.able('nell')) return D.hud.no('nell');          // she kneels: her flame stays full, he can press again when she is up
    if (what === 'combo') { if (!rings.useBoth()) return D.hud.no(...Object.keys(rings.v).filter(k => !rings.full(k))); souls.call('nell'); souls.call('wick'); powers.harbor(); D.lesson.did('ultimate'); game.banner(WORDS.combo, '', 1.5); return; }
    const id = what === 'nellUlt' ? 'nell' : 'wick'; if (!rings.use(id)) return D.hud.no(id); if (id === 'nell') { const dir = G.open.fight.locked ? face() : (s => Math.atan2(s.x, s.z))(G.open.ahead()); souls.call(id, dir); powers.surge(dir, souls.rush(id, dir)); D.lesson.did('ultimate'); } else souls.call(id), D.lesson.did('ultimate'), powers.beacon(meant(), player.rotation.y); game.banner(SOULS[id].ultimate.name, '', 1.2);
  }
  function hands(dt) { const t = triggers.step(dt); if (t) big(t); }
  // ---------- what fills the rings and the marks: his own hits, and a dodge in the last moment. Nothing else ----------
  D.onSkill = () => rings.hit('skill');
  function tie() {          // the open camera is made after us, so its ends are tied on once it is there
    if (tied === G.open || !G.open) return; tied = G.open; tied.souls = { press }; const land = tied.body.land; D.freeze = land/* his body stands still for a blink, without counting as a hit */; tied.body.land = name => { land(name); const kind = SWINGS[name]?.big ? 'big' : 'light'; rings.hit(kind); hero.marks.hit(kind); if (hero.marks.whole) D.lesson.did('flame'); };
  }
  function dodged() { const l = G.open.fight.late; if (l > late + .2) { rings.dodge(); hero.marks.dodge(); } late = l; }          // fight.js: "Just in time!"

  // ---------- how the fight goes ----------
  function bar(e) { if (G.boss) return; G.barFoe = e || null; const b = $('bossBar'); b.style.display = e ? 'block' : 'none'; if (!e) return; b.querySelector('.nm').textContent = OGRE.name; b.querySelector('i').style.width = Math.max(0, e.hp / e.max) * 100 + '%'; b.querySelectorAll('b').forEach(m => { m.style.left = '200%'; }); }
  function next() { n++; const w = WAVES[n]; if (!w) return; if (w.crabs) { w.crabs.map(i => ARENA.crabs[i]).forEach(([x, z]) => foes.crab(x + Math.random() - .5, z)); if (!n) game.banner(WORDS.start, '', 1.4); sfx('wave'); } else { rings.atLeast(.0); rings.atLeast(D.half); foes.boss(...ARENA.ogre); game.banner(WORDS.ogre, '', 1.8); setTimeout(() => { if (!D.over && foes.theOgre()?.up) game.toast(WORDS.shield); }, 2600); } }
  D.fell = e => { if (e.def.giant) { D.won = D.over = true; end = 3.3; sfx('victory'); game.banner(WORDS.won, 'victory', 2.6); G.open?.fight.letGo(); } };
  function flow(dt) {
    if (D.over) { if (end > 0 && (end -= dt) <= 0) board(); return; } time += dt; const alive = enemies.some(e => !e.dead && !e.dying); if (alive) { wait = 1.1; return; } if (gift.on) return; if ((wait -= dt) <= 0) { if (n === GIFT.after && !gift.had) gift.come(); else next(); }
  }
  function board() { const all = powers.tally.hero + powers.tally.souls || 1, s = Math.round(powers.tally.souls / all * 100); D.hud.board(D.won, [[WORDS.time, `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`], [WORDS.you, `${100 - s}%`], [WORDS.souls, `${s}%`]]); }
  function again() { if (!D.over) return; D.hud.close(); game.restartRun(); }
  const gift = D.gift = createGift(D); D.half = .5; D.hud = createHud(D, { again, lesson: () => { D.lesson.restart(); again(); } }); D.lesson = createLesson(D);
  addEventListener('keydown', e => { if (D.hud.open && !D.hud.other && (e.code === 'Enter' || e.code === 'Space') && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); again(); } }, true);

  lift.H = { heightAt: () => 0, groundAt: () => 0, deckAt: () => null, bridges: [], land: { water: -9 }, railed: () => 'arena', clearAt(x, z) { if (!walkable(x, z)) return -1; const p = { x, z }; collide(p, .4); return Math.hypot(p.x - x, p.z - z) > .02 ? 0 : 1; } };
  const root = new THREE.Group(); scene.add(root); let bodies = [];
  const live = {
    parts, foes, lift, root, people: [], land: { solids: [], plants: [], farFog: game.ZONE.look ? scene.fog?.density : 0 }, lookFar: true, near: { solid, own: {}, pitch: 12, look: () => 0 }, demo: null, D,
    covered: () => true, stream() {}, waiting: () => !foes.ready(), plain: () => bodies,
    // SPEED: one of everything is drawn behind the loading screen
    warm() { bodies = foes.build(); for (const k of ['drop', 'wisp', 'chip', 'dust']) bits.spray(k, P.x, -50, P.z, 1, '#fff', { speed: 0, up: 0, pull: 0, life: 60 }); bits.update(0); const m = foes.marks.add({ shape: 'circle', x: P.x, z: P.z, r: 1, wind: 99 }); m.mesh.position.y = -50; m.mesh.frustumCulled = false; return bodies; },
    update(dt) {
      if (!warmed) { warmed = true; D.looks.rest(); gift.clear(); foes.marks.clear(); bits.clear(); st.pots = ARENA.potions; game.updPots(); } tie(); D.clock += dt; for (const p of parts) p.update?.(dt, D.clock, P); if (!G.open) return;
      dodged(); D.real = dt; D.stop = Math.max(0, D.stop - dt); const slow = dt * D.slow; if (!D.over) hands(dt); hero.step(slow, dt); foes.update(dt); powers.step(slow); souls.step(dt, !D.over && enemies.some(e => !e.dead && !e.dying && e.spawn >= 1)); bits.update(slow); D.sign.step(dt); gift.step(dt); D.lesson.step(dt, n >= 0); flow(dt); bar(foes.theOgre()?.e);
    },
    vista(cam) { if (lift.air != null) P.y = lift.air; G.open?.settle(cam); hero.face(cam); for (const p of parts) p.frame?.(cam); D.hud.step(); },
    // he has no health left: he falls, and the board comes up
    fall() { if (D.over) return true; D.over = true; st.hp = 0; st.dead = true; hero.clear(); G.run.died = true; sfx('death'); foes.theOgre(); board(); return true; },
    pace: () => 1, restore() {}, cull() {}, pollDoors() {}, frameScale: () => 1, lookout: () => 0, sway() {}, clickAt: () => false, hands: () => false, clearSeat() {},
    reset() { for (const p of parts) p.reset?.(); hero.clear(); powers.clear(); foes.clear(); souls.clear(); gift.clear(); D.lesson.clear(); D.sign.clear(); bits.clear(); triggers.clear(); rings.reset(); D.stop = 0; n = -1; wait = 1.4; time = end = late = 0; D.over = D.won = false; bar(null); D.hud.close(); if (warmed) { st.pots = ARENA.potions; game.updPots(); } },
  };
  globalThis.tfSouls = { ...D, D, live, press, next, get n() { return n; } };          // for automated checks
  return live;
}
