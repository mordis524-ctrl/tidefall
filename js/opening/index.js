// THE OPENING ON THE BEACH, the director. js/game/start.js makes it (G.opening) when the link says so (NEW.opening) and calls update(dt) every
// frame; js/game/view.js asks camera() first; js/game/input.js asks clickAt(). One scene = one async function that waits on game time.
// Eyes first: until the crab comes we look through the hero's eyes and he is not drawn. Data: js/data/opening.js.
import * as T from 'three';
import { PLACES, MINNOW, WORDS, HINTS, CLASS_ORDER } from '../data/opening.js';
import { CLASSES } from '../data/classes.js';
import { lineOf, formOf } from '../data/classLines.js';
import { createTalk } from '../quests/talk.js';
import { loadWeaponModel } from '../weapons.js';
import { needModel, MODELS } from '../models.js';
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
import { sparkTrail } from './trail.js';
import { heap } from './sand.js';
import { createMinnow } from './minnow.js';
import { mold } from '../demo/finds/tools.js';
import { seaLife } from '../island/life.js';

const Q = new URLSearchParams(location.search), ease = k => k * k * (3 - 2 * k), V = (x, y, z) => new T.Vector3(x, y, z);
const START = { wreck: 1, pool: 2, crab: 3, butterfly: 4 };
export const wantsOpening = () => !byBoat && !Q.has('travel');

export function createOpening(g) {
  const { scene, camera, renderer, player, G, st, heroModel, applyHero, restartRun, moveTo, groundY, circles, enemies, makeEnemy, sfx, burst, ringFx, poof, saveNow, gameCam } = g;
  const canvas = renderer.domElement, talk = createTalk({ sfx }), group = new T.Group(); scene.add(group);
  let S = null, sparks = null, pool = null, crab = null, fly = null, weapons = [], running = false, clickable = null, tick = null, hover = -1, chosen = -1, bob = 0, walkOn = 0, gray = 0, goalGray = 0, shownGray = -1;
  // ---------- Minnow ----------
  const kid = createMinnow({ group, G, groundY }), headAt = kid.headAt, stand = kid.stand, faceTo = kid.faceTo, kidTick = kid.update, girl = kid;

  // ---------- camera ----------
  const cam = { own: false, pos: V(0, 0, 0), look: V(0, 0, 0), roll: 0, fov: 50, base: camera.fov, from: null, to: null, t: 1, d: 1 };
  const shot = (pos, look, { seconds = 0, roll = 0, fov = 50 } = {}) => { cam.own = true; cam.to = { pos: V(...pos), look: V(...look), roll, fov }; if (!seconds) { cam.pos.copy(cam.to.pos); cam.look.copy(cam.to.look); cam.roll = roll; cam.fov = fov; cam.from = null; return Promise.resolve(); } cam.from = { pos: cam.pos.clone(), look: cam.look.clone(), roll: cam.roll, fov: cam.fov }; cam.t = 0; cam.d = seconds; return until(() => cam.t >= 1); };
  function release(seconds) { const f = { pos: cam.pos.clone(), look: cam.look.clone(), roll: cam.roll, fov: cam.fov }; cam.from = f; cam.to = null; cam.t = 0; cam.d = seconds; return until(() => !cam.own); }
  // in the fight the picture leans toward the crab, so both of them are in it
  let lean = 0, leanGoal = 0; const leanBy = V(0, 0, 0);
  let low = -.75; function fightCam() { const c = gameCam(); if (crab?.g) leanBy.copy(crab.g.position).sub(player.position).setY(0).multiplyScalar(.5).clampLength(0, 2.6); const near = 1 - .15 * lean; leanBy.z += low = low + ((crab?.on && crab.stage >= 2 ? .9 : -.75) - low) * .06;/* first the words at the top stay clear of the crab, then the claw stays clear of the bar at the bottom */ c.pos.sub(c.look).multiplyScalar(near).add(c.look); return { pos: c.pos.addScaledVector(leanBy, lean), look: c.look.addScaledVector(leanBy, lean) }; }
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

  // faces against the sun get some light back from the sand
  const fill = { want: 1, now: 1, was: 1, lamps: null }; function fillTick(dt) { fill.now += (fill.want - fill.now) * (1 - Math.exp(-dt * 6)); if (!fill.lamps) { fill.lamps = []; scene.traverse(o => { if (o.isHemisphereLight) fill.lamps.push([o, o.intensity]); }); } if (Math.abs(fill.now - fill.was) < .002) return; fill.was = fill.now; for (const [o, i] of fill.lamps) o.intensity = i * fill.now; }

  // ---------- waiting ----------
  let clock = 0; const waits = [];
  const until = f => new Promise(r => waits.push([f, r])), wait = s => { const t = clock + s; return until(() => clock >= t); };
  const px = p => { const v = p.clone().project(camera); return v.z > 1 ? null : [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const who = id => id === 'minnow' ? { id, name: MINNOW.name, color: MINNOW.color, voice: 'minnow', spot: () => px(headAt()) } : id === 'hero' ? { id, name: draft.name || 'You', color: '#8a5a2c', voice: 'hero' } : { voice: 'darkWater' };
  // one after the other in the talk window; answers = [[id, text], ...]: gives back the id
  const speakAll = (lines, answers = null, side = 'right') => new Promise(done => { talk.open({ look: 'tide', side, who, scene: { id: null, lines: lines.map(l => typeof l === 'string' ? { who: null, text: l } : { who: l[0], text: l[1] }), choices: (answers || []).map(([id, text], i) => ({ i, text, open: true, ask: null, id })) }, onChoose: i => { talk.close(); done(answers[i][0]); }, onOver: () => { talk.close(); done(null); } }); });
  const call = (text, low) => S.say(MINNOW.name, text, 'minnow', low);
  const clicked = (at, r) => new Promise(done => { clickable = { at: at.map(p => V(...p)), r, done: () => { clickable = null; sfx('comboReady'); done(); } }; });

  // ---------- the hero ----------
  const draft = { name: '', cls: CLASSES[Q.get('cls')] ? Q.get('cls') : 'warrior', hair: null, hair2: null, main: null, want: null };
  const totem = () => makeWeapon(() => 0, { rar: 'common', kinds: ['totemStaff'], level: 1 });
  function wear() { const h = newHero({ name: draft.name || 'You', cls: draft.cls, body: lineOf(draft.cls).gender, hair: draft.hair, hair2: draft.hair2 }); h.zone = 'startIsland'; if (draft.cls === 'summoner' && h.eq.weapon) h.eq.weapon = totem();/* the one that stood in the sand */ h.cosmetics.wardrobe.dye = { main: draft.main, trim: null, metal: null }; G.quickHero = true; applyHero(h); return h; }
  function hold(on) { G.running = !on; G.paused = on; G.moving = G.held = false; G.heroWalk = false; st.target = st.pick = null; }
  const put = (x, z, face = Math.PI) => { player.position.set(x, groundY(x, z), z); player.rotation.set(0, face, 0); };

  // ---------- scenes ----------
  const E = (x, z, h) => [x, groundY(x, z) + h, z];
  async function waking() { S.dark(true); kid.eyes = camera.position;
    const [x, z] = PLACES.wake, ky = groundY(kid.x, kid.z), aim = (left, up) => [kid.x - .62 * left, ky + up, kid.z - .76 * left]/* a little to the left of her: the words stand there */; gray = goalGray = 1; S.eyes('shut', 0); shot(E(x, z, .26), aim(.15, .95), { roll: .36, fov: 46 });
    await wait(2.2); draft.want = await speakAll(WORDS.question.lines, WORDS.question.answers); await speakAll([WORDS.question.after[draft.want]]); sfx('wave'); S.dark(false); goalGray = .55; await wait(1.5);
    S.eyes('half', 1.1); await wait(1.0); S.eyes('shut', .35); await wait(.55); S.eyes('open', 1.3); goalGray = .16; await wait(1.0);
    kid.face = Math.atan2(x - kid.x, z - kid.z) - .18; await shot(E(x, z, .92), aim(.78, 1.02), { seconds: 2.6, fov: 44 });
    await speakAll(WORDS.wake, null, 'left'); draft.name = await new Promise(r => S.name(r)); goalGray = .06;
    await speakAll(WORDS.named.slice(0, 1), null, 'left'); stand(); await wait(.5); faceTo(-12, 17.0); kid.mode = 'point'; kid.eyes = V(-15, 1.2, 14.6); shot(E(x - .2, z + .3, 1.5), aim(.85, 1.28), { seconds: 1.4, fov: 50 }); await speakAll(WORDS.named.slice(1), null, 'left');
    kid.mode = 'stand'; kid.eyes = camera.position; await shot(E(x - .2, z + .3, 1.52), [-15.5, 1.1, 14.5], { seconds: 1.5, fov: 56 }); S.hint(HINTS.wreck); await clicked([[-17, 1.2, 14], [-14, .8, 14.5], [-19.5, 1.4, 15]], .26); S.hint(''); stand(); kid.eyes = null;
  }
  function rack() {
    const R = PLACES.rack; CLASS_ORDER.forEach((c, i) => {
      const x = R.x[0] + (R.x[1] - R.x[0]) * i / (CLASS_ORDER.length - 1), z = R.z + .25 * Math.abs(i - 2), y = groundY(x, z), root = new T.Group(); root.position.set(x, y, z); group.add(root);
      const light = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ffd98a', transparent: true, opacity: .3, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); light.scale.setScalar(1.7); light.position.y = 1.0; root.add(light);
      root.add(heap(i));   // the sand it is stuck in
      const w = { cls: c, root, light, lift: 0, body: null, mid: V(x, y + .75, z), y }; weapons.push(w);
      loadWeaponModel(CLASSES[c].heldWeapon || (c === 'summoner' ? 'owltotem' : 'cutlass')).then(p => {
        const blade = c === 'warrior' || c === 'rogue', all = new T.Group(), one = () => { const o = p.obj.clone(true), h = new T.Group(); h.add(o); if (blade) h.rotation.x = Math.PI; return h; }; const a = one(); all.add(a); if (c === 'rogue') { a.rotation.z = .24; a.position.x = -.16; const b = one(); b.rotation.z = -.24; b.position.x = .16; all.add(b); }
        all.rotation.set(-.10, (i - 2) * -.16, (i - 2) * -.05); const tall = new T.Box3().setFromObject(all); all.scale.setScalar(({ rogue: 1.22, warrior: 1.5, ranger: 1.45 }[c] || 1.4) / (tall.max.y - tall.min.y)); const box = new T.Box3().setFromObject(all); all.position.y = -box.min.y - .24; all.traverse(o => { if (o.isMesh) o.castShadow = true; }); root.add(all); w.body = all; w.base = all.position.y; w.mid.y = y + (box.max.y - box.min.y) * .5; light.position.y = Math.max(.98, (box.max.y - box.min.y) * .55);
      }).catch(err => console.warn('opening: no weapon for ' + c, err));
    });
  }
  async function wreck() {
    for (const w of weapons) w.root.visible = true; const R = PLACES.rack, [x, z] = R.eye; await walk([x, groundY(x, z) + 1.62, z], [x, groundY(x, R.z) + .72, R.z - .4], 3.0); S.hint(HINTS.weapon);
    draft.cls = await new Promise(done => { const pick = i => { if (i < 0 || i >= weapons.length) return; chosen = i; S.hint(''); sfx('cardTick'); S.weapon(weapons[i].cls, () => { S.close(); done(weapons[i].cls); }); }; picking = pick; }); picking = null; hover = -1; S.tag('');
    const w = weapons[chosen]; sfx('latch'); sfx('lootRare'); burst(w.mid.x, w.mid.y, w.mid.z, new T.Color(2.4, 2, .9), 18); w.taken = 1; wear(); goalGray = .10; await wait(.9);
    call(WORDS.took[draft.cls]); await wait(4.0); call(WORDS.seaweed); await wait(1.2);
    const P = PLACES.pool; await shot([x + .3, groundY(x, z) + 1.6, z], [P.at[0], pool.y + .1, P.at[1]], { seconds: 1.6, fov: 54 }); S.hint(HINTS.pool); await clicked([[P.at[0], pool.y + .1, P.at[1]]], .16); S.hint('');
  }
  let picking = null;
  // Minnow is right: there is seaweed on his head and his shoulder. He wipes it off when he is done choosing
  const weed = [mold(({ taper, put }) => { const W = ['#0c4a4a', '#4fbf74']; for (let i = 0; i < 6; i++) { const a = .62 + i * .30, L = .16 + .13 * ((i * .618) % 1), x = Math.sin(a) * .115, z = Math.cos(a) * .115; taper(W, [[x * .2, .025, z * .2], [x, .0, z], [x * 1.25, -L * .55, z * 1.2], [x * 1.18 + .02 * Math.sin(i * 3), -L, z * 1.22]], .021, .008, 8, 5); } put('ball', ['#0f5a55', '#5fd08a'], .055, .025, .01, .072, .026, .080); put('ball', ['#c9307c', '#ff9ec6'], .075, .052, .05, .030, .022, .030); }, { seed: 41, line: .004 }),
    mold(({ taper }) => { const W = ['#0c4a4a', '#3fae6c']; for (let i = 0; i < 6; i++) { const z = -.09 + i * .036, L = .26 + .20 * ((i * .618) % 1); taper(W, [[-.07, .02, z], [.02, .055, z], [.09, .0, z * 1.1], [.115 + .01 * Math.sin(i * 2), -L * .5, z * 1.15], [.10, -L, z * 1.3]], .024, .008, 9, 5); } }, { seed: 43, line: .004 })]; for (const w of weed) { w.visible = false; scene.add(w); }
  let wet = false; const Hd = V(0, 0, 0), Sh = V(0, 0, 0); function weedTick() { for (const w of weed) w.visible = wet; if (!wet || !heroModel.body) return; let hb = null, sb = null; heroModel.body.traverse(o => { if (o.isBone) { if (/Head$/.test(o.name)) hb ??= o; if (/LeftArm$/.test(o.name)) sb ??= o; } }); player.updateWorldMatrix(true, true); if (hb) { hb.getWorldPosition(Hd); weed[0].position.set(Hd.x, Hd.y + PLACES.weed[0], Hd.z); weed[0].rotation.y = player.rotation.y; } if (sb) { sb.getWorldPosition(Sh); weed[1].position.set(Sh.x, Sh.y + PLACES.weed[1], Sh.z); weed[1].rotation.y = player.rotation.y; } }
  async function mirror() {
    const P = PLACES.pool; put(P.stand[0], P.stand[1], Math.PI); player.visible = false; await walk([P.stand[0], groundY(...P.stand) + 1.6, P.stand[1] + .1], [P.at[0], pool.y, P.at[1] - .4], 2.4); pool.on(true); wet = true; sfx('cardTick');
    const over_ = v => [v[0] + .42, v[1], v[2]]; await shot(over_(pool.eye), over_(pool.aim), { seconds: 1.5, fov: 60 }); goalGray = 0;
    await new Promise(done => S.look(formOf({ cls: draft.cls, lvl: 1 }).model, draft, () => { wear(); pool.splash.value = .5; sfx('cardTick'); }, done)); S.close(); wet = false; pool.splash.value = 1; sfx('seaTake'); goalGray = 0; shot(pool.eye, pool.aim, { seconds: .9, fov: 60 }); call(WORDS.face); await wait(3.6);
    await reveal();
  }
  // ---------- a rock that is nearer every time you look ----------
  const deep = (x, z) => Math.max(groundY(x, z), -2.35), HOPS = PLACES.crab.hops;
  async function hop(i, seconds = .34) {
    const f = crab.g.position.clone(), [x, z] = HOPS[i], to = V(x, deep(x, z), z); let k = 0; sfx('jump');
    tick = dt => { k = Math.min(1, k + dt / seconds); const p = crab.g.position; p.lerpVectors(f, to, ease(k)); p.y += Math.sin(k * Math.PI) * .42; crab.face(player.position); }; await until(() => k >= 1); tick = null;
    sfx('giantStep'); G.shake = .05 + .04 * i; pool.splash.value = .7 + .1 * i; if (groundY(x, z) < -1.2) crab.sand.splash(x, z, .9, -1.2); else crab.sand.puff(x, to.y + .1, z, 1.7, 9);
  }
  async function reveal() {
    const P = PLACES.pool, [sx, sz] = P.stand, g0 = groundY(sx, sz); await crabReady(); crab.make(HOPS[0][0], HOPS[0][1], deep(...HOPS[0])); crab.hide(); crab.rock.wet.value = 1; crab.face({ x: sx, z: sz }); crab.eyesOn(player.position); pool.peek(1, 1.5);
    await wait(1.0); await hop(1); await wait(.75); await hop(2); call(WORDS.rock[0]); await wait(1.7); await hop(3); await wait(.9);
    // two eyes come out from under it, blink, and look at him
    sfx('clawLift'); crab.rate.eyes = 13; crab.want.eyes = 1.15; crab.want.low = .72; { let k = 0; tick = dt => { k = Math.min(1, k + dt / .9); player.rotation.y = Math.PI + .62 * ease(k); }; } await wait(.65); crab.blink(); await wait(.45); crab.blink(); await wait(.75);
    sfx('crabHeave'); crab.rise(3.2); crab.want.left = .5; crab.claw(.75, 4); crab.sand.drip(crab.rock.root.getWorldPosition(V(0, 0, 0)), 1.2, 14); await wait(.95);
    // and now with our own eyes: he turns round, and it stands over him
    kid.stand(); kid.mode = 'gasp'; kid.eyes = crab.g; pool.on(false); player.visible = true;  const c = crab.g.position; crab.want.arm = .35; crab.at.arm = .1; crab.want.left = .1; crab.at.low = .35;
    shot([sx - .92, g0 + .66, sz - 1.66], [c.x + .70, g0 + 1.95, c.z], { fov: 62 }); fill.want = 2.1; crab.glow(3.4); c.set(sx - 1.28, c.y, sz + 2.2); let t = 0; const from = player.position.clone(); sfx('crabRoar'); call(WORDS.rock[1], true);
    crab.rise(5); crab.claw(1, 6); crab.want.left = 1; crab.want.eyes = 1.3; crab.want.lean = -.10; crab.want.gaze = 1; crab.at.gaze = 1; crab.rear(.20); G.shake = .2; for (let i = 0; i < 3; i++) crab.sand.drip(crab.rock.root.getWorldPosition(V(0, 0, 0)), 1.0 + .2 * i, 14);
    tick = dt => { t += dt; const k = ease(Math.min(1, t / .30)), h = Math.min(1, Math.max(0, t - .16) / .36); player.rotation.y = Math.PI + .62 + (-.52 - Math.PI - .62 + Math.PI * 2 * 0) * k; player.position.z = from.z - .34 * ease(h); player.position.x = from.x + .10 * ease(h); player.position.y = groundY(player.position.x, player.position.z) + .34 * Math.sin(h * Math.PI); player.rotation.x = -.20 * Math.sin(Math.PI * Math.min(1, h * .62)) * (1 - ease(Math.max(0, Math.min(1, (t - 1.7) / .8))));/* he leans away from it */ crab.face(player.position, 1 - Math.exp(-dt * 6)); crab.rock.wet.value = Math.max(.35, 1 - t * .2); };
    cam.from = { pos: cam.pos.clone(), look: cam.look.clone(), roll: 0, fov: 60 }; cam.to = { pos: cam.pos.clone().add(V(-.10, -.12, -.22)), look: cam.look.clone().add(V(0, .20, 0)), roll: 0, fov: 55 }; cam.t = 0; cam.d = 3.1; await wait(2.9); tick = null; player.rotation.x = 0; crab.want.gaze = 0; fill.want = 1; crab.glow(1); crab.rear(0);
  }
  // the pool is solid, except in the fight: a round wall there would stop arrows and spells from being aimed at him
  const edges = [-.78, 0, .78].map(d => ({ x: PLACES.pool.at[0] + d, z: PLACES.pool.at[1], r: 1.05 })), nearPool = (x, z, r) => edges.some(e => Math.hypot(x - e.x, z - e.z) < e.r + r);
  function poolSolid(on) { for (const e of edges) { const i = circles.indexOf(e); if (!on && i >= 0) circles.splice(i, 1); else if (on && i < 0) circles.push(e); } wade = !on; if (!on) return; const p = player.position; for (let n = 0; n < 40 && nearPool(p.x, p.z, .45); n++) p.z += .08; }
  let wade = false; function poolPush() { if (!wade) return; const p = player.position; for (const e of edges) { const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || .01, r = e.r + .42; if (d < r && !st.dodge) { const x = e.x + dx / d * r, z = e.z + dz / d * r; if (g.walkable(x, z)) { p.x = x; p.z = z; } } } }   // in the fight he is only pushed out of it
  const crabReady = () => { const t0 = clock; return until(() => crab.ready() || clock - t0 > 15); };   // his real body first, never the simple stand-in
  const south = d => ({ x: player.position.x, z: player.position.z + d });   // he turns his face a little toward us
  const toCrab = () => { const a = player.position, b = crab.g.position; return Math.atan2(b.x - a.x, b.z - a.z); };
  async function fight() {
    const C = PLACES.crab, P = PLACES.pool; await crabReady(); if (!crab.on) { crab.make(HOPS[3][0], HOPS[3][1]); crab.eyesOn(player.position); player.visible = true; } stand(); kid.eyes = kid.watch = player; kid.to = [PLACES.fire[0] - 1.9, PLACES.fire[1] - .9]; kid.play('run'); kid.mode = 'gasp';
    // the claw comes down where he stood; he dives past it to the open sand
    pool.on(false); const a = player.position.clone(), b = V(...E(...C.hero, 0)), ca = crab.g.position.clone(), cb = V(...E(...C.fight, 0)); let t = 0, hit = 0; crab.claw(-1, 24); crab.want.left = 0; crab.want.lean = 0; crab.want.eyes = 1; crab.play('running', 1.4); sfx('jump');
    tick = dt => { t += dt; const k = Math.min(1, t / .85), m = ease(Math.min(1, Math.max(0, t - .15) / 1.25)), p = player.position; p.lerpVectors(a, b, ease(k)); p.z -= Math.sin(k * Math.PI) * .9; p.y = groundY(p.x, p.z) + Math.sin(k * Math.PI) * 1.25; player.rotation.y = k < .8 ? Math.atan2(b.x - a.x, b.z - a.z) : toCrab(); if (!hit && t > .16) { hit = 1; crab.sand.slam(a.x, a.z, .9); sfx('crabThud'); sfx('slam'); G.shake = .45; } if (hit < 2 && t > .5) { hit = 2; crab.claw(0, 6); } if (hit < 3 && k >= 1) { hit = 3; sfx('land'); crab.sand.puff(b.x, b.y + .1, b.z, 1.4, 9); }
      crab.g.position.lerpVectors(ca, cb, m); crab.g.position.y = Math.max(groundY(crab.g.position.x, crab.g.position.z), ca.y * (1 - m)); crab.face(p, 1 - Math.exp(-dt * 7)); };
    leanGoal = 1; await release(1.35); await until(() => t >= 1.45); tick = null; crab.g.position.copy(cb); crab.play('idle'); sfx('crabThud'); G.shake = .22; crab.sand.puff(cb.x, cb.y + .1, cb.z, 2.2, 12); crab.bars(true, false); poolSolid(false); S.fight(true); put(...C.hero, toCrab()); hold(false); crab.onHit = () => { const p = crab.g.position; crab.chip(crab.stage === 3 ? 3 : 1); burst(p.x, 1.6, p.z, new T.Color(1.9, 1.5, 1.0), 8); }; await wait(.35);
    // 1. attack
    S.foe(1); crab.stage = 1; call(WORDS.fight.swing[draft.cls]); S.hint(HINTS.crab); let poke = 2.2; tick = dt => { crab.face(south(4.6), 1 - Math.exp(-dt * 3)); poke -= dt; if (poke < 0) { poke = 2.8; crab.play('attack'); setTimeout(() => crab.on && crab.play('idle'), 700); } S.foe(1 - Math.min(.35, crab.hits * .08)); };
    await until(() => crab.hits >= 4); S.hint(''); crab.flinch(1.4); sfx('crabRoar'); G.shake = .2; tick = null; await wait(.7);
    // 2. the big claw comes down: only a dodge gets out of it, and he tries again until it works
    crab.stage = 2; for (let n = 0; ; n++) { const ok = await slam(n); if (ok) break; }
    // 3. it is stuck: the first ability
    crab.stage = 3; const key = keyLabel('Q'), name = G.kit.Q.name; call(WORDS.fight.stuck); S.hint(HINTS.first(key, name)); const btn = document.getElementById('aQ'); btn?.classList.add('opGlow'); let was = 0, hitsAt = 0, armed = 0, nag = 9; st.cd.Q = 0;
    tick = dt => { crab.tilt(.06 * Math.sin(G.t * 17)); S.foe(.45); if (st.cd.Q > was + .05) { armed = 1.8; hitsAt = crab.hits; } was = st.cd.Q; if (armed > 0) armed -= dt; else if (st.cd.Q > .6) st.cd.Q = .6; nag -= dt; if (nag < 0) { nag = 9; call(WORDS.fight.remind); } };
    await until(() => armed > 0 && crab.hits > hitsAt); tick = null; btn?.classList.remove('opGlow'); S.hint(''); crab.tilt(0); crab.onHit = null;
    // 4. his rock breaks. Without it he is only a crab with somebody's barrel, and he knows it
    const p = crab.g.position; sfx('shatter'); sfx('crabRoar'); G.shake = .6; S.foe(0); burst(p.x, 2.2, p.z, new T.Color(2.6, 2, .8), 40); burst(p.x, 1.6, p.z, new T.Color(2.2, .8, .5), 24); ringFx(p.x, p.z, .6, 6, new T.Color(2.6, 2, .7), .8); crab.stuck(false); crab.want.left = .3; crab.crack(); crab.leave(); crab.claw(0, 14); crab.flinch(1.5); crab.want.eyes = 1.45; crab.play('idle'); crab.bars(false); S.quiet(); S.foe(null);
    await wait(.5); hold(true); S.fight(false); crab.want.low = .25; await wait(.45); crab.blink(); await wait(.4); crab.blink(); await wait(.35);
    // off he goes, sideways, the way crabs do
    const f = p.clone(), [ex, ez] = C.sea; let k = 0, dust = 0; crab.want.low = 0; crab.play('running', 2.4); crab.want.left = 1; crab.claw(.8, 10); sfx('clawLift'); tick = dt => { k = Math.min(1, k + dt / 1.7); const m = k * k * (1.6 - .6 * k); p.set(f.x + (ex - f.x) * m, 0, f.z + (ez - f.z) * m); p.y = groundY(p.x, p.z) < -3.1 ? -3.1 : groundY(p.x, p.z); const w = Math.atan2(ex - f.x, ez - f.z) - Math.PI / 2; crab.face({ x: p.x + Math.sin(w), z: p.z + Math.cos(w) }, 1 - Math.exp(-dt * 12)); if ((dust -= dt) < 0) { dust = .11; crab.sand.coins({ x: p.x, y: p.y + 2.2, z: p.z }, 3); if (groundY(p.x, p.z) > -1.2) crab.sand.puff(p.x, p.y + .1, p.z, 1.1, 4); else crab.sand.splash(p.x, p.z, .6, -1.2); } };
    await until(() => k >= 1); tick = null; sfx('seaTake'); crab.sand.splash(ex, ez, 1.7, -1.2); ringFx(ex, ez, .5, 4, new T.Color(1.2, 1.8, 1.9), 1, -1.1); crab.remove(); leanGoal = 0; kid.mode = 'cheer'; kid.watch = player; await wait(1.1);
  }
  const crowd = (x, z) => Math.max(0, 3.6 - Math.hypot(x - PLACES.fire[0], z - PLACES.fire[1])) * 5 + Math.max(0, 2.6 - Math.hypot(x - kid.x, z - kid.z)) * 5 + [0, 1, 2, 3, 4, 5].filter(i => !g.walkable(x + Math.sin(i * 1.047) * 1.5, z + Math.cos(i * 1.047) * 1.5)).length * 1.5;   // not onto the fire, the logs, a boat or Minnow
  // he hops back first, to the nearest open sand that leaves the hero in full view: never between him and the camera, never into the pool
  async function hopBack() { const c = crab.g.position, f = c.clone(), p = player.position, D = 4.4; let to = null, best = 1e9; for (let i = 0; i < 24; i++) { const w = i / 24 * Math.PI * 2, x = p.x + Math.sin(w) * D, z = p.z + Math.cos(w) * D, d = Math.hypot(x - f.x, z - f.z) + Math.max(0, Math.cos(w) - .10) * 9 + crowd(x, z); if (d < best && g.walkable(x, z) && !nearPool(x, z, 1.7)) { best = d; to = V(x, groundY(x, z), z); } } if (!to || to.distanceTo(f) < .3) return; let k = 0; const T1 = .30 + .03 * to.distanceTo(f); tick = dt => { k = Math.min(1, k + dt / T1); c.lerpVectors(f, to, ease(k)); c.y += Math.sin(k * Math.PI) * .7; crab.face(south(2.2), 1 - Math.exp(-dt * 9)); }; await until(() => k >= 1); tick = null; crab.sand.puff(c.x, c.y + .1, c.z, 1.8, 11); sfx('giantStep'); G.shake = .16; }
  async function slam(n) {
    call(n ? WORDS.fight.again : WORDS.fight.claw); crab.play('idle'); crab.claw(1, 5); crab.want.lean = -.10; sfx('clawLift'); await hopBack(); st.cd.S = 0; S.hint(HINTS.dodge(keyLabel('S')));/* only now, and it is always ready: whoever is quick must not press in vain */ const at = V(0, 0, 0), R = 1.85, REACH = 2.7, SIDE = .55; let t = 0, rolled = false; const LONG = n ? 3.4 : 5.5, c = crab.g.position;
    // he comes close enough to hit, and turns so that the claw, not his nose, points at the hero
    const stalk = dt => { const p = player.position, dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || 1, go = Math.max(0, Math.min(1, d - 3.9)) * 2.2 * dt, x = c.x + dx / d * go, z = c.z + dz / d * go; if (g.walkable(x, z)) c.set(x, groundY(x, z), z); crab.face(south(2.2), 1 - Math.exp(-dt * 6)); };
    tick = dt => { t += dt; if (!rolled) { stalk(dt); const p = player.position; if (st.dodge) { rolled = true; S.hint(''); } at.set(p.x, 0, p.z); } crab.mark(at.x, at.z, R, Math.min(1, t / LONG)); };
    await until(() => rolled || t >= LONG);
    // the blow: he throws himself forward, the claw lands in the middle of the mark
    const f = c.clone(), w0 = Math.atan2(at.x - c.x, at.z - c.z), spot = w => V(at.x - Math.sin(w) * REACH + Math.cos(w) * SIDE, 0, at.z - Math.cos(w) * REACH - Math.sin(w) * SIDE); let w = w0, best = 1e9;
    // most people dodge the way they look, straight past him: he lands where he hides nobody (the camera looks from the south)
    if (rolled && st.dodge) { const S = G.kit.S, far = S.durationSeconds * S.moveSpeedMps, { dx: ux, dz: uz } = st.dodge; let ex = player.position.x, ez = player.position.z; for (let q = 0; q < far && g.walkable(ex + ux * .25, ez + uz * .25); q += .25) { ex += ux * .25; ez += uz * .25; } for (let i = 0; i < 24; i++) { const q = w0 + i / 24 * Math.PI * 2, s = spot(q), dx = ex - s.x, dz = s.z - ez, turn = Math.abs(Math.atan2(Math.sin(q - w0), Math.cos(q - w0))), cost = turn * 1.1 + crowd(s.x, s.z) + (g.walkable(s.x, s.z) ? 0 : 20) + (nearPool(s.x, s.z, .7) ? 3 : 0) + Math.max(0, 3.7 - Math.hypot(dx, dz)) * 3 + (dz > -.6 && dz < 5 && Math.abs(dx) < 2.7 ? 16 : 0); if (cost < best) { best = cost; w = q; } } }
    const to = spot(w); to.y = groundY(to.x, to.z); let k = 0; const T0 = rolled ? .30 : .14; crab.want.lean = 0;
    tick = dt => { k = Math.min(1, k + dt / T0); const m = k * k; c.lerpVectors(f, to, m); c.y += Math.sin(k * Math.PI) * .35; crab.face({ x: c.x + Math.sin(w), z: c.z + Math.cos(w) }, 1 - Math.exp(-dt * 14)); crab.mark(at.x, at.z, R, 1); if (st.dodge) rolled = true;/* the last moment counts too */ if (k > .55) crab.claw(-1, 30); }; await until(() => k >= 1); c.copy(to); await wait(.05); tick = null; crab.mark(0, 0, 0, null); S.hint('');
    sfx('crabThud'); sfx('slam'); G.shake = .6; crab.sand.slam(at.x, at.z); const p = player.position, d = Math.hypot(p.x - at.x, p.z - at.z);
    if (rolled) { crab.stuck(true, at.x, at.z); crab.want.left = .95; await wait(.35); return true; }
    // not in time: it shoves him over, nothing worse
    if (d < R + .4) { sfx('hurt'); burst(p.x, 1, p.z, new T.Color(2, 1.6, 1.1), 12); hold(true); const ux = (p.x - c.x) || .01, uz = p.z - c.z, l = Math.hypot(ux, uz) || 1, a = p.clone(); let k = 0; tick = dt => { k = Math.min(1, k + dt / .4); const x = a.x + ux / l * 1.6 * ease(k), z = a.z + uz / l * 1.6 * ease(k); if (g.walkable(x, z)) { p.x = x; p.z = z; p.y = groundY(x, z) + Math.sin(k * Math.PI) * .5; } }; await wait(.45); tick = null; hold(false); }
    crab.claw(0, 6); await wait(.8); return false;
  }
  async function goodbye() {
    crab?.on && crab.remove(); kid.watch = null; kid.eyes = player; hold(true); poolSolid(true); stand(); const p = player.position;
    // she comes to stand next to him, on whichever side is not the pool
    const spots = [[1.5, -.5], [1.5, .5], [-1.5, -.5], [-1.5, .5]].map(([a, b]) => [p.x + a, p.z + b]), free = spots.find(([a, b]) => !nearPool(a, b, .7) && g.walkable(a, b)) || spots[0], dir = free[0] > p.x ? 1 : -1, side = dir > 0 ? 'right' : 'left'; kid.to = free; girl.play('run'); await until(() => !kid.to); faceTo(p.x, p.z); player.rotation.y = Math.atan2(kid.x - p.x, kid.z - p.z);
    const mid = [(p.x + kid.x) / 2, groundY(p.x, p.z), (p.z + kid.z) / 2], two = [[mid[0] - .2 * dir, mid[1] + 1.55, mid[2] + 4.3], [mid[0] + .35 * dir, mid[1] + 1.72, mid[2]]]; cam.pos.copy(camera.position); cam.look.set(p.x, 1, p.z); cam.fov = camera.fov; cam.roll = 0; kid.face = Math.atan2(p.x - kid.x, p.z - kid.z + .55); player.rotation.y = Math.atan2(kid.x - p.x, kid.z - p.z + .55); await shot(...two, { seconds: 1.5, fov: 40 });
    // over his shoulder to her, over hers to him: whoever speaks is seen
    const near = id => { const A = id === 'minnow' ? [kid.x, kid.z] : [p.x, p.z], B = id === 'minnow' ? [p.x, p.z] : [kid.x, kid.z], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], h = groundY(...A) + (id === 'minnow' ? 1.50 : 1.62), at = V(A[0] + d[0] * 1.22, h + .06, A[1] + d[1] * 1.22 + 1.05), f = V(A[0] - at.x, 0, A[1] - at.z).normalize(), k = id === 'minnow' ? -.44 : .44; shot(at.toArray(), [A[0] + f.z * -k, h - .10, A[1] + f.x * k], { fov: 40 }); return k < 0 ? 'left' : 'right'; };
    const talkOver = async lines => { for (const l of lines) await speakAll([l], null, near(l[0])); };
    kid.mode = 'cheer'; near('minnow'); await speakAll(WORDS.won.slice(0, 1), null, 'left'); kid.mode = 'stand'; await talkOver(WORDS.won.slice(1)); await shot(...two, { fov: 44 });
    fly = { b: makeButterfly({ size: .95, glow: .55 }), pos: V(p.x - 5, 3.4, p.z + 9), goal: null, mode: 'come', a: 0, i: 0 }; scene.add(fly.b.root); fly.b.root.position.copy(fly.pos); sfx('sparkles'); kid.eyes = fly.pos; await until(() => fly.mode === 'round'); await wait(2.6); fly.mode = 'trail'; kid.eyes = player; await wait(.5);
    await talkOver(WORDS.butterfly); shot(...two, { fov: 44 });
    keep(); release(1.6); hold(false); S.hint(HINTS.follow); S.done(); kid.mode = 'wave'; const t0 = clock; tick = () => { faceTo(player.position.x, player.position.z); }; await until(() => player.position.z < 6.2 || clock - t0 > 26); S.hint(''); kid.mode = 'stand'; kid.to = [PLACES.minnow[0], PLACES.minnow[1]]; girl.play('run'); tick = null; await until(() => !kid.to); kid.mode = 'sit'; kid.face = PLACES.minnowFace; over = true;
  }
  let over = false;
  // from here on he is a real hero with a save of his own
  function keep() {
    if (!NEW.demo) for (const h of listHeroes().slice(6)) deleteHero(h.id);   // DEMO: those are heroes somebody plays; the title makes sure there is room
    G.quickHero = false; G.hero.zone = 'startIsland'; choose(G.hero, 'opening.want', draft.want || 'home'); choose(G.hero, 'opening.done', draft.cls); saveNow(); const u = new URL(travelURL('startIsland', G.hero.id), location.href); u.searchParams.delete('travel'); history.replaceState(null, '', u);
  }
  function flyTick(dt) {
    sparks?.update(dt, fly?.b.root.position, !!fly); if (!fly) return; const p = player.position, f = fly; f.a += dt * 2.6; let goal = V(0, 0, 0);
    if (f.mode === 'come') { goal.set(p.x + 1.1, p.y + 2.0, p.z); if (f.pos.distanceTo(goal) < .9) { f.mode = 'round'; } } else if (f.mode === 'round') goal.set(p.x + Math.cos(f.a) * 1.15, p.y + 1.7 + .25 * Math.sin(f.a * 1.7), p.z + Math.sin(f.a) * 1.15);
    else { const L = PLACES.trail, c = L[Math.min(f.i, L.length - 1)], ax = c[0] - p.x, az = c[1] - p.z, far = Math.hypot(ax, az) || 1, k = Math.min(1, 4.0 / far), gx = p.x + ax * k, gz = p.z + az * k;   // a few steps ahead of him, never out of the picture
      if (cam.own && cam.to) goal.set(p.x - 1.15 * (kid.x > p.x ? 1 : -1) + .2 * Math.sin(f.a * .8), p.y + 2.0 + .16 * Math.sin(f.a * 1.3), p.z - 1.1); else goal.set(gx + .35 * Math.sin(f.a * .8), groundY(gx, gz) + 1.7 + .22 * Math.sin(f.a * 1.3), gz + .35 * Math.cos(f.a * .6)); if (!cam.own && Math.hypot(p.x - c[0], p.z - c[1]) < 3.4 && f.i < L.length - 1) { f.i++; sfx('sparkles'); } if (f.i === L.length - 1 && G.boatTrip?.busy) { f.mode = 'gone'; } }
    if (f.mode === 'gone') goal.set(f.pos.x + 3, f.pos.y + 2, f.pos.z + 5);
    const way = goal.sub(f.pos), l = way.length(), v = Math.min(l * 2.4, f.mode === 'trail' && G.running ? 7.5 : 6.2); if (l > .01) { const w = Math.atan2(way.x, way.z); f.b.root.rotation.y = w + Math.PI; f.pos.addScaledVector(way, Math.min(1, v * dt / l)); }
    f.size = (f.size || 1) + ((cam.own ? .78 : 2.6) - (f.size || 1)) * (1 - Math.exp(-dt * 2)); f.b.root.scale.setScalar(f.size); f.b.root.position.copy(f.pos); f.b.root.position.y += Math.sin(f.a * 3.1) * .05; f.b.root.rotation.order = 'YXZ'; f.tilt = (f.tilt || 0) + ((cam.own ? 1.05 : .35) - (f.tilt || 0)) * (1 - Math.exp(-dt * 3)); if (cam.own) { const w = Math.atan2(camera.position.x - f.pos.x, camera.position.z - f.pos.z) + Math.PI + .18 * Math.sin(f.a * .7); let d = w - f.b.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); f.b.root.rotation.y += d; }/* its back to us, so the open wings are seen */ f.b.root.rotation.x = f.tilt; f.b.update(dt, { flap: l > .8 ? 5 : 2.6, open: .12 });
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

  // ---------- behind the loading screen: the crab, the pool picture and every effect are drawn once, so the graphics card knows them all ----------
  let warming = 0, warmT = 0, wing = null, front = null;
  function warmUp() {
    const late = performance.now() - warmT > 9000;
    if (warming === 4) { if (!late && (!crab.ready() || !heroModel.ready || !MODELS.minnow?.ready || weapons.some(w => !w.body))) return; if (!crab.ready()) { warming = 0; return; }
      crab.make(...HOPS[3]); player.visible = true; wet = true; for (const w of weapons) w.root.visible = true; wing = makeButterfly({ size: .95, glow: .55 }); scene.add(wing.root); front = V(0, 0, -5).applyQuaternion(camera.quaternion).add(camera.position); wing.root.position.copy(front); pool.on(true); pool.peek(1, 99); pool.update(.1); crab.warm(...HOPS[3]); warming = 3; return; }
    if (warming === 3) { pool.update(.1); crab.g.position.copy(front); crab.warm(front.x, front.z); sparks.update(.05, front, true); sparks.update(.05, V(front.x + 1, front.y, front.z), true); warming = 2; return; }
    if (warming === 2) { crab.bars(true); crab.sand.mark(front.x, front.z, 1, .5); warming = 1; return; }
    crab.cool(); crab.remove(); pool.on(false); pool.peek(0, 99); pool.update(.01); player.visible = START[Q.get('at')] > 3; wet = false; weedTick(); for (const w of weapons) w.root.visible = false; scene.remove(wing.root); wing.dispose?.(); wing = null; warming = 0;
  }
  // ---------- frame ----------
  function update(dt) {
    if (warming) { if (coverUp()) { warmUp(); } else { warming = 1; warmUp(); } }
    if (!running) { if (over) { kidTick(dt); pool?.update(dt); talk.update(dt); } else if (!S && G.running && G.hero && picked(G.hero, 'opening.done')) home();/* Continue on the title */ else if (S && !coverUp() && G.warm) { running = true; play().catch(err => { console.error(err); }); } return; }
    clock += dt; seaLife.quiet = !over; S.update(dt); tick?.(dt); crab?.update(dt); weedTick(); pool?.update(dt); kidTick(dt); flyTick(dt); fillTick(dt); poolPush(); talk.update(dt);
    weapons.forEach((w, i) => { const on = i === hover || i === chosen; w.lift += ((on ? 1 : 0) - w.lift) * (1 - Math.exp(-dt * 9)); w.light.material.opacity = (.12 + .06 * Math.sin(G.t * 2.4 + i) + .30 * w.lift) * (w.taken ? 0 : 1); w.light.scale.setScalar(1.7 + .5 * w.lift); if (w.body) { w.body.position.y = w.base + .40 * w.lift + (w.taken ? (w.taken += dt * 2.2) - 1 : 0); w.body.visible = !w.taken || w.taken < 2.2; } });
    const h = weapons[hover >= 0 ? hover : -1]; S.tag(''); S.names(picking ? weapons.map((w, i) => ({ text: CLASSES[w.cls].name, at: px(V(w.mid.x, w.y - .16, w.mid.z)), on: i === hover || i === chosen })) : []);
    gray += (goalGray - gray) * (1 - Math.exp(-dt * 1.3)); if (Math.abs(gray - shownGray) > .004) { shownGray = gray; canvas.style.filter = gray < .01 ? '' : `saturate(${(1 - .58 * gray).toFixed(3)}) brightness(${(1 - .20 * gray).toFixed(3)}) contrast(${(1 - .06 * gray).toFixed(3)})`; }
    for (let i = waits.length - 1; i >= 0; i--) if (waits[i][0]()) waits.splice(i, 1)[0][1]();
  }
  async function play() {
    const at = START[Q.get('at')] || 0; if (at) { S.noDark(); draft.name = 'Tester'; draft.want = 'home'; stand(); if (at > 1) wear(); } const [x, z] = PLACES.wake;
    if (at < 1) await waking(); else if (at < 2) shot(E(x, z, 1.5), [-15.5, 1.1, 14.5], { fov: 56 }); if (at < 2) await wreck(); if (at === 2) { const P = PLACES.pool; shot([P.stand[0] - 2.4, groundY(...P.stand) + 1.6, P.stand[1] + .4], [P.at[0], pool.y, P.at[1]], { fov: 54 }); }
    if (at < 3) await mirror(); else { put(...PLACES.pool.stand); shot(pool.eye, pool.aim, { fov: 60 }); } if (at < 4) await fight(); else { put(...PLACES.crab.hero, 0); cam.own = false; camera.fov = cam.base; camera.updateProjectionMatrix(); } await goodbye();
  }
  const api = { wants: wantsOpening,
    begin() {
      S = createScreen(); for (const c of CLASS_ORDER) needModel(lineOf(c).start.model); pool = createPool({ scene, renderer, groundY, player }); poolSolid(true); crab = createCrab(g); sparks = sparkTrail(scene); rack(); for (const w of weapons) w.root.visible = false; warming = 4; warmT = performance.now();
      wear(); restartRun(); hold(true); put(...PLACES.wake); player.visible = false; if (START[Q.get('at')] > 3) player.visible = true; const [x, z] = PLACES.wake; shot(E(x, z, .34), [kid.x, .6, kid.z], { fov: 46 }); },
    home, update, camera: camera_, get waiting() { return warming > 0; }, get on() { return !!S && !over; },
    get pad() { return S && !over ? { own: cam.own, picking: !!picking, chosen, clickable: !!clickable } : over && G.running && !talk.on && !NEW.demo ? { kid: [kid.x, kid.z, MINNOW.name], chat } : null; },   // CONTROLLER (js/game/pad.js)
    clickAt(ray, e) { if (S && !over) return cam.own; if (!over) return false; const s = px(headAt()); if (!s || Math.hypot(player.position.x - kid.x, player.position.z - kid.z) > 5.5 || Math.hypot(s[0] - e.clientX, s[1] - e.clientY) > innerHeight * .07 || talk.on) return false; chat(); return true; },
    kidAt: () => px(headAt()), kid, get crab() { return crab; }, get pool() { return pool; },
    state: () => ({ on: !!S && !over, clock: +clock.toFixed(2), cls: draft.cls, name: draft.name, want: draft.want, talk: talk.state, open: !!S?.open, picking: !!picking, click: clickable ? px(clickable.at[0]) : null, hint: S?.root.querySelector('.opHint.on')?.textContent || '', say: S?.root.querySelector('.opSay.on span')?.textContent || '', crab: crab?.on ? { hits: crab.hits, at: px(crab.g.position.clone().setY(1)) } : null, fly: fly ? { mode: fly.mode, i: fly.i, at: px(fly.pos) } : null, over, quick: G.quickHero }),
  };
  globalThis.tfOpening = api; return api;
}
