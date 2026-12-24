// THE INSIDES OF THE REDMOON COAST. Every room stands far away from the land, on its own piece of floor, and a door joins the two.
//   door   where one stands outside (a name in js/data/quests/redmoon/places.js)     piece = the model, its spots and walls come with it
//   when   words that must be true before the door opens (js/story/facts.js); closed = what the hero reads until then
// Stand somebody inside with inside('countHouse', 'constance').
import { AT } from '../quests/redmoon/places.js';
import { SHAPES } from './redmoonRoomShapes.js';
import { createSpaces } from '../../land/spaces.js';
export const ROOMS = [
  { id: 'countHouse', piece: 'count_house', name: 'The Count House', door: AT.countHouse },
  { id: 'lateRoom', piece: 'late_room', name: 'The Late Room', door: AT.lateRoom },
  { id: 'snug', piece: 'snug', name: 'The Snug', door: AT.darkBench, when: { quest: ['redmoon.loudestSong', 'done'] } },
  { id: 'fairChance', piece: 'merry_house', name: 'The Fair Chance', door: AT.dicePier },
  { id: 'local13', piece: 'local13_hall', name: 'Local 13', door: AT.bumpDoor, when: { not: { quest: ['redmoon.thirdFromTheLeft', 'new'] } }, closed: 'No heroes without an appointment' },
  { id: 'mendery', piece: 'mendery', name: 'The Mendery', door: AT.mendery },
  { id: 'underBell', piece: 'knot_cave', name: 'Under the Bell', door: AT.shaft, when: { any: ['shaft', 'foreman', 'tell', 'wedge', 'done'].map(s => ({ quest: ['redmoon.knot', s] })), not: { any: ['start', 'well', 'hitch', 'loop'].map(s => ({ quest: ['redmoon.sayWhen', s] })) } } },
];
// Below the Count House (js/ring/): a stair leads down from the hall. below = nobody gets in from the street
ROOMS.push({ id: 'ring', piece: 'big_ring', name: 'The Count’s Big Ring', row: 3, door: AT.countHouse, below: 'countHouse', when: { quest: ['redmoon.stayDown', 'done'] } });
// The dungeon under the market: rooms that lead into each other (js/dungeons/checkroom.js). Only the first one has a door to the land.
const CHECK = { counter: 'The Counter', small: 'Small Items', porch: 'Between Two Gates', heavy: 'Heavy Goods', animals: 'Live Animals', longTerm: 'Long-Term', underT: 'Under T', hoist: 'The Big Hoist', nook1: 'Umbrellas, Lost Twice', nook2: 'The Piano Bar' };
for (const [id, name] of Object.entries(CHECK)) ROOMS.push({ id: 'check.' + id, piece: 'check.' + id, name, row: 1, dungeon: id, ...(id === 'counter' && { door: AT.checkroom, when: { quest: ['redmoon.justForNow', 'small', 'heavy', 'animals', 'longTerm', 'drawer', 'door', 'hoist', 'counter', 'done'] } }) });
// The Tower Nobody Finished: one round room that changes with every floor (js/tower/tower.js builds it and moves its walls).
ROOMS.push({ id: 'tower', piece: 'tower', name: 'The Tower Nobody Finished', row: 2, door: AT.towerDoor, when: { picked: ['tower.stone'] }, closed: 'Mrs. Sill does the door. Ask her',
  shape: { walk: [-11.4, -11.4, 11.4, 11.4], round: 11.4, blocks: [], spots: { door: [0, 9.9, 3.14, 0], in: [0, 8.2, 3.14, 0] } } });
export const FIRST = [420, 420], APART = 70;      // the middle of the first room, and how far apart they stand (x and z both past the land's edge)
export const SPACES = createSpaces(ROOMS, SHAPES, FIRST, APART);
export const inside = SPACES.spot;                // inside('countHouse', 'constance') -> [x, z, turn]
