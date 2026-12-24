// SKILL TREE in combat: what the Warrior's Awakenings, Apexes and passives do while fighting.
// The numbers come from js/data/skillTree.js (they ride on kit[k].tree, see js/skills.js loadout); main.js calls these
// hooks where the effect happens (tagged SKILLTREE:). Nothing here draws menus.
//
//   const tc = createTreeCombat({ st, enemies, player, kit, hero, damageEnemy, slowEnemy, engine, play, sfx, burst, num, minions, wards });
//   tc.hitMul(e)                 hero hit multiplier (Open Wounds, Crusher, Executioner)
//   tc.afterCleave(hits, a, aim) Rending Cleave bleed, Tidal Cleave wave
//   tc.spinFrame(dt) / tc.spinHits(n)   Cyclone pull / Iron Whirl heal; the spin's end burst runs from tick()
//   tc.landed(a, at)             Earthshaker cracks, Aftershock, Stand Together
//   tc.dodgeFrame(d)             Riptide Roll hits
//   tc.hurtMul(), tc.spinFree()  Iron Whirl / Iron Guard damage cut; Unstoppable (no slow or freeze while spinning)
//   tc.afterCast(k, a)           Momentum, Battle Rhythm (cooldown), Double Step charges
//   tc.onKill(e), tc.moveMul(), tc.statMul(stat), tc.tick(dt), tc.clear()
import * as THREE from 'three';
import { treeBonus, passiveDef } from './skillTree.js';
import { status } from './status/store.js';   // STATUS

export function createTreeCombat(c) {
  const { st, enemies, player } = c;
  const T = k => c.kit()?.[k]?.tree || null;
  const pb = stat => treeBonus(c.hero(), stat);
  let quakes = [], spinWas = 0;
  const dodge = { ch: 2, re: 0 };
  const red = new THREE.Color(2.6, .2, .25), sea = new THREE.Color(.3, 1.8, 2.4), gold = new THREE.Color(2.6, 1.9, .6);

  function hitMul(e) {
    let m = 1;
    const q = T('Q');
    if (q?.bleedingDamageBonus && e.bleed?.t > 0) m += q.bleedingDamageBonus;           // Open Wounds
    if (e.stun > 0 || e.slowT > 0 || e.flip > 0) m += pb('vsControlled');                 // Crusher
    const ex = passiveDef(c.hero(), 'vsLow');
    if (ex && e.hp < e.max * ex.below) m += pb('vsLow');                                 // Executioner
    return m;
  }

  function afterCleave(hits, a, aim) {
    const q = a.tree; if (!q) return;
    if (q.bleedFraction) for (const e of hits) if (!e.dead) {                              // Rending Cleave
      const total = st.dmg * a.damageMultiplier * q.bleedFraction;
      e.bleed = { dps: total / q.bleedSeconds, t: q.bleedSeconds, tick: .5, acc: 0 };
      status.set(e, 'bleed', { left: () => e.bleed?.t || 0, hurt: () => (e.bleed?.dps || 0) * (c.takes?.(e) ?? 1), from: a.name });   // STATUS
    }
    if (q.waveDamageMultiplier) {                                                         // Tidal Cleave (Undertow pulls)
      c.engine.cast({ effect: 'lineProjectile', rangeM: q.waveRangeM, widthM: q.waveWidthM, maxTargets: 99, speedMps: q.waveSpeedMps,
        damageMultiplier: q.waveDamageMultiplier, knockback: q.waveKnockback, look: { travel: 'tideWave', sound: 'spin' } },
      { x: player.position.x, z: player.position.z, dmg: st.dmg, level: (a.rank || 0) + 1 }, aim);
    }
  }

  function tickBleeds(dt) {
    for (const e of enemies) {
      const b = e.bleed; if (!b || e.dead || e.dying) continue;
      b.t -= dt; b.acc += b.dps * dt; b.tick -= dt;
      if (b.tick <= 0 || b.t <= 0) {
        b.tick = .5;
        const raw = Math.round(b.acc), amt = Math.round(raw * (c.takes?.(e) ?? 1)); b.acc -= raw;   // BOSS RULES: bosses shrug some of it off
        if (amt > 0) { e.hp -= amt; c.bled?.(e, amt); c.num(String(amt), e.g.position, 'bleed'); c.burst(e.g.position.x, 1, e.g.position.z, red, 3); if (e.hp <= 0) c.kill(e); }
      }
      if (b.t <= 0) e.bleed = null;
    }
  }

  function spinFrame(dt) {
    const w = st.spinA?.tree || T('W'); if (!w?.pullRadiusM) return;                      // Cyclone
    if (c.pulls?.(w.pullRadiusM, w.pullMps, dt)) return;                                  // CO-OP: the host's browser moves the enemies
    pullTo(player.position, w.pullRadiusM, w.pullMps, dt);
  }
  function pullTo(p, radius, mps, dt) {
    for (const e of enemies) {
      if (e.dead) continue;
      const dx = p.x - e.g.position.x, dz = p.z - e.g.position.z, d = Math.hypot(dx, dz);
      if (d > radius || d < 1.3) continue;
      const pull = mps * dt * (e.def?.boss ? .25 : 1) / d;
      e.g.position.x += dx * pull; e.g.position.z += dz * pull;
    }
  }
  function spinHits(n) {
    const w = st.spinA?.tree; if (!w?.spinHealPerHit || !n) return;                       // Iron Whirl
    st.hp = Math.min(st.maxHp, st.hp + st.maxHp * w.spinHealPerHit * n);
  }
  function spinEnd() {
    const a = st.spinA, w = a?.tree; if (!w?.endBurstMultiplier) return;                 // Eye of the Storm
    const p = player.position;
    c.sfx('warcry'); c.play('impact', p, { radius: w.endBurstRadiusM, color: [2.6, 1.9, .6] });
    for (const e of enemies) if (!e.dead && e.g.position.distanceTo(p) < w.endBurstRadiusM) c.damageEnemy(e, st.dmg * w.endBurstMultiplier, p, w.endBurstKnockback, 0, false, null, 'heavy');
  }

  function landed(a, at) {
    const q = a.tree; if (!q) return;
    const near = enemies.filter(e => !e.dead && e.g.position.distanceTo(at) < a.radiusM).length;
    if (q.crackSeconds) c.engine.cast({ effect: 'groundPulseDamage', weight: 'none', castRangeM: 0.01, radiusM: q.crackRadiusM, durationSeconds: q.crackSeconds,   // Earthshaker
      tickSeconds: q.crackTickSeconds, damageMultiplierPerTick: q.crackDamagePerTick, slowFraction: q.crackSlow, slowSeconds: .8,
      look: { area: 'groundCrack', tick: null, sound: 'land' } }, { x: at.x, z: at.z, dmg: st.dmg, level: (a.rank || 0) + 1 }, { x: at.x, z: at.z });
    if (q.aftershockMultiplier) quakes.push({ t: q.aftershockDelay, x: at.x, z: at.z, r: a.radiusM, m: q.aftershockMultiplier * a.damageMultiplier });   // Aftershock
    if (q.shareShield) {                                                                  // Stand Together
      const amount = Math.round(a.selfShieldDamageMultiplier * st.dmg);
      c.minions?.shieldAll?.(amount, a.shieldSeconds);
      if (c.companion) c.companion.shield = Math.max(c.companion.shield || 0, Math.round(amount * .5));
      if (near >= q.refundMinHits) st.cd.E = Math.max(0, (st.cd.E || 0) - q.refundSeconds);
    }
  }

  function dodgeFrame(d) {
    const s = T('S'); if (!s?.rollDamageMultiplier) return;                              // Riptide Roll
    d.hit ??= new Set();
    const p = player.position;
    for (const e of enemies) {
      if (e.dead || d.hit.has(e) || e.g.position.distanceTo(p) > s.rollRadiusM) continue;
      d.hit.add(e);
      c.damageEnemy(e, st.dmg * s.rollDamageMultiplier, p, 1.5);
      if (!e.dead) c.slowEnemy(e, s.rollSlow, s.rollSlowSeconds);
      c.burst(e.g.position.x, .6, e.g.position.z, sea, 5);
    }
  }

  const spinFree = () => st.spin > 0 && !!st.spinA?.tree?.spinUnstoppable;              // Unstoppable
  function hurtMul() {
    let m = c.engine.guard?.() ?? 1;   // MAGE SPLITS: Snowed In
    if (st.spin > 0 && st.spinA?.tree?.spinDamageReduction) m *= 1 - st.spinA.tree.spinDamageReduction;   // Iron Whirl
    const g = passiveDef(c.hero(), 'surroundedDr');                                      // Iron Guard
    if (g && pb('surroundedDr') > 0) {
      const p = player.position;
      if (enemies.filter(e => !e.dead && e.g.position.distanceTo(p) < g.radiusM).length >= g.near) m *= 1 - pb('surroundedDr');
    }
    return m;
  }

  function afterCast(k, a) {
    if (pb('momentum') > 0) st.momentumT = passiveDef(c.hero(), 'momentum').seconds;     // Momentum
    const cdr = pb('cdr'); if (cdr > 0) st.cd[k] *= 1 - cdr;                              // Battle Rhythm
    const s = k === 'S' && a.tree?.charges > 1;                                          // Double Step: two charges
    if (s) {
      if (dodge.ch === a.tree.charges) dodge.re = st.cd.S;                               // start the recharge on the first use
      dodge.ch--;
      st.cd.S = dodge.ch > 0 ? .25 : dodge.re;
    }
  }
  function tickDodge(dt) {
    const s = T('S');
    if (!(s?.charges > 1)) { dodge.ch = 2; return; }
    if (dodge.ch >= s.charges) return;
    dodge.re -= dt;
    if (dodge.re <= 0) { dodge.ch++; dodge.re = dodge.ch < s.charges ? c.kit().S.cooldownSeconds * (1 - pb('cdr')) : 0; }
    if (dodge.ch === 0) st.cd.S = Math.max(0, dodge.re);
  }

  function onKill(e) {
    const h = pb('healOnKill'); if (h > 0 && !st.dead) st.hp = Math.min(st.maxHp, st.hp + st.maxHp * h);   // Second Wind
  }
  const moveMul = () => st.momentumT > 0 ? 1 + pb('momentum') : 1;
  const statMul = stat => 1 + pb(stat);

  function tick(dt) {
    tickBleeds(dt);
    tickDodge(dt);
    if (st.momentumT > 0) st.momentumT -= dt;
    for (let i = quakes.length - 1; i >= 0; i--) {
      const q = quakes[i]; if ((q.t -= dt) > 0) continue;
      quakes.splice(i, 1);
      const at = new THREE.Vector3(q.x, player.position.y, q.z);
      c.sfx('land'); c.play('impact', at, { radius: q.r * 1.15 });
      for (const e of enemies) if (!e.dead && e.g.position.distanceTo(at) < q.r) c.damageEnemy(e, st.dmg * q.m, at, 4, .3);
    }
    if (spinWas > 0 && st.spin <= 0) { c.pulls?.(0, 0, 0); spinEnd(); }
    spinWas = st.spin;
  }
  function clear() { quakes = []; dodge.ch = 2; dodge.re = 0; st.momentumT = 0; for (const e of enemies) e.bleed = null; }

  return { hitMul, afterCleave, spinFrame, pullTo, spinHits, landed, dodgeFrame, hurtMul, spinFree, afterCast, onKill, moveMul, statMul, tick, clear, charges: () => dodge.ch };
}
