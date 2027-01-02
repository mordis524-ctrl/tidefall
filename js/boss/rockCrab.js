// THE BIG ROCK CRAB (switch `rockCrab`, docs/ROCKCRAB.md): the boulder beside the raft. His brain, his warnings and what flies off him. Numbers, colors: js/data/rockCrab.js. Body: js/land/foes/valeBodies.js.
// In one sentence: the boulder one has walked past for days, and one only really hurts him in the crack on his back, while his own claw holds him in the sand.
//   rock   he sleeps · rise   he stands up · wait, go   · slam   claw down, stuck · snap   small claw, quick · rushWind, rush, rushEnd   sideways to his own right · dizzy   the rush met nobody, or he burst open
//   fold, folded, unfold   a rock: blows bounce off, then he bursts open · crack   a stone breaks off · roar · reel, off   the end: he walks away through the raft
// He is a creature of js/land/foes/foes.js like the small ones, so aiming, lock on and hits find him by themselves. `valeThink` marks him as a giant for the rest of the game.
// The director (js/evershore/crabFight/index.js) listens: big.on = { stuck(), folded(), phase(n), beaten(), down(), gone() }
import * as THREE from 'three';
import { toonOf } from '../core.js';
import { createMarks, inside } from '../fx/giantFx.js';
import { BIG as N, BIG_LOOK as L } from '../data/rockCrab.js';

const S = Math.sin, C = Math.cos, PI = Math.PI, aim = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), off = (a, b) => Math.atan2(S(b - a), C(b - a)), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const big = { on: {}, stand: () => true, f: null, marks: null };          // stand(x, z) = may he be here? The director knows the beach
let lumps = null;

// ---------- what is made once, behind the loading screen ----------
function prepare(W) {
  if (big.marks) return; big.marks = createMarks(W.scene, { ...L.marks, sign: L.sign });
  const mat = toonOf(new THREE.MeshStandardMaterial({ color: L.lump, flatShading: true }));
  lumps = [1, .8].map((k, n) => { const g = new THREE.IcosahedronGeometry(.85 * k, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = 1 + .22 * S(p.getX(i) * 5 + n) * C(p.getZ(i) * 4 + n * 2); p.setXYZ(i, p.getX(i) * q * 1.15, p.getY(i) * q * .8, p.getZ(i) * q); } g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.userData.painted = true; m.position.y = -60; W.scene.add(m); return { m, v: null }; });
}
// the light that comes out of his crack: soft, in the air just outside it
let haze = null;
function shineSprite() {
  haze ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 2, 64, 64, 63); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haze, color: L.crack, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending })); s.renderOrder = 6; s.userData.painted = s.userData.noOutline = true; return s;
}
export const bigWarm = W => { prepare(W); const m = big.marks.add({ shape: 'circle', x: W.P.x, z: W.P.z, r: 1, wind: .05 }), copy = m.mesh.clone(); copy.position.y = -40; m.stop(); const light = shineSprite(); light.position.y = -40; return [copy, light, ...lumps.map(l => l.m)]; };
export function bigClear() { big.marks?.clear(); big.f = null; for (const l of lumps || []) { l.v = null; l.m.position.set(0, -60, 0); } }

const bone = (f, n) => f.bones[n] ??= f.B.man.getObjectByName(n), V = new THREE.Vector3();
const hero = W => W.P, life = (W, share) => Math.max(1, Math.round(W.st.maxHp * share));
function hurt(f, W, share, push, way, jumps) {          // jumps = a jump clears it
  const st = W.st; if (st.dead || jumps && st.jump) return false; const open = !st.dodge && !(st.invuln > 0); W.I.hurtPlayer(life(W, share), f.e); if (open && push) W.shove(way ?? aim(f.e.g.position, hero(W)), push); return open;
}
const mark = (f, W, m) => { f.hit = big.marks.add({ ...m, wind: m.wind }); f.ticked = false; return f.hit; };
const move = (m, x, z, face) => { m.x = x; m.z = z; if (face !== undefined) m.face = face; const long = m.shape === 'lane', a = m.face || 0; m.mesh.position.x = x + (long ? S(a) * m.len / 2 : 0); m.mesh.position.z = z + (long ? C(a) * m.len / 2 : 0); if (m.shape !== 'circle') m.mesh.rotation.y = a; };
const quick = f => N.slam.quick[f.phase - 1];

// how far he can run that way before the beach ends
function free(P, way, most) { let l = 1; while (l < most && big.stand(P.x + S(way) * l, P.z + C(way) * l)) l += .5; return Math.max(3, l); }

// ---------- a stone breaks off ----------
function breakOff(f, W) {
  const n = f.stones++, b = bone(f, n ? 'chunk2' : 'chunk1'); if (!b || !lumps[n]) return; b.getWorldPosition(V); b.scale.setScalar(.001); const l = lumps[n], a = f.face + PI + (n ? -.7 : .6); l.m.position.copy(V); l.v = [S(a) * 4.2, 6.2, C(a) * 4.2, 3]; l.y = .3;
  W.bits.spray('chip', V.x, V.y, V.z, 18, L.stone, { speed: 5, up: 5, size: .34, life: 1.3, spread: .8 }); W.bits.spray('dust', V.x, V.y, V.z, 10, L.stone, { speed: 3, up: 1.5, size: 1.1, life: .8, pull: .4, spread: .7 }); W.bits.spray('wisp', V.x, V.y, V.z, 10, [L.crack, L.crackHot], { speed: 2.6, up: 2.4, size: .2, life: 1, pull: 1 });
  W.sfx('crabHurt|slam'); W.shake(.6);
}
function fly(dt, W) { for (const l of lumps || []) if (l.v) { const p = l.m.position, v = l.v; v[1] -= 16 * dt; p.x += v[0] * dt; p.y += v[1] * dt; p.z += v[2] * dt; l.m.rotation.x += v[3] * dt * 1.6; l.m.rotation.z += v[3] * dt; if (p.y < l.y && v[1] < 0) { p.y = l.y; if (v[1] < -2.5) { v[1] *= -.3; v[0] *= .5; v[2] *= .5; v[3] *= .5; W.sfx('crabThud|slam', { volume: .5, pitch: 1.5 }); W.bits.spray('dust', p.x, .2, p.z, 7, L.sand, { speed: 2.4, up: 1.6, size: .7, life: .6, pull: .8 }); } else l.v = null; } } }

// ---------- from where a blow counts ----------
const ALL = new Set(['dizzy', 'crack']);
const stuck = f => f.state === 'slam' && f.k > N.slam.from && f.k < N.slam.to;
const shut = f => f.state === 'fold' && f.t > .35 || f.state === 'folded' || f.state === 'unfold' && f.t < N.fold.burst;
function guard(f, W) {
  const e = f.e, p = e.g.position, h = hero(W), d = Math.hypot(h.x - p.x, h.z - p.z) || 1, fwd = (S(f.face) * (h.x - p.x) + C(f.face) * (h.z - p.z)) / d, all = ALL.has(f.state) || f.state === 'rushEnd' && f.missed, behind = fwd < -N.behind && (stuck(f) || all);
  f.open = all || stuck(f) ? 1 : 0; f.behind = fwd < -N.behind; e.def.frontArmor = all ? undefined : N.front; e.exposed = behind || all ? .12 : 0; e.exposedMul = behind ? N.open.behind[f.phase - 1] : N.open.all;
  e.proof = f.over || f.state === 'rock' || f.state === 'rise' ? () => '' : shut(f) ? () => { f.rang = true; return 'Blocked'; } : null;
  if (f.rang) { f.rang = false; W.sfx('blockNew|block', { pitch: .7 }); V.copy(h).lerp(p, .45); W.bits.spray('chip', V.x, 1.1, V.z, 4, L.stone, { speed: 2.6, up: 2.4, size: .14, life: .5 }); }
}

// ---------- the next move ----------
function next(f, P, T, d, W) {
  const list = N.turns[f.phase - 1]; let m = list[f.turn % list.length]; if (d > N.far && m !== 'fold') m = 'rush'; else { if ((m === 'slam' || m === 'snap') && d > N.near + 1.2) return false; f.turn++; }
  f.missed = false; if (m === 'slam') W.go(f, 'slam'); else if (m === 'snap') W.go(f, 'snap'); else if (m === 'rush') W.go(f, 'rushWind'); else W.go(f, 'fold'); return true;
}
const rest = (f, W, s = N.rest[f.phase - 1]) => { f.cd = s; W.go(f, 'wait'); };

const think = (f, P, dt, T, d, W) => {
  const e = f.e, k = f.k, turn = (to, rate) => { f.face = W.turn(f.face, to, rate * dt); }; e.stun = 0; e.kb.set(0, 0, 0); e.flinch = 0; guard(f, W); fly(dt, W); big.marks.update(dt); if (f.hit && !f.ticked && !f.hit.gone && f.hit.wind - f.hit.age < .27) { f.ticked = true; W.sfx('cardTick', { volume: .5, pitch: 1.2 }); }
  // a stone breaks off as soon as nothing else holds him
  if (!f.over && f.phase <= N.phases.length && e.hp <= e.max * N.phases[f.phase - 1] && !['rush', 'fold', 'folded', 'unfold', 'rise', 'crack'].includes(f.state)) { f.phase++; f.turn = 0; f.hit?.stop?.(); W.go(f, 'crack'); big.on.phase?.(f.phase); return false; }
  switch (f.state) {
    case 'rock': return false;
    case 'rise': if (!f.roared && f.t > N.roarAt) { f.roared = true; W.sfx('crabRoar', { big: true }); W.shake(.7); W.bits.spray('dust', P.x, .3, P.z, 20, L.sand, { speed: 7, up: 1.2, size: 1.2, life: .9, pull: .5, spread: 2.6 }); } if (f.t > f.long) rest(f, W, .7); return false;
    case 'wait': case 'go': {
      if (f.cd < 0 && Math.abs(off(f.face, aim(P, T))) < .5 && next(f, P, T, d, W)) return false; const a = off(f.face, aim(P, T)); turn(aim(P, T), N.turn * (Math.abs(a) > 1.2 ? 1.35 : 1));
      if (d > N.near) { const x = P.x + S(f.face) * N.pace * dt, z = P.z + C(f.face) * N.pace * dt; if (Math.abs(a) < .9 && big.stand(x, z)) { P.x = x; P.z = z; if (f.state !== 'go') W.go(f, 'go'); return true; } if (f.cd < -1.6) { f.turn++; f.missed = false; W.go(f, 'rushWind'); return false; } }
      if (f.state === 'go' && Math.abs(a) < .12) W.go(f, 'wait'); else if (f.state === 'wait' && Math.abs(a) > .35) W.go(f, 'go'); return false; }
    case 'slam': {
      const M = N.slam, h = M.hit; if (k < h * .62) { turn(aim(P, T), N.turn * .8); move(f.hit, P.x + S(f.face) * M.ahead + C(f.face) * M.side, P.z + C(f.face) * M.ahead - S(f.face) * M.side); }
      if (!f.did && k >= h) { f.did = true; const { x, z } = f.hit; if (inside({ shape: 'circle', x, z, r: M.r }, hero(W).x, hero(W).z, .15)) hurt(f, W, M.hurt, M.push, null, true); W.sfx('clawSlam|slam'); W.shake(.55); W.shocks.add(x, z, .6, M.r * 1.9, .5, L.marks.edge, .7); W.bits.spray('dust', x, .2, z, 18, L.sand, { speed: 5.5, up: 3, size: 1, life: .8, pull: 1, spread: .8 }); W.bits.spray('chip', x, .2, z, 8, L.sand, { speed: 4, up: 5, size: .16, life: .8, spread: .8 }); big.on.stuck?.(); }
      if (stuck(f) && (f.puff = (f.puff || 0) - dt) < 0) { f.puff = .34; W.sfx('crabScrape|cardTick', { volume: .35 }); W.bits.spray('dust', f.hit.x, .1, f.hit.z, 3, L.sand, { speed: 1.4, up: 1, size: .6, life: .5, pull: .8 }); }
      if (f.t > f.long) rest(f, W); return false; }
    case 'snap': {
      const M = N.snap; if (k < M.hit * .6) { turn(aim(P, T), N.turn); move(f.hit, P.x, P.z, f.face); }
      if (!f.did && k >= M.hit) { f.did = true; if (inside({ shape: 'cone', x: P.x, z: P.z, r: M.r, half: M.half, face: f.face }, hero(W).x, hero(W).z, .1)) hurt(f, W, M.hurt, M.push); W.sfx('crabSnap|swing', { pitch: .8 }); W.shake(.15); }
      if (f.t > f.long) rest(f, W, N.rest[f.phase - 1] * .55); return false; }
    case 'rushWind': {          // he turns his big claw side to him: his right points the way he runs
      if (k < .72) { const want = aim(P, T) + PI / 2; turn(want, N.turn * 2.1); f.way = f.face - PI / 2; f.run = free(P, f.way, N.rush.len); f.hit.len = N.rush.len; move(f.hit, P.x, P.z, f.way); }
      if (f.t > f.long) W.go(f, 'rush'); return false; }
    case 'rush': {
      const M = N.rush, s = M.speed * dt * Math.min(1, .35 + f.t * 5), x = P.x + S(f.way) * s, z = P.z + C(f.way) * s; f.gone2 = (f.gone2 || 0) + s;
      if ((f.puff = (f.puff || 0) - dt) < 0) { f.puff = .05; W.bits.spray('dust', P.x, .2, P.z, 3, L.sand, { speed: 2.6, up: 1.8, size: 1.1, life: .6, pull: .6, spread: 2 }); W.shake(.16); }
      const h = hero(W), dx = h.x - P.x, dz = h.z - P.z, along = dx * S(f.way) + dz * C(f.way), side = dx * C(f.way) - dz * S(f.way); if (!f.did && along > -1.6 && along < 3.1 && Math.abs(side) < M.wide / 2 - .15) { f.did = hurt(f, W, M.hurt, M.push, f.way + (side > 0 ? .9 : -.9)); if (f.did) { W.sfx('crabThud|slam'); W.shake(.4); } }
      if (f.gone2 >= f.run || !big.stand(x, z)) { f.missed = !f.did; W.go(f, 'rushEnd'); return false; } P.x = x; P.z = z; return true; }
    case 'rushEnd': if (f.t > f.long) { if (f.missed && !f.twice()) W.go(f, 'dizzy', { s: N.rush.dizzy }); else rest(f, W, f.twice() ? .05 : undefined); } return false;
    case 'dizzy': if (f.t > f.long) rest(f, W, .5); return false;
    case 'fold': if (f.t > f.long) W.go(f, 'folded'); return false;
    case 'folded': if (!f.hit && f.t > f.long + N.fold.burst - N.fold.warn) { mark(f, W, { shape: 'circle', x: P.x, z: P.z, r: N.fold.r, wind: N.fold.warn }); W.sfx('crabHeave|telegraph'); } if (f.hit) W.shake(.05); if (f.t > f.long) W.go(f, 'unfold', { keep: true }); return false;
    case 'unfold': if (!f.did && f.t >= N.fold.burst) { f.did = true; if (d < N.fold.r + .15) hurt(f, W, N.fold.hurt, N.fold.push, null, true); W.sfx('crabRise|slam'); W.shake(.6); W.shocks.add(P.x, P.z, 1.5, N.fold.r * 1.25, .5, L.marks.edge, .8); W.bits.spray('dust', P.x, .4, P.z, 26, L.sand, { speed: 8, up: 3.4, size: 1.3, life: .9, pull: 1, spread: 2 }); W.bits.spray('chip', P.x, .4, P.z, 14, L.sand, { speed: 7, up: 6, size: .2, life: .9, spread: 2 }); } if (f.t > f.long) W.go(f, 'dizzy', { s: N.fold.dizzy }); return false;
    case 'crack': if (!f.did && f.t >= .12) { f.did = true; breakOff(f, W); } if (f.t > f.long) W.go(f, 'roar'); return false;
    case 'roar': if (!f.did && k > .22) { f.did = true; W.sfx('crabRoar', { big: true }); W.shake(.5); } if (f.t > f.long) rest(f, W, .3); return false;
  }
  return false;
};
// the end: he has had enough, and walks off sideways, left side first and his eyes on the hero, through the raft and into the sea. tick moves him, after the game has worked out where he may stand
function ending(f, dt, W) {
  const p = f.e.g.position, E = N.leave; if (!f.path) return;
  if (f.state === 'reel') { if ((f.puff = (f.puff || 0) - dt) < 0) { f.puff = .2; W.bits.spray('dust', p.x, .2, p.z, 3, L.sand, { speed: 1.6, up: 1, size: .8, life: .6, pull: .6, spread: 1.8 }); } if (f.t > E.reel) { const [rx, rz] = E.way[1]; f.leg = Math.hypot(rx - f.path[0], rz - f.path[1]) < E.from ? 1 : 0; f.broke = 0; W.go(f, 'off'); } }
  else if (f.state === 'off') {
    const [x, z] = E.way[f.leg], [rx, rz] = E.way[1], dx = x - f.path[0], dz = z - f.path[1], d = Math.hypot(dx, dz), want = Math.atan2(dx, dz), last = f.leg === E.way.length - 1, wet = f.path[1] < -60; f.way = f.face + PI / 2;
    f.face = W.turn(f.face, want - PI / 2, dt * E.turn); const s = (wet ? E.wet : E.speed) * Math.min(1, .25 + f.t * 1.6) * Math.max(.12, C(off(f.way, want))) * dt; f.path[0] += S(f.way) * s; f.path[1] += C(f.way) * s; if (!last && d < 1.1) f.leg++;
    const near = Math.hypot(rx - f.path[0], rz - f.path[1]); if (f.broke < 2 && near < E.hits[f.broke]) { f.broke++; W.sfx('clubSlam|slam', { pitch: f.broke > 1 ? .8 : 1 }); W.sfx('crabThud|slam'); W.shake(f.broke > 1 ? .9 : .7); W.bits.spray('chip', rx, .7, rz, f.broke > 1 ? 30 : 24, L.wood, { speed: 7, up: 8, size: .34, life: 1.6, spread: 2.2 }); W.bits.spray('dust', rx, .4, rz, 14, L.sand, { speed: 6, up: 2.4, size: 1.2, life: .9, pull: .8, spread: 2.2 }); if (f.broke === 1) big.on.down?.(); }
    const down = clamp((E.deep[0] - f.path[1]) / (E.deep[0] - E.gone)); f.low = down * E.deep[1] - E.climb * soft(1 - near / 3.4); f.B.man.rotation.z += .05 * S(f.t * 9);
    if (f.path[1] < -61.5 && !f.wave) { f.wave = true; W.sfx('seaPull'); } if ((f.puff = (f.puff || 0) - dt) < 0) { f.puff = wet ? .06 : .09; if (!wet) { W.bits.spray('dust', p.x, .2, p.z, 3, L.sand, { speed: 2.4, up: 1.5, size: 1, life: .6, pull: .6, spread: 2 }); W.shake(.1); } else if (f.path[1] < -61.5 && down < .9) W.bits.spray('dust', p.x + S(f.way) * 1.6, Math.max(.3, 3.4 - 2.6 * (1 - down)) * .5, p.z + C(f.way) * 1.6, 4, L.water, { speed: 2.8, up: 2.8, size: 1, life: .7, pull: 3, spread: 2.4 }); }
    if ((f.step = (f.step || 0) - dt) < 0 && !wet) { f.step = .24; W.sfx('crabScrape|cardTick', { volume: .35 }); } if (f.path[1] < E.gone && !f.left) { f.left = true; big.on.gone?.(); }
  }
  p.x = f.path[0]; p.z = f.path[1]; f.e.g.rotation.y = f.face;
}
export const BIG_BRAIN = {
  breaks: [], firm: () => true, think,
  birth(f, W) {
    prepare(W); big.f = f; Object.assign(f, { state: 'rock', bones: {}, phase: 1, turn: 0, stones: 0, cd: 1, face: N.face, open: 0, shine: 0, over: false }); f.twice = () => f.phase > 1 && !f.did && N.turns[f.phase - 1][f.turn % N.turns[f.phase - 1].length] === 'rush';          // twice: the second rush follows at once
    const e = f.e; for (const o of [...e.g.children]) if (o.isSprite) o.removeFromParent();          // his health and his name stand on the big bar
    e.awake = false; e.nameTag = new THREE.Object3D(); e.nameTag.visible = false; e.nameTag.position.y = 4.3; e.nameTag.userData.half = .1;
    f.light = shineSprite(); f.B.root.add(f.light);
    f.mats = []; f.B.man.traverse(o => { if (o.isMesh && o.material.userData?.vale && !o.userData.ol) f.mats.push(o.material.userData.vale); });
  },
  tick(f, dt, W) {
    if (f.over) ending(f, dt, W); f.e.face = f.face; f.e.awake = !f.over && f.state !== 'rock' && f.state !== 'rise'; f.e.nameTag.position.y = f.e.awake ? 4.3 : -60;          // his skull on the big bar, nothing over him in the films
    // the soft blue in his crack shines while it is worth hitting
    const want = f.over ? .1 : f.open ? 1 : .16 + .08 * (f.phase - 1); f.shine += (want - f.shine) * Math.min(1, dt * 7); const v = f.shine * (1 + (f.open ? .28 * S(W.clock * 9) : 0)); for (const u of f.mats) u.vSea.value = v * 1.5;
    const hole = bone(f, 'chunk1'); if (hole && f.light) { hole.getWorldPosition(V); f.B.root.worldToLocal(V); f.light.position.set(V.x, V.y + .15, V.z - .5); f.light.scale.setScalar(L.glow[f.phase - 1] * 1.7 * (1 + .08 * S(W.clock * 9))); f.light.material.opacity = Math.max(0, f.shine - .12) * .85; }
    if (f.open && (f.spark = (f.spark || 0) - dt) < 0) { f.spark = .11; (bone(f, 'chunk1') || f.B.man).getWorldPosition(V); W.bits.spray('wisp', V.x - S(f.face) * .5, V.y + .1, V.z - C(f.face) * .5, 1, [L.crack, L.crackHot], { speed: .7, up: 1.3, size: .15 * L.glow[f.phase - 1], life: .8, pull: -.6, spread: .8 }); }
  },
  on: {
    rise(f, a, W) { f.long = N.rise; f.roared = false; W.sfx('crabRise|boss'); }, wait(f) { f.hit = null; }, go(f) { f.hit = null; },
    slam(f, a, W) { const M = N.slam, p = f.e.g.position; f.did = false; f.long = M.long / quick(f); mark(f, W, { shape: 'circle', x: p.x + S(f.face) * M.ahead, z: p.z + C(f.face) * M.ahead, r: M.r, wind: M.hit * f.long }); W.sfx('clawLift|telegraph'); },
    snap(f, a, W) { const M = N.snap, p = f.e.g.position; f.did = false; f.long = M.long / quick(f); mark(f, W, { shape: 'cone', x: p.x, z: p.z, r: M.r, half: M.half, face: f.face, wind: M.hit * f.long }); W.sfx('clawLift|telegraph', { pitch: 1.4, volume: .7 }); },
    rushWind(f, a, W) { const M = N.rush, p = f.e.g.position; f.did = false; f.long = M.wind[f.phase - 1]; f.way = f.face - PI / 2; mark(f, W, { shape: 'lane', x: p.x, z: p.z, len: M.len, width: M.wide, face: f.way, wind: f.long + .05 }); W.sfx('crabTuck|telegraph'); },
    rush(f, a, W) { f.did = false; f.gone2 = 0; f.hit = null; W.sfx('crabRoll|boss'); }, rushEnd(f) { f.long = N.rush.end; }, dizzy(f, a) { f.hit = null; f.long = a.s || 2; f.did = false; },
    fold(f, a, W) { f.did = false; f.hit = null; f.long = N.fold.in; W.sfx('crabTuck|block'); const p = f.e.g.position; W.bits.spray('dust', p.x, .2, p.z, 18, L.sand, { speed: 4.5, up: 1.6, size: 1.1, life: .8, pull: .6, spread: 2.4 }); big.on.folded?.(); },
    folded(f) { f.long = N.fold.hold; }, unfold(f) { f.did = false; f.long = N.fold.out; }, crack(f) { f.did = false; f.hit = null; f.long = N.crack; }, roar(f) { f.did = false; f.long = N.roar; },
reel(f) { f.long = 9; f.hit = null; }, off(f) { f.long = 99; },
  },
  // his last blow: nobody dies here, he has had enough and leaves
  beat(f, W) { if (f.over) return; f.over = true; f.open = 0; big.marks.clear(); const p = f.e.g.position; f.path = [p.x, p.z]; f.e.hp = 1; while (f.stones < 2) breakOff(f, W); W.sfx('crabHurt|slam'); W.go(f, 'reel'); big.on.beaten?.(); },
};
