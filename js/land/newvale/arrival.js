// THE FIRST LOOK over the new Bellwake Vale: one single flight. It begins down at the water beside the pier, goes up the beach, over the meadow and the high shelf, up the last cliff to the castle,
// and there, under the storm, the name appears. Then the picture goes dark for a moment and the hero stands on the pier.
// Only the first time a hero arrives (hero.vale.seen), and any key or click ends it. Test: &arrival on the link plays it every time, &noarrival never.
import { filmPose } from '../film.js';
import { puff } from '../bloom/sounds.js';
import { lettering, wasHere } from '../../zoneTitle/zoneTitle.js';

// one line per moment: [second, x, height, z, which way in degrees (0 = north, + = east), up]. Nothing stands in the way: node tools/land/newvaleflight.mjs
export const FLIGHT = { seconds: 20.6, keys: [[0, 24, 1.9, 226, -4, 8], [2.3, 15, 3.6, 204, -5, 10], [4.3, 5, 15.5, 172, -3, 7], [5.7, 1, 22.6, 140, -1, 7], [7.7, 0, 23.6, 96, 0, 9], [9.3, 0, 30.5, 62, 0, 9], [10.5, 0, 45.6, 34, 0, 10], [12.2, 0, 48.6, -18, 0, 12], [13.2, 0, 52, -46, 0, 15], [14.6, 0, 67, -60, 0, 14], [16, 0, 74.5, -66, 0, 14], [20.6, 0, 78, -73, 0, 13.5]], title: [15, 20.2] };
const DARK = .7, TOTAL = FLIGHT.seconds;
const CSS = `.valeLook{position:fixed;inset:0;z-index:60;cursor:pointer;color:#fffbe9;font-family:Fraunces,Georgia,serif}.valeLook i{position:absolute;left:0;right:0;height:8vh;background:#0b1420;transform:translateY(0);transition:transform 1s cubic-bezier(.6,0,.2,1)}
  .valeLook i:first-child{top:0}.valeLook i:nth-child(2){bottom:0}.valeLook.shut i:first-child{transform:translateY(-100%)}.valeLook.shut i:nth-child(2){transform:translateY(100%)}.valeLook b{position:absolute;inset:0;background:#0b1420;opacity:0;pointer-events:none}
  .valeLook h1{position:absolute;left:0;right:0;bottom:10.5%;margin:0;text-align:center;font-weight:700;font-size:clamp(46px,7.4vw,118px);letter-spacing:.01em;opacity:0;color:#fffdf2;text-shadow:0 2px 0 #a8507a,0 0 34px #ffc0d0,0 6px 26px #3a1f5ab0}.valeLook h1 img{width:min(38vw,620px)!important}`;
const ease = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export function createArrival({ land, env, views, params, strike }) {
  const always = params.has('arrival'), never = params.has('noarrival') || params.has('spot') || params.has('coop'); let t = -1, ui = null, css = null, done = false, gust = 0, out = false; const at = { x: 0, y: 0, z: 0 };
  const seen = () => { const h = env.hero(); return h ? !!h.vale?.seen : true; }, skip = e => { if (t < .4 || out) return; e.preventDefault(); e.stopPropagation(); out = true; t = Math.max(t, TOTAL - DARK); };
  function start() { done = true; t = 0; gust = 0; out = false; css = document.createElement('style'); css.textContent = CSS; ui = document.createElement('div'); ui.className = 'valeLook'; ui.innerHTML = '<i></i><i></i><b></b><h1></h1>'; const h = ui.lastChild; h.textContent = land.name; if (!wasHere()) lettering(h, 'newBellwake'); document.head.append(css); document.body.append(ui); document.documentElement.classList.add('landFilmOn'); for (const e of ['keydown', 'pointerdown']) addEventListener(e, skip, true); views.drive(filmPose(FLIGHT, 0), 0); }
  function end() { if (t < 0) return; t = -1; views.drive(null); for (const e of ['keydown', 'pointerdown']) removeEventListener(e, skip, true); document.documentElement.classList.remove('landFilmOn'); const a = ui, b = css; a.classList.add('shut'); a.style.pointerEvents = 'none'; a.lastChild.style.opacity = 0; a.children[2].style.transition = 'opacity .9s'; a.children[2].style.opacity = 0; setTimeout(() => { a.remove(); b.remove(); }, 1200); ui = css = null; const h = env.hero(); if (h) { (h.vale ??= {}).seen = 1; env.save?.(); } }
  return {
    get playing() { return t >= 0; }, at, start, seek(s) { if (t < 0) start(); t = s; },
    update(dt, clock, p) {
      if (t < 0) { if (!done && !env.st.dead) { if (!never && (always || !seen()) && Math.hypot(p.x - land.start[0], p.z - land.start[1]) < 14) start(); done = true; } return; }
      t += dt; env.st.frozen = Math.max(env.st.frozen || 0, .15); env.st.target = null;
      if (gust < 3 && t > [.3, 9.2, FLIGHT.title[0] - .1][gust]) { if (gust === 2) strike?.(); else puff([{ dur: 4.2, peak: .15, from: 260, to: 1200 }, { dur: 5, peak: .16, from: 900, to: 260 }][gust]); gust++; }          // wind, colder wind, and a lightning that brings the name
      if (t >= TOTAL) return end(); const now = filmPose(FLIGHT, t); at.x = now.x; at.y = now.y; at.z = now.z;
      ui.children[2].style.opacity = Math.max(1 - ease(t, 0, .8), ease(t, TOTAL - DARK, TOTAL - .06)); ui.lastChild.style.opacity = out ? 0 : ease(t, FLIGHT.title[0], FLIGHT.title[0] + 1) * (1 - ease(t, FLIGHT.title[1] - .7, FLIGHT.title[1])); views.drive(now, 0);
    },
    reset() { end(); },
  };
}
