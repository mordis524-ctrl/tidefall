// The new Bellwake Vale as a zone (switch `newBellwake`, off; docs/NEWBELLWAKE.md). Everything about it is data: js/data/land/newvale/.
import { NEWVALE as land } from '../data/land/newvale/land.js';
import { bakeHeights, inPoly } from '../land/heights.js';
import { withTunnels } from '../land/tunnels.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';
import { NEW } from '../data/newLooks.js'; import { settle } from '../data/land/newvale/homes.js';

if (NEW.villageHomes) settle(land);          // HOMES: eight homes on the field by the village gate, to walk around them

const H = withTunnels(bakeHeights(land), land.tunnels), me = { hero: null };
ZONE_LOOKS.newBellwake = land.look;
const regionAt = (x, z) => land.regions.find(r => inPoly(x, z, r.poly)) || land.regions.at(-1);
export const newBellwake = {
  id: 'newBellwake', name: land.name, kind: 'combat', shape: 'bellwake', size: land.mapSize, look: 'newBellwake', land: { land, H, me, regionAt, make: 'newvale' },
  visitors: ['sailor'],          // SPEED: until step 3 nobody lives here, so no other body is downloaded
  playerStart: land.start, bossSpawn: land.bossGround, enemySpawns: [], pieces: [],
  openVale: (x, z, fx, fz, foe) => H.walk(x, z, me.hero, fx === undefined ? null : { x: fx, z: fz }, foe),
  push: (p, r) => H.push(p, r, me.hero),
};
