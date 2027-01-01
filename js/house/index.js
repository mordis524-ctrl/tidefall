// HOUSES: who draws one says so here, and the camera, the dark outside and the petals follow by themselves (js/house/indoors.js).
//   dress(house, { group, parts, walls: [part of house.walls[0], ...], roof: [parts], doors: [doorLight(...)] })      house = the entry in land.houses (js/data/houses.js)
//   dressed(house).whole = true: a scene looks through his own eyes, so roof and walls stay
const drawn = new Map();
export const dress = (house, how) => { drawn.set(house, how); return how; };
export const dressed = house => drawn.get(house) || null;
export { createParts } from './parts.js';
export { doorLight } from './doorLight.js';
