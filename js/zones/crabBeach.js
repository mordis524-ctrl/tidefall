// The night beach where the Lighthouse Crab can be tried (?bossTest=lighthouseCrab). Not part of the world, nothing leads here.
// `crabRoom` is all he needs from a zone: see CRAB_ROOM in js/data/lighthouseCrab.js.
import { CRAB_ROOM } from '../data/lighthouseCrab.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';

const at = (model, x, z, yaw = 0, more = {}) => ({ type: 'shoreModel', model, x, z, yaw, y: 0, ...more });
export const CRAB_BEACH = {
  id: 'crabBeach', name: 'A Beach at Night', kind: 'combat', boss: 'lighthouseCrab', scenes: true, size: 17, shape: 'cave', waterY: -.6,
  walk: [[-17, -16.6], [-10, -17.4], [0, -17.2], [10, -17.4], [17, -16.6], [17.4, -6], [17.4, 8], [17, 16.8], [6, 17.4], [-6, 17.4], [-17, 16.8], [-17.4, 6], [-17.4, -6]],
  playerStart: [0, 8], bossSpawn: [0, -4], enemySpawns: [[0, -12]], crabRoom: CRAB_ROOM,
  pieces: [{ type: 'crabBeach' }, at('upturnedBoat', -20.4, 3.4, .5), at('netRack', 20.2, 12.0, -1.2), at('crate', 19.6, 1.6, .5, { size: .8 }), at('crate', 20.8, 2.6, 1.1, { size: .62 }), at('giantShell', -19.8, -8.2, .8, { size: .8 })],
};
// moonlight from behind him, warm where his lamp is
ZONE_LOOKS.crabBeach = { ...ZONE_LOOKS.startIsland, ...{
  actor: { glow: '#ffe9c4', intensity: .8 },
  sky: { top: '#101550', mid: '#3b3f9e', horizon: '#a98ad2', bottom: '#2c3a86', sunCol: '#4a4a90' },
  fog: { color: '#6f74c4', density: .0065 },
  sun: { color: '#cfd6ff', strength: 1.62, softness: 2.4, dir: [.42, .66, -.62] },
  fill: { sky: '#a9b6ff', ground: '#8d6f9c', strength: .98, bounce: '#ffc9a0', intensity: .42 },
  grade: { shadows: '#5a56b4', highlights: '#ffe6c2', saturation: 1.12, contrast: 1.04 },
  bloom: .26, ao: .46, rays: .02, wind: .8,
} };
