// SOULS: the in-world side. Soul orbs drop on death (rarity color, soft chime); walk over one to collect it.
// main.js makes one with createSouls(ctx) and calls the hooks below (each call in main.js is marked // SOULS:).
// Rules live in soulState.js, numbers in js/data/souls.js, powers in soulPowers.js, screens in soulUi.js.
import * as THREE from 'three';
import { SOULS, SOUL_RARITY, SOUL_RULES } from '../data/souls.js';
import { soulState, addSoul, markSeen, killChance, rollBoss, refreshBonuses, altarHint } from './soulState.js';
import { createSoulPowers } from './soulPowers.js';

export function createSouls(ctx) {
  const { scene, glowTex, groundY, player, sfx, burst, ringFx, rng } = ctx;
  const mul = ctx.lucky ? SOUL_RULES.luckyMul : 1;
  const orbs = [];
  const powers = createSoulPowers(ctx);
  const hero = () => ctx.hero();

  // ---------- orbs ----------
  const coreGeo = new THREE.SphereGeometry(.26, 18, 14), moteGeo = new THREE.SphereGeometry(.05, 6, 5);
  function dropOrb(id, x, z) {
    const col = new THREE.Color(SOUL_RARITY[SOULS[id].rarity].color), g = new THREE.Group();
    // Colors stay under ~0.8 brightness so bloom keeps the rarity color (a bright core would wash to white).
    const core = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(.85), transparent: true, opacity: .92 }));
    const heart = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({ color: col.clone().lerp(new THREE.Color('#ffffff'), .5).multiplyScalar(.8) })); heart.scale.setScalar(.45); core.add(heart);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col.clone().multiplyScalar(.8), transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.scale.setScalar(1.5);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col.clone().multiplyScalar(.7), transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(3.2);
    const motes = [];
    for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(moteGeo, new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(.9) })); motes.push(m); g.add(m); }
    const pool = new THREE.Mesh(new THREE.RingGeometry(.25, .55, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending }));
    g.add(core, glow, halo); g.position.set(x, groundY(x, z), z); scene.add(g, pool); pool.position.set(x, groundY(x, z) + .05, z);
    orbs.push({ id, g, core, glow, halo, motes, pool, t: 0, ph: rng() * 6 });
    sfx('soulChime');
    burst(x, 1, z, col.clone().multiplyScalar(1.2), 14);
  }
  function collect(o, i) {
    const h = hero(); orbs.splice(i, 1); removeOrb(o);
    if (!h) return;
    const d = SOULS[o.id], got = addSoul(h, o.id), pp = player.position, col = new THREE.Color(SOUL_RARITY[d.rarity].color);
    sfx(got.first ? 'soulFirst' : 'soulGet');
    ringFx(pp.x, pp.z, .3, 2.6, col, .6, groundY(pp.x, pp.z) + .1); burst(pp.x, 1.3, pp.z, col.clone().multiplyScalar(1.3), 22);
    if (got.first) { ctx.banner?.('Soul found!'); ctx.toast?.(`${d.name} · new in your Soul Codex`);
      if (altarHint(h)) setTimeout(() => ctx.toast?.('Put it on your Soul Altar in town: press O'), 3200); }   // owner Dec 21: say where souls go
    else ctx.toast?.(`+1 ${d.name} (${soulState(h).owned[o.id]} held)`);
    // Cosmetic souls unlock an aura (js/looks/heroLooks.js); the toast only shows when it was new.
    if (got.aura && ctx.unlockAura?.(h, got.aura)) { setTimeout(() => ctx.toast?.('A new aura stirs around you'), 1700); }
    refreshBonuses(h); ctx.changed?.();
  }
  function removeOrb(o) { scene.remove(o.g, o.pool); o.g.traverse(m => m.material?.dispose()); o.pool.material.dispose(); o.pool.geometry.dispose(); }

  // ---------- hooks ----------
  function setHero(h) { if (h) soulState(h); refreshBonuses(h); }
  function seen(type) { const h = hero(); if (h && SOULS[type] && markSeen(h, type)) ctx.changed?.(); }
  // any death (main.js killEnemy). Bosses go through onBossKill.
  function onKill(e) {
    if (e.lab) return;
    powers.onKill(e);
    if (e.def?.boss || e.elite?.child) return;
    if (rng() < killChance(e.soulOf || e.type, !!e.elite, mul)) dropOrb(e.soulOf || e.type, e.g.position.x + (rng() - .5), e.g.position.z + (rng() - .5));
  }
  // boss death: one boss token, then the boss soul / legendary roll.
  function onBossKill(e) {
    const h = hero(); if (!h) return;
    const s = soulState(h); s.tokens += SOUL_RULES.tokensPerBoss;
    const got = rollBoss(e.type, rng, mul), x = e.g.position.x, z = e.g.position.z;
    got.forEach((id, i) => dropOrb(id, x + (i ? 1.6 : -1.2), z + 2.2));
    setTimeout(() => ctx.toast?.(`+${SOUL_RULES.tokensPerBoss} boss token (${s.tokens}) · spend them at the Spirit Medium`), 2600);
    ctx.changed?.();
  }
  function update(dt, t) {
    powers.update(dt, t);
    const pp = player.position;
    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i]; o.t += dt;
      const rise = Math.min(1, o.t * 2.5), y = groundY(o.g.position.x, o.g.position.z);
      o.g.position.y = y + .15 + rise * (.85 + Math.sin(t * 2.2 + o.ph) * .12);
      const p = .5 + .5 * Math.sin(t * 3 + o.ph);
      o.glow.material.opacity = .35 + .2 * p; o.halo.material.opacity = .12 + .1 * p; o.pool.material.opacity = .14 + .12 * p;
      o.motes.forEach((m, k) => { const a = t * 1.8 + k * 1.2566 + o.ph; m.position.set(Math.cos(a) * .55, Math.sin(t * 2 + k) * .25, Math.sin(a) * .55); });
      const d = Math.hypot(o.g.position.x - pp.x, o.g.position.z - pp.z);
      if (o.t > .7 && d < 3) { const k = Math.min(1, dt * 5); o.g.position.x += (pp.x - o.g.position.x) * k; o.g.position.z += (pp.z - o.g.position.z) * k; o.pool.visible = false; }
      if (o.t > .7 && d < 1) collect(o, i);
    }
  }
  function clear() { while (orbs.length) removeOrb(orbs.pop()); powers.clear(); }

  return { setHero, seen, onKill, onBossKill, update, clear, dropOrb,
    onCast: powers.onCast, onHit: powers.onHit, onHurt: powers.onHurt, powers, orbs: () => orbs.length };
}
