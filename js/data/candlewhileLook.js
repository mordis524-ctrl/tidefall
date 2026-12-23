// CANDLEWHILE: a suggested light for the Halloween land (same shape as ZONE_LOOKS). One warm evening that never ends:
// the last ember of the sun low in the west, deep teal night above, candle light from below. Nothing red about the sky.
export const CANDLEWHILE_LOOK = {
  sky: { top:'#0a2338', mid:'#1c4f63', horizon:'#f08a3c', bottom:'#123040', sunCol:'#ffc060' },
  fog: { color:'#1f4a58', density:.011 },
  sun: { color:'#ffd9a0', strength:1.45, softness:2.8 },
  fill: { sky:'#a8dcdc', ground:'#6a5a88', strength:1.2, bounce:'#ffc27a', intensity:1.25 },
  grade: { shadows:'#1c4a62', highlights:'#ffd98c', saturation:1.08, contrast:1.05 },
  bloom:.4, ao:.55, rays:.05, wind:.8,
  actor: { glow:'#ffe6b0', intensity:.72 },
  water: { main:'#0c3040', accent:'#3a7a70', glow:'#ffe0a0', intensity:.8, speed:.3, scale:1.2 },
  ice: { main:'#487ccf', accent:'#b7f5ff', glow:'#98ffff', intensity:.74, scale:1.1 },
  surface: { main:'#3c6472', accent:'#ffc878', glow:'#ffd890', intensity:.08 },
  verge: { main:'#2c4a48', accent:'#c07a34', glow:'#ffd08a', intensity:.14 },
  pieces: {},
};
