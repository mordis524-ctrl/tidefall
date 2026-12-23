// REDMOON: a suggested evening light for Stairwater (same shape as ZONE_LOOKS). Warm lantern dusk under a big red moon,
// bright enough that the hero always reads. The south faces are what the player sees, so the bounce from the south does a lot here.
export const REDMOON_LOOK = {
  sky: { top:'#251a5c', mid:'#6a3a92', horizon:'#e8606a', bottom:'#3c2456', sunCol:'#ff7a5a' },
  fog: { color:'#523a7c', density:.010 },
  sun: { color:'#ffc3a6', strength:1.7, softness:2.6 },
  fill: { sky:'#c9c0ff', ground:'#b08a9a', strength:1.25, bounce:'#ffd9b4', intensity:1.35 },
  grade: { shadows:'#5a3a96', highlights:'#ffc890', saturation:1.06, contrast:1.04 },
  bloom:.34, ao:.55, rays:.05, wind:.8,
  actor: { glow:'#ffe0b0', intensity:.72 },
  water: { main:'#0b6f7c', accent:'#35e0a8', glow:'#b8ffe0', intensity:1.1, speed:.55, scale:1.2 },
  ice: { main:'#487ccf', accent:'#b7f5ff', glow:'#98ffff', intensity:.74, scale:1.1 },
  surface: { main:'#8a5a92', accent:'#ffc890', glow:'#ff9a86', intensity:.12 },
  verge: { main:'#2f5f5a', accent:'#7fa855', glow:'#ffd08a', intensity:.14 },
  pieces: {},
};
