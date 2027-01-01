// WATER MENUS (switch `waterMenus`, docs/WATER_MENUS.md): the title, pause and settings are words on water, no boxes. The water ripples when he moves to a word and splashes when he picks it.
// js/menus.js says which screen is open, js/game/start.js gives it a place in the frame:
//   if (waterMenus.frame(renderer, dt)) skip the world     at the top: true = the water covers everything, the world need not be drawn
//   waterMenus.after(renderer)                             at the very end: the water spreads over the game, or goes back, or two play together and the world goes on
// Drawing: draw.js, shaders.js, floats.js. Choosing and ripples: words.js. Settings on pages: pages.js. Looks: js/data/menuLooks.js, css/menuWater.css.
import { NEW } from '../data/newLooks.js';
import { LOOK, LOOKS } from '../data/menuLooks.js';
import { coop } from '../coop/state.js';
import { coverUntil } from '../ui/loading.js';
import { createDraw } from './draw.js';
import { createFly } from './fly.js';
import { createWords } from './words.js';
import { createPages } from './pages.js';

const SCENE = { none: 0, title: 1, water: 2 }, MINE = ['title', 'pause', 'settings', 'select', 'confirm'];          // `select` and `confirm`: the list of heroes, one step behind the title
const off = { on: false, frame: () => false, after() {}, shown: () => true, screen() {}, back: () => false, warm() {}, ready: () => true };
export const waterMenus = NEW.waterMenus ? create() : off;

function create() {
  const doc = document, root = doc.documentElement, look = LOOKS[LOOK], M = look.move, calmer = matchMedia('(prefers-reduced-motion:reduce)');
  root.classList.add('wm'); for (const id of MINE) doc.getElementById(id).classList.add('wmScreen');
  const draw = createDraw(look), fly = createFly(), pages = createPages(); let zone = null, drops = [], time = 0, a = 0, b = 0, turn = null, screen = null, land = 'title', later = false, grab = false, painted = false, warmed = false, idle = 0, show = 0;
  const S = { over: r => { if (b === 1) fly.draw(r, S.W, S.H, show * (turn ? 0 : 1)); } };
  const size = () => { S.W = innerWidth; S.H = innerHeight; S.L = Math.max(340, Math.min(S.W, S.H)); S.shore = look.title.shore[S.W / S.H > 1.2 ? 0 : 1]; };
  const drop = (x, y, power) => { if (!b) return; drops.push({ x, y, t: time, power }); if (drops.length > 24) drops.shift(); idle = time; };
  const words = createWords({ drop, move: M, mine: MINE, pages }); size();

  // ---------- from one screen to the next ----------
  function go(to, seconds) { if (to === b && !turn) return; if (turn) { a = b; turn = null; } a = b; b = to; if (a === b) return; const p = words.pressed() || [S.W / 2, S.H * .52]; turn = { x: p[0], y: p[1], t: 0, s: seconds }; if (!painted && warmed === false && b === 1) turn = null; show = 0; if (!b) drops = []; }
  const api = {
    on: true, drop, words, get state() { return { a, b, turn, screen, land, drops: drops.length, painted, warmed }; }, draw,
    /** js/menus.js: screen = its id or null (back in the game), front = before a game, zone = where he stands */
    screen(id, front, where) {
      const mine = MINE.includes(id) || front; const to = !mine ? 0 : id === 'title' ? 1 : 2; zone = where || zone; screen = id; root.classList.toggle('wmFront', !!front);
      if (to) { land = front ? 'title' : zone; grab = !front && !look.lands[land]?.picture && !b; draw.want(land, front); if (front && !draw.ready(land, true)) { painted = false; coverUntil(api.shown); } }
      doc.body.classList.toggle('wmOn', !!to); go(to, to ? M.change : M.close); words.open(MINE.includes(id) ? doc.getElementById(id) : null); if (to === 2) draw.scatter(() => words.box(), S); idle = time + .6;
    },
    back: () => screen === 'settings' && pages.back(),
    /** nothing of the menu is missing on the picture */
    shown: () => !b || painted,
    /** the land's picture on the card and every program built, behind the loading screen */
    warm(renderer, where) { if (where) zone = where; const l = b ? land : zone || 'title', front = b && land === 'title'; draw.want(l, front); if (!draw.ready(l, front)) return false; size(); fill(0); draw.warm(renderer, S); return warmed = true; },
    ready: () => warmed,
    frame(renderer, dt) {
      later = false; if (!b && !turn) return false; time += dt; size();
      if (!warmed || !draw.ready(land, land === 'title')) { if (!api.warm(renderer, zone)) return land === 'title'; }
      if (turn) { turn.t += dt; if (turn.t >= turn.s) { turn = null; if (!b) { drops = []; draw.freePictures(Object.values(look.lands).map(l => l.picture)); return false; } } }
      show = Math.min(1, show + (turn ? 0 : dt * 2)); drops = drops.filter(d => time - d.t < 5);
      if (!calmer.matches && b && time - idle > M.calmEvery) { const at = words.at(); if (at) drop(at[0], at[1], M.calm); idle = time; }
      fill(dt); draw.step(dt, S); fly.step(calmer.matches ? 0 : dt);
      const live = screen === 'settings' && land !== 'title' && (pages.page === 'controls' || pages.page === 'keys');          // these two pages watch the controller in the game's own frame
      if (turn && (!a || !b) || coop.on && land !== 'title' || grab || live) { later = true; return false; }
      draw.draw(renderer, S); painted = true; return true;
    },
    after(renderer) { if (!later) return; later = false; if (grab) { grab = false; draw.grab(renderer); } draw.draw(renderer, S); painted = true; },
  };
  function fill() {
    const far = Math.hypot(S.W, S.H) * 1.3, k = turn ? turn.t / turn.s : 1; S.time = time; S.a = a; S.b = b; S.drops = drops; S.land = land; S.calm = calmer.matches; S.box = words.box(); S.show = show; S.kind = b === 1 ? look.title.floats : b ? look.lands[land]?.floats : null;
    S.turn = turn ? [turn.x, turn.y, far * (1 - (1 - k) ** 1.7), 1] : [0, 0, 0, 0]; S.shade = screen === 'settings' ? .8 : .5;
  }
  globalThis.tfWater = api;          // for automated checks
  return api;
}
