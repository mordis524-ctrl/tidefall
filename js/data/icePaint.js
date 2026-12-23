// ICE PAINT (Dec 22): how the painted ice floor of the Ice Caverns looks (drawn by js/kit/icePaint.js, straight onto the ground: no
// extra meshes). Repaint the whole cave from here. Strengths run from 0 (none) to 1 (solid).
// TO GO BACK to the old floor: `iceFloor: false` in js/data/newLooks.js, or add &old=iceFloor to a game link.
export const ICE_PAINT = {
  tile: 13,                                              // metres before the hand-painted pattern repeats (two turned copies are mixed, so it doesn't show)
  calm: .55,                                             // how much of the swirls and cracks stay where the fighting happens (1 = all)
  calmFrom: [1.2, 3.4],                                  // metres from the wall where the floor starts to calm down, and is calm
  outside: { curls: 0, cracks: .22, wash: .12 },         // how much of each the dark shelf outside the walls keeps, so the eye stays in the room
  wash: { color: '#6d8cf0', shade: '#2a2a90', strength: .3 },       // soft light and dark strokes
  swirl: { color: '#b4ccff', strength: .5 },            // frost curls
  crack: { color: '#17185e', lip: '#b9d2ff', strength: .62, lipStrength: .3 },
  glow: { color: '#35b6ff', other: '#8f62ff', strength: .4, depth: .16 },   // light inside the cracks; depth = metres under the ice
  vein: { color: '#7df2ff', strength: .95 },             // the bright aurora seams some rooms have
  path: { color: '#8db0ff', strength: .6, width: 1.6 },  // the worn way from room to room (half its width in metres)
  shapes: { color: '#a9ccff', strength: .92, depth: .6 },            // pale things frozen under the ice
  snow: { color: '#d3e0ff', shade: '#7c92e6', width: .85, strength: .92 },   // drifts along the walls (width in metres)
  // the boss hall: which shape lies where [name, x, z, size in metres, turn]
  hall: [['whale', 3.2, 7.4, 6.6, .35], ['fern', -13.4, 1.6, 3.6, .5], ['flake', -5.2, 3.4, 3, .2], ['koi', 12.6, 11.6, 3, 2.2], ['nautilus', -13.2, -12.6, 2.8, 0]],
  // the rooms take turns through this list; each room gets up to `perRoom` where nothing else stands
  rooms: ['koi', 'fern', 'nautilus', 'flake', 'moth', 'whale'], perRoom: 2,
};
