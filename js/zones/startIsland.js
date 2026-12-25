// The start island: the first place a player sees. Places and colors: js/data/startIsland.js. Pieces: js/kit/shoreKit.js.
// Only by link until the story opens it. Test: ?play&zone=startIsland, and &island=all with its three buildings standing.
import { PLAN } from '../data/startIsland.js';
import { stand, floorAt } from '../island/shape.js';
import { chart } from '../island/chart.js';
import { ready } from '../island/paint.js';
import { BOAT, byBoat } from '../data/boat.js';

const full = typeof location !== 'undefined' && new URLSearchParams(location.search).get('island') === 'all';
const at = (model, x, z, yaw = 0, more = {}) => ({ type: 'shoreModel', model, x, z, yaw, ...more });
const tree = (x, z, seed, scale) => ({ type: 'blossomTree', x, z, seed, vines: false, skipRng: 0, petals: 130, scale });
const props = [
  // the beach
  at('beachFire', -3.4, 14.6, -.25), at('upturnedBoat', 3.0, 11.7, .55), at('netRack', 7.4, 13.4, -.12), at('giantShell', -24.0, 11.6, .5, { size: .9 }),
  at('crate', -9.0, 9.3, .5, { size: .8 }),
  at('arch', -5.75, 8.35, .10),
  // blossom trees where the green ends
  tree(-20.2, 5.0, 451, .78), tree(21.0, 5.6, 452, .66), tree(-21.6, -8.8, 453, .76), tree(-8.0, -18.8, 454, .74),
  ...(full ? Object.entries(PLAN.plots).map(([k, p]) => at(k, p.at[0], p.at[1] - .1, 0, { y: .12 })) : []),
];
export const START_ISLAND = {
  id: 'startIsland', name: 'The Island', kind: 'town', size: 32, depth: 30, shape: 'island', chart,
  playerStart: byBoat ? BOAT.startIsland.arrive : PLAN.wake,   // back by boat: on the dock
  bossSpawn: [0, -2], enemySpawns: [],
  waterY: PLAN.water, stand, floorAt, relief: true, ready,   // js/world.js, js/game/input.js, js/game/start.js
  pieces: [{ type: 'islandLand', props, buildings: full }, { type: 'islandSky' }, ...props, { type: 'shoreDock' }, { type: 'islandLife' }],
};
