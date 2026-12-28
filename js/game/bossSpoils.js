// WHAT A BOSS DROPS (maps with `drops`, first the new Drowned Keep; the owner, Dec 26: no chest and no portal any more, bosses just drop their loot).
// js/treasure.js has already worked out and written down what he leaves: weapons wait in hero.overflow, Tidestones are in the pouch. So nothing is lost if the game is closed.
// This file only lets it be seen: everything flies out of him and lies on the floor. Picking a weapon up takes it from hero.overflow into the Bag. The gold flies to the hero by itself.
import * as THREE from 'three';
import { sfx } from '../audio.js';
import { TREASURE } from '../data/treasure.js';
import { G, burst, coins, dropGold, dropItem, gLoot, hideTip, num, player, removeGround, renderInv, safeSpot, saveNow, st, toast } from './index.js';

const T = { every: .16, fly: .55, high: 2.6, near: 1.7, far: 3.1, coins: 16, goldWaits: 1.5, pull: 9 };          // seconds between two pieces, seconds in the air, meters
let flying = [], gold = [];
const mine = it => G.hero?.overflow?.includes(it);

function lay(it, x, z, sx, sz, wait) {
  const gi = dropItem(it, x, z, true), stone = !!it.stone && !mine(it); gi.g.visible = false; gi.l.style.visibility = 'hidden'; flying.push({ gi, t: -wait, x, z, sx, sz });
  gi.gone = () => !stone && !mine(it);          // already in the Bag, through the Bag's own button
  gi.take = quiet => {
    if (!stone && mine(it)) { if (st.inv.length >= TREASURE.bagSize) { if (!quiet) toast('Bag is full'); st.pick = null; return; } G.hero.overflow.splice(G.hero.overflow.indexOf(it), 1); st.inv.push(it); }
    removeGround(gi); st.pick = null; hideTip(); if (quiet) return; sfx('itemNew|pickup'); num(it.name, player.position, 'gold'); renderInv(); if (!G.hero.overflow.length && G.hero.treasure) G.hero.treasure.seen = true; saveNow();
  };
}
export const spoils = {
  drop(x, z, won) {
    const all = [...won.items].reverse(), n = all.length, a0 = Math.atan2(player.position.x - x, player.position.z - z);          // the best one last
    all.forEach((it, i) => { const a = a0 + (i - (n - 1) / 2) * Math.min(.75, 5 / n), r = T.near + (T.far - T.near) * (i % 2 ? 1 : .35), [px, pz] = safeSpot(x + Math.sin(a) * r, z + Math.cos(a) * r, .3, .3); lay(it, px, pz, x, z, .25 + i * T.every); });
    const sum = Math.max(0, won.gold - (G.run?.gold || 0)); if (sum > 0) { st.gold = Math.max(0, st.gold - sum); G.hero.gold = st.gold; const k = T.coins, was = coins.length; for (let i = 0; i < k; i++) { const a = i / k * 6.283, r = .8 + 1.4 * ((i * .618) % 1); dropGold(x + Math.cos(a) * r, z + Math.sin(a) * r, Math.floor(sum / k) + (i < sum % k ? 1 : 0)); } gold = coins.slice(was); }
  },
  update(dt) {
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i], g = f.gi.g; if (!gLoot.includes(f.gi)) { flying.splice(i, 1); continue; } const was = f.t; f.t += dt; if (f.t < 0) continue; if (was <= 0) { g.visible = true; sfx(['rare', 'epic', 'legendary'].includes(f.gi.it.rar) ? 'lootRare' : 'loot'); }
      const k = Math.min(1, f.t / T.fly); g.position.set(f.sx + (f.x - f.sx) * k, 1.2 * (1 - k) + T.high * 4 * k * (1 - k), f.sz + (f.z - f.sz) * k); f.gi.beam.visible = k >= 1;
      if (k >= 1) { g.position.y = 0; f.gi.l.style.visibility = ''; burst(f.x, .3, f.z, new THREE.Color(f.gi.l.style.color || '#ffffff').multiplyScalar(1.6), 8); flying.splice(i, 1); }
    }
    for (const gi of [...gLoot]) if (gi.gone?.()) removeGround(gi);
    if (gold.length) { const p = player.position; gold = gold.filter(c => coins.includes(c)); for (const c of gold) if (c.t > T.goldWaits) { const m = c.m.position, d = Math.hypot(p.x - m.x, p.z - m.z) || 1, s = Math.min(1, dt * T.pull * (1 + c.t - T.goldWaits) / d); m.x += (p.x - m.x) * s; m.z += (p.z - m.z) * s; } }
  },
  clear() { flying = []; gold = []; },
};
