// CONTROLLER, reading it: the browser is asked once a frame, sticks lose their trembling, a press is told once and a held one can repeat.
// Knows nothing of the game or the page (js/controls/padRun.js does).
//   const pad = createPad();  const s = pad.read(now)   null without a controller, else
//     s.down.south   held right now     s.hit.south   went down this frame     s.up.south   let go this frame
//     s.left, s.right   { x, y, far }   0..1 with the dead zone taken out      s.busy   somebody is touching it
//     s.step   'up' | 'down' | 'left' | 'right' | null   one step in a menu, from the cross or the left stick, with repeat
import { BUTTONS, PRESSED, STICK } from '../data/controller.js';

export const PAD_KEEP = { on: false, grab: null /* somebody who waits for the next button (choosing one in Settings) */, page: null /* SOULBOARD: the open page of the Bag, if it wants the buttons itself */, last: -1e9 };          // OPENCAM: on = only the controller counts, the mouse and the keys don't take over
export const LIMITS = {};          // OPENCAM: a trigger may count earlier: { r2: [down from, up under] }. Empty = as always
const NAMES = Object.keys(BUTTONS), WAYS = ['up', 'down', 'left', 'right'];

// A stick with its dead zone taken out: 0 at the edge of the zone, 1 at the rim, the direction as it is.
export function stick(x, y, dead = STICK.dead) {
  const d = Math.hypot(x || 0, y || 0); if (!(d > dead)) return { x: 0, y: 0, far: 0 };
  const far = Math.min(1, (d - dead) / (1 - dead)); return { x: x / d * far, y: y / d * far, far };
}
// Which way a stick points: the stronger of the two directions
export const way = (s, least = STICK.menu) => s.far < least ? null : Math.abs(s.x) > Math.abs(s.y) ? (s.x > 0 ? 'right' : 'left') : s.y > 0 ? 'down' : 'up';

// Held = once now, again after `first`, then every `again` seconds.
export function createRepeat({ first = STICK.first, again = STICK.again } = {}) {
  let last = null, next = 0;
  return (what, now) => {
    if (!what) { last = null; return null; }
    if (what !== last) { last = what; next = now + first; return what; }
    if (now < next) return null; next = now + again; return what;
  };
}

// The one somebody uses: the last one touched, else the first that is there. Only controllers in the browser's standard layout are understood.
const all = () => { try { return [...(globalThis.navigator?.getGamepads?.() || [])].filter(p => p && p.connected !== false && p.buttons?.length >= 10); } catch { return []; } };
const touched = p => p.buttons.some(b => (typeof b === 'number' ? b : b.pressed ? 1 : b.value) > PRESSED) || Math.hypot(p.axes[0], p.axes[1]) > STICK.wake || Math.hypot(p.axes[2] || 0, p.axes[3] || 0) > STICK.wake;

export function createPad(list = all) {
  let mine = null, was = {}; const repeat = createRepeat();
  return {
    get raw() { return mine; },
    read(now) {
      const pads = list().filter(Boolean); mine = pads.find(p => p.index === mine?.index && touched(p)) || pads.find(touched) || pads.find(p => p.index === mine?.index) || pads[0] || null;
      if (!mine) { was = {}; return null; }
      const s = { down: {}, hit: {}, up: {}, left: stick(mine.axes[0], mine.axes[1]), right: stick(mine.axes[2], mine.axes[3]), busy: touched(mine), any: null };
      for (const n of NAMES) {
        const b = mine.buttons[BUTTONS[n]], L = LIMITS[n], on = L && b && typeof b !== 'number' ? b.value > L[was[n] ? 1 : 0] || b.pressed && !b.value : b ? (typeof b === 'number' ? b > PRESSED : b.pressed && !(b.value > 0 && b.value < PRESSED) || b.value > PRESSED) : false;
        s.down[n] = on; s.hit[n] = on && !was[n]; s.up[n] = !on && !!was[n]; if (s.hit[n]) s.any ??= n;
      }
      was = s.down; s.step = repeat(WAYS.find(w => s.down[w]) || way(s.left), now); return s;
    },
    // What is held now has been used up: a button that closed a window must not also attack behind it.
    swallow(s) { for (const n of NAMES) s.hit[n] = false; s.any = null; },
    rumble({ strong = 0, weak = 0, ms = 100 }) {
      try { const m = mine?.vibrationActuator; m?.playEffect?.(m.type || 'dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); } catch { /* many browsers can't */ }
    },
    get canRumble() { return !!mine?.vibrationActuator?.playEffect; },
  };
}
