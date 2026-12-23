// NIGHT TITLE: every color and strength of the night title screen (js/title/night/). Change them here only.
// Glow colors are [r, g, b] and may go above 1 (they bloom); plain colors are hex.
export const LOOK = {
  exposure: 1.06,
  bloom: { strength: .5, radius: .62, threshold: .86 },
  fog: { color: '#3b4aa6', density: .0036 },
  moonDir: [-.073, .289, -1], moonSize: 3.0,          // radius in degrees
  sky: { horizon: '#6f86d8', horizonMoon: '#b9c6f6', low: '#4152b4', mid: '#26308c', high: '#121858', top: '#080b34', violet: '#4a2f96', teal: '#1d5f9c',
    milky: '#a79cf2', milkyWarm: '#e9a8d8', milkyK: .62, milkyAxis: [.52, -.80, -.26] },
  stars: { n: 1500, big: 34, bright: 1.5 },
  moon: { face: '#fffaf0', sea: '#c9cdea', glow: '#9fb6ff', ring: '#cfd9ff' },
  clouds: { opacity: .92 },
  sea: { deep: '#0a1a58', near: '#0e2f74', shallow: '#1fa0b8', path: '#e6eeff', foam: '#dcecff', skyK: .8 },
  lamp: { beam: [1.0, .86, .58], beamK: .62, wash: [.62, .40, .16], seaK: .8, lamp: [3.4, 2.7, 1.6], halo: [1.5, 1.08, .56], spin: .17 },
  glow: 1.55,                                          // how hard the baked windows and lanterns shine
  reflect: .62,                                        // castle and lighthouse mirrored in the water
  fall: { a: '#9fd4ff', b: '#f4f9ff', c: '#3f72c0' },
  petals: { n: 90, a: '#ff8ec8', b: '#ffe4f2' },
  light: { sky: '#aab4ff', ground: '#4a3a86', hemi: 1.35, key: '#b9c8ff', keyI: 2.0, rim: '#dfe6ff', rimI: 2.2 },
  treeTint: '#dcd2f2',                                 // the blossom trees in moonlight
  meadow: { grassLow: '#0d3f55', grassTop: '#6fd08a', flowers: ['#ff9ad2', '#9fe6ff', '#fff0b8', '#c7a4ff'] },
  butterfly: { size: 1.25, glow: 1.5, tilt: .55, light: '#55b4ff', trail: [.45, 1.3, 2.6], trailN: 30 },
  flies: [{ at: 'right', r: 8, n: 26, color: '#ffe07c', h: 3.2 }, { at: 'left', r: 8, n: 18, color: '#d8ff8c', h: 3 }, { at: 'castle', r: 11, n: 24, color: '#ffd27a', h: 7 }],
};
