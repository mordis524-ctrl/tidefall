// MINIONS: the rules. Roster, brain (follow, guard, assist, leash, teleport), aggro (enemies hitting minions), damage.
// Rules only: no Three.js and no page code, so a co-op server can run it later. Looks read `list` and `events`
// (js/minions/minionView.js). Numbers: js/data/minions.js.
//
// The game hands in a `world` with:
//   targets()                 living enemies as [{ref, x, z, r, boss, ranged, aiming}]
//   alive(ref)                false once that enemy is gone
//   hero()                    {x, z, face, target, dead}   (target = the enemy the hero is attacking, or null)
//   hit(ref, amount, from)    minion damage (counts as the hero's: kills, xp, souls); the game adds pet power
//   move(x, z, nx, nz, r)     walls/water: returns [x, z] where a step from x,z toward nx,nz ends
//   free(x, z)                true where a minion may stand
//   blocked(x, z)             optional: true where a minion is shut out (the wrong side of a sealed dungeon gate); it blinks to the hero
import { MINIONS, MINION_RULES as RU } from '../data/minions.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const rand = (a, b) => a + Math.random() * (b - a);

export function minionStats(def, { lvl = 1, rank = 0, petMul = 1, heroDmg = 20 }) {
  const max = Math.round((def.hp.base + def.hp.perLevel * (lvl - 1)) * (1 + def.hp.perRank * rank) * petMul);
  return { max, dmg: heroDmg * def.dmg.share * (1 + def.dmg.perRank * rank) };
}

export function createMinionRules(world) {
  const list = [];          // every minion (dead ones stay until their corpse time ends)
  const events = [];        // for the looks: {type, m, ...}; drained by the view every frame
  const aggro = new Map();  // enemy ref -> {m, t}
  let nextId = 1, formFace = 0, heroHitRef = null, heroHitT = 0;

  const living = () => list.filter(m => !m.dead);
  const emit = (type, m, extra) => events.push({ type, m, ...extra });

  // ---------- roster ----------
  function spawn(type, x, z, { rank = 0, group = 'q', lvl = 1, petMul = 1, heroDmg = 20, duration, riseHit = null } = {}) {
    const def = MINIONS[type]; if (!def) return null;
    const s = minionStats(def, { lvl, rank, petMul, heroDmg });
    const h = world.hero();
    const m = {
      id: nextId++, type, def, group, x, z, face: Math.atan2(x - h.x, z - h.z) + Math.PI,
      hp: s.max, max: s.max, dmg: s.dmg, rank,
      rise: def.riseSeconds, life: duration ?? def.duration, riseHit,
      atk: rand(0, .3), swing: 0, pending: null, target: null, retarget: 0,
      rush: 0, rushRef: null, rushDmg: 1, rushSpeed: 1,
      shield: 0, shieldT: 0, stuck: 0, returning: false, backT: 0, home: false, mv: false, speed: 0, dead: 0, why: null, lastHitRef: null, lastHitT: 0, hurtT: 0,
    };
    list.push(m); emit('rise', m);
    return m;
  }
  function kill(m, why = 'slain') {
    if (m.dead) return; m.dead = .001; m.why = why; m.hp = 0; m.swing = 0; m.pending = null;
    for (const [ref, a] of aggro) if (a.m === m) aggro.delete(ref);
    emit(why === 'expire' ? 'expire' : why === 'replaced' ? 'replaced' : 'die', m);
  }
  function hurt(m, d, src) {
    if (!m || m.dead || m.rise > 0) return 0;
    if (m.shield > 0) { const a = Math.min(m.shield, d); m.shield -= a; d -= a; }
    d = Math.round(d); if (d <= 0) return 0;
    m.hp -= d; m.hurtT = .25; emit('hurt', m, { amount: d });
    // defend itself: a minion with nothing to do turns on whatever hit it
    if (src && !m.target && !m.returning && world.alive(src)) m.target = src;
    if (m.hp <= 0) kill(m, 'slain');
    return d;
  }

  // ---------- formation ----------
  function slotOf(i) {
    const S = RU.slots, row = Math.floor(i / S.perRow), col = i % S.perRow, n = S.perRow;
    const a = formFace + Math.PI + (col - (n - 1) / 2) * S.spreadRad + (row % 2 ? S.spreadRad / 2 : 0);
    const r = S.firstRowM + row * S.rowStepM, h = world.hero();
    return { x: h.x + Math.sin(a) * r, z: h.z + Math.cos(a) * r };
  }

  // ---------- target choice ----------
  function choose(m, foes, crowd, h) {
    const alive = r => r && world.alive(r);
    if (m.rush > 0 && alive(m.rushRef)) return m.rushRef;
    const ht = alive(h.target) ? h.target : (heroHitT > 0 && alive(heroHitRef) ? heroHitRef : null);
    if (ht) { const f = foes.find(f => f.ref === ht); if (f && dist(f, h) < RU.assistM) return ht; }
    if (alive(m.target) && m.retarget > 0) return m.target;
    m.retarget = RU.retargetSeconds;
    let best = null, bs = Infinity;
    for (const f of foes) {
      const dh = dist(f, h); if (dh > RU.guardM) continue;
      const onHero = !aggro.get(f.ref)?.m && (dh < 3.5 || f.aiming);
      const onMinion = !!aggro.get(f.ref)?.m;
      const sc = dist(f, m) - (onHero ? RU.heroThreatBonusM : 0) - (onMinion ? 1 : 0) + (crowd.get(f.ref) || 0) * RU.crowdPenaltyM
        - (f.ref === m.target ? .8 : 0);
      if (sc < bs) { bs = sc; best = f.ref; }
    }
    return best;
  }

  function stepToward(m, tx, tz, speed, dt) {
    const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz); if (d < 1e-3) return 0;
    const go = Math.min(d, speed * dt), nx = m.x + dx / d * go, nz = m.z + dz / d * go;
    const [x, z] = world.move(m.x, m.z, nx, nz, .35);
    const moved = Math.hypot(x - m.x, z - m.z);
    m.x = x; m.z = z; m.face = Math.atan2(dx, dz); m.mv = true; m.speed = speed;
    if (moved < go * .25 && go > speed * dt * .5) m.stuck += dt; else m.stuck = Math.max(0, m.stuck - dt * 2);
    return moved;
  }

  const okSpot = p => world.free(p.x, p.z) && !world.blocked?.(p.x, p.z);
  function blinkHome(m, i) {
    const h = world.hero(); let p = slotOf(i);
    // the formation slot can sit behind a gate that just sealed: then try a ring around the hero, front first
    for (let k = 0; !okSpot(p) && k < 10; k++) { const a = h.face + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .63 + rand(-.15, .15), r = 1.3 + (k > 5 ? .6 : 0); p = { x: h.x + Math.sin(a) * r, z: h.z + Math.cos(a) * r }; }
    if (!okSpot(p)) p = { x: h.x, z: h.z };
    emit('blinkOut', m, { x: m.x, z: m.z });
    m.x = p.x; m.z = p.z; m.stuck = 0; m.backT = 0; m.home = false; m.target = null; m.returning = false; m.swing = 0; m.pending = null;
    emit('blinkIn', m);
  }

  // ---------- one tick ----------
  function update(dt) {
    const h = world.hero();
    heroHitT = Math.max(0, heroHitT - dt);
    // the formation turns slowly with the hero (spins and quick turns don't whip it around)
    let df = h.face - formFace; df = Math.atan2(Math.sin(df), Math.cos(df)); formFace += df * Math.min(1, dt * 2.2);
    const foes = world.targets();
    const crowd = new Map();
    for (const m of list) if (!m.dead && m.target) crowd.set(m.target, (crowd.get(m.target) || 0) + 1);
    let slot = 0;
    for (let i = list.length - 1; i >= 0; i--) {
      const m = list[i];
      if (m.dead) { m.dead += dt; if (m.dead > RU.corpseSeconds) list.splice(i, 1); }
    }
    for (const m of list) {
      if (m.dead) continue;
      const mySlot = slot++;
      m.mv = false; m.hurtT = Math.max(0, m.hurtT - dt); m.lastHitT = Math.max(0, m.lastHitT - dt);
      if (m.shieldT > 0 && (m.shieldT -= dt) <= 0) m.shield = 0;
      if (m.rise > 0) {
        m.rise -= dt;
        if (m.rise <= 0 && m.riseHit) {   // Army of the Dead: bursting out of the ground hits what stands on the spot
          for (const f of foes) if (dist(f, m) < m.riseHit.radius + f.r) world.hit(f.ref, m.riseHit.amount, { x: m.x, z: m.z }, m.riseHit.knockback);
          emit('riseHit', m);
        }
        continue;
      }
      if (m.life != null && (m.life -= dt) <= 0) { kill(m, 'expire'); continue; }
      m.atk = Math.max(0, m.atk - dt); m.retarget -= dt;
      if (m.rush > 0 && (m.rush -= dt) <= 0) { m.rushRef = null; m.rushDmg = 1; m.rushSpeed = 1; }
      if (h.dead) { m.target = null; }

      // finishing a swing: the blow lands at the end of the wind-up
      if (m.swing > 0) {
        m.swing -= dt;
        if (m.swing <= 0) {
          const t = m.pending; m.pending = null;
          const f = t && foes.find(f => f.ref === t);
          if (f && dist(f, m) < m.def.reach + f.r + .7) {
            world.hit(t, m.dmg * m.rushDmg, { x: m.x, z: m.z }, .6);
            m.lastHitRef = t; m.lastHitT = 3;
            emit('hit', m, { x: f.x, z: f.z, rush: m.rush > 0 });
          }
        }
        continue;
      }

      const dh = dist(m, h);
      // shut out by a sealed gate, too far, stuck, or running back for too long: blink to the hero (Diablo/WoW style)
      if (world.blocked?.(m.x, m.z) || dh > RU.teleportM || m.stuck > RU.stuckSeconds || m.backT > RU.backBlinkSeconds) { blinkHome(m, mySlot); continue; }
      if (dh > RU.leashM && !(m.rush > 0)) { m.returning = true; m.target = null; }
      if (m.returning && dh < RU.followM + 1.5) m.returning = false;
      m.backT = m.returning ? m.backT + dt : 0;

      m.target = (m.returning || h.dead) ? null : choose(m, foes, crowd, h);
      const f = m.target && foes.find(f => f.ref === m.target);
      if (!f) m.target = null;
      const speed = m.def.speed * m.rushSpeed;
      if (f) {
        m.home = false;
        const d = dist(f, m), reach = m.def.reach + f.r;
        if (d > reach) {
          // approach from its own side so a pack gets surrounded, not stacked
          const ang = Math.atan2(m.x - f.x, m.z - f.z) + Math.sin(m.id * 2.4) * .35;
          stepToward(m, f.x + Math.sin(ang) * reach * .8, f.z + Math.cos(ang) * reach * .8, speed, dt);
        } else {
          m.face = Math.atan2(f.x - m.x, f.z - m.z);
          if (m.atk <= 0) {
            m.atk = m.def.atkCd / (m.rush > 0 ? 1.3 : 1); m.swing = m.def.windSeconds; m.pending = m.target;
            emit('swing', m);
          }
        }
      } else {
        // follow with a settle zone: once at its slot it stands (idle) until the slot is really away, so small slot
        // drifts (the formation turning with the hero) don't make it shuffle its legs on the spot
        const p = slotOf(mySlot), d = dist(p, m);
        if (m.home && d > RU.wakeM) m.home = false;
        if (!m.home && d <= RU.settleM) m.home = true;
        if (!m.home) stepToward(m, p.x, p.z, Math.min(speed * (d > RU.followM * 1.5 ? RU.catchUp : 1), 1.4 + d * 2.6), dt);
        else { m.stuck = 0; let da = h.face - m.face; da = Math.atan2(Math.sin(da), Math.cos(da)); m.face += da * Math.min(1, dt * 4); }
      }
    }
    // spacing: minions push apart, and step out of enemies' bodies
    const ms = living();
    for (let i = 0; i < ms.length; i++) {
      const a = ms[i]; if (a.rise > 0) continue;
      for (let j = i + 1; j < ms.length; j++) {
        const b = ms[j]; if (b.rise > 0) continue;
        const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz);
        if (d < RU.spacingM && d > 1e-4) { const k = (RU.spacingM - d) * .5 / d; push(a, dx * k, dz * k); push(b, -dx * k, -dz * k); }
      }
      for (const f of foes) {
        const dx = a.x - f.x, dz = a.z - f.z, d = Math.hypot(dx, dz), md = .38 + f.r;
        if (d < md && d > 1e-4) push(a, dx / d * (md - d), dz / d * (md - d));
      }
    }
  }
  function push(m, dx, dz) { const [x, z] = world.move(m.x, m.z, m.x + dx, m.z + dz, .35); m.x = x; m.z = z; }

  // ---------- enemies vs minions ----------
  // Called for every (non-boss) enemy each frame. Returns the minion it goes for, or null for the hero.
  function aggroFor(ref, ex, ez, dt, hx, hz) {
    const A = RU.aggro;
    let a = aggro.get(ref); if (!a) { a = { m: null, t: 0 }; aggro.set(ref, a); }
    if (a.m && (a.m.dead || a.m.rise > 0)) { a.m = null; a.t = 0; }
    if ((a.t -= dt) > 0) return a.m;
    a.t = rand(A.rethinkSeconds[0], A.rethinkSeconds[1]);
    const prev = a.m; a.m = null;
    if (Math.random() < A.keepHeroChance) return null;
    const dh = Math.hypot(hx - ex, hz - ez), e = { x: ex, z: ez };
    const load = new Map(); for (const [r, o] of aggro) if (r !== ref && o.m) load.set(o.m, (load.get(o.m) || 0) + 1);
    let best = null, bd = dh - A.heroPreferM;
    for (const m of list) {
      if (m.dead || m.rise > 0 || (load.get(m) || 0) >= A.maxPerMinion) continue;
      const d = dist(m, e) - (m.lastHitRef === ref && m.lastHitT > 0 ? A.tauntM : 0) - (m === prev ? .5 : 0);
      if (d < bd) { bd = d; best = m; }
    }
    a.m = best; return best;
  }
  // A shot (arrow, fireball) at x,z: the first minion in the way takes it.
  function blockShot(x, z, r, dmg, src) {
    for (const m of list) if (!m.dead && m.rise <= 0 && Math.hypot(m.x - x, m.z - z) < r) { hurt(m, dmg, src); return m; }
    return null;
  }

  function clear() { for (const m of list) if (!m.dead) emit('gone', m); list.length = 0; aggro.clear(); }

  return {
    list, events, spawn, kill, hurt, update, aggroFor, blockShot, clear, living,
    count: group => list.filter(m => !m.dead && m.group === group).length,
    heroHit(ref) { heroHitRef = ref; heroHitT = 4; },
    forget(ref) { aggro.delete(ref); },
  };
}
