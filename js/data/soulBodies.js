// THE BODIES OF THE SOULS (switch `soulDemo`): files, moves and paint of a soul who has a real body of her own, and the numbers of Nell's wave.
// Code: js/soulDemo/soulBody.js (any soul), soulPaint.js, nellWave.js, strokes.js. Made by tools/blender-heroes/rig/nell.py and nell_oar.py.
// A NEW BODY (Wick): a file with the same 52 bones and the clips named below, a block like `nell` here, and `body: 'wick'` in js/data/soulDemo.js. Until then he is a stand-in.
// Meters, seconds, radians.
const url = f => new URL('../../assets/models/souls/' + f, import.meta.url).href;

export const SOUL_BODIES = {
  nell: {
    file: url('nell.glb'), prop: url('nell_oar.glb'), size: 1, cape: 'wave', hook: [.17, 1.46, -.06],          // where the wave hangs, on her at rest
    paint: { rim: '#8ff6ff', rimK: .42, own: .24, hot: '#c8ffff', shade: [[0, .40], [.34, .50], [.60, .86], [1, 1]] },          // rim = the soft edge of light that says "soul". own = light of her own, so she stays bright in the dusk
    hair: { lift: [.050, .046], wave: .036, speed: .95, drag: .030 },          // under water: how far it is spread and carried up, how far it drifts, how fast, how much it trails behind
    // where the shaft lies in a fist: this far from the wrist to the knuckles, this far out of the palm. left = so far below the right hand: at least, best, at most
    grip: { along: .078, out: .034, left: [.15, .23, .29], reach: .985 },
    clips: { idle: 'Idle', guard: 'Guard', walk: 'Walk', run: 'Run', down: 'Down' },
    speed: { walk: 1.35, run: 4.9 },          // how fast these feet really go, at normal speed
    // both = her left hand holds the shaft too, from .. to of the clip (1 = its end). roll = how the broad side of the blade is turned. slide = how far the oar is pushed through her fist
    moves: {
      Idle: { roll: 1.25, slide: -.10 }, Walk: { roll: 1.25, slide: -.10 }, Run: { roll: 1.25, slide: -.10 }, Guard: { both: [0, 1], roll: .9 }, Down: { roll: 1.4, slide: .16 }, Cheer: { roll: 1.4, slide: 0 },
      Hit1: { both: [0, 1], rate: .68, hit: .18, roll: .25, slide: .14 }, Hit2: { both: [0, 1], rate: .68, hit: .18, roll: .25, slide: .08 }, Hit3: { both: [0, 1], rate: .78, hit: .27, roll: .25, slide: .12, big: 1 },
      Throw: { both: [0, 1], rate: .85, roll: 0, slide: .19 }, Lift: { both: [0, 1], rate: 1, roll: 1.2, slide: .16 },
    },
    combo: ['Hit1', 'Hit2', 'Hit3'],
    look: { every: [4.5, 8], seconds: 2.0, most: 1.15, up: .45 },          // now and then she looks over at the hero
  },
};

// ---------- NELL'S WAVE. One sheet of water: it hangs from her left shoulder, falls down behind her, and on her left it climbs up again and curls over, higher than her head ----------
// net: rows from the hem up to the lip, each from her right (inner edge) to her left (outer edge). x = to her left, y = up, z = ahead of her. She is 1.80 tall
export const WAVE = {
  anchor: [.17, 1.46, -.06],          // the place on her shoulder it hangs from (standing upright)
  net: [
    [[-.70, .23, .01], [-.44, .43, -.40], [.04, .46, -.62], [.54, .43, -.53], [.98, .22, -.01]],
    [[-.57, .54, -.24], [-.28, .65, -.51], [.06, .68, -.62], [.49, .66, -.58], [.90, .54, -.27]],
    [[-.27, .97, -.36], [-.09, .91, -.47], [.08, .88, -.53], [.40, .92, -.54], [.68, 1.02, -.40]],
    [[-.03, 1.23, -.28], [.07, 1.21, -.35], [.20, 1.20, -.41], [.38, 1.26, -.46], [.60, 1.36, -.41]],
    [[.04, 1.44, -.17], [.12, 1.45, -.23], [.24, 1.49, -.32], [.44, 1.57, -.42], [.68, 1.68, -.43]],
    [[.21, 1.56, -.05], [.30, 1.60, -.13], [.43, 1.68, -.25], [.63, 1.79, -.38], [.86, 1.89, -.43]],
    [[.36, 1.67, .02], [.46, 1.74, -.06], [.60, 1.84, -.19], [.77, 1.98, -.33], [.93, 2.12, -.42]],
    [[.46, 1.80, .05], [.55, 1.89, -.03], [.68, 2.03, -.15], [.79, 2.18, -.28], [.85, 2.32, -.38]],
    [[.44, 1.94, .06], [.51, 2.04, -.02], [.58, 2.18, -.13], [.62, 2.32, -.24], [.61, 2.44, -.33]],
    [[.33, 2.00, .06], [.36, 2.11, -.01], [.37, 2.24, -.11], [.36, 2.36, -.20], [.34, 2.43, -.28]],
    [[.22, 1.99, .05], [.21, 2.09, -.01], [.18, 2.19, -.09], [.14, 2.26, -.17], [.10, 2.30, -.24]],
    [[.16, 1.92, .04], [.12, 1.99, -.02], [.07, 2.05, -.09], [.01, 2.08, -.15], [-.04, 2.09, -.21]],
  ],
  crestFrom: 4.3, curl: [.40, 1.97, -.16],          // from this row on it is the crest; what it rolls around
  // the tongue that laps over the shoulder and lies on her jacket
tongue: [[[.30, 1.66, -.06], [.40, 1.64, -.14], [.52, 1.62, -.22]], [[.20, 1.575, .01], [.30, 1.545, -.02], [.40, 1.50, -.06]], [[.125, 1.52, .075], [.205, 1.475, .085], [.285, 1.42, .07]], [[.085, 1.455, .135], [.14, 1.405, .155], [.195, 1.36, .15]], [[.072, 1.385, .172], [.105, 1.350, .182], [.140, 1.32, .178]], [[.066, 1.325, .180], [.082, 1.300, .184], [.100, 1.285, .180]]],
  foam: { hem: .021, inner: .017, outer: .033, crest: .056, lip: .066, tongue: .016 },
  // the claws of the crest: foam that reaches out ahead of the lip and drips. [how far along the lip, how long, how thick, how far down it hooks]
  claws: [[.02, .13, .036, .7], [.17, .21, .044, .9], [.33, .15, .036, .6], [.50, .24, .046, 1], [.67, .16, .038, .7], [.84, .22, .044, .9], [.98, .14, .036, .6]],          // foam: how thick the white edge is
  floor: .17,                         // it never comes closer to the ground than this
  full: { u: 30, v: 58, ring: 10, step: .032, turns: 24 }, low: { u: 16, v: 30, ring: 6, step: .075, turns: 16 },          // corners across and up, around the foam, meters between two rings of foam, how many directions it is sorted for
  colors: { deep: '#0c3a6c', body: '#15699a', bright: '#25a6b8', light: '#62e6cd', vein: '#e4ffff', foam: ['#eef8fb', '#bfe3ef', '#79b8da'] },
  // heavy water: how fast it wants back, how much of that is lost, how far it may swing out
  swing: { turn: [6.2, .42], tail: [4.6, .38], most: 1.05, pull: [7.5, .50], end: [5.2, .42], out: .62, per: .115 },
  grow: 1.15, away: .20, rise: .34, huge: 1.35, calm: .55,          // seconds to grow back, to be thrown, to stand up huge; how much bigger; how long it takes to come down again
  behind: { near: .95, a: .30 },          // an enemy who is about to strike stands behind it: it turns this clear
};
