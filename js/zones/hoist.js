// HOIST, the fishing village of Halfstorm, as a zone of its own (switch `hoist`, off; docs/HOIST.md). Everything about it is data: js/data/land/hoist/.
import { HOIST as land, plant } from '../data/land/hoist/land.js';
import { railed } from '../data/land/hoist/rooms.js';
import { WATER } from '../data/land/hoist/shape.js';
import { bakeHeights, inPoly } from '../land/heights.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';

const H = bakeHeights(land), me = { hero: null }; H.railed = railed; plant(H);
H.tunnels = { at: () => null }; H.rocks = { inside: () => false, top: () => null, blocked: () => false, nudge: () => null };          // no caves here, and the cliffs are out of reach: the words the camera asks (js/land/newvale/solid.js)
H.bay = { sea: 0, wet: (x, z) => H.heightAt(x, z) < -.6 };          // whoever lands in the harbor goes under, and climbs out where he last stood (js/openCamera/jump.js). It costs nothing
ZONE_LOOKS.hoist = land.look;
const regionAt = (x, z) => land.regions.find(r => inPoly(x, z, r.poly)) || land.regions.at(-1);
export const hoist = {
  id: 'hoist', name: land.name, kind: 'combat' /* 'town' would bring Applebell's old people and shops along */, noWeapons: true, shape: 'bellwake', size: land.mapSize, look: 'hoist', land: { land, H, me, regionAt, make: 'hoist' },
  visitors: ['sailor'], playerStart: land.start, bossSpawn: land.bossGround, enemySpawns: [], pieces: [],
  openVale: (x, z, fx, fz, foe) => H.walk(x, z, me.hero, fx === undefined ? null : { x: fx, z: fz }, foe),
  push: (p, r) => H.push(p, r, me.hero),
};
export { WATER };
