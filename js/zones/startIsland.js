// The start island: the first place a player sees. Places and colors: js/data/startIsland.js. Pieces: js/kit/shoreKit.js.
// Not linked from anywhere yet. Test: ?play&zone=startIsland, and &island=all with its three buildings standing.
import { PLAN } from '../data/startIsland.js';
import { stand, floorAt } from '../island/shape.js';
import { ready } from '../island/paint.js';

const full = typeof location !== 'undefined' && new URLSearchParams(location.search).get('island') === 'all';
const at = (model, x, z, yaw = 0, more = {}) => ({ type: 'shoreModel', model, x, z, yaw, ...more });
const tree = (x, z, seed, scale) => ({ type: 'blossomTree', x, z, seed, vines: false, skipRng: 0, petals: 130, scale });
const props = [
  // the beach
  at('beachFire', -3.4, 14.6, -.25), at('upturnedBoat', 2.6, 15.0, .95), at('netRack', 7.4, 13.4, -.12), at('giantShell', -24.0, 11.6, .5, { size: .9 }),
  at('crate', -11.9, 11.6, .5, { size: .8 }), at('crate', 13.6, 14.4, -.3, { size: .85 }), at('crate', 21.2, 12.4, .4, { size: .8 }),
  at('arch', -5.75, 8.35, .10),
  // blossom trees where the green ends
  tree(-17.2, 4.6, 451, .92), tree(20.4, 3.9, 452, .80), tree(-21.4, -8.6, 453, .84), tree(-8.6, -18.4, 454, .80),
  ...(full ? Object.entries(PLAN.plots).map(([k, p]) => at(k, p.at[0], p.at[1] - .1, 0, { y: .12 })) : []),
];
export const START_ISLAND = {
  id: 'startIsland', name: 'The Island', kind: 'town', size: 30, shape: 'island',
  playerStart: PLAN.wake, bossSpawn: [0, -2], enemySpawns: [],
  waterY: PLAN.water, stand, floorAt, relief: true, ready,   // js/world.js, js/game/input.js, js/game/start.js
  pieces: [{ type: 'islandLand', props, buildings: full }, { type: 'islandSky' }, ...props, { type: 'shoreDock' }, { type: 'islandLife' }],
};
