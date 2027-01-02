// THE BODIES OF THE SOULS (switch `soulDemo`): files, moves and paint of a soul who has a real body of her own, and the numbers of Nell's wave.
// Code: js/soulDemo/soulBody.js (any soul), soulPaint.js, nellWave.js, strokes.js. Made by tools/blender-heroes/rig/nell.py and nell_oar.py.
// A NEW BODY (Wick): a file with the same 52 bones and the clips named below, a block like `nell` here, and `body: 'wick'` in js/data/soulDemo.js. Until then he is a stand-in.
// Meters, seconds, radians.
const url = f => new URL('../../assets/models/souls/' + f, import.meta.url).href;

export const SOUL_BODIES = {
  nell: {
    file: url('nell.glb'), faced: url('nell_face.glb') /* the same body with a face that lives (tools/blender-heroes/facekit/, switch `nellFace`) */, face: 'nell', prop: url('nell_oar.glb'), size: 1, cape: 'wave', hooks: { back: [0, 1.43, -.13], left: [.165, 1.415, -.02], right: [-.165, 1.415, -.02] },          // where her cape hangs, on her at rest
    paint: { rim: '#8ff6ff', rimK: .42, calm: { rim: '#ffe2c8', rimK: .16 } /* her edge while she isn't fighting, as everybody's (js/data/castLook.js); switch `calmEdge` */, own: .24, hot: '#c8ffff', shade: [[0, .40], [.34, .50], [.60, .86], [1, 1]] },          // rim = the soft edge of light that says "soul". own = light of her own, so she stays bright in the dusk
    hair: { lift: [.050, .046], wave: .036, speed: .95, drag: .030 },          // under water: how far it is spread and carried up, how far it drifts, how fast, how much it trails behind
    // where the shaft lies in a fist: this far from the wrist to the knuckles, this far out of the palm. left = so far below the right hand: at least, best, at most
    grip: { along: .078, out: .034, left: [.15, .23, .29], reach: .985 },
    clips: { idle: 'Idle', guard: 'Guard', walk: 'Walk', run: 'Run', down: 'Down' },
    speed: { walk: 1.35, run: 4.9 },          // how fast these feet really go, at normal speed
    // both = her left hand holds the shaft too, from .. to of the clip (1 = its end). roll = how the broad side of the blade is turned. slide = how far the oar is pushed through her fist
    moves: {
      Idle: { roll: 1.25, slide: -.10 }, Walk: { roll: 1.25, slide: -.10 }, Run: { roll: 1.25, slide: -.10 }, Guard: { both: [0, 1], roll: .9 }, Down: { roll: 1.4, slide: .16 }, Cheer: { roll: 1.4, slide: 0 },
      Hit1: { both: [0, 1], rate: .68, hit: .18, roll: .25, slide: .14 }, Hit2: { both: [0, 1], rate: .68, hit: .18, roll: .25, slide: .08 }, Hit3: { both: [0, 1], rate: .78, hit: .27, roll: .25, slide: .12, big: 1 },
      Sweep: { clip: 'Hit1', rate: .42, bow: .78, more: .10 },          // the Healing Wave: the same swing, slow and low over the ground
      Throw: { both: [0, 1], rate: .85, roll: 0, slide: .19 }, Lift: { both: [0, 1], rate: 1, roll: 1.2, slide: .16 },
    },
    combo: ['Hit1'],          // off the right shoulder and across, like a baseball bat
    look: { every: [4.5, 8], seconds: 2.0, most: 1.15, up: .45 },          // now and then she looks over at the hero
  },
};

// ---------- NELL'S WAVE, worn as a cape (the owner, Dec 29: "attach her cape from her shoulders going down, but still have it look like a wave"). One sheet of water: it lies on both
// shoulders, falls down her back, and breaks at the hem, where it rolls outward and up like a small wave on a beach. Nothing of it stands higher than her shoulders ----------
// net: rows from the lip of the hem up to the shoulders, each from her right to her left. x = to her left, y = up, z = ahead of her. She is 1.80 tall
export const WAVE = {
  anchor: [0, 1.43, -.13],            // the middle of its upper edge, on her back (standing upright)
  net: [
    [[-.70, .27, -.74], [-.38, .22, -1.00], [.02, .25, -1.07], [.41, .21, -1.00], [.74, .29, -.73]],
    [[-.70, .39, -.68], [-.38, .37, -.93], [.02, .41, -1.00], [.41, .36, -.93], [.74, .41, -.67]],
    [[-.65, .43, -.57], [-.36, .42, -.80], [.02, .46, -.87], [.39, .41, -.80], [.69, .45, -.56]],
    [[-.59, .37, -.46], [-.33, .34, -.66], [.01, .36, -.72], [.36, .33, -.66], [.63, .38, -.45]],
    [[-.53, .38, -.35], [-.30, .33, -.53], [.01, .33, -.58], [.32, .33, -.53], [.56, .38, -.35]],
    [[-.44, .60, -.24], [-.25, .55, -.40], [0, .54, -.45], [.26, .55, -.40], [.46, .60, -.24]],
    [[-.36, .88, -.17], [-.21, .84, -.29], [0, .84, -.33], [.21, .84, -.29], [.37, .88, -.17]],
    [[-.31, 1.14, -.13], [-.19, 1.13, -.225], [0, 1.12, -.245], [.19, 1.13, -.225], [.31, 1.14, -.13]],
    [[-.275, 1.32, -.085], [-.18, 1.35, -.195], [0, 1.34, -.205], [.18, 1.35, -.195], [.275, 1.32, -.085]],
    [[-.235, 1.425, -.015], [-.155, 1.455, -.135], [0, 1.435, -.17], [.155, 1.455, -.135], [.235, 1.425, -.015]],
    [[-.17, 1.43, .06], [-.12, 1.50, -.06], [0, 1.475, -.145], [.12, 1.50, -.06], [.17, 1.43, .06]],
  ],
  sides: { offL: [.165, 1.415, -.02], offR: [-.165, 1.415, -.02], hips: [-.017, .906, -.002] },          // where `net` expects her shoulders and hips; when she bends, it goes along
  crestTo: 3.6, curl: [0, .30, -.86],          // up to this row from the hem it is the part that breaks; what it rolls around
  foam: { side: .021, crest: .036, lip: .050, collar: .026 },          // how thick the white edge is
  // the claws of the lip: foam that reaches out ahead of it and drips. [how far along the lip, how long, how thick, how far down it hooks]
  claws: [[.05, .06, .028, .4], [.19, .10, .034, .5], [.35, .07, .028, .4], [.52, .11, .036, .5], [.68, .07, .030, .4], [.83, .10, .034, .5], [.96, .06, .028, .4]],
  floor: .10,                         // it never comes closer to the ground than this
  full: { u: 30, v: 58, ring: 10, step: .032, turns: 24 }, low: { u: 16, v: 30, ring: 6, step: .075, turns: 16 },          // corners across and up, around the foam, meters between two rings of foam, how many directions it is sorted for
  colors: { deep: '#0c3a6c', body: '#15699a', bright: '#25a6b8', light: '#62e6cd', vein: '#e4ffff', foam: ['#eef8fb', '#bfe3ef', '#79b8da'] },
  // heavy water, but it hangs and swings like cloth: how fast it wants back, how much of that is lost, how far it may swing out
  swing: { turn: [6.2, .36], tail: [4.6, .32], most: 1.05, pull: [7.5, .42], end: [5.2, .36], out: .62, per: .112 },
  grow: 1.15, away: .20, rise: .34, huge: 1.9, calm: .55,          // seconds to grow back, to be thrown, to stand up huge; how much bigger; how long it takes to come down again
  behind: { near: .95, a: .30 },          // an enemy who is about to strike stands behind it: it turns this clear
};
