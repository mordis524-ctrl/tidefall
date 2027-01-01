// FACES THAT LIVE (js/looks/face.js): the numbers. A model asks for it with `face: '<name>'` in js/models.js.
export const FACES = {
  minnow: {
    far: 18,               // farther away than this her face keeps still
    lid: 42.3,             // degrees until a lid is closed: worked out by tools/blender-heroes/minnow/face.py
    blink: .17,            // seconds a blink takes
    look: [20, 11],        // her eyes turn at most this far to the side, up and down (degrees)
    jaw: 8.5,              // degrees her jaw opens when she talks loudest
    // brow = millimeters up, tilt = inner ends up (degrees), smile = corners of her mouth, lid = a little closed, jaw = a little open
    moods: { calm: { brow: 0, tilt: 0, smile: 0, lid: 0, jaw: 0 }, happy: { brow: 1.6, tilt: 0, smile: 1, lid: .10, jaw: 0 }, sad: { brow: .6, tilt: -9, smile: -.8, lid: .12, jaw: 0 }, surprised: { brow: 3.6, tilt: 0, smile: -.2, lid: -.10, jaw: .28 } },
  },
};
