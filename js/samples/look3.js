// LOOK 3, LANTERN LIGHT: abilities are paper lanterns on a rope. A used one goes dark and its light comes back around. Health is the
// oil in the big lantern, the captain's health is ten red lanterns that go out one by one. The Bag is a night-market stall.
import { HERO, BOSS, ABILITIES, DODGE, POTION, STATS, icon } from './data.js';
import { el, img, place } from './page.js';

const INK = '#0b0a1c', X0 = 432, X1 = 1500, TOP = 838;
const sag = x => TOP + 22 * Math.sin((x - X0) / (X1 - X0) * Math.PI);   // the rope's height at x

// The oil: fills the big lantern's glass from below, with a slow roll on top and a warm light in it.
function oil(g, W, H, f, t, hurt) {
  g.clearRect(0, 0, W, H); const mid = W / 2, half = y => W * (.325 + .12 * Math.sin((y / H) * Math.PI * .92 + .25)), y0 = H * (1 - f), amp = 4 + hurt * 9;
  g.beginPath(); for (let i = 0; i <= 30; i++) { const y = H * i / 30; g.lineTo(mid + half(y), y); } for (let i = 30; i >= 0; i--) { const y = H * i / 30; g.lineTo(mid - half(y), y); } g.closePath(); g.fillStyle = 'rgba(16,14,44,.86)'; g.fill();
  g.save(); g.clip();
  const wave = (k, s, a) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) g.lineTo(x, y0 + Math.sin(x * k + t * s) * a + Math.sin(x * k * 1.9 - t * s * .7) * a * .5); g.lineTo(W, H); g.closePath(); };
  g.fillStyle = '#8c1c3c'; wave(.035, 1.7, amp + 3); g.fill();
  const gr = g.createLinearGradient(0, y0, 0, H); gr.addColorStop(0, '#ff9a5c'); gr.addColorStop(.3, '#ff5a4d'); gr.addColorStop(1, '#c81f4a'); g.fillStyle = gr; wave(.03, -2.1, amp); g.fill();
  g.strokeStyle = '#ffe2b0'; g.lineWidth = 5; g.stroke();
  const gl = g.createRadialGradient(mid, H * .72, 4, mid, H * .72, W * .5); gl.addColorStop(0, 'rgba(255,220,130,.6)'); gl.addColorStop(1, 'rgba(255,160,90,0)'); g.fillStyle = gl; g.fillRect(0, y0, W, H);
  g.restore();
}

export default {
  name: 'Lantern Light', line: { fight: 'Your abilities are lanterns. They go dark, then light again.', bag: 'A stall at the night market.' },
  fight(hud, S) {
    el('dusk', hud);
    const bulbs = Array.from({ length: 22 }, (_, i) => { const x = X0 + 210 + (X1 - X0 - 236) * i / 21; return `<circle data-at="${i / 22}" cx="${x.toFixed(1)}" cy="${(sag(x) + 3).toFixed(1)}" r="8"/>`; }).join('');
    const rope = Array.from({ length: 41 }, (_, i) => { const x = X0 + (X1 - X0) * i / 40; return `${i ? 'L' : 'M'}${x} ${sag(x)}`; }).join('');
    const bossY = x => 8 + 14 * Math.sin((x - 520) / 880 * Math.PI), string = Array.from({ length: 31 }, (_, i) => { const x = 500 + 920 * i / 30; return `${i ? 'L' : 'M'}${x} ${i % 30 ? bossY(x) : -6}`; }).join('');
    el('post', hud, img('post.webp')); el('post right', hud, img('post.webp'));
    const lines = el('ropes', hud, `<svg viewBox="0 0 1920 1080" width="1920" height="1080"><g fill="none" stroke-linecap="round"><path d="${rope}" stroke="${INK}" stroke-width="12"/><path d="${rope}" stroke="#d9b98a" stroke-width="6"/><path d="${string}" stroke="${INK}" stroke-width="9"/><path d="${string}" stroke="#d9b98a" stroke-width="4"/></g><g class="bulbs">${bulbs}</g></svg>`);
    const lit = [...lines.querySelectorAll('circle')], parts = {};
    // the oil lantern
    const big = place(el('oil', hud), 560, 930, 262, 318), c = document.createElement('canvas'); c.width = 210; c.height = 148; big.append(c); big.insertAdjacentHTML('beforeend', img('oil.webp')); const g = c.getContext('2d'), hp = el('hpNum', big);
    el('level', hud, `<span>Level</span><b>${HERO.level}</b>`);
    const lamp = (a, x, s, small) => {
      const h = s * 520 / 420, d = place(el('ab' + (small ? ' small' : ''), hud), x, sag(x) + h / 2 - 8, s, h); d.dataset.use = a.id; d.title = a.name; d.style.animationDelay = -x / 170 + 's';
      d.innerHTML = `<div class="glow"></div><div class="off">${img('abil-off.webp')}<div class="face"><img src="${a.img}" alt=""></div></div><div class="on">${img('abil-on.webp')}<div class="face"><img src="${a.img}" alt=""></div></div><b class="cnt"></b><kbd>${a.key}</kbd>`;
      parts[a.id] = { d, on: d.querySelector('.on'), n: d.querySelector('.cnt') };
    };
    ABILITIES.forEach((a, i) => lamp(a, [766, 926, 1086, 1254][i], a.ult ? 186 : 168)); lamp(DODGE, 1394, 126, true); lamp(POTION, 1500, 126, true);
    const pots = el('pots', parts.P.d), foes = Array.from({ length: 10 }, (_, i) => { const x = 606 + i * 78.6; return place(el('foe', hud, `${img('red-off.webp')}${img('red-on.webp', 'on')}`), x, bossY(x) + 35, 66, 76).querySelector('.on'); });
    el('bossName', hud, BOSS.name); el('gold', hud, `${icon('coin')}<b>${S.gold.toLocaleString('en-US')}</b>`);
    el('map', hud, `${img('map.jpg')}<svg viewBox="0 0 40 40"><path d="M20 6 L30 32 L20 26 L10 32 Z"/></svg>`);
    return {
      tick(t) {
        oil(g, 210, 148, S.shown / S.max, t, S.hurt); hp.innerHTML = `<b>${Math.round(S.shown)}</b><span>/ ${S.max}</span>`; pots.textContent = S.potions;
        for (const b of lit) b.classList.toggle('on', +b.dataset.at < S.xp);
        foes.forEach((f, i) => { f.style.opacity = Math.max(0, Math.min(1, S.boss * 10 - i)); });
        for (const k in parts) { const p = parts[k], f = S.cd[k] / S.total[k]; p.on.style.setProperty('--p', (1 - f) * 360 + 'deg'); if (p.was && !f) p.d.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }], { duration: 500 }); p.was = f; p.d.classList.toggle('wait', f > 0); p.n.textContent = f > 0 && S.total[k] > 1 ? Math.ceil(S.cd[k]) : ''; }
      },
      used(k) { parts[k]?.d.animate([{ rotate: '0deg' }, { rotate: '11deg' }, { rotate: '-8deg' }, { rotate: '3deg' }, { rotate: '0deg' }], { duration: 700 }); },
    };
  },
  bag(root, bag) {
    const pegs = [[1368, 204], [1552, 204], [1736, 204], [1367, 371], [1551, 371], [1734, 371], [1366, 536], [1549, 536], [1732, 536]];
    bag(root, {
      behind(r) {
        el('bg', r, img('stall.jpg')); el('who', r, `<b>${HERO.name}</b><span>${HERO.title}</span>`);
        el('strings', r, `<svg viewBox="0 0 1920 1080" width="1920" height="1080">${pegs.map(([x, y]) => `<path d="M${x} ${y}L${x - 14} ${y + 42}M${x} ${y}L${x + 16} ${y + 34}"/>`).join('')}</svg>`);
        [201, 314, 427, 540].forEach(x => place(el('cage', r, img('gem.webp')), x, 603, 118, 145));
        el('stats', r, STATS.map(([n, v]) => `<div><span>${n}</span><b>${v}</b></div>`).join('')); el('gold', r, `${icon('coin')}<b>${HERO.gold.toLocaleString('en-US')}</b>`);
      },
      hero: { x: 960, feet: 1018, h: 700 }, weapon: { x: 371, y: 392, size: 268 }, gems: [201, 314, 427, 540].map(x => ({ x, y: 614, size: 70 })),
      things: pegs.map(([x, y], i) => ({ x, y: y + 92, size: 138 })), pouch: [1317, 1423, 1529, 1635, 1740, 1846].map(x => ({ x, y: 716, size: 78 })),
      tabs: [[249, 145], [533, 153], [818, 145], [1102, 153], [1386, 145], [1671, 153]].map(([x, y]) => ({ x, y, w: 238, h: 60 })),
    });
    return {};
  },
};
