// MAGE SPLITS (switch `mageSplits`): what the six Awakenings of the Mage do, and their Apexes. Rules only: no Three.js, no page code.
// The ability engine (js/abilityEngine.js) hands a cast over when the ability carries one of these picks (a.tree.awakening).
// Numbers: MAGE_SPLITS in js/data/skillTree.js. Looks: the entries marked MAGE SPLITS in js/data/animations.js.
//
//   const mage = createMageTree({ world, live, bolt, burst, nova, blink });
//   mage.cast(a, c, aim)     true / false like any cast, or undefined = not one of these, cast it the usual way
//   mage.waiting(id)         0..1 = this ability can be pressed again (share of the time left), 0 = it can't (Way Back)
//   mage.again(id)           the second press
//   mage.guard()             what incoming damage is multiplied with (Snowed In)
//   mage.clear()
//
// It uses these world hooks on top of the engine's own:
//   caster()                  the hero right now: { x, z, dead }
//   freeze(ref, seconds)      stuck in ice; false when this enemy can't be frozen (bosses)
//   canReturn(x, z)           may the hero jump back there (standable, and not behind a shut gate)
//   sooner(id, seconds)       this ability is ready that much sooner
//   self(id, o)               a status on the hero (js/status/store.js)
//
// A look that rides on something gets a rider: { x, z, done } with ux, uz, speed 0, so co-op can carry it along (js/coop/sharedLooks.js).

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const rider = (x, z) => ({ x, z, ux: 0, uz: 0, speed: 0, rides: true, done: false });

export function createMageTree({ world, live, bolt, burst, nova, blink }) {
  let back = null, winter = null;   // the spark of Way Back, the ring of Walking Winter
  const at = ref => world.targets().find(t => t.ref === ref);
  const add = (update, stop = () => {}) => live.push({ update, stop });
  const within = (p, R) => world.targets().filter(t => far(t, p) <= R + t.r);
  const after = (seconds, f) => { let left = seconds; add(dt => { if ((left -= dt) > 0) return false; f(); return true; }); };

  // ---------- Firebolt: Cinder Fan (Ember Trail) ----------
  function cinderFan(a, c, aim) {
    const m = a.tree, ang = Math.atan2(aim.x - c.x, aim.z - c.z), d = Math.max(1, far(aim, c)), patches = [];
    const small = { ...a, weight: 'light', damageMultiplier: a.damageMultiplier * m.fanDamage, splashDamageMultiplier: a.splashDamageMultiplier * m.fanSplash,
      splashRadiusM: m.fanSplashM, knockback: (a.knockback ?? 2) * .5, look: { ...a.look, travel: 'cinderBolt', impact: 'cinderPop' } };
    if (m.trailSeconds) small.land = (p, ref) => { burst(p, ref); burning(a, c, patches, p); };
    for (let i = 0; i < m.fanBolts; i++) {
      const w = ang + (i - (m.fanBolts - 1) / 2) * m.fanDegrees * Math.PI / 180;
      bolt(i ? { ...small, look: { ...small.look, sound: '' } } : small, c, { x: c.x + Math.sin(w) * d, z: c.z + Math.cos(w) * d }, false);
    }
    return true;
  }
  // The patches of one cast burn together: standing in two of them hurts no more than standing in one.
  function burning(a, c, patches, p) {
    const m = a.tree, first = !patches.length;
    patches.push({ x: p.x, z: p.z, left: m.trailSeconds });
    world.look('cinderPatch', { x: p.x, z: p.z, level: c.level, overrides: { radius: m.trailRadiusM, duration: m.trailSeconds } });
    if (!first) return;
    let tick = m.trailTickSeconds;
    add(dt => {
      for (const q of patches) q.left -= dt;
      if ((tick -= dt) <= 0) {
        tick += m.trailTickSeconds;
        for (const t of world.targets()) if (patches.some(q => q.left > -dt && far(t, q) <= m.trailRadiusM + t.r)) {
          world.told?.(t.ref, 'burn', { seconds: m.trailTickSeconds + .2, hurt: c.dmg * m.trailDamagePerTick, every: m.trailTickSeconds, from: a.name });
          world.hit(t.ref, c.dmg * m.trailDamagePerTick, null, 0, 0, 'none', a.id);
        }
      }
      return patches.every(q => q.left <= 0);
    });
  }

  // ---------- Firebolt: Slow Fuse (Pass It On) ----------
  function slowFuse(a, c, aim) {
    const m = a.tree;
    return bolt({ ...a, land(p, ref) {
      if (ref) { world.hit(ref, c.dmg * a.damageMultiplier * m.stickDamage, { x: p.x - p.ux, z: p.z - p.uz }, 0, 0, 'light', a.id); world.sound('hit'); }
      ember(ref, p, m.fuseSeconds, 'fuseEmber', spot => {
        blow(a, c, spot, ref, m.fuseRadiusM, m.fuseDamage, m.fuseOthers, 'fuseBlast', a.weight);
        if (m.passCount) {
          const near = within(spot, m.passReachM).filter(t => t.ref !== ref && world.alive(t.ref)).sort((x, y) => far(x, spot) - far(y, spot)).slice(0, m.passCount);
          for (const t of near) {
            world.look('emberHop', { x: spot.x, z: spot.z, level: c.level, overrides: { dx: t.x - spot.x, dz: t.z - spot.z } });
            ember(t.ref, t, m.passFuseSeconds, 'fuseEmberSmall', s => blow(a, c, s, t.ref, m.passRadiusM, m.passDamage, m.passDamage * .5, 'cinderPop', 'light'));
          }
        }
      });
    } }, c, aim, false);
  }
  // An ember on an enemy (or on the ground, without ref). It stays where the enemy fell when he dies first.
  function ember(ref, p, seconds, look, then) {
    const e = rider(p.x, p.z), t0 = ref && at(ref); if (t0) { e.x = t0.x; e.z = t0.z; }
    let left = seconds;
    world.look(look, { x: e.x, z: e.z, follow: e, overrides: { duration: seconds + .1, ...(ref ? {} : { up: .35 }) } });
    add(dt => {
      const t = ref && at(ref); if (t) { e.x = t.x; e.z = t.z; }
      if ((left -= dt) > 0) return false;
      e.done = true; then({ x: e.x, z: e.z }); return true;
    }, () => { e.done = true; });
  }
  function blow(a, c, p, ref, R, own, others, look, weight) {
    world.look(look, { x: p.x, z: p.z, level: c.level, overrides: { radius: R } });
    world.sound(a.look?.impactSound ?? 'slam');
    let n = 0;
    for (const t of within(p, R)) { world.hit(t.ref, c.dmg * a.damageMultiplier * (t.ref === ref ? own : others), p, a.knockback ?? 2, 0, weight, a.id); n++; }
    if (n) world.feel?.(weight, p.x, p.z);
  }

  // ---------- Frost Nova: Deep Freeze (Shatter) ----------
  function deepFreeze(a, c) {
    const m = a.tree, R = a.radiusM, held = [], reached = within(c, R);
    nova({ ...a, slowFraction: 0, slowSeconds: 0 }, c);
    for (const t of reached) {
      if (!world.alive(t.ref)) continue;
      if (world.freeze(t.ref, m.freezeSeconds)) held.push({ ref: t.ref, x: t.x, z: t.z });
      else if (a.slowFraction > 0) world.slow(t.ref, a.slowFraction, a.slowSeconds, a.quiet, a.name);
    }
    if (!m.shatterDamage || !held.length) return true;
    let left = m.freezeSeconds;
    add(dt => {
      const now = world.targets(), fallen = [];
      for (let i = held.length - 1; i >= 0; i--) {
        const h = held[i], t = now.find(q => q.ref === h.ref); if (t) { h.x = t.x; h.z = t.z; }
        if (!world.alive(h.ref)) { held.splice(i, 1); fallen.push(h); }
      }
      for (const h of fallen) {
        world.look('frostShatter', { x: h.x, z: h.z, level: c.level, overrides: { radius: m.shatterRadiusM } }); world.sound('shatter');
        for (const t of within(h, m.shatterRadiusM)) world.hit(t.ref, c.dmg * a.damageMultiplier * m.shatterDamage, h, 1, 0, 'light', a.id);
      }
      // whoever a burst just killed does not burst as well, so a pack never goes off like a string of firecrackers
      if (fallen.length) for (let i = held.length - 1; i >= 0; i--) if (!world.alive(held[i].ref)) held.splice(i, 1);
      return (left -= dt) <= 0 || !held.length;
    });
    return true;
  }

  // ---------- Frost Nova: Walking Winter (Snowed In) ----------
  function walkingWinter(a, c) {
    const m = a.tree;
    nova({ ...a, damageMultiplier: a.damageMultiplier * m.firstHit }, c);
    if (winter) { winter.ring.done = true; winter.left = 0; }   // a second cast takes over from the first
    const w = winter = { ring: rider(c.x, c.z), left: m.winterSeconds, guard: m.winterGuard || 0 };
    let tick = m.winterTickSeconds;
    world.look('winterRing', { x: c.x, z: c.z, follow: w.ring, level: c.level, overrides: { radius: m.winterRadiusM, duration: m.winterSeconds } });
    if (w.guard) world.self?.('snowedIn', { left: () => winter === w ? w.left : 0, cut: w.guard, from: a.name });
    const end = () => { w.ring.done = true; w.left = 0; if (winter === w) winter = null; };
    add(dt => {
      const me = world.caster(); if (me.dead || w.left <= 0) { end(); return true; }
      w.ring.x = me.x; w.ring.z = me.z; tick -= dt;
      if (tick <= 1e-6) {
        tick += m.winterTickSeconds;
        for (const t of within(me, m.winterRadiusM)) {
          world.hit(t.ref, c.dmg * a.damageMultiplier * m.winterDamagePerTick, null, 0, 0, 'none', a.id);
          if (world.alive(t.ref)) world.slow(t.ref, a.slowFraction, m.winterTickSeconds + .3, true, a.name);
        }
      }
      if ((w.left -= dt) > 1e-6) return false;
      end(); return true;
    }, end);
    return true;
  }

  // ---------- Arc Step: Way Back (Live Wire) ----------
  function wayBack(a, c, aim) {
    const m = a.tree;
    if (!blink({ ...a, damageMultiplier: a.damageMultiplier * m.backArrive }, c, aim)) return false;
    drop();
    const b = back = { a, c, id: a.id, x: c.x, z: c.z, left: m.backSeconds, total: m.backSeconds, spark: rider(c.x, c.z), was: null };
    world.look('wayBackSpark', { x: c.x, z: c.z, follow: b.spark, level: c.level, overrides: { duration: m.backSeconds } });
    add(dt => {
      if (back !== b) return true;
      const me = world.caster();
      // dead, or somewhere else altogether (a gate, a dungeon door, a boss scene): the spark is gone
      if (me.dead || (b.was && far(me, b.was) > 12) || (b.left -= dt) <= 0) { drop(); return true; }
      b.was = me; return false;
    }, drop);
    return true;
  }
  function drop() { if (back) back.spark.done = true; back = null; }
  function again(id) {
    if (!back || back.id !== id) return false;
    const { a, c, x, z } = back, m = a.tree, me = world.caster(); drop();
    if (me.dead) return false;
    // the spot itself, or the nearest one toward the hero that still holds him
    const d = far(me, { x, z }); let to = null;
    for (let s = 0; s < Math.min(d, 2); s += .25) { const q = { x: x + (me.x - x) / d * s, z: z + (me.z - z) / d * s }; if (world.canReturn(q.x, q.z)) { to = q; break; } }
    if (!to) { world.sound('block'); return true; }
    const hits = new Set(), dmg = c.dmg * a.damageMultiplier;
    world.moveCaster(to.x, to.z);
    world.look(a.look?.arrive, { ...to, level: c.level, overrides: { radius: m.backRadiusM } });
    world.sound(a.look?.sound ?? 'jump');
    for (const t of within(to, m.backRadiusM)) { hits.add(t.ref); world.hit(t.ref, dmg * m.backDamage, to, a.knockback ?? 0, 0, 'medium', a.id); }
    if (m.wireDamage) {
      world.look('liveWire', { x: me.x, z: me.z, level: c.level, overrides: { dx: to.x - me.x, dz: to.z - me.z } }); world.sound('stormBolt');
      const lx = to.x - me.x, lz = to.z - me.z, len = lx * lx + lz * lz || 1;
      for (const t of world.targets()) {
        const k = Math.max(0, Math.min(1, ((t.x - me.x) * lx + (t.z - me.z) * lz) / len)), q = { x: me.x + lx * k, z: me.z + lz * k };
        if (hits.has(t.ref) || far(t, q) > m.wireWidthM / 2 + t.r) continue;
        hits.add(t.ref); world.hit(t.ref, dmg * m.wireDamage, q, 0, 0, 'medium', a.id);
      }
    }
    if (hits.size) world.feel?.('medium', to.x, to.z);
    return true;
  }

  // ---------- Arc Step: Thunder Landing (Quick Storm) ----------
  function thunderLanding(a, c, aim) {
    const m = a.tree; let to = null;
    // the blink itself says where he lands; whoever the landing hits is not struck again by the lightning
    if (!blink({ ...a, landed: p => { to = p; } }, c, aim) || !to) return false;
    const struck = new Set(within(to, a.radiusM).map(t => t.ref)); let given = 0;
    const sooner = n => { const s = Math.min(m.soonerMax - given, n * m.soonerSeconds); if (s > 0) { given += s; world.sooner?.(a.id, s); } };
    if (m.soonerSeconds && struck.size) after(0, () => sooner(struck.size));   // a moment later: the cooldown only starts once the cast is over
    let from = to, left = m.chainCount, next = m.chainGapSeconds;
    add(dt => {
      if ((next -= dt) > 0) return false;
      next += m.chainGapSeconds;
      const t = world.targets().filter(q => !struck.has(q.ref) && far(q, from) <= m.chainReachM + q.r).sort((p, q) => far(p, from) - far(q, from))[0];
      if (!t) return true;
      struck.add(t.ref);
      world.look('stormLeap', { x: from.x, z: from.z, level: c.level, overrides: { dx: t.x - from.x, dz: t.z - from.z } }); if (left === m.chainCount) world.sound('stormBolt');   // one crack for the whole chain
      world.hit(t.ref, c.dmg * a.damageMultiplier * m.chainDamage, from, 0, 0, 'light', a.id);
      if (m.soonerSeconds) sooner(1);
      from = { x: t.x, z: t.z };
      return --left <= 0;
    });
    return true;
  }

  const SPLITS = { cinderFan, slowFuse, deepFreeze, walkingWinter, wayBack, thunderLanding };
  return {
    cast: (a, c, aim) => a.tree && Object.hasOwn(SPLITS, a.tree.awakening) ? SPLITS[a.tree.awakening](a, c, aim) : undefined,
    waiting: id => back && back.id === id ? Math.max(0, back.left / back.total) : 0,
    again,
    guard: () => winter && winter.left > 0 ? 1 - winter.guard : 1,
    clear() { drop(); if (winter) { winter.ring.done = true; winter = null; } },
  };
}
