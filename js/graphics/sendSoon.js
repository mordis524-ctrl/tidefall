// SPEED: a model that arrives while you play sends its pictures to the graphics card one per frame, before anybody wears them. All of
// them used to go in the picture in which it first showed up (13 MB in one frame, for three people round one corner).
import { renderer } from '../core.js';

const queue = [], known = new WeakSet();
const MAPS = ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'alphaMap'];
let playing = false;   // while the loading screen is up nothing waits in line: the warm-up draws what is needed (js/game/warmFight.js)
export function sendSoon(root) {
  if (!playing) return;
  root.traverse(o => { for (const m of [].concat(o.material || [])) for (const k of MAPS) { const t = m[k]; if (t?.image && !known.has(t.source)) { known.add(t.source); queue.push(t); } } });
}
// once a frame, while the game runs (js/game/start.js)
export function sendOne() { playing = true; const t = queue.shift(); if (t) renderer.initTexture(t); }
