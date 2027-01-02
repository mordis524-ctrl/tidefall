// THE LOADING SCREEN (#load; its look and its first picture are in index.html). It covers everything from an empty page to a game that is
// drawn and ready, and comes back when he leaves for another place. The bar is real: every part of it is something that has arrived or been
// built (STAGES), it never goes back, and it is full only at the moment the screen leaves.
//   step('models', .4)    40% of that stage is done                     place(name)     the name of the place over the bar
//   finish({ sound })     the game is ready: the screen leaves, or on a first visit without sound asks for one click (js/game/start.js)
//   up()                  still covering: nothing in the game may move yet         waiting()   ready, only the click is missing
//   locked()              the title's menu lies ready behind the screen, but nobody may use it yet: keys are stopped here, the controller in js/controls/padRun.js
//   coverUntil(ready)     from the game back to the title (js/title/titleScene.js)
//   leave(name)           on the way to another place (js/travel.js)
// Loaded before everything else: it may import nothing big.
import { CREATOR } from '../data/creator.js';   // CREATOR MODE is off
import { LOADING_LINES as ALL_LINES, DEMO_LINES } from '../data/loadingLines.js';
import { LINES as KEEP_LINES } from '../data/keepDemo.js';
import { ZONE_TITLES } from '../data/zoneTitles.js';
import { keyLabel } from '../controls/scheme.js';

// Where each stage ends on the bar: about the share of the time it takes (measured with tools/speed/loading.mjs). code = the scripts that build the world, more = those of the game itself
const STAGES = { code: [0, .14], world: [.14, .27], more: [.27, .42], game: [.42, .46], models: [.46, .56], warm: [.56, .98] };
const FILES = { code: 112, more: 330 };   // how many scripts that is on a first visit; afterward this browser remembers its own numbers
const P = new URLSearchParams(location.search), doc = document, el = doc.getElementById('load'), get = (k, s = localStorage) => { try { return s.getItem(k); } catch { return null; } }, put = (k, v, s = localStorage) => { try { s.setItem(k, v); } catch { /* storage blocked */ } };
const part = c => el?.querySelector(c), TITLE = !['play', 'zone', 'boss', 'bossTest', 'wave', 'travel', 'lab', 'hp', ...(CREATOR ? ['edit'] : []), 'coop', 'grip', 'pose'].some(k => P.has(k));
const carried = (() => { try { const c = JSON.parse(get('tf_loading', sessionStorage)); sessionStorage.removeItem('tf_loading'); return c && Date.now() - c.t < 60000 ? c : null; } catch { return null; } })();
let k = 0, state = el ? 'up' : 'gone', files = 0, first = 0;   // first = how many had come when the world was built

function bar(v) { if (v <= k) return; k = v; el.style.setProperty('--k', v.toFixed(3)); el.setAttribute('aria-valuenow', Math.round(v * 100)); }
export function step(name, share = 1) { if (state !== 'up') return; const [a, b] = STAGES[name]; bar(a + (b - a) * Math.max(0, Math.min(1, share))); if (name === 'world') first = files; if (name === 'game') models(arrived); }
let arrived = 0;   // models and pictures load from the start, beside everything else: their share counts once the game's own code runs
export function models(share) { arrived = share; if (k >= STAGES.game[1]) step('models', share); }
export const up = () => state === 'up' || state === 'gate';
export const waiting = () => state === 'gate';
// LOCKED (the owner, Dec 28: "you shouldn't be able to move around on it"): from the first picture until the screen has faded away. Only where a menu lies behind it, so a zone's title can still be skipped and the co-op lobby, which stands in front, still works
let menuBehind = TITLE; const early = new Set();
export const locked = () => menuBehind && !!el && state !== 'gone' && !(state === 'gate' && el.classList.contains('go')) && !doc.getElementById('coopLobby');
if (el) {
  addEventListener('keydown', e => {
    if (!locked()) { if (!e.repeat) early.delete(e.code); else if (early.has(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); } return; }          // a key still held from before does nothing until it is pressed again
    if (state === 'gate' || e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key) || !(e.target === doc.body || e.target === doc.documentElement || e.target.closest?.('.screen'))) return;          // the browser's own keys, and a message in front ("Try again")
    early.add(e.code); e.preventDefault(); e.stopImmediatePropagation(); if (e.isTrusted) dispatchEvent(new Event('tf-begin'));          // it still counts as the first touch that lets sound play
  }, true);
  addEventListener('keyup', e => { early.delete(e.code); }, true);
}
export function place(name) { if (el && !TITLE && state === 'up' && !part('.ldPlace').textContent) part('.ldPlace').textContent = name || ''; }

const LOADING_LINES = doc.documentElement.classList.contains('evershore') ? /[?&]keepdemo\b/.test(location.search) ? KEEP_LINES /* KEEPDEMO */ : DEMO_LINES : ALL_LINES;   // EVERSHORE
const line = i => LOADING_LINES[i].replace(/\{([QWERS])\}/g, (_, s) => keyLabel(s));
function nextLine() { const i = ((+get('tf_line') || Date.now() % LOADING_LINES.length) + 1) % LOADING_LINES.length; put('tf_line', i); return line(i); }

if (el) {
  if (!carried) { el.classList.toggle('zone', !TITLE); place(ZONE_TITLES[P.get('zone')]?.name); part('.ldTip').textContent = nextLine(); }
  // the words come when their letters are here, so they never change their look on screen
  const words = () => el.classList.add('words'); Promise.all(['Nunito', 'Fraunces'].map(f => doc.fonts.load(`700 20px ${f}`))).then(words, words); setTimeout(words, 1500);
  // the game's own files, counted as they arrive
  let n = FILES; try { n = JSON.parse(get('tf_files')) || n; } catch { /* the usual number */ }
  const seen = list => { for (const r of list) if (/\.js(\?|$)/.test(r.name)) files++; first ? step('more', (files - first) / n.more) : step('code', files / n.code); };
  try { performance.setResourceTimingBufferSize?.(2000); new PerformanceObserver(l => seen(l.getEntries())).observe({ type: 'resource', buffered: true }); } catch { /* then this stage is one step */ }
}

function fade() {
  state = 'going'; if (first > 50) put('tf_files', JSON.stringify({ code: first, more: Math.max(1, files - first) }));
  el.style.pointerEvents = 'none'; el.style.opacity = 0; setTimeout(() => { if (state === 'going') { state = 'gone'; el.remove(); } }, 700);
}
/** sound = true when the browser already lets the game play sound; ask = false: never wait for a click (co-op, editors) */
export function finish({ sound = true, ask = true } = {}) {
  if (state !== 'up') return; bar(1);
  const forced = P.get('gate') === '1', must = forced || (ask && !sound && !carried && !navigator.webdriver && !navigator.userActivation?.hasBeenActive);
  if (!must) { fade(); return; }
  state = 'gate'; setTimeout(() => el.classList.add('go'), 450);
  const types = ['pointerdown', 'pointerup', 'click', 'keydown'], stop = e => {
    if (e.type === 'keydown' && (e.ctrlKey || e.metaKey || e.altKey || e.repeat || /^(F\d+|Shift|Control|Alt|Meta|CapsLock|Tab)$/.test(e.key))) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'pointerdown') return;
    if (state === 'gate') { dispatchEvent(new Event('tf-begin')); fade(); setTimeout(() => { for (const t of types) removeEventListener(t, stop, true); }, 60); }   // the click that follows this pointerup belongs to it
  };
  for (const t of types) addEventListener(t, stop, true);
}
/** Back to the title from inside the game: its still stands there until the live one is drawn. */
export function coverUntil(ready) {
  if (!el || up() || state === 'leaving') return; state = 'up'; k = 0; menuBehind = true;
  el.className = 'quiet'; el.style.cssText = 'transition:none'; doc.body.append(el); const t0 = Date.now();
  (function look() { if (state !== 'up') return; if (ready() || Date.now() - t0 > 15000) { el.style.cssText = ''; fade(); } else setTimeout(look, 50); })();
}
/** The way leads through the crack in the rock (js/land/bloom/depart.js): then its picture stands on this screen, and gets lighter as the bar fills. */
let rock = ''; export function throughRock(picture) { rock = picture; if (picture) new Image().src = picture; }
/** He goes somewhere else: the same screen comes back over this place, and the next page starts with the same words. */
export function leave(name = '') {
  if (!el) return; const tip = nextLine(); state = 'leaving'; k = 0;
  put('tf_loading', JSON.stringify({ name, tip, t: Date.now(), ...(rock && { art: rock }) }), sessionStorage);
  el.classList.remove('go', 'door', 'quiet'); el.classList.add('zone', 'words'); if (rock) { el.classList.add('rock'); part('.ldArt img').src = rock; } part('.ldPlace').textContent = name; part('.ldTip').textContent = tip;
  el.style.cssText = 'opacity:0;--k:0;transition:opacity .4s'; addEventListener('pageshow', e => { if (e.persisted) location.reload(); });   // the browser's Back button
  doc.body.append(el); void el.offsetWidth; el.style.opacity = 1;
}
