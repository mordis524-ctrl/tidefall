// The Redmoon Coast and the city of Stairwater, as a zone. Its shape, streets, camps and spots are data: js/data/land/redmoon.js.
import { LANDS } from '../data/land/index.js';
import { bakeHeights, inPoly } from '../land/heights.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';

const pick = new URLSearchParams(globalThis.location?.search || '').get('land');
const land = LANDS[pick] || LANDS.redmoon, H = bakeHeights(land), me = { hero: null };
ZONE_LOOKS.redmoon = land.look;
const regionAt = (x, z) => land.regions.find(r => inPoly(x, z, r.poly)) || land.regions.at(-1);
export const redmoon = {
  id: 'redmoon', name: land.name, kind: 'combat', shape: 'bellwake', size: land.mapSize || 200, look: 'redmoon', land: { land, H, me, regionAt },
  playerStart: land.start, bossSpawn: land.bossGround || [0, -150], enemySpawns: [], pieces: [],
  // fx, fz = where a step on foot starts (a step never climbs a wall; a leap may) · foe = enemies keep off bridges and out from under them
  openVale: (x, z, fx, fz, foe) => H.walk(x, z, me.hero, fx === undefined ? null : { x: fx, z: fz }, foe),
  push: (p, r) => H.push(p, r, me.hero),
};
