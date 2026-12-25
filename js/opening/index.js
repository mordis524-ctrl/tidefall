// THE OPENING ON THE BEACH, the director. js/game/start.js makes it (G.opening) when the link says so (NEW.opening) and calls update(dt) every
// frame; js/game/view.js asks camera() first; js/game/input.js asks clickAt(). One scene = one async function that waits on game time.
// Eyes first: until the crab comes we look through the hero's eyes and he is not drawn. Data: js/data/opening.js.
import * as T from 'three';
import { PLACES, MINNOW, WORDS, HINTS, CLASS_ORDER } from '../data/opening.js';
import { CLASSES } from '../data/classes.js';
import { lineOf, formOf } from '../data/classLines.js';
import { createTalk } from '../quests/talk.js';
import { person } from '../favors/people.js';
import { loadWeaponModel } from '../weapons.js';
import { needModel } from '../models.js';
import { makeButterfly } from '../fx/butterflyLook.js';
import { newHero, listHeroes, deleteHero } from '../save.js';
import { choose, picked } from '../story/facts.js';
import { makeWeapon } from '../stones/weaponDrops.js';
import { travelURL } from '../travel.js';
import { keyLabel } from '../controls/scheme.js';
import { up as coverUp } from '../ui/loading.js';
import { glowTex } from '../core.js';
import { BOAT, byBoat } from '../data/boat.js';
import { NEW } from '../data/newLooks.js';
import { createScreen } from './screen.js';
import { createPool } from './pool.js';
import { createCrab } from './crab.js';

const Q = new URLSearchParams(location.search), ease = k => k * k * (3 - 2 * k), V = (x, y, z) => new T.Vector3(x, y, z);
const START = { wreck: 1, pool: 2, crab: 3, butterfly: 4 };
export const wantsOpening = () => !byBoat && !Q.has('travel');

export function createOpening(g) {
  const { scene, camera, renderer, player, G, st, heroModel, applyHero, restartRun, moveTo, groundY, circles, enemies, makeEnemy, sfx, burst, ringFx, poof, saveNow, gameCam } = g;
  const canvas = renderer.domElement, talk = createTalk({ sfx }), group = new T.Group(); scene.add(group);
  let S = null, pool = null, crab = null, fly = null, weapons = [], running = false, clickable = null, tick = null, hover = -1, chosen = -1, bob = 0, walkOn = 0, gray = 0, goalGray = 0, shownGray = -1;
  // ---------- Minnow ----------
  const girl = person(group, { ...MINNOW, build: MINNOW.build, voice: 'minnow', lines: [] }), CROUCH = { spine: [.30, 0, 0], head: [-.62, 0, 0], RL: [-.22, .30, 1], RK: [.05, -1, -.34], LL: [.22, .30, 1], LK: [-.05, -1, -.34], RA: [-.20, -.55, .75], RF: [.45, .02, .8], LA: [.20, -.55, .75], LF: [-.45, .02, .8] }, WAVE = {};
  const kid = { mode: 'sit', x: PLACES.minnow[0], z: PLACES.minnow[1], face: PLACES.minnowFace, to: null, drop: .40 }; girl.g.visible = true;
  const headAt = (out = V(0, 0, 0)) => girl.point('head', out).add(V(0, .16, 0));
  function kidTick(dt) {
    if (kid.to) { const dx = kid.to[0] - kid.x, dz = kid.to[1] - kid.z, d = Math.hypot(dx, dz), s = 3.6 * dt; kid.face = Math.atan2(dx, dz); if (d <= s) { kid.to = null; girl.play('idle'); } else { kid.x += dx / d * s; kid.z += dz / d * s; } }
    kid.drop += ((kid.mode === 'sit' ? .40 : 0) - kid.drop) * (1 - Math.exp(-dt * 6)); let d = kid.face - girl.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); girl.g.rotation.y += d * (1 - Math.exp(-dt * 7));
    girl.g.position.set(kid.x, groundY(kid.x, kid.z) - kid.drop, kid.z);
    if (kid.mode === 'sit') girl.pose(CROUCH, 7); else if (kid.mode === 'wave') { const w = Math.sin(G.t * 9) * .55; WAVE.RA = [-.55 + w * .3, .9, .1]; WAVE.RF = [-.3 + w, 1, .1]; WAVE.LA = [.55 + w * .3, .9, .1]; WAVE.LF = [.3 + w, 1, .1]; girl.pose(WAVE, 14); }
    else if (kid.mode === 'point') { girl.pose({ RA: [.0, .02, 1], RF: [.0, .06, 1] }, 9); } else girl.pose({}, 8);
    girl.update(dt);
  }
  const stand = (face = null) => { kid.mode = 'stand'; if (face != null) kid.face = face; }, faceTo = (x, z) => { kid.face = Math.atan2(x - kid.x, z - kid.z); };

  // ---------- camera ----------
  const cam = { own: false, pos: V(0, 0, 0), look: V(0, 0, 0), roll: 0, fov: 50, base: camera.fov, from: null, to: null, t: 1, d: 1 };
  const shot = (pos, look, { seconds = 0, roll = 0, fov = 50 } = {}) => { cam.own = true; cam.to = { pos: V(...pos), look: V(...look), roll, fov }; if (!seconds) { cam.pos.copy(cam.to.pos); cam.look.copy(cam.to.look); cam.roll = roll; cam.fov = fov; cam.from = null; return Promise.resolve(); } cam.from = { pos: cam.pos.clone(), look: cam.look.clone(), roll: cam.roll, fov: cam.fov }; cam.t = 0; cam.d = seconds; return until(() => cam.t >= 1); };
  function release(seconds) { const f = { pos: cam.pos.clone(), look: cam.look.clone(), roll: cam.roll, fov: cam.fov }; cam.from = f; cam.to = null; cam.t = 0; cam.d = seconds; return until(() => !cam.own); }
  // in the fight the picture leans toward the crab, so both of them are in it
  let lean = 0, leanGoal = 0; const leanBy = V(0, 0, 0);
  function fightCam() { const c = gameCam(); if (crab?.on) leanBy.copy(crab.g.position).sub(player.position).setY(0).multiplyScalar(.46).clampLength(0, 2.4); return { pos: c.pos.addScaledVector(leanBy, lean), look: c.look.addScaledVector(leanBy, lean) }; }
  function camera_(dt) {
    if (g.composer) g.composer.closeUp = cam.own; const foot = player.getObjectByName('footRing'); if (foot) foot.visible = !cam.own;   // no fighting ring in a talk
    lean += (leanGoal - lean) * (1 - Math.exp(-dt * 3)); if (!cam.own) { if (lean < .01) return false; const c = fightCam(); camera.position.copy(c.pos); camera.up.set(0, 1, 0); camera.lookAt(c.look); return true; }
    if (cam.from) { cam.t = Math.min(1, cam.t + dt / cam.d); const k = ease(cam.t), game = cam.to ? null : fightCam(), to = cam.to || { pos: game.pos, look: game.look, roll: 0, fov: cam.base }; cam.pos.lerpVectors(cam.from.pos, to.pos, k); cam.look.lerpVectors(cam.from.look, to.look, k); cam.roll = cam.from.roll + (to.roll - cam.from.roll) * k; cam.fov = cam.from.fov + (to.fov - cam.from.fov) * k; if (cam.t >= 1) { if (!cam.to) { cam.own = false; camera.fov = cam.base; camera.updateProjectionMatrix(); } cam.from = null; } }
    bob += dt * (walkOn ? 9.2 : 1.1); const b = walkOn ? .055 : .012; camera.position.copy(cam.pos); camera.position.y += Math.abs(Math.sin(bob)) * b * (walkOn || 1); camera.position.x += Math.sin(bob * (walkOn ? 1 : .7)) * b * .5; camera.up.set(0, 1, 0); camera.lookAt(cam.look); if (cam.roll) camera.rotateZ(cam.roll);
    const wide = camera.aspect >= 1.6 ? cam.fov : Math.min(100, 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * 1.6 / camera.aspect) * 180 / Math.PI);   // a narrow window sees just as much from side to side
    if (Math.abs(camera.fov - wide) > .01) { camera.fov = wide; camera.updateProjectionMatrix(); } return true;
  }
  // a walk through his own eyes, with steps
  async function walk(pos, look, seconds) { walkOn = 1; let n = 0; const every = .34, t0 = clock; const step = () => { if (clock - t0 > n * every) { n++; sfx('step'); } }; tick = step; await shot(pos, look, { seconds, fov: 54 }); tick = null; walkOn = 0; }

  // ---------- waiting ----------
  let clock = 0; const waits = [];
  const until = f => new Promise(r => waits.push([f, r])), wait = s => { const t = clock + s; return until(() => clock >= t); };
  const px = p => { const v = p.clone().project(camera); return v.z > 1 ? null : [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const who = id => id === 'minnow' ? { id, name: MINNOW.name, color: MINNOW.color, voice: 'minnow', spot: () => px(headAt()) } : id === 'hero' ? { id, name: draft.name || 'You', color: '#8a5a2c', voice: 'hero' } : { voice: 'darkWater' };
  // one after the other in the talk window; answers = [[id, text], ...]: gives back the id
  const speakAll = (lines, answers = null, side = 'right') => new Promise(done => { talk.open({ look: 'tide', side, who, scene: { id: null, lines: lines.map(l => typeof l === 'string' ? { who: null, text: l } : { who: l[0], text: l[1] }), choices: (answers || []).map(([id, text], i) => ({ i, text, open: true, ask: null, id })) }, onChoose: i => { talk.close(); done(answers[i][0]); }, onOver: () => { talk.close(); done(null); } }); });
  const call = text => S.say(MINNOW.name, text, 'minnow');
  const clicked = (at, r) => new Promise(done => { clickable = { at: at.map(p => V(...p)), r, done: () => { clickable = null; sfx('comboReady'); done(); } }; });

  // ---------- the hero ----------
  const draft = { name: '', cls: CLASSES[Q.get('cls')] ? Q.get('cls') : 'warrior', hair: null, hair2: null, main: null, want: null };
  const totem = () => makeWeapon(() => 0, { rar: 'common', kinds: ['totemStaff'], level: 1 });
  function wear() { const h = newHero({ name: draft.name || 'You', cls: draft.cls, body: lineOf(draft.cls).gender, hair: draft.hair, hair2: draft.hair2 }); h.zone = 'startIsland'; if (draft.cls === 'summoner' && h.eq.weapon) h.eq.weapon = totem();/* the one that stood in the sand */ h.cosmetics.wardrobe.dye = { main: draft.main, trim: null, metal: null }; G.quickHero = true; applyHero(h); return h; }
  function hold(on) { G.running = !on; G.paused = on; G.moving = G.held = false; G.heroWalk = false; st.target = st.pick = null; }
  const put = (x, z, face = Math.PI) => { player.position.set(x, groundY(x, z), z); player.rotation.set(0, face, 0); };

  // ---------- scenes ----------
  const E = (x, z, h) => [x, groundY(x, z) + h, z];
  async function waking() { S.dark(true);
    const [x, z] = PLACES.wake, L = [-.62, -.76]/* a little to the left of her */; gray = goalGray = 1; S.eyes('shut', 0); shot(E(x, z, .34), [kid.x, groundY(kid.x, kid.z) + .62, kid.z], { roll: .62, fov: 46 });
    await wait(2.2); draft.want = await speakAll(WORDS.question.lines, WORDS.question.answers); await speakAll([WORDS.question.after[draft.want]]); sfx('wave'); S.dark(false); await wait(1.5);
    S.eyes('half', 1.1); await wait(1.0); S.eyes('shut', .35); await wait(.55); S.eyes('open', 1.3); await wait(1.0);
    kid.face = Math.atan2(x - kid.x, z - kid.z); await shot(E(x, z, .95), [kid.x + L[0] * .62, groundY(kid.x, kid.z) + .74, kid.z + L[1] * .62], { seconds: 2.6, fov: 48 });
    await speakAll(WORDS.wake, null, 'left'); draft.name = await new Promise(r => S.name(r)); goalGray = .72;
    await speakAll(WORDS.named.slice(0, 1), null, 'left'); stand(); await wait(.5); faceTo(-16, 15); kid.mode = 'point'; shot(E(x - .2, z + .3, 1.5), [kid.x + L[0] * .7, groundY(kid.x, kid.z) + 1.0, kid.z + L[1] * .7], { seconds: 1.4, fov: 52 }); await speakAll(WORDS.named.slice(1), null, 'left');
    await shot(E(x - .2, z + .3, 1.52), [-15.5, 1.1, 14.5], { seconds: 1.5, fov: 56 }); S.hint(HINTS.wreck); await clicked([[-17, 1.2, 14], [-14, .8, 14.5], [-19.5, 1.4, 15]], .26); S.hint(''); stand();
  }
  function rack() {
    const R = PLACES.rack; CLASS_ORDER.forEach((c, i) => {
      const x = R.x[0] + (R.x[1] - R.x[0]) * i / (CLASS_ORDER.length - 1), z = R.z + .25 * Math.abs(i - 2), y = groundY(x, z), root = new T.Group(); root.position.set(x, y, z); group.add(root);
      const light = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ffd98a', transparent: true, opacity: .3, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); light.scale.setScalar(2.1); light.position.y = .75; root.add(light);
      const w = { cls: c, root, light, lift: 0, body: null, mid: V(x, y + .75, z), y }; weapons.push(w);
      loadWeaponModel(CLASSES[c].heldWeapon || (c === 'summoner' ? 'owltotem' : 'cutlass')).then(p => {
        const blade = c === 'warrior' || c === 'rogue', all = new T.Group(), one = () => { const o = p.obj.clone(true), h = new T.Group(); h.add(o); if (blade) h.rotation.x = Math.PI; return h; }; const a = one(); all.add(a); if (c === 'rogue') { a.rotation.z = .24; a.position.x = -.16; const b = one(); b.rotation.z = -.24; b.position.x = .16; all.add(b); }
        all.rotation.set(-.10, (i - 2) * -.16, (i - 2) * -.05); const tall = new T.Box3().setFromObject(all); all.scale.setScalar(({ rogue: 1.0, warrior: 1.5, ranger: 1.45 }[c] || 1.4) / (tall.max.y - tall.min.y)); const box = new T.Box3().setFromObject(all); all.position.y = -box.min.y - .24; all.traverse(o => { if (o.isMesh) o.castShadow = true; }); root.add(all); w.body = all; w.base = all.position.y; w.mid.y = y + (box.max.y - box.min.y) * .5; light.position.y = (box.max.y - box.min.y) * .45;
      }).catch(err => console.warn('opening: no weapon for ' + c, err));
    });
  }
  async function wreck() {
    rack(); const R = PLACES.rack, [x, z] = R.eye; await walk([x, groundY(x, z) + 1.62, z], [x, groundY(x, R.z) + .72, R.z - .4], 3.0); S.hint(HINTS.weapon);
    draft.cls = await new Promise(done => { const pick = i => { if (i < 0 || i >= weapons.length) return; chosen = i; S.hint(''); sfx('cardTick'); S.weapon(weapons[i].cls, () => { S.close(); done(weapons[i].cls); }); }; picking = pick; }); picking = null; hover = -1; S.tag('');
    const w = weapons[chosen]; sfx('latch'); sfx('lootRare'); burst(w.mid.x, w.mid.y, w.mid.z, new T.Color(2.4, 2, .9), 18); w.taken = 1; wear(); goalGray = .5; await wait(.9);
    call(WORDS.took[draft.cls]); await wait(4.0); call(WORDS.seaweed); await wait(1.2);
    const P = PLACES.pool; await shot([x + .3, groundY(x, z) + 1.6, z], [P.at[0], pool.y + .1, P.at[1]], { seconds: 1.6, fov: 54 }); S.hint(HINTS.pool); await clicked([[P.at[0], pool.y + .1, P.at[1]]], .16); S.hint('');
  }
  let picking = null;
  async function mirror() {
    const P = PLACES.pool; put(P.stand[0], P.stand[1], Math.PI); player.visible = false; await walk([P.stand[0], groundY(...P.stand) + 1.6, P.stand[1] + .1], [P.at[0], pool.y, P.at[1] - .4], 2.4); pool.on(true); sfx('cardTick');
    const over_ = v => [v[0] + .42, v[1], v[2]]; await shot(over_(pool.eye), over_(pool.aim), { seconds: 1.5, fov: 60 }); goalGray = .1;
    await new Promise(done => S.look(formOf({ cls: draft.cls, lvl: 1 }).model, draft, () => { wear(); pool.splash.value = .5; sfx('cardTick'); }, done)); S.close(); goalGray = 0; shot(pool.eye, pool.aim, { seconds: .9, fov: 60 }); call(WORDS.face); await wait(3.6);
    // something comes up out of the sea behind him: seen only in the water
    const C = PLACES.crab; await crabReady(); crab.make(...C.sea, groundY(...C.sea) - 1.4); crab.face({ x: C.sea[0], z: 0 }); const g0 = crab.g.position, a = V(g0.x, g0.y, g0.z), b = V(C.rise[0], Math.max(groundY(...C.rise), -1.25), C.rise[1]); crab.play('walking', .7); let k = 0; tick = dt => { k = Math.min(1, k + dt / 3.4); crab.g.position.lerpVectors(a, b, ease(k)); };
    sfx('crabHeave'); await wait(1.5); pool.splash.value = .7; call(WORDS.rock[0]); pool.peek(1); await wait(3.2); pool.splash.value = 1; G.shake = .12; sfx('giantStep'); crab.claw(1, 3.2); sfx('clawLift'); call(WORDS.rock[1]); await wait(2.6); tick = null;
  }
  // the pool is solid, except in the fight: the crab stands on it, and it would stop arrows and spells from being aimed at him
  const edge = { x: PLACES.pool.at[0], z: PLACES.pool.at[1], r: .95 };
  function poolSolid(on) { const i = circles.indexOf(edge); if (!on) { if (i >= 0) circles.splice(i, 1); return; } if (i < 0) circles.push(edge); const p = player.position, dx = p.x - edge.x, dz = p.z - edge.z, d = Math.hypot(dx, dz) || .01; if (d < 1.5) { p.x = edge.x + dx / d * 1.5; p.z = edge.z + dz / d * 1.5; } }
  const crabReady = () => { const t0 = clock; return until(() => crab.ready() || clock - t0 > 15); };   // his real body first, never the simple stand-in
  async function fight() {
    const C = PLACES.crab, P = PLACES.pool; await crabReady(); if (!crab.on) crab.make(...C.rise); stand(); kid.to = [PLACES.fire[0] - 1.9, PLACES.fire[1] - 1.6]; girl.play('run');
    // he jumps back over the pool, and we see him for the first time
    pool.on(false); const a = V(...E(P.stand[0], P.stand[1], 0)), b = V(...E(C.hero[0], C.hero[1], 0)), ca = crab.g.position.clone(), cb = V(...E(C.fight[0], C.fight[1], 0)); let t = 0; crab.play('walking', 1.5); sfx('jump'); sfx('crabRoar');
    tick = dt => { t += dt; player.visible = t > .3;/* not across his own eyes */ const k = Math.min(1, t / .75), m = ease(Math.min(1, t / 2.3)); player.position.lerpVectors(a, b, ease(k)); player.position.y += Math.sin(k * Math.PI) * 1.1; player.rotation.y = Math.atan2(cb.x - player.position.x, cb.z - player.position.z); crab.g.position.lerpVectors(ca, cb, m); crab.g.position.y = Math.max(groundY(crab.g.position.x, crab.g.position.z), ca.y * (1 - m)); crab.face(player.position, .2); if (k >= 1 && !tick.landed) { tick.landed = 1; sfx('land'); poof(b.x, b.z, .8); } };
    leanGoal = 1; await release(2.3); await until(() => t >= 2.35); tick = null; crab.g.position.copy(cb); crab.play('idle'); sfx('crabThud'); G.shake = .3; poof(cb.x, cb.z, 2); crab.claw(0, 8); crab.bars(true); poolSolid(false); S.fight(true); put(C.hero[0], C.hero[1], Math.atan2(C.fight[0] - C.hero[0], C.fight[1] - C.hero[1])); hold(false); await wait(.35);
    // 1. attack
    call(WORDS.fight.swing[draft.cls]); S.hint(HINTS.crab); let poke = 2.2; tick = dt => { crab.face(player.position, 1 - Math.exp(-dt * 3)); poke -= dt; if (poke < 0) { poke = 2.8; crab.play('attack'); setTimeout(() => crab.on && crab.play('idle'), 700); } crab.health(1 - Math.min(.35, crab.hits * .08)); };
    await until(() => crab.hits >= 4); S.hint(''); crab.flinch(1.4); sfx('crabRoar'); G.shake = .2; tick = null; await wait(.7);
    // 2. the big claw comes down: only a roll gets out of it, and he tries again until it works
    for (let n = 0; ; n++) { const ok = await slam(n); if (ok) break; }
    // 3. it is stuck: the first ability
    const key = keyLabel('Q'), name = G.kit.Q.name; call(WORDS.fight.stuck); S.hint(HINTS.first(key, name)); const btn = document.getElementById('aQ'); btn?.classList.add('opGlow'); let was = 0, hitsAt = 0, armed = 0, nag = 9; st.cd.Q = 0;
    tick = dt => { crab.tilt(.05 * Math.sin(G.t * 17)); crab.health(.45); if (st.cd.Q > was + .05) { armed = 1.8; hitsAt = crab.hits; } was = st.cd.Q; if (armed > 0) armed -= dt; else if (st.cd.Q > .6) st.cd.Q = .6; nag -= dt; if (nag < 0) { nag = 9; call(WORDS.fight.remind); } };
    await until(() => armed > 0 && crab.hits > hitsAt); tick = null; btn?.classList.remove('opGlow'); S.hint(''); crab.tilt(0);
    // 4. the shell cracks, the sea takes it back
    const p = crab.g.position; sfx('shatter'); sfx('crabRoar'); G.shake = .55; crab.health(0); burst(p.x, 1.6, p.z, new T.Color(2.6, 2, .8), 46); burst(p.x, 1.2, p.z, new T.Color(2.2, .8, .5), 30); ringFx(p.x, p.z, .6, 6, new T.Color(2.6, 2, .7), .8); crab.stuck(false); crab.crack(); crab.leave(); crab.claw(0, 14); crab.flinch(1.5); crab.play('flipped', .8);
    await wait(.8); hold(true); const f = p.clone(), to = V(...PLACES.crab.sea); to.set(PLACES.crab.sea[0], -3.2, PLACES.crab.sea[1]); let k = 0; sfx('seaTake'); crab.bars(false); tick = dt => { k = Math.min(1, k + dt / 2.8); const m = k * k; crab.g.position.lerpVectors(f, to, m); crab.g.position.y = Math.min(f.y, groundY(crab.g.position.x, crab.g.position.z)) - (k > .7 ? (k - .7) * 5 : 0); crab.g.rotation.y += dt * .7; }; await wait(2.8); tick = null; ringFx(to.x, to.z - 2.2, .5, 4, new T.Color(1.2, 1.8, 1.9), 1); crab.remove(); S.fight(false); leanGoal = 0;
  }
  async function slam(n) {
    call(n ? WORDS.fight.again : WORDS.fight.claw); S.hint(HINTS.dodge(keyLabel('S'))); crab.play('idle'); crab.claw(1, 5); sfx('clawLift'); const at = V(0, 0, 0), R = 1.75; let t = 0, rolled = false; const LONG = n ? 3.4 : 5.5;
    tick = dt => { t += dt; if (!rolled) crab.face(player.position, 1 - Math.exp(-dt * 6)); if (!rolled) { const p = player.position; if (st.dodge) { rolled = true; at.set(p.x, 0, p.z); } else at.set(p.x, 0, p.z); } crab.mark(at.x, at.z, R, Math.min(1, t / LONG)); };
    await until(() => rolled || t >= LONG); tick = dt => { crab.mark(at.x, at.z, R, 1); }; await wait(rolled ? .30 : .12); crab.claw(-1, 26); await wait(.14); tick = null; crab.mark(0, 0, 0, null); S.hint('');
    sfx('crabThud'); sfx('slam'); G.shake = .5; poof(at.x, at.z, 2.2); ringFx(at.x, at.z, .4, 3.4, new T.Color(2.2, 1.7, 1.1), .5); const p = player.position, d = Math.hypot(p.x - at.x, p.z - at.z);
    if (rolled) { crab.stuck(true, at.x, at.z); burst(at.x, .4, at.z, new T.Color(1.7, 1.25, .8), 34); await wait(.35); return true; }
    // not in time: it shoves him over, nothing worse
    if (d < R + .4) { sfx('hurt'); burst(p.x, 1, p.z, new T.Color(2, 1.6, 1.1), 12); hold(true); const g0 = crab.g.position, ux = (p.x - g0.x) || .01, uz = p.z - g0.z, l = Math.hypot(ux, uz) || 1, a = p.clone(); let k = 0; tick = dt => { k = Math.min(1, k + dt / .4); const x = a.x + ux / l * 1.6 * ease(k), z = a.z + uz / l * 1.6 * ease(k); if (g.walkable(x, z)) { p.x = x; p.z = z; p.y = groundY(x, z) + Math.sin(k * Math.PI) * .5; } }; await wait(.45); tick = null; hold(false); }
    crab.claw(0, 6); await wait(.8); return false;
  }
  async function goodbye() {
    crab?.on && crab.remove(); hold(true); poolSolid(true); stand(); const p = player.position;
    // she comes to stand next to him, on whichever side is not the pool
    const spots = [[1.5, -.5], [1.5, .5], [-1.5, -.5], [-1.5, .5]].map(([a, b]) => [p.x + a, p.z + b]), free = spots.find(([a, b]) => Math.hypot(a - edge.x, b - edge.z) > 1.75 && g.walkable(a, b)) || spots[0], dir = free[0] > p.x ? 1 : -1, side = dir > 0 ? 'right' : 'left'; kid.to = free; girl.play('run'); await until(() => !kid.to); faceTo(p.x, p.z); player.rotation.y = Math.atan2(kid.x - p.x, kid.z - p.z);
    const mid = [(p.x + kid.x) / 2, groundY(p.x, p.z) + 1.15, (p.z + kid.z) / 2]; cam.pos.copy(camera.position); cam.look.set(p.x, 1, p.z); cam.fov = camera.fov; cam.roll = 0; await shot([mid[0] - .3, mid[1] + 1.5, mid[2] + 5.2], mid, { seconds: 1.5, fov: 42 });
    await speakAll(WORDS.won, null, side);
    fly = { b: makeButterfly({ size: .72, glow: .35 }), pos: V(p.x - 5, 3.4, p.z + 9), goal: null, mode: 'come', a: 0, i: 0 }; scene.add(fly.b.root); fly.b.root.position.copy(fly.pos); sfx('sparkles'); await until(() => fly.mode === 'round'); await wait(2.4); fly.mode = 'trail'; kid.face = Math.atan2(PLACES.trail[0][0] - kid.x, PLACES.trail[0][1] - kid.z); await wait(1.3); faceTo(p.x, p.z);
    await speakAll(WORDS.butterfly, null, side);
    keep(); release(1.6); hold(false); S.hint(HINTS.follow); S.done(); kid.mode = 'wave'; const t0 = clock; tick = () => { faceTo(player.position.x, player.position.z); }; await until(() => player.position.z < 6.2 || clock - t0 > 26); S.hint(''); kid.mode = 'stand'; kid.to = [PLACES.minnow[0], PLACES.minnow[1]]; girl.play('run'); tick = null; await until(() => !kid.to); kid.mode = 'sit'; kid.face = PLACES.minnowFace; over = true;
  }
  let over = false;
  // from here on he is a real hero with a save of his own
  function keep() {
    if (!NEW.demo) for (const h of listHeroes().slice(6)) deleteHero(h.id);   // DEMO: those are heroes somebody plays; the title makes sure there is room
    G.quickHero = false; G.hero.zone = 'startIsland'; choose(G.hero, 'opening.want', draft.want || 'home'); choose(G.hero, 'opening.done', draft.cls); saveNow(); const u = new URL(travelURL('startIsland', G.hero.id), location.href); u.searchParams.delete('travel'); history.replaceState(null, '', u);
  }
  function flyTick(dt) {
    if (!fly) return; const p = player.position, f = fly; f.a += dt * 2.6; let goal = V(0, 0, 0);
    if (f.mode === 'come') { goal.set(p.x + 1.1, p.y + 2.0, p.z); if (f.pos.distanceTo(goal) < .9) { f.mode = 'round'; } } else if (f.mode === 'round') goal.set(p.x + Math.cos(f.a) * 1.15, p.y + 1.7 + .25 * Math.sin(f.a * 1.7), p.z + Math.sin(f.a) * 1.15);
    else { const L = PLACES.trail, c = L[Math.min(f.i, L.length - 1)], ax = c[0] - p.x, az = c[1] - p.z, far = Math.hypot(ax, az) || 1, k = Math.min(1, 4.0 / far), gx = p.x + ax * k, gz = p.z + az * k;   // a few steps ahead of him, never out of the picture
      if (cam.own && cam.to) goal.set(p.x - 1.15 * (kid.x > p.x ? 1 : -1) + .2 * Math.sin(f.a * .8), p.y + 2.0 + .16 * Math.sin(f.a * 1.3), p.z - 1.1); else goal.set(gx + .35 * Math.sin(f.a * .8), groundY(gx, gz) + 1.7 + .22 * Math.sin(f.a * 1.3), gz + .35 * Math.cos(f.a * .6)); if (!cam.own && Math.hypot(p.x - c[0], p.z - c[1]) < 3.4 && f.i < L.length - 1) { f.i++; sfx('sparkles'); } if (f.i === L.length - 1 && G.boatTrip?.busy) { f.mode = 'gone'; } }
    if (f.mode === 'gone') goal.set(f.pos.x + 3, f.pos.y + 2, f.pos.z + 5);
    const way = goal.sub(f.pos), l = way.length(), v = Math.min(l * 2.4, f.mode === 'trail' && G.running ? 7.5 : 6.2); if (l > .01) { const w = Math.atan2(way.x, way.z); f.b.root.rotation.y = w + Math.PI; f.pos.addScaledVector(way, Math.min(1, v * dt / l)); }
    f.size = (f.size || 1) + ((cam.own ? 1 : 2.6) - (f.size || 1)) * (1 - Math.exp(-dt * 2)); f.b.root.scale.setScalar(f.size); if (f.mode === 'trail' && !cam.own && (f.dust = (f.dust || 0) - dt) < 0) { f.dust = .16; burst(f.pos.x, f.pos.y, f.pos.z, new T.Color(.5, 1.3, 2.6), 2); } f.b.root.position.copy(f.pos); f.b.root.position.y += Math.sin(f.a * 3.1) * .05; f.b.update(dt, { flap: l > .8 ? 7 : 4.5, open: .7 });
    if (f.mode === 'gone' && f.pos.y > 16) { scene.remove(f.b.root); f.b.dispose?.(); fly = null; }
  }
  // ---------- somebody who has been here before: she is at her fire, and has a word ----------
  function home() { if (S || over) return; over = true; pool = createPool({ scene, renderer, groundY, player }); poolSolid(true); }
  async function chat() { const n = G.hero.fireTalks = (G.hero.fireTalks || 0) + 1; hold(true); faceTo(player.position.x, player.position.z); const s = px(headAt()); draft.name = G.hero.name; await speakAll([['minnow', WORDS.back[Math.min(n, WORDS.back.length) - 1]]], null, s && s[0] > innerWidth / 2 ? 'left' : 'right'); kid.face = PLACES.minnowFace; hold(false); G.saveSoon = true; }

  // ---------- input ----------
  function near(x, y) { let b = -1, bd = innerHeight * .15; weapons.forEach((w, i) => { const s = px(w.mid); if (!s) return; const d = Math.hypot((s[0] - x) * 1.25, (s[1] - y) * .62); if (d < bd) { bd = d; b = i; } }); return b; }
  const down = e => { if (!running || e.button > 0 || S?.open && !picking || talk.on) return; if (picking && e.target === canvas) { picking(near(e.clientX, e.clientY)); return; } if (!clickable || e.target !== canvas) return; for (const p of clickable.at) { const s = px(p); if (s && Math.hypot(s[0] - e.clientX, s[1] - e.clientY) < clickable.r * innerHeight) { clickable.done(); return; } } };
  addEventListener('pointerdown', down, true); addEventListener('pointermove', e => { if (picking) hover = e.target === canvas ? near(e.clientX, e.clientY) : -1; });
  addEventListener('keydown', e => { if (!running || talk.on || over) return; const n = /^(Digit|Numpad)([1-5])$/.exec(e.code)?.[2]; if (picking && n) { e.preventDefault(); e.stopImmediatePropagation(); picking(n - 1); } else if (clickable && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); clickable.done(); } else if (cam.own) e.stopImmediatePropagation(); }, true);

  // ---------- frame ----------
  function update(dt) {
    if (!running) { if (over) { kidTick(dt); pool?.update(dt); talk.update(dt); } else if (!S && G.running && G.hero && picked(G.hero, 'opening.done')) home();/* Continue on the title */ else if (S && !coverUp() && G.warm) { running = true; play().catch(err => { console.error(err); }); } return; }
    clock += dt; S.update(dt); tick?.(dt); crab?.update(dt); pool?.update(dt); kidTick(dt); flyTick(dt); talk.update(dt);
    weapons.forEach((w, i) => { const on = i === hover || i === chosen; w.lift += ((on ? 1 : 0) - w.lift) * (1 - Math.exp(-dt * 9)); w.light.material.opacity = (.24 + .10 * Math.sin(G.t * 2.4 + i) + .5 * w.lift) * (w.taken ? 0 : 1); if (w.body) { w.body.position.y = w.base + .22 * w.lift + (w.taken ? (w.taken += dt * 2.2) - 1 : 0); w.body.visible = !w.taken || w.taken < 2.2; } });
    const h = weapons[hover >= 0 ? hover : -1]; S.tag(''); S.names(picking ? weapons.map((w, i) => ({ text: CLASSES[w.cls].name, at: px(V(w.mid.x, w.y - .16, w.mid.z)), on: i === hover || i === chosen })) : []);
    gray += (goalGray - gray) * (1 - Math.exp(-dt * .8)); if (Math.abs(gray - shownGray) > .004) { shownGray = gray; canvas.style.filter = gray < .01 ? '' : `saturate(${(1 - .58 * gray).toFixed(3)}) brightness(${(1 - .20 * gray).toFixed(3)}) contrast(${(1 - .06 * gray).toFixed(3)})`; }
    for (let i = waits.length - 1; i >= 0; i--) if (waits[i][0]()) waits.splice(i, 1)[0][1]();
  }
  async function play() {
    const at = START[Q.get('at')] || 0; if (at) { S.noDark(); draft.name = 'Tester'; draft.want = 'home'; stand(); if (at > 1) wear(); } const [x, z] = PLACES.wake;
    if (at < 1) await waking(); else if (at < 2) shot(E(x, z, 1.5), [-15.5, 1.1, 14.5], { fov: 56 }); if (at < 2) await wreck(); if (at === 2) { const P = PLACES.pool; shot([P.stand[0] - 2.4, groundY(...P.stand) + 1.6, P.stand[1] + .4], [P.at[0], pool.y, P.at[1]], { fov: 54 }); }
    if (at < 3) await mirror(); else { put(...PLACES.pool.stand); shot(pool.eye, pool.aim, { fov: 60 }); } if (at < 4) await fight(); else { put(...PLACES.crab.hero, 0); cam.own = false; camera.fov = cam.base; camera.updateProjectionMatrix(); } await goodbye();
  }
  const api = { wants: wantsOpening,
    begin() {
      S = createScreen(); for (const c of CLASS_ORDER) needModel(lineOf(c).start.model); pool = createPool({ scene, renderer, groundY, player }); poolSolid(true); crab = createCrab({ scene, enemies, makeEnemy, player, walkable: g.walkable, groundY, sfx, burst, ringFx, poof, G, st });
      wear(); restartRun(); hold(true); put(...PLACES.wake); player.visible = false; if (START[Q.get('at')] > 3) player.visible = true; const [x, z] = PLACES.wake; shot(E(x, z, .34), [kid.x, .6, kid.z], { fov: 46 }); },
    home, update, camera: camera_, get on() { return !!S && !over; },
    get pad() { return S && !over ? { own: cam.own, picking: !!picking, chosen, clickable: !!clickable } : over && G.running && !talk.on && !NEW.demo ? { kid: [kid.x, kid.z, MINNOW.name], chat } : null; },   // CONTROLLER (js/game/pad.js)
    clickAt(ray, e) { if (S && !over) return cam.own; if (!over) return false; const s = px(headAt()); if (!s || Math.hypot(player.position.x - kid.x, player.position.z - kid.z) > 5.5 || Math.hypot(s[0] - e.clientX, s[1] - e.clientY) > innerHeight * .07 || talk.on) return false; chat(); return true; },
    kidAt: () => px(headAt()),
    state: () => ({ on: !!S && !over, clock: +clock.toFixed(2), cls: draft.cls, name: draft.name, want: draft.want, talk: talk.state, open: !!S?.open, picking: !!picking, click: clickable ? px(clickable.at[0]) : null, hint: S?.root.querySelector('.opHint.on')?.textContent || '', say: S?.root.querySelector('.opSay.on span')?.textContent || '', crab: crab?.on ? { hits: crab.hits, at: px(crab.g.position.clone().setY(1)) } : null, fly: fly ? { mode: fly.mode, i: fly.i, at: px(fly.pos) } : null, over, quick: G.quickHero }),
  };
  globalThis.tfOpening = api; return api;
}
