// WHERE A SAVED HERO STANDS (switch `evershore`): out of a door he comes to the spot of the land that belongs to it (hero.arrive, set by js/travel.js `road`), after closing the browser
// or after a fall he is back at the last calm place he stood at (hero.stand). A test hero of a link never asks here. Numbers: STAND in js/data/evershore.js.
//   const stand = createStand({ env, land, H, lift, calm })     calm() = false while a story has the place     stand.put() in reset(), stand.update(dt) every frame
import { STAND } from '../data/evershore.js';
export function createStand({ env, land, H, lift, spots = {}, calm = () => true }) {
  const { player, st, enemies } = env, P = player.position, G = env.game.G, mine = () => { const h = env.hero(); return h && !G.quickHero ? h : null; }; let t = 0;
  const fits = (x, z) => H.walk(x, z) && H.clearAt(x, z) > .05;
  function put() {
    const h = mine(); if (!h) return false; let to = null; if (h.arrive) { const s = land.spots.find(s => s.id === h.arrive), at = spots[h.arrive]?.() || s?.at; if (at) to = { zone: land.id, x: at[0], z: at[1], under: !!s?.under }; delete h.arrive; }
    const s = h.stand; if (!to && s?.zone === land.id && (s.under || fits(s.x, s.z))) to = s; if (!to) return false; h.stand = { ...to, zone: land.id }; lift.under = !!to.under; env.travelTo(to.x, to.z); return true;
  }
  function update(dt) {
    if ((t += dt) < STAND.every) return; t = 0; const h = mine(); if (!h || !G.running || st.dead || lift.air != null || !calm() || !H.walk(P.x, P.z) && !lift.hero.under || H.clearAt(P.x, P.z) < STAND.clear && !lift.hero.under) return;
    for (const e of enemies) if (!e.dead && !e.calm && !e.peace && !e.away && Math.hypot(e.g.position.x - P.x, e.g.position.z - P.z) < STAND.foes) return;
    h.stand = { zone: land.id, x: +P.x.toFixed(2), z: +P.z.toFixed(2), under: !!lift.hero.under };
  }
  return { put, update };
}
