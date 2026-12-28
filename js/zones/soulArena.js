// THE SOUL FIGHT (switch `soulDemo`): one small, flat arena. It is the painted night beach of the Lighthouse Crab (js/kit/crabBeach.js) in a brighter evening.
// Nothing leads here but the test link, and no hero is ever saved here. Everything that happens in it: js/soulDemo/.
import { ARENA } from '../data/soulDemo.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';
import { CRAB_BEACH } from './crabBeach.js';

const inside = (x, z) => Math.hypot(x, z) < ARENA.r;
export const SOUL_ARENA = {
  ...CRAB_BEACH, id: ARENA.id, name: ARENA.name, boss: undefined, scenes: false, crabRoom: undefined, look: ARENA.id, visitors: [],
  walk: Array.from({ length: 36 }, (_, i) => [+(Math.sin(i / 36 * 6.2832) * (ARENA.r + .1)).toFixed(2), +(Math.cos(i / 36 * 6.2832) * (ARENA.r + .1)).toFixed(2)]),
  playerStart: ARENA.start, bossSpawn: ARENA.ogre, enemySpawns: ARENA.crabs, openVale: inside,
};
const B = ZONE_LOOKS.crabBeach;
ZONE_LOOKS[ARENA.id] = { ...B, sky: { top: '#2b2f86', mid: '#7a5cb8', horizon: '#ffb49a', bottom: '#3a4a9a', sunCol: '#ffb27a' }, fog: { color: '#b48ac8', density: .0052 },
  sun: { color: '#ffd9b8', strength: 2.0, softness: 2.4, dir: [.42, .66, .52] }, fill: { sky: '#c2b8ff', ground: '#a07f9c', strength: 1.12, bounce: '#ffc9a0', intensity: .5 }, bloom: .22 };
