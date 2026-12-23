// TIDESTONES IN COMBAT: on-hit effects, damage over time, defense, stonewords and named-weapon powers.
// Game rules only: every look goes through deps.look (js/fx/stoneFx.js), every hit through deps.hit, so a co-op server can
// run this without rendering. Numbers: js/data/tidestones.js, js/data/stonewords.js, NAMED in js/data/items.js.
//
// deps = {
//   st                         the hero's live stats (hp, maxHp, dmg, spin, eq.weapon)
//   rng                        0..1 random
//   origin()                   the hero's {x, z}
//   targets()                  living enemies as [{ ref, x, z, boss }]
//   alive(ref), slowed(ref)    is that enemy still alive / currently slowed?
//   hit(ref, amount, kind)     proc damage (no crit, never procs stones again); kind = burn, poison, storm (js/data/bossRules.js)
//   heal(amount)               heal the hero (main applies healing-received bonuses)
//   slow(ref, fraction, sec)   freeze(ref, sec)
//   look: { chain(a,b), burn(p), poison(p), freeze(p), wildfire(p,r), storm(p), shield(on), shieldPop() }   (p = {x, z})
//   push(ref, amount, from, force)   proc damage that also shoves (away from `from`)
//   soul()                     the boss soul in the middle of the altar (id or null)
//   verse(id)                  a second verse just played (main writes it in the book the first time)
//   toast(text), sfx(name)
//   told(ref, id, o)           STATUS: this enemy burns or is poisoned (js/status/store.js); it changes nothing here
// }
import { stoneStats, wordOn } from './stoneRules.js';
import { wordNumbers } from '../data/stonewords.js';

// Named weapon powers (NAMED[...].power in js/data/items.js).
export const POWERS = { neverSleeps: { every: 8, awake: 5, mul: .5 } };
const CHAIN_RANGE = 6.5, DOT_TICK = .5;

export function createStoneCombat(deps) {
  const { st, rng = Math.random } = deps;
  const procs = {};   // how often each look fired (for automated checks: tfStones.combat.procs)
  const look = new Proxy(deps.look || {}, { get: (o, k) => { const f = o[k]; return f && ((...a) => { procs[k] = (procs[k] || 0) + 1; return f(...a); }); } });
  let cacheKey = '', S = stoneStats(null), word = null, N = null, power = null;   // N = the word's numbers at its level
  const dots = new Map();            // enemy ref -> { burn:{left,t}, poison:{left,t}, tick }
  const queue = [];                  // delayed procs: { at, run() }
  let time = 0, thunderT = 0, thunderTick = 0, stormT = 0, stormTick = 0, nsCd = 0;
  const undertow = { up: false, cd: 0 }, frozen = new Map(); let blazeCd = 0;
  // the second verse: the right boss soul is in the middle of the altar
  const verse = () => word && N.verse.souls.includes(deps.soul?.()) ? N.verse : null;
  const sang = () => deps.verse?.(word);

  function sync() {
    const w = st.eq?.weapon, key = w ? (w.name + '|' + (w.stones || []).join(',')) : '';
    if (key === cacheKey) return; cacheKey = key;
    S = stoneStats(w); const on = wordOn(w); word = on?.id || null; N = word && wordNumbers(word, on.level); power = w?.power || null;
    if (word !== 'undertow' && undertow.up) { undertow.up = false; look.shield?.(false); }
  }
  const later = (sec, run) => queue.push({ at: time + sec, run });
  const near = (p, r, skip) => deps.targets().filter(t => !skip?.has(t.ref) && Math.hypot(t.x - p.x, t.z - p.z) <= r)
    .sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
  const posOf = ref => deps.targets().find(t => t.ref === ref);

  // Lightning that jumps from `from` (a point) through up to `jumps` enemies, one after another.
  function chain(from, dmg, jumps, skip = new Set(), done = null) {
    let p = from, k = 0;
    const step = () => {
      const next = near(p, CHAIN_RANGE, skip)[0]; if (!next || k++ >= jumps) { if (k) done?.(p); return; }
      skip.add(next.ref); look.chain?.(p, next); deps.hit(next.ref, Math.max(1, Math.round(dmg)), 'storm');
      p = { x: next.x, z: next.z }; later(.08, step);
    };
    step();
  }
  function addDot(ref, kind, amount, sec) {
    if (amount < .5) return;
    const d = dots.get(ref) || { tick: DOT_TICK }; const o = d[kind] ||= { left: 0, t: 0 };
    o.left += amount; o.t = Math.max(o.t, sec); dots.set(ref, d);
    deps.told?.(ref, kind, { left: () => dots.get(ref)?.[kind] === o ? o.t + Math.min(0, dots.get(ref).tick - DOT_TICK) : 0, hurt: () => o.left / Math.max(DOT_TICK, o.t), from: kind === 'burn' ? 'Ember' : 'Venom' });
  }

  return {
    // Call after any hit the hero lands (not pets, not procs). dmg = damage dealt, crit = was it a critical hit,
    // full = the hit before a boss shrugged part of it off (burns, poison and lightning are resisted by themselves later).
    onHit(ref, dmg, crit, full = dmg) {
      sync(); if (!(dmg > 0)) return;
      if (S.leech) deps.heal(dmg * S.leech);
      if (S.frost) deps.slow(ref, S.frost, 2);
      if (S.ember) addDot(ref, 'burn', full * S.ember, 2);
      if (S.venom) addDot(ref, 'poison', full * S.venom, 4);
      const t = posOf(ref);
      if (S.storm && t && rng() < S.storm) later(.05, () => chain({ x: t.x, z: t.z }, full * .5, S.stormJumps, new Set([ref])));
      if (word === 'frostbiteEdge' && crit && t && !t.boss && deps.slowed(ref)) { deps.freeze(ref, N.freeze); frozen.set(ref, time + N.freeze); look.freeze?.(t); }
    },
    onKill(ref) {
      sync(); const t = posOf(ref) || null; dots.delete(ref);
      if (word === 'wildfire' && t) {
        const p = { x: t.x, z: t.z }, w = N;
        later(.12, () => { look.wildfire?.(p, w.radius);
          for (const o of near(p, w.radius, new Set([ref]))) { deps.hit(o.ref, Math.round(st.dmg * w.damage), 'burn'); addDot(o.ref, 'burn', st.dmg * w.damage * .5, 2); } });
      }
      // Frostbite Edge, second verse: a frozen enemy breaks, and one chunk freezes the next. "One more" means one.
      const V = word === 'frostbiteEdge' && t && (frozen.get(ref) || 0) >= time ? verse() : null; frozen.delete(ref);
      if (V) { sang(); const p = { x: t.x, z: t.z }; look.freeze?.(p); let one = true;
        later(.1, () => { for (const o of near(p, V.radius, new Set([ref]))) { deps.hit(o.ref, Math.round(st.dmg * V.damage)); if (one && !o.boss) { one = false; deps.freeze(o.ref, N.freeze); look.freeze?.(o); } } }); }
    },
    // Damage the hero is about to take -> damage after Bulwark defense, Last Watch and the Undertow shield.
    onHurt(d) {
      sync();
      if (power === 'neverSleeps' && nsCd <= 0) { d = Math.ceil(d * POWERS.neverSleeps.mul); nsCd = st.eq?.weapon?.awake ? POWERS.neverSleeps.awake : POWERS.neverSleeps.every; }
      d = Math.max(1, Math.round(d * (1 - S.def)));
      if (undertow.up && d >= N.bigHit * st.maxHp) { undertow.up = false; undertow.cd = N.cooldown; look.shieldPop?.(); deps.sfx?.('shatter');
        const V = verse(); if (V) { sang(); look.healWave?.(deps.origin(), V.radius); deps.heal(st.maxHp * V.heal); deps.helpers?.(st.maxHp * V.heal); for (const o of near(deps.origin(), V.radius)) deps.push?.(o.ref, 1, deps.origin(), 7); }
        return 0; }
      return d;
    },
    // Call when the hero uses an ability (k = Q W E R, a = the ability data).
    onCast(k, a) {
      sync();
      if (k === 'R' && word === 'stormcallersCrown') { stormT = N.seconds; stormTick = 0; deps.sfx?.('crit'); }
      if (k !== 'R' && word === 'thunderspin' && (a?.radiusM || a?.effect === 'movingPulseDamage'))
        thunderT = Math.max(thunderT, a.durationSeconds || N.window);
    },
    cdMul() { sync(); return 1 / (1 + S.cdr); },
    stat(name) { sync(); return S[name] || 0; },
    get stoneword() { sync(); return word; },
    get level() { sync(); return word ? wordOn(st.eq?.weapon)?.level || 0 : 0; },
    tick(dt) {
      sync(); time += dt;
      for (let i = queue.length - 1; i >= 0; i--) if (queue[i].at <= time) { const q = queue.splice(i, 1)[0]; q.run(); }
      // burning and poison
      for (const [ref, d] of dots) {
        if (!deps.alive(ref)) { dots.delete(ref); continue; }
        d.tick -= dt; if (d.tick > 0) continue; d.tick += DOT_TICK;
        const t = posOf(ref);
        for (const kind of ['burn', 'poison']) {
          const o = d[kind]; if (!o) continue;
          const n = Math.min(o.left, o.left * DOT_TICK / Math.max(DOT_TICK, o.t)); o.left -= n; o.t -= DOT_TICK;
          if (n >= .5) { deps.hit(ref, Math.round(n), kind); if (t) look[kind]?.(t); }
          if (o.t <= 0 || o.left < .5) delete d[kind];
        }
        if (!d.burn && !d.poison) dots.delete(ref);
      }
      // Wildfire, second verse: enough enemies burning at once, and the whole pack goes up together
      blazeCd = Math.max(0, blazeCd - dt);
      if (word === 'wildfire' && blazeCd <= 0) { const V = verse(), hot = V ? [...dots].filter(([, d]) => d.burn).map(([ref]) => posOf(ref)).filter(Boolean) : [];
        if (V && hot.length >= V.count) { blazeCd = V.wait; sang(); deps.sfx?.('wakeFire'); for (const t of hot) { const d = dots.get(t.ref); if (d) delete d.burn; look.wildfire?.(t, 1.8); deps.hit(t.ref, Math.round(st.dmg * V.damage), 'burn'); } } }
      // Thunderspin: a lightning chain every second while spinning or just after an area skill
      thunderT = Math.max(0, thunderT - dt);
      if (word === 'thunderspin' && (st.spin > 0 || thunderT > 0)) {
        thunderTick -= dt;
        if (thunderTick <= 0) { thunderTick = N.every; const V = verse();
          chain(deps.origin(), st.dmg * N.damage, N.jumps, new Set(), V && (p => { sang(); look.cannon?.(p); later(.34, () => { for (const o of near(p, V.radius)) deps.push?.(o.ref, Math.round(st.dmg * V.damage), p, 3); }); })); }
      } else thunderTick = 0;
      // Stormcaller's Crown: the ultimate's lightning storm
      if (stormT > 0) {
        stormT -= dt; stormTick -= dt;
        if (stormTick <= 0) { stormTick = N.every; const pool = near(deps.origin(), N.radius);
          if (pool.length) { const t = pool[Math.floor(rng() * pool.length)]; look.storm?.(t); const V = verse(), soul = V && deps.soul(); if (V) sang();
            if (soul === 'iceTroll') { deps.slow(t.ref, .5, 2.5); look.freeze?.(t); }
            if (soul === 'emberTyrant') addDot(t.ref, 'burn', st.dmg * N.damage * .6, 2);
            if (soul === 'captain' || soul === 'heartOfTide') { const o = deps.origin(); look.pull?.(t); deps.push?.(t.ref, Math.round(st.dmg * N.damage), { x: 2 * t.x - o.x, z: 2 * t.z - o.z }, 6); }
            else deps.hit(t.ref, Math.round(st.dmg * N.damage), 'storm'); } }
      }
      // Undertow: a water shield forms below 30% health
      undertow.cd = Math.max(0, undertow.cd - dt); nsCd = Math.max(0, nsCd - dt);
      if (word === 'undertow' && !undertow.up && undertow.cd <= 0 && st.hp > 0 && st.hp < N.below * st.maxHp) {
        undertow.up = true; look.shield?.(true); deps.toast?.('Undertow! A water shield rises'); deps.sfx?.('potion');
      }
    },
    get shieldUp() { return undertow.up; },
    // STATUS: what the row over the health bar tells about the stoneword (js/game/statuses.js)
    get now() { return { storm: stormT, thunder: st.spin > 0 && word === 'thunderspin' ? Math.max(st.spin, thunderT) : thunderT, rest: undertow.cd, big: undertow.up ? N.bigHit * st.maxHp : 0, N }; },
    procs,
    clear() { dots.clear(); frozen.clear(); blazeCd = 0; queue.length = 0; thunderT = stormT = 0; nsCd = 0; undertow.cd = 0; if (undertow.up) { undertow.up = false; look.shield?.(false); } },
  };
}
