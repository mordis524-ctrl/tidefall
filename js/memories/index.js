// MEMORIES TO FIND (switch `memories`, docs/MEMORIES.md). js/game/start.js makes it as G.memories right after Nell, in a place that has some (js/data/memories.js). Needs the camera behind the hero.
//   rules.js  found or not (pure)     drop.js  how one looks     popup.js  the first one explained     css/memories.css  the words on the screen
import * as THREE from 'three';
import { DROP, FOLLOW, TIMES as T, WORDS } from '../data/memories.js';
import { DONE } from '../data/nellCall.js';
import { memorySfx } from '../audio/memorySounds.js';
import { frameTime } from '../graphics/frameTime.js';
import { up as coverUp } from '../ui/loading.js';
import { bookOf, find, here, isFound } from './rules.js';
import { createDrop } from './drop.js';
import { openMemoryPopup } from './popup.js';

const soft = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }, GOLD = new THREE.Color(2.2, 1.35, .5);
export function createMemories(O, { land, run, saveNow, openSouls, test = false }) {
  const { G, st, P, game } = O, { sfx } = game, L = run.layout, root = new THREE.Group(); root.name = 'memories'; root.userData.tfLand = true; O.scene.add(root);          // true heights: js/land/lift.js leaves it alone
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/memories.css', import.meta.url).href; document.head.append(css);
  const words = document.createElement('div'); words.className = 'meFound'; words.hidden = true; words.innerHTML = '<b></b><span></span>'; document.body.append(words);
  const all = here(land).map(m => { const r = L.by[m.room], d = createDrop(root); d.look = m.look; return { ...m, r, d, floor: r.def.y || 0, x: r.c[0] + m.at[0], z: r.c[1] + m.at[1], y: 0, state: 'off', t: 0, hum: 0, live: false }; });
  let last = frameTime.now, t = 0, wordsT = 0, teach = -1, pop = null, hero = null, warm = 0;
  const done = m => run.director.info().S?.st[m.r.i] === 'cleared', now = m => run.director.info().S?.st[m.r.i] === 'active', heroY = () => O.lift.heroY;
  const go = (m, state) => { m.state = state; m.t = 0; };
  function take(m) {
    if (!find(G.hero, m.id)) return; saveNow();          // his from the first moment on, whatever happens during the picture
    go(m, 'open'); memorySfx('open'); G.pad?.rumble?.({ strong: .15, weak: .4, ms: 500 });
  }
  function landed(m) {
    go(m, 'gone'); memorySfx('take'); game.burst(P.x, 1.2, P.z, GOLD, 26); game.ringFx(P.x, P.z, .4, 3.4, GOLD, .8); G.pad?.rumble?.({ strong: .5, weak: .5, ms: 220 });
    words.querySelector('b').textContent = WORDS.found; words.querySelector('span').textContent = WORDS.have(G.hero.soulBoard.memories); words.hidden = false; words.classList.remove('on'); void words.offsetWidth; words.classList.add('on'); wordsT = T.words; if (!bookOf(G.hero).told) teach = T.pop;
  }
  function update(dt) {
    t += dt; if (!G.hero) return;
    if (hero !== G.hero) { hero = G.hero; for (const m of all) go(m, isFound(hero, m.id) ? 'gone' : 'off'); if (test && !hero.soulBoard?.joined.length) ((hero.story ??= {}).done ??= {})[DONE] = 1; }          // ?memoryTest: only Nell, no memories yet
    if (wordsT > 0 && (wordsT -= dt) <= 0) words.hidden = true;
    for (const m of all) {
      if (m.state === 'gone') continue; m.t += dt; const b = G.boss;
      if (m.state === 'off') {
        if (now(m)) { m.live = true; if (m.boss && b && !b.dead && !b.gone && Number.isFinite(b.g.position.x)) { m.x = b.g.position.x; m.z = b.g.position.z; } m.t = 0; }          // where he stood last is where he falls
        else if (!done(m)) { m.live = false; m.t = 0; } else if (game.bossScene.active || !O.playing) m.t = 0;
        else if (!m.live) go(m, 'hangs');          // he came back into the Keep: it has been waiting
        else if (m.t > T.wait) { if (m.boss) { const c = m.r.c, dx = m.x - c[0], dz = m.z - c[1], far = Math.hypot(dx, dz), most = m.r.def.r[0] - 5; if (far > most) { m.x = c[0] + dx / far * most; m.z = c[1] + dz / far * most; } } go(m, 'rises'); memorySfx('rise'); }
        continue;
      }
      if (m.state === 'rises' && m.t >= T.rise) go(m, 'hangs');
      const flat = Math.hypot(P.x - m.x, P.z - m.z), level = Math.abs(heroY() - m.floor) < 2.6;
      if (m.state === 'hangs') {
        if (m.boss && O.playing && (flat > FOLLOW.from || !level)) { go(m, 'follows'); m.y = m.floor + DROP.high; continue; }
        if (level && flat < DROP.hear && (m.hum -= dt) <= 0) { m.hum = DROP.every; memorySfx('near'); }
        if (level && flat < DROP.reach && O.playing && !game.bossScene.active) take(m);
      } else if (m.state === 'follows') {          // he went on without it
        const ty = heroY() + 1.3, d = Math.hypot(P.x - m.x, ty - m.y, P.z - m.z), s = Math.min(1, dt * FOLLOW.speed * (1 + m.t) / Math.max(.01, d)); m.x += (P.x - m.x) * s; m.y += (ty - m.y) * s; m.z += (P.z - m.z) * s; if (d < 1.1 && find(G.hero, m.id)) { saveNow(); landed(m); }
      } else if (m.state === 'open' && m.t >= T.open) { go(m, 'flies'); m.y = m.floor + DROP.high + 1.55; m.from = [m.x, m.y, m.z]; }
      else if (m.state === 'flies') { const k = soft(m.t / T.fly), to = [P.x, heroY() + 1.25, P.z]; m.x = m.from[0] + (to[0] - m.from[0]) * k; m.y = m.from[1] + (to[1] - m.from[1]) * k; m.z = m.from[2] + (to[2] - m.from[2]) * k; if (m.t >= T.fly) landed(m); }
    }
    // the first one explained, as soon as nobody is after him
    if (teach >= 0 && (teach -= dt) < 0) { if (O.playing && !O.near && !O.jump.air && !game.bossScene.active && !document.querySelector('dialog[open],#inv.open') && !G.nell?.joining && !G.nell?.popup) { bookOf(G.hero).told = true; saveNow(); words.hidden = true; pop = openMemoryPopup({ G, st, sfx, souls: openSouls, done: () => { pop = null; } }); } else teach = .2; }
  }
  // every picture, after the camera is settled
  function frame(cam) {
    const n = frameTime.now, dt = Math.min(.1, (n - last) / 1000); last = n;
    if (coverUp() || warm < 2) { if (!coverUp()) warm++; for (const m of all) { m.d.a = .02; m.d.at(P.x, -80, P.z); m.d.step(0, cam); } return; }          // SPEED: painted once behind the loading screen, far under everything
    for (const m of all) {
      const d = m.d, sees = Math.abs(heroY() - m.floor) < 9 && Math.hypot(P.x - m.x, P.z - m.z) < DROP.seen; d.open = d.spark = 0; d.size = DROP.size; d.a = 0; let y = m.floor + DROP.high + Math.sin(t * 1.3) * .07;
      if (m.state === 'hangs' && sees) d.a = 1; else if (m.state === 'rises') { const k = soft(m.t / T.rise); d.a = soft(m.t / .5); d.spark = 1 - soft((m.t - .7) / .9); y = m.floor + .5 + (DROP.high - .5) * k; d.size = DROP.size * (.5 + .5 * k); }
      else if (m.state === 'open') { const k = Math.min(1, m.t / T.open); d.a = 1; d.open = soft(k / .55) * .78 + .22 * soft((k - .75) / .25); d.size = DROP.size * (1 + .55 * soft(k * 1.6)); d.spark = soft((k - .78) / .22); y += 1.55 * soft(k * 1.9); }
      else if (m.state === 'flies' || m.state === 'follows') { d.a = 1; d.spark = 1; d.size = DROP.size * (m.state === 'flies' ? 1.3 - .8 * m.t / T.fly : .8); y = m.y; }
      d.at(m.x, y - O.base, m.z); d.step(dt, cam);
    }
  }
  const part = { update, reset() {}, warm() { return []; } }; O.vale.parts.push(part);
  const api = { all, frame, get popup() { return pop; }, words }; globalThis.tfMemories = api; return api;          // for automated checks
}
