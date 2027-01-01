// Enemy camps of a high land: they stand there long before you can see them, wake when you come close (js/bellwake/calm.js),
// give up when you leave, and come back after a while. Levels follow the region: the hero's level, kept between the region's
// two numbers, so some places are above you on purpose.
import { settle, goHome, fighting } from '../bellwake/calm.js';
import { enemyStats } from '../scaling.js';
import { ENEMIES } from '../data/enemies.js';
import { graze } from './newvale/grazing.js';   // VALELIFE: peaceful camps

// VALELIFE (Halfstorm, all optional): c.peaceful = they graze and only fight back · c.notice = from how close they wake · c.still = they stay on their spot ·
// c.lurks = in hiding, no claw over them · c.again = seconds until they are back · c.pearl = the chance of a rare guest · R.below = this far under the hero's level they leave him alone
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
  function reset() { for (const c of packs) c.group = c.coming = null; packs = land.camps.map(c => ({ ...c, x: c.at[0], z: c.at[1], stand: stands, group: null, ready: 0, sees: c.notice })); clock = 0; fresh = 1.5; }
  function update(dt) {
    clock += dt; fresh -= dt; const { x, z } = player.position; let busy = false;
    for (const c of packs) {
      const d = Math.hypot(x - c.x, z - c.z); if (R.below) c.notice = c.group && st.lvl - (c.group[0].def?.level || 1) >= R.below ? 0 : c.sees;
      if (!c.group) { if (land.hasBody && !c.foes.every(land.hasBody)) continue;
        if (c.coming || d < R.place && ready() && clock >= c.ready && (d > R.place - 8 || fresh > 0 || R.anywhere/* PHOTO: one jumps into the middle of them */)) {
          // SPEED (Dec 29): one body every third picture instead of the whole camp in one, that was a hiccup at every camp. They stand far away then. Whoever begins or arrives right beside a camp gets it at once
          const level = c.coming?.level ?? levelIn(c), all = c.coming?.all || [], one = i => { const p = firm(c.x + Math.sin(i * 2.4) * 2.3, c.z + Math.cos(i * 2.4) * 2.3, c); return spawn(c.foes[i], ...p, c.tier || 1, !!c.chief && i === 0, e => tune(e, level)); };
          if ((d > R.place - 8 || R.anywhere && d > 60) && !(fresh > 0)) { c.coming ??= { level, all, wait: 0 }; if (c.coming.wait-- > 0 || busy) continue; busy = true; c.coming.wait = 2; all.push(one(all.length)); if (all.length < c.foes.length) { settle(all, c); continue; } }
          else while (all.length < c.foes.length) all.push(one(all.length));
          c.group = all; c.coming = null;
          if (c.pearl && !c.pearled && Math.random() < c.pearl) { const p = firm(c.x + 3, c.z - 2, c), q = spawn('pearl', ...p, 1, false, e => tune(e, level)); settle([q], { ...c, notice: 9, still: true }); c.pearled = true; }          // VALELIFE: not one of the camp, so nobody has to catch it
          if (c.peaceful) graze(c.group, { at: c.at, r: c.r, stand: stands }, env); else settle(c.group, c);
          for (const e of c.group) e.lurks = c.lurks;
        }
      } else if (c.group.every(e => e.dead)) {
        c.group = null; c.ready = clock + (c.again || R.again); if (!state.won.has(c.id)) { state.won.add(c.id); if (c.name) banner(c.name + ' is clear'); env.reward(c.loot || R.loot, c.x, c.z); }
      } else if (d > R.remove) { for (const e of c.group) if (!e.dead) e.dead = .001; c.group = null; c.ready = clock + 1; }
      else if (d > R.leash && c.group.some(fighting)) { if (c.peaceful) graze(c.group, { at: c.at, r: c.r, stand: stands }, env); else goHome(c.group, c); }
    }
  }
  return { update, reset, state, list: () => packs };
}
