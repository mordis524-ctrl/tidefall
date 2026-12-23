// NIGHT TITLE: every color and strength of the night title screen (js/title/night/). Change them here only.
// Glow colors are [r, g, b] and may go above 1 (they bloom); plain colors are hex.
export const LOOK = {
  exposure: 1.06,
  bloom: { strength: .42, radius: .6, threshold: .93 },
  fog: { color: '#4f9fc0', left: '#c98bb4', density: .0034 },   // far things take the color of the glowing horizon: teal on the right, rose on the left
  moonDir: [-.0733, .306, -1], moonSize: 3.4,          // radius in degrees
  stars: { n: 5200, big: 30, bright: 1.3, turn: 1.6, turnTime: 620 },   // the whole star sky sways by `turn` degrees in `turnTime` seconds
  moon: { lit: '#fff0cc', dark: '#2b5296', sea: '#1c3a78', rim: '#8fd0ff', glow: '#5fa4f0', light: [-.52, -.50, -.72] },
  clouds: { opacity: .62 },
  sea: { deep: '#0c2a68', near: '#0b2a62', shallow: '#1fa0b8', path: '#f6dfc0', foam: '#dcecff', skyK: .8 },
  lamp: { beam: [1.0, .78, .40], beamK: 1.05, wash: [.46, .30, .12], seaK: .8, lamp: [.72, .52, .26], halo: [.72, .50, .24], spin: .17 },
  glow: 1.3,                                          // how hard the baked windows and lanterns shine
  reflect: .62,                                        // castle and lighthouse mirrored in the water
  fall: { a: '#9fd4ff', b: '#f4f9ff', c: '#3f72c0' },
  petals: { n: 90, a: '#ff8ec8', b: '#ffe4f2' },
  light: { sky: '#aab4ff', ground: '#4a3a86', hemi: 1.35, key: '#b9c8ff', keyI: 2.0, rim: '#dfe6ff', rimI: 2.2 },
  treeTint: '#dcd2f2',                                 // the blossom trees in moonlight
  meadow: { grassLow: '#0c4350', grassMid: '#24906e', grassTop: '#b6f0a4', fringe: ['#0a2f4c', '#146a72', '#6fc9a4'], flowers: ['#ff9ad2', '#9fe6ff', '#fff0b8', '#c7a4ff'] },
  butterfly: { size: 1.25, glow: 1.5, tilt: .55, light: '#55b4ff', trail: [.45, 1.3, 2.6], trailN: 30 },
  flies: [{ at: 'right', r: 8, n: 26, color: '#ffe07c', h: 3.2 }, { at: 'left', r: 8, n: 18, color: '#d8ff8c', h: 3 }, { at: 'castle', r: 11, n: 24, color: '#ffd27a', h: 7 }],
};
