// THE ROW OF BUFFS AND STATUS EFFECTS: small sea glass pearls. The same row for the hero (above his health bar), the boss (under his bar)
// and the friend in co-op (under theirs). What a status is called, its icon and its sentence: js/data/statuses.js.
//   good  round, sea green or gold rim            bad  pointed (a diamond), red rim
//   the rim empties as the time runs out, a number = stacks, it blinks softly in the last 2 seconds; pointing at one tells everything
// const row = createStatusRow({ className, most, foe, split })   row.el goes anywhere on the page
//   most = how many are shown before the least important ones fold into "+3"    foe = the sentences about someone else
//   clearOf = a CSS selector: the bubble with the words stands above these too
//   split = good ones and bad ones in two groups (the hero: left and right of the abilities)
// row.update(list, dt)   list = status.list(who), every frame
import { icon } from '../ui/icons.js';
import { STATUS_ROW as K } from '../data/statusRow.js';
import { keyLabel } from '../controls/scheme.js';
import { still } from './glassTide.js';

const SHAPE = { good: 'M32 5 A27 27 0 0 1 32 59 A27 27 0 0 1 32 5Z', bad: 'M32 2.5 Q35 2.5 37.6 5 L59 26.4 Q61.5 29 61.5 32 Q61.5 35 59 37.6 L37.6 59 Q35 61.5 32 61.5 Q29 61.5 26.4 59 L5 37.6 Q2.5 35 2.5 32 Q2.5 29 5 26.4 L26.4 5 Q29 2.5 32 2.5Z' };
let made = 0;
function pearl(s) {
  const b = document.createElement('div'), d = s.def, side = d.good ? 'good' : 'bad', id = 'srG' + ++made, C = K[side], p = SHAPE[side], rim = d.rest ? K.rest : d.good && d.weight >= K.goldFrom ? K.gold : C.rim;
  b.className = `sr ${side}${d.rest ? ' rest' : ''}`; b.dataset.id = s.id;
  b.innerHTML = `<svg class="glass" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="${id}" cx=".5" cy=".86" r=".8"><stop offset="0" stop-color="${d.color}" stop-opacity=".8"/><stop offset=".5" stop-color="${C.glass[0]}"/><stop offset="1" stop-color="${C.glass[1]}"/></radialGradient></defs>
    <path d="${p}" fill="${K.ink}" stroke="${K.ink}" stroke-width="9" stroke-linejoin="round"/><path d="${p}" fill="${C.glass[1]}"/><path d="${p}" fill="url(#${id})"/>
    <path d="${p}" fill="none" stroke="${C.empty}" stroke-width="5.5"/><path class="run" d="${p}" pathLength="100" fill="none" stroke="${rim}" stroke-width="5.5" stroke-dasharray="100 100"/>
    <path d="${d.good ? 'M15 25 A19 19 0 0 1 29 13.5' : 'M17 28 L28.5 16.5'}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3.6" stroke-linecap="round"/></svg>${icon(d.icon, { color: d.color, haloA: .9 })}<b></b>`;
  return { b, run: b.querySelector('.run'), n: b.querySelector('b'), text: '', dash: -1, end: false };
}
const put = (n, t) => { if (n.textContent !== t) n.textContent = t; };
const clock = s => s >= 60 ? Math.ceil(s / 60) + ' min' : s >= 9.95 ? Math.ceil(s) + ' s' : Math.max(.1, s).toFixed(1) + ' s';

export function createStatusRow({ className = '', most = K.most, foe = false, split = false, clearOf = '' } = {}) {
  const el = document.createElement('div'); el.className = 'statusRow ' + className;
  const good = document.createElement('div'), bad = split ? document.createElement('div') : good; good.className = 'srGood'; bad.className = split ? 'srBad' : 'srGood'; el.append(good); if (split) el.append(bad);
  const tip = document.createElement('div'); tip.className = 'srTip'; tip.hidden = true; tip.innerHTML = '<h4></h4><p></p><small></small>'; el.append(tip);
  const on = new Map(); let more = null, folded = [], now = [], over = null, wait = 0, key = '';
  function watch(b, id) { b.onpointerenter = () => { over = id; show(); }; b.onpointerleave = () => { if (over === id) { over = null; tip.hidden = true; } }; }
  function add(s) { const q = pearl(s); on.set(s.id, q); (s.def.good ? good : bad).append(q.b); watch(q.b, s.id); return q; }
  function show() {
    const s = now.find(x => x.id === over), b = over === '+' ? more : on.get(over)?.b; if (!b?.isConnected || (over !== '+' && !s)) { over = null; tip.hidden = true; return; }
    const [h, p, f] = tip.children;
    if (over === '+') { put(h, 'More'); put(p, folded.map(x => x.def.name).join(', ')); put(f, ''); tip.className = 'srTip good'; }
    else { put(h, (s.def.title ? s.def.title(keyLabel) : s.def.name) + (s.stacks ? `  ${s.stacks}${s.of ? ' of ' + s.of : ''}` : '')); put(p, (foe ? s.def.foe : s.def.text)(s.n, keyLabel));
      const from = s.from.filter(x => x !== s.def.name).join(', ');
      f.innerHTML = ''; if (from) f.append(Object.assign(document.createElement('span'), { textContent: 'From ' + from })); if (Number.isFinite(s.left)) f.append(Object.assign(document.createElement('span'), { textContent: clock(s.left) + (s.def.rest ? ' to go' : ' left') }));
      tip.className = 'srTip ' + (s.def.good ? 'good' : 'bad'); }
    tip.hidden = false; const r = b.getBoundingClientRect(), all = [...el.querySelectorAll('.sr'), ...(clearOf ? document.querySelectorAll(clearOf) : [])].map(q => q.getBoundingClientRect()).filter(q => q.height), a = el.getBoundingClientRect(), w = tip.offsetWidth, x = Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2)), below = r.top < innerHeight / 2;
    tip.style.left = x - a.left + 'px'; tip.style.top = (below ? Math.max(r.bottom, ...all.map(q => q.bottom)) + 10 : Math.min(r.top, ...all.map(q => q.top)) - 10 - tip.offsetHeight) - a.top + 'px';
  }
  return {
    el,
    update(list, dt = .016) {
      wait -= dt; const k = list.map(s => s.id).join(); if (k === key && wait > 0) return; const fresh = k !== key; key = k; wait = K.every; now = list;
      const shown = list.length > most ? list.slice(0, most) : list; folded = list.slice(shown.length);
      if (fresh) for (const [id, q] of on) if (!shown.some(s => s.id === id)) { on.delete(id); q.b.remove(); }
      const calm = still();
      shown.forEach((s, i) => {
        const q = on.get(s.id) || add(s); if (fresh) q.b.style.order = i;
        const share = Number.isFinite(s.left) && s.total ? Math.min(1, s.left / s.total) : 1, dash = Math.round((s.def.rest ? 1 - share : share) * 100);
        if (dash !== q.dash) { q.dash = dash; q.run.setAttribute('stroke-dasharray', dash + ' 200'); }
        put(q.n, s.stacks > 0 ? String(s.stacks) : ''); const end = !calm && !s.def.rest && s.left < K.blink && s.total > K.blink; if (end !== q.end) { q.end = end; q.b.classList.toggle('end', end); }
        q.b.classList.toggle('calm', calm);
      });
      if (folded.length) { if (!more) { more = pearl({ id: '+', def: { good: true, rest: true, color: '#8fb6d6', icon: '' } }).b; more.className = 'sr good more'; watch(more, '+'); } const box = folded[0].def.good || !split ? good : bad; if (more.parentNode !== box) box.append(more); more.style.order = 99; put(more.lastChild, '+' + folded.length); }
      else if (more?.parentNode) more.remove();
      for (const box of split ? [good, bad] : [good]) box.classList.toggle('many', box.childElementCount > 6);
      if (over) show();
    },
  };
}
