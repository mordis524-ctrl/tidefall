// TITLE NIGHT (Dec 21, owner): a bright moonlit night version of the title backdrop, picked by the URL flag ?night.
// The default title (no flag) is the magical dusk and does not read this file's colors at all.
// Every night color and strength lives here (everything-recolorable rule): the scene code only reads NIGHT.
// Glow colors are [r, g, b] with values above 1 (they bloom); plain colors are hex.
export const TITLE_NIGHT = typeof location !== 'undefined' && new URLSearchParams(location.search).has('night');

export const NIGHT = {
  exposure: 1.1,                                   // a bright night: everything stays readable
  bloom: { strength: .72, radius: .5, threshold: .88 },
  fog: { color: '#34418a', density: .0034 },       // soft blue sea haze
  moonDir: [.485, .32, -1],                        // between the keep and the lighthouse, its path running down the channel

  sky: {
    horizon: '#4d5cb0', horizonMoon: '#9aa8e8',    // horizon glow, brighter under the moon
    band: '#3a3d9a', mid: '#232680', top: '#0b0e3a', topSide: '#162c6e', below: '#1b2056',
    hillsFar: '#2e3a86', hillsNear: '#1e2560',
    moon: '#fbf6ea', moonGlow: '#a9b8ff', moonSize: 1.7,   // full moon, radius in degrees
    stars: .06, starBright: 1.7,                   // share of sky cells holding a star, brightness
    milky: '#8c8ce6', milkyStrength: .3, milkyAxis: [-.43, -.85, -.3],   // the soft milky band (axis = its circle's pole: top-left to right horizon)
    shootEvery: 8,                                 // seconds between shooting stars
  },
  sea: { deep: '#0d1f56', shallow: '#1a5c8c', sky: '#3f4aa4', glint: '#dbe6ff', moonPath: '#d6e4ff', moonPathWidth: .07 },
  seaMist: { color: '#b4c2ff', opacity: .42, beam: [.95, .78, .5], layers: [[1.3, .034, 0], [2.8, .022, 7]] },   // [height, noise scale, seed]
  clouds: { colors: ['#d6e0ff', '#2f3680', '#4a55a6', '#7682c8'], opacity: .62 },   // rim, shade, lit top, highlight
  waterfall: { a: '#8fdcff', b: '#eef8ff', c: '#2d70b0' },
  petals: { n: 130, a: '#e48fd4', b: '#f6e8ff' },
  grass: { keep: '#36725a', isles: '#3f7666', fgRight: '#37775c', fgLeft: '#336f57' },
  light: { hemiSky: '#9fb2ff', hemiGround: '#3b356e', hemi: 1.25, key: '#b9c8ff', keyI: 2.4, rim: '#dfe6ff', rimI: 2.4 },
  windows: [3.6, 2.2, .95], runes: [.6, 2.7, 3.0], gateGlow: 75, glowBoost: 1.35,   // glowBoost: kit lamps and lanterns
  skyLanterns: 24,
  lighthouse: { windows: [3.5, 2.3, 1.0], lamp: [3.6, 3.0, 1.9], halo: [1.9, 1.4, .75], glass: [2.4, 1.95, 1.15],
    beam: [1.0, .9, .66], beamK: 1.55, beamLen: 92, haze: .55, shimmer: 1.4 },
  butterfly: { at: [-15.5, 1.6, 4.5], size: 1.75, glow: 1.5, tilt: .55,   // tilt: wings turned toward the viewer   // at = path center from the right headland's top: over the channel, in the moon path
     light: '#55b4ff', lightI: 9, lightDist: 8, trail: [.45, 1.3, 2.6], trailN: 34 },
  motes: [                                         // extra fireflies (yellow-green) over the meadows and the keep
    { at: 'fgRight', r: 9, n: 30, color: '#d8ff7c', h: 4 },
    { at: 'fgLeft', r: 10, n: 26, color: '#c8ff86', h: 4 },
    { at: 'keep', r: 13, n: 24, color: '#e6ff9a', h: 8 },
  ],
  near: { ink: '#080c28', rim: '#3b4f9e', tint: [.85, .9, 1.05], fly: [.85, 1.0, .35], flyCore: [1.6, 1.9, 1.1], flyN: 26 },
};
