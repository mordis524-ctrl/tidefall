// THE GIANT SWORD THAT DRAGS (js/looks/drag.js): every number and color.
export const DRAG = {
  above: .02, touch: .10,          // the tip runs this high over the ground (meters), and dusts while it is under `touch`
  give: .42,                       // the hand turns this far at most to set the tip down (radians)
  dust: { count: 36, every: .035, seconds: .75, size: .26, grow: 2.6, up: .85, follow: 1.1, color: '#dccfb6', glow: 1.05, opacity: .55 },
  spark: { count: 18, burst: 3, rest: [.28, .75], size: .055, color: '#ffc46a', glow: 2.2 },
};
