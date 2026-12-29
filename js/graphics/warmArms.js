// SPEED: every weapon in the hero's Bag gets its paint while the loading screen is up, not when he puts it on (the owner, Dec 29: 158 hiccups while he tried on swords).
// All of them hang in his hand at once for the pictures behind the loading screen, so they go through everything he goes through there: the crowd, a status, the Bag's stage.
//   const arms = createWarmArms(); arms.load(ids)   arms.waiting()   arms.dress(body)   arms.done()
// The programs stay (js/graphics/warmUp.js keepPrograms). A weapon found later is still built when he puts it on.
import { WEAPONS, equipWeapon, loadWeaponModel } from '../weapons.js';
import { trailSample } from '../fx/heavyTrail.js';

export const PATIENCE = 9000;          // the loading screen waits this long for them at most (ms). Whoever is later hangs in his hand as soon as he is there
export function createWarmArms() {
  let ids = null, open = 0, since = 0, pivots = [], trail = null;
  return {
    load(list) {
      if (ids) return; ids = [...new Set(list)].filter(id => WEAPONS[id]); since = performance.now(); open = ids.length;
      for (const id of ids) loadWeaponModel(id).catch(() => {}).finally(() => { open--; });
    },
    waiting: () => open > 0 && performance.now() - since < PATIENCE,
    // the weapon he really holds hangs there first, so whoever looks for "his weapon" still finds that one
    dress(body) { if (!body || trail) return; pivots = ids.map(id => equipWeapon(body, id)).filter(Boolean); trail = trailSample(); body.add(trail.mesh); },
    done() { for (const p of pivots) p.removeFromParent(); pivots = []; trail?.done(); trail = null; },
    get count() { return pivots.length; },
  };
}
