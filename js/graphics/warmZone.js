// SPEED: the whole zone, drawn once under the loading screen. The browser builds a paint's program and sends its pictures the first time
// a thing is DRAWN, not when it is loaded: so a gate, a cottage or a villager at the other end of the map used to cost a hiccup when you
// first walked up to it. wholeZone(scene) puts everything in the picture for one frame, wherever it stands; call what it returns to undo it.
// Lamps are left alone: another number of lights in the scene would make every paint in the zone build a second program.
import { DefaultLoadingManager as loads } from 'three';
import { everything } from './viewCull.js';

let busy = false; const was = [loads.onStart, loads.onLoad];
loads.onStart = (...a) => { busy = true; was[0]?.(...a); };
loads.onLoad = (...a) => { busy = false; was[1]?.(...a); };
export const stillLoading = () => busy;   // models or pictures are on their way

export function wholeZone(scene) {
  const undo = [], lit = new Map(); everything.on = true;
  const hasLight = o => { if (!lit.has(o)) lit.set(o, o.isLight || o.children.some(hasLight)); return lit.get(o); };
  (function walk(o) {
    if (!o.visible) { if (hasLight(o)) return; undo.push([o, 'visible', false]); o.visible = true; }
    if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && o.frustumCulled) { undo.push([o, 'frustumCulled', true]); o.frustumCulled = false; }
    for (const c of o.children) walk(c);
  })(scene);
  return () => { everything.on = false; for (const [o, k, v] of undo) o[k] = v; };
}
