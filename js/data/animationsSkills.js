// The looks of the skills that match their marble buttons (drawn by js/fx/skillFx.js, switch `skillEffects` in js/data/newLooks.js).
// Same shape as js/data/animations.js, which adds this list to its own. Sizes in meters, time in seconds, colors in linear light.
// glow = the light along the edge. fire = ghost fire [outside, inside, ink edge].
const look = (id, name, draw, settings, levels = {}) => ({ id, name, draw, settings, levels });
const jade = [.22, 1.05, .42], ghost = [[.025, .34, .11], [.40, 1.0, .30], [.006, .035, .025]], sap = [.22, .55, .05];
const sparks = { size: .4, duration: .5, gravity: 7, speed: [2, 4.5], height: .8, count: 14 };
const paw = { pale: [.62, 1.0, .82], jade: [.05, .50, .30], ink: [.008, .03, .03] }, leafy = { white: [1.05, 1.2, .82], lime: [.42, 1.0, .10], deep: [.03, .20, .015] };   // the colors of the two buttons

export const SKILL_ANIMATIONS = [
  // Bone Armor: grow and shut = seconds until the ribs snap closed, lean = how far it tips back toward the camera, alpha = how solid.
  // The outline that stays afterward: `boneArmor` in BODY, js/data/statuses.js.
  look('boneCage', 'Bone Armor: the ribs snap shut', 'boneCage', { duration: .95, grow: .17, shut: .12, fade: .26, size: 1.45, height: 1.12, lean: .42, alpha: .7, glow: [.24, 1.25, .5] }),
  look('boneBurst', 'Bone Armor: it breaks', 'boneBurst', { duration: .75, count: 12, size: 1.15, radius: 1.9, start: .35, height: 1.1, lift: 1.9, glow: jade }),
  // Bone Rush: speed in meters a second, but never longer than `most` seconds; stay = how long it sticks in the enemy
  look('boneThrow', 'Bone Rush: the spear', 'boneThrow', { duration: 1.1, speed: 26, most: .5, stay: .28, fade: .22, size: 1.2, height: 1.35, shards: 7, glow: [.12, .75, .28], fire: ghost, burst: { ...sparks, color: [.3, 1.5, .6] } }),
  // Briar Lash: linger = seconds it stays after the point that hits is gone (hold = pulled tight, pull = back to the hand)
  look('vineWhip', 'Briar Lash: the vine whip', 'vineWhip', { duration: .7, linger: .36, hold: .10, pull: .22, size: 1.25, height: .95, glow: sap }, { 3: { size: 1.36 }, 4: { size: 1.46 } }),
  look('vineCoil', 'Briar Lash: wrapped up', 'vineCoil', { duration: .8, grow: .13, fade: .22, size: .9, radius: .62, height: 1.35, turns: 2.6, glow: sap, burst: { ...sparks, color: [.5, 1.3, .2], count: 9, size: .32 } }),
  // Pack Signal: speed = the ability's own (only used to know how far he can run), leap = meters before the enemy where he jumps, lift = how high,
  // reach = half the width in which he meets an enemy, stride = beats per meter, step = meters between two paw prints, nose = the point that hits is this far in front of his middle
  look('wolfRun', 'Pack Signal: the spirit wolf', 'wolfRun', { duration: 1, linger: .3, speed: 13, size: 1.3, alpha: .96, leap: 2.8, lift: 1.1, reach: .7, over: .7, nose: 1.0, stay: .07, fade: .2, stride: 1.9, step: .62, prints: 8, print: .34, glow: [.10, .85, .50], ...paw, fire: [[.03, .42, .27], [.30, .98, .66], [.006, .04, .035]] }, { 3: { size: 1.42 }, 4: { size: 1.52 } }),
  // paw = half the size of the big print; the ring runs out to the edge of the splash (radius comes from the ability)
  look('pawStamp', 'Pack Signal: he lands', 'pawStamp', { duration: .8, radius: 3.5, paw: 1.55, claws: 12, claw: 1.5, glow: [.12, .95, .55], ...paw, burst: { ...sparks, color: [.25, 1.4, .85] } }),
  // Piercing Shot: trail = its longest, wide = half its width, glide = it flies on this far after its last enemy, linger = seconds the trail stays
  look('longShot', 'Piercing Shot: the long arrow', 'longShot', { duration: 1, linger: .3, speed: 26, size: 1.2, height: 1.1, trail: 9, wide: .62, glide: 1.4, bits: 10, bit: .9, glow: [.35, .75, .12], ...leafy }, { 3: { wide: .7, size: 1.27 }, 4: { wide: .78, size: 1.34 } }),
  look('punchThrough', 'Piercing Shot: through an enemy', 'punchThrough', { duration: .30, radius: .95, height: 1.1, tilt: .5, count: 8, size: 1.25, spread: 1.5, throw: 2.4, ...leafy }),
  // Venom Cloud: flick = seconds the vial flies (the first damage lands at once, so keep it short), every = seconds between two damages (a wave runs through the poison),
  // height = how high the lumps stand: knee high, so enemies and their warnings stay visible. radius and duration come from the ability
  look('venomVial', 'Venom Cloud: the vial and the poison', 'venomVial', { duration: 4, radius: 3, flick: .17, flask: 1.75, grow: .42, fade: .7, every: 1, height: .62, alpha: .9, shards: 14, shard: 1.5, bubbles: 9, bubble: .95, deep: [.008, .085, .012], mid: [.035, .30, .015], lime: [.17, .66, .03], pale: [.58, .98, .24], burst: { ...sparks, color: [.5, 1.3, .15], count: 16 } }),
];
