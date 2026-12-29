// HALFSTORM'S TWO BOSSES OUT IN THE OPEN: Brasscap in his field and Mistralune on his walk. Moves and looks: js/data/valeGiants.js (the old Vale's), here only what is different:
// where, how strong, and that neither of them ever starts a fight: you do, by hitting him (the owner, Dec 27). Brain and rewards: js/boss/valeGiants.js.
// hp, dmg, xp = level 1 values, raised to `level` like everybody else's. Levels: Brasscap 6 (decided), Mistralune 10 (Claude's pick: the hardest one down here, a boss to come back for).
import { giants } from '../../valeGiants.js';
import { ARENA, CLEARING } from './shape.js';
import { ROUTE } from './route.js';
// Only in his second half (his playtest, Dec 28: it hit the same spot three times): it runs outward from him in three rings that grow. All three are painted on the ground at once and fill up one after
// the other. Whoever stands close steps back onto the ground that has already broken, whoever stands farther out walks away or dodges through his ring.
const RING = { shape: 'ring', look: 'brassPlates', size: { stand: .12, height: 1.35 }, after: 1.3, sound: ['', 'platesUp'] };
const RUMBLE = { name: 'Long Rumble', shape: 'circle', at: 'self', r: 3.9, wind: 1.45, hit: .7, reach: 7, look: 'brassSpikes', size: { stand: .3 }, after: .9, shake: .5, hum: .07, sound: ['', 'spikesUp'],
  rings: [{ ...RING, inner: 3.9, r: 7.3, later: .75 }, { ...RING, inner: 7.3, r: 10.7, later: 1.5 }] };
const BRASS = giants.find(g => g.id === 'brasscap').fury;
const from = (id, own) => ({ ...giants.find(g => g.id === id), ...own });
// Mistralune is twice as tall as in the old Vale, about 15 m (his playtest, Dec 28), and everything about him grew along: his blows, their warnings, where he can be hit, how far one sees him, how
// much the camera steps back (`view`). His warnings are longer, because one has farther to run.
//   grow = times his model's height · size = twice the radius one can hit · near = how close he comes · sky = how high and far his stars start · room = meters from his middle to the nearest leaf ·
//   see = from how far he is there · step = meters a second on his walk · slow = how slowly his legs may go · view = [meters above the hero one looks at, times the camera's distance]
const from1 = giants.find(g => g.id === 'mistralune'), STAR = { ...from1.moves[0], r: 6, wind: 1.55, size: { size: 2.3, lit: .45, stand: .75 }, shake: .95 }, HALO = { ...from1.moves[1], inner: 6, r: 15.5, wind: 1.9, size: { height: 15, stand: .7 }, shake: .7 };
export const MISTRALUNE = { grow: 2.03, size: 6, near: 5.6, sky: 1.75, room: 5.2, see: 330, gone: 350, step: 2.1, slow: .5, view: [5.5, 1.5], pace: 3.6, rank: 4,
  moves: [STAR, HALO],
  fury: { ...from1.fury, moves: [{ ...from1.fury.moves[0], r: 5, wind: 1.35, gap: .8, size: { ...from1.fury.moves[0].size, size: 1.8 } }, { ...HALO, r: 17, wind: 1.7 }, { ...STAR, r: 6.8, wind: 1.5, size: { size: 2.7, lit: .42, stand: .75 }, hit: 1.2 }] } };
export const HALFSTORM_GIANTS = [
  from('brasscap', { at: ARENA.at, level: 6, hp: 2900, dmg: 34, xp: 420, waits: true, pause: 1.1, roam: [7, 5], leash: 34, fury: { ...BRASS, moves: [RUMBLE, ...BRASS.moves] } }),
  from('mistralune', { at: CLEARING.at, level: 10, hp: 7000, dmg: 40, xp: 700, waits: true, pause: 1, route: ROUTE, leash: 46, ...MISTRALUNE }),
];
export const GIANT_RULES = { see: 120, gone: 135, step: 1.5, rest: 26, grace: 1.1, marker: 9 };          // (a giant may have his own see, gone and step) meters he is there from, and gone at · how fast he walks · seconds he lies in his clearing between two rounds
