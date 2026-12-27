// GLASS TIDE: the hero's part of the screen: health as living water, experience as dew, the level pearl, name, gold, and the
// seconds on a resting ability. The buttons themselves are the old ones (same ids and clicks), only dressed by css/glassTide.css.
import { HERO_BAR } from '../data/glassTide.js';
import { icon } from '../ui/icons.js';
import { tube, glassBack, glassFront, water } from './water.js';
import { surface, pace, still, put, el, unit } from './glassTide.js';

const $ = id => document.getElementById(id);
export function createHeroBar() {
  let B = HERO_BAR, T = tube(B.tube), life = surface(B.w, B.h, 'gtLife'), dew = surface(B.w, B.h, 'gtDew'); const box = $('bottom'), ready = pace();
  const hp = el('div', 'gtHp', '<b></b><span></span>'), pearl = el('div', 'gtPearl', '<b></b>'), name = el('div', 'gtName'), gold = el('div', 'gtGold', icon('coin') + '<b></b>');
  box.append(dew.canvas, life.canvas, hp, pearl, name, gold);
  $('bagBtn').innerHTML = icon('chest') + '<kbd>I</kbd>'; $('bagBtn').title = 'Bag (I)'; $('bagBtn').setAttribute('aria-label', 'Bag');
  const rest = {}; for (const k of ['Q', 'W', 'E', 'R', 'S', 'P']) { const b = $('a' + k), n = el('b', 'gtSec'); b.append(n); rest[k] = { b, n, on: false }; }
  let shown = null, lag = 1, hurt = 0, last = 0, t = 0, beads = '';
  function drawDew(share) {
    const D = B.beads, n = Math.floor(share * D.n + 1e-6), key = n + '|' + Math.round((share * D.n - n) * 10) + '|' + innerWidth + 'x' + innerHeight + 'x' + unit(); if (key === beads) return; beads = key;
    const g = dew.begin(); g.lineWidth = 5; g.strokeStyle = B.colors.ink;
    for (let i = 0; i < D.n; i++) {
      const x = T.at(.045 + .91 * i / (D.n - 1)), y = T.mid(x) + T.r(x) + D.drop, part = i < n ? 1 : i === n ? share * D.n - n : 0;
      g.beginPath(); g.arc(x, y, D.off + (D.r - D.off) * part, 0, 7); g.stroke(); g.fillStyle = D.empty; g.fill();
      if (part > .05) { g.globalAlpha = .25 + .75 * part; g.fillStyle = D.on; g.fill(); g.globalAlpha = 1; if (part === 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1.8, y - 1.8, 1.7, 0, 7); g.fill(); } }
    }
  }
  return {
    /** SCREENS: another size and place for the same water (js/screens/fightScreen.js), or null = back to the usual one. k() = pixels per design unit */
    shape(more, k) { B = { ...HERO_BAR, ...more }; T = tube(B.tube); const was = [life.canvas, dew.canvas]; life = surface(B.w, B.h, 'gtLife', k); dew = surface(B.w, B.h, 'gtDew', k); was[0].replaceWith(life.canvas); was[1].replaceWith(dew.canvas); beads = ''; },
    /** s = the hero's live numbers (st), kit = his abilities, who = his name */
    update(s, kit, who, dt) {
      const now = Math.max(0, Math.min(1, s.hp / s.maxHp || 0)); if (shown == null) shown = lag = last = now;
      if (now < last - .004) hurt = 1; last = now; hurt = Math.max(0, hurt - dt * 2.2);
      shown += (now - shown) * (1 - Math.exp(-dt * 12)); if (Math.abs(now - shown) < .0004) shown = now;
      lag = Math.max(shown, lag - dt * (hurt > .5 ? .02 : .3));
      put(hp.children[0], String(Math.ceil(s.hp))); put(hp.children[1], ' / ' + Math.round(s.maxHp)); const low = now < B.low.at && !s.dead;
      hp.classList.toggle('low', low); hp.classList.toggle('hurt', hurt > .3);
      put(pearl.firstChild, String(s.lvl)); put(name, who || ''); put(gold.lastChild, s.gold.toLocaleString('en-US'));
      for (const k in rest) {
        const r = rest[k], left = k === 'P' ? s.potCd : s.cd[k], total = k === 'P' ? 1 : kit[k]?.cooldownSeconds || 1, on = left > .02;
        if (on !== r.on) { r.on = on; r.b.classList.toggle('wait', on); if (!on && !still()) r.b.animate([{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], { duration: 240 }); }
        put(r.n, on && total > 1.5 ? String(Math.ceil(left)) : '');
      }
      drawDew(Math.max(0, Math.min(1, s.xp / s.next || 0)));
      const d = ready(dt, shown.toFixed(4) + lag.toFixed(3) + low); if (!d) return;
      const calm = still(); if (!calm) t += d;
      const g = life.begin(), C = low ? { ...B.colors, water: B.low.water } : B.colors;
      glassBack(g, T, C); water(g, T, shown, C, { t, wave: B.wave + (calm ? 0 : hurt * B.splash + (low ? 2 : 0)), lag, still: calm }); glassFront(g, T, C);
    },
  };
}
