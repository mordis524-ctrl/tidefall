// THE FIRST LOOK over the new Bellwake Vale: four short pictures (the high fall, the mill, the Keep from the sea, the whole land with its name), then the camera comes down to the hero on the pier.
// Only the first time a hero arrives (hero.vale.seen), and any key or click ends it. Test: &arrival on the link plays it every time, &noarrival never. The lettering is the old title card's.
import { filmPose } from '../film.js';
import { puff } from '../bloom/sounds.js';
import { lettering, wasHere } from '../../zoneTitle/zoneTitle.js';

// one line per moment: [second, x, height, z, which way in degrees (0 = north, + = east), up]. A new picture starts with a cut
export const SHOTS = [
  { seconds: 3.7, keys: [[0, -52, 50, -52, -38, 7], [3.7, -60, 56, -62, -37, 5]] },
  { seconds: 3.6, keys: [[0, -22, 43, 106, -52, -9], [3.6, -33, 38, 98, -56, -6]] },
  { seconds: 3.7, keys: [[0, -268, 15, -190, 114, 9], [3.7, -254, 27, -204, 128, 6]] },
  { seconds: 7.6, keys: [[0, 118, 74, 322, -20, -4], [3.4, 78, 52, 292, -13, -1], [7.6, 33, 9, 229, -8, 5]], title: [.7, 5.0] },
];
const BACK = 2.8, TOTAL = SHOTS.reduce((s, q) => s + q.seconds, 0), LAST = TOTAL - SHOTS.at(-1).seconds;
const CSS = `.valeLook{position:fixed;inset:0;z-index:60;cursor:pointer;color:#fffbe9;font-family:Fraunces,Georgia,serif}.valeLook i{position:absolute;left:0;right:0;height:8vh;background:#0b1420;transform:translateY(0);transition:transform 1s cubic-bezier(.6,0,.2,1)}
  .valeLook i:first-child{top:0}.valeLook i:nth-child(2){bottom:0}.valeLook.shut i:first-child{transform:translateY(-100%)}.valeLook.shut i:nth-child(2){transform:translateY(100%)}.valeLook b{position:absolute;inset:0;background:#0b1420;opacity:0;pointer-events:none}
  .valeLook h1{position:absolute;left:0;right:0;top:13%;margin:0;text-align:center;font-weight:700;font-size:clamp(46px,7.4vw,118px);letter-spacing:.01em;opacity:0;color:#fffdf2;text-shadow:0 2px 0 #a8507a,0 0 34px #ffc0d0,0 6px 26px #3a1f5ab0}`;
const ease = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export function createArrival({ land, env, views, params }) {
  const always = params.has('arrival'), never = params.has('noarrival') || params.has('spot') || params.has('coop'); let t = -1, ui = null, css = null, done = false, gust = 0, out = false;
  const seen = () => { const h = env.hero(); return h ? !!h.vale?.seen : true; }, skip = e => { if (t < .4 || out) return; e.preventDefault(); e.stopPropagation(); out = true; t = Math.max(t, TOTAL - 1.1); };
  function start() { done = true; t = 0; gust = 0; out = false; css = document.createElement('style'); css.textContent = CSS; ui = document.createElement('div'); ui.className = 'valeLook'; ui.innerHTML = '<i></i><i></i><b></b><h1></h1>'; const h = ui.lastChild; h.textContent = land.name; if (!wasHere()) lettering(h, 'bellwake'); document.head.append(css); document.body.append(ui); document.documentElement.classList.add('landFilmOn'); for (const e of ['keydown', 'pointerdown']) addEventListener(e, skip, true); views.drive(filmPose(SHOTS[0], 0), 0); }
  function end() { if (t < 0) return; t = -1; views.drive(null); for (const e of ['keydown', 'pointerdown']) removeEventListener(e, skip, true); document.documentElement.classList.remove('landFilmOn'); const a = ui, b = css; a.classList.add('shut'); a.style.pointerEvents = 'none'; a.lastChild.style.opacity = 0; setTimeout(() => { a.remove(); b.remove(); }, 1200); ui = css = null; const h = env.hero(); if (h) { (h.vale ??= {}).seen = 1; env.save?.(); } }
  return {
    get playing() { return t >= 0; }, start, seek(s) { if (t < 0) start(); t = s; },
    update(dt, clock, p) {
      if (t < 0) { if (!done && !env.st.dead) { if (!never && (always || !seen()) && Math.hypot(p.x - land.start[0], p.z - land.start[1]) < 14) start(); done = true; } return; }
      t += dt; env.st.frozen = Math.max(env.st.frozen || 0, .15); env.st.invuln = Math.max(env.st.invuln || 0, .5); env.st.target = null;
      if (gust < 2 && t > [.3, LAST + .2][gust]) puff([{ dur: 3.6, peak: .16, from: 260, to: 1200 }, { dur: 4.4, peak: .16, from: 420, to: 1700 }][gust++]);
      if (t >= TOTAL) return end();
      let s = t, i = 0; while (i < SHOTS.length - 1 && s > SHOTS[i].seconds) s -= SHOTS[i++].seconds; const q = SHOTS[i], cut = q === SHOTS.at(-1) ? 0 : ease(s, q.seconds - .22, q.seconds), into = i ? 1 - ease(s, 0, .28) : 1 - ease(s, 0, .7);
      ui.children[2].style.opacity = out ? 0 : Math.max(cut, into) * .9; ui.lastChild.style.opacity = q.title && !out ? ease(s, q.title[0], q.title[0] + 1.1) * (1 - ease(s, q.title[1] - .9, q.title[1])) : 0; if (t > TOTAL - BACK * .6) ui.classList.add('shut');
      views.drive(filmPose(q, s), out ? ease(t, TOTAL - 1.1, TOTAL) : ease(t, TOTAL - BACK, TOTAL));
    },
    reset() { end(); },
  };
}
