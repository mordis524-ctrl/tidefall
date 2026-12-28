// RARES: very rare, much tougher enemies (numbers and colors in js/data/rares.js, pure rules in js/rares/rareRules.js,
// looks in js/rares/rareLooks.js). A separate kind from elites: a spawn is a rare or an elite, never both.
// main.js calls (lines marked // RARES:): maybe(e) on a normal wave spawn BEFORE elites.maybe(e) (true = it became a rare),
// onKill(e), update(dt, t) every frame, clear() when a run resets.
// All rare state sits on the enemy (e.rare). Loot goes through ctx.onRareStone / ctx.onRareWeapon (main.js owns the pouch and the Bag).
import * as THREE from 'three';
import { RARE_RULES as K, RARE_LOOK as L } from '../data/rares.js';
import { named } from '../elites.js';   // LEVELS
import { rollRare, canBeRare, applyRareStats, rollRareLoot } from './rareRules.js';
import { tintBody, pulseBody, disposeBody, makeBeam, makeGround, makeTag, barMaterial, flare, makeDropMarker, updateDropMarker, disposeDropMarker } from './rareLooks.js';

// LATER: special attacks and abilities. One brain per id listed in RARE_RULES.abilities: (e, dt, ctx) => void.
// Elites can share these brains the same way (ELITE_RULES would list its own ids).
const ABILITIES = {};

export function createRares(ctx) {
  const { scene, enemies, sfx, rng } = ctx;
  const live = [], drops = [];
  const stats = { spawned: 0, kills: 0, lastLoot: null, sounds: [] };
  const bar = barMaterial();
  const play = n => { stats.sounds.push(n); if (stats.sounds.length > 20) stats.sounds.shift(); sfx(n); };

  function resize(e, k) {
    for (const c of e.g.children) { if (c.isSprite) c.position.y *= k; else c.scale.multiplyScalar(k); }
    if (e.crab?.userData.flipY) e.crab.userData.flipY *= k;
    e.def.size = (e.def.size || 1) * k;
  }

  // Turn enemy e into a rare (no roll). Returns true when it became one.
  function makeRare(e) {
    if (!canBeRare(e)) return false;
    applyRareStats(e);
    resize(e, K.size);
    e.fg.material = bar;
    const top = e.fg.position.y, size = e.def.size || 1;
    const body = tintBody(e);
    const beam = makeBeam(); beam.position.y = top * .55; e.g.add(beam);
    const ground = makeGround(ctx.glowTex, size); e.g.add(ground);
    const tag = makeTag(named(e.def)); tag.position.y = top + .5; e.g.add(tag);
    e.rare = { body, beam, ground, tag, top, ph: rng() * 6.28 };
    live.push(e); stats.spawned++;
    flare(ctx, e.g.position.x, e.g.position.z, top);
    play('rareSpawn');
    ctx.toast?.(`A ${e.def.name} appears!`);
    return true;
  }
  // Roll a normal wave spawn. ?rare (ctx.all) makes every one a rare; ?elite alone (ctx.off) turns rares off.
  function maybe(e) {
    if (!canBeRare(e) || !rollRare(rng, { force: ctx.all, off: ctx.off })) return false;
    return makeRare(e);
  }

  // Kill: extra gold, a Tidestone every time, a chance at a Rare-or-better weapon; the drop gets its own beam and sound.
  function onKill(e) {
    const r = e.rare; if (!r) return;
    const x = e.g.position.x, z = e.g.position.z;
    ctx.burst(x, 1.2, z, new THREE.Color(L.color).multiplyScalar(1.3), 30);
    hide(r);
    const loot = rollRareLoot(rng);
    for (let i = 0; i < loot.coins; i++) ctx.dropGold?.(x + (rng() - .5) * 1.4, z + (rng() - .5) * 1.4, e);   // SCALING: e = coin value follows its level
    if (loot.stone) ctx.onRareStone?.(e, x, z);
    const item = loot.weapon ? ctx.onRareWeapon?.(e, loot.weapon, x, z) : null;
    const mk = makeDropMarker(ctx, x, z);
    drops.push({ mk, item, life: L.drop.life });
    play('rareDrop');
    stats.kills++; stats.lastLoot = { ...loot, item: item ? item.it?.name || true : null };
  }
  function hide(r) {
    if (r.gone) return; r.gone = true;
    r.tag.material.map.dispose();   // the tag's own canvas (the ground pool shares the game's glow texture: never dispose that)
    for (const o of [r.beam, r.ground, r.tag]) { o.parent?.remove(o); o.traverse(c => { if (!c.isSprite) c.geometry?.dispose(); c.material?.dispose(); }); }
  }

  // ---------- every frame ----------
  function update(dt, t) {
    for (let i = live.length - 1; i >= 0; i--) {
      const e = live[i], r = e.rare;
      if (!enemies.includes(e)) { hide(r); disposeBody(r.body); live.splice(i, 1); continue; }
      if (e.dead) continue;
      const pulse = .5 + .5 * Math.sin(t * L.pulse + r.ph);
      pulseBody(r.body, pulse);
      const show = Math.min(1, e.spawn);
      r.beam.material.uniforms.a.value = L.beam.opacity * (.7 + .3 * pulse) * show;
      r.ground.userData.pool.material.opacity = (.35 + .3 * pulse) * show;
      r.ground.userData.ring.material.opacity = (.3 + .35 * pulse) * show; r.ground.userData.ring.rotation.y += dt * .5;
      for (const id of K.abilities) ABILITIES[id]?.(e, dt, ctx);   // LATER: rare abilities
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.life -= dt;
      const onGround = d.item ? ctx.itemOnGround?.(d.item) : false;
      const show = onGround || d.life > 0;
      updateDropMarker(d.mk, dt, t, show);
      if (!show && d.mk.fade < .02) { disposeDropMarker(d.mk); drops.splice(i, 1); }
    }
  }
  function clear() {
    for (const e of live) { hide(e.rare); disposeBody(e.rare.body); } live.length = 0;
    for (const d of drops) disposeDropMarker(d.mk); drops.length = 0;
  }

  // SPEED: under the loading screen (js/game/warmFight.js): the light column once, and one frame with every kind of body in a rare's paint
  const warm = () => [makeBeam(), makeGround(ctx.glowTex, 1), makeTag('Rare')];
  function tryOn(bodies) {
    const was = []; for (const b of bodies) b.traverse(o => { if (o.isMesh) was.push([o, o.material]); });
    const done = bodies.map(b => tintBody({ g: b })); return () => { for (const [o, m] of was) o.material = m; for (const d of done) disposeBody(d); };
  }
  return { warm, tryOn, maybe, makeRare, onKill, update, clear, stats, live: () => live.length, drops: () => drops.length };
}
