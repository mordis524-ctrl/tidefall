// LEARNING YOUR ABILITIES: what it looks like. A locked slot (asleep under dark water, a padlock, the level it opens at), and the
// moment one comes back: light runs from the hero into the slot, the slot wakes, its name and "You remember: ..." stand beside the bar.
// Nothing here ever covers the fight. Rules js/abilityUnlocks.js, numbers and words js/data/abilityUnlocks.js, styles css/unlocks.css.
// Everything moves by the game's clock (update(dt)), one small 2D canvas, no shaders.
import { MOMENT as M } from '../data/abilityUnlocks.js';
import { icon } from '../ui/icons.js';
import { still } from './glassTide.js';

const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/unlocks.css', import.meta.url).href; document.head.append(css);
const $ = id => document.getElementById(id);
const el = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3;

// ---------- the slots ----------
const locks = {};
/** level = the level it opens at, or 0 = open */
export function lockSlot(k, level) {
  const b = $('a' + k); if (!b) return;
  if (!level) { if (locks[k]) { locks[k].remove(); delete locks[k]; b.classList.remove('asleep'); b.removeAttribute('aria-disabled'); b.removeAttribute('title'); b.style.removeProperty('--wake'); } return; }
  if (!locks[k]) { locks[k] = el('span', 'abLock', `<i></i>${icon('lock')}<b></b>`); b.append(locks[k]); b.classList.add('asleep'); b.setAttribute('aria-disabled', 'true'); }
  const t = 'Level ' + level, w = locks[k].querySelector('b'); if (w.textContent !== t) w.textContent = t;
  b.title = 'Opens at level ' + level;
}
/** Its key was pressed: the slot stirs, nothing more. */
export function stir(k) {
  const l = locks[k]; if (!l || still()) return;
  l.querySelector('.ic').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-13deg)' }, { transform: 'rotate(11deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(0)' }], { duration: 320 });
  l.querySelector('b').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 320 });
}

// ---------- the light ----------
const dot = (inner, mid, size = 64) => { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  r.addColorStop(0, inner); r.addColorStop(.22, inner); r.addColorStop(.42, mid + 'aa'); r.addColorStop(.7, mid + '2a'); r.addColorStop(1, mid + '00'); g.fillStyle = r; g.fillRect(0, 0, size, size); return c; };
const petal = color => { const c = document.createElement('canvas'); c.width = 28; c.height = 28; const g = c.getContext('2d'); g.translate(14, 14); g.beginPath(); g.moveTo(0, -12); g.bezierCurveTo(9, -5, 7, 8, 0, 12); g.bezierCurveTo(-7, 8, -9, -5, 0, -12); g.fillStyle = color; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#ffffffcc'; g.stroke(); return c; };

/** heroAt() = where the hero stands on the screen, [x, y] in pixels; sound(name); woke(slot) = the light is in */
export function createLearnShow({ heroAt, sound, woke }) {
  const box = el('div', '', '<canvas aria-hidden="true"></canvas>'), words = el('div', 'lnWords', '<h3><kbd></kbd><span></span></h3><p><em>You remember:</em> <span></span></p>');
  box.id = 'learn'; box.append(words); words.setAttribute('role', 'status'); document.body.append(box);
  const cv = box.firstChild, g = cv.getContext('2d'), scale = .75;
  let show = null, tail = [], glow = {};   // show = the light on its way and the words; tail = landed bursts still fading
  const sprites = {};
  const spriteFor = (c, c2) => sprites[c] ??= { core: dot('#ffffff', c), soft: dot(c, c2), petal: petal(c) };

  // The words stand to the right of the bar. No room there (a phone): just over it.
  function place() {
    const all = [...document.querySelectorAll('#abil .ab')].map(b => b.getBoundingClientRect()).filter(r => r.width), right = Math.max(...all.map(r => r.right)), top = Math.min(...all.map(r => r.top)), low = Math.max(...all.map(r => r.bottom));
    const u = Math.min(innerWidth / 1920, innerHeight / 1080), room = innerWidth - right - 46 * u - 24 * u, over = room < Math.max(270, 430 * u);
    words.classList.toggle('over', over);
    words.style.cssText += over ? `;left:0;width:${innerWidth}px;top:auto;bottom:${innerHeight - top + 44}px` : `;left:${right + 46 * u}px;width:${room}px;bottom:auto;top:${(top + low) / 2}px`;
  }
  /** a = { slot, key, name, line, colors: { c, c2 }, ult } */
  function play(a) {
    const n = a.ult ? M.ultRibbons : M.ribbons;
    show = { a, t: 0, landed: false, S: spriteFor(a.colors.c, a.colors.c2), read: M.read + M.perLetter * Math.max(0, a.line.length - 24),
      ribbons: Array.from({ length: n }, (_, i) => ({ side: (i % 2 ? -1 : 1) * (.35 + .65 * i / n), late: i * .035, spin: i * 2.1, size: 1 - .09 * (i % 4) })) };
    words.classList.remove('in', 'ult'); words.style.opacity = 0;
    words.querySelector('kbd').textContent = a.key; words.querySelector('h3 span').textContent = a.name; words.querySelector('p span').textContent = a.line;
    words.style.setProperty('--c', a.colors.c); words.style.setProperty('--c2', a.colors.c2); words.classList.toggle('ult', !!a.ult);
    sound(a.ult ? 'rememberBig' : 'remember');
  }
  const slotAt = k => { const r = $('a' + k).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width / 2]; };
  function land(s) {
    s.landed = true; place(); woke(s.a.slot);
    const n = s.a.ult ? 34 : 20;
    tail.push({ t: 0, life: s.a.ult ? 1.7 : 1.3, k: s.a.slot, S: s.S, a: s.a, bits: Array.from({ length: n }, (_, i) => { const q = -Math.PI * (.06 + .88 * (i + .5) / n) + (Math.random() - .5) * .22; return { q, v: 1.5 + Math.random() * 2.7, r: Math.random() * 6.3, w: 3 + Math.random() * 6, petal: i % 3 === 0, s: .5 + Math.random() * .7 }; }) });
    const b = $('a' + s.a.slot); b.classList.add('fresh'); b.style.setProperty('--fresh', s.a.colors.c); glow[s.a.slot] = M.glow;
    if (!still()) b.animate([{ scale: .86 }, { scale: 1.3, offset: .3 }, { scale: .96, offset: .62 }, { scale: 1 }], { duration: s.a.ult ? 760 : 620, easing: 'ease-out' });
  }
  const used = k => { if (glow[k] != null) { delete glow[k]; $('a' + k)?.classList.remove('fresh'); } };

  function drawFlight(s, W) {
    const [x0, y0] = heroAt(), [x1, y1, r] = slotAt(s.a.slot), dx = x1 - x0, dy = y1 - y0, u = Math.min(innerWidth / 1920, innerHeight / 1080), big = s.a.ult ? 1.3 : 1;
    const len = M.flight - .035 * s.ribbons.length;
    // it wakes in him first: a glow where he stands, sinking in as the light leaves
    const warm = Math.sin(Math.PI * clamp(s.t / (M.flight * .7))); g.globalAlpha = .5 * warm; const R0 = 150 * u * big * (.7 + .5 * warm); g.drawImage(s.S.soft, x0 - R0, y0 - R0, 2 * R0, 2 * R0);
    for (const b of s.ribbons) {
      const head = (s.t - b.late) / len; if (head <= 0) continue;
      const wide = 190 * u * b.side * big;
      for (let i = 26; i >= 0; i--) {
        const p = head - i * .013; if (p <= 0 || p > 1) continue;
        const k = p * p * (1.65 - .65 * p), bow = Math.sin(Math.PI * k), lift = -90 * u * bow * (1 - k), f = 1 - i / 27;
        const x = x0 + dx * k + wide * bow + Math.sin(k * 9 + b.spin) * 13 * u * bow, y = y0 + dy * k + lift;
        const S = (i ? 20 * f + 5 : 34) * u * b.size * big;
        g.globalAlpha = f * f * .8; g.drawImage(s.S.soft, x - S * 1.7, y - S * 1.7, S * 3.4, S * 3.4);
        g.globalAlpha = f * f; g.drawImage(s.S.core, x - S * .7, y - S * .7, S * 1.4, S * 1.4);
      }
    }
    // the slot feels it coming
    const near = clamp((s.t / M.flight - .55) / .45); if (near > 0) { g.globalAlpha = .75 * near; const Q = r * (2.6 - .7 * near); g.drawImage(s.S.soft, x1 - Q, y1 - Q, 2 * Q, 2 * Q); }
  }
  function drawBurst(b) {
    const [x, y, r] = slotAt(b.k), k = b.t / b.life, o = out(k), big = b.a.ult ? 1.35 : 1;
    const flash = clamp(1 - b.t / .34); g.globalAlpha = flash; let Q = r * 2.9 * big; g.drawImage(b.S.core, x - Q, y - Q, 2 * Q, 2 * Q);
    g.globalAlpha = .7 * (1 - k); Q = r * (1.9 + .9 * o) * big; g.drawImage(b.S.soft, x - Q, y - Q, 2 * Q, 2 * Q);
    g.lineCap = 'round';
    for (let i = 0; i < (b.a.ult ? 3 : 2); i++) { const q = clamp((b.t - i * .13) / (b.life * .72)); if (q <= 0 || q >= 1) continue; g.globalAlpha = (1 - q) ** 1.4; g.strokeStyle = i ? b.a.colors.c : '#ffffff'; g.lineWidth = r * .17 * (1 - q) + 1; g.beginPath(); g.arc(x, y, r * (1 + 1.25 * out(q) * big), 0, 7); g.stroke(); }
    for (const p of b.bits) {
      const d = r * (.9 + p.v * o * .8 * big), px = x + Math.cos(p.q) * d, py = y + Math.sin(p.q) * d + r * 1.1 * k * k, a = clamp((1 - k) * 1.7);
      g.globalAlpha = a; const S = r * .34 * p.s;
      if (p.petal) { g.save(); g.translate(px, py); g.rotate(p.r + p.w * b.t); g.drawImage(b.S.petal, -S * .7, -S * .7, S * 1.4, S * 1.4); g.restore(); } else g.drawImage(b.S.core, px - S, py - S, 2 * S, 2 * S);
    }
  }
  return {
    play, used, get busy() { return !!show; }, get free() { return !show || (show.landed && show.t > M.flight + M.next); },
    clear() { show = null; tail = []; for (const k in glow) used(k); words.classList.remove('in'); words.style.opacity = 0; g.clearRect(0, 0, cv.width, cv.height); },
    update(dt) {
      for (const k in glow) if ((glow[k] -= dt) <= 0) used(k);
      const lit = (show && !show.landed) || tail.length;
      if (show) {
        show.t += dt; if (!show.landed && show.t >= (still() ? .05 : M.flight)) land(show);
        if (show.landed) {
          const t = show.t - M.flight, end = show.read, o = clamp(t / .18) * clamp((end + M.fade - t) / M.fade);
          words.classList.add('in'); words.style.opacity = o; words.style.setProperty('--big', still() ? 0 : 1 - ease(clamp((t - M.big) / .45)) + .35 * (1 - out(clamp(t / .3)))); words.style.setProperty('--line', out(clamp((t - .35) / .4)));
          if (t > end + M.fade) { show = null; words.classList.remove('in'); words.style.opacity = 0; }
        }
      }
      if (!lit) return;
      const W = Math.round(innerWidth * scale), H = Math.round(innerHeight * scale); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.setTransform(scale, 0, 0, scale, 0, 0);
      for (const b of tail) b.t += dt; tail = tail.filter(b => b.t < b.life);
      if (still()) return;
      if (show && !show.landed) drawFlight(show); for (const b of tail) drawBurst(b);
    },
  };
}
