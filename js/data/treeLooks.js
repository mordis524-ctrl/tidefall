// LOOKSTD: colors for the look-standard trees (docs/LOOK_STANDARD.md). Every color a tree shows comes from here.
// Leaf ramps run underside -> crown top in 5 steps: deep cool shade, body, light, warm highlight, sunlit tip.
// The leaf texture is greyscale, so these ramps are the whole color story (recolor a tree by giving it a new ramp).
export const GROVE_TREE = {
  leaves: [
    ['#0f6a5a','#178a4c','#30ab44','#5cc83a','#a4ea48'],   // orchard green
    ['#0c6478','#10907c','#1fb088','#3fce84','#8df0a0'],   // jade
    ['#23703a','#479a2e','#76b628','#a4d02c','#d3ea3e'],   // honey green
  ],
  glow: 1.08,                                // brightness of the leaf paint (the art is grey, so the ramp needs a lift to stay vivid)
  blossom: { drifts:13, colors:['#ff7fa8','#ffb3cb','#ffe3e6','#fff6ea'] },   // apple blossom on the crown, shade -> sun
  bark: { ridge:'#a7744c', groove:'#4a2c42', root:'#3a2236', tip:'#2c1a24' },
  fruit: ['#ff3d5a','#ff6a3d','#ffc23d'],   // apples: red, coral, gold (Applebell)
  shade: '#3e2449',                          // soft colored contact shadow under the crown
};
