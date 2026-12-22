// LOOK 1, FLOATING GLASS TIDE: no panels anywhere. Health is a wave of living water in a glass crescent under the abilities;
// a used ability empties and the tide rises in its bubble again. The Bag is a night pond: everything rests on glass lily pads.
import { HERO, BOSS, ABILITIES, DODGE, POTION, STATS, icon } from './data.js';
import { el, img, place } from './page.js';

const TAU = Math.PI * 2, INK = '#07122e';
// a bent glass tube, thickest in the middle: center (cx, cy), radius R, half its angle A, half its thickness H; up = +1 bowl, -1 bridge
function tube(g, o, t, fill, C) {
  const pt = (a, r) => [o.cx + Math.sin(a) * r, o.cy + o.up * Math.cos(a) * r], half = a => 4 + o.H * Math.cos(a / o.A * Math.PI / 2) ** .55;
  const trace = (a0, a1, outer, inner) => { g.beginPath(); const n = 90; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; g.lineTo(...pt(a, outer(a))); } for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; g.lineTo(...pt(a, inner(a))); } g.closePath(); };
  trace(-o.A, o.A, a => o.R + half(a), a => o.R - half(a)); g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = 13; g.stroke(); g.fillStyle = 'rgba(9,20,52,.78)'; g.fill(); g.strokeStyle = C.rim; g.lineWidth = 5; g.stroke();
  const end = -o.A + 2 * o.A * fill; if (fill <= .01) return pt;
  g.save(); trace(-o.A, o.A, a => o.R + half(a) - 5, a => o.R - half(a) + (o.spill ? -26 : 5)); g.clip();
  // two layers of water: a dark one behind and the bright one before it, both rolling toward the open end and breaking there
  const side = o.up, crest = a => o.wave * 2.1 * Math.exp(-(((end - a) / (o.A * .085)) ** 2));
  // the last bit curves down to the bed, so the water ends in a rounded wave front
  const front = a => Math.sqrt(Math.max(0, Math.min(1, (end - a) / (o.A * .05))));
  const top = (a, k, sp, amp) => o.R + side * half(a) - side * front(a) * (half(a) * 1.62 + Math.sin(a * k - t * sp) * amp + Math.sin(a * k * 2.3 - t * sp * 1.6) * amp * .4 + crest(a));
  const bottom = a => o.R + side * half(a);
  const gr = g.createLinearGradient(0, o.g0, 0, o.g1); C.water.forEach((c, i) => gr.addColorStop(i / (C.water.length - 1), c));
  g.globalAlpha = .55; g.fillStyle = C.deep; trace(-o.A, Math.min(o.A, end), bottom, a => top(a, 34, 2.1, o.wave) - side * 4); g.fill(); g.globalAlpha = 1;
  g.fillStyle = gr; trace(-o.A, end, bottom, a => top(a, 40, 3, o.wave)); g.fill();
  g.beginPath(); for (let i = 0; i <= 120; i++) { const a = -o.A + (end + o.A) * i / 120; g.lineTo(...pt(a, top(a, 40, 3, o.wave))); } g.strokeStyle = C.foam; g.lineWidth = 6; g.lineCap = 'round'; g.stroke();
  // light caught in the water
  g.beginPath(); for (let i = 0; i <= 60; i++) { const a = -o.A * .92 + (end + o.A * .92) * i / 60; if (a < end - .02) g.lineTo(...pt(a, o.R + side * half(a) * .42)); } g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 5; g.stroke();
  g.restore();
  // spray thrown off the breaking end
  g.fillStyle = C.foam; for (let i = 0; i < 6; i++) { const f = (t * .8 + i / 6) % 1, a = end + .006 + f * .03 * (1 + i % 3), r = o.R - side * (half(end) * .7 + Math.sin(f * Math.PI) * (16 + i * 4)); g.globalAlpha = (1 - f) * (fill < .985 ? 1 : 0); g.beginPath(); g.arc(...pt(a, r), 5.5 - i * .5, 0, TAU); g.fill(); } g.globalAlpha = 1;
  return pt;
}
const HP = { rim: '#a8fff2', foam: '#fff3ee', deep: '#8a1244', water: ['#ff9d96', '#ff5673', '#d02458'] }, FOE = { rim: '#e3d2ff', foam: '#fbf5ff', deep: '#3d1f8f', water: ['#5b32c0', '#8d5cf0', '#c9a6ff'] };

export default {
  name: 'Floating Glass Tide', line: { fight: 'Your health is a wave of living water.', bag: 'Everything floats on glass lily pads. Drag a gem to the empty one.' },
  fight(hud, S) {
    const c = document.createElement('canvas'); c.width = 1100; c.height = 340; Object.assign(c.style, { left: '410px', top: '740px' }); hud.append(c); const g = c.getContext('2d');
    const b = document.createElement('canvas'); b.width = 960; b.height = 200; Object.assign(b.style, { left: '480px', top: '0px' }); hud.append(b); const gb = b.getContext('2d');
    const R = 900, cy = 740 + 272 - R, parts = {};
    const bubble = (a, deg, size) => {
      const r = 793, x = 960 + Math.sin(deg) * r, y = cy + Math.cos(deg) * r - (size > 130 ? 8 : 0), d = place(el('ab', hud), x, y, size); d.dataset.use = a.id; d.title = a.name;
      d.innerHTML = `<div class="face"><img src="${a.img}" alt=""><div class="dry"><i></i></div></div>${img('bubble.webp', 'glass')}<kbd>${a.key}</kbd><b class="cnt"></b>`; parts[a.id] = { d, dry: d.querySelector('.dry'), n: d.querySelector('.cnt') };
    };
    bubble(DODGE, -.39, 104); ABILITIES.forEach((a, i) => bubble(a, (i - 1.5) * .168, a.ult ? 142 : 130)); bubble(POTION, .39, 104);
    const pearl = place(el('pearl', hud, `${img('pearl.webp')}<b>${HERO.level}</b>`), 960 - 430, 948, 104), pots = el('pots', parts.P.d);
    const hp = el('hpNum', hud), gold = el('gold', hud, `${icon('coin')}<b>${S.gold.toLocaleString('en-US')}</b>`), name = el('bossName', hud, BOSS.name);
    el('map', hud, `${img('map.jpg')}${img('bubble.webp', 'glass')}<svg viewBox="0 0 40 40"><path d="M20 6 L30 32 L20 26 L10 32 Z"/></svg>`);
    return {
      tick(t) {
        g.clearRect(0, 0, 1100, 340); gb.clearRect(0, 0, 960, 160);
        const o = { cx: 550, cy: 272 - R, R, A: .425, H: 33, up: 1, wave: 5 + S.hurt * 7, g0: 186, g1: 302, spill: true };
        tube(g, o, t, S.shown / S.max, HP);
        // XP: beads of dew under the glass
        for (let i = 0; i < 24; i++) { const a = -.36 + .72 * i / 23, x = 550 + Math.sin(a) * (R + 47 - 9 * Math.abs(a / .36) ** 3), y = o.cy + Math.cos(a) * (R + 47 - 9 * Math.abs(a / .36) ** 3) - 8, on = i / 24 < S.xp; g.beginPath(); g.arc(x, y, on ? 6 : 4.5, 0, TAU); g.fillStyle = on ? '#8fe6ff' : '#dff8ff55'; g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.fill(); }
        tube(gb, { cx: 480, cy: 1720, R: 1600, A: .262, H: 17, up: -1, wave: 3, g0: 160, g1: 90 }, t * .7, S.boss, FOE);
        for (const p of BOSS.phases) { const a = -.262 + .524 * p, x = 480 + Math.sin(a) * 1600, y = 1720 - Math.cos(a) * 1600; gb.beginPath(); gb.moveTo(x, y - 21); gb.lineTo(x, y + 21); gb.strokeStyle = INK; gb.lineWidth = 9; gb.stroke(); gb.strokeStyle = '#ffe9b8'; gb.lineWidth = 4; gb.stroke(); }
        hp.innerHTML = `<b>${Math.round(S.shown)}</b> / ${S.max}`; hp.classList.toggle('hurt', S.hurt > .3); pots.textContent = S.potions;
        for (const k in parts) { const p = parts[k], f = S.cd[k] / S.total[k]; p.dry.style.height = f > 0 ? f * 100 + '%' : 0; p.d.classList.toggle('wait', f > 0); p.n.textContent = f > 0 && S.total[k] > 1 ? Math.ceil(S.cd[k]) : ''; }
      },
      used(k) { const d = parts[k]?.d; d?.animate([{ scale: 1 }, { scale: 1.16 }, { scale: 1 }], { duration: 260 }); },
    };
  },
  bag(root, bag) {
    const xs = [[1300, 1500, 1706], [1262, 1478, 1700], [1318, 1540, 1764]], ys = [405, 590, 780], dy = [12, -12, 10];
    bag(root, {
      behind(r) {
        el('bg', r, img('sea.jpg'));
        el('who', r, `<b>${HERO.name}</b><span>${HERO.title}</span>`); el('gold', r, `${icon('coin')}<b>${HERO.gold.toLocaleString('en-US')}</b>`);
        el('stats', r, STATS.map(([n, v, ic]) => `<div>${icon(ic)}<b>${v}</b><span>${n}</span></div>`).join(''));
      },
      hero: { x: 960, feet: 985, h: 690 }, weapon: { x: 400, y: 440, size: 300 },
      gems: [0, 1, 2, 3].map(i => ({ x: 205 + i * 132, y: 718 + [0, 14, 14, 0][i] - 22, size: 92 })),
      things: ys.flatMap((y, j) => xs[j].map((x, i) => ({ x, y: y + dy[i] * (j === 1 ? -1 : 1) - 58 + j * -4, size: 142 + j * 10 }))),
      pouch: [0, 1, 2, 3, 4, 5].map(i => ({ x: 1282 + i * 106, y: 952 + (i % 2) * 10 - 20, size: 78 })),
      tabs: [0, 1, 2, 3, 4, 5].map(i => ({ x: 960 + (i - 2.5) * 168, y: 84 + (i - 2.5) ** 2 * 5, w: 112, h: 112 })),
    });
    root.querySelectorAll('.tabs button').forEach(b => b.insertAdjacentHTML('beforeend', img('bubble.webp', 'glass')));
    return {};
  },
};
