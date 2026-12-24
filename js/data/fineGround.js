// FINE GROUND (switch `fineGround`): the numbers. Code: js/graphics/fineGround.js
export const FINE={
  dots:1024,meters:4,          // the small picture: 1024 x 1024 dots on 4 x 4 meters of ground
  tufts:2300,grains:9000,strokes:900,pebbles:150,
  grass:2.1,grit:1.5,          // how much lighter and darker it makes the paint (1 = twice as bright at the very top)
  near:5,far:15,rest:.5,       // whole up to `near` meters from the camera, only this share of it from `far` on
  push:.16,                    // meters the edges of the big picture are bent, so they look brushed instead of blurred
  earth:[.24,.38],             // from how much redder than green the paint counts as earth
};
