// SAMPLES: the page around the three looks: tabs, fitting the 16:9 picture to any window, the pretend fight, and the parts every
// Bag shares (the hero you can turn, hover cards, dragging). Each look only draws: js/samples/look1.js, look2.js, look3.js.
import { ART, HERO, BOSS, ABILITIES, DODGE, POTION, WEAPON, TABS, POUCH, stoneInfo, stonePic, icon, STONES, parseKey } from './data.js';
import look1 from './look1.js';
import look2 from './look2.js';
import look3 from './look3.js';

const $ = id => document.getElementById(id), stage = $('stage'), frame = $('frame');
const q = new URLSearchParams(location.search), STILL = q.has('still');
const now = { name: 'Now', line: 'The game as it is today.', now: true };
const LOOKS = { 1: look1, 2: look2, 3: look3, now };
let look = LOOKS[q.get('look')] ? q.get('look') : '1', view = q.get('view') === 'bag' ? 'bag' : 'fight', live = null;

// ---- the pretend fight: abilities go off by themselves, the captain hits, a potion heals ----
const ALL = [...ABILITIES, DODGE, POTION];
const S = { hp: 512, shown: 512, max: HERO.hp, xp: HERO.xp, gold: HERO.gold, potions: HERO.potions, boss: BOSS.hp, cd: { Q: 0, W: 2.6, E: 5.4, R: 0, S: 0, P: 0 }, hurt: 0, total: Object.fromEntries(ALL.map(a => [a.id, a.cd])) };
const PLAN = [[1.2, 'Q'], [2.4, 'hit', 86], [3.4, 'S'], [4.6, 'W'], [6.2, 'E'], [7.2, 'hit', 118], [8.6, 'Q'], [9.6, 'P'], [11, 'R'], [12.4, 'hit', 64], [14, 'W']], LOOP = 15.5;
let clock = 0, step = 0;
function use(id) {
  if (S.cd[id] > 0 || (id === 'P' && !S.potions)) return;
  S.cd[id] = S.total[id]; live?.used?.(id);
  if (id === 'P') { S.potions--; S.hp = Math.min(S.max, S.hp + 230); } else if (id !== 'S') S.boss = Math.max(.08, S.boss - (id === 'R' ? .05 : .025));
}
function fight(dt) {
  clock += dt;
  while (step < PLAN.length && clock >= PLAN[step][0]) { const [, what, n] = PLAN[step++]; if (what === 'hit') { S.hp = Math.max(60, S.hp - n); S.hurt = 1; } else use(what); }
  if (clock > LOOP) { clock = 0; step = 0; if (S.boss < .3) S.boss = BOSS.hp; S.potions = HERO.potions; }
  for (const k in S.cd) S.cd[k] = Math.max(0, S.cd[k] - dt);
  S.hurt = Math.max(0, S.hurt - dt * 2.2); S.shown += (S.hp - S.shown) * Math.min(1, dt * 6);
}
addEventListener('keydown', e => { if (view !== 'fight' || e.ctrlKey || e.metaKey) return; const id = { q: 'Q', w: 'W', e: 'E', r: 'R', ' ': 'S', 2: 'P' }[e.key.toLowerCase()]; if (id && !e.target.closest?.('button')) { e.preventDefault(); use(id); } });

// ---- small helpers the looks draw with ----
export function el(cls, parent, html = '', style = {}) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; Object.assign(d.style, style); parent?.append(d); return d; }
export const img = (name, cls = '') => `<img class="${cls}" src="${ART}${name}" alt="" draggable="false">`;
const px = v => v + 'px';
export const place = (e, x, y, w, h = w) => { Object.assign(e.style, { left: px(x - w / 2), top: px(y - h / 2), width: px(w), height: px(h) }); return e; };
// where the pointer is, in the picture's own 1920 x 1080 units
const at = e => { const r = stage.getBoundingClientRect(), k = 1920 / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };

// The hero: 24 real pictures from the game, one every 15 degrees. Drag to turn.
const FRONT = 3, turns = [];
function hero(root, { x, feet, h }) {
  const box = el('hero', root), im = new Image(), src = i => `${ART}hero/${String(i).padStart(2, '0')}.webp`, k = h / 925;
  im.alt = 'Marrow, your hero'; im.draggable = false; im.src = src(FRONT); box.append(im); box.title = 'Drag to turn';
  Object.assign(box.style, { left: px(x - 210), top: px(feet - h), width: '420px', height: px(h + 10) });
  Object.assign(im.style, { left: px(210 - 619 * k), top: px(-4 * k), width: px(1238 * k) });
  let from = null, at0 = FRONT, i = FRONT;
  box.addEventListener('pointerdown', e => { from = e.clientX; at0 = i; box.setPointerCapture(e.pointerId); for (let n = 0; n < 24; n++) (turns[n] ??= new Image()).src = src(n); });
  box.addEventListener('pointermove', e => { if (from == null) return; const n = ((at0 + Math.round((e.clientX - from) / 14)) % 24 + 24) % 24; if (n !== i && turns[n].complete) im.src = src(i = n); });
  for (const t of ['pointerup', 'pointercancel']) box.addEventListener(t, () => { from = null; });
  return box;
}

// Pictures and hover cards. A card is the same few facts in every look; css/samples/look*.css gives it its shape.
export function picture(it) {
  if (it.kind === 'stone') return stonePic(it.key);
  const s = document.createElement('span'); s.className = 'pic ' + it.kind + (it.rarity === 'Pet' ? ' pet' : '');
  s.innerHTML = it.img ? `<img src="${it.img}" alt="" draggable="false">` : it.icon ? icon(it.icon, { color: '#fff' }) : '<i></i>'; s.style.setProperty('--c', it.color); return s;
}
const signed = (n, unit = '') => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n) + unit;
function facts(it) {
  const rows = [];
  if (it.kind === 'weapon') {
    rows.push(`<p><b>${it.dmg}</b> damage</p><p><b>${signed(it.as, '%')}</b> attack speed</p>`);
    rows.push('<div class="gems">' + it.stones.map(k => k ? `<i style="--g:${STONES[parseKey(k).id].color}"></i>` : '<i class="no"></i>').join('') + '</div>');
    const d = it.dmg - WEAPON.dmg; if (it !== WEAPON && d) rows.push(`<p class="${d > 0 ? 'up' : 'dn'}">${icon(d > 0 ? 'up' : 'down')} ${Math.abs(d)} damage</p>`);
  } else if (it.text) rows.push(`<p>${it.text}</p>`);
  return `<h3>${it.name}</h3><h4>${it.rarity}</h4>${rows.join('')}`;
}
function cardFor(root, ctx) {
  const c = el('card', root); c.hidden = true;
  return {
    show(it, box) {
      c.hidden = false; c.innerHTML = ''; c.style.setProperty('--c', it.color); el('cardIn', c, facts(it));
      const w = c.offsetWidth, h = c.offsetHeight, own = ctx.all.filter(o => (o.x > 960) === (box.x > 960));   // beside its whole group, over the hero, so it never hides the things you compare
      const x = box.x > 960 ? Math.min(...own.map(o => o.x - o.w / 2)) - w - 12 : Math.max(...own.map(o => o.x + o.w / 2)) + 12;
      c.style.left = px(x); c.style.top = px(Math.max(20, Math.min(1080 - h - 20, box.y - h / 2)));
    }, hide() { c.hidden = true; },
  };
}

// One thing on show: hover or tap = its card; drag = it follows the pointer. A weapon dropped on the weapon spot trades places
// with it; a stone dropped on an empty socket is set. Anything else floats back home.
function holder(root, ctx, { x, y, size, role, cls = '' }) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'thing ' + cls; place(b, x, y, size); root.append(b);
  const me = { el: b, x, y, w: size, role, it: null, set(it) { me.it = it; b.replaceChildren(); b.classList.toggle('empty', !it); b.disabled = !it; if (it) { b.append(picture(it)); b.style.setProperty('--c', it.color); b.setAttribute('aria-label', it.name); } else { b.removeAttribute('aria-label'); b.style.removeProperty('--c'); } me.onset?.(it); } };
  let start = null, moved = false;
  b.addEventListener('pointerenter', () => { if (me.it && !ctx.drag) ctx.card.show(me.it, me); });
  b.addEventListener('focus', () => { if (me.it && !ctx.drag) ctx.card.show(me.it, me); });
  b.addEventListener('pointerleave', () => { if (!ctx.drag) ctx.card.hide(); }); b.addEventListener('blur', () => ctx.card.hide());
  b.addEventListener('pointerdown', e => { if (!me.it) return; start = at(e); moved = false; b.setPointerCapture(e.pointerId); });
  b.addEventListener('pointermove', e => {
    if (!start) return; const p = at(e), dx = p[0] - start[0], dy = p[1] - start[1];
    if (!moved && Math.hypot(dx, dy) < 10) return;
    moved = true; ctx.drag = me; ctx.card.hide(); b.classList.add('held'); b.style.translate = `${dx}px ${dy}px`;
    const s = spot(p); for (const o of ctx.all) o.el.classList.toggle('ready', o === s);
  });
  const spot = p => ctx.all.find(o => o !== me && Math.hypot(o.x - p[0], o.y - p[1]) < Math.max(70, o.w / 2) && fits(me, o));
  const drop = e => {
    if (!start) return; const s = moved && e.type === 'pointerup' ? spot(at(e)) : null; start = null; ctx.drag = null; b.classList.remove('held'); b.style.translate = '';
    for (const o of ctx.all) o.el.classList.remove('ready');
    if (s) { const a = me.it, c = s.it; s.set(a); me.set(c); s.el.classList.add('landed'); setTimeout(() => s.el.classList.remove('landed'), 600); }
    else if (!moved) ctx.card.show(me.it, me);
  };
  b.addEventListener('pointerup', drop); b.addEventListener('pointercancel', drop); ctx.all.push(me); return me;
}
const fits = (a, b) => a.it.kind === 'weapon' ? (a.role === 'weapon' ? b.role === 'thing' && b.it?.kind === 'weapon' : b.role === 'weapon')
  : a.it.kind === 'stone' && ['gem', 'pouch'].includes(b.role) && (a.role !== b.role || !b.it);

// The whole Bag: a look passes its places; the page fills them.
//   L = { hero:{x,feet,h}, weapon:{x,y,size}, gems:[{x,y,size}], things:[...], pouch:[...], tabs:[{x,y,w,h}] }
function bag(root, L) {
  const ctx = { all: [], drag: null, card: null };
  L.behind?.(root);
  const h = hero(root, L.hero), weapon = holder(root, ctx, { ...L.weapon, role: 'weapon', cls: 'weapon' });
  const gems = L.gems.map(g => holder(root, ctx, { ...g, role: 'gem', cls: 'gem' })), things = L.things.map(g => holder(root, ctx, { ...g, role: 'thing', cls: 'item' }));
  const pouch = L.pouch.map(g => holder(root, ctx, { ...g, role: 'pouch', cls: 'gem loose' }));
  const title = el('title', root), tabs = el('tabs', root); tabs.setAttribute('role', 'tablist');
  weapon.onset = it => { title.innerHTML = `<b style="--c:${it.color}">${it.name}</b>`; }; weapon.set(WEAPON); WEAPON.stones.forEach((k, i) => gems[i].set(k ? stoneInfo(k) : null));
  const buttons = TABS.map((t, i) => {
    const b = document.createElement('button'), p = L.tabs[i]; b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.tab = t.id; b.innerHTML = `${icon(t.icon)}<span>${t.name}</span>`;
    place(b, p.x, p.y, p.w, p.h); b.addEventListener('click', () => open(t.id)); tabs.append(b); return b;
  });
  function fill(t) { things.forEach((s, i) => s.set(t.things[i] || null)); pouch.forEach((s, i) => { s.el.hidden = t.id !== 'bag'; s.set(t.id === 'bag' ? stoneInfo(POUCH[i]) : null); }); root.dataset.tab = t.id; }
  function open(id, first) { const t = TABS.find(t => t.id === id) || TABS[0]; ctx.card.hide(); for (const b of buttons) b.setAttribute('aria-selected', b.dataset.tab === t.id); if (first || STILL || !L.turn) fill(t); else L.turn(root, () => fill(t)); }
  ctx.card = cardFor(root, ctx); open(q.get('tab') || 'bag', true);
  if (q.has('card')) ctx.card.show(things[+q.get('card') || 0].it, things[+q.get('card') || 0]);
  return { hero: h };
}

// ---- show one look ----
function show() {
  for (const b of $('looks').children) b.setAttribute('aria-pressed', b.dataset.look === look);
  for (const b of $('views').children) b.setAttribute('aria-pressed', b.dataset.view === view);
  const L = LOOKS[look]; $('name').textContent = L.name; $('line').textContent = L.now ? L.line : L.line[view];
  stage.replaceChildren(); stage.className = `look${look} ${view}`; live = null;
  if (L.now) el('shot', stage, img(view === 'bag' ? 'now-bag.jpg' : 'now-fight.jpg'));
  else if (view === 'fight') {
    el('shot', stage, img('fight.jpg')); live = L.fight(el('hud', stage), S) || {};
    stage.querySelectorAll('[data-use]').forEach(b => b.addEventListener('click', () => use(b.dataset.use)));
    draw(0);
  } else live = L.bag(el('sheet', stage), bag) || {};
  const u = new URL(location.href); u.searchParams.set('look', look); u.searchParams.set('view', view); history.replaceState(null, '', u);
  fit();
}
$('looks').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { look = b.dataset.look; show(); } });
$('views').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { view = b.dataset.view; show(); } });

// The picture is always drawn at 1920 x 1080 and scaled to fit. "Look closer" (phones) fills the height instead; swipe sideways.
function fit() {
  const close = $('closer').getAttribute('aria-pressed') === 'true', r = frame.getBoundingClientRect();
  const k = close ? Math.min(1, Math.max(.45, r.width / 1920 * 2)) : Math.min(r.width / 1920, Math.max(120, frame.clientHeight) / 1080);
  stage.style.transform = `scale(${k})`; frame.style.setProperty('--w', px(1920 * k)); frame.style.setProperty('--h', px(1080 * k)); frame.classList.toggle('close', close);
}
$('closer').addEventListener('click', () => { const b = $('closer'), on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'See it all' : 'Look closer'; fit(); if (on) frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2; });
new ResizeObserver(fit).observe(frame);

let last = performance.now(), t = 0;
function draw(dt) { live?.tick?.(t, dt); }
function loop(n) { const dt = Math.min(.05, (n - last) / 1000); last = n; t += dt; if (view === 'fight' && look !== 'now') fight(dt); draw(dt); requestAnimationFrame(loop); }
show();
if (!STILL) requestAnimationFrame(loop);
globalThis.tfSamples = { S, use, done: true };
