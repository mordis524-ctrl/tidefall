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
];
export const FIRST = [420, 420], APART = 70;      // the middle of the first room, and how far apart they stand (x and z both past the land's edge)
export const SPACES = createSpaces(ROOMS, SHAPES, FIRST, APART);
export const inside = SPACES.spot;                // inside('countHouse', 'constance') -> [x, z, turn]
