import { EMBER_DEPTHS } from './zones/emberDepths.js';
// Zones made in the builder (creator mode), stored in the browser under one key.
// Each zone is plain data in the same format as js/zones/*.js.
import { DROWNED_KEEP } from './zones/drownedKeep.js';
import { ICE_CAVERNS } from './zones/iceCaverns.js';
import { CRYSTAL_CAVERN } from './zones/crystalCavern.js';
// TRAVEL: register the town as a playable and editable preset.
import { APPLEBELL_GREEN } from './zones/applebellGreen.js';
import { START_ISLAND } from './zones/startIsland.js';   // ISLAND

const KEY = 'tf_zones_v1';
export const PRESETS = {
  // TRAVEL: town and combat presets.
  applebellGreen: APPLEBELL_GREEN,
  startIsland: START_ISLAND,   // ISLAND: ?play&zone=startIsland, not linked yet
  drownedKeep: DROWNED_KEEP,
  iceCaverns: ICE_CAVERNS,
  emberDepths: EMBER_DEPTHS,
  crystalCavern: CRYSTAL_CAVERN,   // test zone: ?zone=crystalCavern
  emptyCoast: { id: 'emptyCoast', name: 'Empty courtyard', kind:'combat', size: 18, shape: 'coast', playerStart: [0, 8], bossSpawn: [0, -12], enemySpawns: [[0, -14], [-14, 0], [14, 0], [0, 14]],
    pieces: [{ type: 'coastTerrain' }, { type: 'sea', z: 60 }, { type: 'motes' }] },
  emptyIce: { id: 'emptyIce', name: 'Empty ice field', kind:'combat', size: 18, shape: 'ice', playerStart: [0, 9], bossSpawn: [0, -12], enemySpawns: [[0, -14], [-14, 0], [14, 0], [0, 14]],
    pieces: [{ type: 'iceTerrain' }, { type: 'snowfall' }] },
  emptyTown: { id: 'emptyTown', name: 'Empty town meadow', kind:'combat', size: 23, shape: 'town', playerStart: [0, 10], bossSpawn: [0, -12], enemySpawns: [[0, -16], [-16, 0], [16, 0], [0, 16]],
    pieces: [{ type: 'coastTerrain', floor: .01 }, { type: 'grassAndFlowers', clumps: 310, inside: 270 }, { type: 'motes', count: 160, color: [1.6, 1.15, .5] }] },
};
// TRAVEL: surface the hub in the creator's preset menu.
export const PRESET_NAMES = { applebellGreen: 'Applebell Green', drownedKeep: 'The Drowned Keep', iceCaverns: 'Ice Caverns', emberDepths: 'Ember Depths', emptyCoast: 'Empty courtyard', emptyIce: 'Empty ice field', emptyTown: 'Empty town meadow' };

function read() { try { return JSON.parse(localStorage.getItem(KEY)) || { zones: {} }; } catch (e) { return { zones: {} }; } }
function write(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { console.warn('Could not save zone', e); return false; } }

export function listZones() { return Object.values(read().zones).sort((a, b) => (b.saved || 0) - (a.saved || 0)); }
export function loadZone(id) { return read().zones[id] || null; }
export function saveZone(zone) { const db = read(); zone.saved = Date.now(); db.zones[zone.id] = zone; return write(db); }
export function deleteZone(id) { const db = read(); delete db.zones[id]; return write(db); }
// A fresh editable copy of a preset (never edits the built-in zone files).
export function copyOfPreset(key) {
  const z = JSON.parse(JSON.stringify(PRESETS[key] || PRESETS.drownedKeep));
  z.id = 'my' + Date.now().toString(36); z.name = 'My ' + (PRESET_NAMES[key] || 'zone'); z.base = key; return z;
}
export function downloadZone(zone) {
  const blob = new Blob([JSON.stringify(zone, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = (zone.name || 'zone').replace(/[^a-z0-9 _-]/gi, '').trim().replace(/\s+/g, '-') + '.zone.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export async function readZoneFile(file) {
  const z = JSON.parse(await file.text());
  if (!z || !Array.isArray(z.pieces)) throw new Error('Not a zone file');
  z.id = 'my' + Date.now().toString(36); return z;
}

// LEVEL SIZE: a zone's scale stretches its ground shape, walkable area and every piece position (pieces keep their own size).
// 1 = the size the built-in zones were made at.
export const LEVEL_SIZES = [{ id: .75, name: 'Small' }, { id: 1, name: 'Normal' }, { id: 1.5, name: 'Large' }, { id: 2, name: 'Huge' }];
const POS_KEYS = ['x', 'z', 'x0', 'x1', 'z0', 'z1', 'at', 'from', 'to'];
export function scaleZone(z, k) {
  if (k === 1) return z;
  const pt = a => a.map(v => v * k);
  z.scale = (z.scale || 1) * k; z.size = (z.size || 18) * k;
  z.playerStart = pt(z.playerStart); z.bossSpawn = pt(z.bossSpawn); z.enemySpawns = z.enemySpawns.map(pt);
  for (const p of z.pieces) {
    for (const key of POS_KEYS) if (typeof p[key] === 'number') p[key] *= k;
    if (Array.isArray(p.gaps)) p.gaps = p.gaps.map(pt);
  }
  return z;
}
// A brand-new level from the New level window: name, starting point (a preset key), combat or town, and size.
export function newLevel({ name, start, kind, size }) {
  const z = scaleZone(copyOfPreset(start), size || 1);
  z.name = name || 'My level'; z.kind = kind === 'town' ? 'town' : 'combat';
  saveZone(z); return z;
}
