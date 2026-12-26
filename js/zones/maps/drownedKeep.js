// The pieces of the Drowned Keep's map: the old courtyard, just as it is, is the Captain's Table. Everything around it is gray (js/kit/mapKit.js).
import { NEW } from '../../data/newLooks.js';
import { keepWalls } from '../../kit/keepArt.js';
const GONE = new Set(['coastTerrain', 'sea', 'wreck', 'tidalRocks', 'watchSpire', 'keepRunFloor', 'glowFlora', 'meadowGrass']);
const nearYard = p => p.x === undefined || Math.max(Math.abs(p.x), Math.abs(p.z)) < 18.6;
export function keepPieces(layout, zone) {
  const yard = zone.pieces.filter((p, i, a) => !GONE.has(p.type) && i < a.findIndex(q => q.type === 'keepRunFloor') && nearYard(p));
  // the side gaps of the courtyard: the west one stays choked with stones, the south one is narrowed to the shortcut's gate
  const stones = [[-18, 3.15, 'z', 1.1], [-18, 5.35, 'z', .85], [-4.7, 18, 'x', 1], [3.1, 18, 'x', .9]].map(([x, z, axis, height]) => ({ type: 'brokenWall', axis, x, z, length: 2.3, height }));
  return [...yard, ...stones, { type: 'mapFloor', layout, skip: ['table'], art: NEW.demoKeep ? keepWalls : null }, { type: 'keepMapProps', layout, art: NEW.demoKeep }, ...(NEW.demoKeep ? [{ type: 'keepArt', layout }] : []), ...(NEW.openKeep ? [{ type: 'keepNear', layout }] : [])];
}
