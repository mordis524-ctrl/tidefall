// FLOOR 1, THE DOORMAT: wipe your feet, left and right, six times. That's the whole floor. If you're rude to Mr. Bristle he fights, very politely, and hard;
// and when he has lost, you still have to wipe your feet.
import * as THREE from 'three';
import { BRISTLE as B } from '../data/tower/play.js';
import { BODIES } from './bodies.js';
import { canvas, texture } from './props.js';

const MAT = [0, -7.6], SPOT = [2.05, -7.5], COUNT = ['One.', 'Two.', 'Three.', 'Four.', 'Five.', 'Six.'];
export default async T => {
  const { P, st, player } = T, mat = T.put('doormat', ...MAT, {}); T.put('umbrellaStand', 3.4, -9.3, { block: [.7, .7] }); T.put('slippers', -5.4, -8.9, { yaw: .5, mine: T.again, block: [2.6, 1.4] }); for (const [a, n] of [[1.02, 1], [1.42, 5], [-1.32, 3]]) T.put('hooks', Math.sin(a) * 11.1, -Math.cos(a) * 11.1, { yaw: -a, seed: n }); T.put('bucket', 6.2, -6.6, { block: [.8, .8] });
  const man = T.person('bristle', ...SPOT, -.5, BODIES.bristle()); let met = false, wiped = false, steps = 0, side = 0, from = null, rude = 0, foe = null, beaten = false, foot = 0;

  // wet prints from his boots, from the hatch to wherever he stands. They dry
  const shape = texture(canvas(64, 128, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(32, 44, 21, 36, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 104, 16, 18, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 5; i++) g.fillRect(8, 18 + i * 13, 48, 4); })), geo = new THREE.PlaneGeometry(.2, .42).rotateX(-Math.PI / 2), prints = Array.from({ length: 46 }, () => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: shape, color: '#5f7f9c', transparent: true, opacity: 0, depthWrite: false })); m.userData.painted = true; m.position.y = .05; T.root.add(m); return { m, t: 99 }; }); let at = 0, px = P.x, pz = P.z, gone = 0;
  function step(dt) { const dx = P.x - px, dz = P.z - pz, d = Math.hypot(dx, dz); px = P.x; pz = P.z; if (d < 1 && !wiped) gone += d; if (gone > .62 && !st.jump) { gone = 0; foot ^= 1; const p = prints[at++ % prints.length], a = Math.atan2(dx, dz), s = foot ? .15 : -.15, [x, z] = T.l(); p.m.position.x = x + Math.cos(a) * s; p.m.position.z = z - Math.sin(a) * s; p.m.rotation.y = a + Math.PI; p.t = 0; }
    for (const p of prints) { p.t += dt; p.m.material.opacity = Math.max(0, .55 * Math.min(1, (22 - p.t) / 8)); } }

  // ---- wiping ----
  const onMat = () => { const [x, z] = T.l(); return Math.abs(x - MAT[0]) < 1.35 && Math.abs(z - MAT[1]) < .85; };
  function wipe(dir) { if (wiped || foe || dir === side) return; side = dir; steps++; T.tower('scuff'); st.swing = 0; const [x, z] = T.l(), [X, Z] = T.w(x + dir * .2, z); T.bits.spray('dust', X, .12, Z, 5, ['#c9a070', '#e8d0a8'], { speed: 1.1, up: .5, size: .22, life: .6, pull: .4 }); T.words(COUNT[steps - 1], 'bristle', { life: .8, small: true, h: 1.75 }); man.state = 'nod';
    if (steps >= B.steps) { wiped = true; man.state = 'nod'; T.later(.5, () => T.say('tower.mat.wiped', () => { T.give('mat'); T.done(); T.open(); mat.visible = false; T.later(.4, () => { mat.visible = true; }); man.state = 'idle'; })); } }
  T.offer({ at: MAT, r: 1.25, when: () => !wiped && !foe && !T.talking && met, name: () => side <= 0 ? 'Wipe the right one' : 'Wipe the left one', run: () => { const d = side <= 0 ? 1 : -1; const [x] = T.l(); if (Math.abs(x + d * .26 - MAT[0]) < 1.1) P.x += d * .26; from = null; wipe(d); } });
  function shuffle() { if (wiped || foe || !met || !onMat()) { from = null; if (!wiped && steps && !onMat()) { steps = 0; side = 0; T.words('Oh. From the start, then?', 'bristle', { small: true, h: 1.6 }); } return; } const [x] = T.l(); from ??= { lo: x, hi: x }; from.lo = Math.min(from.lo, x); from.hi = Math.max(from.hi, x); if (x - from.lo > B.stride && side !== 1) { wipe(1); from = { lo: x, hi: x }; } else if (from.hi - x > B.stride && side !== -1) { wipe(-1); from = { lo: x, hi: x }; } }

  // ---- when somebody's rude ----
  function fight() {
    if (foe || wiped) return; T.hide('bristle'); const [x, z] = T.where('bristle'), own = BODIES.bristle(); let turn = 0, mark = null, to = null;
    foe = T.foe({ name: 'Mr. Bristle', hits: B.hits, body: own, x, z, face: 0, size: .8, firm: .15, height: 1.75, state: 'idle', gone: won, think(f, p, dt) {
      const A = T.foes, d = A.far(f), hurried = f.e.hp < f.e.max * .4 ? B.rage : 1; T.env.bar(f.e, 'Mr. Bristle'); f.e.stun = 0; if (f.over) { return false; } f.cd -= dt;
      if (f.state === 'idle') { if (f.cd < 0 && d < 6.6) { const k = ['broom', 'shake', 'bump'][turn++ % 3]; if (k === 'broom' && d > 4.2) { f.cd = .1; turn--; return A.to(f, p, P.x, P.z, 4.4, dt); } f.set(k + 'Wind'); f.face = A.aim(f); f.long = B.wind * hurried; T.tower('excuse'); T.words('Excuse me.', () => [f.x, 1.5, f.z], { life: f.long, key: 'bristle' });
          mark = T.mark(k === 'broom' ? { shape: 'cone', x: p.x, z: p.z, r: B.broom.r, half: B.broom.half, face: f.face, wind: f.long } : k === 'shake' ? { shape: 'cone', x: p.x, z: p.z, r: B.shake.r, half: B.shake.half, face: f.face, wind: f.long } : { shape: 'lane', x: p.x, z: p.z, len: B.bump.len, width: B.bump.width, face: f.face, wind: f.long }); return false; }
        return A.to(f, p, P.x, P.z, d > 2.4 ? 3.4 : 0, dt); }
      if (f.state.endsWith('Wind')) { f.k = f.t / f.long; if (f.t < f.long) return false; const k = f.state.slice(0, -4), hit = T.inside(mark, P.x, P.z, .1); f.set(k); f.hit = false;
        if (k === 'broom') { T.tower('sweep'); T.env.shake(.25); if (hit && T.hurt(B.blow, { from: [p.x, p.z], push: 1.6, jump: true })) sorry(f); }
        if (k === 'shake') { T.tower('matSlap'); T.bits.spray('dust', p.x + Math.sin(f.face), .6, p.z + Math.cos(f.face), 34, ['#d9b98a', '#c9a070', '#f0dcb8'], { speed: 1.2, up: .8, size: .8, life: 1, dir: [Math.sin(f.face) * 7, Math.cos(f.face) * 7], pull: .3, drag: 1.4, grow: 1 }); if (hit && T.hurt(B.blow, { from: [p.x, p.z], push: B.shake.push })) sorry(f); }
        if (k === 'bump') { T.sfx('dodge'); to = [p.x + Math.sin(f.face) * B.bump.len, p.z + Math.cos(f.face) * B.bump.len]; } return false; }
      if (f.state === 'broom') { f.k = Math.min(1, f.t / .22); if (f.t > .5) rest(f, hurried); return false; } if (f.state === 'shake') { f.k = f.t; if (f.t > .7) rest(f, hurried); return false; }
      if (f.state === 'bump') { const s = B.bump.speed * dt, nx = p.x + Math.sin(f.face) * s, nz = p.z + Math.cos(f.face) * s; if (!f.hit && Math.hypot(P.x - p.x, P.z - p.z) < 1.1 && !st.jump) { f.hit = true; if (T.hurt(B.blow, { from: [p.x, p.z], push: 2 })) sorry(f); } if (f.t > B.bump.len / B.bump.speed || !T.free(nx, nz)) { if (!T.free(nx, nz) && f.t < B.bump.len / B.bump.speed - .06) { T.sfx('slam'); T.env.shake(.3); f.set('dizzy'); f.e.exposed = 2.2; f.e.exposedMul = 1.6; return false; } rest(f, hurried); return false; } p.x = nx; p.z = nz; return true; }
      if (f.state === 'dizzy') { if (f.t > 2.2) rest(f, .4); return false; } return false;
    } });
    foe.cd = .9;
  }
  const rest = (f, k) => { f.set('idle'); f.cd = B.rest * k; }, sorry = f => { T.later(.35, () => { T.tower('sorry'); T.words(['I’m so sorry.', 'Oh, dear. Are you all right?', 'I did say.'][Math.random() * 3 | 0], () => [f.x, 1.5, f.z], { life: 1.5, small: true, key: 'bristle' }); }); };
  function end() { T.env.bar(null); T.marks.clear(); T.wordsOff(); const f = foe; foe = null; if (!f) return; man.own.position.set(f.x, 0, f.z); man.own.rotation.y = f.face; T.foes.drop(f); T.hide('bristle', false); }
  function won(f) { beaten = true; T.marks.clear(); f.set('sit'); T.sfx('soulChime'); T.later(.7, () => { man.state = 'sit'; const [x, z] = [f.x - T.room.x, f.z - T.room.z]; end(); T.move('bristle', x, z, 0); T.say('tower.mat.won', () => { man.state = 'idle'; T.move('bristle', ...SPOT, -.5); rude = 0; }); }); }
  T.on('fight', () => T.then(fight));

  if (T.again) { man.state = 'idle'; }
  return {
    wake: [1.6, 8.6], greet: (p, asking) => asking ? null : wiped || beaten ? null : met ? 'tower.mat.please' : (met = true, T.again ? 'tower.mat.again' : 'tower.mat'),
    update(dt) {
      step(dt); if (man.state === 'nod' && !T.talking && !steps) man.state = 'idle'; if (!T.talking && !foe) { const d = T.far(...T.where('bristle')); if (!met && d < 4.2) { met = true; T.say(T.again ? 'tower.mat.again' : 'tower.mat'); return; } shuffle(); }
      if (met && !wiped && !foe && !T.talking && T.far(0, -10) < 1.25) { T.shove(0, 1, 1.5); if (beaten) T.words('…The mat. If you don’t mind.', 'bristle', { h: 1.6 }); else if (!rude++) T.say('tower.mat.rude'); else fight(); }
    },
    lost() { end(); foe = null; steps = side = rude = 0; T.move('bristle', 2.9, 6.6, .5); man.own.position.set(...(([x, z]) => [x, 0, z])(T.w(2.9, 6.6))); if (!T.blanket) { T.blanket = T.put('blanket', 1.6, 9.0, { yaw: .3 }); T.put('tea', .7, 8.2); } },
    woke() { T.say('tower.mat.lost', () => { T.move('bristle', ...SPOT, -.5); met = true; }); },
  };
};
