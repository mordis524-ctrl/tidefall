// THE END OF THE DEMO (switch `evershore`), in Hoist: a while after Hank's last words a short thank-you, once for every hero. Then he may walk on. Words: END in js/data/evershore.js.
import { DEMO, END } from '../data/evershore.js';
import { leave } from '../ui/loading.js';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const time = s => { const m = Math.max(1, Math.round(s / 60)), h = Math.floor(m / 60), r = m % 60; return h ? h + (h === 1 ? ' hour' : ' hours') + (r ? ' and ' + r + (r === 1 ? ' minute' : ' minutes') : '') : m + (m === 1 ? ' minute' : ' minutes'); };
const CSS = `#evershoreEnd{position:fixed;inset:0;z-index:70;display:grid;place-items:center;color:#fffaf0;font-family:Nunito,system-ui,sans-serif;text-align:center;background:radial-gradient(ellipse at 50% 42%,#1b2a5ad9,#0a1430f2);opacity:0;transition:opacity 1.1s}
#evershoreEnd.on{opacity:1}#evershoreEnd>div{width:min(760px,88vw);transform:translateY(14px);transition:transform 1.3s cubic-bezier(.2,.7,.2,1)}#evershoreEnd.on>div{transform:none}
#evershoreEnd small{display:block;font-size:clamp(16px,1.5vw,24px);font-weight:700;letter-spacing:.04em;color:#ffd58a}#evershoreEnd h2{margin:.25em 0 .5em;font:700 clamp(40px,5.2vw,86px)/1.05 Fraunces,Georgia,serif;color:#fffdf2;text-shadow:0 0 38px #ffb87a88,0 4px 18px #0008}
#evershoreEnd p{margin:0 auto .8em;max-width:34em;font-size:clamp(19px,1.65vw,28px);line-height:1.45;text-wrap:balance}#evershoreEnd .who{margin:1.2em 0 1.5em;font-size:clamp(17px,1.4vw,24px);color:#bfe9ec;font-weight:700}
#evershoreEnd button{margin:.3em .4em;padding:.65em 1.5em;border-radius:99px;border:2px solid #ffe2a8;font:800 clamp(18px,1.45vw,25px) Nunito,system-ui,sans-serif;cursor:pointer;color:#fff;background:#24336e}#evershoreEnd button.main{color:#3a2410;background:linear-gradient(#ffe9b0,#f6b765)}#evershoreEnd button:focus-visible,#evershoreEnd button:hover{outline:3px solid #7ef0ff;outline-offset:3px}`;
export function createEnding({ G, st, save, sfx, quiet }) {
  let t = 0, page = null, was = null;
  function open() {
    const h = G.hero; h.evershoreEnd = 1; save(); was = G.running; G.running = false; G.paused = true; G.moving = G.held = false; document.exitPointerLock?.();
    page = el('section'); page.id = 'evershoreEnd'; page.setAttribute('role', 'dialog'); page.setAttribute('aria-label', END.title); page.append(el('style', '', CSS)); const box = el('div'); page.append(box);
    box.append(el('small', '', END.small), el('h2', '', END.title), ...END.lines.map(l => el('p', '', l)), el('div', 'who', `${h.name}, level ${st.lvl}. ${time(h.playTime || 0)} on Halfstorm.`));
    const stay = el('button', 'main', END.stay), out = el('button', '', END.leave); stay.type = out.type = 'button'; box.append(stay, out); document.body.append(page); requestAnimationFrame(() => page?.classList.add('on')); setTimeout(() => page?.classList.add('on'), 60); setTimeout(() => stay.focus({ preventScroll: true }), 900); sfx('soulChime', { volume: .7 });
    stay.onclick = close; out.onclick = () => { save(); leave(DEMO.title); location.replace('?' + DEMO.param); };
    page.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); close(); } });
  }
  function close() { const p = page; if (!p) return; page = null; p.classList.remove('on'); p.style.pointerEvents = 'none'; setTimeout(() => p.remove(), 1200); G.paused = false; G.running = !!G.hero && !st.dead; }
  return { open, get on() { return !!page; }, update(dt) { const h = G.hero; if (page || !h || h.evershoreEnd || h.quests?.[END.quest]?.out !== END.out || !quiet()) { t = 0; return; } if ((t += dt) > END.wait) open(); } };
}
