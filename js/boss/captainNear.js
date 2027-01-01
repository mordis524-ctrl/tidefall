// THE CAPTAIN FROM BEHIND THE HERO (switch `captainNear`). Four blows with four answers, and his body says which one comes: he twists far back, he holds the anchor
// over his head, he crouches, he jumps. js/boss/drownedCaptain.js stays his brain (entrance, throw, tide, crew, ghost ship, flood) and asks here for the rest.
// Numbers: js/data/captainNear.js. Alone only: in two player games the switch is off (js/data/newLooks.js), so nothing here is shared with a friend.
//   N.pick(e, d, ph) -> 'sweep' | 'chop' | 'turn' | 'leap' | null     N.begin(e, kind)     N.run(e, p, dt)     N.look(e, p, dt)  he turns after you, slowly
//   N.hurts(damage, spec)  one place for every blow of his: how it lands, and the moment afterward in which nothing else can
import * as THREE from 'three';
import { NEAR as M, SLOW_FIRST } from '../data/captainNear.js';
import { NEW } from '../data/newLooks.js';
import { FLASH } from '../data/blows.js';
import { createMarks } from '../fx/giantFx.js';
import { createMarkWalls } from '../fx/markWalls.js';
import { graphics } from '../graphics/preferences.js';
import { cue } from './sculptMotion.js';

const OWN = NEW.newCaptain, KEPT = OWN ? ['sweep', 'chop'] : ['sweep', 'chop', 'turn', 'leap'];          // NEWCAPTAIN: his low spin and his leap are gone, his own attacks: js/boss/captainOwn.js
const MORE = NEW.newCaptain ? .22 : 1;          // NEWCAPTAIN: his own clips turn and bend him already
const RAD = Math.PI / 180, TAU = Math.PI * 2, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = k => (k = clamp(k, 0, 1)) * k * (3 - 2 * k), hyp = Math.hypot;
// the white star of js/land/foes/tells.js: "now". The same picture, so the whole game says it the same way
function star() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.translate(64, 64); const R = g.createRadialGradient(0, 0, 0, 0, 0, 30); R.addColorStop(0, FLASH.core); R.addColorStop(.45, FLASH.color); R.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = R; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); g.fillStyle = FLASH.core; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -62); g.quadraticCurveTo(3, -9, 9, 0); g.lineTo(-9, 0); g.quadraticCurveTo(-3, -9, 0, -62); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export function createCaptainNear({ env, dmg, rand, expose }) {
  const { scene, sfx, toast } = env, P = () => env.player.position, told = new Set(), seen = new Set(), cds = {}; let grace = 0, behind = 0, hug = 0, last = '', chain = null, marks = null, walls = null, t = 0, step = .016;
  const airborne = () => env.high?.() ?? 0, st = env.st;
  // ---------- things on the ground, made once when he is made ----------
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: star(), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending })); flash.renderOrder = 12; flash.position.y = -60; flash.userData.painted = flash.userData.noOutline = true; scene.add(flash); let flashT = 9, flashAt = null;
  // the ring over the water: a low breaking wave one can see coming from behind the hero
  const geo = new THREE.CylinderGeometry(1, 1, 1, 72, 3, true).translate(0, .5, 0), now = { value: 0 };
  const rings = [0, 1, 2].map(() => { const u = { now, a: { value: 0 }, body: { value: new THREE.Color(M.water.body) }, top: { value: new THREE.Color(M.water.top) } }, m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u,
    vertexShader: 'uniform float now;varying vec2 v;varying float w;void main(){v=uv;float a=uv.x*6.28318;w=.72+.28*sin(a*9.+now*5.)*sin(a*4.-now*3.);vec3 p=position;p.y*=w;float lean=1.+.05*p.y*p.y;p.xz*=lean;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: 'uniform float now,a;uniform vec3 body,top;varying vec2 v;varying float w;void main(){float s=.5+.5*sin(v.x*150.+sin(v.y*5.+now*4.)*1.6);float crest=smoothstep(.66,.90,v.y+.10*s);vec3 c=mix(body*(.55+.55*v.y),top,crest);float al=mix(.42,.96,smoothstep(.0,.75,v.y))*a;gl_FragColor=vec4(c,al);\n#include <colorspace_fragment>\n}' })); m.renderOrder = 3; m.frustumCulled = false; m.position.y = -60; m.userData.painted = m.userData.noOutline = true; scene.add(m); return { m, u, r: 0, on: false, x: 0, z: 0 }; });
  function begun() { if (!marks) { marks = createMarks(scene, M.mark); walls = createMarkWalls({ scene, player: env.player, own: NEW.bossSigns ? { live: marks.live, wall: M.mark.wall } : null }); } }
  const say = k => { if (!told.has(k)) { told.add(k); toast(M[k].say); } };

  // ---------- a blow that may hurt ----------
  function hurts(damage, spec, x, z, noRoll) { if (grace > 0 || st.dead) return false; const was = st.hp; env.hurt(dmg(damage), noRoll); if (st.hp < was) { grace = M.grace; if (spec?.knock) env.knock(x, z, spec.knock); return true; } return false; }
  function wave(x, z) { const q = rings.find(q => !q.on) || rings[0]; Object.assign(q, { on: true, r: M.wave.from, x, z, hit: false }); if (!told.has('wave')) { told.add('wave'); toast(M.wave.say); } sfx('wave'); }

  // ---------- bending his body on top of the clip: around a direction in the world ----------
  const q = new THREE.Quaternion(), pq = new THREE.Quaternion(), ax = new THREE.Vector3(), v = new THREE.Vector3();
  const bones = new WeakMap(), bone = (e, n) => { let B = bones.get(e.mdl); if (!B) bones.set(e.mdl, B = {}); return B[n] ??= e.mdl.body.getObjectByName(n) || null; };
  function turnBone(e, n, x, y, z, angle) { const o = bone(e, n); if (!o || Math.abs(angle) < .002) return; q.setFromAxisAngle(ax.set(x, y, z), angle); o.parent.getWorldQuaternion(pq); o.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq)); o.updateMatrixWorld(true); }
  const pose = { twist: 0, lean: 0, low: 0 }, want = { twist: 0, lean: 0, low: 0 };
  function bend(e, dt) { for (const k in pose) pose[k] += (want[k] - pose[k]) * (1 - Math.exp(-dt * (want.fast || 7))); const y = e.g.rotation.y, rx = Math.cos(y), rz = -Math.sin(y); e.g.updateWorldMatrix(true, true); turnBone(e, 'chest', 0, 1, 0, pose.twist * MORE * RAD); turnBone(e, 'pelvis', rx, 0, rz, pose.lean * MORE * RAD); }

  // ---------- the blows ----------
  const list = KEPT, ph = e => Math.min(1, e.phase - 1), num = (a, e) => Array.isArray(a) ? a[ph(e)] : a;
  function begin(e, kind, again = false) {
    begun(); const m = M[kind], first = !seen.has(kind); seen.add(kind); const wind = again && m.again || num(m.wind, e) * (first ? SLOW_FIRST : 1), p = P(); last = kind;
    const a = e.act = { kind, near: true, t: 0, wind, m, again, side: again ? -1 : 1, x: e.g.position.x, z: e.g.position.z, from: e.g.rotation.y, stage: 'wind' }; cds[kind] = m.cooldown; e.face = e.g.rotation.y; if (OWN && behind > .8) a.round = true; behind = 0; if (kind === 'turn' || OWN && kind === 'sweep') hug = 0;
    cue(e, NEW.newCaptain && again ? 'sweepBack' : m.clip, kind === 'leap' && !NEW.newCaptain ? 2.4 : wind); say(kind); sfx(kind === 'sweep' ? 'spin' : 'seaPull', { volume: .5, pitch: kind === 'chop' ? 1.2 : .8 });
    if (kind === 'sweep') a.mark = marks.add({ shape: 'cone', x: a.x, z: a.z, r: m.reach, half: m.half * RAD, face: e.face, wind });
    if (kind === 'chop') a.mark = marks.add({ shape: 'lane', x: a.x, z: a.z, len: m.long, width: m.wide, face: e.face, wind });
    if (kind === 'turn') a.mark = marks.add({ shape: 'circle', x: a.x, z: a.z, r: m.reach, wind });
    if (kind === 'leap') { a.to = { x: p.x, z: p.z }; }
    if (first) env.first?.(kind);
  }
  function follow(e, a, dt, rate) { const p = P(), to = Math.atan2(p.x - e.g.position.x, p.z - e.g.position.z), d = wrap(to - e.face); e.face += clamp(d, -rate * RAD * dt, rate * RAD * dt); const g = a.mark; if (g && !g.gone && g.shape !== 'circle') { g.face = e.face; g.mesh.rotation.y = e.face; if (g.shape === 'lane') g.mesh.position.set(g.x + Math.sin(e.face) * g.len / 2, .09, g.z + Math.cos(e.face) * g.len / 2); } }
  // true while he moves by himself (the brain wants to know). p = where he will stand after this frame
  function run(e, p, dt) {
    const a = e.act, m = a.m, was = a.t; a.t += dt; const x = p.x, z = p.z, pp = P(), left = a.wind - a.t;
    if (a.stage === 'wind') {
      const k = a.t / a.wind; if (k < m.follow) follow(e, a, dt, M.turnRate * (a.kind === 'leap' || a.round ? 2 : 1));
      if (left < FLASH.before && was < a.wind - FLASH.before) say2(e);
      if (a.kind === 'leap') return fly(e, p, a, m, dt);
      // the step into the blow
      if (m.step && k > .25 && k < .8) { const d = hyp(pp.x - x, pp.z - z), s = Math.min(Math.max(0, d - 2.6), m.step / (a.wind * .55) * dt); const nx = x + Math.sin(e.face) * s, nz = z + Math.cos(e.face) * s; if (env.canStand(nx, nz)) { p.x = nx; p.z = nz; const g = a.mark; if (g) { g.x = nx; g.z = nz; if (g.shape !== 'lane') g.mesh.position.set(nx, .09, nz); else g.mesh.position.set(nx + Math.sin(e.face) * g.len / 2, .09, nz + Math.cos(e.face) * g.len / 2); } } }
      want.fast = 6; if (a.kind === 'sweep') { want.twist = -m.twist * a.side * soft(k * 1.7); want.lean = -7 * soft(k * 2); } else if (a.kind === 'chop') { want.twist = 0; want.lean = -16 * soft(k * 1.6); } else if (a.kind === 'turn') { want.twist = -46 * soft(k * 1.6); want.lean = 13 * soft(k * 2); }
      if (left > 0) return false;
      strike(e, p, a, m); return false;
    }
    // ---------- after the blow ----------
    const s = a.t - a.wind; if (a.kind === 'turn' && s < .55) e.face = a.from2 + TAU * soft(s / .5); want.fast = 16; want.twist = a.kind === 'sweep' && s < .3 ? 58 * a.side : 0; want.lean = a.kind === 'chop' && s < .5 ? 16 : 0;
    if (a.open && !a.stuck && s > .45) { a.stuck = true; cue(e, 'pull'); }
    if (a.t >= a.end) { e.act = null; want.twist = want.lean = 0; e.gcd = num(M.gap, e); if (chain) { const c = chain; chain = null; if (hyp(pp.x - x, pp.z - z) < M.far) begin(e, c.kind, c.again); } }
    return false;
  }
  function strike(e, p, a, m) {
    a.stage = 'after'; const pp = P(), dx = pp.x - p.x, dz = pp.z - p.z, d = hyp(dx, dz), off = Math.abs(wrap(Math.atan2(dx, dz) - e.face)); a.from2 = e.face; let hit = false;
    if (a.kind === 'sweep') { hit = d < m.reach && (off < m.half * RAD || d < .9); sfx('spin'); sfx('slam', { volume: .35 }); env.shake(.12); }
    if (a.kind === 'chop') { const f = dx * Math.sin(e.face) + dz * Math.cos(e.face), o = Math.abs(dx * Math.cos(e.face) - dz * Math.sin(e.face)); hit = f > -.4 && f < m.long && o < m.wide / 2 + .25; for (let s = 1.8; s < m.long; s += 1.1) env.splash?.(p.x + Math.sin(e.face) * s, p.z + Math.cos(e.face) * s, 9); sfx('slam'); sfx('handSlam', { volume: .6 }); env.shake(.42); }
    if (a.kind === 'turn') { hit = d < m.reach && airborne() < M.wave.clear; for (let i = 0; i < 12; i++) env.splash?.(p.x + Math.sin(i * .5236) * m.reach * .8, p.z + Math.cos(i * .5236) * m.reach * .8, 5); sfx('spin'); sfx('slam', { volume: .6 }); env.shake(.26); }
    if (hit) hurts(m.damage, m, p.x, p.z); const o = m.open ? num(m.open, e) : 0; a.open = o; a.end = a.wind + (o || num(m.after, e));
    if (num(m.wave, e)) { const f = a.kind === 'chop' ? m.long * .62 : 0; wave(p.x + Math.sin(e.face) * f, p.z + Math.cos(e.face) * f); }
    if (o) expose(o);
    // what follows: only from a blow that leaves him standing
    chain = null; if (!o) { if (a.kind === 'sweep' && ph(e) && !a.again) chain = { kind: 'sweep', again: true }; else { const S = M.strings[ph(e)][a.kind]; if (S && rand(0, 1) < S[0] && !(cds[S[1]] > 3)) chain = { kind: S[1], again: false }; } if (chain) a.end = a.wind + .5; }
  }
  // ---------- the leap: crouch, up, a shadow that waits for you, down ----------
  function fly(e, p, a, m, dt) {
    const pp = P(), up = m.crouch * (a.wind / num(m.wind, e)), land = a.wind; want.fast = 9; want.lean = a.t < up ? 20 : -14;
    if (a.t < up) { a.to = { x: pp.x, z: pp.z }; return false; }
    if (!a.up) { a.up = true; a.x = p.x; a.z = p.z; e.steady = true; sfx('jump'); sfx('roar', { volume: .5 }); env.splash?.(p.x, p.z, 30); a.mark = marks.add({ shape: 'circle', x: a.to.x, z: a.to.z, r: m.reach, wind: land - a.t }); }
    const k = clamp((a.t - up) / (land - up), 0, 1); if (k < m.follow) { const dx = pp.x - a.to.x, dz = pp.z - a.to.z, d = hyp(dx, dz), s = Math.min(d, 5.2 * dt); if (d > .01) { const nx = a.to.x + dx / d * s, nz = a.to.z + dz / d * s; if (env.canStand(nx, nz)) { a.to.x = nx; a.to.z = nz; a.mark.x = nx; a.mark.z = nz; a.mark.mesh.position.set(nx, .09, nz); } } }
    const g = 1 - (1 - k) ** 1.5; p.x = a.x + (a.to.x - a.x) * g; p.z = a.z + (a.to.z - a.z) * g; e.lift = m.high * 4 * k * (1 - k) * (1 - .12 * k);
    if (k > .62 && !a.cut) { a.cut = true; cue(e, 'chopDown', Math.max(.12, land - a.t)); }
    if (k < 1) return true;
    e.lift = 0; e.steady = false; a.stage = 'after'; a.open = num(m.open, e); a.end = a.wind + a.open; const d = hyp(pp.x - p.x, pp.z - p.z); if (d < m.reach) hurts(m.damage, m, p.x, p.z); for (let i = 0; i < 14; i++) env.splash?.(p.x + Math.sin(i * .449) * m.reach * .75, p.z + Math.cos(i * .449) * m.reach * .75, 6); sfx('slam', { big: true }); sfx('land'); env.shake(.6); if (num(m.wave, e)) wave(p.x, p.z); expose(a.open); return false;
  }
  function say2(e) { flashT = 0; flashAt = bone(e, 'weapon') || bone(e, 'head'); sfx('cardTick', { volume: FLASH.sound, pitch: 1.2 }); }
  return {
    has: k => list.includes(k), begin, run, hurts, get grace() { return grace; }, set grace(s) { grace = s; }, flash: say2,
    start(e) { e.g.traverse(o => { if (o.userData.ol) o.visible = false; });          // no black line around him: made for a camera high above, from here it scribbles over beard and anchor (like the giants of the Dandledown)
      for (const k of list) cds[k] = M[k].first || 0; told.clear(); seen.clear(); grace = behind = hug = 0; chain = null; want.twist = want.lean = 0; for (const q of rings) q.on = false; },
    // who he is after stands at his back for too long, or never leaves him
    tick(e, d, dt) { for (const k of list) cds[k] = Math.max(0, cds[k] - dt); const p = P(), off = Math.abs(wrap(Math.atan2(p.x - e.g.position.x, p.z - e.g.position.z) - e.g.rotation.y)) / RAD; behind = d < M.back.near && off > M.back.angle && !(e.exposed > 0) ? behind + dt : Math.max(0, behind - dt * 1.5); hug = d < M.hug.near && !(e.exposed > 0) ? hug + dt : Math.max(0, hug - dt * .8); },
    pick(e, d) { const i = ph(e); if (OWN) { if (d > 5.4) return null; if ((behind > M.back.limit[i] || hug > M.hug.limit[i]) && cds.sweep <= .4) return 'sweep'; if (cds.chop <= 0 && last !== 'chop') return 'chop'; return cds.sweep <= 0 ? 'sweep' : null; } if ((behind > M.back.limit[i] || hug > M.hug.limit[i]) && cds.turn <= 0 && d < M.turn.reach) return 'turn'; if (i && cds.leap <= 0) return 'leap'; if (d > 5.4) return null; if (cds.chop <= 0 && last !== 'chop') return 'chop'; return cds.sweep <= 0 ? 'sweep' : null; },
    // between two blows he turns after you, but he is big
    look(e, dt) { if (e.face == null) e.face = e.g.rotation.y; const p = P(), d = wrap(Math.atan2(p.x - e.g.position.x, p.z - e.g.position.z) - e.face), s = M.walkTurn * RAD * dt; e.face += clamp(d, -s, s); },
    update(e, dt) {
      t += dt; step = Math.min(.05, dt); now.value = t; grace = Math.max(0, grace - dt); marks?.update(dt); walls?.update(); if (e && !e.afterPose) e.afterPose = o => bend(o, step); if (e && !e.act) { want.twist = want.lean = 0; want.fast = 6; }
      const pp = P(), W = M.wave; for (const q of rings) { if (!q.on) { if (q.m.position.y > -50) q.m.position.y = -60; continue; } q.r += W.speed * dt; const a = Math.min(1, (q.r - W.from) * 2, (W.to - q.r) * .5); if (q.r >= W.to) { q.on = false; q.m.position.y = -60; continue; } q.m.position.set(q.x, env.groundY(q.x, q.z) + .02, q.z); q.m.scale.set(q.r, W.high * (.6 + .4 * a), q.r); q.u.a.value = a; const d = hyp(pp.x - q.x, pp.z - q.z); if (!q.hit && Math.abs(d - q.r) < W.thick) { if (airborne() > W.clear || env.groundY(pp.x, pp.z) > .5) { q.hit = true; } else if (st.dodge) { env.hurt(1); /* slips through: counts as a late dodge */ q.hit = true; } else if (hurts(W.damage, W, q.x, q.z)) q.hit = true; } }
      flashT += dt; if (flashT < FLASH.seconds && flashAt) { flashAt.getWorldPosition(v); const c = env.eye?.().position, f = c ? v.distanceTo(c) : 9, k = flashT / FLASH.seconds, s = 1.7 * FLASH.size * Math.max(1, f / 9) * (k < .3 ? .35 + k / .3 * .9 : 1.25 * (1 - (k - .3) / .7) + .05); flash.position.copy(v); flash.scale.set(s, s, 1); flash.material.rotation = k * .5; flash.material.opacity = graphics.reduceFlash ? .45 : 1; } else flash.position.y = -60;
    },
    clear() { marks?.clear(); walls?.clear(); for (const q of rings) { q.on = false; q.m.position.y = -60; } flash.position.y = -60; flashT = 9; chain = null; },
    // everything drawn once behind the loading screen (js/game/warmFight.js)
    warm() {
      begun(); const m = marks.add({ shape: 'circle', x: 0, z: 0, r: 2, wind: 9 }), all = [flash, m.mesh, ...(NEW.bossSigns ? [marks.add({ shape: 'safe', x: 0, z: 0, r: 2, wind: 9 }).mesh] : [])/* BOSS SIGNS: safe ground keeps the old paint, so both are made ready */, walls.mesh, ...rings.map(q => q.m)], was = all.map(o => o.frustumCulled); for (const o of all) o.frustumCulled = false; rings[0].u.a.value = 1;
      return () => { all.forEach((o, i) => { o.frustumCulled = was[i]; }); rings[0].u.a.value = 0; marks.clear(); };
    },
    hazards: () => [...(marks?.live || []).filter(m => !m.gone).map(m => ({ kind: m.shape, t: m.wind - m.age, m })), ...rings.filter(q => q.on && !q.hit).map(q => ({ kind: 'wave', q }))],
    get marks() { begun(); return marks; }, say(id, words) { if (!told.has(id)) { told.add(id); toast(words); } }, starOver(on) { flash.renderOrder = on || 12; }, get strings() { return chain; },
    get rings() { return rings.filter(q => q.on); },
  };
}
