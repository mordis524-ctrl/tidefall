// ORISON, the giant in the sky over Halfstorm (switch `newOrison`): every number of his round, his moves, his colors and his shadow. Code: js/land/newvale/orison.js, model: tools/atelier/orison/. Pure, imports nothing.
// One big slow circle over the bright part, turning to the side of his built wing. He flies low over the sea and higher over the meadow, so one sees him without looking up into the sky.
export const ORISON = {
  file: 'orison.glb', wide: 160, span: 1.058, middle: [-.03, -.05, 0],          // meters from wing tip to wing tip, how wide the model is, the point he turns around
  round: { at: [-90, 122], r: 98, y: 78, tilt: 22, high: 0, seconds: 104, start: 101 },          // middle of the circle (x, z), radius, height, meters he rises and sinks on the way, highest at (degrees, 0 = north), seconds for one round, where he is when the land opens (in the first look he crosses the picture after the name is gone, and when it ends on the pier he is right in front)
  lean: 7, leanMore: 2.2,          // degrees: always toward the built wing, and how much that changes
  // one big beat now and then. every = seconds between two, shift = how uneven, long = seconds one takes, up and down = degrees, heave = meters it lifts him, late = seconds the built wing comes after the real one, stiff = how much of the beat it makes
  beat: { every: 15, shift: 4, long: 5.6, up: 21, down: 23, heave: 4.5, late: .42, stiff: .62 },
  // he turns his sleepy head and looks down at the land, toward whoever looks up at him when that is not too far round. side and down = the most his head turns (degrees)
  look: { every: 23, long: 11, turn: 2.6, side: 46, down: 34 },
  legs: 7, ears: 9, tail: 11,          // degrees they swing
  flutter: .0052, ripple: .010,          // of his own size: the cloth between the ribs, the rim of the real wing
  colors: { tint: '#ffffff', through: '#ffb24a', bounce: '#c9b79a' },          // over his whole picture, the sun behind the real wing, the light that comes up from the land under him
  glow: 2.0, cloth: .95, fill: .95,          // how strong the sun comes through the real wing, through the cloth, and the light from below
  shadow: { soft: .05, dark: '#7b80b8', leaf: '#c59a86', k: .86 },          // on the land: how soft the rim is, its color, its color under the real wing (the light falls through), how strong
  far: { at: [-330, -330], r: 95, y: 150, tilt: 8, high: 0, seconds: 150, start: 0 },          // where one sees him from Hoist: far out, as before
};
