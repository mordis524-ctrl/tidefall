// FLOOR 9, THE UNDERSTUDY: an empty stage, and out of the wings comes the hero, a little too neat. It plays back his own last three fights (habits.js) with his own abilities,
// and it learns nothing: whoever does what he always does is expected, whoever does something new hits it where it has no lines. With every new idle one more seat folds down.
import * as THREE from 'three';
import { STUDY as S, DOOR } from '../data/tower/play.js';
import { createHero } from '../heroModel.js';
import { createAbilityEngine } from '../abilityEngine.js';
import { lookOf } from '../looks/heroLooks.js';
import { modelFor } from '../data/gear.js';
import { settle } from '../land/people.js';
import { keyLabel } from '../controls/scheme.js';
import { learned } from './habits.js';
import { STAGE } from './stage.js';

const HOME = [0, -4.6], EDGE = [3.1, 6.35], any = a => a[Math.floor(Math.random() * a.length)], AX = new THREE.Vector3(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
export default async T => {
  const { P, st, foes, player } = T, m = T.mine, game = await import('../game/index.js'), G = game.G, visuals = game.visuals, room = T.room, book = learned(T.env.hero().habits);
  // ---- the stage ----
  const curtain = T.add(STAGE.curtain(), 0, -8.9), seats = [], left = T.add(STAGE.seats({ side: -1 }), 0, 0), right = T.add(STAGE.seats({ side: 1 }), 0, 0); T.block(0, -9.0, 13.4, .5); const shut = room.shape.blocks.at(-1); seats.push(...left.userData.seats, ...right.userData.seats); for (const s of [-1, 1]) { T.block(s * 4.0, 7.75, 4.4, .9); T.block(s * 3.5, 9.4, 3.3, .9); }
  T.add(STAGE.footlights(), 0, 0); const box = T.add(STAGE.promptBox(), -6.3, 4.3, { yaw: .3 }); T.block(-6.3, 4.3, 1.8, 1.1); T.add(STAGE.ghostLamp(), -8.2, -3.6); T.block(-8.2, -3.6, .5, .5); T.add(STAGE.tree(), 7.6, -5.6, { yaw: -.35, s: 1.15 }); T.block(7.6, -5.9, 2, 1); const sea = T.add(STAGE.sea(), -6.2, -7.2, { yaw: .3 }); T.block(-6.2, -6.9, 4.2, 1.2); const moon = T.add(STAGE.moon(), 3.4, -8.1, { y: 4.1 }); T.add(STAGE.trunk(), 9.0, 1.0, { yaw: -1.25 }); T.block(9.0, 1.0, 1.2, 1.8);
  const mine = T.add(STAGE.spot({ color: '#ffdf9e', from: [-6, 10, 9] }), 0, 0), its = T.add(STAGE.spot({ color: '#b8b0ff', from: [7, 10, 7] }), 0, 0);

  // ---- it: his own body, his own weapon. own = the person he talks to, root = the figure: it steps out of the person and into the fight, and back ----
  const own = new THREE.Group(), root = new THREE.Group(), body = new THREE.Group(), model = createHero(body), tag = STAGE.tag(); own.add(root); root.add(body); tag.position.set(.3, .95, .16); tag.rotation.set(0, .3, -.3); body.add(tag); model.setLook(lookOf(T.env.hero())); model.setGear({ weapon: modelFor(st.eq.weapon?.name, st.eq.weapon?.shape), rar: st.eq.weapon?.rar, off: modelFor(st.eq.off?.name) });
  let swing = 0, spin = 0, last = 0, pose = null, sit = 0, dance = -1; const popcorn = STAGE.popcorn();
  const bone = n => { let b = null; model.body?.traverse(o => { if (!b && o.isBone && o.name.replace(/^mixamorig:?|^.*:/, '') === n) b = o; }); return b; };
  function bend(n, x, y, z) { const b = bone(n); if (!b) return; for (const [i, a] of [[0, x], [1, y], [2, z]]) if (a) { b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(Q1); AX.set(+(i === 0), +(i === 1), +(i === 2)).applyQuaternion(body.getWorldQuaternion(Q2)); Q0.setFromAxisAngle(AX, a); b.quaternion.premultiply(Q1.clone().invert().multiply(Q0).multiply(Q1)); } }      // x, y, z as the figure sees them
  const B = { root, pose(state, k, v, t) { const dt = Math.min(.1, Math.max(.001, t - last)); last = t; swing = Math.max(0, swing - dt); spin = Math.max(0, spin - dt); model.update(dt, { walking: v > .35, speed: 1.1, swing, spin }); if (spin > 0) body.rotation.y += dt * 14; else body.rotation.y *= 1 - Math.min(1, dt * 10); if (model.body) { sit += ((pose === 'sit' ? 1 : 0) - sit) * Math.min(1, dt * 5); if (sit > .02) settle(model.body, root, 'sit', sit, .3, 1); else if (model.body.position.y && dance < 0) model.body.position.y = 0; if (dance >= 0) jig(dt); } } };
  // the one thing that nobody taught it: a hop, an elbow, a turn, and a bow to the wrong side
  function jig(dt) { dance += dt; const t = dance, beat = t * 5.2, hop = Math.abs(Math.sin(beat)), s = Math.sin(beat); if (t < 4.2) { body.position.y = hop * .32; body.rotation.y = t < 2.6 ? s * .5 : (t - 2.6) * 7.85; body.rotation.z = s * .16; const l = Math.max(0, s), r = Math.max(0, -s); bend('LeftArm', 0, 0, .5 + 1.0 * hop + .9 * r); bend('RightArm', 0, 0, -.5 - 1.0 * hop - .9 * l); bend('LeftForeArm', -.5, 0, -1.9 * (1 - r)); bend('RightForeArm', -.5, 0, 1.9 * (1 - l)); bend('LeftUpLeg', -1.3 * l, 0, .3 * l); bend('LeftLeg', 1.5 * l, 0, 0); bend('RightUpLeg', -1.3 * r, 0, -.3 * r); bend('RightLeg', 1.5 * r, 0, 0); bend('Head', 0, 0, s * .3); } else if (t < 6.4) { const k = Math.min(1, (t - 4.2) * 3) * Math.min(1, (6.4 - t) * 3); body.position.y = 0; body.rotation.set(0, Math.PI, 0); bend('Spine', 1.0 * k, 0, 0); bend('LeftArm', 0, 0, 1.1 * k); bend('RightArm', -.9 * k, 0, 0); bend('RightForeArm', -1.2 * k, 0, 0); } else { dance = -1; body.position.y = 0; body.rotation.set(0, 0, 0); } }

  const man = T.person('understudy', T.again ? 3.42 : -10.2, T.again ? 9.3 : -4.2, T.again ? Math.PI : 1.3, { root: own, pose: B.pose }); let phase = T.again ? 'open' : 'wait', foe = null, down = 0, held = 0, open = T.again ? 1 : 0, wantOpen = open, turnUp = 0, cough = 6, clap = 0;
  if (T.again) { pose = 'sit'; man.p.still = true; popcorn.position.set(0, .82, .42); root.add(popcorn); T.open(true); } shut.on = !T.again; if (T.again) T.unblock(shut);
  const chair = n => { for (let i = 0; i < n; i++) { const s = seats.filter(q => !q.userData.down); if (!s.length) return; const q = any(s); q.userData.down = true; T.later(i * .12, () => T.tower('seat')); } };

  // ---- playing back ----
  let line = 0, wait = 1, act = null, doing = null, halfway = false, tired = 0, his = null, streak = {}, window_ = 0, mul = S.plain, hp = 0, cds = {}, talk = 0, iframe = 0, tick = 0; const actor = { get position() { return foe ? foe.e.g.position : own.position; }, get rotation() { return foe ? foe.e.g.rotation : own.rotation; } };
  const share = () => S.blow[doing?.key || 'Q'] * S.better * (halfway ? .8 : 1), strike = (from, o = {}) => { if (iframe > 0) return false; const ok = T.hurt(share() * (doing?.many ? .5 : 1), { from, push: 1, ...o }); if (ok) iframe = doing?.many ? .55 : .25; return ok; };
  const engine = createAbilityEngine({ targets: () => st.dead || phase !== 'fight' ? [] : [{ ref: 'you', x: P.x, z: P.z, r: .42 }], alive: () => !st.dead, hit: (r, n, from) => strike(from ? [from.x, from.z] : null), solid: (x, z) => !T.free(x, z), sound: n => n && T.sfx(n), canStand: (x, z) => T.free(x, z), moveCaster(x, z) { if (foe) { foe.e.g.position.x = x; foe.e.g.position.z = z; } }, slow() {}, feel() {},
    look(id, o) { if (!id) return; const f = o.follow, at = new THREE.Vector3(o.x, 0, o.z); visuals.play(id, { origin: at.clone(), actor: f ? { get position() { return at.set(f.x, 0, f.z); }, get done() { return f.done; } } : null, level: o.level, overrides: o.overrides }); } });
  // where a blow will land, drawn from the ability's own numbers
  function plan(key, p) {
    const a = G.kit[key], d = Math.hypot(P.x - p.x, P.z - p.z) || 1, face = Math.atan2(P.x - p.x, P.z - p.z), reach = a.castRangeM ?? a.rangeM ?? 0, far = Math.min(d, reach), at = [p.x + Math.sin(face) * far, p.z + Math.cos(face) * far], eff = a.effect, w = S.wind * (halfway ? 1 + tired * .35 : 1), c = { x: p.x, z: p.z, wind: w };
    const M = eff === 'arcDamage' || eff === 'arcMultiHit' ? { shape: 'cone', ...c, r: a.rangeM + .3, half: a.arcDegrees * Math.PI / 360, face } : eff === 'lineProjectile' ? { shape: 'lane', ...c, len: a.rangeM, width: (a.widthM || 1) + .5, face } : eff === 'projectileSplash' ? { shape: 'circle', wind: w, x: at[0], z: at[1], r: a.splashRadiusM + .2 } : { shape: 'circle', wind: w, x: reach ? at[0] : p.x, z: reach ? at[1] : p.z, r: (a.radiusM || 3) + .1 };
    return { key, a, eff, face, at, w, t: 0, M, need: eff === 'arcDamage' || eff === 'arcMultiHit' ? a.rangeM * .8 : reach ? reach * .95 : eff === 'movingPulseDamage' ? 5 : (a.radiusM || 3) * .75, many: /Pulse/.test(eff) };
  }
  function blow(f, p) {                                  // his own ability, out of its hands
    const { a, eff, face, at, key } = doing, U = { ...a, look: a.look }; f.face = face; T.env.shake(key === 'R' ? .4 : .15); if (key === 'R') T.sfx('comboReady');
    if (eff === 'arcDamage') { swing = .25; T.sfx('cleave'); visuals.cast('Q', actor, U, face); if (T.inside(doing.M, P.x, P.z, .1)) strike([p.x, p.z]); }
    else if (eff === 'movingPulseDamage') { spin = Math.min(2, a.durationSeconds); act = { t: 0, long: spin, r: a.radiusM, every: 0 }; T.sfx('spin'); visuals.cast('W', actor, { ...U, durationSeconds: spin }); }
    else if (eff === 'leapImpact') { act = { t: 0, long: .5, leap: [p.x, p.z], to: at, r: a.radiusM }; T.sfx('jump'); }
    else if (eff === 'rallyImpact') { T.sfx('warcry'); visuals.cast('R', actor, U); if (T.inside(doing.M, P.x, P.z)) strike([p.x, p.z], { push: 2.5 }); }
    else if (engine.handles(eff)) { swing = .25; engine.cast(U, { x: p.x, z: p.z, dmg: 1, level: (a.rank || 0) + 1 }, { x: at[0] + Math.sin(face) * .01, z: at[1] + Math.cos(face) * .01 }); }
    else { swing = .25; T.sfx('slam'); T.shocks.add(doing.M.x, doing.M.z, .4, doing.M.r || 3, .4, '#c8b8ff', .8); if (T.inside(doing.M, P.x, P.z)) strike([p.x, p.z]); }
    if (!a.quiet) model.ability(a.id, a.durationSeconds);
  }
  // ---- does it know what he's doing? ----
  function watch() {
    for (const k of ['Q', 'W', 'E', 'R']) { const c = st.cd[k] || 0, now = c > (cds[k] || 0) + .05; cds[k] = c; if (!now) continue; const usual = book.next(his) === k, way = (his || '-') + k; his = k;
      if (usual && !halfway) { mul = S.knew; if (talk <= 0) { talk = 3.2; say(any(S.knewIt)); } } else { const n = streak[way] = (streak[way] || 0) + 1; mul = S.fresh[Math.min(n, S.fresh.length) - 1]; if (n < 3) chair(n === 1 ? 2 : 1); if (n < 3 && talk <= 1.5) { talk = 3; say(any(S.what), true); T.sfx('sparkles'); } if (n === 1 && foe && !act) { foe.stagger = .7; } }
      window_ = S.open + (G.kit[k].effect.includes('Pulse') ? G.kit[k].durationSeconds || 0 : 0); }
  }
  const say = (t, big) => T.words(t, () => foe ? [foe.x, 2.45, foe.z] : [own.position.x, 2.45, own.position.z], { key: 'understudy', life: 1.7, small: !big, back: '#e6e0ff', ink: '#33205e' });

  function begin() {
    if (phase === 'fight') return; phase = 'fight'; T.habits.off = true; T.wordsOff(); popcorn.removeFromParent(); pose = null; man.p.still = false; T.shut(); if (T.again) { wantOpen = 0; if (!room.shape.blocks.includes(shut)) room.shape.blocks.push(shut); } const [x, z] = T.again ? HOME : T.where('understudy'); T.hide('understudy'); line = 0; wait = 1.1; act = doing = null; halfway = false; tired = 0; his = null; streak = {}; mul = S.plain; window_ = 0; for (const k in st.cd) cds[k] = st.cd[k];
    foe = T.foe({ name: 'The Understudy', hits: S.hits, body: B, x, z, face: 0, size: .8, firm: 0, height: 2.2, gone, think }); hp = foe.e.hp; T.tower('curtain');
  }
  function think(f, p, dt) {
    const e = f.e, d = foes.far(f); T.env.bar(e, 'The Understudy', [.5]); e.stun = 0; engine.update(dt); iframe -= dt; talk -= dt; window_ -= dt; if (window_ < 0) mul = halfway ? 1 : S.plain;
    if (e.hp < hp) { const lost = hp - e.hp; e.hp = Math.min(hp, Math.max(1, hp - lost * mul)); if (hp - lost * mul <= 1) { e.hp = 0; } } hp = e.hp; if (e.hp <= 0) { e.def.yields(); return false; }
    watch(); if (!halfway && e.hp < e.max * .5) return half(f);
    if ((f.stagger = (f.stagger || 0) - dt) > 0) { f.state = 'idle'; return false; }
    if (act) { act.t += dt; if (act.leap) { const k = Math.min(1, act.t / act.long), [x0, z0] = act.leap, [x1, z1] = act.to; const x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k; if (T.free(x, z)) { p.x = x; p.z = z; } e.lift = Math.sin(k * Math.PI) * 2.2; if (k >= 1) { e.lift = 0; T.sfx('land'); T.env.shake(.35); visuals.cast('E', actor, { rank: doing.a.rank || 0, radiusM: act.r }); if (Math.hypot(P.x - p.x, P.z - p.z) < act.r) strike([p.x, p.z], { jump: true, push: 1.6 }); act = null; after(); } return false; }
      act.every -= dt; if (d < act.r && act.every < 0) { act.every = .55; strike([p.x, p.z]); } if (act.t > act.long) { act = null; after(); return false; } return foes.to(f, p, P.x, P.z, d > 1 ? S.pace * .75 : 0, dt); }
    if (doing) { doing.t += dt; const w = doing.w; if (doing.t < w * .55) foes.look(f, doing.face, dt); if (doing.t < w) return false; blow(f, p); if (!act) after(); return false; }
    wait -= dt; const [key] = book.play[line % book.play.length]; if (key === 'S') { if (wait < 0) { const a = foes.aim(f) + (Math.random() < .5 ? 1.5 : -1.5); f.roll = { t: 0, a }; line++; wait = .5; T.sfx('dodge'); } }
    if (f.roll) { f.roll.t += dt; const x = p.x + Math.sin(f.roll.a) * 11 * dt, z = p.z + Math.cos(f.roll.a) * 11 * dt; if (T.free(x, z)) { p.x = x; p.z = z; } if (f.roll.t > .3) f.roll = null; return true; }
    const n = plan(key === 'S' ? 'Q' : key, p); if (wait < 0 && key !== 'S' && (d < n.need + .6 || wait < -2.4)) { doing = n; f.set('wind'); T.mark(n.M); T.tower('prompt'); box.userData.show(keyLabel(key)); return false; }
    if (wait < .5 && key !== 'S' && wait > 0) { box.userData.show(keyLabel(key), .6); }
    return foes.to(f, p, P.x, P.z, d > n.need ? S.pace : d < 1.4 ? 0 : S.pace * .4, dt, 1.2);
  }
  function after() { doing = null; if (foe) foe.set('idle'); box.userData.show(''); if (!halfway) line++; const [, gap] = book.play[line % book.play.length]; wait = halfway ? 1.1 + tired * S.tired : gap; if (halfway) tired++; }
  function half(f) { halfway = true; act = doing = null; T.marks.clear(); engine.clear(); box.userData.show(''); f.set('idle'); line = Math.max(0, line - 1); if (book.play[line % book.play.length][0] === 'S') line++; wait = 1.6; T.sfx('soulChime'); T.say('tower.study.half'); return false; }
  function settleDown() { const f = foe; foe = null; if (!f) return [0, 0]; const at = [f.x - room.x, f.z - room.z]; own.add(root); foes.drop(f); T.hide('understudy', false); return at; }
  function gone() { phase = 'won'; T.env.bar(null); T.marks.clear(); engine.clear(); box.userData.show(''); T.wordsOff(); T.sfx('soulChime'); T.later(.02, () => { const [x, z] = settleDown(); own.position.set(room.x + x, 0, room.z + z); T.move('understudy', ...EDGE, 0); T.later(1.0 + Math.hypot(x - EDGE[0], z - EDGE[1]) / 2.4, () => { man.p.still = true; man.p.face = 0; pose = 'sit'; T.later(.8, () => T.say('tower.study.won', end)); }); }); }
  function end() { phase = 'open'; chair(20); T.later(.4, () => T.tower('applause')); clap = 3; if (T.give('glove')) T.env.toast('A glove, for the stairs. It’s your size'); T.done(); wantOpen = 1; T.tower('curtain'); T.later(1.2, () => { T.unblock(shut); T.open(); }); T.habits.off = false; }

  T.on('begin', () => T.then(begin)); T.on('dance', () => { pose = null; T.later(1.9, () => { dance = 0; }); });
  if (T.again) T.offer({ at: [0, 2.2], r: 1.6, name: 'Step into the spotlight', when: () => phase === 'open' && !T.talking, run: begin });
  return {
    wake: [0, 5.2], greet: (p, asking) => asking || phase === 'fight' || phase === 'won' || phase === 'open' ? null : phase === 'met' ? 'tower.study.lines' : (phase = 'met', 'tower.study'),
    enter() { if (T.again) T.later(1.4, () => T.words('You’re on.', 'understudy', { h: 1.9, small: true, back: '#e6e0ff', ink: '#33205e' })); },
    update(dt) {
      const [x, z] = T.l(), t = T.clock; if (phase === 'wait' && !T.talking && z < 5.6) { phase = 'walks'; T.move('understudy', ...HOME, 0); T.tower('scuff'); T.later(2.7, () => { if (phase !== 'walks') return; phase = 'met'; T.say('tower.study'); }); }
      mine.userData.at(x, z); const [a, b] = foe ? [foe.x - room.x, foe.z - room.z] : T.where('understudy'); its.userData.at(a, b); its.visible = phase !== 'wait'; open += Math.max(-dt, Math.min(dt * .8, wantOpen - open)); curtain.userData.open(open * open * (3 - 2 * open));
      sea.userData.waves.forEach((w, i) => { w.position.x = Math.sin(t * .8 + i * 1.7) * .22; }); sea.userData.boat.position.x = .7 + Math.sin(t * .5) * .5; sea.userData.boat.rotation.z = Math.sin(t * 1.1) * .12; moon.rotation.z = Math.sin(t * .5) * .03; for (const s of seats) s.rotation.x += ((s.userData.down ? 0 : -1.35) - s.rotation.x) * Math.min(1, dt * 12);
      if ((cough -= dt) < 0 && phase !== 'fight') { cough = 9 + Math.random() * 14; T.tower('cough'); }
    },
    lost() { foe = null; phase = 'met'; engine.clear(); T.env.bar(null); box.userData.show(''); own.add(root); T.hide('understudy', false); T.move('understudy', ...HOME, 0); own.position.set(room.x + HOME[0], 0, room.z + HOME[1]); for (const s of seats) s.userData.down = false; T.habits.off = false; },
    woke() { T.say('tower.study.lost', () => { phase = 'met'; T.later(.8, begin); }); },
    leave() { engine.clear(); T.env.bar(null); T.habits.off = false; },
  };
};
