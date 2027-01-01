// WHO WALKS WHERE ON HALFSTORM: Brasscap digs around in his field, Mistralune goes his long way through forest and meadow, and home to his clearing, where he lies down for a while.
// Places and numbers: js/data/land/newvale/giants.js. The fight itself is js/boss/valeGiants.js, the same as in the old Vale. Here: the land's own ground, standing there long before
// anybody is near, turning like something heavy, the tombstone (touch it to fight him again) and what he pays.
import { HALFSTORM_GIANTS as LIST, GIANT_RULES as R } from '../data/land/newvale/giants.js';
import { giantRules as G } from '../data/valeGiants.js';
import { giantSpoils, patrolBrain } from './valeGiants.js';
import { dropStone } from '../stones/stoneRules.js';
import { stoneName } from '../data/tidestones.js';
import { named, retire } from '../bellwake/foes.js';
import { memorial } from '../bellwake/memorial.js';
import { MODELS, needModel, spawnModel } from '../models.js';
import { NEW, NEW_BOSS } from '../data/newLooks.js';
import { TREES } from '../data/land/newvale/trees.js';
const S = Math.sin, C = Math.cos, turn = (a, b, m) => a + Math.max(-m, Math.min(m, Math.atan2(S(b - a), C(b - a))));
export function halfstormGiants(env, H) {
  const stand = (x, z) => H.walk(x, z, null, null, true) && H.clearAt(x, z) > .5, live = new Map(), called = new Set(), tombs = new Map(), walks = new Map(LIST.map(s => [s.id, { i: 0, k: 0, rest: s.route ? 8 : 0, t: Math.random() * 20, x: s.at[0], z: s.at[1] }])); let clock = 0, open = null;
  const wins = s => env.hero()?.worldBosses?.[s.id] || 0, far = (x, z) => Math.hypot(env.player.position.x - x, env.player.position.z - z), key = s => NEW[s.look] && NEW_BOSS[s.look]?.model;
  for (const s of LIST) if (key(s)) needModel(key(s));
  const here = s => !key(s) || MODELS[key(s)]?.ready || MODELS[key(s)]?.failed;
  // meters from (x, z) to the nearest leaf. Whoever is taller than the trees asks before every step
  const crowns = H.land?.plants?.map(p => [p.x, p.z, TREES[p.kind].wide * p.s]) || [];
  const roomAt = (x, z) => { let m = 99; for (const [a, b, r] of crowns) if (Math.abs(a - x) < 24 && Math.abs(b - z) < 24) m = Math.min(m, Math.hypot(a - x, b - z) - r); return m; };
  const own = {
    roomAt, safe: () => false,
    firm(x, z, a, b) { if (stand(x, z)) return [x, z]; for (let k = .1; k <= 1; k += .1) { const u = x + (a - x) * k, w = z + (b - z) * k; if (stand(u, w)) return [u, w]; } return [a, b]; },
    round(e, pos, s, dt) { const w = walks.get(s.id); advance(s, w, dt); const dx = w.x - pos.x, dz = w.z - pos.z, d = Math.hypot(dx, dz); if (d < .25) return false; e.face = turn(e.face ?? 0, Math.atan2(dx, dz), dt * (d > 3 ? 2 : .9)); const pace = s.step || R.step, v = Math.min(d, (d > 4 ? pace * 1.9 : pace * 1.05) * dt); pos.x += dx / d * v; pos.z += dz / d * v; return true; },
  };
  // where he is on his way, also while nobody looks
  function advance(s, w, dt) {
    if (!s.route) { w.t += dt; const [a, b] = s.roam; w.x = s.at[0] + a * S(w.t * .16); w.z = s.at[1] + b * C(w.t * .16); return; }
    if (w.rest > 0) { w.rest -= dt; return; } const P = s.route, a = P[w.i], b = P[w.i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); w.k += (s.step || R.step) * dt; if (w.k >= l) { w.k = 0; if (++w.i >= P.length - 1) { w.i = 0; w.rest = R.rest; w.x = P[0][0]; w.z = P[0][1]; return; } } const p = P[w.i], q = P[w.i + 1], n = Math.hypot(q[0] - p[0], q[1] - p[1]), k = w.k / n; w.x = p[0] + (q[0] - p[0]) * k; w.z = p[1] + (q[1] - p[1]) * k;
  }
  function away(s) { const q = live.get(s); if (!q) return; q.brain.dispose(); retire(q.e); live.delete(s); }
  function pay(s, e) {
    const h = env.hero(), { x, z } = e.g.position, first = !wins(s), got = giantSpoils(first); (h.worldBosses ??= {})[s.id] = wins(s) + 1; const rank = first ? s.rank : s.rank - 1; dropStone(h, { stone: s.stone, rank });
    env.paid({ level: s.level, tier: 'normal' }); env.reward(got, x, z); const drop = (a, b) => own.firm(x + a, z + b, x, z); if (got.weapon) env.weapon(got.weapon, s.level, ...drop(1.8, 1.2), s.id /* FIRST SWORDS */); if (got.soul) env.soul(s.id, ...drop(-1.8, 1.6));
    env.save(); env.sfx('victory'); env.banner(s.name + (first ? ' falls!' : ' falls again')); if (!NEW.noStones) env.toast('Added to pouch · ' + stoneName(s.stone, rank)); if (s.route) Object.assign(walks.get(s.id), { i: 0, k: 0, rest: R.rest });
  }
  // twice as tall: the body, his name and his bar up there, and legs that take longer steps
  function grown(mob, s) {
    mob.mdl?.body.scale.multiplyScalar(s.grow); for (const c of mob.g.children) if (c.isSprite) c.position.y *= s.grow; mob.def.view = s.view; mob.def.high = (MODELS[key(s)]?.height || 7) * s.grow;
    if (mob.def.sculpt) mob.def.sculpt = { ...mob.def.sculpt, stride: mob.def.sculpt.stride * s.grow, slow: s.slow, get pace() { return live.get(s)?.brain.state() === 'roam' ? s.step * 1.05 : s.pace; } };
  }
  function update(dt) {
    clock += dt; const { x, z } = env.player.position, quiet = !env.enemies.some(e => !e.dead && !e.calm && !e.valeThink && Math.hypot(e.g.position.x - x, e.g.position.z - z) < 25); let near = null;
    for (const s of LIST) {
      const q = live.get(s), e = q?.e, w = walks.get(s.id), beaten = wins(s) > 0 && !called.has(s);
      if (wins(s)) { const a = s.at[0], b = s.at[1] + R.marker, d = far(a, b); let m = tombs.get(s); if (d < 90) { if (!m) { m = memorial(s); m.root.position.set(a, 0, b); tombs.set(s, m); } if (!m.root.parent) env.scene.add(m.root); m.update(clock); if (!e && quiet && d < 3.2) near = s; } else m?.root.removeFromParent(); }
      if (e?.dead && e.hp <= 0 && e.fall > 0) { if (!q.down) { q.down = true; q.brain.dispose(); } continue; }
      if (e?.dead && e.hp <= 0) { called.delete(s); away(s); pay(s, e); continue; } if (e?.dead) { away(s); continue; }
      if (e) { const p = e.g.position, busy = q.brain.state() !== 'roam'; if (env.st.dead && busy || far(p.x, p.z) > (busy ? 80 : s.gone || R.gone)) { away(s); if (busy) called.delete(s); } else e.calm = busy ? null : e.calm || { still: true }; continue; }
      if (beaten) continue; advance(s, w, dt); if (far(w.x, w.z) > (s.see || R.see) || !here(s)) continue;
      const at = called.has(s) ? s.at : [w.x, w.z], mob = named(env, s, at); mob.def.steady = true; mob.def.giant = true; mob.spawn = 1; mob.g.scale.setScalar(1); mob.face = 0; if (s.grow) grown(mob, s); const brain = patrolBrain(env, mob, s, () => clock, own); mob.valeThink = brain.think; live.set(s, { spec: s, e: mob, brain });
    }
    open = near;
  }
  return {
    looks: [LIST, 'brassMound'],          // SPEED: every look they bring up, drawn once behind the loading screen (js/game/warmFight.js)
    update, brains: () => [...live.values()], waiting: () => !LIST.every(here), get open() { return open; }, walks,
    warm: () => LIST.map(s => key(s) && spawnModel(key(s))?.body).filter(Boolean),
    call() { if (!open) return false; called.add(open); env.sfx('boss'); env.banner(open.name + ' answers'); open = null; return true; },
    reset() { for (const s of LIST) { const l = live.get(s); if (l?.down) { live.delete(s); pay(s, l.e); } away(s); } called.clear(); open = null; },
  };
}
