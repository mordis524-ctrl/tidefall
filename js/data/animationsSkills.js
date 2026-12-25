// The looks of the skills that match their marble buttons (drawn by js/fx/skillFx.js, switch `skillEffects` in js/data/newLooks.js).
// Same shape as js/data/animations.js, which adds this list to its own. Sizes in meters, time in seconds, colors in linear light.
// glow = the light along the edge. fire = ghost fire [outside, inside, ink edge].
const look = (id, name, draw, settings, levels = {}) => ({ id, name, draw, settings, levels });
const jade = [.22, 1.05, .42], ghost = [[.025, .34, .11], [.40, 1.0, .30], [.006, .035, .025]], sap = [.22, .55, .05];
const sparks = { size: .4, duration: .5, gravity: 7, speed: [2, 4.5], height: .8, count: 14 };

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
];
