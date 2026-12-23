// EDGE MARKS (js/hud/edgeMarks.js): the round amber sign that sits on the edge of the picture when danger comes from outside it.
// Amber, never red: red water means health. The sign inside is ! or, for the Captain's sea, a wave.
export const EDGE_MARKS = {
  ink: '#1c0a1e', rim: '#fff0b8', body: ['#ffd76a', '#ff9a2c', '#e2521c'], sign: '#fffbe9', halo: '#ffb648',
  most: 5,                                         // never more than this many at once
  inset: { side: 72, top: 128, bottom: 205, bottomShare: .285 },       // pixels from the window's edge, clear of the bars; bottomShare = or this share of the window's height
  lane: 1.8,                                       // an arrow counts when its way passes this close to the hero (meters)
  sound: { name: 'edgeWarn', volume: 1 }, soundEvery: .35,
};
