// NIGHT TITLE: every color and strength of the night title screen (js/title/night/). Change them here only.
// Glow colors are [r, g, b] and may go above 1 (they bloom); plain colors are hex.
export const LOOK = {
  exposure: 1.06,
  bloom: { strength: .42, radius: .6, threshold: .93 },
  fog: { color: '#2f3f9a', density: .0036 },
  moonDir: [-.080, .285, -1], moonSize: 2.35,          // radius in degrees
  sky: { horizon: '#5571cc', horizonMoon: '#9db0ee', low: '#2f43a2', mid: '#1b2576', high: '#0e1450', top: '#060828', violet: '#41298a', teal: '#164f8e',
    milky: '#8f8bea', milkyWarm: '#d08fd0', milkyK: .40, milkyAxis: [.52, -.80, -.26] },
  stars: { n: 3000, big: 40, bright: 1.35 },
  moon: { face: '#f1ebe0', sea: '#b3badf', glow: '#7f9aff', ring: '#cfd9ff' },
  clouds: { opacity: .92 },
  sea: { deep: '#0a1a58', near: '#0c2766', shallow: '#1fa0b8', path: '#e6eeff', foam: '#dcecff', skyK: .8 },
  lamp: { beam: [1.0, .78, .40], beamK: 1.05, wash: [.46, .30, .12], seaK: .8, lamp: [1.15, .84, .42], halo: [1.0, .70, .34], spin: .17 },
  glow: 1.3,                                          // how hard the baked windows and lanterns shine
  reflect: .62,                                        // castle and lighthouse mirrored in the water
  fall: { a: '#9fd4ff', b: '#f4f9ff', c: '#3f72c0' },
  petals: { n: 90, a: '#ff8ec8', b: '#ffe4f2' },
  light: { sky: '#aab4ff', ground: '#4a3a86', hemi: 1.35, key: '#b9c8ff', keyI: 2.0, rim: '#dfe6ff', rimI: 2.2 },
  treeTint: '#dcd2f2',                                 // the blossom trees in moonlight
  meadow: { grassLow: '#0c4350', grassMid: '#24906e', grassTop: '#b6f0a4', flowers: ['#ff9ad2', '#9fe6ff', '#fff0b8', '#c7a4ff'] },
  butterfly: { size: 1.25, glow: 1.5, tilt: .55, light: '#55b4ff', trail: [.45, 1.3, 2.6], trailN: 30 },
  flies: [{ at: 'right', r: 8, n: 26, color: '#ffe07c', h: 3.2 }, { at: 'left', r: 8, n: 18, color: '#d8ff8c', h: 3 }, { at: 'castle', r: 11, n: 24, color: '#ffd27a', h: 7 }],
};
