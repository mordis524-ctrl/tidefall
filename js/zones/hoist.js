// HOIST, the fishing village of Halfstorm, as a zone of its own (switch `hoist`, off; docs/HOIST.md). Everything about it is data: js/data/land/hoist/.
import { HOIST as land, plant } from '../data/land/hoist/land.js';
import { barsOf } from '../data/land/hoist/town.js';
import { railed } from '../data/land/hoist/rooms.js';
import { WATER } from '../data/land/hoist/shape.js';
import { bakeHeights, distances, inPoly } from '../land/heights.js';
import { CLIFFS, kindOf } from '../data/land/hoist/cliffs.js'; import { createRocks } from '../land/newvale/rockSolid.js'; import { closeTown } from '../land/hoist/edge.js';
import { trunksOf } from '../data/land/newvale/trunk.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';

const H = bakeHeights(land), me = { hero: null }; H.railed = railed; trunksOf(H, plant(H));
H.tunnels = { at: () => null }; H.rocks = createRocks(H.groundAt, { list: CLIFFS, kind: kindOf }); closeTown(H, H.rocks, distances, land.start, barsOf());          // the drawn rock stops hero and camera, and past the end of the village there is no way, on foot or in the air (js/land/hoist/edge.js)
H.bay = { sea: 0, wet: (x, z) => H.heightAt(x, z) < -.6 };          // whoever lands in the harbor goes under, and climbs out where he last stood (js/openCamera/jump.js). It costs nothing
ZONE_LOOKS.hoist = land.look;
const regionAt = (x, z) => land.regions.find(r => inPoly(x, z, r.poly)) || land.regions.at(-1);
export const hoist = {
  id: 'hoist', name: land.name, kind: 'combat' /* 'town' would bring Applebell's old people and shops along */, noWeapons: true, shape: 'bellwake', size: land.mapSize, look: 'hoist', land: { land, H, me, regionAt, make: 'hoist' },
  visitors: ['sailor'], playerStart: land.start, bossSpawn: land.bossGround, enemySpawns: [], pieces: [],
  openVale: (x, z, fx, fz, foe) => H.walk(x, z, me.hero, fx === undefined ? null : { x: fx, z: fz }, foe),
  push: (p, r) => H.push(p, r, me.hero), onDock: () => !!me.hero?.bridge?.dock && !me.hero.under,
};
export { WATER };
