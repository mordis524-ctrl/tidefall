// PHOTO MODE, what is on the screen: keys, shapes and the jump list. All html, so it is never in a picture. H hides it.
const CSS = `
body.photoMode>canvas:not(.photoCanvas),body.photoMode>:not(canvas):not(#photo):not(#photoNote):not(#photoFrame):not(#load):not(#fpsMeter):not(script):not(style){display:none!important}
#photo{position:fixed;inset:0;z-index:96;pointer-events:none;color:#f4fffd;font:700 16px/1.45 Nunito,system-ui,sans-serif;display:none}body.photoMode #photo{display:block}
#photo.off>*{display:none!important}
#photo .box{position:absolute;background:#07122ed0;border:2px solid #7fe6dcb0;border-radius:16px;padding:12px 16px;pointer-events:auto}
#photo .keys{left:16px;bottom:16px}#photo .keys table{border-spacing:0}#photo .keys td{padding:1px 14px 1px 0}#photo .keys td:last-child{color:#ffe08a;padding-right:0}
#photo h2,#photo h3{margin:0 0 6px;font:700 20px/1.2 Fraunces,Georgia,serif;color:#ffe08a}#photo h3{margin-top:12px;font-size:17px}
#photo .go{right:16px;top:16px;bottom:16px;width:min(330px,32vw);overflow:auto;display:none}#photo.list .go{display:block}
#photo button{display:block;width:100%;margin:0 0 4px;padding:6px 12px;border:0;border-radius:10px;background:#1b3b66;color:#f4fffd;font:inherit;text-align:left;cursor:pointer}#photo button:is(:hover,:focus-visible){background:#2d6b95}
#photo .shapes{left:50%;top:16px;transform:translateX(-50%);display:flex;gap:8px;padding:8px}#photo .shapes button{width:auto;margin:0;white-space:nowrap}#photo .shapes button.on{background:#ffe08a;color:#1b2440}
#photo .ice{left:16px;top:16px;color:#bfefff;display:none}#photo.ice .ice{display:block}#photo.acts .ice{left:346px}#photo.acts .keys,#photo.acts .click{display:none}
#photo .click{left:50%;bottom:16px;transform:translateX(-50%);pointer-events:none}#photo .click{transition:opacity .6s}#photo.looked .click{opacity:0}`;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
export function createPanel({ words, shapes, list, zone, zones, go, shape, shot }) {
  const root = el('div', 'list'), keys = el('div', 'box keys'), table = el('table'), side = el('div', 'box go'), bar = el('div', 'box shapes'), picks = {}; root.id = 'photo'; root.append(el('style', '', CSS));
  const press = (text, f) => { const b = el('button', '', text); b.type = 'button'; b.onclick = () => { f(); b.blur(); }; return b; };
  keys.append(el('h2', '', words.title)); for (const r of words.keys) { const tr = el('tr'); for (const t of r) tr.append(el('td', '', t)); table.append(tr); } keys.append(table); keys.title = words.pad;
  for (const [k, s] of Object.entries(shapes)) bar.append(picks[k] = press(s.name, () => shape(k))); bar.append(press('Picture', shot));
  side.append(el('h2', '', words.jumps)); for (const kind of ['sights', 'bosses', 'camps']) { const of = list.filter(p => p.kind === kind); if (!of.length) continue; side.append(el('h3', '', kind === 'sights' ? zones[zone]?.name || words.sights : words[kind])); for (const p of of) side.append(press(p.name, () => go(p))); }
  side.append(el('h3', '', words.away)); for (const [id, z] of Object.entries(zones)) if (id !== zone) side.append(press(z.name, () => { location.search = '?photo&zone=' + id; }));
  root.append(keys, side, bar, el('div', 'box ice', words.frozen), el('div', 'box click', words.click)); document.body.append(root);
  const turn = (c, on) => root.classList.toggle(c, on);
  return { root, get open() { return root.classList.contains('list'); }, jumps: () => turn('list'), hide: () => turn('off'), frozen: on => turn('ice', on), looked: () => turn('looked', true)/* once he has dragged, the line is not needed any more */, shape(k) { for (const q in picks) picks[q].classList.toggle('on', q === k); } };
}
