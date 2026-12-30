// THE SOUL BOARD, its words: names on the water, the soul one looks at, the two who come along, the buttons. Only the page, no rules. Look: css/soulBoard.css.
import { COSTS, FLAMES, FLAME_PICTURE, RAMP_AT } from '../data/soulBoard.js';
import { countOf, fusionOf, nextCost, partnersOf, spotsOf } from './rules.js';
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const KIND = ['Passive', 'Ability', 'Ultimate'], KEYS = { south: 'Enter', east: 'Esc', north: 'Tab', l2: 'Q', r2: 'E' };

export function createWords({ host, souls, base = '', act }) {
  const root = el('div', 'sbWords'), names = el('div', 'sbNames'), side = el('section', 'sbSide'), top = el('div', 'sbTop'), pair = el('div', 'sbPair'), keys = el('div', 'sbKeys'), say = el('div', 'sbSay'); root.append(names, side, top, pair, keys, say); host.append(root); say.setAttribute('role', 'status');
  const by = new Map(souls.map(s => [s.id, s])), tags = new Map(), rings = {}; let pad = false, last = '', held = -1;
  for (const s of souls) { const t = el('div', 'sbName', `<b></b><span class="sbPips"><i></i><i></i><i></i></span><em></em>`); t.firstChild.textContent = s.name; t.style.setProperty('--c', FLAMES[s.color].ramp[5]); t.hidden = true; names.append(t); tags.set(s.id, t); }
  const sign = (b, title = '') => pad ? `<img class="sbSign${/^[lr]2$/.test(b) ? ' wide' : ''}" src="${base}assets/ui/still/${b}.webp" alt="${title || b}">` : `<kbd>${KEYS[b]}</kbd>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // The flame with a face in it, once more for the page: the same grey picture, colored here.
  const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = base + u; });
  const N = 256, ready = load(FLAME_PICTURE).then(im => { const c = document.createElement('canvas'); c.width = c.height = N * 2; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, N * 2, N * 2); const A = g.getImageData(0, 0, N, N).data, B = g.getImageData(N, 0, N, N).data;
    for (const [name, f] of [...Object.entries(FLAMES), ['none', { ramp: Array(8).fill('#33505a') }]]) { const r = f.ramp.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), k = document.createElement('canvas'); k.width = k.height = N; const q = k.getContext('2d'), d = q.createImageData(N, N); for (let i = 0; i < N * N * 4; i += 4) { const v = A[i] / 255; let j = 1; while (j < 7 && v > RAMP_AT[j]) j++; const m = (v - RAMP_AT[j - 1]) / (RAMP_AT[j] - RAMP_AT[j - 1]); for (let x = 0; x < 3; x++) d.data[i + x] = r[j - 1][x] + (r[j][x] - r[j - 1][x]) * m; d.data[i + 3] = B[i] * (name === 'none' ? .45 : 1); } q.putImageData(d, 0, 0); rings[name] = k; } });
  const faces = new Map(), face = s => faces.get(s.id) || faces.set(s.id, load(s.face)).get(s.id);
  async function badge(box, s) { const cv = el('canvas'); cv.width = cv.height = N; box.prepend(cv); await ready; const g = cv.getContext('2d'); g.drawImage(rings[s ? s.color : 'none'], 0, 0); if (!s) return; const im = await face(s), R = N * .25, x = N / 2, y = N * .592, w = R * 2.12; g.globalCompositeOperation = 'destination-over'; g.save(); g.beginPath(); g.arc(x, y, R * 1.02, 0, 7); g.clip(); g.drawImage(im, x - w / 2, y - w / 2 - N * .012, w, w); g.fillStyle = '#06141d'; g.fillRect(0, 0, N, N); g.restore(); }

  const drops = (n, full) => `<span class="sbDrops">${`<i class="${full ? 'on' : ''}"></i>`.repeat(n)}</span>`;
  function draw(st, { id, mode, spot, single }) {
    root.dataset.mode = mode; const s = by.get(id), sel = mode === 'close';
    for (const [k, t] of tags) { t.hidden = !st.joined.includes(k); t.classList.toggle('me', k === id); const f = spotsOf(st, k), n = f.filter(Boolean).length; [...t.children[1].children].forEach((e, i) => e.classList.toggle('on', i < n)); t.children[2].textContent = st.left === k ? 'Left' : st.right === k ? 'Right' : ''; }
    const key = JSON.stringify([st, id, mode, spot, pad]); if (key === last) return; const was = last ? JSON.parse(last) : []; last = key;
    if (s && sel) {
      const f = spotsOf(st, id), cost = nextCost(st, id), mates = partnersOf(souls, id).filter(k => st.joined.includes(k)); if (was[1] !== id || was[2] !== mode) { side.classList.remove('in'); void side.offsetWidth; side.classList.add('in'); } side.style.setProperty('--c', FLAMES[s.color].ramp[5]); side.style.setProperty('--g', FLAMES[s.color].glow);
      side.innerHTML = `<h2>${esc(s.name)}</h2><p class="who">${esc(s.who)}</p>` + ['passive', 'ability', 'ultimate'].map((k, i) => `<button class="sbSpot${i === spot ? ' me' : ''}${f[i] ? ' full' : ''}${!f[i] && st.memories < cost ? ' far' : ''}" data-i="${i}"><span class="sbDrop"><i></i><u></u></span><span class="sbText"><small>${KIND[i]}</small><b>${esc(s[k].name)}</b><span>${esc(s[k].text)}</span><em>${f[i] ? '' : drops(cost)}${esc(s.spots[i].text)}</em></span></button>`).join('')
        + mates.map(k => { const F = fusionOf(souls, id, k); return `<div class="sbFuse" data-k="${k}"><span><small>Together with ${esc(by.get(k).name)}</small><b>${esc(F.name)}</b></span></div>`; }).slice(0, 1).join('');
      for (const b of side.querySelectorAll('.sbSpot')) { const i = +b.dataset.i; b.onpointerenter = () => act.spot(i); b.onpointerdown = e => { if (e.button) return; act.spot(i); act.press(true); }; b.onpointerup = b.onpointerleave = () => act.press(false); b.tabIndex = -1; }
      for (const d of side.querySelectorAll('.sbFuse')) badge(d, by.get(d.dataset.k));
    }
    top.innerHTML = `<span class="sbDrops"><i class="on"></i></span><b>${st.memories}</b><span>${st.memories === 1 ? 'memory' : 'memories'}</span>`;
    const F = fusionOf(souls, st.left, st.right), P = JSON.stringify([st.left, st.right, pad, st.joined.length > 1]); if (pair.dataset.k !== P) { pair.dataset.k = P; pair.innerHTML = '';
      for (const sd of ['left', 'right']) { const q = by.get(st[sd]), b = el('button', 'sbHand ' + sd + (q ? '' : ' none'), `<span>${sign(sd === 'left' ? 'l2' : 'r2')}<b>${q ? esc(q.name) : sd === 'left' ? 'Left' : 'Right'}</b></span>`); b.tabIndex = -1; b.onclick = () => act.take(sd); badge(b, q); pair.append(b); }
      if (F) { const b = el('div', 'sbBond', `<small>Fused ultimate</small><b>${esc(F.name)}</b>`); b.style.setProperty('--a', FLAMES[by.get(st.left).color].ramp[5]); b.style.setProperty('--b', FLAMES[by.get(st.right).color].ramp[5]); pair.append(b); } }
    const f = s ? spotsOf(st, id) : [], can = s && sel && !f[spot] && st.memories >= nextCost(st, id), n = nextCost(st, id);
    const hint = (b, w, fn, off) => `<button data-b="${b}" data-f="${fn}"${off ? ' class="off"' : ''} tabindex="-1">${sign(b)}<span>${w}</span></button>`;
    keys.innerHTML = sel ? (f[spot] ? '' : hint('south', can ? `Hold: put in ${n === 1 ? 'a memory' : n + ' memories'}` : `Needs ${n} ${n === 1 ? 'memory' : 'memories'}`, 'press', !can)) + (single ? '' : hint('east', 'All souls', 'back')) : hint('south', 'Look closer', 'open') + (st.joined.length > 14 ? hint('north', 'Zoom', 'zoom') : '');
    for (const b of keys.children) { const w = b.dataset.f; if (w === 'press') { b.onpointerdown = () => act.press(true); b.onpointerup = b.onpointerleave = () => act.press(false); } else b.onclick = () => act[w](); }
  }
  return {
    root, tags, draw, ready: Promise.all([ready, ...['nell'].map(k => by.get(k) && face(by.get(k)))]), get pad() { return pad; }, set pad(v) { if (v !== pad) { pad = v; root.classList.toggle('pad', v); } },
    count(n) { const b = top.querySelector('b'); if (b) b.textContent = n; },
    hold(k) { if (k === held) return; held = k; const b = side.querySelector('.sbSpot.me'); b?.style.setProperty('--hold', k); b?.classList.toggle('pull', k > 0); },
    // where the memory leaves from: the counter
    counter() { const r = top.querySelector('i')?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth * .9, y: 60 }; },
    landed(i) { const b = side.querySelector(`.sbSpot[data-i="${i}"]`); b?.classList.add('lit'); },
    joined(s) { say.innerHTML = `<b>${esc(s.name)}</b><span>is with you now</span>`; say.style.setProperty('--c', FLAMES[s.color].ramp[5]); say.classList.remove('on'); void say.offsetWidth; say.classList.add('on'); },
    frame(view, { mode, id, hide }) { const k = Math.min(1.25, Math.max(.80, (view.place(id ?? souls[0].id, 1, .5)?.x - view.place(id ?? souls[0].id, 1, -.5)?.x) / 150 || 1)); names.style.setProperty('--k', k.toFixed(3)); names.classList.toggle('off', !!hide);
      for (const [q, t] of tags) { if (t.hidden) continue; const o = view.list.get(q), p = view.ringOf(q), a = (o.lit < .9 ? 0 : 1) * (mode === 'close' ? 0 : 1); t.style.opacity = a; t.style.transform = `translate(${p.x.toFixed(1)}px,${(p.y + p.r * 1.33).toFixed(1)}px) translate(-50%,0) scale(${(q === id ? 1.22 : 1)})`; } },
    dispose() { root.remove(); },
  };
}
