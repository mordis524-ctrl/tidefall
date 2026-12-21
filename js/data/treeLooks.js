// LOOKSTD: colors for the look-standard trees (docs/LOOK_STANDARD.md). Every color a tree shows comes from here.
// Leaf ramps run underside -> crown top in 5 steps: deep cool shade, body, light, warm highlight, sunlit tip.
// The leaf texture is greyscale, so these ramps are the whole color story (recolor a tree by giving it a new ramp).
export const GROVE_TREE = {
  leaves: [
    ['#123d3c','#1d6847','#36994a','#7cc246','#c9e76a'],   // orchard green
    ['#103a46','#156b5e','#25a07a','#66c983','#b6eb98'],   // jade
    ['#28452c','#4a7a2c','#82ac33','#bcd44e','#e8e486'],   // honey green
  ],
  bark: { ridge:'#a7744c', groove:'#4a2c42', root:'#3a2236', tip:'#2c1a24' },
  fruit: ['#ff3d5a','#ff6a3d','#ffc23d'],   // apples: red, coral, gold (Applebell)
  fruitShine: '#fff4c8',
  shade: '#3e2449',                          // soft colored contact shadow under the crown
};
