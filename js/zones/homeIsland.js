// THE HOME ISLAND as a zone (switch `homeIsland`, off; docs/NORTHLAND.md). Everything about it is data: js/data/land/northland/. The old start island (js/zones/startIsland.js) stays as it is.
import { NORTHLAND as land } from '../data/land/northland/land.js';
import { towerGround } from '../data/land/northland/tower.js';
import { CLIFFS, SCREE } from '../data/land/northland/rocks.js';
import { bakeHeights, distances, inPoly } from '../land/heights.js';
import { createRocks, shutRock } from '../land/newvale/rockSolid.js';
import { withRoom } from '../data/land/northland/room.js'; import { NEW } from '../data/newLooks.js';          // LIGHTROOM
import { campSolids } from '../data/land/northland/camp.js'; import { brushNorth } from '../data/land/northland/flora.js'; import { ground } from '../data/land/northland/shape.js';          // ISLANDBEAUTY
import { boatSolids } from '../data/evershore.js'; import { wreckSolids } from '../data/dayOne/story.js';          // THREEDAYS
import { trunksOf } from '../data/land/newvale/trunk.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';

land.banks = NEW.banks; if (NEW.islandBeauty) { land.solids.push(...campSolids(ground)); land.brush = brushNorth; }          // ISLANDBEAUTY
if (NEW.homeStart && !NEW.threeDays && !NEW.dayThree /* js/evershore/home.js puts something in his way once the boat is there */) land.solids.push(...boatSolids()); if (NEW.threeDays) land.solids.push(...wreckSolids(ground));          // HOMESTART
 const bare = bakeHeights(land), rocks = createRocks(bare.groundAt, { cliffs: CLIFFS, scree: SCREE, boulders: [] }), me = { hero: null };
shutRock(bare, rocks, distances, []); towerGround(bare); bare.rocks = rocks; bare.tunnels = { at: () => null }; const H = NEW.lightRoom ? withRoom(bare, land, me) : bare;          // the tower last: its stair is nobody's cliff
trunksOf(H, land.plants); ZONE_LOOKS.homeIsland = land.look;
const regionAt = (x, z) => land.regions.find(r => inPoly(x, z, r.poly)) || land.regions.at(-1);
export const homeIsland = {
  id: 'homeIsland', name: land.name, kind: 'combat', shape: 'bellwake', size: land.mapSize, look: 'homeIsland', land: { land, H, me, regionAt, make: 'northland' },
  visitors: ['sailor'], playerStart: land.start, bossSpawn: land.bossGround, enemySpawns: [], pieces: [],
  openVale: (x, z, fx, fz, foe) => H.walk(x, z, me.hero, fx === undefined ? null : { x: fx, z: fz }, foe),
  push: (p, r) => H.push(p, r, me.hero),
};
