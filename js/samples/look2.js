// LOOK 2, STORYBOOK CHARM: gold filigree grows out of the two lower corners like the edge of an old story page. Health is a painted
// ribbon, the captain's health is one brush stroke on a scroll. The Bag is an open book whose pages turn between tabs.
import { HERO, BOSS, ABILITIES, DODGE, POTION, STATS, icon } from './data.js';
import { el, img, place } from './page.js';

// a torn, brushed edge: the painted part ends in uneven bristles at x (0..1 of the width)
const BRISTLE = [0, .9, .35, 1.2, .6, 1.5, .2, 1, .5, 1.3, .1, .8];
const brushed = (x, reach) => { const n = BRISTLE.length - 1; return `polygon(-2% -10%,${BRISTLE.map((b, i) => `${(x + (b - .7) * reach).toFixed(2)}% ${-10 + 120 * i / n}%`).join(',')},-2% 110%)`; };
// a hand-drawn ink line: a path that wobbles the same way every time
const wob = n => Math.sin(n * 12.9898) * 43758.5453 % 1;
function ink(pts, amp = 1.6) { return 'M' + pts.map(([x, y], i) => `${(x + wob(i + x) * amp).toFixed(1)} ${(y + wob(i * 3 + y) * amp).toFixed(1)}`).join('L'); }
const line = (x0, y0, x1, y1, n = 24, sag = 0) => ink(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag]; }));
// a pen curl with leaves, for the corners of the pages
function curl(x, y, dir, up, s = 1) {
  const p = [], leaves = []; let a = up > 0 ? -.15 : .15, px = x, py = y;
  for (let i = 0; i <= 60; i++) { const t = i / 60; p.push([px, py]); if ([10, 20, 30].includes(i)) leaves.push([px, py, a, 1 - t * .5]); const st = 9 * s * (1 - .82 * t); a += up * .045 + up * .2 * t * t; px += dir * Math.cos(a) * st; py -= Math.sin(a) * st; }
  const leaf = ([lx, ly, la, k], i) => { const q = la + (i % 2 ? -1 : 1) * .9, L = 34 * s * k, cx = dir * Math.cos(q), sy = -Math.sin(q); return `<path class="leaf" d="M${lx} ${ly}Q${lx + cx * L * .5 - sy * L * .35} ${ly + sy * L * .5 + cx * L * .35} ${lx + cx * L} ${ly + sy * L}Q${lx + cx * L * .5 + sy * L * .2} ${ly + sy * L * .5 - cx * L * .2} ${lx} ${ly}Z"/>`; };
  return `<path d="${ink(p, .6)}"/>${leaves.map(leaf).join('')}<circle class="leaf" cx="${px}" cy="${py}" r="${5 * s}"/>`;
}
// two curls that open away from each other: a small gold flourish between the parts of a page
const flourish = (x, y, k = .34) => curl(x + 14, y, 1, 1, k) + curl(x - 14, y, -1, 1, k) + `<circle class="leaf" cx="${x}" cy="${y}" r="7"/>`;

export default {
  name: 'Storybook Charm', line: { fight: 'Your health is a painted ribbon in the corner.', bag: 'An open book. The tabs turn its page.' },
  fight(hud, S) {
    el('corner', hud, img('corner.webp')); el('corner right', hud, img('corner.webp'));
    const rib = place(el('ribbon', hud, `${img('rib-paper.webp')}${img('rib-red.webp', 'red')}`), 520, 925, 740, 146), red = rib.querySelector('.red'), hp = el('hpNum', hud);
    place(el('medal level', hud, `<i></i><b>${HERO.level}</b>${img('medal.webp')}`), 134, 925, 212, 230);
    const xp = el('vine', hud, `<svg viewBox="0 0 640 70" width="640" height="70"><g fill="none" stroke-linecap="round">${['under', 'empty', 'full'].map(c => `<path class="${c}" pathLength="100" d="M8 34C70 4 110 62 180 36S290 6 350 34S470 64 530 36S610 16 632 32"/>`).join('')}</g>${[70, 150, 235, 320, 405, 490, 575].map((x, i) => `<path class="sprout" data-at="${x / 640}" transform="translate(${x} ${[22, 46, 22, 20, 48, 52, 24][i]}) rotate(${i % 2 ? 40 : -50})" d="M0 0Q12 -14 30 0Q12 12 0 0Z"/>`).join('')}</svg>`);
    const full = xp.querySelector('.full'), sprouts = [...xp.querySelectorAll('.sprout')], parts = {};
    const medal = (a, x, y, s, small) => { const d = place(el('ab medal' + (small ? ' small' : ''), hud), x, y, s, s * (small ? 180 / 170 : 250 / 230)); d.dataset.use = a.id; d.title = a.name;
      d.innerHTML = `<div class="face"><img src="${a.img}" alt=""><div class="wash"></div></div>${img(small ? 'medal-s.webp' : 'medal.webp', 'ring')}<b class="cnt"></b><kbd>${a.key}</kbd>`; parts[a.id] = { d, w: d.querySelector('.wash'), n: d.querySelector('.cnt') }; };
    ABILITIES.forEach((a, i) => medal(a, [1302, 1466, 1630, 1810][i], [964, 950, 944, 938][i], a.ult ? 206 : 176)); medal(DODGE, 1690, 806, 134, true); medal(POTION, 1842, 780, 134, true);
    const pots = el('pots', parts.P.d); el('gold', hud, `${icon('coin')}<b>${S.gold.toLocaleString('en-US')}</b>`);
    const boss = place(el('boss', hud, `${img('scroll.webp')}<b>${BOSS.name}</b><div class="stroke"><i></i><u></u>${BOSS.phases.map(p => `<s style="left:${p * 100}%"></s>`).join('')}</div>`), 960, 88, 940, 169), stroke = boss.querySelector('u');
    place(el('map medal', hud, `${img('map.jpg')}<svg viewBox="0 0 40 40"><path d="M20 6 L30 32 L20 26 L10 32 Z"/></svg>${img('medal.webp', 'ring')}`), 1794, 128, 236, 256);
    return {
      tick() {
        const f = S.shown / S.max; red.style.clipPath = brushed(9.5 + 82 * f, .8); hp.innerHTML = `<b>${Math.round(S.shown)}</b> / ${S.max}`; rib.classList.toggle('hurt', S.hurt > .4);
        full.style.strokeDasharray = `${S.xp * 100} 200`; for (const s of sprouts) s.classList.toggle('on', +s.dataset.at < S.xp);
        stroke.style.clipPath = brushed(S.boss * 100, .7); pots.textContent = S.potions;
        for (const k in parts) { const p = parts[k], c = S.cd[k] / S.total[k]; p.w.style.setProperty('--p', c * 360 + 'deg'); p.d.classList.toggle('wait', c > 0); p.n.textContent = c > 0 && S.total[k] > 1 ? Math.ceil(S.cd[k]) : ''; }
      },
      used(k) { parts[k]?.d.animate([{ rotate: '0deg' }, { rotate: '-9deg', scale: 1.12 }, { rotate: '5deg' }, { rotate: '0deg' }], { duration: 380 }); },
    };
  },
  bag(root, bag) {
    const cols = [1382, 1522, 1662], rows = [262, 424, 586];
    bag(root, {
      behind(r) {
        el('bg', r, img('book.jpg'));
        // the picture painted across the fold: moon, sea and the lighthouse, in washes with an uneven edge
        el('painting', r, `<svg viewBox="0 0 700 760" width="700" height="760"><defs>
          <filter id="wash" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="4" seed="8"/><feDisplacementMap in="SourceGraphic" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter>
          <filter id="bleed" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="3"/><feDisplacementMap in="SourceGraphic" scale="14"/></filter>
          <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d4a96"/><stop offset=".45" stop-color="#7a62b4"/><stop offset=".72" stop-color="#f08f8f"/><stop offset="1" stop-color="#ffcf8f"/></linearGradient>
          <clipPath id="disc"><circle cx="350" cy="360" r="306"/></clipPath></defs>
          <g filter="url(#wash)"><circle cx="350" cy="360" r="322" fill="#c99a4e" opacity=".5"/><g clip-path="url(#disc)"><rect width="700" height="520" fill="url(#sky2)"/>
            <circle cx="190" cy="215" r="62" fill="#fff3cf"/><circle cx="190" cy="215" r="92" fill="#fff3cf" opacity=".25"/>
            <path d="M520 262L20 330V380L520 280Z M520 262L700 200V250L520 280Z" fill="#ffe9b0" opacity=".55"/>
            <rect y="478" width="700" height="300" fill="#1f7f92"/><path d="M0 520Q60 496 120 520T240 520T360 520T480 520T600 520T720 520V760H0Z" fill="#2b9aa3"/><path d="M0 586Q70 556 140 586T280 586T420 586T560 586T700 586V760H0Z" fill="#46b8b4"/>
            <path d="M412 500Q470 440 540 452T700 486V520H400Z" fill="#46506f"/></g></g>
          <g filter="url(#bleed)"><path d="M494 462L506 288H546L560 462Z" fill="#fff0d6"/><path d="M503 330H549L552 370H500ZM497 412H556L559 452H494Z" fill="#d8475e"/><path d="M508 288V254H544V288Z" fill="#ffe28a"/><path d="M500 256L526 222L552 256Z" fill="#d8475e"/></g>
          <g class="ink"><path d="M494 462L506 288H546L560 462M500 288H553M508 288V254M544 288V254M500 256L526 222L552 256ZM526 222V208"/><path d="M80 520Q130 498 180 520M250 548Q300 524 350 548M130 600Q190 572 250 600M400 610Q450 586 500 610M500 556Q540 538 590 556"/><circle cx="190" cy="215" r="62"/>
            <path d="M330 130l10 6 10-6-6 10 6 10-10-6-10 6 6-10zM440 176l8 5 8-5-5 8 5 8-8-5-8 5 5-8zM300 250l7 4 7-4-4 7 4 7-7-4-7 4 4-7z"/></g></svg>`);
        el('pen', r, `<svg viewBox="0 0 1920 1080" width="1920" height="1080"><g class="gild">${flourish(424, 698)}${flourish(1504, 716)}${flourish(1504, 994)}</g>
          <g class="ink">${[0, 1, 2, 3].map(i => `<path class="dash" d="${line(420, 470, 262 + i * 106, 556, 14, 20)}"/>`).join('')}</g></svg>`);
        el('who', r, `<b>${HERO.name}</b><span>${HERO.title}</span>`);
        el('stats', r, STATS.map(([n, v]) => `<div><span>${n}</span><i></i><b>${v}</b></div>`).join('')); el('gold', r, `${icon('coin')}<b>${HERO.gold.toLocaleString('en-US')}</b>`);
        el('leaf3d', r, '<div class="front"></div><div class="back"></div>');
      },
      hero: { x: 960, feet: 992, h: 690 }, weapon: { x: 420, y: 382, size: 270 }, gems: [0, 1, 2, 3].map(i => ({ x: 262 + i * 106, y: 604, size: 88 })),
      things: rows.flatMap((y, j) => cols.map((x, i) => ({ x: x + [0, 6, -4][j], y: y + [0, 12, -6][i], size: 128 }))), pouch: [0, 1, 2, 3, 4, 5].map(i => ({ x: 1324 + i * 72, y: 778 + (i % 2) * 30, size: 76 })),
      tabs: [0, 1, 2, 3, 4, 5].map(i => ({ x: 355 + i * 242, y: 86, w: 212, h: 74 })),
      turn(r, swap) { r.classList.remove('turning'); void r.offsetWidth; r.classList.add('turning'); setTimeout(swap, 330); setTimeout(() => r.classList.remove('turning'), 800); },
    });
    return {};
  },
};
