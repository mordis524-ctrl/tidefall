// MINIONS: Necromancer ability effects (rules only, no Three.js). Each effect type is coded once and reads its numbers
// from the ability's data (js/data/abilityUpgrades.js, owner 'necromancer'), like js/abilityEngine.js.
//   raiseMinions    Q Raise Skeleton: raise `perCast` minions at the aim point up to `maxMinions`; at the cap the oldest
//                   one is replaced by a fresh one and every minion of that kind heals `healOnRecast` of its health
//   commandMinions  W Bone Rush: every minion rushes one enemy (under the cursor, else the nearest) for durationSeconds
//                   with speedMultiplier and damageMultiplier
//   boneArmor       E Bone Armor: a shield of shieldMaxHpFraction x hero health for shieldSeconds; each minion gets
//                   minionShieldFraction x its own health
//   armyOfDead      R Army of the Dead: `count` extra temporary minions burst out of the ground around the hero
//                   (riseDamageMultiplier x hero damage to enemies on each spot), gone after durationSeconds
//
// caster c = {x, z, dmg, level, lvl, maxHp, petMul}; rank = level - 1.
// game = {rules, targets(), free(x,z), shieldHero(amount, seconds), say(text), look(type, data)}

const nearest = (list, p, max) => { let best = null, bd = max; for (const t of list) { const d = Math.hypot(t.x - p.x, t.z - p.z); if (d < bd) { bd = d; best = t; } } return best; };

export const NECRO_EFFECTS = ['raiseMinions', 'commandMinions', 'boneArmor', 'armyOfDead'];

export function createNecroKit(game) {
  const R = game.rules;
  // a free spot near (x, z), tried on a small spiral
  function spotNear(x, z, i = 0) {
    for (let k = 0; k < 12; k++) {
      const a = (i * 2.4) + k * 1.1, r = k === 0 && i === 0 ? 0 : .7 + k * .22 + (i % 3) * .35;
      const px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
      if (game.free(px, pz)) return [px, pz];
    }
    return null;
  }
  const stats = (a, c) => ({ rank: c.level - 1, lvl: c.lvl, petMul: c.petMul, heroDmg: c.dmg });

  function raise(a, c, aim) {
    let x = aim.x, z = aim.z; const d = Math.hypot(x - c.x, z - c.z), max = a.castRangeM ?? 7;
    if (d > max) { x = c.x + (x - c.x) / d * max; z = c.z + (z - c.z) / d * max; }
    if (!game.free(x, z)) { x = c.x + (x - c.x) * .5; z = c.z + (z - c.z) * .5; }
    if (!game.free(x, z)) { x = c.x; z = c.z; }
    const type = a.minion || 'skeletonWarrior', group = 'q';
    let room = (a.maxMinions ?? 3) - R.count(group), n = Math.min(a.perCast ?? 1, Math.max(0, room));
    if (n <= 0) {
      // at the cap: the oldest is replaced by a fresh one here, and the rest are patched up
      const mine = R.list.filter(m => !m.dead && m.group === group);
      R.kill(mine[0], 'replaced'); n = 1;
      for (const m of mine.slice(1)) { m.hp = Math.min(m.max, m.hp + m.max * (a.healOnRecast ?? .3)); game.look('mend', { m }); }
    }
    game.look('raiseCircle', { x, z, n });
    for (let i = 0; i < n; i++) { const p = spotNear(x, z, i); if (p) R.spawn(type, p[0], p[1], { ...stats(a, c), group }); }
    return true;
  }

  function command(a, c, aim) {
    const mine = R.living().filter(m => m.rise <= 0 || m.rise < .5);
    if (!mine.length) { game.say('Raise skeletons first (Q)'); return false; }
    const foes = game.targets();
    const t = nearest(foes, aim, 3.5) || nearest(foes, c, a.rangeM ?? 14);
    if (!t) { game.say('No enemy to command at'); return false; }
    for (const m of mine) { m.rush = a.durationSeconds ?? 4; m.rushRef = t.ref; m.rushSpeed = a.speedMultiplier ?? 1.6; m.rushDmg = a.damageMultiplier ?? 1.5; m.target = t.ref; m.returning = false; }
    game.look('command', { ref: t.ref, x: t.x, z: t.z, from: { x: c.x, z: c.z }, seconds: a.durationSeconds ?? 4, minions: mine });
    return true;
  }

  function armor(a, c) {
    const sec = a.shieldSeconds ?? 6;
    game.shieldHero(Math.round(c.maxHp * (a.shieldMaxHpFraction ?? .2)), sec);
    const share = a.minionShieldFraction ?? 0;
    if (share > 0) for (const m of R.living()) { m.shield = Math.round(m.max * share); m.shieldT = sec; }
    game.look('boneArmor', { seconds: sec, minions: share > 0 ? R.living() : [] });
    return true;
  }

  function army(a, c) {
    const n = a.count ?? 5, type = a.minion || 'armySkeleton', s = stats(a, c);
    const amount = c.dmg * (a.riseDamageMultiplier ?? 1);
    game.look('armyCircle', { x: c.x, z: c.z, radius: a.radiusM ?? 4 });
    for (let i = 0; i < n; i++) {
      const ang = i / n * Math.PI * 2 + Math.random() * .4, r = (a.radiusM ?? 4) * (.55 + Math.random() * .45);
      let x = c.x + Math.sin(ang) * r, z = c.z + Math.cos(ang) * r;
      // stand on enemies when there are some close by: the dead burst up under them
      const foe = nearest(game.targets(), { x, z }, 2.2); if (foe) { x = foe.x + Math.sin(ang) * .6; z = foe.z + Math.cos(ang) * .6; }
      const p = spotNear(x, z, i); if (!p) continue;
      const m = R.spawn(type, p[0], p[1], { ...s, group: 'army', duration: a.durationSeconds ?? 12,
        riseHit: { amount, radius: a.riseRadiusM ?? 1.6, knockback: a.knockback ?? 3 } });
      if (m) m.rise += i * .09;   // they claw out one after another, not all on one frame
    }
    return true;
  }

  const EFFECTS = { raiseMinions: raise, commandMinions: command, boneArmor: armor, armyOfDead: army };
  return {
    handles: eff => Object.hasOwn(EFFECTS, eff),
    cast: (a, c, aim) => EFFECTS[a.effect]?.(a, c, aim) ?? false,
  };
}
