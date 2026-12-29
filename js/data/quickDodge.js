// THE QUICK DODGE (switch `quickDodge`): how it looks. Distance, time, safety and cooldown are NOT here, they stay in js/data/abilityUpgrades.js (dodge).
// A form of a class wears the colors of its line. deep = edge of the shadows he leaves, bright = their light, core = the flash; bit = what flies off
// (a shape of js/fx/paintAtlas.js); flash = how much of him turns to light on the way (0 = he only runs, 1 = nothing but light).
export const QUICK = {
  warrior: { deep: '#ff9414', bright: '#ffe06e', core: '#fff6d2', bit: 'shard', flash: .45 },
  rogue: { deep: '#b23cff', bright: '#ff9cf4', core: '#fff0ff', bit: 'shard', flash: .55 },
  ranger: { deep: '#1f9c55', bright: '#b6f06a', core: '#f4ffd8', bit: 'leaf', flash: .45 },
  mage: { deep: '#6fc4ff', bright: '#d6fbff', core: '#ecfdff', bit: 'star', flash: .55 },
  summoner: { deep: '#1fd0a6', bright: '#c6ffe8', core: '#eafff4', bit: 'flameB', flash: .5 },
};
export const DASH = {
  ghosts: 3, ghostLife: .26,         // shadows he leaves behind him, seconds each stays
  lean: .62, sink: .13,              // how far he leans into it (radians), how much lower he runs (metres)
  lead: .28,                         // he shoots off: at most this many metres ahead of where the game has him, gone again at the end
  stretch: .26, intoHit: .12,
  hitGhost: .42, hitWide: 1.7,       // the dash into an attack (dashHit) is easier to see: its shadows stay longer, its strokes are this many times as wide
  settle: .20,         // drawn out along the way; seconds he needs to stand up again (looks only, he can act at once)
  bits: 14, dust: 7,
};
