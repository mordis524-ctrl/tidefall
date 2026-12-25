// SQUEEZING THROUGH THE PASS between Bellwake and the Dandledown (switch `squeeze`): every number, color and word. Code: js/land/bloom/squeeze.js.
// Rock: tools/atelier/bloomland/pass (build.sh). The way itself: PATH in bloomPass.js (Bellwake's half) and PASS in bloomland.js (the other half).
export const ROCK = {
  vale: { file: 'assets/models/blender/bloomland/pass_vale.glb', at: [98, 0, -98], light: 1.2, green: 1.2 },
  dandle: { file: 'assets/models/blender/bloomland/pass_dandle.glb', at: [-6, 14.4, 127], light: .82, green: .95 },
};
// s = meters along the way, counted from Bellwake's side in both halves. The hero runs by himself between from and to, the camera sinks behind him.
export const LEAD = {
  pace: .74, back: 5.6, high: 3.1, ahead: 10, aim: 3.3, down: 1.5, up: 1.2,        // how fast he goes; the low camera: meters behind and above him, what it looks at; seconds to sink and to rise
  vale: { from: 6, to: 38 }, dandle: { from: 18.5, to: 44.5, rise: 36 },           // vale: at `to` the next land loads; dandle: `rise` = here the camera lets go when he has seen the view before
};
// The first time he comes out: the camera flies on past him and up. t = seconds after he has reached the light. eye and look in the land's meters
export const REVEAL = {
  at: 36.2, end: 9.4, title: 3.3, gust: .15, stop: 1.5,
  keys: [
    { t: 1.5, eye: [-8.6, 17.4, 113.0], look: [-7.0, 20.5, 60] },
    { t: 3.4, eye: [-11.5, 20.5, 106.0], look: [0, 33, -40] },
    { t: 6.2, eye: [-9.0, 29.0, 95.0], look: [6, 42, -58] },
    { t: 9.4, eye: [-2.0, 35.0, 84.0], look: [8, 44, -58] },
  ],
};
export const AIRS = { seed: '#fffdf0', petals: ['#fff8ea', '#ffeec8', '#ffd2dc', '#ffe08a'], light: '#ffe9b0', dust: '#fff0c8', core: '#f4dc98', gold: '#dc9c48', rose: '#4c9ae0', 
  inside: ['#14422c', '#2a7440', '#5aa04c'],
  heaps: [['#a83880', '#e060a4', '#ff9ac8', '#ffd8e4'], ['#d8a4b8', '#f8d8d8', '#fff4e4', '#fffaf0'], ['#b8743c', '#f0b858', '#ffe08c', '#fff6d0']],      // the heaps of blossom on the rock: base, body, light, top
  loading: 'assets/art/loading_pass.webp' };
