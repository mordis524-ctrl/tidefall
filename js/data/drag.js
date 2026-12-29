// THE GIANT SWORD THAT DRAGS (js/looks/drag.js): every number and color.
export const DRAG = {
  above: .02, touch: .10,          // the tip runs this high over the ground (meters), and dusts while it is under `touch`
  give: .42,                       // the hand turns this far at most to set the tip down (radians)
  // it shines by itself, so it stays darker than sand: bright and thick it washed him out (the owner, Dec 29). near: what is closer to the camera than he is by [this, this] many meters fades away; most = a puff is never wider than this share of the picture
  dust: { count: 24, every: .045, seconds: .5, size: .26, grow: 1.6, up: .5, follow: 5, color: '#a8906c', glow: .8, opacity: .55, near: [1.9, 3.3], most: .12 },
  spark: { count: 18, burst: 3, rest: [.28, .75], size: .03, color: '#ffb85a', glow: 1.5 },
};
