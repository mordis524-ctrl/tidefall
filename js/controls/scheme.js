// WASD: which way of moving is on (js/data/controls.js). A machine preference like js/graphics/preferences.js: it stays
// outside the hero saves. ?wasd on a link turns WASD on for that visit without saving it (?wasd=0: click to move).
import { DEFAULT_SCHEME, SCHEMES } from '../data/controls.js';

const key = 'tf_controls', listeners = [];
let id = DEFAULT_SCHEME;
try { const saved = localStorage.getItem(key); if (Object.hasOwn(SCHEMES, saved)) id = saved; } catch { /* storage may be disabled */ }
const trial = new URLSearchParams(location.search).get('wasd');
if (trial !== null) id = trial === '0' ? 'click' : 'wasd';

export const schemeId = () => id;
let lent = null;   // OPENCAM: the open camera brings its own keys for as long as it runs; nothing is saved
export const lend = s => { lent = s; for (const fn of listeners) fn(id); };
export const scheme = () => lent || SCHEMES[id];
export const isWasd = () => id === 'wasd' || !!pad || !!lent;
// CONTROLLER (js/controls/padRun.js, switch `controller`): while one is in use, its pictures stand where the key names stand, and walking works
// like WASD: the stick steers. pad = { labels, help() } or null; a mouse move or a key takes it away again. Nothing sets it without the switch.
let pad = null; const hands = [];
export const padKeys = () => pad;
export const onPad = fn => { hands.push(fn); };
export function setPad(next) { pad = next; for (const fn of hands) fn(!!next); }
// The key that casts an ability slot right now, as the player reads it: 'W' -> 'F' in WASD mode, 'S' -> 'Space'.
export const keyLabel = slot => pad?.labels[slot] ?? scheme().labels[slot] ?? slot;
export const onScheme = fn => { listeners.push(fn); };
// The player picked one in Settings: save it, and drop ?wasd from the address so the pick wins from now on.
export function setScheme(next) {
  if (!Object.hasOwn(SCHEMES, next)) return;
  try { localStorage.setItem(key, next); } catch { /* session only */ }
  const url = new URL(location.href);
  if (url.searchParams.has('wasd')) { url.searchParams.delete('wasd'); history.replaceState(null, '', url); }
  if (next === id) return;
  id = next;
  for (const fn of listeners) fn(id);
}
// Travelling loads a new page: a ?wasd test link stays on for the next zone.
export function carryScheme(params) {
  const v = new URLSearchParams(location.search).get('wasd');
  if (v !== null) params.set('wasd', v);
  if (/\bcontroller\b/.test(new URLSearchParams(location.search).get('new') || '')) params.set('new', [params.get('new'), 'controller'].filter(Boolean).join());   // CONTROLLER: so does its test link
  return params;
}
