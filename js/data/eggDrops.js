// WHERE EGGS COME FROM. One row per pet. Change numbers here, or use drop-tuner.html (a private page) to try changes
// in your browser and copy them back in as code.
//
// A row says: which pet, where its egg can drop (sources), the chance, and pity.
//   sources: list of places. Each one is
//     { type: 'boss', zone: 'drownedKeep' }   a boss fight ends in that zone ('any' = every zone)
//     { type: 'mob',  enemy: 'sailor', zone: 'any' }   any enemy of that type dies (zone optional)
//     { type: 'spin' }                         the end-of-boss spin (not built yet, so it does nothing for now)
//   chance: percent per eligible kill or clear (12 = 12%).
//   pity:   after this many eligible chances in a row WITHOUT the egg, the next one is guaranteed. 0 = no pity.
// A pet you already own, or already have an egg for, does not drop again.
export const DEFAULT_DROPS = [
  { pet: 'pip',   sources: [{ type: 'boss', zone: 'drownedKeep' }], chance: 8,  pity: 20 },
  { pet: 'kip',   sources: [{ type: 'boss', zone: 'drownedKeep' }], chance: 12, pity: 12 },
  { pet: 'scoop', sources: [{ type: 'boss', zone: 'iceCaverns' }],  chance: 12, pity: 12 },
  { pet: 'folio', sources: [{ type: 'boss', zone: 'iceCaverns' }],  chance: 4,  pity: 30 },
  // Chat's proposal is the Gloam Caves boss (1% with a guarantee by clear 50). That zone does not exist yet,
  // so for now the Ice Caverns boss is the stand-in. Not approved yet.
  { pet: 'raven', sources: [{ type: 'boss', zone: 'iceCaverns' }],  chance: 1,  pity: 50 },
];

export const PET_ORDER = ['pip', 'kip', 'scoop', 'folio', 'raven'];
export const PET_NAMES = { pip: 'Bonfire Fox', kip: 'Reef Prince', scoop: 'Diamond Digger', folio: 'Atlas Owl', raven: 'Amethystbound Raven' };
export const PET_RARITY = { pip: 'Common', kip: 'Common', scoop: 'Common', folio: 'Epic', raven: 'Super rare' };
export const ZONE_NAMES = { any: 'Any zone', applebellGreen: 'Applebell Green', drownedKeep: 'Drowned Keep', iceCaverns: 'Ice Caverns' };

const KEY = 'tf_drops';   // the tuner stores its version here (this browser only)

function valid(rows) {
  return Array.isArray(rows) && rows.every(r => r && typeof r.pet === 'string' && Array.isArray(r.sources)
    && Number.isFinite(+r.chance) && r.chance >= 0 && r.chance <= 100 && Number.isFinite(+r.pity) && r.pity >= 0);
}
export function getDrops() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const rows = JSON.parse(raw); if (valid(rows)) return rows; }
  } catch (e) { /* fall back to the defaults */ }
  return DEFAULT_DROPS;
}
export function saveDrops(rows) { if (!valid(rows)) throw new Error('Bad drop table'); localStorage.setItem(KEY, JSON.stringify(rows)); }
export function resetDrops() { localStorage.removeItem(KEY); }
export function usingCustomDrops() { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } }

// Short text for "where do I find it" lines.
export function describeSource(s) {
  if (s.type === 'spin') return 'the end-of-boss spin';
  if (s.type === 'mob') return (s.enemy || 'any enemy') + (s.zone && s.zone !== 'any' ? ' in ' + (ZONE_NAMES[s.zone] || s.zone) : '');
  return (s.zone && s.zone !== 'any' ? (ZONE_NAMES[s.zone] || s.zone) + ' boss' : 'any boss');
}
