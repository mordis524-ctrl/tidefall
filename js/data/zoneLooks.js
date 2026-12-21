// GRAPHICS: sRGB paints. Intensity scales emission, not the base pigment.
// A piece's paint can be a key here or an object overriding any of these channels.
export const PAINTS = {
  twilight: { main:'#8aa7c4', accent:'#ffe2ab', glow:'#9aefff', intensity:.09 },
  tide: { main:'#08759c', accent:'#33dcc2', glow:'#bafff2', intensity:1.12 },
  rime: { main:'#487ccf', accent:'#b7f5ff', glow:'#98ffff', intensity:.74 },
  obsidian: { main:'#08061a', accent:'#452270', glow:'#bb5aff', intensity:1.6 },
  paving: { main:'#667999', accent:'#f0cda4', glow:'#92ffea', intensity:.06 },
  moss: { main:'#24866b', accent:'#a0d75a', glow:'#ffbe79', intensity:.28 },
  compass: { main:'#355879', accent:'#f5cd89', glow:'#68fcec', intensity:.48 },
};

export const ZONE_LOOKS = {
  drownedKeep: {
    sky: { top:'#51419b', mid:'#cb88cc', horizon:'#ffba86', bottom:'#655995', sunCol:'#ffdb8d' },
    fog: { color:'#ada5dc', density:.010 },
    sun: { color:'#ffdaa1', strength:2.22, softness:2.2 },
    fill: { sky:'#c4dafa', ground:'#8875a9', strength:1.28, bounce:'#89e8ee', intensity:.46 },
    grade: { shadows:'#6e64ae', highlights:'#ffddaa', saturation:1.12, contrast:1.045 },
    bloom:.34, ao:.54, rays:.075, wind:.8,
    water: { ...PAINTS.tide, speed:.74, scale:1 },
    ice: { ...PAINTS.rime, scale:1.4 },
    surface: PAINTS.twilight, verge: PAINTS.moss, inlay: PAINTS.compass,
    pieces: { keepRunFloor:{ floor:PAINTS.paving } },
  },
};

export const lookFor = zone => ZONE_LOOKS[zone.look ?? zone.id];
export function paintFor(value, base = PAINTS.twilight) {
  if (typeof value === 'string') return PAINTS[value] || base;
  return { ...base, ...value };
}
