// The new Bellwake Vale as a zone (switch `newBellwake`, off; docs/NEWBELLWAKE.md). Everything about it is data: js/data/land/newvale/.
import { NEWVALE as land } from '../data/land/newvale/land.js';
import { bakeHeights, distances, inPoly } from '../land/heights.js';
import { withTunnels } from '../land/tunnels.js';
import { createRocks, shutRock } from '../land/newvale/rockSolid.js';
import { trunksOf } from '../data/land/newvale/trunk.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';
import { NEW } from '../data/newLooks.js'; import { settle } from '../data/land/newvale/homes.js'; import { roomsOf, settleTavern } from '../data/land/newvale/tavernRoom.js'; import { moor, deckGround } from '../data/land/newvale/boat.js'; import { openStreet, settleRaid } from '../data/land/newvale/raid.js'; import { logBoxes } from '../data/quests/hoist/wood.js';

if (NEW.villageHomes) settle(land);          // HOMES: eight homes on the field by the village gate, to walk around them
if (NEW.tavernRoom) settleTavern(land);          // FURNITURE: the test tavern on the meadow
if (NEW.villageRaid) settleRaid(land);          // RAID: what stands on the beach, and the cut into which the street folds down
if (NEW.playerBoat) moor(land);          // OWNBOAT: the hero's own boat beside the pier

if (NEW.hoist) land.solids.push(...logBoxes(land.wild));          // HOIST: the three trees the storm threw down (js/land/newvale/hoistTales.js)

land.banks = NEW.banks; const base = bakeHeights(land), rocks = createRocks(base.groundAt); export const shut = shutRock(base, rocks, distances);          // the drawn rock stands out in front of the slopes: nobody walks into it
if (NEW.playerBoat) deckGround(base);          // OWNBOAT: its deck and plank are ground to stand on
if (NEW.villageRaid) openStreet(base);          // RAID
if (NEW.tavernRoom) roomsOf(base);          // FURNITURE: after the boat, so both keep their own
const H = Object.assign(withTunnels(base, land.tunnels), { rocks }), me = { hero: null }; trunksOf(H, land.plants);
ZONE_LOOKS.newBellwake = land.look;
const regionAt = (x, z) => land.regions.find(r => inPoly(x, z, r.poly)) || land.regions.at(-1);
export const newBellwake = {
  id: 'newBellwake', name: land.name, kind: 'combat', shape: 'bellwake', size: land.mapSize, look: 'newBellwake', land: { land, H, me, regionAt, make: 'newvale' },
  visitors: ['sailor'],          // SPEED: until step 3 nobody lives here, so no other body is downloaded
  playerStart: land.start, bossSpawn: land.bossGround, enemySpawns: [], pieces: [],
  openVale: (x, z, fx, fz, foe) => H.walk(x, z, me.hero, fx === undefined ? null : { x: fx, z: fz }, foe),
  push: (p, r) => H.push(p, r, me.hero),
};
