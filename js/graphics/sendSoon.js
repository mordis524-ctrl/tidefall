// SPEED: a picture that arrives while you play goes to the graphics card a strip at a time, one strip a frame, before anybody wears it. A whole one at once
// (a weapon's is 1024 x 1024, a square of Halfstorm's ground 503 x 503) was the hiccup "loading a picture" of the FPS meter (js/graphics/fpsMeter.js).
//   sendSoon(root)                     every picture of a model, in line, one whole one a frame (the model may already be on the screen)
//   const j = sendPicture(tex, done)   one picture; done() once all of it is there. j.stop() = nobody wants it any more
//   await sendAll(root)                done when all its pictures are there. At most PATIENCE ms, then the rest goes at once: nobody ever sees half a picture
//   sendOne()                          once a frame, while the game runs (js/game/start.js)
// Check that a picture sent in strips is the same picture: node tools/speed/strips.mjs
import { SRGBColorSpace, NoColorSpace, RGBAFormat, UnsignedByteType, LinearFilter, NearestFilter } from 'three';
import { renderer } from '../core.js';

const STRIP = 384 * 1024, SMALL = 256 * 256, PATIENCE = 3000;          // bytes in one strip; dots of a picture that isn't worth cutting; ms
const queue = [], known = new WeakSet();
const MAPS = ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'alphaMap'];
let playing = false;   // while the loading screen is up nothing waits in line: the warm-up draws what is needed (js/game/warmFight.js)

// only plain pictures the browser has already unpacked. Everything else goes as three.js sends it
const cuts = t => typeof ImageBitmap === 'function' && t.image instanceof ImageBitmap && t.isTexture && !t.isCompressedTexture && !t.mipmaps.length && !t.premultiplyAlpha && t.format === RGBAFormat && t.type === UnsignedByteType && !t.internalFormat
  && (t.colorSpace === SRGBColorSpace || t.colorSpace === NoColorSpace) && t.image.width * t.image.height >= SMALL && Math.max(t.image.width, t.image.height) <= renderer.capabilities.maxTextureSize
  && !renderer.properties.has(t) && !renderer.properties.has(t.source);          // already there, or on its way under another name
// one step of one picture. True when it is complete
function step(j) {
  const t = j.t, gl = renderer.getContext(), I = t.image;
  if (!j.at && (j.whole || !cuts(t))) { renderer.initTexture(t); return true; }
  if (!j.at) { t.source.dataReady = false; renderer.initTexture(t); t.source.dataReady = true; }          // only its room on the graphics card, still empty
  const at = j.at || 0, rows = Math.min(I.height - at, Math.max(1, Math.floor(STRIP / I.width / 4))); renderer.state.bindTexture(gl.TEXTURE_2D, renderer.properties.get(t).__webglTexture);
  if (rows > 0) {
    for (const [k, v] of [[gl.UNPACK_FLIP_Y_WEBGL, false], [gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false], [gl.UNPACK_ALIGNMENT, 4], [gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE], [gl.UNPACK_ROW_LENGTH, I.width], [gl.UNPACK_SKIP_ROWS, at]]) gl.pixelStorei(k, v);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, at, I.width, rows, gl.RGBA, gl.UNSIGNED_BYTE, I); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); j.at = at + rows; return false;
  }
  if (t.generateMipmaps && t.minFilter !== NearestFilter && t.minFilter !== LinearFilter) gl.generateMipmap(gl.TEXTURE_2D);          // its small copies for far away, a frame of their own
  return true;
}
const end = j => { queue.splice(queue.indexOf(j), 1); j.over = true; j.done?.(); };
export function sendPicture(t, done) {
  const j = { t, done, at: 0, over: false, stop() { if (!j.over) { j.over = true; queue.splice(queue.indexOf(j), 1); } } };
  if (!playing) { renderer.initTexture(t); j.over = true; done?.(); return j; }
  queue.push(j); return j;
}
function* pictures(root) { const seen = []; root.traverse(o => { for (const m of [].concat(o.material || [])) for (const k of MAPS) { const t = m[k]; if (t?.image && !known.has(t.source)) { known.add(t.source); seen.push(t); } } }); yield* seen; }
export function sendSoon(root) { if (playing) for (const t of pictures(root)) sendPicture(t).whole = true; }          // whoever wears these may be drawn at any moment: one whole picture a frame
export function sendAll(root) {
  if (!playing) return Promise.resolve(); const jobs = [...pictures(root)].map(t => sendPicture(t)); if (!jobs.length) return Promise.resolve();
  return new Promise(go => { let left = jobs.length; const late = setTimeout(() => { for (const j of [...jobs]) if (!j.over) { while (!step(j)); end(j); } }, PATIENCE); for (const j of jobs) j.done = () => { if (!--left) { clearTimeout(late); go(); } }; });
}
export function sendOne() { playing = true; const j = queue[0]; if (j && step(j)) end(j); }
