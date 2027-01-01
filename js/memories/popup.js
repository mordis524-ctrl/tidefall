// THE FIRST MEMORY EXPLAINED, once for every hero. The same window as Nell's (js/nellCall/popup.js, css/nellCall.css): the world stands still behind it and stays in the picture. Words: js/data/memories.js.
import { DROP_PICTURE, SOULS } from '../data/soulBoard.js';
import { WORDS as W } from '../data/memories.js';
export function openMemoryPopup({ G, st, sfx, souls, done }) {
  const S = SOULS.find(s => s.id === (G.hero.soulBoard.left || G.hero.soulBoard.right || G.hero.soulBoard.joined[0])), d = document.createElement('dialog'), quiet = performance.now() + 450; let go = false;
  const stand = on => { G.paused = on; G.running = !on && !!G.hero && !st.dead; if (on) { G.moving = G.held = false; G.open?.fight.letGo(); } };
  d.className = 'ncPop mePop'; d.innerHTML = `<div class="ncPic"><img alt="" src="${DROP_PICTURE}"></div><div class="ncText"><h2></h2><p></p><div class="meGo"></div></div>`; d.querySelector('h2').textContent = W.title; d.querySelector('p').textContent = S ? W.with(S.name) : W.alone;
  const button = (text, run) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ncGo'; b.textContent = text; b.onclick = () => { if (performance.now() < quiet) return; sfx('cardTick', { volume: .7 }); run(); d.close(); }; d.querySelector('.meGo').append(b); return b; };
  const first = S ? button(W.open, () => { go = true; }) : button(W.ok, () => {}); if (S) button(W.later, () => {}).classList.add('meLater');
  d.addEventListener('cancel', e => { e.preventDefault(); if (performance.now() >= quiet) d.close(); }); d.addEventListener('close', () => { d.remove(); stand(false); st.invuln = Math.max(st.invuln || 0, 1); done?.(); if (go) souls(); });
  document.body.append(d); stand(true); d.showModal(); first.focus({ preventScroll: true }); return d;
}
