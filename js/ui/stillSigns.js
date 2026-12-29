// STILL WATER (switch `stillWater`): the owner's own button signs, sculpted in Blender. They show what a PlayStation controller says, so only somebody who holds one sees
// them. Everybody else keeps the drawings that go by where a button sits (js/ui/padIcons.js, which asks here first). Pictures: assets/ui/still/ (tools/signs/make.py),
// the same as letters: assets/fonts/padKeysStill.ttf (tools/signs/font.py).
//   sony()             does his controller carry these signs? Settings can say so too, for one that the computer takes for another kind
//   sign(name, cls)    the picture       mouse(n)   a mouse with its left (0), middle (1) or right (2) button lit
//   choose(how)        'auto', 'ps' or 'plain'. The page says `tf-signs` afterward, and whoever shows signs draws them again
import { NEW } from '../data/newLooks.js';

export const STILL = !!NEW.stillWater, HOWS = ['auto', 'ps', 'plain'];
const HERE = 'assets/ui/still/', WIDE = new Set(['l1', 'l2', 'r1', 'r2', 'select', 'start']), SONY = /054c|dualsense|dualshock|playstation|wireless controller/i;
let how = 'auto', last = false;
const mark = yes => { globalThis.document?.documentElement.classList.toggle('sony', yes); return yes; };          // for the signs that stand in the style sheet
export const sony = () => STILL && mark(ask());
function ask() {
  if (how === 'plain') return false; if (how === 'ps') return true;
  let pads = []; try { pads = [...(globalThis.navigator?.getGamepads?.() || [])].filter(p => p && p.connected !== false && p.buttons?.length >= 10); } catch { /* not allowed here: the drawings */ }
  if (pads.length) last = pads.some(p => SONY.test(p.id)); return last;          // one that fell asleep is still the one he holds
}
export const sign = (name, cls = '') => `<img class="pad-ic pad-still ${WIDE.has(name) ? 'pad-wide ' : ''}${cls}" src="${HERE}${name}.webp" alt="" draggable="false">`;
export const mouse = n => `<img class="scMouse" src="${HERE}mouse${n}.webp" alt="" draggable="false">`;
export function choose(to, tell = true) { how = HOWS.includes(to) ? to : 'auto'; if (tell) globalThis.dispatchEvent?.(new Event('tf-signs')); }
