// HALFSTORM'S TWO BOSSES OUT IN THE OPEN: Brasscap in his field and Mistralune on his walk. Moves and looks: js/data/valeGiants.js (the old Vale's), here only what is different:
// where, how strong, and that neither of them ever starts a fight: you do, by hitting him (the owner, Dec 27). Brain and rewards: js/boss/valeGiants.js.
// hp, dmg, xp = level 1 values, raised to `level` like everybody else's. Levels: Brasscap 6 (decided), Mistralune 10 (Claude's pick: the hardest one down here, a boss to come back for).
import { giants } from '../../valeGiants.js';
import { ARENA, CLEARING } from './shape.js';
import { ROUTE } from './route.js';
const from = (id, own) => ({ ...giants.find(g => g.id === id), ...own });
export const HALFSTORM_GIANTS = [
  from('brasscap', { at: ARENA.at, level: 6, hp: 2900, dmg: 34, xp: 420, waits: true, pause: 1.1, roam: [7, 5], leash: 34 }),
  from('mistralune', { at: CLEARING.at, level: 10, hp: 7000, dmg: 40, xp: 700, waits: true, pause: 1, route: ROUTE, leash: 38 }),
];
export const GIANT_RULES = { see: 120, gone: 135, step: 1.5, rest: 26, grace: 1.1, marker: 9 };          // meters he is there from, and gone at · how fast he walks · seconds he lies in his clearing between two rounds
