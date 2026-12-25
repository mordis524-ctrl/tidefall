// THE PETAL WINDOW (js/bellwake/visibility.js): how a tree crown opens around someone it covers. Metres, seconds.
export const WINDOW={
  clear:1.7,     // completely open this close to the line from the camera to the person
  rim:5,         // every petal is back this far out
  ragged:1.5,    // how uneven the edge is
  above:1.1,     // petals lower than this stay (flowers, fallen petals)
  enemies:13,    // fighting enemies this close to the hero get a window too (big ones from further away)
  boss:1.6,      // size of the window for bosses and giants
  ease:.22       // seconds to open or close
};
// Where trees may not stand, so there is less to open in the first place.
export const TREE_ROOM={
  giants:18,     // no tree this close to a world boss's home (it walks 7 m out and its widest ring is 10 m)
  camps:9,       // a clearing around every camp
  south:[2,7]    // and none this far south of a bell, a door or a find: that is where a crown would cover it
};
// How big a crown is on a tree of size 1 (js/bellwake/bloom.js, orchard): half its width, half its height, and the height of its middle.
export const CROWN={wide:3.1,tall:1.9,up:4.1};
