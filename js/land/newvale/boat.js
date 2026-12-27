// THE NEW BELLWAKE VALE, the hero's own boat beside the pier (switch `playerBoat`, off). A TEST PLACE: one walks on it, and at its wheel a window changes every piece.
// Where it lies and where one stands: js/data/land/newvale/boat.js. What it is made of: js/packs/playerBoat.js, names and numbers: js/data/playerBoat.js.
import { up as coverUp } from '../../ui/loading.js';
import { loadOwnBoat } from '../../packs/playerBoat.js';
import { FIRST, PAINTS, PARTS, SOCKETS, clean } from '../../data/playerBoat.js';
import { AT, CABIN, PLANK, SIDE, boatWalls } from '../../data/land/newvale/boat.js';

const KEEP = 'tidefall.ownBoat.test', W = { use: 'Change your boat', title: 'Your boat', size: 'Size', sizes: ['First boat', 'Longer'], sail: 'Sail is', sails: ['Open', 'Rolled up'], plank: 'Plank is', planks: ['Out', 'Pulled in'], paint: 'Colors', all: ['All first pieces', 'All upgrades'], done: 'Done' };
const CSS = `#ownBoat{position:fixed;inset:0 auto 0 18px;margin:auto 0;width:min(430px,calc(100vw - 24px));max-height:calc(100dvh - 24px);height:max-content;overflow:auto;box-sizing:border-box;z-index:60;border:2px solid var(--tg-btn-edge,#6fc7c9);border-radius:20px;background:#06182ce8;color:#f4fffd;padding:16px 18px;font:700 17px/1.25 Nunito,system-ui,sans-serif}
#ownBoat h2{margin:0 0 8px;text-align:center;font-size:24px}#ownBoat .r{display:grid;grid-template-columns:104px 1fr;gap:10px;align-items:center;margin:7px 0}#ownBoat .c{display:flex;gap:8px}
#ownBoat button{flex:1;min-height:42px;padding:6px 8px;border-radius:12px;border:2px solid #4d8f9c;background:#0d2f45;color:inherit;font:inherit;cursor:pointer}#ownBoat button:hover{background:#17465f}#ownBoat button[aria-pressed=true]{background:#e2b04a;border-color:#ffe09a;color:#1d1405}
#ownBoat button:focus-visible{outline:3px solid #fff;outline-offset:2px}#ownBoat .e{margin-top:12px}`;
export function createOwnBoat({ root, H, clock, player, lift }) {
  let boat = null, left = 1, state = clean(FIRST), box = null; try { state = clean(JSON.parse(localStorage.getItem(KEEP)) || FIRST); } catch { /* nothing kept */ } state.plank = true;
  const walls = () => H.block('ownBoat', boatWalls(state)), P = player.position; walls();
  function lay() { const o = boat.parts.plank; if (!o) return; const { x0, x1, y0, y1 } = PLANK; o.position.set((x0 + x1) / 2 - AT[0], (y0 + y1) / 2, SOCKETS.plank.at[2]); o.rotation.z = Math.atan2(y1 - y0, x1 - x0); o.scale.x = Math.hypot(x1 - x0, y1 - y0) / 3 + .04; }
  loadOwnBoat().then(B => { boat = B.make(state, { side: SIDE }); boat.position.set(AT[0], 0, AT[1]); lay(); root.add(boat); }).catch(e => console.warn('own boat:', e.message)).finally(() => { left--; });
  // Somebody who stood where a longer bow, a mast or a rail is now steps to the nearest free place on deck
  function free() { if (Math.abs(P.x - AT[0]) > 3.8 || Math.abs(P.z - AT[1]) > 18 || H.clearAt(P.x, P.z) >= .05) return; let best = null, least = 1e9; for (let x = -2.3; x <= 2.3; x += .2) for (let z = -8; z < 14; z += .2) { const X = AT[0] + x, Z = AT[1] + z, d = Math.hypot(X - P.x, Z - P.z); if (d < least && H.clearAt(X, Z) > .1) { least = d; best = [X, Z]; } } if (best) { P.x = best[0]; P.z = best[1]; } }
  // is the cabin, or the mast, between the camera and him? (true heights; the line to his chest against its box)
  const seen = { cabin: 1, mast: 1 }, boxOf = what => { if (what === 'cabin') return CABIN; const z = boat.parts.mast.position.z; return [[-.65, 1.2, z - .65], [.65, 14, z + .65]]; };
  function covered(cam, [lo, hi]) {
    const a = [cam.position.x - AT[0], cam.position.y + lift.base, cam.position.z - AT[1]], b = [P.x - AT[0], (lift.air ?? lift.heroY) + 1.3, P.z - AT[1]]; let from = 0, to = 1;
    for (let i = 0; i < 3; i++) { const d = b[i] - a[i]; if (Math.abs(d) < 1e-6) { if (a[i] < lo[i] || a[i] > hi[i]) return false; continue; } const u = (lo[i] - a[i]) / d, v = (hi[i] - a[i]) / d; from = Math.max(from, Math.min(u, v)); to = Math.min(to, Math.max(u, v)); } return from < to;
  }
  function change(c) { state = clean({ ...state, ...c }); if (boat) { boat.set(state); lay(); } walls(); free(); try { localStorage.setItem(KEEP, JSON.stringify(state)); } catch { /* then it isn't kept */ } mark(); }
  const rows = () => [[W.size, W.sizes.map((n, i) => [n, { long: !!i }])], ...Object.entries(PARTS).map(([k, p]) => [p.name, p.looks.map((n, i) => [n, { [k]: i + 1 }])]), [W.sail, W.sails.map((n, i) => [n, { open: !i }])], [W.plank, W.planks.map((n, i) => [n, { plank: !i }])], [W.paint, Object.entries(PAINTS).map(([k, p]) => [p.name, { paint: k }])]];
  let marks = []; const mark = () => { for (const [b, c] of marks) b.setAttribute('aria-pressed', Object.entries(c).every(([k, v]) => state[k] === v)); };
  function open() {
    if (!box) {
      const style = document.createElement('style'); style.textContent = CSS; document.head.append(style); box = document.createElement('dialog'); box.id = 'ownBoat'; box.setAttribute('aria-label', W.title); const h = document.createElement('h2'); h.textContent = W.title; box.append(h);
      const button = (text, run) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', run); return b; };
      for (const [name, looks] of rows()) { const r = document.createElement('div'), l = document.createElement('span'), c = document.createElement('div'); r.className = 'r'; c.className = 'c'; l.textContent = name; for (const [n, what] of looks) { const b = button(n, () => change(what)); marks.push([b, what]); c.append(b); } r.append(l, c); box.append(r); }
      const all = document.createElement('div'); all.className = 'c e'; W.all.forEach((n, i) => all.append(button(n, () => change(Object.fromEntries(Object.keys(PARTS).map(k => [k, i + 1])))))); const end = document.createElement('div'); end.className = 'c e'; const done = button(W.done, shut); done.className = 'close'; end.append(done); box.append(all, end);
      box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); shut(); } e.stopPropagation(); }); document.body.append(box);
    }
    mark(); if (!box.open) box.show(); box.querySelector('button')?.focus();
  }
  function shut() { box?.close(); }
  return {
    ready: () => !left, get boat() { return boat; }, get state() { return state; }, change, open, shut,
    *things() { if (boat) { const [, , z] = SOCKETS.wheel.at; yield { x: AT[0], z: AT[1] + z, up: 1.9, far: 2.4, text: W.use, run: open }; } },
    frame(cam, dt) { if (!boat) return; boat.frame(clock.value); for (const k in seen) { const want = coverUp() ? .98/* the see-through paint gets ready behind the loading screen */ : covered(cam, boxOf(k)) ? .1 : 1; if (seen[k] !== want) { seen[k] += (want - seen[k]) * (1 - Math.exp(-dt * 12)); if (Math.abs(seen[k] - want) < .01) seen[k] = want; } boat.see(k, seen[k]); } }, reset() { box?.close(); },
  };
}
