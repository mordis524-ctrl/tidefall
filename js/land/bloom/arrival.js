// THE FIRST LOOK: the first time a hero walks out of the Squeeze, the camera goes ahead of him for a few seconds, out of the dark crack, over the edge of the tall
// dandelions and round to the hill, then it comes back. Once per hero (hero.bloom.seen). Any key or click ends it. Test: &arrival on the link plays it every time.
import { filmPose } from '../film.js';
import { puff } from './sounds.js';
import { lettering, wasHere } from '../../zoneTitle/zoneTitle.js';

const FILM = { seconds: 13.2, back: 3.0, title: [5.6, 10.4], keys: [        // [second, x, height, z, which way in degrees (0 = north, + = east), up]
  [0, -7.6, 17.2, 117, 2, 1], [2.2, -8, 18.4, 107, -10, 3], [4.8, -13, 23, 95, -50, 5], [6.6, -10, 26.5, 90, -38, 5], [9.4, 3, 31, 84, 12, 3], [13.2, 6, 32, 82, 20, 2]] };
const CSS = `.bloomLook{position:fixed;inset:0;z-index:60;cursor:pointer;color:#fffbe9;font-family:Fraunces,Georgia,serif}.bloomLook i{position:absolute;left:0;right:0;height:8vh;background:#0b1420;transform:translateY(0);transition:transform 1s cubic-bezier(.6,0,.2,1)}
  .bloomLook i:first-child{top:0}.bloomLook i:nth-child(2){bottom:0}.bloomLook.shut i:first-child{transform:translateY(-100%)}.bloomLook.shut i:nth-child(2){transform:translateY(100%)}
  .bloomLook h1{position:absolute;left:0;right:0;top:15%;margin:0;text-align:center;font-weight:700;font-size:clamp(46px,7.4vw,118px);letter-spacing:.01em;opacity:0;color:#fffdf2;text-shadow:0 2px 0 #c98a2c,0 0 34px #ffd98a,0 6px 26px #0d3a6cb0}`;
const ease = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export function createArrival({ land, env, views, params, ahead }) {
  const always = params.has('arrival'), never = params.has('noarrival') || params.has('spot') || params.has('gray'); let t = -1, ui = null, css = null, leave = 0, inPass = false, done = false, gust = 0;
  const seen = () => { const h = env.hero(); return h ? (h.bloom ??= {}).seen : true; }, skip = e => { if (t < .5) return; e.preventDefault(); e.stopPropagation(); if (!leave && t < FILM.seconds - FILM.back) { leave = 1; t = FILM.seconds - FILM.back; } };
  function start() { done = true; t = 0; leave = 0; gust = 0; css = document.createElement('style'); css.textContent = CSS; ui = document.createElement('div'); ui.className = 'bloomLook shut'; ui.innerHTML = '<i></i><i></i><h1></h1>'; if (!wasHere()) { ui.lastChild.textContent = land.name; lettering(ui.lastChild, land.id); }          /* the title card has said it a moment ago */ document.head.append(css); document.body.append(ui); requestAnimationFrame(() => ui?.classList.remove('shut')); document.documentElement.classList.add('landFilmOn'); for (const e of ['keydown', 'pointerdown']) addEventListener(e, skip, true); }
  function end() { if (t < 0) return; t = -1; views.drive(null); for (const e of ['keydown', 'pointerdown']) removeEventListener(e, skip, true); document.documentElement.classList.remove('landFilmOn'); const a = ui, b = css; a.classList.add('shut'); a.style.pointerEvents = 'none'; a.lastChild.style.opacity = 0; setTimeout(() => { a.remove(); b.remove(); }, 1200); ui = css = null; const h = env.hero(); if (h) { (h.bloom ??= {}).seen = 1; env.save?.(); } }
  let wide = 0; const LOOK = land.overlooks[0].at;          // on the balcony the game's camera steps back and looks further ahead, so the land below is in the picture
  return {
    frameScale: () => 1 + .30 * wide, lookout: () => (ahead || 3.5) * wide,
    get playing() { return t >= 0; }, start,
    update(dt, clock, p) {
      wide += (Math.max(0, Math.min(1, (11 - Math.hypot(p.x - LOOK[0], p.z - LOOK[1] - 1)) / 5)) - wide) * Math.min(1, dt * 1.6);
      if (t < 0) { if (p.z > 116) inPass = true; if (!never && !done && inPass && p.z < 109 && p.z > 96 && Math.abs(p.x + 8) < 9 && !env.st.dead && (always || !seen())) start(); if (p.z < 90) inPass = false; return; }
      t += dt; env.st.frozen = Math.max(env.st.frozen || 0, .15); env.st.target = null;
      if (gust < 2 && t > [.6, 5.2][gust]) puff([{ dur: 3.4, peak: .20, from: 240, to: 1300 }, { dur: 4, peak: .14, from: 500, to: 1700 }][gust++]);
      if (ui) { ui.lastChild.style.opacity = leave ? 0 : ease(t, FILM.title[0], FILM.title[0] + 1.3) * (1 - ease(t, FILM.title[1] - 1, FILM.title[1])); if (t > FILM.seconds - FILM.back * .6) ui.classList.add('shut'); }
      if (t >= FILM.seconds) return end(); views.drive(filmPose(FILM, t), ease(t, FILM.seconds - FILM.back, FILM.seconds));
    },
    reset() { end(); },
  };
}
