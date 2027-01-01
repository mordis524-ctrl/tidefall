// SOULS: the powers souls give while they sit on the Soul Altar (numbers in js/data/souls.js).
// Minion: Ghost Shipmate (ghost sailor ally), Frost Burst (when hit). Boss: Ghost Cannon Salvo (ultimate),
// Icicle Chunks (area abilities), Forge Heat (hits build heat), Undying Tide (legendary, saves you at low health).
// Soul damage goes through ctx.damageEnemy with petHit = true (no crits, and it never feeds Forge Heat).
import * as THREE from 'three';
import { soulPower } from './soulState.js';
import { status } from '../status/store.js';   // STATUS
import { roundUp } from '../roundUp.js';

export function createSoulPowers(ctx) {
  const { scene, glowTex, groundY, player, st, enemies, sfx, burst, ringFx, num, rng } = ctx;
  const cd = { ghostShipmate: 0, frostBurst: 0, icicleChunks: 0, undyingTide: 0 };
  const ghosts = [], chunks = [], balls = [];
  let heat = 0, heatGlow = null, guard = 0;   // guard = seconds of Undying Tide protection left
  const alive = () => enemies.filter(e => !e.dead && !e.peace/* PEACE */ && e.spawn >= 1);
  const hitEnemy = (e, amt, from, kb = 0, stun = 0, kind = 'hit') => ctx.damageEnemy(e, Math.max(1, Math.round(amt)), from, kb, stun, true, null, 'none', kind);
  const slowEnemy = (e, f, sec) => { if (e.def?.boss) return; e.baseSpd ??= e.spd; e.slowT = Math.max(e.slowT || 0, sec); e.spd = e.baseSpd * (1 - f); status.set(e, 'chill', { seconds: sec, slow: f, from: 'Your souls' }); };
  const nearest = (p, r) => { let best = null, bd = r; for (const e of alive()) { const d = Math.hypot(e.g.position.x - p.x, e.g.position.z - p.z); if (d < bd) { bd = d; best = e; } } return best; };
  const area = (x, z, r, fn) => { for (const e of alive()) if (Math.hypot(e.g.position.x - x, e.g.position.z - z) < r + .4 * (e.def?.size || 1)) fn(e); };

  // ---------- Ghost Shipmate ----------
  const ghostMat = new THREE.MeshBasicMaterial({ color: '#4fb8dc', transparent: true, opacity: .6, depthWrite: false });   // normal blending: additive washed to white under bloom
  function spawnGhost(P) {
    const pp = player.position, g = new THREE.Group();
    const m = ctx.spawnModel?.('sailor');
    if (m) { m.body.traverse(o => { if (o.isMesh) { if (o.userData.ol) o.visible = false; else o.material = ghostMat; } }); g.add(m.body); }
    else { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.3, .7, 4, 10), ghostMat); b.position.y = .8; g.add(b); }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#5fd8ff', transparent: true, opacity: .45, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.position.y = 1; halo.scale.setScalar(2.4); g.add(halo);
    const a = rng() * 6.28; g.position.set(pp.x + Math.cos(a) * 1.2, groundY(pp.x, pp.z), pp.z + Math.sin(a) * 1.2); scene.add(g);
    ghosts.push({ g, m, halo, t: P.seconds + (P.rank - 1), atk: .3, P });
    burst(g.position.x, 1, g.position.z, new THREE.Color('#7fe6ff'), 16); sfx('soulGhost'); num('Ghost Shipmate!', g.position, 'heal');
  }
  function updGhosts(dt) {
    for (let i = ghosts.length - 1; i >= 0; i--) {
      const gh = ghosts[i], p = gh.g.position; gh.t -= dt; gh.atk -= dt;
      const fade = Math.min(1, gh.t * 2); gh.halo.material.opacity = .45 * fade;
      if (gh.t <= 0) { burst(p.x, 1, p.z, new THREE.Color('#7fe6ff'), 10); scene.remove(gh.g); ghosts.splice(i, 1); continue; }
      const e = nearest(p, 12); let moving = false;
      const tx = e ? e.g.position.x : player.position.x - 1, tz = e ? e.g.position.z : player.position.z - 1;
      const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1, reach = e ? 1.1 + .35 * (e.def?.size || 1) : 1.6;
      if (d > reach) { const sp = 5.5 * dt; p.x += dx / d * sp; p.z += dz / d * sp; moving = true; }
      else if (e && gh.atk <= 0) { gh.atk = gh.P.every; hitEnemy(e, st.dmg * gh.P.damage * gh.P.mul, p, .8); burst(e.g.position.x, 1, e.g.position.z, new THREE.Color('#9ff0ff'), 6); sfx('swing'); }
      p.y = groundY(p.x, p.z) + .1 + Math.sin(gh.t * 4) * .06;
      gh.g.rotation.y = Math.atan2(dx, dz);
      if (gh.m) { if (gh.m.run) gh.m.run.timeScale = moving ? 1.4 : .3; gh.m.mixer.update(dt); }
    }
  }

  // ---------- Frost Burst ----------
  function frostBurst(P) {
    const pp = player.position; cd.frostBurst = P.cooldown; sfx('freeze');
    ringFx(pp.x, pp.z, .4, P.radius, new THREE.Color(.45, 1.1, 1.5), .5, groundY(pp.x, pp.z) + .12);
    burst(pp.x, 1, pp.z, new THREE.Color(.6, 1.3, 1.6), 20);
    area(pp.x, pp.z, P.radius, e => { hitEnemy(e, st.dmg * P.damage * P.mul, pp, 2, 0, 'frost'); slowEnemy(e, P.slow, P.slowSeconds); });
  }

  // ---------- Ghost Cannon Salvo ----------
  const ballGeo = new THREE.SphereGeometry(.45, 14, 10);
  function salvo(P) {
    const pp = player.position, n = P.shots + Math.floor((P.rank - 1) / 2);
    const targets = alive().filter(e => e.g.position.distanceTo(pp) < 15).sort((a, b) => a.g.position.distanceTo(pp) - b.g.position.distanceTo(pp));
    for (let i = 0; i < n; i++) {
      const e = targets[i % Math.max(1, targets.length)];
      const x = e ? e.g.position.x + (rng() - .5) * .6 : pp.x + (rng() - .5) * 9, z = e ? e.g.position.z + (rng() - .5) * .6 : pp.z - 3 - rng() * 5;
      const m = new THREE.Mesh(ballGeo, new THREE.MeshBasicMaterial({ color: '#2f8f8a', transparent: true, opacity: .9 }));
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#3fd8c4', transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending }));
      sp.scale.setScalar(2.2); m.add(sp); m.visible = false; scene.add(m);
      // landing mark: a ghostly ring that closes in while the ball falls
      const mark = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#36cdb8', transparent: true, opacity: 0, depthWrite: false }));
      mark.position.set(x, groundY(x, z) + .08, z); scene.add(mark);
      balls.push({ m, mark, x, z, t: -i * P.gap, fall: .6, P });
    }
    sfx('soulCannon');
  }
  function updBalls(dt) {
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i]; b.t += dt; if (b.t < 0) continue;
      const k = Math.min(1, b.t / b.fall), y = groundY(b.x, b.z);
      b.mark.material.opacity = .25 + .6 * k; b.mark.scale.setScalar(b.P.radius * (1.4 - .4 * k));
      b.m.visible = true; b.m.position.set(b.x - 3 * (1 - k), y + .4 + 6.5 * (1 - k) * (1 - k), b.z + 1.5 * (1 - k));
      if (k < 1) continue;
      sfx('slam'); ringFx(b.x, b.z, .3, b.P.radius * 1.1, new THREE.Color(.25, 1.05, .95), .55, y + .1);
      ringFx(b.x, b.z, .2, b.P.radius * .6, new THREE.Color(.6, 1.2, 1.1), .35, y + .12);
      burst(b.x, .6, b.z, new THREE.Color(.35, 1.2, 1.1), 22);
      scene.remove(b.mark); b.mark.geometry.dispose(); b.mark.material.dispose();
      area(b.x, b.z, b.P.radius, e => hitEnemy(e, st.dmg * b.P.damage * b.P.mul, { x: b.x, z: b.z }, 3));
      ctx.shake?.(.12);
      scene.remove(b.m); b.m.material.dispose(); b.m.children[0].material.dispose(); balls.splice(i, 1);
    }
  }

  // ---------- Icicle Chunks ----------
  const iceGeo = new THREE.OctahedronGeometry(.45, 0), iceMat = new THREE.MeshToonMaterial({ color: '#bfefff', emissive: '#2a7fb0', transparent: true, opacity: .92, gradientMap: ctx.toonRamp });
  function icicles(P, cx, cz) {
    cd.icicleChunks = P.cooldown;
    for (let i = 0; i < P.count; i++) {
      const a = i / P.count * Math.PI * 2 + rng(), r = .6 + rng() * 1.4, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      const m = new THREE.Mesh(iceGeo, iceMat.clone()); m.scale.set(.8, 1.9, .8); m.rotation.set((rng() - .5) * .5, rng() * 3, (rng() - .5) * .5);
      m.position.set(x, groundY(x, z) - .8, z); scene.add(m);
      chunks.push({ m, x, z, t: 0, tick: 0, P });
    }
    sfx('iceSpike');
  }
  function updChunks(dt) {
    for (let i = chunks.length - 1; i >= 0; i--) {
      const c = chunks[i], P = c.P; c.t += dt; c.tick -= dt;
      const y = groundY(c.x, c.z), up = Math.min(1, c.t * 6), end = Math.max(0, (c.t - P.life + .4) / .4);
      c.m.position.y = y - .8 + up * 1.15 - end * .9; c.m.material.opacity = .92 * (1 - end);
      if (c.t >= P.life) { burst(c.x, .4, c.z, new THREE.Color(.7, 1.3, 1.6), 6); scene.remove(c.m); c.m.material.dispose(); chunks.splice(i, 1); continue; }
      if (c.tick <= 0) { c.tick = P.tick; area(c.x, c.z, P.radius * .6, e => { hitEnemy(e, st.dmg * P.damage * P.mul, null, 0, 0, 'frost'); slowEnemy(e, P.slow, 1); }); }
    }
  }

  // ---------- Forge Heat ----------
  function heatUp(P) {
    heat++;
    if (!heatGlow) { heatGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ff7a2a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); heatGlow.position.y = 1; heatGlow.scale.setScalar(2.2); player.add(heatGlow); }
    if (heat < P.heat) return;
    heat = 0; const pp = player.position, y = groundY(pp.x, pp.z);
    sfx('soulFire'); ctx.shake?.(.15);
    ringFx(pp.x, pp.z, .4, P.radius, new THREE.Color(1.6, .7, .2), .5, y + .12);
    ringFx(pp.x, pp.z, .2, P.radius * .7, new THREE.Color(1.5, 1.1, .4), .4, y + .14);
    burst(pp.x, 1, pp.z, new THREE.Color(1.6, .6, .15), 28);
    area(pp.x, pp.z, P.radius, e => hitEnemy(e, st.dmg * P.damage * P.mul, pp, 3, 0, 'burn'));
  }

  // ---------- hooks (main.js calls these through createSouls) ----------
  function onKill() { const P = soulPower('ghostShipmate'); if (P && cd.ghostShipmate <= 0 && rng() < P.chance) { cd.ghostShipmate = P.cooldown; spawnGhost(P); } }
  // k = Q W E R; eff = the ability's effect type; at = aim point
  function onCast(k, eff, at) {
    if (k === 'S' || eff === 'dodge') return;
    if (k === 'R') { const P = soulPower('ghostSalvo'); if (P) salvo(P); }
    const P = soulPower('icicleChunks');
    if (P && cd.icicleChunks <= 0) {
      const pp = player.position, self = ['movingPulseDamage', 'rallyImpact', 'arcDamage'].includes(eff);
      let x = self ? pp.x : at?.x ?? pp.x, z = self ? pp.z : at?.z ?? pp.z;
      const d = Math.hypot(x - pp.x, z - pp.z); if (d > 10) { x = pp.x + (x - pp.x) / d * 10; z = pp.z + (z - pp.z) / d * 10; }
      icicles(P, x, z);
    }
  }
  // the hero hit an enemy (not pets, not souls)
  function onHit() { const P = soulPower('forgeHeat'); if (P) heatUp(P); }
  // the hero took d damage (st.hp already lowered). Runs before the death check, so Undying Tide can save the hero.
  function onHurt(d) {
    const F = soulPower('frostBurst'); if (F && cd.frostBurst <= 0) frostBurst(F);
    const T = soulPower('undyingTide');
    if (T && cd.undyingTide <= 0 && st.hp < st.maxHp * T.below) {
      cd.undyingTide = T.cooldown; const h = roundUp(st.maxHp * T.heal * T.mul);
      st.hp = Math.min(st.maxHp, Math.max(st.hp, 0) + h); st.invuln = Math.max(st.invuln || 0, 1); guard = T.protect;
      const pp = player.position; num('+' + h, pp, 'heal'); sfx('soulTide'); ctx.banner?.('Undying Tide!');
      ringFx(pp.x, pp.z, .3, 4, new THREE.Color(.4, 1.3, 1.6), .8, groundY(pp.x, pp.z) + .12); burst(pp.x, 1.2, pp.z, new THREE.Color(.5, 1.5, 1.7), 30);
    }
  }
  function update(dt, t) {
    for (const k in cd) cd[k] = Math.max(0, cd[k] - dt);
    if (guard > 0 && (guard -= dt) <= 0 && st.invuln === 1) st.invuln = 0;   // Undying Tide wears off (1 = ours; test modes use bigger numbers)
    updGhosts(dt); updBalls(dt); updChunks(dt);
    if (heatGlow) { const P = soulPower('forgeHeat'); const f = P ? heat / P.heat : 0; heatGlow.material.opacity = f * f * (.55 + .15 * Math.sin(t * 12)); if (!P) heat = 0; }
  }
  function clear() {
    for (const g of ghosts) scene.remove(g.g); ghosts.length = 0;
    for (const b of balls) scene.remove(b.m, b.mark); balls.length = 0;
    for (const c of chunks) scene.remove(c.m); chunks.length = 0;
    heat = 0; guard = 0; for (const k in cd) cd[k] = 0;
  }
  return { onKill, onCast, onHit, onHurt, update, clear, get heat() { return heat; }, get rest() { return soulPower('undyingTide') ? cd.undyingTide : 0; } };
}
