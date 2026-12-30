// The Dandledown, the first land attached to Bellwake Vale, as a zone (docs/BLOOMLAND.md). Everything about it is data: js/data/land/bloomland.js.
import { BLOOMLAND as land } from '../data/land/bloomland.js';
import { bakeHeights, inPoly } from '../land/heights.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';
import { NEW } from '../data/newLooks.js';
import { LEDGE } from '../data/land/bloomSqueeze.js';
import { TEST_HOUSE } from '../data/land/bloomHouse.js'; import { houseWalls, inHouse } from '../packs/houseWalls.js';

if (NEW.squeeze && !land.bridges.includes(LEDGE)) land.bridges.push(LEDGE);      // SQUEEZE: the ledge in front of the balcony
if (NEW.boatbuilder) { const { name, at, yaw, start } = TEST_HOUSE, on = (x, z, m) => inHouse(name, at, yaw, x, z, m); land.plants = land.plants.filter(p => !on(p.x, p.z, 4) && !(Math.hypot(p.x - start[0], p.z - start[1]) < 9)); land.solids.push(...houseWalls(name, at, yaw)); land.bare = (x, z) => on(x, z); land.start = start; }      // HOUSE: the boatbuilder's house, to walk around it
land.banks = NEW.banks; const H = bakeHeights(land), me = { hero: null };
ZONE_LOOKS.bloomland = land.look;
const regionAt = (x, z) => land.regions.find(r => inPoly(x, z, r.poly)) || land.regions.at(-1);
export const bloomland = {
  id: 'bloomland', name: land.name, kind: 'combat', shape: 'bellwake', size: land.mapSize, look: 'bloomland', land: { land, H, me, regionAt, make: 'bloom' },
  visitors: ['sailor'],          // SPEED: the only creatures from Bellwake this land ever shows (under the straw figures of js/openCamera/dummies.js). Its own come with js/land/foes/. Everybody else stays on the server: 12 MB less to load
  playerStart: land.start, bossSpawn: land.bossGround, enemySpawns: [], pieces: [],
  openVale: (x, z, fx, fz, foe) => H.walk(x, z, me.hero, fx === undefined ? null : { x: fx, z: fz }, foe),
  push: (p, r) => H.push(p, r, me.hero),
};
