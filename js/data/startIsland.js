// THE START ISLAND: every place, size and color. Metres, x right, z toward the camera (south).
// The ground itself is worked out in js/island/shape.js from these outlines; the zone file is js/zones/startIsland.js.
export const PLAN = {
  water: -1.2,                        // the resting height of the sea (the green is 0)
  // Closed outlines, clockwise from the west. They are rounded, so a few points are enough.
  coast: [[-29,-3],[-28,-11],[-23.5,-18.5],[-15,-23],[-4,-24],[6,-26.5],[15,-27.5],[22.5,-23.5],[26,-15],[25.5,-6],[26.5,2],[26,10],[23,16],[16.5,19.2],[8,19],[0,20.4],[-9,22.6],[-18,22],[-25.5,17],[-29.5,8]],
  lawn: [[-23.6,-3],[-24.2,-10.5],[-20.4,-16.6],[-13,-20.2],[-4,-21],[4,-22.4],[13,-24.6],[20.2,-21],[23,-14],[22.4,-6],[21.6,1.5],[19.6,7.4],[14,10.4],[7.5,10.2],[1,8.4],[-4.6,7.4],[-10,7.2],[-16,7.6],[-21.6,4]],
  knoll: { at: [11.5,-17.2], r: [8.2,6.6], top: 1.75 },          // the high end, for the lighthouse
  steps: { from: [3.4,-9.6], to: [6.7,-14.4], half: 1.25 },      // stone steps up the knoll
  rocky: [-3.5, 2.5],                 // north of the first number the shore is rock, south of the second it is sand
  // Walked paths: half width, then the points
  paths: [
    [1.15, [-8.5,16.5],[-7.4,12.6],[-5.8,8.6],[-3.6,4.6],[-1,1.4],[0,-1.6]],        // beach, arch, plaza
    [1.0, [0,-1.6],[-4.4,-.2],[-8.4,.4],[-13,-.6]],                                  // forge
    [1.0, [0,-1.6],[4.6,-.4],[9,.6],[13.2,-.4]],                                     // stonecutter
    [1.0, [0,-1.6],[-.6,-5.2],[-2.4,-8.6]],                                          // pavilion
    [.9, [-3,-1],[-6.6,-5.4],[-9.8,-8.6],[-12.4,-11]],                               // the ring for the tree
    [1.0, [0,-1.6],[2.2,-6],[3.4,-9.6]],                                             // steps to the light
    [1.05, [9,.6],[12.6,4.6],[15.4,9],[17,14.4],[17,17]],                            // dock
  ],
  plaza: { at: [0,-1.6], r: 3.1 },
  plots: {                            // prepared ground: middle, size, and the building that belongs there
    forge: { at: [-13.2,-4.6], size: [6.8,5.8] },
    stonecutter: { at: [13.4,-4.4], size: [6.8,5.8] },
    pavilion: { at: [-3.2,-12.6], size: [6.8,6.8], round: 3.45 },
  },
  wish: { at: [-14.6,-14], r: 2.7 },  // kept free for a tree
  dock: { x: 17, z0: 15.2, z1: 27.7, half: 1.12, deck: -.644 },
  wake: [-9.2,15.6],
};

// Colors of the ground and the sea as they appear on screen (no tone mapping on these).
export const PAINT = {
  sand: { sun: '#ffe9bd', mid: '#f9cf97', low: '#dd9a86', wet: '#d2957e', film: '#8ff0e2' },
  turf: { low: '#1f8a78', mid: '#4dbb6d', sun: '#a5dd66', tip: '#f0f3a0' },
  bank: { low: '#6d4a86', mid: '#b07a92' },
  path: { sun: '#ffdfae', mid: '#eeb78c', low: '#b5788a' },
  stone: { low: '#7d6aa6', mid: '#b9a0c6', sun: '#f6dfd0' },
  shade: '#8d86c9',                   // what the sun's shadows multiply by
  leafShade: '#6f9cc4', leafLift: '#02101c',   // the same on grass and flowers: a cool sea green, never brown (multiplied by the first, plus the second)
  crowns: [[-20.2,5.0,.78],[21.0,5.6,.66],[-21.6,-8.8,.76],[-8.0,-18.8,.74]],   // the blossom trees (x, z, scale): sun spots dance in their shade
  sea: { film: '#8ff3e2', shallow: '#3fdccd', mid: '#1ba6c8', deep: '#206cbc', far: '#3a5fb8', foam: '#eefcf4', glint: '#e9fbff' },
  fringe: ['#135f63', '#2f9d70', '#a9e07a'],
};
