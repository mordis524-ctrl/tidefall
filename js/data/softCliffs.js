// SOFTCLIFFS: how walls of rock stand in the land (js/land/softCliffs.js). Pure numbers. Colors are factors on the land's own rock, so every land keeps its face.
export const SOFT = {
  cell: 1,                       // meters per point of the picture of heights
  front: 1.7, back: 2.8,         // how far in front of a wall its foot is measured, and how far behind it its top
  sculpt: 'cliffsSoft',          // the pieces of cliff with real shape in them (tools/atelier/softcliffs.py)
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
