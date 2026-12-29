// THE SOUL FIGHT, the enemies: the barrel crabs and one big ogre with a shield. Their bodies are ones the game already has (js/models.js), their brains are made for the
// camera behind the hero: every blow is shown on the ground first, long enough to step aside, dodge or jump. Numbers: CRAB and OGRE in js/data/soulDemo.js.
// They are ordinary enemies of js/game/enemySpawn.js. `live` tells js/openCamera/fight.js in which state each one is (whose turn it is, marks at the edge of the picture).
import * as THREE from 'three';
import { outline, toonOf } from '../core.js';
import { cue } from '../boss/sculptMotion.js';
import { NEW_BOSS } from '../data/newLooks.js';
import { GIVE, STRIKE, WIND } from '../data/blows.js';
import { createMarks, inside } from '../fx/giantFx.js';
import { createTells } from '../land/foes/tells.js';
import { MODELS, needModel, spawnModel } from '../models.js';
import { DODGE as LATE } from '../data/openCombat.js';
import { COLORS, CRAB as K, GOALS, OGRE as O, ORDER, TELL, WORDS } from '../data/soulDemo.js';

const NAMES = ['barrelCrab', 'bossTroll'], turn = (a, b, m) => a + Math.max(-m, Math.min(m, Math.atan2(Math.sin(b - a), Math.cos(b - a)))), soft = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
WIND[K.type] = TELL.wind; STRIKE[K.type] = TELL.strike; GIVE.kind[K.type] = TELL.give;
const armor = { frontArmor: undefined };
export function createFoes(D) {
  const { game, scene, st, P, bits, enemies } = D, { sfx, player } = game, live = new Map(), crabs = [], ogres = [], shoves = []; let made = false, bow = null;
  const marks = createMarks(scene, COLORS.warn), heavy = createMarks(scene, COLORS.warn);          // two lists: js/land/foes/tells.js puts a flash on the ogre's brow for the second one
  const tells = createTells({ scene, P, marks, enemies, sfx, bits, eye: D.eye }); tells.walls.mesh.renderOrder = ORDER.walls;
  const mark = (list, m) => { const it = list.add(m); it.mesh.renderOrder = ORDER.marks; return it; };

  // ---------- the crab: his own clips, laid out by the state he is in ----------
  function crabBody() {
    const m = spawnModel('barrelCrab'), root = new THREE.Group(), man = new THREE.Group(), clips = { idle: m.acts.idle, walk: m.acts.walking, run: m.acts.running, attack: m.acts.attack }; m.body.scale.multiplyScalar(K.scale); man.add(m.body); root.add(man); m.mixer.stopAllAction();
    const w = {}; for (const k in clips) { clips[k].reset().play(); clips[k].setEffectiveWeight(k === 'idle' ? 1 : 0); w[k] = k === 'idle' ? 1 : 0; } const long = clips.attack.getClip().duration, HIT = .55; clips.attack.setEffectiveTimeScale(0);
    const own = { root, man, used: false, pose(f, dt) {
      man.rotation.set(0, 0, 0); man.position.set(0, 0, 0); const want = f.state === 'wind' || f.state === 'hit' ? 'attack' : f.state === 'dash' ? 'run' : f.state === 'walk' && f.v > .05 ? 'walk' : 'idle'; for (const k in clips) { w[k] += ((k === want ? 1 : 0) - w[k]) * Math.min(1, dt * 12); clips[k].setEffectiveWeight(w[k]); }
      if (f.state === 'wind') clips.attack.time = HIT * soft(f.k) * .92; else if (f.state === 'hit') clips.attack.time = Math.min(long - .01, HIT * .92 + f.t * 1.5); clips.walk.setEffectiveTimeScale(.6 + f.v); clips.run.setEffectiveTimeScale(1.6); m.mixer.update(dt); if (f.state === 'coil') man.position.y = -.10 * soft(f.k); if (f.e.stun > .3) man.rotation.z = .12 * Math.sin(D.clock * 11);
      if (f.toss) { const q = f.toss, k = Math.min(1, (q.t += dt) / q.long); man.position.y = 4 * q.high * k * (1 - k); man.rotation.x = -q.high * .75 * Math.sin(k * 3.1416); if (k >= 1) f.toss = null; }
      if (f.shake > 0) { f.shake -= D.real; man.position.x = .09 * (Math.floor(f.shake * 60) % 2 ? 1 : -1); }
    } };
    return { own, mdl: { body: root, own, acts: {}, mixer: { update() {}, stopAllAction() {} }, play: (e, dt) => { dt *= D.slow; const f = rec(e); f.t += dt; f.k = Math.min(1, f.t / f.long); f.v += ((e.mv && !(e.stun > 0) ? 1 : 0) - f.v) * Math.min(1, dt * 9); own.pose(f, dt); tells.body(f, dt); } } };
  }
  // ---------- the ogre: the Frost Troll's body in summer colors, with a round shield on his left arm ----------
  function planks(cracks) {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), wood = ['#8a5a34', '#9c6a3c', '#7d4f2e', '#a4723f', '#8f5f38', '#80522f']; for (let i = 0; i < 6; i++) { g.fillStyle = wood[i]; g.fillRect(i * 86, 0, 86, 512); g.fillStyle = '#3a2216'; g.fillRect(i * 86 - 3, 0, 6, 512); g.globalAlpha = .22; g.fillStyle = '#3a2216'; for (let k = 0; k < 9; k++) g.fillRect(i * 86 + 12 + (k * 31 + i * 17) % 60, (k * 97 + i * 53) % 512, 4, 60 + (k * 29) % 90); g.globalAlpha = 1; }
    g.strokeStyle = '#4d6f86'; g.lineWidth = 34; g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke(); g.strokeStyle = '#86aabd'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 246); g.lineTo(512, 246); g.stroke();
    const from = [[300, 210], [205, 300], [280, 330]]; for (let q = 0; q < cracks; q++) for (let i = 0; i < 5; i++) { const pts = [from[q]]; let a = i * 1.26 + q * .7; for (let k = 0; k < 5; k++) { a += ((k * 7 + i * 3 + q) % 5 - 2) * .22; const l = pts.at(-1); pts.push([l[0] + Math.cos(a) * 44, l[1] + Math.sin(a) * 44]); } for (const [col, w] of [['#1c0f0a', 15], ['#ffcf6a', 5]]) { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], j) => g[j ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function shieldBody() {
    const maps = [0, 1, 2].map(planks), g = new THREE.Group(), paint = toonOf(new THREE.MeshStandardMaterial({ map: maps[0], roughness: .8 })), iron = toonOf(new THREE.MeshStandardMaterial({ color: '#5d8197', metalness: .5, roughness: .45 }));
    const wood = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, .14, 30).rotateX(Math.PI / 2), paint), rim = new THREE.Mesh(new THREE.TorusGeometry(1.3, .11, 8, 34), iron), boss = new THREE.Mesh(new THREE.SphereGeometry(.34, 16, 10).scale(1, 1, .7).translate(0, 0, .1), iron); g.add(wood, rim, boss); for (const m of [wood, rim, boss]) { m.castShadow = true; m.frustumCulled = false; } outline(g, .035);
    return { g, show(n) { paint.map = maps[Math.min(2, n)]; } };
  }
  function ogreBody() {
    const m = spawnModel('bossTroll'), skins = new Map(); m.body.traverse(o => { if (!o.isMesh || o.userData.ol || !o.material.color || o.material.isShaderMaterial) return; if (!skins.has(o.material)) { const c = o.material.clone(); c.onBeforeCompile = o.material.onBeforeCompile; c.customProgramCacheKey = o.material.customProgramCacheKey; c.color.set(O.skin); skins.set(o.material, c); } o.material = skins.get(o.material); });
    m.body.scale.multiplyScalar(O.scale); const s = shieldBody(); m.body.add(s.g); s.g.scale.setScalar(1 / O.scale); const own = { root: m.body, shield: s, hand: m.body.getObjectByName('handL'), used: false }; m.own = own; return { own, mdl: m };
  }
  const get = (list, make) => { let b = list.find(q => !q.own.used); if (!b) list.push(b = make()); b.own.used = true; b.own.root.visible = true; return b.mdl; };

  function rec(e) { let f = live.get(e); if (!f) { f = { e, kind: e.type, B: e.mdl.own, state: 'walk', t: 0, k: 0, long: 1, v: 0, cd: .6 + Math.random() * 1.1, face: e.g.rotation.y, a: {}, big: 1, marks: [] }; live.set(e, f); } return f; }
  const drop = f => { for (const m of f.marks) if (!m.gone) m.stop(); f.marks.length = 0; };
  function go(f, state, long = 1, a = {}) { f.state = state; f.t = 0; f.k = 0; f.long = long; f.a = a; }
  const far = (x, z) => Math.hypot(P.x - x, P.z - z), airborne = () => !!game.G.open?.jump.air && game.G.open.jump.y > .35 || !!D.hero?.air;
  // whom he goes for: the hero or one of the souls (GOALS). Asked again after every blow, and when that one lies down or leaves the fight
  const HERO = { get x() { return P.x; }, get z() { return P.z; }, hero: true };
  function goal(f, p) {
    if (f.goal && (f.goal.hero || D.souls.fair(f.goal))) return f.goal; const L = D.souls.list.filter(s => D.souls.fair(s)).map(s => [s, GOALS[f.kind] * Math.min(1, GOALS.near / Math.max(1, Math.hypot(s.x - p.x, s.z - p.z)))]); let r = Math.random() * L.reduce((n, q) => n + q[1], 1); f.goal = HERO; for (const [s, w] of L) if ((r -= w) < 0) { f.goal = s; break; } return f.goal;
  }
  const dodge = { t: -9, x: 0, z: 0, was: null };
  // one blow that lands: on the hero if he stands in it with both feet, and on the souls
  function blow(f, m, share, push = 0) {
    D.souls.struck((x, z) => inside(m, x, z, .1), share, f.kind === O.type); if (st.dead || airborne()) return false; if (!inside(m, P.x, P.z, .15)) { if (D.clock - dodge.t < LATE.late + .04 && inside(m, dodge.x, dodge.z, .15)) game.G.open?.fight.nearMiss(); return false; }          // he stood in it and slipped out in the last moment: that is a well-timed dodge too
    const open = !st.dodge && !(st.invuln > 0); if (open) share = D.souls.guard(share); game.hurtPlayer(Math.max(1, Math.round(st.maxHp * share)), f.e);
    if (open && push) { const a = m.shape === 'lane' ? m.face : Math.atan2(P.x - m.x, P.z - m.z); shoves.push({ x: Math.sin(a) * push / .26, z: Math.cos(a) * push / .26, t: .26 }); } return open;
  }
  function step(f, p, x, z, v, dt) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < .1) return false; const k = Math.min(1, v * dt / d); p.x += dx * k; p.z += dz * k; return true; }

  // ---------- what a crab thinks ----------
  function think(e, p, dt) {
    dt *= D.slow; const f = rec(e), T = goal(f, p), d = Math.hypot(T.x - p.x, T.z - p.z), to = Math.atan2(T.x - p.x, T.z - p.z); f.cd -= dt; e.face = f.face; if (D.over) { if (f.state !== 'walk') { drop(f); go(f, 'walk'); } return false; }
    if (e.stun > 0) { if (f.state === 'wind' || f.state === 'coil') { drop(f); go(f, 'walk'); f.cd = Math.max(f.cd, .9); tells.broken(f); } return false; }
    if (f.state === 'wind') { if (f.t >= f.long) { blow(f, f.a.m, K.hurts, 1.1); sfx('clawSnap', { volume: .5 }); drop(f); go(f, 'hit', .4); } return false; }
    if (f.state === 'hit') { if (f.t >= f.long) { go(f, 'walk'); f.goal = null; f.cd = K.pinch.after * (.8 + Math.random() * .5); } return false; }
    if (f.state === 'coil') { if (f.t >= f.long) { go(f, 'dash', K.dash.run, { ...f.a, x: p.x, z: p.z }); sfx('dodge', { volume: .4 }); } return false; }
    if (f.state === 'dash') { const k = Math.min(1, f.t / f.long), s = K.dash.len * .9 * (1 - (1 - k) ** 2); p.x = f.a.x + Math.sin(f.face) * s; p.z = f.a.z + Math.cos(f.face) * s; if (!f.a.did && far(p.x, p.z) < 1.35) { f.a.did = true; blow(f, { shape: 'circle', x: p.x, z: p.z, r: 1.4 }, K.hurts * K.dash.share, 1.8); } D.souls.struck((x, z) => !f.a.soul && Math.hypot(x - p.x, z - p.z) < 1.1 && (f.a.soul = true), K.hurts * K.dash.share, false); if (k >= 1) { drop(f); go(f, 'walk'); f.goal = null; f.cd = K.dash.after; } return true; }
    f.face = turn(f.face, to, dt * 6); e.face = f.face;
    if (f.cd <= 0) {
      if (d < K.pinch.from) { f.face = to; go(f, 'wind', K.pinch.wind); f.a.m = mark(marks, { shape: 'cone', x: p.x, z: p.z, r: K.pinch.r, half: K.pinch.half, face: to, wind: K.pinch.wind }); f.marks.push(f.a.m); return false; }
      if (d > K.dash.from[0] && d < K.dash.from[1] && Math.random() < K.dash.odds * dt * 3) { f.face = to; go(f, 'coil', K.dash.wind); f.marks.push(mark(marks, { shape: 'lane', x: p.x, z: p.z, len: K.dash.len, width: K.dash.width, face: to, wind: K.dash.wind })); return false; }
    }
    const want = f.cd > .5 ? 3.0 : K.pinch.from - .4; // they come from three sides, as he sees it: one ahead, one left, one right (never from behind the camera, that couldn't be read). Each walks around to its own
    const s0 = game.G.open?.ahead() || { x: 0, z: -1 }, mine = Math.atan2(s0.x, s0.z) + (f.side || 0), now = Math.atan2(p.x - T.x, p.z - T.z), off = Math.atan2(Math.sin(mine - now), Math.cos(mine - now));
    if (d > want || Math.abs(off) > .5 && f.cd > .5) { const a = now + Math.max(-.7, Math.min(.7, off)), r = Math.max(want - .15, Math.min(d, want + Math.abs(off) * 1.6)); return step(f, p, T.x + Math.sin(a) * r, T.z + Math.cos(a) * r, K.speed * (Math.abs(off) > .5 ? 1.25 : 1), dt); }
    if (d < want - .9 && f.cd > .5) { step(f, p, p.x * 2 - T.x, p.z * 2 - T.z, K.speed * .6, dt); return true; } const s = (e.ph % 2 < 1 ? 1 : -1); return step(f, p, p.x + Math.cos(to) * s, p.z - Math.sin(to) * s, K.speed * .4, dt);
  }
  // ---------- what the ogre thinks. One blow after the other, never twice the same more than once ----------
  function ogre(e, p, dt) {
    dt *= D.slow; const f = rec(e), T = goal(f, p), d = Math.hypot(T.x - p.x, T.z - p.z), to = Math.atan2(T.x - p.x, T.z - p.z), mad = e.hp < e.max * O.angry; f.t += dt; f.k = Math.min(1, f.t / f.long); if (!(e.stun > 0)) f.cd -= dt; e.face = f.face; if (D.over) { if (f.state !== 'walk') { drop(f); go(f, 'walk'); } return false; }
    if (!f.up && !(e.stun > 0) && (f.lost -= dt) <= 0 && f.state === 'walk') { go(f, 'rise', O.shield.rise); cue(e, 'roar', .6); sfx('roar', { volume: .4 }); }
    if (e.stun > 0) { if (f.state !== 'spent') { drop(f); go(f, 'spent', 1); e.cue = null; } return false; }
    const A = O[f.state], mine = f.a.m;
    switch (f.state) {
      case 'enter': if (f.t >= f.long) { go(f, 'walk'); f.cd = .5; } f.face = turn(f.face, to, dt * 3); return false;
      case 'rise': if (f.t >= f.long * .5 && !f.up) { f.up = true; f.hits = 0; f.B.shield.show(0); f.grown = 0; game.toast(WORDS.again); } if (f.t >= f.long) { go(f, 'walk'); f.cd = .4; } return false;
      case 'smash': case 'sweep': case 'ring': if (f.t < A.wind) return false;
        if (!f.a.did) { f.a.did = true; blow(f, mine, O.hurts[f.state], f.state === 'sweep' ? 2.4 : 1.6); sfx(f.state === 'sweep' ? 'cleave' : 'slam', { volume: .75 }); game.G.shake = Math.max(game.G.shake, f.state === 'sweep' ? .10 : .22); bits.spray('dust', mine.x, .3, mine.z, 12, ['#f0dfd6', '#c9b1cf'], { speed: 4, up: 1.6, size: .7, life: .6, pull: 1, spread: f.state === 'ring' ? 4 : 1.4 }); drop(f); }
        if (f.t >= A.wind + A.after) { go(f, 'walk'); rest(f, mad); } return false;
      case 'charge': if (f.t < A.wind) return false; { const k = Math.min(1, (f.t - A.wind) / A.run), s = (A.len - 1.6) * soft(k); if (!f.a.from) { f.a.from = [p.x, p.z]; sfx('giantStep', { volume: .8 }); } p.x = f.a.from[0] + Math.sin(f.face) * s; p.z = f.a.from[1] + Math.cos(f.face) * s; const here = { shape: 'circle', x: p.x + Math.sin(f.face) * .7, z: p.z + Math.cos(f.face) * .7, r: 1.75 }; if (k < 1) { if (!f.a.did && inside(here, P.x, P.z, .15)) { f.a.did = blow(f, { ...here, shape: 'lane', x: p.x - Math.sin(f.face) * 2, z: p.z - Math.cos(f.face) * 2, len: 6, width: A.width, face: f.face }, O.hurts.charge, 3.2) || st.dodge != null; } else if (!f.a.soul) D.souls.struck((x, z) => inside(here, x, z, 0) && (f.a.soul = true), O.hurts.charge, true); game.G.shake = Math.max(game.G.shake, .07); return true; } drop(f); if (f.t >= A.wind + A.run + A.after) { go(f, 'walk'); rest(f, mad); } return false; }
      case 'spent': go(f, 'walk'); f.cd = .5; return false;
    }
    f.face = turn(f.face, to, dt * O.turn); e.face = f.face;
    if (f.cd <= 0) {
      const can = []; if (d < O.smash.reach + 1.6) can.push('smash'); if (d < O.sweep.r - .4) can.push('sweep'); if (d > O.charge.from) can.push('charge', 'charge'); if (mad && d < O.ring.r) can.push('ring', 'ring'); const L = can.filter(k => k !== f.last || can.every(q => q === k)), pick = L[Math.floor(Math.random() * L.length)];
      if (pick) { const S = O[pick], x = p.x, z = p.z; f.last = pick; f.face = e.face = to; go(f, pick, S.wind);
        if (pick === 'smash') { const r = Math.min(d, O.smash.reach); f.a.m = mark(heavy, { shape: 'circle', x: x + Math.sin(to) * r, z: z + Math.cos(to) * r, r: S.r, wind: S.wind, share: 1 }); cue(e, 'W', S.wind); }
        if (pick === 'sweep') { f.a.m = mark(heavy, { shape: 'cone', x, z, r: S.r, half: S.half, face: to, wind: S.wind, share: 1 }); cue(e, 'melee', S.wind); }
        if (pick === 'charge') { f.a.m = mark(heavy, { shape: 'lane', x, z, len: S.len, width: S.width, face: to, wind: S.wind, stay: S.run, share: 1 }); cue(e, 'charge', S.wind); }
        if (pick === 'ring') { f.a.m = mark(heavy, { shape: 'ring', x, z, inner: S.inner, r: S.r, wind: S.wind, share: 1 }); cue(e, 'E', S.wind); } f.marks.push(f.a.m); return false; }
    }
    // he never waits between the camera and the hero: he walks around to a side, so nobody has to look through him
    { const c = D.eye.position, ex = c.x - P.x, ez = c.z - P.z, l = Math.hypot(ex, ez), x = p.x - P.x, z = p.z - P.z, t = (x * ex + z * ez) / (l || 1), s = (x * ez - z * ex) / (l || 1); if (l > 1.5 && t > -.5 && t < l + 3 && Math.abs(s) < O.lane) { const w = s < 0 ? -1 : 1; if (step(f, p, p.x + ez / l * w * 2, p.z - ex / l * w * 2, O.aside, dt)) return true; } }
    return d > O.smash.reach - .5 ? step(f, p, T.x, T.z, O.speed * (mad ? 1.2 : 1), dt) : false;
  }
  const rest = (f, mad) => { f.goal = null; f.cd = (O.pause[0] + Math.random() * (O.pause[1] - O.pause[0])) * (mad ? .7 : 1); };
  const theOgre = () => { for (const f of live.values()) if (f.kind === O.type && !f.e.dying) return f; return null; };
  function crack(f, all) {
    if (!f.up) return; f.hits = all ? O.shield.cracks : f.hits + 1; const s = f.B.shield.g.getWorldPosition(new THREE.Vector3()), broken = f.hits >= O.shield.cracks; bits.spray('chip', s.x, s.y, s.z, broken ? 22 : 8, ['#8a5a34', '#a4723f', '#5d8197'], { speed: broken ? 5 : 3, up: 4, size: broken ? .34 : .18, life: broken ? 1.1 : .7, spread: .8 }); sfx(broken ? 'shatter' : 'crack', { volume: .8 });
    if (broken) { f.up = false; armor.frontArmor = undefined; f.lost = O.shield.back; f.e.stun = Math.max(f.e.stun, O.shield.dizzy); f.e.cue = null; game.num(WORDS.broken, f.e.g.position, 'big'); game.G.shake = Math.max(game.G.shake, .2); } else { f.B.shield.show(f.hits); game.num(WORDS.cracked, f.e.g.position, 'big'); }
  }

  // ---------- making them, and what happens when they fall ----------
  let crabsMade = 0;
  function crab(x, z) {
    const hp = K.health * st.dmg; game.makeEnemy(K.type, x, z, { name: K.name, hp, dmg: 1, spd: [K.speed, K.speed], reach: 2, atkCd: 9, xp: 0, size: K.size, tall: K.tall, kbMul: K.kbMul, rig: 'puppet', puppet: true, ownMoves: true, soulOf: 'crab', yields: fell });
    const e = enemies.at(-1); e.face = e.g.rotation.y = Math.atan2(P.x - x, P.z - z); e.counted = e.hp; rec(e).face = e.face; rec(e).side = K.sides[crabsMade++ % K.sides.length]; return e;
  }
  function boss(x, z) {
    const look = NEW_BOSS.iceTroll, hp = O.health * st.dmg; game.makeEnemy(O.type, x, z, { ...look, name: O.name, hp, dmg: 1, spd: [O.speed, O.speed], reach: 3, atkCd: 9, xp: 0, size: O.size, tall: O.tall, kbMul: .12, giant: true, puppet: true, steady: true, soulOf: 'iceTroll', yields: fell, get frontArmor() { return armor.frontArmor; } });
    const e = enemies.at(-1), f = rec(e); e.warns = true; e.face = f.face = e.g.rotation.y = Math.atan2(P.x - x, P.z - z); e.counted = e.hp; e.ocBar = { w: .0001, h: .0001 }; f.up = true; f.hits = 0; f.lost = 0; f.grown = 1; f.B.shield.show(0); e.valeThink = (p, dt) => ogre(e, p, dt); go(f, 'enter', 1.7); cue(e, 'roar', .9); sfx('roar', { volume: .8 }); return e;
  }
  // nobody drops gold, eggs or experience here: killEnemy (js/game/combat.js) asks this first
  function fell(e) {
    if (e.dying || e.dead) return true; const f = rec(e), p = e.g.position; drop(f); if (!D.powers.hitting) D.powers.tally.hero += Math.max(0, e.counted); e.counted = e.hp = e.lit = 0;
    if (e.def.giant) { e.dying = true; e.away = 1; bow = { f, t: 0 }; f.B.shield.g.visible = false; sfx('bossFall'); } else { e.dead = .001; sfx('poof'); game.poof(p.x, p.z, 1); } D.fell(e); return true;
  }
  function falling(dt) { const g = bow.f.e.g, t = bow.t += dt; bow.f.B.root.userData.t = t; const k = Math.min(1, t / .95), a = k * k * (1 + .06 * Math.sin(Math.min(1, Math.max(0, t - .95) / .4) * 9)); g.rotation.order = 'YXZ'; g.rotation.x = -1.42 * a; if (k >= 1 && !bow.thud) { bow.thud = true; sfx('giantStep', { volume: 1 }); game.G.shake = Math.max(game.G.shake, .3); bits.spray('dust', g.position.x, .3, g.position.z, 22, ['#f0dfd6', '#c9b1cf'], { speed: 5, up: 2, size: .9, life: .8, pull: 1, spread: 2 }); } const s = 1 - soft((t - 2.6) / .7); g.scale.setScalar(Math.max(.01, s)); if (s <= .01) { const i = enemies.indexOf(bow.f.e); if (i >= 0) enemies.splice(i, 1); scene.remove(g); g.rotation.x = 0; free(bow.f); bow = null; } }
  function free(f) { live.delete(f.e); f.B.used = false; f.B.root.removeFromParent(); f.B.root.visible = true; }

  const V = new THREE.Vector3();
  function hold(f, dt) {          // the shield goes with his hand, and looks where he looks
    const s = f.B.shield.g, e = f.e; const B = f.B.root; f.B.stands ??= B.position.x; f.shake = Math.max(0, (f.shake || 0) - D.real); B.position.x = f.B.stands + (f.shake > 0 ? .10 * (Math.floor(f.shake * 60) % 2 ? 1 : -1) : 0); f.grown = Math.min(1, (f.grown ?? 1) + dt * 3.2); s.visible = !!f.up && !e.dying; if (!s.visible) return; f.B.hand.getWorldPosition(V); f.B.root.worldToLocal(V); const k = soft(f.grown); s.position.set(V.x * .92, Math.min(2.5, Math.max(1.4, V.y + .2)), V.z + .55); s.quaternion.identity(); s.rotation.y = .22; s.scale.setScalar(k * O.shield.wide / O.scale);
  }
  for (const k of NAMES) needModel(k);
  return {
    live, marks, heavy, body: type => type === K.type ? get(crabs, crabBody) : get(ogres, ogreBody), think, crab, boss, crack, theOgre,
    ready: () => NAMES.every(k => MODELS[k].ready || MODELS[k].failed),
    // all bodies are built behind the loading screen
    build() { if (made || !NAMES.every(k => MODELS[k].ready)) return []; made = true; while (crabs.length < 5) crabs.push(crabBody()); if (!ogres.length) ogres.push(ogreBody()); return [...crabs.slice(0, 1).map(q => q.own.root), ogres[0].own.root]; },
    pace: () => 1, winds: e => { const f = live.get(e); return !!f && (f.state === 'wind' || f.state === 'coil' || !!O[f.state]?.wind && f.t < O[f.state].wind); },
    // a heavy blow of his: small ones fly up and tumble, the ogre only rattles
    toss(e, high, long) { const f = live.get(e); if (!f || e.dead || e.dying) return; f.shake = .11; if (f.kind === K.type) f.toss = { t: 0, high, long }; },
    get winding() { return marks.live.length + heavy.live.length > 0; }, armored: e => !!live.get(e)?.up, breakShield(e) { const f = live.get(e); if (f?.kind === O.type) crack(f, true); }, dizzy(e, s) { if (!e.dead && !e.dying) { e.stun = Math.max(e.stun, s); const f = live.get(e); if (f) { drop(f); e.cue = null; } } },
    update(dt) {
      if (st.dodge && st.dodge !== dodge.was) { dodge.t = D.clock; dodge.x = P.x; dodge.z = P.z; } dodge.was = st.dodge; dt *= D.slow;
      for (const [e, f] of live) { if (e.dying) continue; if (e.dead > .24 || !enemies.includes(e)) { free(f); continue; } if (f.kind === O.type) { hold(f, dt); armor.frontArmor = f.up && !(e.stun > 0) ? O.shield.takes : undefined; } if (!e.dead && e.hp < e.counted - .01) { D.powers.tally.hero += e.counted - e.hp; e.counted = e.hp; } }
      if (bow) falling(dt); for (let i = shoves.length - 1; i >= 0; i--) { const s = shoves[i]; if (!st.dead && !st.dodge) game.stepHero(P, P.x + s.x * dt, P.z + s.z * dt); if ((s.t -= dt) <= 0) shoves.splice(i, 1); }
      marks.update(dt); heavy.update(dt); tells.update(dt);
    },
    clear() { for (const f of [...live.values()]) { drop(f); f.e.g.rotation.x = 0; scene.remove(f.e.g); free(f); } bow = null; shoves.length = 0; marks.clear(); heavy.clear(); tells.clear(); armor.frontArmor = undefined; },
  };
}
