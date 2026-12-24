// ABILITY ENGINE: each effect type is coded once here. It reads its numbers from the ability's data
// (js/data/abilityUpgrades.js) and its looks from the ability's `look` block (ids from the Animation Library,
// js/data/animations.js). So a Firebolt copied into a Poison Bolt only needs a new data entry and a new look.
//
// Rules only: no Three.js and no page code, so a future co-op server can run the same rules.
// The game hands in a `world` with:
//   targets()                              living enemies as [{ref, x, z, r}]
//   alive(ref)                             false once that enemy is gone
//   hit(ref, amount, from, knockback, stun, weight) deal damage (the game adds crits, buffs and damage numbers)
//   feel(weight, x, z)                     the player feels a hit land: once per cast, not once per enemy (js/data/hitFeel.js)
//   solid(x, z)                            true for walls, rock and water edges (projectiles stop there)
//   look(id, {x, z, follow, level, overrides}) play an animation; `follow` is an object with x, z and done that it tracks
//   sound(name)
//   ended(a, refs)                         the last strike of an area landed on these enemies (Nightfall's step)
//   told(ref, id, o)                       an enemy got a status (js/status/store.js); it changes nothing here
//   slow(ref, fraction, seconds)           slow an enemy's movement (0.3 = 30% slower)
//   canStand(x, z)                         true where the hero may stand
//   moveCaster(x, z)                       put the hero there (blinks)
//
// The caster is {x, z, dmg, level}: position, current hero damage, and the ability's rank + 1 (level 1-4 looks).
// TO ADD AN EFFECT TYPE: write a function with the same shape as bolt() below and list it in EFFECTS.

import { createMageTree } from './mageTree.js';   // MAGE SPLITS: the Mage's Awakenings and Apexes

const DEFAULT_SPEED = 16, DEFAULT_HIT = .6, STEP = .4;

export function createAbilityEngine(world) {
  const live = [];

  // Projectiles: projectileSplash (Firebolt) bursts on the first enemy it touches, at a wall, or at full range;
  // lineProjectile (Piercing Shot) passes through up to maxTargets enemies.
  function bolt(a, c, aim, pierce) {
    let ux = aim.x - c.x, uz = aim.z - c.z; const d = Math.hypot(ux, uz) || 1; ux /= d; uz /= d;
    const p = {
      a, c, ux, uz, pierce, x: c.x + ux * .6, z: c.z + uz * .6, travelled: 0,
      range: a.rangeM ?? 10, speed: a.speedMps ?? DEFAULT_SPEED,
      r: pierce ? (a.widthM ?? 1) / 2 : (a.hitRadiusM ?? DEFAULT_HIT),
      left: pierce ? (a.maxTargets ?? 1) : 1, hits: new Set(), done: false,
    };
    world.look(a.look?.travel, { x: p.x, z: p.z, follow: p, level: c.level, overrides: { duration: p.range / p.speed + .25 } });
    world.sound(a.look?.sound ?? 'arrow');
    live.push({ update: dt => moveBolt(p, dt), stop: () => { p.done = true; } });
    return true;
  }

  function moveBolt(p, dt) {
    const { a, c } = p;
    let go = p.speed * dt;
    while (go > 0 && !p.done) {
      const s = Math.min(STEP, go); go -= s;
      p.x += p.ux * s; p.z += p.uz * s; p.travelled += s;
      if (world.solid(p.x, p.z)) { if (!p.pierce) (a.land || burst)(p); p.done = true; break; }
      for (const t of world.targets()) {
        if (p.hits.has(t.ref) || Math.hypot(t.x - p.x, t.z - p.z) > p.r + t.r) continue;
        p.hits.add(t.ref);
        if (!p.pierce) { (a.land || burst)(p, t.ref); p.done = true; break; }
        world.hit(t.ref, c.dmg * (a.damageMultiplier ?? 1), { x: p.x - p.ux, z: p.z - p.uz }, a.knockback ?? 1.5, a.stunSeconds ?? 0, a.weight, a.id);
        if (p.hits.size === 1) world.feel?.(a.weight, t.x, t.z);
        world.look(a.look?.impact, { x: t.x, z: t.z, level: c.level });
        if (--p.left <= 0) { p.done = true; break; }
      }
      if (!p.done && p.travelled >= p.range) { if (!p.pierce) (a.land || burst)(p); p.done = true; }
    }
    return p.done;
  }

  // The burst at the end of a projectileSplash: full damage to the enemy it struck, splash damage around it,
  // and an optional burn (damage over time) on everything it touched.
  function burst(p, direct) {
    const { a, c } = p, R = a.splashRadiusM ?? 0, from = { x: p.x - p.ux, z: p.z - p.uz };
    world.look(a.look?.impact, { x: p.x, z: p.z, level: c.level, overrides: R ? { radius: R } : {} });
    world.sound(a.look?.impactSound ?? 'slam');
    const touched = [];
    if (direct) { world.hit(direct, c.dmg * (a.damageMultiplier ?? 1), from, a.knockback ?? 2, a.stunSeconds ?? 0, a.weight, a.id, a.basic); touched.push(direct); }
    if (R > 0) for (const t of world.targets()) {
      if (t.ref === direct || Math.hypot(t.x - p.x, t.z - p.z) > R + t.r) continue;
      world.hit(t.ref, c.dmg * (a.splashDamageMultiplier ?? .5), { x: p.x, z: p.z }, a.knockback ?? 2, 0, a.weight, a.id);
      touched.push(t.ref);
    }
    if (touched.length) world.feel?.(a.weight, p.x, p.z);
    const per = c.dmg * (a.burnDamageMultiplierPerTick ?? 0);
    if (per > 0 && a.burnSeconds > 0) for (const ref of touched) burn(ref, per, a.burnSeconds, a.burnTickSeconds ?? 1, a);
  }

  function burn(ref, per, seconds, every, a) {
    let left = seconds, tick = every;
    world.told?.(ref, 'burn', { left: () => left, hurt: per, every, from: a.name });
    live.push({ update: dt => {
      if (!world.alive(ref)) return true;
      left -= dt; tick -= dt;
      if (tick <= 0) { tick += every; world.hit(ref, per, null, 0, 0, 'none', a.id); }
      return left <= 0;
    }, stop() {} });
  }

  // Everything within radius of a point: damage, optional slow and stun, a look on each one hit. Returns how many.
  function blast(a, c, x, z, R, mult, from = { x, z }) {
    let n = 0;
    for (const t of world.targets()) {
      if (Math.hypot(t.x - x, t.z - z) > R + t.r) continue;
      world.hit(t.ref, c.dmg * mult, from, a.knockback ?? 0, a.stunSeconds ?? 0, a.weight, a.id);
      if (a.slowFraction > 0 && a.slowSeconds > 0) world.slow(t.ref, a.slowFraction, a.slowSeconds, a.quiet, a.name);
      world.look(a.look?.impact, { x: t.x, z: t.z, level: c.level });
      n++;
    }
    if (n && !a.felt && !a.quiet) world.feel?.(a.weight, x, z);
    return n;
  }

  // Frost Nova: an instant blast around the hero that damages and slows.
  function nova(a, c) {
    const R = a.radiusM ?? 4;
    world.look(a.look?.cast, { x: c.x, z: c.z, level: c.level, overrides: { radius: R } });
    world.look(a.look?.ring, { x: c.x, z: c.z, level: c.level, overrides: { radius: R } });
    world.sound(a.look?.sound ?? 'slam');
    // delaySeconds: the damage waits for the picture (Wildheart Bloom hits when the petals open), and lands where it was cast
    const { x, z } = c, blow = () => { if (a.look?.blowSound) world.sound(a.look.blowSound); blast(a, c, x, z, R, a.damageMultiplier ?? 1); };
    if (a.delaySeconds > 0) { let left = a.delaySeconds; live.push({ update: dt => { if ((left -= dt) > 0) return false; blow(); return true; }, stop() {} }); }
    else blow();
    return true;
  }

  // Arc Step / Shadowstep: blink toward the aim point (up to rangeM, stopping short of walls), then a blast on arrival.
  function blink(a, c, aim) {
    let dx = aim.x - c.x, dz = aim.z - c.z; const d = Math.hypot(dx, dz);
    // A zero-range ward pulses in place, even with the cursor directly over the hero.
    if (a.rangeM === 0) return nova({ ...a, look: { ...a.look, ring: a.look.arrive } }, c);
    if (d < .01) return false;
    const go = Math.min(d, a.rangeM ?? 6); dx /= d; dz /= d;
    let x = c.x, z = c.z;
    for (let s = .25; s <= go + 1e-6; s += .25) { const nx = c.x + dx * s, nz = c.z + dz * s; if (!world.canStand(nx, nz)) break; x = nx; z = nz; }
    world.look(a.look?.cast, { x: c.x, z: c.z, level: c.level });
    world.moveCaster(x, z); a.landed?.({ x, z });   // MAGE SPLITS: Thunder Landing starts here
    world.look(a.look?.arrive, { x, z, level: c.level, overrides: { radius: a.radiusM ?? 2 } });
    world.sound(a.look?.sound ?? 'jump');
    blast(a, c, x, z, a.radiusM ?? 2, a.damageMultiplier ?? 1);
    return true;
  }

  // Stormfall / Arrow Rain / Venom Cloud: an area at the aim point (up to castRangeM away) that strikes every tickSeconds
  // for durationSeconds. Each tick hits everything inside and plays the tick look on one random enemy in the area (or a random spot).
  function field(a, c, aim) {
    let x = aim.x, z = aim.z; const d = Math.hypot(x - c.x, z - c.z), max = a.castRangeM ?? 10;
    if (d > max) { x = c.x + (x - c.x) / d * max; z = c.z + (z - c.z) / d * max; }
    const R = a.radiusM ?? 4, every = a.tickSeconds ?? .5;
    const duration = a.durationSeconds ?? 3;
    // leadSeconds: a strike is drawn that long before it lands, and the whole cast ends that much later.
    const lead = a.leadSeconds ?? 0, last = Math.ceil(duration / every - 1e-6) - 1;
    let elapsed = 0, pulse = 0, shown = 0, felt = !!a.quiet;   // quiet = its own pictures shake the camera
    const inside = () => world.targets().filter(t => Math.hypot(t.x - x, t.z - z) <= R + t.r);
    world.look(a.look?.area, { x, z, level: c.level, overrides: { radius: R, duration, ...(a.quiet ? { every, lead, strikes: last + 1 } : {}) } });
    world.sound(a.look?.sound ?? 'warcry');
    // what one strike looks like: every enemy at once (strike, last), or one random enemy or spot (tick)
    function show(n) {
      const hit = inside(), all = n === last && a.look?.last || a.look?.strike;
      if (all) world.look(all, { x, z, level: c.level, overrides: { radius: R, lead, at: hit.slice(0, 12).map(t => [+(t.x - x).toFixed(2), +(t.z - z).toFixed(2)]) } });
      else {
        const at = hit.length ? hit[Math.floor(Math.random() * hit.length)] : (() => { const ang = Math.random() * 6.283, r = Math.sqrt(Math.random()) * R; return { x: x + Math.cos(ang) * r, z: z + Math.sin(ang) * r }; })();
        world.look(a.look?.tick, { x: at.x, z: at.z, level: c.level, ...(lead ? { overrides: { fall: lead } } : {}) });
      }
      const sound = n === last && a.look?.lastSound || a.look?.tickSound; if (sound) world.sound(sound);
    }
    live.push({ update: dt => {
      elapsed += dt;
      // Count from time zero, excluding the end boundary even on a long frame. Each strike shows first, then lands.
      while (every > 0) {
        const draw = shown <= last ? shown * every : Infinity, land = pulse <= last ? pulse * every + lead : Infinity;
        if (Math.min(draw, land) > elapsed) break;
        if (draw <= land) { show(shown++); continue; }
        pulse++;
        // only the first strike that lands shakes the camera; the ones after it are light
        if (blast({ ...a, felt, weight: felt && a.weight === 'medium' ? 'light' : a.weight, look: { ...a.look, impact: null } }, c, x, z, R, a.damageMultiplierPerTick ?? .5)) felt = true;
        if (pulse > last) world.ended?.(a, inside().map(t => t.ref));
      }
      return elapsed >= duration + lead;
    }, stop() {} });
    return true;
  }

  // Lock the cone to the cast point. Enemies can move out between cuts.
  function arcMultiHit(a, c, aim) {
    const facing = Math.atan2(aim.x - c.x, aim.z - c.z);
    const edge = Math.cos(a.arcDegrees * Math.PI / 360);
    let hits = 0, next = 0, felt = false;
    function strike(dt) {
      next -= dt;
      if (next > 0) return false;
      next += a.intervalSeconds;
      world.sound(a.look.sound);
      world.look(a.look.cast, { x: c.x, z: c.z, level: c.level,
        overrides: { radius: a.rangeM, duration: .22 } });
      for (const t of world.targets()) {
        const dx = t.x - c.x, dz = t.z - c.z;
        if (Math.hypot(dx, dz) > a.rangeM + t.r) continue;
        if ((dx || dz) && Math.cos(Math.atan2(dx, dz) - facing) < edge) continue;
        world.hit(t.ref, c.dmg * a.damageMultiplierPerHit, c, 0, 0, hits + 1 >= a.hits ? a.weight : 'light', a.id); felt = true;   // the last cut lands hardest
      }
      if (felt && hits + 1 >= a.hits) world.feel?.(a.weight, c.x, c.z);
      return ++hits >= a.hits;
    }
    if (!strike(0)) live.push({ update: strike, stop() {} });
    return true;
  }

  const EFFECTS = {
    arcMultiHit,
    projectileSplash: (a, c, aim) => bolt(a, c, aim, false),
    lineProjectile: (a, c, aim) => bolt(a, c, aim, true),
    radialDamageSlow: (a, c) => nova(a, c),
    blinkImpact: (a, c, aim) => blink(a, c, aim),
    groundPulseDamage: (a, c, aim) => field(a, c, aim),
  };

  const mage = createMageTree({ world, live, bolt, burst, nova, blink });   // MAGE SPLITS

  return {
    handles: effect => Object.hasOwn(EFFECTS, effect),
    cast: (a, caster, aim) => mage.cast(a, caster, aim) ?? EFFECTS[a.effect]?.(a, caster, aim) ?? false,
    update(dt) { for (let i = live.length - 1; i >= 0; i--) if (live[i].update(dt)) live.splice(i, 1); },
    clear() { for (const x of live) x.stop(); live.length = 0; mage.clear(); },
    waiting: id => mage.waiting(id), again: id => mage.again(id), guard: () => mage.guard(),   // MAGE SPLITS: Way Back's second press, Snowed In
  };
}
