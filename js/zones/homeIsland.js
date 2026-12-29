// THE HOME ISLAND as a zone (switch `homeIsland`, off; docs/NORTHLAND.md). Everything about it is data: js/data/land/northland/. The old start island (js/zones/startIsland.js) stays as it is.
import { NORTHLAND as land } from '../data/land/northland/land.js';
import { towerGround } from '../data/land/northland/tower.js';
import { CLIFFS, SCREE } from '../data/land/northland/rocks.js';
import { bakeHeights, distances, inPoly } from '../land/heights.js';
import { createRocks, shutRock } from '../land/newvale/rockSolid.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';

const H = bakeHeights(land), rocks = createRocks(H.groundAt, { cliffs: CLIFFS, scree: SCREE, boulders: [] }), me = { hero: null };
shutRock(H, rocks, distances, []); towerGround(H); H.rocks = rocks; H.tunnels = { at: () => null };          // the tower last: its stair is nobody's cliff
ZONE_LOOKS.homeIsland = land.look;
const regionAt = (x, z) => land.regions.find(r => inPoly(x, z, r.poly)) || land.regions.at(-1);
export const homeIsland = {
  id: 'homeIsland', name: land.name, kind: 'combat', shape: 'bellwake', size: land.mapSize, look: 'homeIsland', land: { land, H, me, regionAt, make: 'northland' },
  visitors: ['sailor'], playerStart: land.start, bossSpawn: land.bossGround, enemySpawns: [], pieces: [],
  openVale: (x, z, fx, fz, foe) => H.walk(x, z, me.hero, fx === undefined ? null : { x: fx, z: fz }, foe),
  push: (p, r) => H.push(p, r, me.hero),
};
