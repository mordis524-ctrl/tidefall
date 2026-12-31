// CONTROLLER (switch `controller`): starts it, once per page, before the world is built (js/main.js), so the lobby and the title have it too.
// Every picture it reads the controller (js/controls/pad.js) and hands the buttons to whoever is meant: the window on top (padMenu.js) or the
// fight (js/game/pad.js, which plugs itself in with `join`). In use = a button or a stick was touched; the first real mouse move, click or key
// puts mouse and keyboard back, with their own words on the screen (padWords.js).
//   padRun.on   in use right now     padRun.seen   there was one on this page
import { SHOWN, STICK, WORDS } from '../data/controller.js';
import { chooseSigns, glyph, loadGlyphs, onBrand, padIcon, sawPad, signChoice } from '../ui/padIcons.js';
import { setStick } from './moveKeys.js';
import { createPad, PAD_KEEP } from './pad.js';
import { createPadMenu, key } from './padMenu.js';
import { locked as loadLocked } from '../ui/loading.js';
import { applyWords, padHelp, padSettings, restoreWords } from './padWords.js';
import { setPad } from './scheme.js';
import { NEW } from '../data/newLooks.js';

const RUMBLE_KEY = 'tf_pad_rumble', root = document.documentElement, JITTER = 14;   // pixels a mouse may tremble before it counts as used
let rumbles = true; try { rumbles = localStorage.getItem(RUMBLE_KEY) !== '0'; } catch { /* storage blocked */ }
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/controller.css', import.meta.url).href; document.head.append(css);

const pad = createPad(); let game = null, sfx = () => {};
const menu = createPadMenu({ sfx: (...a) => sfx(...a) }); menu.pic = b => padIcon(b);
let on = false, seen = false, last = 0, wordsT = 0, mouseAt = null, mouseT = 0, told = false, fullT = 0;

const labels = () => Object.fromEntries(['Q', 'W', 'E', 'R', 'S', 'P'].map(k => [k, glyph(SHOWN[k])])), help = () => padHelp({ coop: !!game?.coop });
const settings = () => padSettings({ rumble: () => rumbles, canRumble: () => pad.canRumble, inUse: () => on, help, signs: signChoice, setSigns(v) { chooseSigns(v); settings(); }, setRumble(v) { rumbles = v; try { localStorage.setItem(RUMBLE_KEY, v ? '1' : '0'); } catch { /* session only */ } if (v) game?.tryRumble(); } });
function use(yes) {
  if (yes === on) return; on = yes; root.classList.toggle('padOn', on); mouseAt = null;
  if (on) { seen = true; loadGlyphs(); setPad({ labels: labels(), help }); applyWords(); } else { menu.rest(); setStick(null); setPad(null); restoreWords(); }
  settings(); game?.used(on);
}
// another make of controller, or he chose the other signs in Settings: every sign on the screen is drawn again
onBrand(() => dispatchEvent(new Event('tf-signs')));          // `tf-signs`: STILL WATER says it too, when other signs were chosen there
addEventListener('tf-signs', () => { menu.redraw(); if (!on) return; restoreWords(); setPad({ labels: labels(), help }); applyWords(); settings(); game?.signs?.(); });
export const padRun = {
  get on() { return on; }, get seen() { return seen; }, pad, menu,
  rumble(r) { if (on && rumbles && r) pad.rumble(r); },
  say: (t, s) => menu.say(t, s),
  // js/game/pad.js: { step(s, dt), idle(), used(on), lost(), scene(s, win), quiet(), tryRumble(), coop, sfx }
  join(g) { game = g; sfx = g.sfx || sfx; if (on) g.used(true); },
};

// ---------- mouse and keyboard take over again ----------
const held = () => PAD_KEEP.on || NEW.openCamera && performance.now() - PAD_KEEP.last < 700;          // OPENCAM: somebody is playing with the controller this very moment: a mouse that trembles on the table is no wish
addEventListener('pointermove', e => {
  if (!on || !e.isTrusted || held()) return; const t = performance.now(); if (!mouseAt || t - mouseT > 700) { mouseAt = [e.clientX, e.clientY]; mouseT = t; if (!e.movementX && !e.movementY) return; }
  if (Math.hypot(e.clientX - mouseAt[0], e.clientY - mouseAt[1]) > JITTER) use(false);
}, true);
for (const t of ['pointerdown', 'mousedown', 'wheel', 'touchstart']) addEventListener(t, e => { if (on && e.isTrusted && !held()) use(false); }, { capture: true, passive: true });
addEventListener('keydown', e => { if (on && e.isTrusted && !PAD_KEEP.on && !/^(Shift|Control|Alt|Meta|CapsLock|F\d+)$/.test(e.key)) use(false); }, true);

// ---------- every picture ----------
const neutral = s => { for (const k of ['down', 'hit', 'up']) for (const n in s[k]) s[k][n] = false; s.left = { x: 0, y: 0, far: 0 }; s.right = s.left; s.step = s.any = null; s.busy = false; return s; };
function tick() {
  requestAnimationFrame(tick);
  const now = performance.now() / 1000, dt = Math.min(.05, Math.max(0, now - last)); last = now; menu.tick(dt);
  let s = pad.read(now);
  if (!s) { if (on) { use(false); game?.lost(); } return; }
  sawPad(pad.raw?.id);
  if (!document.hasFocus()) s = neutral(s);                                  // another window is in front: the buttons are not for us
  if (PAD_KEEP.grab) { setStick(null); PAD_KEEP.grab(s); return; }          // OPENCAM
  if (loadLocked()) { menu.rest(); setStick(null); return; }                 // LOADING SCREEN: the menu behind it isn't open yet. What is held now doesn't count later either
  if (s.busy) PAD_KEEP.last = performance.now();
  if (!on) { if (!s.busy) return; const w = menu.window(); use(true); if (w && !w.gate && !w.soft) pad.swallow(s); }   // in a menu the first press only shows where he is
  if ((wordsT -= dt) <= 0) { wordsT = .1; applyWords(); }
  if (s.any && !told && navigator.userActivation && !navigator.userActivation.hasBeenActive && !navigator.webdriver) { told = true; setTimeout(() => { if (!navigator.userActivation.hasBeenActive && !document.querySelector('#load:not([hidden])')) menu.say(WORDS.sound, 6); else told = !!navigator.userActivation.hasBeenActive; }, 500); }
  // full screen may only follow a click or a key in some browsers: then say so
  if (s.hit.south && menu.cur?.matches?.('#setFull,#pFull')) fullT = .7; if (fullT > 0 && (fullT -= dt) <= 0 && !document.fullscreenElement && /off|^Full/.test(menu.cur?.textContent || '')) menu.say(WORDS.full, 5);
  const w = menu.window();
  if (w?.root === '#inv.open' && PAD_KEEP.page) { menu.rest(); setStick(null); game?.idle(); PAD_KEEP.page(s); return; }          // SOULBOARD: a page of the Bag that reads the buttons itself
  if (w && !w.soft) { setStick(null); game?.idle(); menu.step(w, s, dt, now, game?.scene); wordsT = Math.min(wordsT, s.any || s.step ? 0 : wordsT); return; }
  if (w && (!game || game.quiet())) menu.soft(w, s); else menu.rest();
  if (game) game.step(s, dt); else if (s.any) key('Enter');
}
requestAnimationFrame(tick);
globalThis.tfPad = padRun;   // for automated checks
export { key, STICK };
