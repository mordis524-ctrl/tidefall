// SOFTCLIFFS: how walls of rock stand in the land (js/land/softCliffs.js). Pure numbers. Colors are factors on the land's own rock, so every land keeps its face.
export const SOFT = {
  cell: 1,                       // meters per point of the picture of heights
  front: 1.7, back: 2.8,         // how far in front of a wall its foot is measured, and how far behind it its top
  sculpt: 'cliffsSoft',          // the pieces of cliff with real shape in them (tools/atelier/softcliffs.py)
  end: [.16, .50], sink: .92,    // the free end of a row: from where to where (.5 = its very end) it goes down, and how far
  low: 2.2, high: 6.5,           // from this height on a wall counts as one, and fully
  reach: 3.4,                    // how far a wall darkens the ground before it
  deep: [.80, .75, .90], lit: [1.12, 1.07, 1.00],          // the color at the foot and at the brow
  hollow: [.76, .69, .82], hollows: .45,                   // broad stretches that lie back
  form: .55, edge: .40,          // how much light and shade follow the form, how pale the worn edges are
  gap: [.42, .34, .52], gaps: .80,
  contact: .65, dark: 1.9,       // the dark line where rock meets ground: how strong, how high
  climb: .36,                    // how high grass, sand or earth climbs up
  shade: [.74, .72, .80], under: .80,
};
// the height of a corner of a piece (0 foot, 1 top) at x (-.5 to .5) after its free ends have gone down; and the other way round, for whoever asks what is solid
const share = (x, ends) => { if ((x < 0 ? ends[0] : ends[1]) < 8.9) return 0; const t = Math.min(1, Math.max(0, (Math.abs(x) - SOFT.end[0]) / (SOFT.end[1] - SOFT.end[0]))); return t * t * (3 - 2 * t); };
export const sunk = (x, y, ends) => { const k = share(x, ends); return y * (1 - SOFT.sink * k) - .06 * k; };
export const unsunk = (x, y, ends) => { const k = share(x, ends); return (y + .06 * k) / (1 - SOFT.sink * k); };
