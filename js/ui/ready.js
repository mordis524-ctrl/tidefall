// "ARE YOU READY?", the window. It only shows what it is told.
//   const w = createReady({ sfx });
//   w.show({ title, text, people: [{ name, ok }], count, yes, no, labels })     again with new values = the same window, updated. people and count may be missing
//   w.close(), w.on
import { READY } from '../data/ready.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
export function createReady({ sfx = () => {} } = {}) {
  const box = el('div', 'screen dim'); box.id = 'readyAsk'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'readyTitle');
  const panel = el('div', 'panel'), title = el('h2'), text = el('p'), list = el('ul'), count = el('div', 'rdCount'), row = el('div', 'row'), yes = el('button', 'rdYes'), no = el('button', 'alt rdNo');
  title.id = 'readyTitle'; yes.type = no.type = 'button'; count.setAttribute('role', 'status'); row.append(yes, no); panel.append(title, text, list, count, row); box.append(panel); document.body.append(box);
  let now = null, last = -1;
  const set = (n, v) => { if (n.textContent !== v) n.textContent = v; };
  const press = k => { const f = now?.[k]; if (!f || (k === 'yes' ? yes : no).hidden) return; sfx('uiClick|ribbon'); f(); };
  yes.onclick = () => press('yes'); no.onclick = () => press('no');
  for (const t of ['pointerdown', 'mousedown']) box.addEventListener(t, e => e.stopPropagation());
  // the game's own keys rest while it is open. Enter = yes, Escape = no
  addEventListener('keydown', e => {
    if (!now || e.ctrlKey || e.metaKey || e.altKey || e.code === 'Tab' || e.code === 'F8') return; e.stopImmediatePropagation();
    if (e.code === 'Escape') { e.preventDefault(); press('no'); } else if ((e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat) { e.preventDefault(); press(document.activeElement === no ? 'no' : 'yes'); } else if (e.code === 'Space') e.preventDefault();
  }, true);
  return {
    get on() { return !!now; }, state: () => now && { title: title.textContent, text: text.textContent, people: [...list.children].map(x => x.textContent), count: count.textContent, yes: !yes.hidden, no: no.textContent },
    show(o) {
      const fresh = !now; now = o; set(title, o.title); set(text, o.text || ''); const L = o.labels || {};
      const people = o.people || []; list.hidden = !people.length; while (list.children.length > people.length) list.lastChild.remove(); while (list.children.length < people.length) { const li = el('li'); li.append(el('i'), el('b'), el('span')); list.append(li); }
      people.forEach((p, i) => { const li = list.children[i]; if (p.ok && !li.classList.contains('ok') && !fresh) sfx('comboReady'); li.classList.toggle('ok', !!p.ok); set(li.children[1], p.name); set(li.children[2], p.ok ? READY.ok : READY.open); });
      const n = o.count == null ? -1 : Math.max(0, Math.ceil(o.count)); if (n !== last) { last = n; count.hidden = n < 0; set(count, n < 0 ? '' : n ? String(n) : READY.go); if (n >= 0) { count.classList.remove('hit'); void count.offsetWidth; count.classList.add('hit'); sfx(n ? 'cardTick' : 'reveal3'); } }
      yes.hidden = !o.yes; no.hidden = !o.no; set(yes, L.yes || READY.yes); set(no, L.no || READY.no);
      if (fresh) { box.classList.add('on'); sfx('uiOpen|pickup'); (yes.hidden ? no : yes).focus({ preventScroll: true }); }
    },
    close() { if (!now) return; now = null; last = -1; box.classList.remove('on'); if (box.contains(document.activeElement)) document.activeElement.blur(); },
  };
}
export const wordsFor = (id, place) => { const W = READY.places[id]; return W || Object.fromEntries(Object.entries(READY.places.other).map(([k, v]) => [k, v.replace('{place}', place || '')])); };
