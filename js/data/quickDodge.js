// THE QUICK DODGE (switch `quickDodge`): how it looks. Distance, time, safety and cooldown are NOT here, they stay in js/data/abilityUpgrades.js (dodge).
// A form of a class wears the colors of its line. deep = edge of the shadows he leaves, bright = their light, core = the flash; bit = what flies off
// (a shape of js/fx/paintAtlas.js); flash = how much of him turns to light on the way (0 = he only runs, 1 = nothing but light).
export const QUICK = {
  warrior: { deep: '#ff7a1c', bright: '#ffd36a', core: '#fff3c8', bit: 'ember', flash: .45 },
  rogue: { deep: '#7a2ce0', bright: '#d59bff', core: '#f6e6ff', bit: 'shard', flash: .55 },
  ranger: { deep: '#1f9c55', bright: '#b6f06a', core: '#f4ffd8', bit: 'leaf', flash: .45 },
  mage: { deep: '#1f6cf0', bright: '#7fe6ff', core: '#ecfdff', bit: 'star', flash: .55 },
  summoner: { deep: '#12907c', bright: '#8dffcf', core: '#eafff4', bit: 'flameB', flash: .5 },
};
export const DASH = {
  ghosts: 5, ghostLife: .21,         // shadows he leaves behind him, seconds each stays
  lean: .62, sink: .13,              // how far he leans into it (radians), how much lower he runs (metres)
  lead: .28,                         // he shoots off: at most this many metres ahead of where the game has him, gone again at the end
  stretch: .16, settle: .16,         // drawn out along the way; seconds he needs to stand up again (looks only, he can act at once)
  bits: 14, dust: 7,
};
