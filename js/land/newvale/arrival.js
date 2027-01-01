// THE FIRST LOOK over Halfstorm (newBellwake). TOUR is the opening, FLIGHT the old one: from the water beside the pier up the beach, over the meadow and the high shelf, up the last cliff to the castle,
// and there, under the storm, the name appears. Then the picture goes dark for a moment and the hero stands on the pier.
// Only the first time a hero arrives (hero.vale.seen), and any key or click ends it. Test: &arrival on the link plays it every time, &noarrival never.
import * as THREE from 'three';
import { makeButterfly } from '../../fx/butterflyLook.js';
import { NEW } from '../../data/newLooks.js';
import { filmPose } from '../film.js';
import { puff } from '../bloom/sounds.js';
import { lettering, wasHere } from '../../zoneTitle/zoneTitle.js';

// one line per moment: [second, x, height, z, which way in degrees (0 = north, + = east), up]. Nothing stands in the way: node tools/land/newvaleflight.mjs
export const FLIGHT = { seconds: 20.6, keys: [[0, 24, 1.9, 226, -4, 8], [2.3, 15, 3.6, 204, -5, 10], [4.3, 5, 15.5, 172, -3, 7], [5.7, 1, 22.6, 140, -1, 7], [7.7, 0, 23.6, 96, 0, 9], [9.3, 0, 30.5, 62, 0, 9], [10.5, 0, 45.6, 34, 0, 10], [12.2, 0, 48.6, -18, 0, 12], [13.2, 0, 52, -46, 0, 15], [14.6, 0, 67, -60, 0, 14], [16, 0, 74.5, -66, 0, 14], [20.6, 0, 78, -73, 0, 13.5]], title: [15, 20.2], gusts: [.3, 9.2], strike: 14.9 };
// THE OPENING (the owner, Dec 26, 11:13 pm): the blue butterfly comes out from under the storm and leads down into the bloom: forest, mill and falls, meadow, the beach. It lands on the pier, where the hero starts,
// and the picture ends looking down the beach to the village. His rules: never fly up to the castle (it stays shut, people would think that is where to go), and give nothing away: the Drowned Keep, the grotto
// and Mistralune's clearing are not in the picture. Look at it: node tools/open/newvalefilm.mjs. The old flight up to the castle: &arrival=old
export const TOUR = { seconds: 27, butterfly: true, high: true, keys: [[0,42,80,124,7,2],[3.2,45,76,104,9,1],[5.6,60,71,60,62,-9],[7.6,82,64,30,122,-15],[9.8,78,52,56,196,-12],[12,40,42,68,254,-7],[15,-12,41,72,261,-7],[17.2,-26,36,92,222,-10],[19.4,-6,23,136,160,-8],[21.4,18,13,176,162,-7],[23,28,8.4,202,200,-4],[24.6,32,6,219,268,-3],[27,32.4,5.5,221.2,281,-3]], title: [10.6, 16.6], gusts: [4.2, 17.4], strike: 1.5 };
const DARK = .7;
const CSS = `.valeLook{position:fixed;inset:0;z-index:60;cursor:pointer;color:#fffbe9;font-family:Fraunces,Georgia,serif}.valeLook i{position:absolute;left:0;right:0;height:8vh;background:#0b1420;transform:translateY(0);transition:transform 1s cubic-bezier(.6,0,.2,1)}
  .valeLook i:first-child{top:0}.valeLook i:nth-child(2){bottom:0}.valeLook.shut i:first-child{transform:translateY(-100%)}.valeLook.shut i:nth-child(2){transform:translateY(100%)}.valeLook b{position:absolute;inset:0;background:#0b1420;opacity:0;pointer-events:none}
  .valeLook h1{position:absolute;left:0;right:0;bottom:10.5%;margin:0;text-align:center;font-weight:700;font-size:clamp(46px,7.4vw,118px);letter-spacing:.01em;opacity:0;color:#fffdf2;text-shadow:0 2px 0 #a8507a,0 0 34px #ffc0d0,0 6px 26px #3a1f5ab0}.valeLook.high h1{bottom:auto;top:12%}.valeLook h1 img{width:min(54vw,980px)!important}`;
const ease = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export function createArrival({ land, env, views, params, strike, root }) {
  const F = params.get('arrival') === 'old' ? FLIGHT : TOUR, TOTAL = F.seconds, guide = F.butterfly && !NEW.dayThree /* DAYTHREE: he has flown away the day before */ ? makeButterfly({ size: 1.15, glow: .5 }) : null, always = params.has('arrival'), never = params.has('noarrival') || params.has('spot') || params.has('coop'); let t = -1, ui = null, css = null, done = false, gust = 0, struck = false, out = false; const at = { x: 0, y: 0, z: 0 };
  const seen = () => { const h = env.hero(); return h ? !!h.vale?.seen : true; }, skip = e => { if (t < .4 || out) return; e.preventDefault(); e.stopPropagation(); out = true; t = Math.max(t, TOTAL - DARK); };
  function start() { done = true; t = 0; gust = 0; struck = out = false; css = document.createElement('style'); css.textContent = CSS; ui = document.createElement('div'); ui.className = 'valeLook' + (F.high ? ' high' : ''); ui.innerHTML = '<i></i><i></i><b></b><h1></h1>'; const h = ui.lastChild; h.textContent = land.name; if (!wasHere()) lettering(h, 'newBellwake'); document.head.append(css); document.body.append(ui); document.documentElement.classList.add('landFilmOn'); for (const e of ['keydown', 'pointerdown']) addEventListener(e, skip, true); views.drive(filmPose(F, 0), 0); }
  function end() { if (t < 0) return; t = -1; env.player.visible = true; if (guide) guide.root.visible = false; views.drive(null); for (const e of ['keydown', 'pointerdown']) removeEventListener(e, skip, true); document.documentElement.classList.remove('landFilmOn'); const a = ui, b = css; a.classList.add('shut'); a.style.pointerEvents = 'none'; a.lastChild.style.opacity = 0; a.children[2].style.transition = 'opacity .9s'; a.children[2].style.opacity = 0; setTimeout(() => { a.remove(); b.remove(); }, 1200); ui = css = null; const h = env.hero(); if (h) { (h.vale ??= {}).seen = 1; env.save?.(); } }
  if (guide) { guide.root.position.set(30, -60, 214); guide.root.name = 'nv:guide'; root.add(guide.root); }          // under the pier until it is needed, so everything about it is ready before the game starts
  // the butterfly: a small light under the storm that comes up to the camera, stays in front of it, wandering a little, and at the end sits down on the pier
  const spot = new THREE.Vector3(), PERCH = [26.6, 4.62, 220];
  function lead(dt, c) {
    const RAD = Math.PI / 180, sy = Math.sin(c.yaw * RAD), cy = Math.cos(c.yaw * RAD), up = Math.tan(c.up * RAD), away = 8.5 + 90 * (1 - ease(t, .2, 3.4)), side = 1.5 * Math.sin(t * .83) + .7 * Math.sin(t * 2.1 + 1), high = -.9 + .55 * Math.sin(t * 1.27) + .28 * Math.sin(t * 3.4);
    spot.set(c.x + sy * away + cy * side, c.y + up * away + high, c.z - cy * away + sy * side); const k = ease(t, TOTAL - 5.2, TOTAL - 2.4); spot.set(spot.x + (PERCH[0] - spot.x) * k, spot.y + (PERCH[1] - spot.y) * k + Math.sin(k * 3.14) * .8, spot.z + (PERCH[2] - spot.z) * k);
    const r = guide.root, come = 1 - ease(t, 2, 3.6), drift = Math.cos(t * .83) * 22 + Math.cos(t * 2.1 + 1) * 20; r.position.copy(spot); r.visible = true; r.rotation.set((8 + 14 * Math.cos(t * 1.27) * (1 - k)) * RAD, -(c.yaw + 180 * come + drift * (1 - k) + 55 * k) * RAD, -drift * .5 * RAD * (1 - k), 'YXZ'); guide.update(dt, k < 1 ? { flap: 5.5, open: .35 } : { flap: .5, open: .5 });
  }
  return {
    get playing() { return t >= 0; }, get time() { return t; }, at, start, seek(s) { if (t < 0) start(); t = s; },
    update(dt, clock, p) {
      if (t < 0) { if (!done && !env.st.dead) { if (!never && (always || !seen()) && Math.hypot(p.x - land.start[0], p.z - land.start[1]) < 14) start(); done = true; } return; }
      t += dt; env.player.visible = false;          // the hero is never shown in a film (the owner, Dec 24)
      env.st.frozen = Math.max(env.st.frozen || 0, .15); env.st.target = null;
      if (gust < 2 && t > F.gusts[gust]) { puff([{ dur: 4.2, peak: .15, from: 260, to: 1200 }, { dur: 5, peak: .16, from: 900, to: 260 }][gust]); gust++; } if (!struck && t > F.strike) { struck = true; strike?.(); }          // two gusts of wind and one lightning over the castle
      if (t >= TOTAL) return end(); const now = filmPose(F, t); if (guide) lead(dt, now); at.x = now.x; at.y = now.y; at.z = now.z;
      ui.children[2].style.opacity = Math.max(1 - ease(t, 0, .8), ease(t, TOTAL - DARK, TOTAL - .06)); ui.lastChild.style.opacity = out ? 0 : ease(t, F.title[0], F.title[0] + 1) * (1 - ease(t, F.title[1] - .7, F.title[1])); views.drive(now, 0);
    },
    reset() { end(); },
  };
}
