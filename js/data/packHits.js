// THE PACK'S HITS (switch `packHits`, the owner, Dec 26): with a small weapon in one hand, hits one and two are cutA and cutB out of the free move pack, hit three stays the anime one, and his free arm swings along in all three.
// The moves and their times: tools/blender-heroes/rig/solar_pack.py (assets/models/open/solar_pack.json, clips light1 to 3). What the game adds (js/openCamera/body.js):
export const PACKHITS = {
  plant: .10, go: .20,                     // hits one and two out of a run: his legs stay in the cut until this long after the blow (= MOVE.free, js/data/openCombat.js), then take this long to run again. Hit three: ANIME
  keep: .42,                               // and this much of his run stays in his legs all along, so he doesn't drop deep and pop up again with every hit. Standing still he goes all the way down
  arm: { in: [0, .11], out: [.05, .36] },  // his free arm melts into a hit and out of it more slowly than the rest of him: [wait, seconds]. Shorter = snappier, longer = softer
  fist: { Thumb: [6, 26, 22], Index: [38, 56, 34], Middle: [46, 62, 38], Ring: [52, 64, 40], Pinky: [56, 64, 40], thumbSpread: 24 }, close: [.10, .30],      // his free hand while he strikes: a loose fist (degrees), and the seconds until it is closed and open again
};
