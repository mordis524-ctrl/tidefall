// A bright, windy day for the two test pages of the flower hills' creatures (bloomland-creatures-test.html). The land itself has a light of its own.
export const MEADOW_LOOK = {
  sky: { top:'#2f8ff0', mid:'#6cc4ff', horizon:'#fff0c8', bottom:'#8fd8f0', sunCol:'#ffe2a0' },
  fog: { color:'#d8efff', density:.003 },
  sun: { color:'#fff0cc', strength:2.5, softness:2.6, dir:[-.5,.66,.5] },
  fill: { sky:'#e6f2ff', ground:'#e6d08c', strength:1.3, bounce:'#ffe2b0', intensity:.35 },
  grade: { shadows:'#7a7ad0', highlights:'#fff0b8', saturation:1.08, contrast:1.03 },
  bloom:.30, ao:.45, rays:.04, wind:1, actor: { glow:'#fff0c0', intensity:.9 },
  water: { main:'#1a9ad0', accent:'#35d0d8', glow:'#d8fff8', intensity:1, speed:.6, scale:1.2 }, ice: { main:'#487ccf', accent:'#b7f5ff', glow:'#98ffff', intensity:.74, scale:1.1 },
  surface: { main:'#b0a070', accent:'#ffe6a0', glow:'#fff4c4', intensity:.08 }, verge: { main:'#4fa56a', accent:'#c8e06a', glow:'#fff7a8', intensity:.1 }, pieces: {},
};
