// Zones made in the builder (creator mode), stored in the browser under one key.
// Each zone is plain data in the same format as js/zones/*.js.
import { DROWNED_KEEP } from './zones/drownedKeep.js';
import { ICE_CAVERNS } from './zones/iceCaverns.js';
// TRAVEL: register the town as a playable and editable preset.
import { APPLEBELL_GREEN } from './zones/applebellGreen.js';

const KEY = 'tf_zones_v1';
export const PRESETS = {
  // TRAVEL: town and combat presets.
  applebellGreen: APPLEBELL_GREEN,
  drownedKeep: DROWNED_KEEP,
  iceCaverns: ICE_CAVERNS,
  emptyCoast: { id: 'emptyCoast', name: 'Empty courtyard', kind:'combat', size: 18, shape: 'coast', playerStart: [0, 8], bossSpawn: [0, -12], enemySpawns: [[0, -14], [-14, 0], [14, 0]],
    pieces: [{ type: 'coastTerrain' }, { type: 'sea', z: 60 }, { type: 'motes' }] },
  emptyIce: { id: 'emptyIce', name: 'Empty ice field', kind:'combat', size: 18, shape: 'ice', playerStart: [0, 9], bossSpawn: [0, -12], enemySpawns: [[0, -14], [-14, 0], [14, 0]],
    pieces: [{ type: 'iceTerrain' }, { type: 'snowfall' }] },
};
// TRAVEL: surface the hub in the creator's preset menu.
export const PRESET_NAMES = { applebellGreen: 'Applebell Green', drownedKeep: 'The Drowned Keep', iceCaverns: 'Ice Caverns', emptyCoast: 'Empty courtyard', emptyIce: 'Empty ice field' };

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
