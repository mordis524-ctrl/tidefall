// The builder's piece menu: which kit pieces it offers, their labels, and the options a new one starts with.
// A piece with no x/z (terrain, sea, weather...) covers the whole zone and is listed under "Whole zone".
import { BUILDINGS } from './data/town.js';
import { TOWN_PROPS } from './kit/townKit.js';
import { TREES } from './kit/treeKit.js';

const cap = s => s[0].toUpperCase() + s.slice(1);
export const PALETTE = [
  { group: 'fire scenery', items: [
    { label: 'Foundry seal', piece: { type: 'foundrySeal' } },
    { label: 'Molten spillway', piece: { type: 'slagFall' } },
    { label: 'Lava basin', whole: { type: 'caldera' } },
    { label: 'Broken foundry arch', piece: { type: 'forgeArch' } },
    { label: 'Cinder seam', piece: { type: 'cinderSeam' } },
    { label: 'Obsidian fan', piece: { type: 'obsidianFan' } },
  ] },
  { group: 'tide scenery', items: [
    { label: 'Sea fan garden', piece: { type: 'reefGarden' } },
    { label: 'Offshore watch spire', piece: { type: 'watchSpire' } },
  ] },
  { group: 'Glacier', items: [
    { label: 'Frozen cascade', piece: { type: 'iceCascade' } },
    { label: 'Aurora vein', piece: { type: 'auroraVein' } },
  ] },
  { group: 'orchard scenery', items: [
    { label: 'Orchard rampart', piece: { type: 'orchardWall' } },
    { label: 'Bell turret', piece: { type: 'bellTurret' } },
    { label: 'Straw target', piece: { type: 'strawTarget' } },
    { label: 'Pen rabbit', piece: { type: 'penBunny' } },
    { label: 'Swallows, butterflies and smoke', piece: { type: 'villageLife' } },
  ] },
  { group: 'Walls and towers', items: [
    { label: 'Draw stone wall', draw: 'wallRun', make: (a, b) => ({ type: 'wallRun', ...run(a, b), height: [2.4, 3.4], gaps: [] }) },
    { label: 'Draw ice wall', draw: 'iceWallRun', make: (a, b) => ({ type: 'iceWallRun', ...run(a, b), height: 3, gaps: [] }) },
    { label: 'Wall block', piece: { type: 'wall', axis: 'x', length: 2.42, height: 3 } },
    { label: 'Broken wall', piece: { type: 'brokenWall', axis: 'x', length: 2.42, height: 1.6 } },
    { label: 'Castle gate', piece: { type: 'gate', width: 6.8, height: 5.2 } },
    { label: 'Ice arch', piece: { type: 'iceArch', width: 8, height: 4 } },
    { label: 'Tower', piece: { type: 'tower', height: 6, roof: 'A' } },
    { label: 'Ruined tower', piece: { type: 'tower', height: 2.5 } },
  ] },
  { group: 'Nature', items: [
    { label: 'Blossom tree', piece: { type: 'blossomTree', skipRng: 0, vines: false } },
    ...Object.entries(TREES).map(([model, t]) => ({ label: t.name[0].toUpperCase() + t.name.slice(1), piece: { type: 'modelTree', model, height: t.height } })),
    { label: 'Frost pine', piece: { type: 'frostPine', size: 1 } },
    { label: 'Crystal cluster', piece: { type: 'crystalCluster', size: 1.2, hue: 0 } },
    { label: 'Frozen lake', piece: { type: 'frozenLake', r: 4 } },
    { label: 'Snow drift', piece: { type: 'snowDrift', size: 1.5 } },
    { label: 'Frost flowers', piece: { type: 'glowingFrostFlowers', count: 7 } },
    { label: 'Icicles', piece: { type: 'icicles', length: 2, count: 7 } },
    { label: 'Ice boss ring', piece: { type: 'iceArena', r: 6 } },
    { label: 'Ice lantern', piece: { type: 'iceLantern' } },
  ] },
  { group: 'Lights and decor', items: [
    // TRAVEL: destination and label are editable text options in the creator.
    { label: 'Zone portal', piece: { type: 'zonePortal', destination: 'choose', label: 'Travel portal' } },
    { label: 'Torch', piece: { type: 'torch' } },
    { label: 'Banner', piece: { type: 'banner', color: '#b02e4e' } },
    { label: 'Rune circle', piece: { type: 'runeDais' } },
    { label: 'Shipwreck', piece: { type: 'wreck' } },
  ] },
  { group: 'Town buildings', items: Object.entries(BUILDINGS).map(([id, b]) => ({ label: b.name, piece: { type: 'town' + cap(id), tier: 1 } })) },
  { group: 'Town props', items: Object.entries(TOWN_PROPS).map(([id, name]) => ({ label: name, piece: { type: 'town' + cap(id) } })) },
  { group: 'Whole zone', items: [
    { label: 'Grass and flowers', whole: { type: 'grassAndFlowers' } },
    { label: 'Rubble', whole: { type: 'rubble', count: 50 } },
    { label: 'Courtyard details', whole: { type: 'courtyardDetails', seed: 733 } },
    { label: 'Glowing mushrooms', whole: { type: 'glowFlora' } },
    { label: 'Shore rocks', whole: { type: 'shoreRocks', count: 40 } },
    { label: 'Sea', whole: { type: 'sea', z: 60 } },
    { label: 'Drifting motes', whole: { type: 'motes' } },
    { label: 'Snowfall', whole: { type: 'snowfall' } },
    { label: 'Coast ground', whole: { type: 'coastTerrain' } },
    { label: 'Ice ground', whole: { type: 'iceTerrain' } },
    { label: 'Frost patches', whole: { type: 'frostPatches' } },
  ] },
  { group: 'Markers', items: [{ label: 'Enemy spawn point', marker: 'enemy' }] },
];
// Straight wall from point a to point b, snapped to the main direction.
function run(a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  if (Math.abs(dx) >= Math.abs(dz)) return { axis: 'x', at: a[1], from: Math.min(a[0], b[0]), to: Math.max(a[0], b[0]) };
  return { axis: 'z', at: a[0], from: Math.min(a[1], b[1]), to: Math.max(a[1], b[1]) };
}
// Friendly names for any piece type (used in the properties panel and the whole-zone list).
export function labelOf(type) {
  for (const g of PALETTE) for (const it of g.items) { const p = it.piece || it.whole; if (p && p.type === type) return it.label; }
  if (type === 'wallRun') return 'Stone wall'; if (type === 'iceWallRun') return 'Ice wall';
  return type.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
}

// Pieces whose parts can be color-shifted on their own (the part names are set by the piece's builder).
const wallParts = ['stone', 'trim', 'ivy'];
export const PARTS = {
  blossomTree: ['leaves', 'trunk', 'lanterns'],
  townSmallTree: ['leaves', 'trunk'],
  wallRun: wallParts, wall: wallParts, brokenWall: wallParts,
  gate: [...wallParts, 'runes'],
  tower: [...wallParts, 'roof', 'windows'],
};
