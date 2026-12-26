// Paints ground squares of the new Bellwake Vale away from the game's own thread (like js/land/paintWorker.js, which knows every other land and none of this one).
import { paintGround } from '../paint.js';
import { NEWVALE } from '../../data/land/newvale/land.js';

self.onmessage = async ({ data: { key, x, z, size, px, rim } }) => {
  try { const image = await createImageBitmap(paintGround(NEWVALE, x, z, size, size, px, rim), { imageOrientation: 'flipY' }); self.postMessage({ key, image }, [image]); }
  catch (e) { self.postMessage({ key, error: String(e) }); }
};
