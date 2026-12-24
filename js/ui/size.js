// INTERFACE SIZE: Small, Medium or Large (Settings). One place sets it for the whole game: five numbers on <html>, read by css/uiSize.css
// and, through unit() in js/hud/glassTide.js, by everything drawn in code. Saved per machine. Numbers: js/data/uiSize.js.
//   --fs   the fight screen's share, --bs = the boss bar's        --ws   the share of windows laid out in design units (Bag, conversations)
//   --wz   zoom of windows made in pixels  --mz   zoom of the small map
import { UI_SIZES, UI_SIZE_FIRST, UI_FLOOR, UI_GROW } from '../data/uiSize.js';

const KEY = 'tf_ui_size', root = document.documentElement, listeners = new Set();
let id = UI_SIZE_FIRST;
try { const saved = localStorage.getItem(KEY); if (UI_SIZES[saved]) id = saved; } catch { /* storage may be disabled */ }

export const sizeId = () => id;
export const onSize = f => { listeners.add(f); };
const base = () => Math.min(innerWidth / 1920, innerHeight / 1080);
/** Pixels per design unit (a 1920 x 1080 layout) on the fight screen, and in windows. css/uiSize.css and css/glassTide.css do the same sums. */
export const fightUnit = () => base() * UI_SIZES[id].fight;
export const bossUnit = () => base() * UI_SIZES[id].boss;
export const windowUnit = () => Math.max(base() * UI_SIZES[id].window, Math.min(base(), UI_FLOOR));
/** How much an element is zoomed: mouse positions and getBoundingClientRect are screen pixels, clientWidth and style.left are its own. */
export const zoomOf = el => el.currentCSSZoom || 1;

function apply() {
  const s = UI_SIZES[id], big = Math.min(UI_GROW, Math.max(1, base())), px = share => Math.min(1, share * big).toFixed(3);
  root.dataset.ui = id;
  for (const [k, v] of [['--fs', s.fight], ['--bs', s.boss], ['--ws', s.window], ['--wz', px(s.panel)], ['--mz', px(s.fight)]]) root.style.setProperty(k, v);
}
export function setSize(next) {
  if (!UI_SIZES[next]) return; id = next;
  try { localStorage.setItem(KEY, id); } catch { /* session only */ }
  apply(); for (const f of listeners) f(id);
  dispatchEvent(new Event('resize'));   // everything measured in screen pixels measures again
}
addEventListener('resize', apply); apply();

// The row in Settings
export function initSizeRow() {
  const row = document.getElementById('sizeMode');
  const mark = () => { for (const b of row.children) b.setAttribute('aria-pressed', b.dataset.size === id); };
  row.replaceChildren(...Object.entries(UI_SIZES).map(([key, s]) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.size = key; b.textContent = s.name;
    b.addEventListener('click', () => setSize(key)); return b;
  }));
  onSize(mark); mark();
}
