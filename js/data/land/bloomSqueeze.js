// SQUEEZING THROUGH THE PASS between Bellwake and the Dandledown (switch `squeeze`): every number, color and word. Code: js/land/bloom/squeeze.js.
// Rock: tools/atelier/bloomland/pass (build.sh). The way itself: PATH in bloomPass.js (Bellwake's half) and PASS in bloomland.js (the other half).
export const ROCK = {
  vale: { file: 'assets/models/blender/bloomland/pass_vale.glb', at: [98, 0, -98], light: 1.2, green: 1.2 },
  dandle: { file: 'assets/models/blender/bloomland/pass_dandle.glb', at: [-6, 14.4, 127], light: .82, green: .95 },
};
// s = meters along the way, counted from Bellwake's side in both halves. The hero runs by himself between from and to, the camera sinks behind him.
export const LEAD = {
  pace: .74, back: 5.6, high: 3.1, ahead: 10, aim: 3.3, down: 1.5, up: 1.2,        // how fast he goes; the low camera: meters behind and above him, what it looks at; seconds to sink and to rise
  vale: { from: 6, to: 38 }, dandle: { from: 18.5, to: 44.5, stand: 48, rise: 36 },           // vale: at `to` the next land loads; dandle: `rise` = here the camera lets go when he has seen the view before
};
// The first time he comes out: the camera flies on past him and up. t = seconds after he has reached the light. eye and look in the land's meters
export const REVEAL = {
  at: 36.2, end: 9.6, title: 1.9, gust: .15, stop: 1.5,
  keys: [
    { t: 1.3, eye: [-8.2, 17.4, 115.6], look: [-6.5, 19.5, 60] },
    { t: 5.2, eye: [-9.0, 18.9, 115.0], look: [0, 22.5, -10] },      // he stands on the balcony, small, with the last rocks left and right
    { t: 7.2, eye: [-7.5, 25.0, 104.0], look: [5, 34, -58] },
    { t: 9.6, eye: [-2.0, 34.0, 88.0], look: [8, 42, -58] },
  ],
};
export const AIRS = { seed: '#fffdf0', petals: ['#fff8ea', '#ffeec8', '#ffd2dc', '#ffe08a'], light: '#ffe9b0', sand: '#a8764c', dust: '#fff0c8', core: '#f4dc98', gold: '#dc9c48', rose: '#4c9ae0', 
  inside: ['#14422c', '#2a7440', '#5aa04c'],
  heaps: [['#a83880', '#e060a4', '#ff9ac8', '#ffd8e4'], ['#d8a4b8', '#f8d8d8', '#fff4e4', '#fffaf0'], ['#b8743c', '#f0b858', '#ffe08c', '#fff6d0']],      // the heaps of blossom on the rock: base, body, light, top
  loading: 'assets/art/loading_pass.webp' };
