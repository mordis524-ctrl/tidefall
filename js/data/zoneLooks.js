import { NEW } from './newLooks.js';
// GRAPHICS: sRGB paints. Intensity scales emission, not the base pigment.
// A piece's paint can be a key here or an object overriding any of these channels.
export const PAINTS = {
  twilight: { main:'#8aa7c4', accent:'#ffe2ab', glow:'#9aefff', intensity:.09 },
  tide: { main:'#08759c', accent:'#33dcc2', glow:'#bafff2', intensity:1.12 },
  rime: { main:'#487ccf', accent:'#b7f5ff', glow:'#98ffff', intensity:.74 },
  obsidian: { main:'#08061a', accent:'#452270', glow:'#bb5aff', intensity:1.6 },
  paving: { main:'#667999', accent:'#f0cda4', glow:'#92ffea', intensity:.06 },
  moss: { main:'#256e71', accent:'#76ad57', glow:'#ffbe79', intensity:.28 },
  compass: { main:'#355879', accent:'#f5cd89', glow:'#68fcec', intensity:.48 },
};

export const ZONE_LOOKS = {
  applebellGreen: {
    sky: { top:'#7462cc', mid:'#fba6d2', horizon:'#ffd187', bottom:'#e294af', sunCol:'#ffe5a9' },
    fog: { color:'#ffc5bb', density:.012 },
    sun: { color:'#ffdfac', strength:1.95, softness:2.5 },
    fill: { sky:'#fff0de', ground:'#9b86c2', strength:1.24, bounce:'#ffdeae', intensity:.22 },
    grade: { shadows:'#8864ab', highlights:'#ffdc98', saturation:1.08, contrast:1.02 },
    bloom:.16, ao:.5, rays:.09, wind:1,
    actor: { glow:'#fff4bc', intensity:.65 },
    water: { ...PAINTS.tide, speed:.55, scale:1.35 },
    ice: { ...PAINTS.rime, scale:1.1 },
    surface: { main:'#9f7c98', accent:'#ffcf8e', glow:'#ffeaac', intensity:.11 },
    verge: { main:'#357853', accent:'#9dce56', glow:'#fff393', intensity:.18 },
    pieces: {},
  },
  drownedKeep: {
    actor: { glow:'#ffedb8', intensity:.72 },
    sky: { top:'#51419b', mid:'#cb88cc', horizon:'#ffba86', bottom:'#655995', sunCol:'#ffdb8d' },
    fog: { color:'#ada5dc', density:.010 },
    sun: { color:'#ffdaa1', strength:2.22, softness:2.2 },
    fill: { sky:'#c4dafa', ground:'#8875a9', strength:1.28, bounce:'#89e8ee', intensity:.46 },
    grade: { shadows:'#6e64ae', highlights:'#ffddaa', saturation:1.12, contrast:1.045 },
    bloom:.34, ao:.54, rays:.075, wind:.8,
    water: { ...PAINTS.tide, speed:.74, scale:1 },
    ice: { ...PAINTS.rime, scale:1.4 },
    surface: PAINTS.twilight, verge: PAINTS.moss, inlay: PAINTS.compass,
    // Owner (Dec 20): the Keep floor keeps its own warm/cool flagstones and dark joints; no paving repaint here.
    // (PAINTS.paving stays available for any piece that wants it.)
  },
};

// START ISLAND (job 22): early morning, the sun low on the left behind the camera. tools/atelier/isle/bake.py uses the same sun.
ZONE_LOOKS.startIsland = {
  sky: { top:'#0d5fe0', mid:'#38b4ff', horizon:'#ffc2ae', bottom:'#4cc4e4', sunCol:'#ffb870' },
  fog: { color:'#cfe6f2', density:.0042 },
  sun: { color:'#ffe0b0', strength:2.5, softness:2.6, dir:[-.56,.62,.46] },
  fill: { sky:'#e6ecff', ground:'#e0a98c', strength:1.32, bounce:'#ffdcb8', intensity:.3 },
  grade: { shadows:'#8a74c4', highlights:'#ffe6b4', saturation:1.06, contrast:1.02 },
  bloom:.18, ao:.42, rays:.05, wind:.9,
  actor: { glow:'#ffe9b8', intensity:1.2 },
  water: { ...PAINTS.tide }, ice: { ...PAINTS.rime },
  surface: { main:'#a58ab0', accent:'#ffd9a0', glow:'#fff0c4', intensity:.08 },
  verge: { main:'#2f9d70', accent:'#a5dd66', glow:'#fff7a8', intensity:.1 },
  pieces: {},
};

// BELLWAKE VALE (switch valeGround): a late golden afternoon with cool violet shade. Before, the vale had no light of its own at all.
if (NEW.valeGround) ZONE_LOOKS.bellwake = {
  sky: { top:'#5a55c8', mid:'#f49ac8', horizon:'#ffcf8c', bottom:'#c98fc0', sunCol:'#ffe0a0' },
  fog: { color:'#e7b0d2', density:.0085 },
  sun: { color:'#ffdca4', strength:2.15, softness:2.4 },
  fill: { sky:'#dfe4ff', ground:'#8a74c0', strength:1.12, bounce:'#ffd6a8', intensity:.26 },
  grade: { shadows:'#5a4aa8', highlights:'#ffdc98', saturation:1.12, contrast:1.06 },
  bloom:.26, ao:.5, rays:.07, wind:1,
  actor: { glow:'#fff0b8', intensity:.8 },
  water: { ...PAINTS.tide }, ice: { ...PAINTS.rime },
  surface: { main:'#8f78a8', accent:'#ffd28f', glow:'#ffeaac', intensity:.1 },
  verge: { main:'#2f8d62', accent:'#a4d65c', glow:'#fff393', intensity:.16 },
  pieces: {},
};

export const lookFor = zone => ZONE_LOOKS[zone.look ?? zone.id] ?? ZONE_LOOKS[zone.base];
export function paintFor(value, base = PAINTS.twilight) {
  if (typeof value === 'string') return PAINTS[value] || base;
  return { ...base, ...value };
}

// GRAPHICS: source pigments retain the small differences between individual stones,
// leaves and shop signs. Piece and zone paints are applied on top.
export const CAUSEWAY = {
  top:'#c9cfe0',  side:'#3f4459',  kerb:'#565b74',
  kerbDark:'#4a4e66',  moss:'#3f7a4a',  mossDeep:'#2f6448',
  shell:'#d9cdb8',  foam:'#d8fff8',  pillar:'#6d6f88',
  cap:'#7d7f99',  rock:'#4d5068',  rockLight:'#5d5f78',
  pool:'#0f8f95',  slate:'#4f536b',  pearl:'#e3d6c2',
};
export const FLAG_COLORS = [
  [218, 13, 54, .34], [248, 10, 59, .26], [30, 17, 58, .17], [188, 12, 52, .15], [205, 8, 64, .08],
];
export const ORCHARD_LEAVES = [
  ['#234e3d','#367d48','#71b54b','#c5df79'], // orchard lime
  ['#184c4d','#28876a','#55be8b','#b0e8a2'], // mint / jade
  ['#3a5433','#688d37','#aac94b','#e0dc83'], // honey green
  ['#214c49','#3a8462','#81bb79','#c7ebaf'], // cool sage
];
export const TOWN_PAINT = {
  wood:'#743647',oak:'#c16b39',cream:'#ffedba',gold:'#ffb526',leaf:'#58bb49',
  dark:'#362443',slate:'#596184',lit:'#fff386',rose:'#ff4678',aqua:'#54fafa',
  accents:{
    gate:'#236dff',sanctuary:'#eb254b',wishTree:'#ed53c3',hall:'#7043da',
    atelier:'#09bdb9',forge:'#ef5016',garden:'#71ba29',kitchen:'#ff91a7',printshop:'#ffbf14'
  },
  lane:['#e8c69d','#cc9980','#e1b18d','#d5a388','#efcdaa','#c6927f'],
};
