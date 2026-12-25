// WASD: which movement keys are down, and the direction they add up to. Key ups are heard everywhere (menus, map, text
// boxes), and anything that can swallow a key up (leaving the window, the browser's right-click menu, the Command key)
// lets go of every key, so the hero never keeps running on his own.
import { SCHEMES } from '../data/controls.js';
import { onScheme } from './scheme.js';

const MOVE = SCHEMES.wasd.move, held = new Set(), out = { x: 0, z: 0 };

export const isMoveKey = code => Object.hasOwn(MOVE, code);
export const pressMove = code => { held.add(code); };
export const releaseAll = () => { held.clear(); };
let stick = null;   // CONTROLLER: the left stick as a unit direction, or null (js/controls/padRun.js)
export const setStick = to => { stick = to; };
let turn = null; const bent = { x: 0, z: 0 };   // OPENCAM: up = where the camera looks. turn(x, z, to) or null
export const setTurn = f => { turn = f; };
// Unit direction on the ground (diagonals are not faster), or null when no key is down or they cancel out.
export function moveDir() {
  if (stick) return turn ? turn(stick.x, stick.z, bent) : stick;
  if (!held.size) return null;
  let x = 0, z = 0;
  for (const code of held) { x += MOVE[code][0]; z += MOVE[code][1]; }
  x = Math.sign(x); z = Math.sign(z);   // W with the up arrow is still one step
  const d = Math.hypot(x, z);
  if (!d) return null;
  out.x = x / d; out.z = z / d;
  return turn ? turn(out.x, out.z, bent) : out;
}

onScheme(releaseAll);
addEventListener('keyup', e => { if (e.key === 'Meta') releaseAll(); else held.delete(e.code); }, true);
addEventListener('keydown', e => { if (e.key === 'Meta') releaseAll(); }, true);
addEventListener('blur', releaseAll);
addEventListener('contextmenu', releaseAll, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
