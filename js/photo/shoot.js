// THE PICTURE KEY: draws the very moment on the screen once more, in the chosen shape and at full size, without a single sign, and saves it as a file.
//   const s = createShoot({ G, scene, camera, renderer, composer, lens, visuals, enemies, player, zone })
//   s.ask()           the next finished picture of the game is taken          s.after()  js/game/start.js calls it when a picture is drawn, before the camera goes back to its place
//   s.shape, s.next() which shape; remembered by the browser
// Nothing is cut out of a small picture: the view opens exactly as far as the frame on the screen shows, and every dot is drawn.
import { SHAPES, WORDS } from '../data/photo.js';
import { dots } from '../graphics/dots.js';
import { clean } from './clean.js';

const KEY = 'tf_photo_shape', NAMES = Object.keys(SHAPES), RAD = Math.PI / 180;
// how far the view opens (up and down, degrees) so that a picture of shape a shows what its frame on a screen of shape s shows
export const fovFor = (fov, s, a) => a <= s ? fov : 2 * Math.atan(Math.tan(fov * RAD / 2) * s / a) / RAD;
// the frame on the screen: [width, height] in dots of the page
export const frameOn = (w, h, a) => w / h >= a ? [h * a, h] : [w, w / a];

export function createShoot(env) {
  const { G, scene, camera, renderer, composer, lens, visuals, enemies, player, zone } = env;
  let shape = 'wide', wants = false, busy = false, n = 0; try { const k = localStorage.getItem(KEY); if (SHAPES[k]) shape = k; } catch { /* storage blocked */ }
  // one line on the screen. It is html, so it can't get into a picture
  const note = document.createElement('div'); note.id = 'photoNote'; note.hidden = true;
  note.style.cssText = 'position:fixed;left:50%;bottom:7%;transform:translateX(-50%);z-index:95;padding:.55em 1.2em;border-radius:99px;background:#07122ed9;color:#f4fffd;font:700 20px/1.3 Nunito,system-ui,sans-serif;pointer-events:none;text-align:center';
  document.body.append(note); let timer = 0; const say = (t, ms = 2600) => { note.textContent = t; note.hidden = false; clearTimeout(timer); timer = setTimeout(() => { note.hidden = true; }, ms); };
  const frame = document.createElement('div'); frame.id = 'photoFrame'; frame.hidden = true; frame.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:94;box-sizing:border-box;border:2px solid #ffffffd0;box-shadow:0 0 0 9999px #07122e73;pointer-events:none'; document.body.append(frame);
  const fit = () => { const [w, h] = frameOn(innerWidth, innerHeight, SHAPES[shape].w / SHAPES[shape].h); frame.style.width = w + 'px'; frame.style.height = h + 'px'; }; fit(); addEventListener('resize', fit);

  const draw = () => lens.render(camera, 0, () => visuals.render(camera, 0, () => composer.render()));
  function take(w, h) {
    const gl = renderer.getContext(), S = { ratio: renderer.getPixelRatio(), aspect: camera.aspect, fov: camera.fov, show: lens.show }, most = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)); if (Math.max(w, h) > most) return null;
    const fov = fovFor(S.fov, S.aspect, w / h), big = h / composer.dots[1] * Math.tan(S.fov * RAD / 2) / Math.tan(fov * RAD / 2);          // how many times more dots one and the same thing gets
    let out = null; while (gl.getError()); const soft = globalThis.tfSoft, was = soft?.on; if (soft) soft.on = false;          // every effect has to be in the picture, built or not
    const back = clean({ scene, enemies, player });
    try {
      camera.aspect = w / h; camera.fov = fov; camera.updateProjectionMatrix(); dots.value = big; lens.show = true;
      renderer.setPixelRatio(1); renderer.setSize(w, h, false); composer.picture(w, h, big); draw();
      if (!gl.getError() && !gl.isContextLost() && gl.drawingBufferWidth === w && gl.drawingBufferHeight === h) out = new Promise(done => renderer.domElement.toBlob(done, 'image/png'));
    } catch (e) { console.warn('photo', e); } finally {
      back(); dots.value = 1; lens.show = S.show; camera.aspect = S.aspect; camera.fov = S.fov; camera.updateProjectionMatrix();
      renderer.setPixelRatio(S.ratio); renderer.setSize(innerWidth, innerHeight); composer.picture(0);
      draw(); if (soft) soft.on = was;          // the screen shows the game again at once, no black blink
    }
    return out;
  }
  async function save(w, h, job, smaller) {
    const blob = await job; if (!blob) { say(WORDS.failed); return; }
    const t = new Date(), two = v => String(v).padStart(2, '0'), a = document.createElement('a'), url = URL.createObjectURL(blob);
    a.download = `evershore-${zone}-${t.getFullYear()}${two(t.getMonth() + 1)}${two(t.getDate())}-${two(t.getHours())}${two(t.getMinutes())}${two(t.getSeconds())}-${++n}-${shape}.png`; a.href = url; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    api.last = { w, h, blob, name: a.download }; say(smaller ? WORDS.smaller : WORDS.saved);
  }
  const api = {
    last: null, frame, say, get shape() { return shape; }, get busy() { return busy; },
    set(k) { if (!SHAPES[k]) return; shape = k; fit(); try { localStorage.setItem(KEY, k); } catch { /* this visit only */ } },
    next(by = 1) { api.set(NAMES[(NAMES.indexOf(shape) + by + NAMES.length) % NAMES.length]); },
    peek(ms = 1800) { frame.hidden = false; say(SHAPES[shape].name, ms); clearTimeout(api.t); api.t = setTimeout(() => { if (!G.photo) frame.hidden = true; }, ms); },          // in normal play: the frame for a moment
    ask() { if (!busy) wants = true; },
    after() {
      if (!wants || busy) return; wants = false; busy = true; const { w, h } = SHAPES[shape]; let k = 1, job = null;
      for (; k > .3 && !job; k *= .667) job = take(Math.round(w * k / 2) * 2, Math.round(h * k / 2) * 2);          // too much for this graphics card: two thirds of it
      if (!job) { busy = false; say(WORDS.failed); return; } say(WORDS.saving, 9000); save(w, h, job, k < .6).catch(e => { console.warn('photo', e); say(WORDS.failed); }).finally(() => { busy = false; });
    },
  };
  return api;
}
