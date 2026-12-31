// THE POP-UP after a soul has joined: the world stands still behind it and stays in the picture, nothing goes dark. One page after the other. Words: POPUP in js/data/nellCall.js. A real <dialog>, so js/controls/padMenu.js runs it with a controller by itself.
import { GO } from '../data/nellCall.js';
import { SOULS } from '../data/soulBoard.js';
import { signOf } from './hud.js';

export function openPopup({ G, st, sfx, pages, done }) {
  const NELL = SOULS.find(s => s.id === 'nell'), d = document.createElement('dialog'), stand = on => { G.paused = on; G.running = !on && !!G.hero && !st.dead; if (on) { G.moving = G.held = false; G.open?.fight.letGo(); } }; d.className = 'ncPop'; let i = 0, quiet = performance.now() + 450;
  function page() {
    const p = pages[i]; d.innerHTML = `<div class="ncPic"><img alt="" src="${NELL.face}"></div><div class="ncText"><h2></h2>${p.text ? '<p></p>' : ''}${(p.rows || []).map(([k, name, text]) => `<div class="ncRow"><img alt="" src="assets/icons/${NELL[k === 'ult' ? 'ultimate' : 'ability'].icon}.webp"><div><h3>${name} <span class="ncSign">${signOf(k === 'ult' ? 'soulUlt' : 'soulHeal')}</span></h3><p>${text}</p></div></div>`).join('')}<button type="button" class="ncGo"></button></div>`;
    d.querySelector('h2').textContent = p.title; if (p.text) d.querySelector('.ncText>p').textContent = p.text; const b = d.querySelector('.ncGo'); b.textContent = GO; b.onclick = next; b.focus({ preventScroll: true });
  }
  function next() { if (performance.now() < quiet) return; quiet = performance.now() + 250; sfx('cardTick', { volume: .7 }); if (++i < pages.length) return page(); d.close(); }          // a moment of sleep, so the button that ended the talk doesn't click it away
  d.addEventListener('cancel', e => { e.preventDefault(); next(); }); d.addEventListener('close', () => { d.remove(); stand(false); st.invuln = Math.max(st.invuln || 0, 1); done?.(); });
  document.body.append(d); page(); stand(true); d.showModal(); sfx('soulChime', { volume: .7 }); d.querySelector('.ncGo').focus({ preventScroll: true }); return d;
}
