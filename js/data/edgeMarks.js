// EDGE MARKS (js/hud/edgeMarks.js): the drop of red water that sits on the edge of the picture when danger comes from outside it.
// Colors belong to the glass look of the health bar (js/data/glassTide.js).
export const EDGE_MARKS = {
  ink: '#07122e', rim: '#a8fff2', glass: 'rgba(9,20,52,.82)', water: ['#ffb39a', '#ff4058', '#b8123e'],
  most: 5,                                         // never more than this many at once
  inset: { side: 54, top: 100, bottom: 178 },       // pixels from the window's edge, clear of the bars
  lane: 1.8,                                       // an arrow counts when its way passes this close to the hero (meters)
  sound: { name: 'edgeWarn', volume: 1 }, soundEvery: .35,
};
