// THE SOUL FIGHT, Nell and Wick themselves, at the hero's side. Nell has a body of her own (soulBody.js) and wears her wave (nellWave.js); Wick is still a glowing
// stand-in out of the free pack. Whoever has `body` in js/data/soulDemo.js gets the real one, everything else about them is the same code.
// They keep to their side of the picture, fight on their own, choose the moment for their power, step out of a blow they see coming, get knocked down and
// stand up again by themselves. What they do he says with the D-pad (ORDERS): attack my target, guard me, back off.
// They never stand between the camera and him: they fade when it comes close. Numbers: js/data/soulDemo.js.
import * as THREE from 'three';
import { createPackPeople } from '../packs/people.js';
import { FIGHT as F, ORDER, ORDERS, PLACE as L, POWERS as W, SOULS } from '../data/soulDemo.js';
import { inside as under } from '../fx/giantFx.js';
import { graphics } from '../graphics/preferences.js';
import { SOUL_BODIES, WAVE } from '../data/soulBodies.js';
import { createNellWave } from './nellWave.js';
import { createSoulBody } from './soulBody.js';
import { createStrokes } from './strokes.js';

const soft = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const LIT = 'float gf=pow(1.-clamp(abs(dot(normalize(gN),normalize(gV))),0.,1.),1.7);', FOOT = 'mix(.12,1.,smoothstep(.05,.70,gH))';
function paints(P) {
  const u = { gA: { value: 0 }, gDeep: { value: new THREE.Color(P.deep) }, gLight: { value: new THREE.Color(P.light) }, gRim: { value: new THREE.Color(P.rim) }, gHot: { value: 0 } };
  const head = 'varying vec3 gN,gV;varying float gH;\n', frag = `${head}uniform float gA,gHot;uniform vec3 gDeep,gLight,gRim;\n`;
  const body = map => { const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, fog: false }); m.customProgramCacheKey = () => 'soulGhost'; m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = head + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ngN=normalize(transformedNormal);gV=normalize(-mvPosition.xyz);gH=(modelMatrix*vec4(transformed,1.)).y;');
    s.fragmentShader = frag + s.fragmentShader.replace('#include <opaque_fragment>', `${LIT}float gl=dot(diffuseColor.rgb,vec3(.3,.59,.11));outgoingLight=mix(gDeep,gLight,smoothstep(.05,.70,gl))*(.80+.30*gHot)+gRim*gf*(.42+.6*gHot);diffuseColor.a=gA*(.80+.20*gf)*${FOOT};\n#include <opaque_fragment>`); }; return m; };
  const thing = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, vertexShader: `${head}void main(){vec4 v=modelViewMatrix*vec4(position,1.);gN=normalize(normalMatrix*normal);gV=normalize(-v.xyz);gH=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*v;}`, fragmentShader: `${frag}void main(){${LIT}gl_FragColor=vec4(mix(gDeep,gLight,.55)+gRim*gf*.8,gA*(.6+.4*gf)*${FOOT});\n#include <colorspace_fragment>\n}` });
  return { u, body, thing };
}
export async function createSouls(D) {
  const { game, scene, st, P, looks, bits } = D, plain = Object.entries(SOULS).filter(([, s]) => !s.body), folk = await createPackPeople({ scene, ink: false, people: plain.map(([, s]) => ({ look: s.look, set: s.set, size: s.size, at: [0, -60] })) }), { player, sfx } = game;
  const X = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), R = new THREE.Quaternion(), V = new THREE.Vector3(); let yaw = 0, first = true, order = ORDERS.first;
  const real = Object.fromEntries(await Promise.all(Object.entries(SOULS).filter(([, s]) => s.body).map(async ([id, s]) => { const K = SOUL_BODIES[s.body], body = await createSoulBody(K, { scene }); return [id, { K, body, cape: K.cape === 'wave' ? createNellWave(scene) : null, strokes: createStrokes(scene), next: 0, wound: false, cheer: 0 }]; })));
  const list = Object.entries(SOULS).map(([id, def], i) => {
    const light = looks.sprite('glow', id === 'wick' ? '#ffd873' : '#9ff4ff'), me = { id, def, light, x: 0, z: 0, vx: 0, vz: 0, face: 0, a: 0, life: 1, calm: 9, down: 0, safe: 0, slip: null, seen: new WeakSet(), atk: 1 + i * .6, cd: 4 + i * 3, held: 0, act: null, actT: 9, lean: 0, joy: 0, think: i * .15, ph: i * 2.1 };
    const bolt = () => Array.from({ length: 4 }, () => ({ s: looks.sprite('glow', id === 'wick' ? '#ffd873' : '#8df0ff'), on: false }));
    if (real[id]) return Object.assign(me, real[id], { root: real[id].body.root, bolts: Array.from({ length: 4 }, (_, i) => { const c = real[id].strokes.crescent(i); return { s: c.m, u: c.u, on: false }; }) });
    const p = folk.list[plain.findIndex(q => q[0] === id)], paint = paints(def.paint), bones = {}, was = {}; for (const n of ['upperarm_l', 'lowerarm_l', 'upperarm_r', 'lowerarm_r', 'spine_02', 'hand_r', 'hand_l']) bones[n] = p.body.getObjectByName(n);
    p.body.traverse(o => { if (o.isMesh) { o.material = paint.body(o.material.map); o.castShadow = o.receiveShadow = false; o.renderOrder = ORDER.effect; o.userData.painted = o.userData.noOutline = o.userData.ol = true; } }); p.root.userData.company = p.root.userData.keep = true;
    return Object.assign(me, { p, root: p.root, paint, bones, was, bolts: bolt() });
  });
  const by = Object.fromEntries(list.map(s => [s.id, s]));
  const hand = (s, out) => { if (s.body) return s.body.at(out); s.bones.hand_r.getWorldPosition(out); return out; };
  function act(s, what, long) { s.act = what; s.actT = 0; s.actLong = long; if (s.body) deed(s, what, long); }
  // the same words, with a real body: she nods when he tells her something, tears the wave off her shoulder, lifts it up
  function deed(s, what, long) { if (what === 'nod') s.body.nod(); else if (what === 'cast') s.body.play('Throw', { fade: .06 }); else if (what === 'raise' && long > 1) s.body.play('Lift', { fade: .08 }); else if (what === 'raise') s.cape?.kick(1); }

  // ---------- their own small blows: a drop of water, a spark of light. They fly to the enemy and always arrive ----------
  function shoot(s, e) { const b = s.bolts.find(b => !b.on) || s.bolts[0]; Object.assign(b, { on: true, e, t: 0 }); hand(s, b.s.position); b.s.position.y = Math.max(1, b.s.position.y); b.s.visible = true; if (s.body) { const k = s.next++ % 3; s.wound = false; b.s.position.set(s.x + Math.sin(s.face) * .9, 1.05, s.z + Math.cos(s.face) * .9); b.roll = [.42, -.42, 1.25][k]; b.big = k === 2 ? 1.25 : .95; s.cape?.kick(k === 2 ? 1 : .6); } else b.s.scale.setScalar(.55); act(s, 'strike', .5); s.lean = 1; sfx(s.id === 'nell' ? 'swing' : 'lampFlick', { volume: .18, pitch: s.id === 'nell' ? 1.5 : 1.2 }); }
  function fly(s, dt) {
    for (const b of s.bolts) { if (!b.on) continue; b.t += dt; const e = b.e, p = b.s.position, gone = e.dead || e.dying || e.away, to = X.set(e.g.position.x, (e.def.tall || 1.5) * .5, e.g.position.z), d = p.distanceTo(to), step = F.bolt.speed * dt;
      if (gone || b.t > 1.6) { b.on = false; p.y = -60; b.s.visible = false; continue; }
      if (d <= step + .3) { D.powers.hit(e, F.bolt.hits, { by: 'souls', soul: s.id, from: s, weight: 'light' }); bits.spray(s.id === 'nell' ? 'drop' : 'wisp', to.x, to.y, to.z, 5, s.id === 'nell' ? ['#e6ffff', '#8fe6f0'] : ['#ffe79a', '#fff6d2'], { speed: 2.4, up: 2, size: .12, life: .4 }); b.on = false; p.y = -60; b.s.visible = false; continue; }
      p.addScaledVector(to.sub(p).normalize(), step); if (b.u) { b.s.rotation.set(0, Math.atan2(to.x, to.z), b.roll); b.s.scale.setScalar(b.big * (.45 + .55 * soft(b.t / .12))); b.u.a.value = soft(b.t / .06); } else b.s.material.opacity = .95; }
  }
  // ---------- when is a power worth it? ----------
  function wants(s, e, near) {
    if (order === 'back') return null;
    if (s.id === 'nell') { const close = near.filter(o => Math.hypot(o.g.position.x - P.x, o.g.position.z - P.z) < 4.6); const pressed = close.some(o => D.foes.winds(o)); if (st.hp < st.maxHp * .35 && close.length) return close[0]; if (close.length >= 2 && pressed) return close.find(o => D.foes.winds(o)); return close.find(o => o.def.giant && pressed) || null; }          // she pushes away whoever is about to strike him
    if (e.lit > .6) return null; if (e.def.giant) return !D.foes.armored(e) || s.held > 5 ? e : null; return e.hp > e.max * .45 ? e : null;          // he lights whoever still has a lot of health, the ogre when his shield is down
  }
  function choose(near) {
    if (order === 'back') return null; if (order === 'guard') { let e = null, d = ORDERS.guard.reach; for (const o of near) { const l = Math.hypot(o.g.position.x - P.x, o.g.position.z - P.z) - .5 * (o.def.size || 1) - (D.foes.winds(o) ? 2 : 0); if (l < d) { d = l; e = o; } } return e; }
    const O = game.G.open?.fight, e = O?.locked || O?.target; if (e && near.includes(e)) return e; let best = null, d = F.reach; for (const o of near) { const l = Math.hypot(o.g.position.x - P.x, o.g.position.z - P.z); if (l < d) { d = l; best = o; } } return best;
  }
  // a warning on the ground under her feet: most of the time she sees it and slips out on the shortest way
  function warned(s) {
    if (s.slip || s.down > 0 || !(s.safe <= 0)) return; for (const m of [...D.foes.marks.live, ...D.foes.heavy.live]) { if (m.gone || m.shape === 'safe' || s.seen.has(m) || m.wind - m.age > L.early || !under(m, s.x, s.z, .35)) continue; s.seen.add(m); if (Math.random() > L.wary) continue;
      let best = null, least = 1e9; for (let i = 0; i < 12; i++) for (const r of [1.6, 2.8, 4]) { const a = i / 12 * 6.283, x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r; if (r < least && !under(m, x, z, .5) && game.walkable(x, z)) { least = r; best = { x, z, t: .75 }; } } if (best) { s.slip = best; bits.spray('wisp', s.x, .5, s.z, 4, [s.def.paint.light], { speed: 1, up: 1, size: .1, life: .4 }); } return; }
  }

  function one(s, dt, near, going) {
    s.actT += dt; s.safe = Math.max(0, s.safe - dt); s.lean = Math.max(0, s.lean - dt * 2.6);
    warned(s); s.calm += dt; if (!(s.down > 0) && s.calm > (order === 'back' ? 1 : L.rest)) s.life = Math.min(1, s.life + dt * (order === 'back' ? L.healsBack : L.heals));
    const c = Math.cos(yaw), n = Math.sin(yaw), e = s.down > 0 ? null : choose(near), G = order === 'attack' ? null : ORDERS[order], aside = G?.aside ?? L.aside, ahead = G?.ahead ?? L.ahead; let x = P.x + c * s.def.side * aside + n * ahead, z = P.z + n * s.def.side * aside - c * ahead;
    if (e && order === 'attack') {          // beside whoever he is fighting, each on their own side
      const K = ORDERS.attack, p = e.g.position, back = Math.atan2(P.x - p.x, P.z - p.z) + s.def.side * K.around, r = .5 * (e.def.size || 1) + K.at, X1 = p.x + Math.sin(back) * r, Z1 = p.z + Math.cos(back) * r, d = Math.hypot(X1 - P.x, Z1 - P.z), k = Math.min(1, K.most / (d || 1)); x = P.x + (X1 - P.x) * k; z = P.z + (Z1 - P.z) * k; }
    if (order === 'back') for (const o of near) { const dx = x - o.g.position.x, dz = z - o.g.position.z, d = Math.hypot(dx, dz) || .01; if (d < G.away) { x += dx / d * (G.away - d); z += dz / d * (G.away - d); } }
    if (s.slip) { x = s.slip.x; z = s.slip.z; if ((s.slip.t -= dt) <= 0) s.slip = null; }
    if (!game.walkable(x, z)) { const l = Math.hypot(x, z) || 1, q = Math.min(1, (D.edge - .6) / l); x *= q; z *= q; }
    if (e && s.lean > 0 && !s.slip) { const dx = e.g.position.x - x, dz = e.g.position.z - z, d = Math.hypot(dx, dz) || 1, k = L.step * soft(s.lean) * Math.min(1, Math.max(0, d - 2)); x += dx / d * k; z += dz / d * k; }
    for (const o of near) { const dx = x - o.g.position.x, dz = z - o.g.position.z, d = Math.hypot(dx, dz) || .01, want = .5 * (o.def.size || 1) + .75; if (d < want) { x += dx / d * (want - d); z += dz / d * (want - d); } }
    const far = Math.hypot(x - s.x, z - s.z); if (first || far > 9) { s.x = x; s.z = z; s.a = 0; s.vx = s.vz = 0; } else if (!(s.down > 0) && dt > 0) { const k = 1 - Math.exp(-dt * (s.slip ? L.quick * 1.6 : L.follow)), most = L.most * dt, go = Math.min(far * k, most), u = far > .001 ? go / far : 0; s.vx = (x - s.x) * u / dt; s.vz = (z - s.z) * u / dt; s.x += (x - s.x) * u; s.z += (z - s.z) * u; } else s.vx = s.vz = 0;
    const pace = Math.hypot(s.vx, s.vz), away = s.body && pace > 2.6 && !s.body.doing && !s.wound, to = away ? Math.atan2(s.vx, s.vz) : e ? Math.atan2(e.g.position.x - s.x, e.g.position.z - s.z) : pace > 1.2 ? Math.atan2(s.vx, s.vz) : D.won ? Math.atan2(P.x - s.x, P.z - s.z) : player.rotation.y; s.face += turn(s.face, to) * Math.min(1, dt * (s.body && !e ? 5 : 8));
    // ---------- down, and up again by himself ----------
    if (s.down > 0) { s.down -= dt; if (s.down <= 0) { s.down = 0; s.life = L.back; s.calm = 0; s.safe = L.safe; act(s, 'raise', .8); bits.spray('wisp', s.x, .6, s.z, 10, [s.def.paint.light, '#ffffff'], { speed: 1.6, up: 3, size: .15, life: .7, pull: -1 }); sfx('soulChime', { volume: .4 }); } }
    else if (going && e) {
      s.atk -= dt; s.cd -= dt; s.held += dt; const close = Math.hypot(e.g.position.x - s.x, e.g.position.z - s.z) < F.reach;
      if (s.body && !s.wound && close && !/Throw|Lift/.test(s.body.doing)) { const name = s.K.combo[s.next % 3], M = s.K.moves[name]; if (s.atk <= M.hit / M.rate) { s.wound = true; s.body.play(name, { fade: .09 }); } }          // she winds up before the moment, so the water leaves the blade exactly when it always did
      if (s.atk <= 0 && Math.hypot(e.g.position.x - s.x, e.g.position.z - s.z) < F.reach) { s.atk = F.every[s.id] * (.88 + Math.random() * .24); shoot(s, e); }
      if (s.cd <= 0 && !D.powers.giant && (s.think -= dt) < 0) { s.think = .15; const w = wants(s, e, near); if (w) { s.cd = W[s.def.power.id].own; s.held = 0; if (s.id === 'nell') { const dir = Math.atan2(w.g.position.x - s.x, w.g.position.z - s.z); s.wound = false; act(s, 'cast', .75); if (s.body) { s.face = dir; s.cape?.away(dir); } D.powers.wave(s, dir, 'souls'); } else { act(s, 'cast', .75); D.powers.ray(hand(s, V).clone(), w, 'souls'); } } }
    }
    if (s.body) return bodyOf(s, dt, e, going, pace);
    // ---------- how they look ----------
    const cam = D.eye.position, near2 = Math.hypot(cam.x - s.x, cam.y - 1.2, cam.z - s.z), show = soft((near2 - L.near[0]) / (L.near[1] - L.near[0])) * (D.powers.giant ? L.dim / L.alpha : 1) * (s.down > 0 ? .55 : 1); s.a += (L.alpha * show - s.a) * Math.min(1, dt * 9); s.paint.u.gA.value = s.a * (s.safe > 0 ? .75 + .25 * Math.sin(D.clock * 24) : 1);
    const fallen = s.down > 0 ? soft((L.down - s.down) / .28) * (1 - soft((L.rise - s.down) / L.rise)) : 0, y = L.up + L.bob * Math.sin(D.clock * 1.9 + s.ph) + (D.won ? .10 * Math.abs(Math.sin(D.clock * 4 + s.ph)) : 0);
    s.root.position.set(s.x, y * (1 - fallen) + .12 * fallen, s.z); s.root.rotation.set(-1.35 * fallen + Math.min(.22, pace * .03) * (1 - fallen) * Math.cos(turn(s.face, Math.atan2(s.vx, s.vz))), s.face, 0, 'YXZ');
    s.p.play(pace > .8 ? 'stroll' : 'stand', .25);
  }
  // ---------- a soul with a body of her own: solid, on her feet, with her wave ----------
  const O = new THREE.Vector3(), AT = new THREE.Vector3();
  function bodyOf(s, dt, e, going, pace) {
    const cam = D.eye.position, far = Math.hypot(cam.x - s.x, cam.y - 1.2, cam.z - s.z), show = soft((far - L.near[0]) / (L.near[1] - L.near[0])); s.a += (show - s.a) * Math.min(1, dt * 9); s.light.visible = false; if (!going) s.wound = false;
    if (D.won) { s.cheer += dt; if (s.cheer > .35 && s.cheer - dt <= .35) s.body.play('Cheer', { fade: .12 }); } else s.cheer = 0;
    s.body.step(dt, { x: s.x, z: s.z, y: 0, face: s.face, vx: s.vx, vz: s.vz, fight: going && order !== 'back', down: s.down > L.rise * .5, a: s.a * (s.safe > 0 && !(s.down > 0) ? .80 + .20 * Math.sin(D.clock * 24) : 1), look: O.set(P.x, 1.62, P.z), watch: D.won && s.cheer > 1.6, hot: s.act === 'raise' && s.actT < s.actLong ? .8 : 0 });
    const n = s.body.doing, M = s.K.moves[n]; s.strokes.step(dt, /^Hit|Throw/.test(n) && s.wound | s.actT < .22 ? 1 : 0, s.body.blade); if (!s.cape) return;
    // whoever is about to strike and stands behind her wave, as the camera sees it, shines through
    const fx = s.x - cam.x, fz = s.z - cam.z, fl = Math.hypot(fx, fz) || 1; let hides = false; if (D.foes.winding) for (const o of D.powers.foes()) if (D.foes.winds(o)) { const dx = o.g.position.x - cam.x, dz = o.g.position.z - cam.z, d = Math.hypot(dx, dz) || 1; if (d > fl && Math.abs(dx * fz - dz * fx) / d < WAVE.behind.near + .5 * (o.def.size || 1) * fl / d && dx * fx + dz * fz > 0) hides = true; }
    s.cape.step(dt, { at: s.body.shoulder(AT), yaw: s.face, vx: s.vx, vz: s.vz, eye: cam, a: s.a * soft((far - 2.7) / 2.4), down: s.down > L.rise * .5, clear: hides, low: !graphics.high, jump: first }); s.cape.frame(D.eye);
  }
  // his arms, after the mixer. A bone the mixer doesn't touch in a picture keeps what we gave it, so it is put back before
  const before = s => { for (const n in s.was) s.bones[n].quaternion.copy(s.was[n]); };
  const bend = (s, n, axis, a) => { const b = s.bones[n]; b.parent.getWorldQuaternion(Q); Q2.setFromAxisAngle(X.copy(axis).applyQuaternion(R), a); b.quaternion.premultiply(Q.clone().invert().multiply(Q2).multiply(Q)); b.updateMatrixWorld(true); }, SIDE = new THREE.Vector3(1, 0, 0), UP = new THREE.Vector3(0, 1, 0);
  function after(s, dt) {
    for (const n of ['upperarm_l', 'lowerarm_l', 'upperarm_r', 'lowerarm_r', 'spine_02']) (s.was[n] ??= new THREE.Quaternion()).copy(s.bones[n].quaternion); s.root.getWorldQuaternion(R);
    const t = s.actT / (s.actLong || 1), on = t < 1 ? soft(t / .22) * (1 - soft((t - .62) / .38)) : 0, both = s.act === 'raise' || s.act === 'cast', high = s.act === 'raise' ? 2.7 : s.act === 'cast' ? 1.9 : 1.55, hold = .85;
    const r = hold + (high - hold) * on, l = both ? high * .94 * on : .1 * on; bend(s, 'upperarm_r', SIDE, -r); bend(s, 'lowerarm_r', SIDE, -.35 * (1 - on)); if (l > .01) bend(s, 'upperarm_l', SIDE, -l); if (on > .01) bend(s, 'spine_02', UP, both ? 0 : .22 * on); s.paint.u.gHot.value = on;
    hand(s, V);
    const g = s.light, k = (s.id === 'wick' ? .55 : .26) * (1 + .9 * on + .08 * Math.sin(D.clock * 7 + s.ph)); g.position.set(V.x + Math.sin(s.face) * .12, V.y + (s.id === 'wick' ? .28 : .1), V.z + Math.cos(s.face) * .12); g.scale.setScalar(k); g.material.opacity = Math.min(1, s.a * 1.1) * (s.down > 0 ? .25 : 1); g.visible = true;
  }
  function wound(s, by) {
    s.safe = .5; s.calm = 0; s.life = Math.max(0, s.life - by); bits.spray('wisp', s.x, 1, s.z, 6, [s.def.paint.light], { speed: 2, up: 2, size: .12, life: .4 }); if (s.life > .001) return;
    s.life = 0; s.down = L.down; s.slip = null; s.wound = false; s.body?.stop(); sfx('soulGhost', { volume: .5 }); }
  return {
    list, by,
    step(dt, going) {
      const O = game.G.open, near = D.powers.foes(); if (O) { const y = O.rig.yaw * Math.PI / 180; yaw = first ? y : yaw + turn(yaw, y) * (1 - Math.exp(-dt * L.turn)); }
      for (const s of list) { one(s, dt, near, going); fly(s, dt); if (!s.body) before(s); } folk.update(dt); for (const s of list) if (!s.body) after(s, dt); first = false;
    },
    // an ultimate or the combo: they raise their arms, and whoever lay on the ground is up at once
    // into = the direction the sea runs: her wave stands up first and then goes along with it
    call(id, into = null) { const s = by[id]; if (s.down > 0) { s.down = 0; s.life = L.back; s.safe = L.safe; } act(s, 'raise', 1.5); s.cd = Math.max(s.cd, 2); if (s.cape) s.wound = false, s.cape.rise(into === null ? 1.5 : .5, into); },
    // the D-pad
    get order() { return order; }, tell(what) { order = what; for (const s of list) { if (!(s.down > 0)) act(s, s.body ? 'nod' : 'strike', .4); bits.spray('wisp', s.x, 1.6, s.z, 5, [s.def.paint.light], { speed: 1, up: 2, size: .11, life: .5, pull: 0 }); } },
    // may an enemy go for this one?
    fair: s => !(s.down > 0) && order !== 'back',
    // a blow of an enemy fell on this piece of ground. share = what it would cost him of his own life
    struck(inside, share) { for (const s of list) if (!(s.down > 0) && !(s.safe > 0) && inside(s.x, s.z)) wound(s, share * L.hurt); },
    // he is hit while they guard him: whoever is close takes a part of it
    guard(share) { if (order !== 'guard') return share; const G = ORDERS.guard; for (const s of list) if (!(s.down > 0) && Math.hypot(s.x - P.x, s.z - P.z) < G.near) { bits.spray(s.id === 'nell' ? 'drop' : 'wisp', (s.x + P.x) / 2, 1.2, (s.z + P.z) / 2, 9, [s.def.paint.light, '#ffffff'], { speed: 3, up: 2, size: .14, life: .45 }); act(s, 'raise', .5); wound(s, share * G.takes * G.cost * L.hurt); share *= 1 - G.takes / 2; } return share; },
    at: (id, out) => hand(by[id], out),
    clear() { first = true; order = ORDERS.first; for (const s of list) { if (s.body) { s.body.stop(); s.cape?.clear(); s.strokes.clear(); s.next = 0; s.wound = false; s.cheer = 0; } Object.assign(s, { life: 1, calm: 9, slip: null, down: 0, safe: 0, act: null, actT: 9, lean: 0, held: 0, a: 0, atk: 1 + (s.id === 'wick' ? .6 : 0), cd: s.id === 'wick' ? 6 : 4 }); for (const b of s.bolts) { b.on = false; b.s.position.y = -60; b.s.visible = false; } } },
  };
}
