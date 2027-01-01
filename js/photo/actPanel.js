// PHOTO MODE, the box on the left while somebody is looked at: what he can do, and the clock. All html, so it is never in a picture.
import { ACT, SAY } from '../data/photoActs.js';
const CSS = `
#photo .acts{left:16px;top:16px;bottom:16px;width:310px;box-sizing:border-box;overflow:auto;display:none}#photo.acts .acts{display:block}
#photo .acts .row{display:flex;gap:6px;margin:0 0 6px}#photo .acts .row button{flex:1;width:auto;margin:0;padding:6px 4px;text-align:center}
#photo .acts button[aria-pressed=true]{background:#ffe08a;color:#1b2440}#photo .acts button:disabled{opacity:.5;cursor:default;background:#1b3b66}
#photo .acts small{display:block;font-size:14px;font-weight:600;color:#bfefff}#photo .acts p{margin:0 0 8px;font-size:15px;color:#bfefff}#photo .acts table{border-spacing:0;margin-top:10px;font-size:14px}#photo .acts td{padding:0 12px 0 0}#photo .acts td:last-child{color:#ffe08a;padding:0}`;
export function createActPanel({ acts, clock, root, freeze, speed, back, onward, free }) {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }, box = el('div', 'box acts'); root.append(el('style', '', CSS), box);
  const press = (text, f, on, note) => { const b = el('button', '', text); b.type = 'button'; if (on !== undefined) b.setAttribute('aria-pressed', !!on); if (note) b.append(el('small', '', note)); b.onclick = () => { f(); b.blur(); }; return b; }, row = (...all) => { const r = el('div', 'row'); r.append(...all); return r; };
  let was = '';
  function show() {
    const w = acts.who; root.classList.toggle('acts', !!w); if (!w) { was = ''; return; } const now = [w.name, acts.state, acts.move?.id, acts.last?.id, acts.repeat, clock.still, clock.speed, w.stage, w.moves.length, acts.own].join('|'); if (now === was) return; was = now; const top = box.scrollTop; box.replaceChildren(el('h2', '', w.name), el('p', '', SAY.aim));
    box.append(row(press(SAY.repeat, () => { acts.repeat = !acts.repeat; }, acts.repeat), press(clock.still ? SAY.go : SAY.freeze, () => freeze(!clock.still), clock.still)), row(press(SAY.back, back), press(SAY.on, onward)), row(...ACT.slow.map(s => press(SAY.speed(s), () => speed(s), clock.speed === s))));
    if (w.stages > 1) box.append(el('h3', '', SAY.stage), row(...Array.from({ length: w.stages }, (_, i) => press(String(i + 1), () => acts.stage(i + 1), w.stage === i + 1))));
    const list = kind => w.moves.filter(m => m.kind === kind).map(m => { const ok = acts.able(m), b = press(m.name, () => acts.play(m.id), acts.last === m && acts.state !== 'rest', ok ? '' : SAY.room); b.disabled = !ok; return b; });
    const own = list('attack'); box.append(el('h3', '', SAY.attacks), ...(own.length ? own : [el('p', '', SAY.none)])); const more = list('also'); if (more.length) box.append(el('h3', '', SAY.more), ...more);
    const t = el('table'); for (const r of SAY.keys) { const tr = el('tr'); for (const c of r) tr.append(el('td', '', c)); t.append(tr); } box.append(t, press(SAY.free, free)); box.scrollTop = top;
  }
  return { show };
}
