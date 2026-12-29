// THE NEW DROWNED KEEP (switch `newKeep`): the colors and the light of everything in it that isn't stone. The stones: tools/atelier/newkeep/ and KEEP.tints in js/data/land/newvale/buildings.js.
import { NEW } from './newLooks.js';
export const DEEP_STONE = {
  ship: NEW.keepDress ? [[40, 21, 18.5, 4], [40.8, 21.2, 16, 4], [41.5, 21.5, 13.8, 3.8], [42.1, 21.8, 11.8, 3.4], [42.6, 22, 10, 3], [43.2, 22.2, 8.2, 2.5], [43.7, 23.4, 6.6, 1.4]] : [],          // the ship's bow in the shaft (`ship` in tools/atelier/newkeep/dress.py): balls [x, height, z, radius] the camera may not stand in
  files: NEW.keepDress ? ['shaftDress', 'hallsDress'] : ['shaft', 'halls'], things: NEW.keepDress ? 'thingsDress' : 'things',          // assets/models/blender/newkeep/
  tints: { glass: '#ffffff', rope: '#d2b9a4', moss: '#3d6a60' }, moss: ['#3f6262', '#6f8a68'],          // glass: its color is in the light behind it. Moss: a little grayer than out in the sun
  puddle: { deep: '#151433', body: '#2c2c5c', light: '#c9a6d8', rim: '#4a4470' },          // KEEPDRESS
  water: { deep: '#123a55', body: '#1f7487', light: '#8fe3da', foam: '#dcf5ee' }, fire: { low: '#ff5a1c', mid: '#ffab2e', core: '#fff0b4' }, beam: { at: [248, 43], color: '#ffd39a', bands: 9 }, dust: '#ffe2b8',
};
// The view out of the Captain's window and the big gate (js/kit/deep/vista.js). Places in meters: west is -x, north is -z, the sea lies at 0. rocks: [x, z, height, half width, how far the top leans]
export const DEEP_VISTA = {
  sun: { at: [-1, .085, .055], color: '#ffb46a' }, sky: { low: '#ffcf9c', rose: '#ee93a6', high: '#8a6cc0', top: '#37407f' }, cloud: { dark: '#7c5a9a', light: '#ffc3a0' },
  sea: { deep: '#1f3f78', body: '#26708f', near: '#3fa6a8', foam: '#eafbf4' }, rock: '#4b3a6b', hazeRock: .16, beast: '#40376f', hazeBeast: .34, beastAt: [-318, 0, -48], size: .8, dive: 7, birds: 16,
  rocks: [[-128, 62, 34, 9, [2, -5]], [-150, 78, 21, 8, [0, 4]], [-112, 51, 9, 5, [0, 0]], [-205, -118, 46, 13, [3, 7]], [-190, -96, 18, 8, [0, -3]], [-240, 108, 27, 12, [0, 6]], [-96, -58, 6, 4.5, [0, 1]]],
};
// The light on the hero and everybody else, and the haze: by height in the shaft ([height, ...] from the top down) and for each place. sky, ground, strength = light from above and below, sun = the one that throws shadows
const air = (sky, ground, strength, sun, sunStrength, fog, density) => ({ sky, ground, strength, sun, sunStrength, fog, density });
export const DEEP_AIR = {
  shaft: [[46, air('#e4e0f4', '#8d7ea0', 1.7, '#ffd9a6', 1.5, '#a99fc4', .0065)], [24, air('#c9c6e8', '#6f6592', 1.55, '#ffd2a4', 1.35, '#7f79aa', .0085)], [2, air('#a9b0dc', '#565584', 1.45, '#ffd0b0', .95, '#565b92', .0105)], [-26, air('#8fc4dc', '#3f7f96', 1.5, '#bfe6ff', .9, '#24506f', .0125)]],
  passage: air('#b9a9cc', '#5e4a66', 1.45, '#ffc58c', 1.0, '#4d4468', .011),
  toll: air('#d8c4d8', '#6f5670', 1.55, '#ffc48a', 1.25, '#6b5a80', .0085), drying: air('#dcc2c4', '#74555e', 1.55, '#ffbd80', 1.25, '#6d5570', .0085), lock: air('#b4bede', '#54587e', 1.5, '#ffd0a0', 1.1, '#4e5680', .009),
  table: air('#d6d6ea', '#7a6c8c', 1.65, '#ffdcae', 1.6, '#7c83ac', .0065), lookout: air('#d6d6ea', '#7a6c8c', 1.65, '#ffdcae', 1.4, '#7c83ac', .0065), chapel: air('#9fdcdc', '#3f7a84', 1.5, '#d6fff4', 1.0, '#2c6070', .010), cells: air('#b9a9b8', '#55485e', 1.45, '#ffc48e', 1.0, '#3e3a56', .012),
  end: air('#a4c0dc', '#45647e', 1.5, '#ffd2a0', 1.05, '#26405e', .0095), cellar: air('#a9bcc8', '#4a6470', 1.45, '#ffcb96', 1.0, '#2f4a5a', .012), crypt: air('#c0a8b8', '#5a465c', 1.45, '#ffbe86', 1.05, '#40344e', .013), seaGate: air('#d2c6d6', '#6f5f78', 1.55, '#ffdcae', 1.3, '#6a6284', .009),
};
