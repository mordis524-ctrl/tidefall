// ZONE TITLES: the name of a place in its own lettering. A hero's first visit gets the big picture for a few seconds (any key or
// click skips it), later visits a small quick one. The world, its enemies and every effect are built behind it, and the fight
// waits until it leaves, so nothing hitches afterwards.
// Everything that moves is a CSS animation of position or opacity (css/zoneTitle.css): the browser runs those by itself, so
// the light keeps gliding while the game is busy loading.
// Pictures, colors, times: js/data/zoneTitles.js. Switch: zoneTitles in js/data/newLooks.js. Which visits are first: seen.js.
// Test links: ?play and ?coopLocal show no title unless you add &title=1 (big) or &title=2 (small).
// This file is loaded before the world, so it must never import js/world.js or js/game/*.
import { ZONE_TITLES, TITLE_TIME } from '../data/zoneTitles.js';
import { NEW } from '../data/newLooks.js'; import { DEMO } from '../data/evershore.js';
import { graphics } from '../graphics/preferences.js';
import { sfx } from '../audio.js';
import { up as loadingUp } from '../ui/loading.js';
import { hasSeen, markSeen } from './seen.js';

const ART = new URL('../../assets/art/titles/', import.meta.url).href, P = new URLSearchParams(location.search);
const TEST = ['play', 'wave', 'boss', 'bossTest', 'hp', 'lab', 'grip', 'pose', 'edit', 'coopLocal'].some(k => P.has(k)), ASKED = P.get('title');
const now = () => performance.now() / 1000;
let styled = null;   // the styles come along with the first title
const styles = () => styled ??= new Promise(done => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.onload = l.onerror = done; l.href = new URL('../../css/zoneTitle.css', import.meta.url).href; document.head.append(l); });
let up = null, left = -99, queued = null, allowed = false;
const picture = (id, kind) => ART + (ZONE_TITLES[id]?.art || id) + kind + '.webp';   // NEWVALE: a land may wear another one's card (`art`)

const LINKED = /[?&]new=[^&]*zoneTitles/.test(location.search);
export const titled = zone => !!(NEW.zoneTitles && ZONE_TITLES[zone] && (!ZONE_TITLES[zone].link || LINKED) && !ZONE_TITLES[zone].skip?.() && (!TEST || ASKED !== null));

function pick(src, cls) { const i = new Image(); i.className = cls; i.alt = ''; i.decoding = 'async'; i.draggable = false; i.src = src; return i; }
function make(cls, ...kids) { const d = document.createElement('div'); d.className = cls; d.append(...kids); return d; }
function bits(list) {
  const box = make('zt-bits'), r = (a, b) => a + Math.random() * (b - a);
  for (const b of list) for (let i = 0; i < b.n; i++) {
    const s = document.createElement('i'), t = r(6, 13); s.className = b.look + (b.up ? ' up' : '');
    s.style.cssText = `left:${r(-4, 104)}%;--c:${b.colors[i % b.colors.length]};--s:${r(.55, 1.5).toFixed(2)};--x:${r(-9, 9).toFixed(1)}vw;--r:${Math.round(r(-540, 540))}deg;animation-duration:${t.toFixed(1)}s;animation-delay:${(-r(0, t)).toFixed(1)}s`;
    box.append(s);
  }
  return box;
}
function build(zone, kind) {
  const Z = ZONE_TITLES[zone], root = make('zt ' + kind + (graphics.reduceFlash ? ' calm' : '')); root.id = 'zoneTitle'; root.setAttribute('role', 'img'); root.setAttribute('aria-label', Z.name);
  root.style.setProperty('--sky', `linear-gradient(${Z.sky.join(',')})`); root.style.setProperty('--edge', Z.edge);
  const cover = make('zt-cover'); root.append(cover); let first;
  if (kind === 'big') {
    first = pick(picture(zone, ''), 'zt-full'); const back = make('zt-back'), light = make('zt-beam', pick(picture(zone, '-light'), 'zt-lit'));
    back.style.backgroundImage = `url("${first.src}")`;
    const skip = make('zt-skip'); skip.textContent = 'Press any key';
    root.append(back, make('zt-view', first, light), bits(Z.bits), skip);
  } else { first = pick(picture(zone, '-small'), 'zt-name'); root.append(first); }
  const over = kind === 'small' && loadingUp(); if (over) cover.style.background = 'none';   // the loading screen is there already: the letters stand on its picture
  root.style.cssText += ';position:fixed;inset:0;z-index:40;overflow:hidden;background:' + (over ? 'none' : 'var(--edge)'); const plain = styles().then(() => { root.style.position = root.style.inset = root.style.zIndex = root.style.overflow = root.style.background = ''; });   // covers the screen even before its styles are here
  for (const c of root.children) c.hidden = true; plain.then(() => { for (const c of root.children) c.hidden = false; });
  document.body.append(root); document.body.classList.add('zoneTitleUp');
  const shown = Promise.all([plain, first.decode ? first.decode().catch(() => {}) : null]);
  return { root, shown };
}
const swallow = e => { e.preventDefault(); e.stopImmediatePropagation(); };
function press(e) {
  if (!up || up.kind !== 'big' || up.state !== 'in') return;
  if (e.type === 'keydown' && (e.metaKey || e.ctrlKey || e.altKey || /^F\d+$/.test(e.key))) return;   // browser shortcuts still work
  swallow(e);
  if (e.type === 'click' || e.repeat || ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key)) return;
  if (!up.skip) { up.skip = true; up.root.classList.add('skipped'); }
}
for (const n of ['keydown', 'pointerdown', 'mousedown', 'click', 'wheel']) addEventListener(n, press, { capture: true, passive: false });

function open(zone, kind, hero = null) {
  const b = build(zone, kind); up = { zone, kind, hero, root: b.root, state: 'in', t0: now(), t: 0, skip: false, frames: 0, shown: false }; const me = up;
  b.shown.then(() => { me.shown = true; me.t0 = now(); me.root.classList.add('shown'); if (kind === 'big') sfx(ZONE_TITLES[zone].sound); });
  return b.shown;
}
const wants = (zone, hero) => ASKED === '2' ? 'small' : ASKED !== null ? 'big' : hero && !hasSeen(hero, zone) ? 'big' : 'small';

// Before the world is built (js/main.js): a hero arriving through a portal, both players of a co-op game, or a test link.
// Resolves as soon as the picture is on the screen, so the browser gets to draw it before the heavy work starts.
export async function openEarly(coop = null) {
  const zone = P.get('zone') || (coop ? coop.zone : 'drownedKeep');
  if (!titled(zone)) return;
  let kind = null;
  if (coop) { const key = 'tf_title_' + coop.code + zone; let had = false; try { had = !!sessionStorage.getItem(key); sessionStorage.setItem(key, '1'); } catch (e) { /* storage blocked */ } kind = ASKED === '2' || had ? 'small' : 'big'; }   // a refresh gets the short one
  else if (P.has('travel')) { let h = null; try { h = JSON.parse(localStorage.getItem(NEW.evershore ? DEMO.key : NEW.demo ? 'tf_demo_v1' : 'tf_save_v1')).heroes[P.get('travel')]; } catch (e) { /* no save */ } if (h) kind = wants(zone, h); }
  else if (TEST) kind = wants(zone, null);
  if (!kind) return;
  allowed = true;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await Promise.race([open(zone, kind), wait(2500)]); await wait(60);
}
// A saved hero steps into this place (js/game/session.js). Does nothing when the title is already up.
export function enter(zone, hero) {
  if (!titled(zone)) return; allowed = true;
  if (up) { up.hero = hero; return; }
  open(zone, wants(zone, hero), hero);
}
// While true the fight stands still behind the picture.
export const holds = () => !!up && (up.state === 'in');
export function cancel() { if (up) { up.root.remove(); up = null; document.body.classList.remove('zoneTitleUp'); } }

// Once per frame. ready = the hero, the models and the effects are all here and drawn. menu = a menu is open instead of the game.
// Returns true on the frame a first visit was marked, so the game can save it.
export function tick(ready, menu) {
  if (!up) return false;
  if (menu) { cancel(); return false; }
  const t = now(), a = up;
  if (a.state === 'in') {
    a.frames = ready ? a.frames + 1 : 0;                                  // a few drawn frames first: the last things get built in them
    const stay = a.kind === 'big' ? (a.skip ? .25 : TITLE_TIME.big) : .55;
    if ((a.frames > 6 && a.shown && t - a.t0 > stay) || t - a.t0 > TITLE_TIME.longest) {
      a.state = a.kind === 'big' ? 'leave' : 'linger'; a.t = t; a.root.classList.add('go'); document.body.classList.remove('zoneTitleUp');
      return a.kind === 'big' && !!a.hero && markSeen(a.hero, a.zone);
    }
  } else if (t - a.t > (a.state === 'leave' ? .75 : TITLE_TIME.linger + .5)) {
    a.root.remove(); up = null; left = t; const q = queued; queued = null; q?.();
  }
  return false;
}
// The banner with the zone's name (js/runs/runDirector.js): the lettering takes its place. False = show the plain banner.
export function nameShown(zone) {
  if (!allowed || !titled(zone)) return false;
  if (up || now() - left < 20) return true;
  open(zone, 'small'); up.root.classList.add('bare'); up.state = 'linger'; up.t = now(); up.root.classList.add('go'); document.body.classList.remove('zoneTitleUp');
  return true;
}
// Banners wait until the lettering is gone (js/game/effects.js); the newest one wins.
export function later(show) { if (!up) return false; queued = show; return true; }
// For a film that says the name itself: has the picture just been there, and the letters alone as an image (js/land/bloom/).
export const wasHere = () => !!up || left > 0;
export function lettering(box, zone) { if (!NEW.zoneTitles || !ZONE_TITLES[zone]) return; const i = pick(picture(zone, '-small'), 'lettering'); i.alt = ZONE_TITLES[zone].name; i.style.cssText = 'width:min(60vw,980px);height:auto'; i.onload = () => box.replaceChildren(i); }
// Fetch the pictures early: the place a new hero will start in, or where a portal leads.
export function preloadTitle(zone, big = true) { if (!titled(zone)) return; for (const k of big ? ['', '-light'] : ['-small']) new Image().src = picture(zone, k); }
globalThis.tfZoneTitle = { state: () => up && { zone: up.zone, kind: up.kind, state: up.state, frames: up.frames, shown: up.shown }, holds };   // for automated checks
