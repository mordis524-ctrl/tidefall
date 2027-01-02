// THE TWO PAGES OF THE SMALL DEMO (KEEPDEMO): the controls before the first step, and the thank-you after the Tollkeeper. Words: START and END in js/data/keepDemo.js.
// They stand over the game and hold it still. The keys and a controller both work on them (js/data/controller.js knows #keepPage).
import { onPad, padKeys, scheme } from '../controls/scheme.js';
import { END, KEEP_DEMO, START } from '../data/keepDemo.js';

const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const CSS = `#keepPage{--k:clamp(13px,min(1.02vw,1.85vh),30px);position:fixed;inset:0;z-index:70;display:grid;place-items:center;overflow:auto;color:#eef8f8;font:500 calc(var(--k)*1.25)/1.4 Figtree,Nunito,padKeys,system-ui,sans-serif;text-align:center;background:radial-gradient(75% 80% at 50% 48%,#04121bf0 0,#04121be0 55%,#04121ba8 100%);opacity:0;transition:opacity .5s}
#keepPage.on{opacity:1}#keepPage>div{width:min(94vw,calc(var(--k)*60));padding:calc(var(--k)*1.2) 0}#keepPage small{display:block;font-size:calc(var(--k)*1.2);font-weight:600;color:#9fdbe4}
#keepPage h2{margin:.1em 0 .25em;font:600 calc(var(--k)*3.5)/1.08 'Reem Kufi',Figtree,sans-serif;color:#f0d58c}#keepPage p{margin:0 auto .6em;max-width:36em;font-size:calc(var(--k)*1.4);text-wrap:balance}
#keepPage .list{display:grid;grid-template-columns:1fr 1fr;gap:0 calc(var(--k)*3.2);margin:calc(var(--k)*1.1) 0 calc(var(--k)*.9);text-align:left}#keepPage .list div{display:flex;align-items:center;justify-content:space-between;gap:1.4em;min-height:2.15em;border-bottom:1px solid #8fc4cf33}
#keepPage .list b{font-family:inherit;font-weight:700;color:#fff;text-align:right}html.padOn #keepPage .list b{font-size:1.55em;line-height:1}#keepPage .note{font-size:calc(var(--k)*1.15);color:#b9d9de}
#keepPage .acts{display:flex;flex-wrap:wrap;justify-content:center;gap:calc(var(--k)*.8);margin-top:calc(var(--k)*1.2)}#keepPage :is(button,a){box-sizing:border-box;width:auto;min-width:0;min-height:0;margin:0;border:0;border-radius:99px;padding:.48em 1.7em;font:600 calc(var(--k)*1.4)/1.2 'Reem Kufi',Figtree,sans-serif;text-decoration:none;cursor:pointer;color:#dff3f6;background:#1b4552;text-shadow:none}
#keepPage :is(button,a).main{color:#04121b;background:linear-gradient(#e6fbfd,#9fdbe4)}#keepPage :is(button,a):is(:focus-visible,:hover){outline:3px solid #f0d58c;outline-offset:3px}
@media (max-width:760px){#keepPage .list{grid-template-columns:1fr}}`;
const SKIP = /^(Map|Journal|Guilds|Show the whole)/;          // what this demo doesn't have
let page = null;
export const pageOpen = () => !!page;
function put(name, build, { hold, go, esc }) {
  page = el('section'); page.id = 'keepPage'; page.setAttribute('role', 'dialog'); page.setAttribute('aria-modal', 'true'); page.setAttribute('aria-label', name); page.append(el('style', '', CSS)); const box = el('div'); page.append(box); build(box);
  const mine = page; for (const t of ['pointerdown', 'mousedown', 'wheel']) page.addEventListener(t, e => e.stopPropagation()); hold(); document.exitPointerLock?.(); document.body.append(page); requestAnimationFrame(() => mine.classList.add('on')); setTimeout(() => { mine.classList.add('on'); mine.querySelector('.main')?.focus({ preventScroll: true }); }, 60);
  mine.close = () => { if (page !== mine) return; page = null; mine.classList.remove('on'); mine.style.pointerEvents = 'none'; if (mine.contains(document.activeElement)) document.activeElement.blur(); setTimeout(() => mine.remove(), 600); go(); }; mine.esc = esc; return mine;
}
addEventListener('keydown', e => { if (!page && e.code === 'Tab' && !document.querySelector('.screen.on, dialog[open], #inv.open')) e.preventDefault(); });          // there is no map here: Tab does nothing instead of walking through the browser
// the game's own keys rest while a page is up. The page's buttons take Enter and Space by themselves
addEventListener('keydown', e => { if (!page || e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key)) return; e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); if (page.esc) page.close(); } }, true);

export function startPage({ hold, go, back, startOver }) {
  const short = t => START.words.reduce((a, [x, y]) => a.replace(x, y), t), list = el('div', 'list'), tip = el('p', 'note', START.pad), paint = () => { tip.hidden = !!padKeys(); list.replaceChildren(...(padKeys()?.help() ?? scheme().help).filter(([what]) => !SKIP.test(what)).map(([what, key]) => { const r = el('div'); r.append(el('span', '', short(what)), el('b', '', key)); if (/^\{|pad-ic|[\uE000-\uF8FF]/.test(key)) return r; r.lastChild.textContent = short(key); return r; })); };
  const p = put(START.title, box => { box.append(el('small', '', END.small), el('h2', '', START.title), el('p', '', back ? START.back : START.text), list, tip, el('p', 'note', START.more)); const a = el('div', 'acts'), b = el('button', 'main', START.go); b.type = 'button'; b.onclick = () => p.close(); a.append(b); if (back) { const o = el('button', '', START.again); o.type = 'button'; o.onclick = startOver; a.append(o); } box.append(a); }, { hold, go, esc: true });
  paint(); onPad(() => { if (p.isConnected) paint(); }); addEventListener('tf-signs', () => setTimeout(paint)); return p;
}
const long = s => { const m = Math.max(1, Math.round(s / 60)), h = Math.floor(m / 60), r = m % 60; return (h ? h + (h === 1 ? ' hour' : ' hours') + (r ? ' and ' : '') : '') + (r || !h ? r + (r === 1 ? ' minute' : ' minutes') : ''); };
export function endPage({ hold, go, score, startOver }) {
  const p = put(END.title, box => {
    box.append(el('small', '', END.small), el('h2', '', END.title), ...END.lines.map(l => el('p', '', l)), el('p', 'note', (score.falls ? END.time : END.never).replace('{time}', long(score.time)).replace('{falls}', score.falls === 1 ? END.once : END.times.replace('{n}', score.falls))));
    const a = el('div', 'acts'), link = (text, url, cls) => { if (!url) return; const l = el('button', cls, text); l.type = 'button'; l.onclick = () => { const w = window.open(url, '_blank'); if (w) w.opener = null; else location.assign(url); /* a controller's press may not open a new tab */ }; a.append(l); }, button = (text, run) => { const b = el('button', '', text); b.type = 'button'; b.onclick = run; a.append(b); };
    link(END.ask, KEEP_DEMO.questions, 'main'); link(END.page, KEEP_DEMO.facebook); button(END.again, startOver); button(END.stay, () => p.close()); box.append(a);
  }, { hold, go, esc: true }); return p;
}
