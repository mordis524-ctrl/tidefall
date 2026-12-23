// Enemy camps of a high land: they stand there long before you can see them, wake when you come close (js/bellwake/calm.js),
// give up when you leave, and come back after a while. Levels follow the region: the hero's level, kept between the region's
// two numbers, so some places are above you on purpose.
import { settle, goHome, fighting } from '../bellwake/calm.js';
import { enemyStats } from '../scaling.js';
import { ENEMIES } from '../data/enemies.js';
import { coop } from '../coop/state.js';

export function createCamps(env, land, H, regionAt) {
  const { player, st, spawn, banner } = env, R = land.campRules, state = { won: new Set() };
  let packs = [], clock = 0, fresh = 0;
  const stands = (x, z) => H.walk(x, z, null, null, true) && H.clearAt(x, z) > .35;
  // the nearest free spot on the way from (x, z) to the middle of the camp
  const firm = (x, z, c) => { for (let k = 0; k <= 1; k += .1) { const u = x + (c.at[0] - x) * k, v = z + (c.at[1] - z) * k; if (stands(u, v) && Math.abs(H.groundAt(u, v) - H.groundAt(...c.at)) < 2) return [u, v]; } return c.at; };
  const levelIn = c => { const [lo, hi] = c.level || regionAt(...c.at).level || [1, 40]; return Math.max(lo, Math.min(hi, party())); };
  // CO-OP: the host's browser runs the camps for both: whoever is nearer counts, and a cleared camp pays everybody who was there (js/land/together.js)
  const party = () => { const l = coop.on ? coop.levels() : [st.lvl]; return Math.round(l.reduce((a, b) => a + b, 0) / l.length); };
  const nearest = c => { const { x, z } = player.position, f = coop.on && coop.friend?.at, d = Math.hypot(x - c.x, z - c.z); return f ? Math.min(d, Math.hypot(f.x - c.x, f.z - c.z)) : d; };
  function cleared(c) { if (state.won.has(c.id)) return; state.won.add(c.id); if (c.name) banner(c.name + ' is clear'); env.reward(c.loot || R.loot, c.x, c.z); }
  function tune(e, level) {                                          // before elites and rares get their share
    const base = ENEMIES[e.type]; if (!base) return;
    Object.assign(e.def, enemyStats(base, level, e.def.tier || 'normal', e.def.room || 1)); e.hp = e.max = coop.on ? coop.health(e.def) : e.def.hp;
  }
  function reset() { for (const c of packs) c.group = null; packs = land.camps.map(c => ({ ...c, x: c.at[0], z: c.at[1], stand: stands, group: null, ready: 0 })); clock = 0; fresh = 1.5; }
  function update(dt) {
    if (coop.guest) return; clock += dt; fresh -= dt;
    for (const c of packs) {
      const d = nearest(c);
      if (!c.group) {
        if (d < R.place && clock >= c.ready && (d > R.place - 8 || fresh > 0)) {
          const level = levelIn(c);
          c.group = c.foes.map((foe, i) => { const p = firm(c.x + Math.sin(i * 2.4) * 2.3, c.z + Math.cos(i * 2.4) * 2.3, c); return spawn(foe, ...p, c.tier || 1, !!c.chief && i === 0, e => tune(e, level)); });
          settle(c.group, c);
        }
      } else if (c.group.every(e => e.dead)) {
        c.group = null; c.ready = clock + R.again; if (coop.on) { coop.tell('camp', c.id); if (!coop.near(c)) continue; } cleared(c);
      } else if (d > R.remove) { for (const e of c.group) if (!e.dead) e.dead = .001; c.group = null; c.ready = clock + 1; }
      else if (d > R.leash && c.group.some(fighting)) goHome(c.group, c);
    }
  }
  return { update, reset, state, cleared: id => { const c = packs.find(q => q.id === id); if (c) cleared(c); }, near: id => { const c = packs.find(q => q.id === id); return !!c && coop.near(c); }, list: () => packs };
}
