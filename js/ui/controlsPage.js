// CONTROLS, a page of its own in the pause menu (the owner, Dec 28): every button and what it does, for whoever forgot, or comes back after a week. It opens over the pause and closes
// back to it. The list is the one Settings has (js/controls/scheme.js), so a changed button is right here too, with the controller's signs or the keys, whichever is in use.
//   addControlsPage()     once, from js/game/start.js. Nothing is built before he opens it for the first time
import { onPad, padKeys, scheme } from '../controls/scheme.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const CSS = `#tfControls{--k:clamp(14px,min(1.05vw,1.9vh),32px);position:fixed;inset:0;margin:auto;width:min(94vw,calc(var(--k)*50));height:max-content;max-height:92vh;overflow:auto;border:0;padding:calc(var(--k)*1.2);background:none;color:#eaf6f7;font:500 calc(var(--k)*1.2)/1.3 Figtree,Nunito,padKeys,system-ui,sans-serif;text-shadow:0 0 10px #020a10;outline:0;z-index:200}
#tfControls::backdrop{background:radial-gradient(70% 75% at 50% 50%,#030b12 0,#04121bfc 60%,#04121bf2 100%)}
#tfControls h2{margin:0 0 .7em;text-align:center;font:600 calc(var(--k)*2.6)/1.1 'Reem Kufi',Figtree,sans-serif;color:#f0d58c}
#tfControls .list{display:grid;grid-template-columns:1fr 1fr;gap:0 calc(var(--k)*3.4)}#tfControls .list div{display:flex;align-items:center;justify-content:space-between;gap:1em;min-height:2.35em;border-bottom:1px solid #8fc4cf33}
#tfControls .list b{font-family:inherit;font-weight:700;color:#fff;white-space:nowrap}html.padOn #tfControls .list b{font-size:1.6em;line-height:1}
#tfControls .acts{display:flex;justify-content:center;margin-top:calc(var(--k)*1.4)}#tfControls button{border:0;border-radius:99px;padding:.42em 1.8em;font:600 calc(var(--k)*1.35)/1.2 'Reem Kufi',Figtree,sans-serif;color:#04121b;background:linear-gradient(#e6fbfd,#9fdbe4);cursor:pointer;text-shadow:none;width:auto;min-width:0;min-height:0;margin:0;word-spacing:.18em}#tfControls button:focus-visible{outline:3px solid #dffcff;outline-offset:4px}
@media (max-width:760px){#tfControls .list{grid-template-columns:1fr}}`;
export function addControlsPage() {
  const after = document.getElementById('pSettings'); if (!after || document.getElementById('pControls')) return; let page = null, list = null, back = null; const b = el('button', 'alt', 'Controls'); b.id = 'pControls'; b.type = 'button'; after.after(b);
  const paint = () => { if (page?.open) list.replaceChildren(...(padKeys()?.help() ?? scheme().help).map(([what, key]) => { const r = el('div'); r.append(el('span', '', what), el('b', '', key)); return r; })); }; onPad(paint); addEventListener('tf-signs', () => setTimeout(paint));
  b.addEventListener('click', () => {
    if (!page) { const s = el('style'); s.textContent = CSS; document.head.append(s); page = el('dialog'); page.id = 'tfControls'; list = el('div', 'list'); back = el('button', '', 'Back'); back.type = 'button'; const acts = el('div', 'acts'); acts.append(back); page.append(el('h2', '', 'Controls'), list, acts); back.addEventListener('click', () => page.close()); page.addEventListener('close', () => b.focus({ preventScroll: true })); page.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); page.close(); } }); document.body.append(page); }
    page.showModal(); paint(); back.focus({ preventScroll: true });
  });
}
