// Paints ground squares away from the game's own thread. One message in: which land, which square. One picture out.
import { paintGround } from './paint.js';
import { LANDS } from '../data/land/index.js';

self.onmessage = async ({ data: { land, key, x, z, size, px, rim } }) => {
  try {
    const cv = paintGround(LANDS[land], x, z, size, size, px, rim);
    const image = await createImageBitmap(cv, { imageOrientation: 'flipY' });
    self.postMessage({ key, image }, [image]);
  } catch (e) { self.postMessage({ key, error: String(e) }); }
};
