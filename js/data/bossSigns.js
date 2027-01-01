// BOSS SIGNS (switch `bossSigns`; the owner, Jan 1, 2027: "I don't want to just recolor the boss warnings, I want to make them fit the boss ... otherwise it just becomes: avoid the red warning").
// Every boss paints his warnings in his own picture. Brasscap keeps his (his word: "his look cool"), the Tollkeeper keeps his ringing circles, only his plain blows were without a bell.
// What stays the same for all of them, so it is always fair: the bright edge is exactly where it hits · it fills from the edge to the middle while time runs out · just before it lands everything goes pale.
// Who uses which: `sign` in js/data/animations.js (warnings played as a look) and `mark.sign` in js/data/captainNear.js. Drawing: js/fx/bossSigns.js.
//   art   the picture: star, anchor, cage, bell, rock       bed = the ground before it fills, fill = after, line = edge and picture, glow = the light in it. Never the sea green of "stand here, you are safe"
export const ARTS = { star: 1, anchor: 2, cage: 3, bell: 4, rock: 5 };
export const SIGNS = {
  star: { art: 'star', bed: '#1a1148', fill: '#5b34c8', line: '#fff1c4', glow: '#ffd56a' },            // Mistralune: a star sinks into the ground, night all around it
  sea: { art: 'anchor', bed: '#0a1830', fill: '#1b4a86', line: '#f0cf92', glow: '#f4fbff' },           // the Drowned Captain: black water comes in over a rope, with his anchor in it
  cage: { art: 'cage', bed: '#1c0f26', fill: '#f0962a', line: '#ffd98c', glow: '#fff3cf' },            // Orren: the bars of his cage, and the stolen morning between them
  cageCold: { art: 'cage', bed: '#120c30', fill: '#6a52e6', line: '#d5ccff', glow: '#f3f0ff' },        // the same blow once more, by an evening he left behind
  rock: { art: 'rock', bed: '#241a1c', fill: '#8a5b46', line: '#ffe0ae', glow: '#ff7a2c' },          // the big rock crab: the ground breaks into slabs like his shell. Never blue and white here: that means safe
  bell: { art: 'bell', bed: '#141c33', fill: '#a8641c', line: '#ffd27a', glow: '#fff0c8' },            // the Tollkeeper's plain blows
};
export const EDGE = .13, PALE = [.86, .45];          // meters the bright edge is wide · from this share of the time on it goes pale, and how pale
