// Enemy camps of a high land: they stand there long before you can see them, wake when you come close (js/bellwake/calm.js),
// give up when you leave, and come back after a while. Levels follow the region: the hero's level, kept between the region's
// two numbers, so some places are above you on purpose.
import { settle, goHome, fighting } from '../bellwake/calm.js';
import { enemyStats } from '../scaling.js';
import { ENEMIES } from '../data/enemies.js';

export function createCamps(env, land, H, regionAt, ready = () => true) {   // ready = the pictures of the land's own creatures are here
  const { player, st, spawn, banner } = env, R = land.campRules, state = { won: new Set() };
  let packs = [], clock = 0, fresh = 0;
  const stands = (x, z) => H.walk(x, z, null, null, true) && H.clearAt(x, z) > .35;
  // the nearest free spot on the way from (x, z) to the middle of the camp
  const firm = (x, z, c) => { for (let k = 0; k <= 1; k += .1) { const u = x + (c.at[0] - x) * k, v = z + (c.at[1] - z) * k; if (stands(u, v) && Math.abs(H.groundAt(u, v) - H.groundAt(...c.at)) < 2) return [u, v]; } return c.at; };
  const levelIn = c => { const [lo, hi] = c.level || regionAt(...c.at).level || [1, 40]; return Math.max(lo, Math.min(hi, st.lvl)); };
  function tune(e, level) {                                          // before elites and rares get their share
    const base = ENEMIES[e.type]; if (!base) return;
    Object.assign(e.def, enemyStats(base, level, e.def.tier || 'normal', e.def.room || 1)); e.hp = e.max = e.def.hp;
  }
  function reset() { for (const c of packs) c.group = null; packs = land.camps.map(c => ({ ...c, x: c.at[0], z: c.at[1], stand: stands, group: null, ready: 0 })); clock = 0; fresh = 1.5; }
  function update(dt) {
    clock += dt; fresh -= dt; const { x, z } = player.position;
    for (const c of packs) {
      const d = Math.hypot(x - c.x, z - c.z);
      if (!c.group) {
        if (d < R.place && ready() && clock >= c.ready && (d > R.place - 8 || fresh > 0)) {
          const level = levelIn(c);
          c.group = c.foes.map((foe, i) => { const p = firm(c.x + Math.sin(i * 2.4) * 2.3, c.z + Math.cos(i * 2.4) * 2.3, c); return spawn(foe, ...p, c.tier || 1, !!c.chief && i === 0, e => tune(e, level)); });
          settle(c.group, c);
        }
      } else if (c.group.every(e => e.dead)) {
        c.group = null; c.ready = clock + R.again; if (!state.won.has(c.id)) { state.won.add(c.id); if (c.name) banner(c.name + ' is clear'); env.reward(c.loot || R.loot, c.x, c.z); }
      } else if (d > R.remove) { for (const e of c.group) if (!e.dead) e.dead = .001; c.group = null; c.ready = clock + 1; }
      else if (d > R.leash && c.group.some(fighting)) goHome(c.group, c);
    }
  }
  return { update, reset, state, list: () => packs };
}
