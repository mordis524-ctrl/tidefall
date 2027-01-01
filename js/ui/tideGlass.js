// TIDEGLASS: the moving parts of the "Tide Glass" menu look (css/tideglass.css draws the glass itself).
// - water light (caustics): a tiny canvas inside every visible glass panel, low resolution, blurred by CSS
// - bubbles: one full-screen canvas that sits behind the panels of the open menu screen
// - ripple: a ring that spreads from the press point on glass buttons
// Cheap by design: one loop at ~24 fps that runs only while a glass panel is on screen and stops when none is.
// Gold corners are CSS backgrounds (always all four, even on scrolling panels), so nothing is injected for them.

import { zoomOf } from './size.js';
import { NEW } from '../data/newLooks.js';

const PANELS = '.screen.on .panel, #inv.open > section, #bookAsk[open] .panel, #classMaster.on .cmTalk, #classMaster.on .cmCard, '
  + '#treasure[open] aside, #win > div, #dead > div, #evoScreen.on .evoLine';
const WATCH = '.screen, #inv, #bookAsk, #treasure, #win, #dead, #evoScreen';   // elements whose open/close we observe
const BUTTONS = '.screen button, #inv button, #win button, #dead button, #evoScreen .evoStop, #treasureBtn';
const NO_RIPPLE = '.link, .eggBig, .slot, .socket, .stone, .relic, .coffer, .altarSlot, .soulRow, .aura, .travelCard, .classes .cl, .del, #invX, #pauseClose, .sw button';
const FPS = 24, SCAN = 0.5;   // caustics frames per second; seconds between panel scans
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const panels = new Map();   // panel -> { wrap, cv, g, img }
let bubbles = null, bg = null, parts = [], raf = 0, last = 0, acc = 0, scanT = 0, queued = false;

const WATER = !!NEW.waterMenus, mine = el => WATER && el.closest('.wmScreen');   // WATERMENUS: those screens have real water instead
const visible = el => el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';

function addLight(p) {
  const wrap = document.createElement('div'); wrap.className = 'tgLight'; wrap.setAttribute('aria-hidden', 'true');
  wrap.style.gridArea = 'auto';   // an abspos grid child with a grid-column only covers the content box (rules like '#pause .panel > *')
  const cv = document.createElement('canvas'); wrap.append(cv); p.prepend(wrap);
  const rec = { wrap, cv, g: cv.getContext('2d'), img: null, seed: Math.random() * 50 };
  panels.set(p, rec); return rec;
}
function sizeLight(p, rec) {
  // resolution follows the panel's shape so the light isn't stretched (about 1 texel per 9 css px, 72 wide at most)
  const w = p.clientWidth, h = p.clientHeight; if (!w || !h) return false;
  const cw = Math.max(16, Math.min(72, Math.round(w / 9))), ch = Math.max(16, Math.min(110, Math.round(cw * h / w)));
  if (rec.cv.width !== cw || rec.cv.height !== ch) { rec.cv.width = cw; rec.cv.height = ch; rec.img = rec.g.createImageData(cw, ch); }
  rec.scale = w / cw;
  // a scrolling panel: keep the light layer on the visible part
  rec.wrap.style.top = p.scrollTop + 'px'; rec.wrap.style.height = h + 'px';
  return true;
}
function drawLight(rec, t) {
  const { cv, img, scale } = rec, w = cv.width, h = cv.height, d = img.data, k = scale / 47;   // pattern size in screen px, same on every panel
  t += rec.seed;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x * k, v = y * k;
    let c = Math.sin(u + t * .7 + Math.sin(v * .8 + t * .5)) + Math.sin(v * 1.1 - t * .6 + Math.sin(u * .9 - t * .4)) + Math.sin((u + v) * .7 + t * .3);
    c = Math.max(0, 1 - Math.abs(c) * .9); c = c * c * c;
    const i = (y * w + x) * 4; d[i] = 90 * c; d[i + 1] = 255 * c; d[i + 2] = 240 * c; d[i + 3] = 255;
  }
  rec.g.putImageData(img, 0, 0);
}

// ---------- bubbles ----------
function spawn(initial) {
  const W = bubbles.width, H = bubbles.height;
  return { x: Math.random() * W, y: initial ? Math.random() * H : H + 10, r: 1.5 + Math.random() * 4, vy: -(12 + Math.random() * 22), w: Math.random() * 6 };
}
function placeBubbles() {
  // behind the panels of the top open menu screen (a full-screen menu or a pause-style one); none during the Bag
  const host = [...document.querySelectorAll('.screen.on')].pop();
  if (!host || reduced.matches || mine(host)) { bubbles?.remove(); return; }
  if (!bubbles) {
    bubbles = document.createElement('canvas'); bubbles.id = 'tgBubbles'; bubbles.setAttribute('aria-hidden', 'true'); bg = bubbles.getContext('2d');
  }
  if (bubbles.parentNode !== host) host.prepend(bubbles);
  const W = Math.round(innerWidth / 2), H = Math.round(innerHeight / 2);   // half resolution is plenty for soft bubbles
  if (bubbles.width !== W || bubbles.height !== H) { bubbles.width = W; bubbles.height = H; parts = []; }
  if (!parts.length) parts = Array.from({ length: Math.round(Math.min(40, W * H / 9000)) }, () => spawn(true));
}
function drawBubbles(dt) {
  if (!bubbles?.isConnected) return;
  const g = bg; g.clearRect(0, 0, bubbles.width, bubbles.height);
  g.strokeStyle = 'rgba(190,250,255,.5)'; g.lineWidth = .8; g.fillStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]; p.w += dt; p.y += p.vy * dt * .5; p.x += Math.sin(p.w * 1.3) * 6 * dt;
    if (p.y < -10) { parts[i] = spawn(false); continue; }
    const r = p.r * .5;
    g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.stroke();
    g.beginPath(); g.arc(p.x - r * .35, p.y - r * .35, r * .28, 0, 7); g.fill();
  }
}

// ---------- the loop ----------
function scan() {
  for (const [p, rec] of panels) {
    if (!visible(p)) { rec.wrap.remove(); panels.delete(p); }
    else if (rec.wrap.parentNode !== p) p.prepend(rec.wrap);   // the panel's content was rebuilt (innerHTML): put the light back
  }
  if (!reduced.matches) for (const p of document.querySelectorAll(PANELS)) if (!panels.has(p) && !mine(p) && visible(p)) addLight(p);
  placeBubbles();
  return panels.size > 0 || !!bubbles?.isConnected;
}
function frame(now) {
  raf = 0;
  const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; acc += dt; scanT += dt;
  if (scanT >= SCAN) { scanT = 0; if (!scan()) return; }
  if (acc >= 1 / FPS) {
    const t = now / 1000;
    for (const [p, rec] of panels) if (sizeLight(p, rec)) drawLight(rec, t);
    drawBubbles(acc); acc = 0;
  }
  raf = requestAnimationFrame(frame);
}

/** Call after a menu screen opens or closes (js/menus.js show/hideAll). Starts or stops the loop. */
export function tideGlassRefresh() {
  if (queued) return; queued = true;
  requestAnimationFrame(() => {
    queued = false;
    if (scan()) { if (!raf) { last = performance.now(); acc = 1; scanT = 0; raf = requestAnimationFrame(frame); } }
    else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  });
}

function ripple(e) {
  if (reduced.matches || e.button > 0) return;
  const b = e.target.closest?.(BUTTONS);
  if (!b || b.disabled || b.matches(NO_RIPPLE)) return;
  const r = b.getBoundingClientRect(), z = zoomOf(b), d = Math.max(r.width, r.height) / z * 2.2, s = document.createElement('span');
  s.className = 'tgRipple'; s.setAttribute('aria-hidden', 'true');
  s.style.cssText = `left:${(e.clientX - r.left) / z}px;top:${(e.clientY - r.top) / z}px;width:${d}px;height:${d}px`;
  b.append(s); setTimeout(() => s.remove(), 650);
}

/** Once at start-up: ripple on press, and watch screens that open outside js/menus.js (Bag, treasure, victory, death). */
export function initTideGlass() {
  document.addEventListener('pointerdown', ripple, true);
  const mo = new globalThis.MutationObserver(tideGlassRefresh);
  for (const el of document.querySelectorAll(WATCH)) mo.observe(el, { attributes: true, attributeFilter: ['class', 'open', 'style', 'hidden'] });
  addEventListener('resize', tideGlassRefresh);
  tideGlassRefresh();
}
