// CLEAR BLOWS (switch `clearBlows`): what the body of a land's own creature says on top of its poses, for the camera behind the hero.
//   before a blow   he leans away, swells, holds still and trembles; a white flash tells the moment to dodge
//   being hit       he gives way in the direction of the blow and springs back; the third hit bends him twice as far
//   knocked out     a blow that was broken by a hit ends in a puff, and he needs a moment
// Only looks, but for SLOWER and BROKEN.rest. Numbers: js/data/blows.js. foes.js calls it; nothing here knows the kinds by name.
import * as THREE from 'three';
import { BROKEN, FLASH, GIVE, QUIET, SLOWER, STRIKE, TIMES, WIND } from '../../data/blows.js'; import { NEW } from '../../data/newLooks.js';
import { createMarkWalls } from '../../fx/markWalls.js';
import { LIVE_MARKS } from '../../fx/giantFx.js';
import { graphics } from '../../graphics/preferences.js';

const RAD = Math.PI / 180, soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function star() {          // four long points and a round heart: reads as "now" at 12 pixels
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.translate(64, 64); const R = g.createRadialGradient(0, 0, 0, 0, 0, 30); R.addColorStop(0, FLASH.core); R.addColorStop(.45, FLASH.color); R.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = R; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill();
  g.fillStyle = FLASH.core; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -62); g.quadraticCurveTo(3, -9, 9, 0); g.lineTo(-9, 0); g.quadraticCurveTo(-3, -9, 0, -62); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function createTells(W) {
  const walls = createMarkWalls({ scene: W.scene, player: { position: W.P } }), map = star(), stars = [];
  for (let i = 0; i < FLASH.most; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending })); s.renderOrder = 12; s.position.set(W.P.x, -60, W.P.z); s.userData.painted = s.userData.noOutline = s.userData.rareFx = true; W.scene.add(s); stars.push({ s, t: 9, f: null }); }
  const tall = f => (f.e.def.tall || 2) * f.big;
  // QUIET FOES: a warm light that grows at his head while he winds up. Made once, then only moved
  const Q = NEW.quietFoes ? QUIET : null, glints = []; if (Q) for (let i = 0; i < Q.glint.most; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: Q.glint.color, transparent: true, depthWrite: false, toneMapped: false, fog: false /* not additive: that vanished on bright sand */ })); s.name = 'glint'; s.renderOrder = 11; s.position.set(W.P.x, -60, W.P.z); s.userData.painted = s.userData.noOutline = s.userData.rareFx = true; W.scene.add(s); glints.push({ s, f: null }); }
  const lands = f => Q?.lands[f.state]?.(f.long) ?? f.long;          // seconds until the blow
  function glint(f, w) { const q = glints.find(q => q.f === f) || glints.find(q => !q.f); if (!q) return; q.f = f; q.up = w.up; q.k = f.t / lands(f); q.on = 2; }
  function flash(f, up) {
    if (Math.hypot(f.e.g.position.x - W.P.x, f.e.g.position.z - W.P.z) > FLASH.near) return; const q = stars.find(q => q.t >= FLASH.seconds) || stars.reduce((a, b) => a.t > b.t ? a : b); q.t = 0; q.f = f; q.bone = null; q.up = up; W.sfx('cardTick', { volume: FLASH.sound, pitch: 1.5 });
  }
  // world bosses have brains of their own (js/boss/giantKit.js): every warning of theirs that hurts gets its flash on the giant's brow
  const brow = new WeakMap(), told = new WeakSet(), v = new THREE.Vector3();
  function giants() {
    for (const list of LIVE_MARKS) { if (list === W.marks.live) continue; for (const m of list) {
      if (told.has(m) || m.gone || !m.share || m.wind - m.age > FLASH.before || m.wind < .5) continue; told.add(m); let best = null, d = FLASH.giantNear;
      for (const e of W.enemies) if (!e.dead && e.def?.giant && !e.def.giantPart && e.g.visible) { const l = Math.hypot(e.g.position.x - W.P.x, e.g.position.z - W.P.z); if (l < d) { d = l; best = e; } }
      if (!best) continue; let b = brow.get(best); if (b === undefined) { b = null; best.g.traverse(o => { if (o.isBone && !b && /^head$/i.test(o.name)) b = o; }); brow.set(best, b); } if (!b) continue;
      const q = stars.find(q => q.t >= FLASH.seconds) || stars[0]; if (stars.some(q => q.t < .12 && q.bone === b)) continue; q.t = 0; q.f = null; q.bone = b; W.sfx('cardTick', { volume: FLASH.sound, pitch: 1.2 });
    } }
  }
  return {
    walls, slower: f => SLOWER[f.kind]?.[f.state],
    // after pose(): f = the creature's record (foes.js). Everything is added to what the pose has set this frame
    body(f, dt) {
      const m = f.B.man, L = lands(f), w = f.t < L + .05 || !Q ? WIND[f.kind]?.[f.state] : null, hit = STRIKE[f.kind]?.[f.state], q = f.tell ??= { lean: 0, v: 0, side: 0, vs: 0, sq: 0, hp: f.e.hp, k: 0, w: null, said: null };
      m.scale.set(1, 1, 1);          // the poses of these bodies never touch it, so it would add up
      // ---------- winding up ----------
      q.k += ((w ? soft(f.t / L / TIMES.in) : 0) - q.k) * Math.min(1, dt * (w ? 30 : 16)); if (w) q.w = w;
      if (q.k > .004 && q.w) {
        const a = q.w, k = q.k, near = w ? soft((f.t / L - TIMES.shake) / (1 - TIMES.shake)) : 0, tr = f.B.steady ? 0 : near * TIMES.tremble * RAD * (Math.floor(f.t * 60) % 2 ? 1 : -1);
        m.rotation.x -= a.back * (Q ? Q.back : 1) * RAD * k; m.rotation.z += tr; m.position.z -= a.pull * (Q ? Q.pull : 1) * k; const g = 1 + (Q ? a.swell * Q.swell + Q.more : a.swell) * k; m.scale.set(m.scale.x * g, m.scale.y * g * (1 - a.low * k), m.scale.z * g);
      }
      if (hit && f.t < hit[0]) { const k = Math.sin(Math.min(1, f.t / hit[0]) * Math.PI); m.rotation.x += hit[1] * RAD * k; m.position.z += hit[2] * k; }
      if (w && q.said !== f.a && L - f.t < FLASH.before) { q.said = f.a; flash(f, w.up); } if (!w) q.said = null; if (Q && w && f.t / L > Q.glint.from && L - f.t > FLASH.before * .5) glint(f, w);
      // ---------- being hit ----------
      if (f.e.hp < q.hp - .5 && !f.e.dead) {
        const p = f.e.g.position, big = (f.e.stun || 0) > .3, weight = (GIVE.kind[f.kind] ?? 1) * (f.e.elite ? GIVE.elite : 1), a = Math.atan2(p.x - W.P.x, p.z - W.P.z) - f.e.g.rotation.y, d = (big ? GIVE.big : GIVE.lean) * RAD * weight * 6.28 * GIVE.beats * .55;
        q.v += Math.cos(a) * d; q.vs -= Math.sin(a) * d; q.sq = 1;
      } q.hp = f.e.hp;
      const O = 6.28 * GIVE.beats, h = Math.min(dt, .033); q.v += (-O * O * q.lean - 2 * GIVE.loose * O * q.v) * h; q.lean += q.v * h; q.vs += (-O * O * q.side - 2 * GIVE.loose * O * q.vs) * h; q.side += q.vs * h; q.sq = Math.max(0, q.sq - dt * 7);
      if (Math.abs(q.lean) + Math.abs(q.side) > .002) { m.rotation.x += q.lean; m.rotation.z += q.side; } if (q.sq > 0) { const s = GIVE.squash * q.sq * (f.e.elite ? .5 : 1); m.scale.set(m.scale.x * (1 + s), m.scale.y * (1 - s), m.scale.z * (1 + s)); }
      m.updateMatrixWorld?.(true);
    },
    // his blow was knocked out of him (js/land/foes/foes.js, think): the host says how long he rests
    broken(f) { const p = f.e.g.position; f.cd = Math.max(f.cd, BROKEN.rest); W.bits.spray('dust', p.x, tall(f) * .7, p.z, BROKEN.bits, ['#fff6d2', '#ffd76a'], { speed: 2.6, up: 1.6, size: .34, life: .45, pull: .6 }); W.sfx('comboReady', { volume: BROKEN.sound }); for (const q of stars) if (q.f === f && f) q.t = 9; },
    update(dt) {
      for (const q of glints) { if (!q.f) continue; if (q.on-- <= 0 || q.f.e.dead) { q.f = null; q.s.position.y = -60; continue; } const p = q.f.e.g.position, cam = W.eye?.position, dx = cam ? cam.x - p.x : 0, dz = cam ? cam.z - p.z : 1, l = Math.hypot(dx, dz) || 1, out = .5 * q.f.big, u = soft((q.k - Q.glint.from) / (1 - Q.glint.from)), far = Math.hypot(p.x - W.P.x, p.z - W.P.z) > Q.glint.far;
        q.s.position.set(p.x + dx / l * out, far ? -60 : p.y + tall(q.f) * q.up, p.z + dz / l * out); q.s.scale.setScalar((Q.glint.size[0] + (Q.glint.size[1] - Q.glint.size[0]) * u) * (1 + .12 * Math.sin(q.k * 60))); q.s.material.rotation = q.k * 2.4; q.s.material.opacity = .35 + .6 * u; }
      walls.update(); giants(); for (const q of stars) { q.t += dt; const k = q.t / FLASH.seconds; if (k >= 1 || !q.bone && (!q.f || q.f.e.dead)) { if (q.s.position.y > -50) q.s.position.y = -60; q.f = q.bone = null; continue; }
        if (q.bone) q.bone.getWorldPosition(v); const p = q.bone ? v : q.f.e.g.position, big = q.bone ? FLASH.giant : 1, y = q.bone ? .9 : tall(q.f) * q.up, cam = W.eye?.position, dx = cam ? cam.x - p.x : 0, dz = cam ? cam.z - p.z : 1, l = Math.hypot(dx, dz) || 1, out = q.bone ? 2.2 : .55 * q.f.big; q.s.position.set(p.x + dx / l * out, p.y + y, p.z + dz / l * out); const far = cam ? Math.hypot(dx, dz) : 9, s = big * FLASH.size * Math.max(1, far / 9) * (k < .3 ? .35 + k / .3 * .9 : 1.25 * (1 - (k - .3) / .7) + .05); q.s.scale.set(s, s, 1); q.s.material.rotation = k * .5; q.s.material.opacity = (q.bone ? .75 : 1) * (graphics.reduceFlash ? .45 : 1); }
    },
    clear() { for (const q of glints) { q.f = null; q.s.position.y = -60; } walls.clear(); for (const q of stars) { q.t = 9; q.f = null; q.s.position.y = -60; } },
  };
}
