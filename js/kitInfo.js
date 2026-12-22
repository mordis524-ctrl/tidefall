// The builder's piece menu: which kit pieces it offers, their labels, and the options a new one starts with.
// A piece with no x/z (terrain, sea, weather...) covers the whole zone and is listed under "Whole zone".
import { BUILDINGS } from './data/town.js';
import { TOWN_PROPS } from './kit/townKit.js';
import { TREES } from './kit/treeKit.js';

const cap = s => s[0].toUpperCase() + s.slice(1);
export const PALETTE = [
  { group: 'Fire', items: [
    { label: 'Basalt hex floor', whole: { type: 'fireFloor' } },
    { label: 'Draw obsidian wall', draw: 'obsidianWall', make: obsidianRun },
    piece('obsidianGate','Obsidian gate'),
    piece('lavaRiver','Lava river',{length:12,width:4,bridgeOpening:0}),
    piece('basaltBridge','Basalt bridge',{length:6,width:3.6}),
    piece('forgeChimney','Forge chimney'),
    piece('basaltPillar','Basalt pillar',{height:3.8,radius:1.3}),
    piece('brazier','Brazier'),
    piece('mineCart','Mine cart',{track:true}),
    piece('mineRail','Short mine rail'),
    piece('steamVent','Steam vent'),
    piece('emberMushrooms','Ember mushrooms'),
    piece('lavaStone','Lava stepping stone'),
    piece('chainPost','Hanging chain post'),
    piece('anvil','Anvil'),
    piece('foundrySeal','Foundry seal'),
    piece('slagFall','Molten spillway (cliff edge)'),
    { label: 'Lava basin', whole: { type: 'caldera' } },
    piece('forgeArch','Broken foundry arch'),
    piece('cinderSeam','Cinder seam'),
    piece('obsidianFan','Obsidian fan'),
    // EMBERLOOK: fire-zone frame and atmosphere (js/kit/emberKit.js)
    piece('lavaFall','Lava fall (cliff)',{width:4,height:9}),
    piece('brassPipes','Brass forge pipes',{length:6}),
    piece('crucible','Pouring crucible'),
    { label: 'Basalt column rim', whole: { type: 'basaltRim' } },
    { label: 'Slag along the edge', whole: { type: 'slagScatter' } },
    { label: 'Rising embers and smoke', whole: { type: 'emberDrift' } }
  ] },
  { group: 'Tide', items: [
    piece('harborLantern','Harbor lantern post'),
    piece('tidePool','Tide pool'),
    piece('brokenColumn','Broken column',{height:2.4}),
    piece('tornPennant','Torn pennant'),
    piece('netBarrels','Net and barrels'),
    piece('beachedAnchor','Beached anchor'),
    piece('rowboat','Rowboat'),
    piece('gulls','Circling gulls'),
    piece('seaSpray','Sea spray'),
    piece('reefGarden','Sea fan garden'),
    piece('watchSpire','Offshore watch spire',{height:8}),
    piece('tidalBoulder','Tidal boulder',{size:1.3}),
    piece('keepPuddle','Puddle (mirrors lanterns)',{w:1.8,d:1.1}),   // KEEPLOOK
    piece('keepLedge','Stone ledge by a wall',{length:4,face:'s'}),   // KEEPLOOK
    piece('keepFallenColumn','Fallen column',{dx:3.4,dz:2}),   // KEEPLOOK
    piece('keepGlow','Glow pool on the ground',{size:5,color:'#1fb5b0'}),   // KEEPLOOK
    piece('keepKelp','Kelp clump',{count:7})   // KEEPLOOK
  ] },
  { group: 'Orchard', items: [
    piece('lilyPool','Lily pond'),
    piece('haystack','Haystack'),
    piece('orchardLights','Lantern string'),
    piece('petalBank','Petal bank'),
    piece('orchardWall','Orchard rampart'),
    piece('bellTurret','Bell turret'),
    piece('strawTarget','Straw target'),
    piece('penBunny','Pen rabbit'),
    piece('swallows','Swallows'),
    piece('butterflies','Butterflies')
  ] },
  { group: 'Town', items: [
    ...Object.entries(TOWN_PROPS).map(([id,name])=>piece('town'+cap(id),name)),
    piece('lanternPost','Lantern post (look standard)'),   // LOOKSTD
    piece('lanternPost','Lantern post with basket (look standard)',{basket:true}),   // LOOKSTD
    piece('flowerPlanter','Flower planter (look standard)'),   // LOOKSTD
    piece('chimneySmoke','Chimney smoke')
  ] },
  { group: 'Ice', items: [
    piece('frozenLantern','Frozen lantern'),
    piece('frozenBarrel','Frozen barrel'),
    piece('iceCascade','Frozen cascade'),
    piece('auroraVein','Aurora vein'),
    { label: 'Frost pine', piece: { type: 'frostPine', size: 1 } },
    { label: 'Crystal cluster', piece: { type: 'crystalCluster', size: 1.2, hue: 0 } },
    { label: 'Frozen lake', piece: { type: 'frozenLake', r: 4 } },
    { label: 'Snow drift', piece: { type: 'snowDrift', size: 1.5 } },
    { label: 'Frost flowers', piece: { type: 'glowingFrostFlowers', count: 7 } },
    { label: 'Icicles', piece: { type: 'icicles', length: 2, count: 7 } },
    { label: 'Ice boss ring', piece: { type: 'iceArena', r: 6 } },
    { label: 'Ice lantern', piece: { type: 'iceLantern' } },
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
    { label: 'Grove tree (look standard)', piece: { type: 'groveTree' } },   // LOOKSTD
    ...Object.entries(TREES).map(([model, t]) => ({ label: t.name[0].toUpperCase() + t.name.slice(1), piece: { type: 'modelTree', model, height: t.height } })),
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
  { group: 'Whole zone', items: [
    { label: 'Grass and flowers', whole: { type: 'grassAndFlowers' } },
    { label: 'Meadow grass (look standard)', whole: { type: 'meadowGrass' } },   // LOOKSTD
    { label: 'Meadow grass (clumps)', whole: { type: 'meadowGrass', look: 'clumps' } },   // LOOKSTD
    { label: 'Rubble', whole: { type: 'rubble', count: 50 } },
    { label: 'Courtyard details', whole: { type: 'courtyardDetails', seed: 733 } },
    { label: 'Glowing mushrooms', whole: { type: 'glowFlora' } },
    { label: 'Shore rocks', whole: { type: 'shoreRocks', count: 40 } },
    { label: 'Sea', whole: { type: 'sea', z: 60 } },
    { label: 'Drifting motes', whole: { type: 'motes' } },
    { label: 'Snowfall', whole: { type: 'snowfall' } },
    { label: 'Coast ground', whole: { type: 'coastTerrain' } },
    { label: 'Keep flagstone floor', whole: { type: 'keepFloor' } },   // KEEPLOOK
    { label: 'Keep dusk light', whole: { type: 'keepDusk' } },   // KEEPLOOK
    { label: 'Heaved slabs', whole: { type: 'keepSlabs', count: 30 } },   // KEEPLOOK
    { label: 'Sea fireflies', whole: { type: 'keepFireflies' } },   // KEEPLOOK
    { label: 'Painted puddles and cracks', whole: { type: 'keepFloorPaint', cracked: 12, puddles: [[-6, 6, 2.4, 1.4, .3], [6, -5, 2.2, 1.3, -.2]] } },   // TRIM
    { label: 'Painted ice cracks', whole: { type: 'iceFloorPaint', spots: [[-7, -4, .3, 4.4], [7, 4, -.4, 4.2]] } },
    { label: 'Painted petal drifts', whole: { type: 'petalPaint', spots: [[-8, 6], [8, -6]] } },
    { label: 'Ice ground', whole: { type: 'iceTerrain' } },
    { label: 'Frost patches', whole: { type: 'frostPatches' } },
  ] },
  { group: 'Markers', items: [{ label: 'Enemy spawn point', marker: 'enemy' }] },
];
function piece(type,label,options={}) { return {label,piece:{type,...options}}; }

// The editor checks from/to for minimum drag distance. Store the actual
// geometry at the midpoint so the normal move, copy and rotate tools work.
function obsidianRun(a,b){
  const {axis,at,from,to}=run(a,b),mid=(from+to)/2;
  const wall={type:'obsidianWall',length:to-from,height:3,
    x:axis==='x'?mid:at,z:axis==='x'?at:mid,rot:axis==='x'?0:-90};
  return Object.defineProperties(wall,{from:{value:from},to:{value:to}});
}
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
const wallParts = ['stone', 'trim', 'ivy', 'leaves', 'flowers', 'shells'];
export const PARTS = {
  zonePortal:['stone','brass','crystals','glow','vortex'],
  fireFloor:['basalt','bevel','seams','flecks'],
  obsidianWall:['stone','cap','cracks','glow'],
  obsidianGate:['stone','trim','runes','chain','glow'],
  lavaRiver:['lava','current','bank','glow'],
  basaltBridge:['deck','curb','trim','runes','glow'],
  forgeChimney:['brick','bands','grate','fire','glow','sparks','smoke'],
  brazier:['bowl','legs','flame'],
  mineCart:['wood','metal','wheels','ore','rails','ties'],
  mineRail:['rails','ties'],
  anvil:['metal','wood'],
  steamVent:['metal','vents','steam'],
  emberMushrooms:['caps','stems','glow'],
  lavaStone:['basalt','crust'],
  chainPost:['post','trim','chain','gem','glow'],
  foundrySeal:['rings','ticks','spokes','emblem'],
  slagFall:['stone','lava'],
  caldera:['basalt','stone','seams','lava','embers'],
  keepFloorPaint:['paint'], iceFloorPaint:['paint'], petalPaint:['petals'], iceGround:[],   // TRIM; iceGround: colors in js/data/icePaint.js
  forgeArch:['stone','trim','chains','runes','flame'],
  cinderSeam:['crack','glow'],
  lavaFall:['stone','lava'], brassPipes:['pipes','trim','stands','glow','steam'], crucible:['frame','trim','chain','crucible','mold','glow','sparks'],   // EMBERLOOK
  basaltRim:['stone','glow'], slagScatter:['rocks','glow'], emberDrift:['embers','smoke'],   // EMBERLOOK
  obsidianFan:['obsidian','crystals','glow'],
  harborLantern:['post','cap','glow'],
  tidePool:['water','ripples','rocks','kelp','shells'],
  brokenColumn:['stone','trim','moss','shell'],
  tornPennant:['pole','cloth','trim'],
  netBarrels:['wood','bands','net','helm'],
  beachedAnchor:['iron','ring'],
  rowboat:['hull','rim','seats'],
  gulls:['body','beak','leftWing','rightWing'],
  seaSpray:['spray','foam'],
  shoreRocks:['rocks','foam'],
  tidalRocks:['rocks','foam'],
  tidalBoulder:['rocks','shells','foam'],
  basaltPillar:['stone','seams','gems','glow'],
  reefGarden:['coral','fronds','shells','glow'],
  watchSpire:['stone','trim','roof','glow'],
  lilyPool:['water','rocks','pads','flowers','ripples'],
  haystack:['hay','twine'],
  orchardLights:['posts','string','glow'],
  petalBank:['leaves','petals'],
  orchardWall:['stone','trim'],
  bellTurret:['stone','roof','bell','finial'],
  strawTarget:['post','red','rings'],
  penBunny:['fur','ears','eyes'],
  butterflies:['flockA','flockB'],
  swallows:['flockA','flockB'],
  chimneySmoke:['smoke','wisps'],
  frozenLantern:['post','cap','glow'],
  frozenBarrel:['wood','bands','snow'],
  icicles:['blue','frost'],
  glowingFrostFlowers:['petals','leaves','stems','centers','glow'],
  iceCascade:['stone','water','snow','crystals','glow','mist'],
  auroraVein:['runes','glow'],
  iceLantern:['post','cap','glow','snow'],
  frostPine:['trunk','leaves','snow','ice','glow'],
  iceWallRun:['stone','ice','snow','veins','runes','crystals','blue','frost'],
  iceArch:['stone','post','cap','rim','glow','crystals','blue','frost','snow'],
  iceTerrain:['floor','stone','snow','crystals','blue','frost'],
  crystalCluster:['crystals','glow'],
  frozenLake:['rim','ice','runes','glow'],
  iceArena:['rim','floor','runes','stone','crystals','snow','glow'],
  frostPatches:['ice','ridges'],
  snowfall:['flakes','stars'],
  snowDrift:['snow'],
  townLampPost:['post','cap','trim','glow'],
  townWell:['stone','roof','wood','water','trim','glow'],
  townMarketStall:['wood','awning','trim','glow'],
  townBench:['boards','legs'],
  townBarrels:['wood','bands'],
  townCrates:['boards','frame','straps'],
  townFenceSegment:['posts','rails','caps'],
  townSignpost:['post','arrows','studs'],
  townCobblestonePath:['stone','pavers'],
  townFlowerBed:['planter','leaves','flowers'],
  townGate:['stone','trim','glow'],
  townWishTree:['leaves','trunk','ribbons','glow'],
  blossomTree: ['leaves', 'trunk', 'lanterns'],
  townSmallTree: ['leaves', 'trunk'],
  groveTree: ['leaves', 'trunk', 'fruit'],   // LOOKSTD
  lanternPost: ['post', 'base', 'arm', 'cap', 'lantern', 'trim', 'glow', 'basket', 'leaves', 'flowers'],   // LOOKSTD
  flowerPlanter: ['planter', 'soil', 'leaves', 'flowers', 'trim'],   // LOOKSTD
  meadowGrass: ['leaves', 'flowers'],   // LOOKSTD
  wallRun: wallParts, wall: wallParts, brokenWall: wallParts,
  gate: [...wallParts, 'runes', 'glow'],
  tower: [...wallParts, 'roof', 'windows'],
};
for(const id of Object.keys(BUILDINGS)){
  PARTS['town'+cap(id)]??=['walls','wood','roof','trim','glow'];
}
// Keep the whole-object picker alongside the individual paint controls.
for(const parts of new Set(Object.values(PARTS)))parts.push('all');
