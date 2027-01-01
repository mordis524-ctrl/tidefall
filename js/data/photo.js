// PHOTO MODE (js/photo/, docs/PHOTO.md): every number, key and word of it. Opens only from its own link (?photo). The picture key (PICTURE_KEY in js/data/controls.js) works in normal play too.
export const SHAPES = {          // w, h = dots of the saved picture. Each one is really drawn in that shape and size
  wide: { name: 'Wide 16:9', w: 3840, h: 2160 },
  tall: { name: 'Tall 9:16', w: 2160, h: 3840 },
  square: { name: 'Square 1:1', w: 2880, h: 2880 },
};
export const FLY = {
  speed: 14, fast: 4, slow: .2,          // meters a second, and times that with Shift or C held
  ease: 7, stop: 9,                      // how softly it gets going and comes to rest (bigger = quicker)
  mouse: .16, turnEase: 16, pad: 130,    // degrees per dot the mouse is dragged, how softly the view follows, degrees a second with the stick
  up: 89, over: .35, roof: 260, out: 160, // steepest look up and down · never closer to the ground · highest · how far out over the sea (meters)
  fov: [8, 90], start: 50, zoom: 1.1, zoomEase: 9,          // degrees: 8 = far zoomed in, 90 = very wide
  ahead: 30,                             // everything loads around a spot up to this far in front of the camera, where it looks
  shade: [30, 110],                      // meters around that spot that have real shadows: close to the ground, and from high up
};
export const CAMPS = { place: 150, remove: 175, anywhere: true };          // from how far enemies stand there, instead of the land's own numbers. anywhere = also when the camera jumps into the middle of them
export const WORDS = {
  title: 'Photo mode', click: 'Hold the mouse button and drag to look around', saving: 'Saving…', saved: 'Saved to your downloads', failed: 'That picture didn’t work. Try once more',
  smaller: 'Your graphics card couldn’t do the full size, so this one is smaller', frozen: 'Frozen', jumps: 'Jump to', away: 'Other places (the page loads again)', camps: 'Enemy camps', bosses: 'Bosses', sights: 'Places',
  keys: [['Look', 'Click and drag'], ['Move', 'W A S D'], ['Up, down', 'E, Q'], ['Fast, slow', 'Shift, C'], ['Zoom', 'Mouse wheel'], ['Normal zoom', 'R'], ['Freeze', 'F'], ['Slow motion', 'X'], ['An enemy’s attacks', 'Click him'], ['Shape', '1, 2, 3'], ['Picture', 'F9'], ['Jump list', 'Tab'], ['Hide all this', 'H']],
  pad: 'Controller: sticks fly and look, L2 and R2 down and up, L1 slow, R1 fast, cross up and down zoom, cross left and right shape, Square freezes, X takes the picture',
};
// ---------- where the jump list goes ----------
// at = [x, height over the ground, z], to = [x, height over the ground, z] it looks at. true: heights are true ones, over the sea. Camps and bosses are added by themselves (js/photo/places.js)
export const PLACES = {
  newBellwake: { name: 'Halfstorm', sights: [
    { name: 'Halfstorm castle', at: [0, 20, -66], to: [0, 24, -150] }, { name: 'The castle from the meadow', at: [0, 9, 112], to: [0, 20, -120] }, { name: 'The village gate', at: [-168, 9, 186], to: [-190, 7, 148] },
    { name: 'The village from above', at: [-150, 42, 205], to: [-215, 4, 140] }, { name: 'The coast and the pier', at: [64, 13, 226], to: [10, 2, 196] }, { name: 'The western strand', at: [-262, 13, 78], to: [-252, 1, 0] },
    { name: 'The falls', at: [-70, 9, -40], to: [-80, 10, -96] }, { name: 'Saffron Mill', at: [-30, 9, 94], to: [-62, 7, 64] }, { name: 'The forest', at: [196, 6, 118], to: [184, 6, 58] }, { name: 'The Keep from outside', at: [-226, 14, -116], to: [-176, 12, -142] },
    { name: 'The grotto', at: [100, 3, -136], to: [90, 2, -148], under: true }, { name: 'The whole island', at: [70, 190, 290], to: [0, 0, 0], true: true },
  ] },
  hoist: { name: 'Halfstorm village (Hoist)', spots: true, sights: [{ name: 'The village from above', at: [0, 46, 112], to: [0, 6, 6], true: true }, { name: 'The harbor from the sea', at: [6, 7, 66], to: [0, 9, 0], true: true }] },
  homeIsland: { name: 'Nolan’s island', spots: true, sights: [{ name: 'The whole island', at: [60, 70, 150], to: [0, 4, 0], true: true }] },
  bloomland: { name: 'The Dandledown', south: 142 /* farther south the hero would leave the land */, sights: [
    { name: 'First look', at: [-8, 9, 112], to: [0, 12, -60] }, { name: 'All of it from Millstone Hill', at: [7, 6, -49], to: [-10, 6, 60] }, { name: 'The windmill', at: [34, 8, -12], to: [8, 14, -52] }, { name: 'The tall ones', at: [-62, 3, 56], to: [-128, 18, 22] },
    { name: 'Napwater', at: [-88, 6, 82], to: [-118, 2, 36] }, { name: 'Spillover Falls', at: [58, 5, 10], to: [58, 6, -24] }, { name: 'The Eyebrow', at: [108, 6, 72], to: [124, 8, 44] }, { name: 'The Shelves', at: [168, 8, 26], to: [110, 4, -50] },
    { name: 'The end of the world', at: [14, 8, -172], to: [10, 0, -400] }, { name: 'The whole land', at: [0, 120, 190], to: [0, 0, -20], true: true },
  ] },
  // the fire island, off in the game (`fireIsland`). True heights: its top lies 250 m over the sea
  fireIsland: { name: 'The fire island', spots: true, sights: [
    { name: 'The great wave over Crafter’s Town', at: [60, 264, -130], to: [-20, 290, -200], true: true }, { name: 'The square of Volcano’s Way', at: [0, 255, 246], to: [0, 262, 180], true: true }, { name: 'Into the reverse volcano', at: [0, 262, 138], to: [14, 90, -30], true: true },
    { name: 'From the floor of the volcano', at: [-14, 20, 26], to: [60, 110, 0], true: true }, { name: 'The river of lava', at: [150, 268, -20], to: [214, 258, -90], true: true }, { name: 'The hot pools', at: [-140, 272, 60], to: [-230, 256, 4], true: true },
    { name: 'The hall in the glass', at: [-90, 295, -192], to: [-106, 297, -178], true: true, under: true }, { name: 'The whole island', at: [-420, 330, 330], to: [0, 215, 0], true: true },
  ] },
  fireFoot: { name: 'The fire island, from the sea', spots: true, sights: [{ name: 'The pillar', at: [60, 8, 420], to: [0, 120, 0], true: true }, { name: 'The landing', at: [22, 9, 340], to: [0, 6, 300], true: true }] },
  drownedKeep: { name: 'The Drowned Keep', sights: [] },
};
export const ROOM_BOSSES = { table: 'The Captain’s Table (the Drowned Captain)', end: 'The Toll House (the Tollkeeper)' };          // the Keep's two boss rooms
