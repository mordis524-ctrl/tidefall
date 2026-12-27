// SKILL TREE screen: the hub's Skills tab, look A "Crystal Tree" (owner's pick, Dec 20; mock-up docs/design/skill-tree-looks).
// Each ability is a glowing branch off one trunk of light: its 3 rank beads, a fork into two Awakenings, an Apex bloom at
// each tip. Passives are leaves on the trunk; the ultimate (R) is the crown with its rank beads below it.
// Controls (owner): double-click a crystal to learn it, right-click to take it back (town only), hover for a bubble beside
// it. On touch: tap shows the bubble with buttons, double-tap learns.
//
//   renderTree(box, hero, { town, slots, act(op, node) -> bool, sfx })   op = 'learn' | 'back' | 'backAll'
// Rules live in js/skillTree.js; numbers in js/data/skillTree.js and js/data/abilityUpgrades.js.
import { ABILITIES, ABILITY_RANK_RULES as R } from './data/abilityUpgrades.js';
import { AWAKENINGS, TREE_RULES, TREE_COLORS, SKILL_ICONS, skillIconUrl } from './data/skillTree.js';
import { nodeState, passivesFor, tree } from './skillTree.js';
import { values } from './skills.js';
import { isOpen, opensAt } from './abilityUnlocks.js';   // UNLOCK
import { tipText } from './hud/abilityTip.js';   // ABILITY TIP
import { NEW } from './data/newLooks.js';
import { iconInner } from './ui/icons.js';
import { lineOf, formOf, LINE_RULES } from './data/classLines.js';
import { nextStep } from './looks/heroLooks.js';
import { GLASS } from './hud/glassTide.js';
import { keyLabel } from './controls/scheme.js';   // WASD: key names of the chosen mode

// Glass Tide spreads the same tree over the whole width, with bigger crystals: z = size, view = the SVG's window, cols = the four
// branches, fork / tip = half the gap between two Awakenings / Apexes.
const L = GLASS ? { z: 1.3, view: '-300 -14 1800 782', cols: [-70, 300, 900, 1270], fork: 98, tip: 104, leaf: 70 } : { z: 1, view: '0 0 1200 760', cols: [150, 410, 790, 1050], fork: 64, tip: 74, leaf: 50 };
const NS = 'http://www.w3.org/2000/svg';
const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
// plain words for ability numbers (shown in the bubble)
const FIELDS = { damageMultiplier: ['Damage', 'pct'], damageMultiplierPerTick: ['Damage per hit', 'pct'], rangeM: ['Range', ' m'], radiusM: ['Area', ' m'],
  arcDegrees: ['Swing width', '°'], cooldownSeconds: ['Cooldown', ' s'], durationSeconds: ['Duration', ' s'], selfBuffSeconds: ['Damage boost', ' s'],
  stunSeconds: ['Stun', ' s'], moveSpeedMps: ['Speed', ''], count: ['Minions', ''] };
const fmt = (k, v) => FIELDS[k][1] === 'pct' ? Math.round(v * 100) + '%' : String(Number((+v).toFixed(2))) + FIELDS[k][1];
const touch = () => !matchMedia('(hover:hover)').matches;
// the owner's painted icon when there is one, else the ability's older picture (other classes, until theirs are painted)
const abilityPic = id => SKILL_ICONS[id] ? skillIconUrl(SKILL_ICONS[id]) : `assets/icons/${ABILITIES[id].icon}.png`;

let selId = null;   // the selected crystal survives a redraw (learning re-renders the tree)
let pending = null; // a learn's sparkle burst, played on the redrawn tree
let hoverId = null; // desktop: the crystal under the mouse (its bubble comes back after a redraw)

export function renderTree(box, h, { town, slots, act, sfx }) {
  const col = TREE_COLORS[h.cls] || TREE_COLORS.warrior;
  const p = h.classProgress, t = tree(h);
  box.innerHTML = '';
  const wrap = document.createElement('div'); wrap.className = 'stWrap';
  wrap.style.setProperty('--c', col.c); wrap.style.setProperty('--c2', col.c2);
  const form = formOf(h), cline = lineOf(h.cls);
  wrap.innerHTML = `<header class="stHead"><h2>Skills</h2><div class="stPts"><b>${p.points}</b> ${p.points === 1 ? 'point' : 'points'} to spend</div></header>
    <div class="stStage"><svg class="stSvg" viewBox="${L.view}" preserveAspectRatio="xMidYMid meet" aria-label="Skill tree"></svg><div class="stBubble hide" role="tooltip"></div></div>
    <footer class="stFoot"><p class="stHint"><b>Double-click</b> a crystal to learn it. <b>Right-click</b> to take it back${town ? '.' : ' (in town).'}</p>
    <p class="stClass">${classNote(h, form, cline)}</p><button type="button" class="stAll"${town ? '' : ' disabled'}>Take back all</button></footer>`;
  box.append(wrap);
  const svg = wrap.querySelector('svg'), bubble = wrap.querySelector('.stBubble');
  wrap.querySelector('.stAll').onclick = () => act('backAll');

  // ---------- layout (viewBox 1200 x 760): trunk at x 600, abilities on four branches, the ultimate as the crown ----------
  const TX = 600, keys = ['Q', 'W', 'E', 'S'].filter(k => slots[k]), cols = L.cols, z = L.z, baseY = [600, 575, 575, 600];
  const P = { root: [TX, 712], ult: [TX, 92] }, nodes = [], edges = [];
  keys.forEach((k, i) => {
    const id = slots[k], c = cols[i], by = baseY[i], fy = 395, aw = AWAKENINGS[id], r = p.ranks[id] || 0;
    const trunk = [TX, i === 0 || i === 3 ? 672 : 648];
    P[k + 'b'] = [c, by];
    for (let n = 1; n <= 3; n++) { const f = .2 + n * .22; P[k + 'r' + n] = [c + Math.sin(f * 3.1) * (i < 2 ? -10 : 10), by + (fy - by) * f]; }
    P[k + 'f'] = [c, fy];
    nodes.push({ key: k, kind: 'base', id, at: P[k + 'b'] });
    edges.push([trunk, P[k + 'b'], isOpen(h, k)]);   // UNLOCK
    for (let n = 1; n <= R.maxRank; n++) { nodes.push({ key: k, kind: 'rank', id, r: n, at: P[k + 'r' + n] }); edges.push([n === 1 ? P[k + 'b'] : P[k + 'r' + (n - 1)], P[k + 'r' + n], r >= n]); }
    if (!aw) return;   // abilities without Awakenings yet (other classes' kits): ranks only
    edges.push([P[k + 'r3'], P[k + 'f'], t.aw[id] != null]);
    aw.forEach((w, j) => {
      const ax = c + (j ? L.fork : -L.fork);
      nodes.push({ key: k, kind: 'awaken', id, j, at: [ax, 300] });
      edges.push([P[k + 'f'], [ax, 300], t.aw[id] === j]);
      if (w.apex) { const px = c + (j ? L.tip : -L.tip); nodes.push({ key: k, kind: 'apex', id, j, at: [px, 158] }); edges.push([[ax, 300], [px, 158], t.aw[id] === j && !!t.apex[id]]); }
    });
  });
  // the ultimate's crown and its rank beads on the trunk
  const ultId = slots.R;
  if (ultId) {
    nodes.push({ key: 'R', kind: 'ult', id: ultId, at: P.ult });
    [262, 228, 194].forEach((y, n) => nodes.push({ key: 'R', kind: 'rank', id: ultId, r: n + 1, at: [TX, y], trunk: true }));
  }
  // passives: leaves in pairs on the trunk, lowest level at the bottom
  const pass = passivesFor(h), levels = [...new Set(pass.map(x => x.level))].sort((a, b) => a - b);
  pass.forEach(x => { const li = levels.indexOf(x.level), y = [560, 470, 380, 290][li] ?? 290, side = pass.filter(q => q.level === x.level).indexOf(x);
    nodes.push({ kind: 'passive', id: x.id, def: x, at: [side ? TX + L.leaf : TX - L.leaf, y], lvlTag: side === 0 ? x.level : null, twig: [TX, y + 22] }); });

  // ---------- drawing ----------
  const defs = el('defs', {}, svg);
  defs.innerHTML = `<radialGradient id="stLit" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#fffdf5"/><stop offset=".28" stop-color="${col.c}"/><stop offset=".75" stop-color="${col.c2}"/><stop offset="1" stop-color="${col.deep}"/></radialGradient>
    <linearGradient id="stDim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2a3d" stop-opacity=".9"/><stop offset="1" stop-color="#0c0c16" stop-opacity=".95"/></linearGradient>
    <radialGradient id="stHalo"><stop offset="0" stop-color="${col.c}" stop-opacity=".55"/><stop offset=".45" stop-color="${col.c2}" stop-opacity=".18"/><stop offset="1" stop-color="${col.c2}" stop-opacity="0"/></radialGradient>
    <filter id="stGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="stSoft"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="stGray"><feColorMatrix type="saturate" values=".15"/></filter>
    <linearGradient id="stFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col.c}" stop-opacity="0"/><stop offset="1" stop-color="${col.c}" stop-opacity=".22"/></linearGradient>`;
  const back = el('g', {}, svg), eg = el('g', {}, svg), ng = el('g', {}, svg), fx = el('g', { class: 'stFx' }, svg);
  // background: soft glow, stars, the braided trunk, the seed and its roots, rising motes
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  el('ellipse', { cx: TX, cy: 400, rx: 470, ry: 330, fill: col.c2, opacity: .08, filter: 'url(#stSoft)' }, back);
  el('ellipse', { cx: TX, cy: 110, rx: 140, ry: 80, fill: col.c, opacity: .16, filter: 'url(#stSoft)' }, back);
  for (let i = 0; i < 70; i++) el('circle', { cx: rnd() * 1200, cy: rnd() * 600, r: rnd() * 1.3 + .3, fill: '#fff', opacity: rnd() * .4 + .1 }, back);
  for (const [w, o, dx] of [[16, .12, 0], [5, .5, -4], [3, .7, 5]]) el('path', { d: `M${TX},712 C${TX + dx * 3},560 ${TX - dx * 3},300 ${TX},92`, stroke: col.c, 'stroke-width': w, fill: 'none', opacity: o, filter: w > 10 ? 'url(#stGlow)' : '' }, back);
  el('path', { d: `M${TX},712 C${TX + 12},560 ${TX - 12},300 ${TX},92`, stroke: '#fff', 'stroke-width': 3, class: 'stFlow' }, back);
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; el('path', { d: `M${TX},712 q${Math.sin(a) * 60},20 ${Math.sin(a) * 130},${32 + Math.abs(Math.cos(a)) * 8}`, stroke: col.c, 'stroke-opacity': .25, 'stroke-width': 2, fill: 'none' }, back); }
  gem(back, TX, 712, 20, true, false);
  for (let i = 0; i < 24; i++) { const m = el('circle', { cx: 120 + rnd() * 960, cy: 260 + rnd() * 430, r: rnd() * 2 + .8, fill: col.c, class: 'stMote' }, back); m.style.animationDuration = (5 + rnd() * 6) + 's'; m.style.animationDelay = (-rnd() * 10) + 's'; }

  const curve = ([x1, y1], [x2, y2]) => { const dy = (y2 - y1) * .55; return `M${x1},${y1} C${x1},${y1 + dy} ${x2},${y2 - dy} ${x2},${y2}`; };
  for (const [a, b, lit] of edges) line(eg, curve(a, b), lit);
  for (const n of nodes) if (n.kind === 'passive') line(eg, `M${n.twig} L${n.at}`, (t.pass[n.id] || 0) > 0);

  function line(g, d, lit) {
    if (lit) {
      el('path', { d, stroke: col.c2, 'stroke-width': 9, fill: 'none', opacity: .35, filter: 'url(#stGlow)' }, g);
      el('path', { d, stroke: col.c, 'stroke-width': 3, fill: 'none', opacity: .95, 'stroke-linecap': 'round' }, g);
      el('path', { d, stroke: '#fff', 'stroke-width': 3.2, class: 'stFlow' }, g);
    } else el('path', { d, stroke: '#ffffff', 'stroke-opacity': .14, 'stroke-width': 2, fill: 'none', 'stroke-dasharray': '4 6' }, g);
  }
  function gem(g, x, y, s, lit, avail, shape = 'gem') {
    const pts = shape === 'diamond' ? [[0, -1], [.72, 0], [0, 1], [-.72, 0]] : [[0, -1.12], [.86, -.42], [.86, .5], [0, 1.12], [-.86, .5], [-.86, -.42]];
    if (lit) el('circle', { cx: x, cy: y, r: s * 1.9, fill: 'url(#stHalo)', opacity: .75 }, g);
    if (avail && !lit) el('circle', { cx: x, cy: y, r: s * 1.25, fill: 'none', stroke: col.c, 'stroke-width': 2, class: 'stPulse', opacity: .85 }, g);
    el('polygon', { points: pts.map(([a, b]) => `${x + a * s},${y + b * s}`).join(' '), fill: lit ? 'url(#stLit)' : 'url(#stDim)', stroke: lit || avail ? col.c : '#ffffff30', 'stroke-width': lit ? 1.6 : 1.2 }, g);
    if (shape !== 'diamond') el('path', { d: `M${x - .86 * s},${y - .42 * s} L${x},${y - .1 * s} L${x + .86 * s},${y - .42 * s} M${x},${y - .1 * s} L${x},${y + 1.12 * s}`, stroke: '#fff', 'stroke-opacity': lit ? .3 : .08, fill: 'none' }, g);
  }
  let clipN = 0;
  function icon(g, x, y, r, name, lit) {
    const id = 'stc' + (++clipN), cp = el('clipPath', { id }, g); el('circle', { cx: x, cy: y, r }, cp);
    el('image', { href: name.includes('/') ? name : skillIconUrl(name), x: x - r, y: y - r, width: r * 2, height: r * 2, 'clip-path': `url(#${id})`, opacity: lit ? 1 : .42, filter: lit ? '' : 'url(#stGray)' }, g);
    el('circle', { cx: x, cy: y, r, fill: 'none', stroke: lit ? '#fff' : '#ffffff40', 'stroke-opacity': lit ? .55 : 1, 'stroke-width': 1.4 }, g);
  }
  function bloom(g, x, y, s, lit, avail) {
    if (lit) el('circle', { cx: x, cy: y, r: s * 2.3, fill: 'url(#stHalo)' }, g);
    if (avail && !lit) el('circle', { cx: x, cy: y, r: s * 1.55, fill: 'none', stroke: col.c, 'stroke-width': 2, class: 'stPulse' }, g);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, tip = [x + Math.sin(a) * s * 1.4, y - Math.cos(a) * s * 1.4], l = [x + Math.sin(a - .5) * s * .6, y - Math.cos(a - .5) * s * .6], r = [x + Math.sin(a + .5) * s * .6, y - Math.cos(a + .5) * s * .6];
      el('polygon', { points: `${l} ${tip} ${r} ${x},${y}`, fill: lit ? 'url(#stLit)' : 'url(#stDim)', stroke: lit ? col.c : '#ffffff2a', 'stroke-width': 1.1 }, g);
    }
  }
  // UNLOCK: an ability the hero hasn't remembered yet: a padlock on its crystal and the level it opens at
  function asleep(g, n) {
    const [x, y] = n.at, s = 40 * z, i = el('g', { transform: `translate(${x - s / 2},${y - s / 2 - 5 * z}) scale(${s / 24})`, color: col.c }, g);
    i.innerHTML = iconInner('lock', { ink: '#fff6e4', halo: '#07060d' });
    el('text', { x, y: y + 27 * z, class: 'stLbl stOpens' }, g).textContent = 'Level ' + opensAt(h.cls, n.key);
  }
  const nodeId = n => [n.kind, n.id, n.r ?? '', n.j ?? ''].join(':');
  for (const n of nodes) {
    const [x, y] = n.at, s = n.kind === 'base' || n.kind === 'ult' ? { own: true } : nodeState(h, slots, n);
    const g = el('g', { class: 'stNode', 'data-id': nodeId(n) }, ng);
    const a = ABILITIES[n.id], aw = n.j != null && AWAKENINGS[n.id]?.[n.j];
    if (n.kind === 'base') {
      const open = isOpen(h, n.key); gem(g, x, y, 40 * z, open, false); icon(g, x, y, 26 * z, abilityPic(n.id), open); if (!open) asleep(g, n);   // UNLOCK
      if (open) { const kw = keyLabel(n.key).length > 6 ? 84 : n.key === 'S' ? 56 : 24, kx = x + 30 * z, ky = y + 22 * z;
      el('rect', { x: kx - kw / 2, y: ky, width: kw, height: 20, rx: 6, fill: col.c, stroke: '#07060d', 'stroke-width': 2 }, g); el('text', { x: kx, y: ky + 15, class: 'stKey' }, g).textContent = keyLabel(n.key); }
      el('text', { x, y: y + 66 * z, class: 'stLbl' + (open ? '' : ' dim') }, g).textContent = a.name;
      el('circle', { cx: x, cy: y, r: 48 * z, class: 'stHit' }, g);
    } else if (n.kind === 'ult') {
      const open = isOpen(h, 'R'); gem(g, x, y, 42 * z, open, false); icon(g, x, y, 26 * z, abilityPic(n.id), open); if (!open) asleep(g, n);   // UNLOCK
      if (open) { el('rect', { x: x - 12, y: y - 66 * z, width: 24, height: 20, rx: 6, fill: col.c, stroke: '#07060d', 'stroke-width': 2 }, g); el('text', { x, y: y - 66 * z + 15, class: 'stKey' }, g).textContent = keyLabel('R'); }
      el('text', { x, y: y + 66 * z, class: 'stLbl' + (open ? '' : ' dim') }, g).textContent = a.name;
      el('circle', { cx: x, cy: y, r: 50 * z, class: 'stHit' }, g);
    } else if (n.kind === 'rank') {
      gem(g, x, y, 10 * z, s.own, s.canBuy, 'diamond'); el('circle', { cx: x, cy: y, r: 20 * z, class: 'stHit' }, g);
    } else if (n.kind === 'awaken') {
      gem(g, x, y, 31 * z, s.own, s.canBuy && !s.swap); icon(g, x, y, 21 * z, aw.icon, s.own);
      el('text', { x, y: y + 52 * z, class: 'stLbl' + (s.own ? '' : ' dim') }, g).textContent = aw.name;
      el('circle', { cx: x, cy: y, r: 40 * z, class: 'stHit' }, g);
    } else if (n.kind === 'apex') {
      bloom(g, x, y, 24 * z, s.own, s.canBuy); icon(g, x, y, 15 * z, aw.apex.icon, s.own);
      el('text', { x, y: y - 42 * z, class: 'stLbl small' + (s.own ? '' : ' dim') }, g).textContent = aw.apex.name;
      el('circle', { cx: x, cy: y, r: 38 * z, class: 'stHit' }, g);
    } else if (n.kind === 'passive') {
      gem(g, x, y, 19 * z, s.own, s.canBuy, 'diamond'); icon(g, x, y, 11 * z, n.def.icon, s.own);
      for (let r = 0; r < 3; r++) el('circle', { cx: x - 9 + r * 9, cy: y + 28 * z, r: 2.8 * z, fill: r < (s.rank || 0) ? col.c : '#ffffff30' }, g);
      if (n.lvlTag) el('text', { x: TX, y: y - 22, class: 'stLbl small' + (h.lvl < n.lvlTag ? ' dim' : '') }, ng).textContent = 'Lv ' + n.lvlTag;
      el('circle', { cx: x, cy: y, r: 26 * z, class: 'stHit' }, g);
    }
    wire(g, n);
  }
  // touch keeps a tapped crystal selected; on desktop the bubble only follows the mouse (owner: a stuck bubble blocks what you reach for)
  if (touch() && selId) { const n = nodes.find(q => nodeId(q) === selId); if (n) { markSel(n); requestAnimationFrame(() => show(n)); } else selId = null; }
  else if (hoverId) { const n = nodes.find(q => nodeId(q) === hoverId); if (n) requestAnimationFrame(() => show(n)); }
  if (pending) { const n = nodes.find(q => nodeId(q) === pending.id), big = pending.big; pending = null; if (n) requestAnimationFrame(() => burst(n, big)); }

  // ---------- input ----------
  function wire(g, n) {
    g.addEventListener('click', e => { e.stopPropagation(); if (!touch()) return; selId = nodeId(n); markSel(n); show(n); });
    g.addEventListener('dblclick', e => { e.stopPropagation(); go(n, 'learn'); });
    g.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); go(n, 'back'); });
    g.addEventListener('mouseenter', () => { if (!touch()) { hoverId = nodeId(n); show(n); } });
    g.addEventListener('mouseleave', () => { if (!touch()) { hoverId = null; show(null); } });
  }
  svg.addEventListener('contextmenu', e => e.preventDefault());
  svg.addEventListener('click', () => { selId = null; markSel(null); show(null); });
  function go(n, op) {
    const node = nodeOf(n); if (!node) return;
    const s = nodeState(h, slots, node);
    if (op === 'learn' && !s.canBuy) { sfx?.('block'); return; }
    if (op === 'back' && !s.canTakeBack) return;
    if (op === 'back' && !town) { flash(n, 'Changes are free in town'); return; }
    if (op === 'learn' && s.swap && !town) { flash(n, 'Swap Awakenings in town'); return; }
    selId = nodeId(n);
    if (op === 'learn') pending = { id: nodeId(n), big: n.kind === 'apex' };
    if (!act(op, node)) pending = null;
  }
  const nodeOf = n => n.kind === 'rank' ? { kind: 'rank', id: n.id, r: n.r } : n.kind === 'awaken' || n.kind === 'apex' ? { kind: n.kind, id: n.id, j: n.j } : n.kind === 'passive' ? { kind: 'passive', id: n.id } : null;
  function markSel(n) {
    svg.querySelector('.stSel')?.remove();
    const hit = n && svg.querySelector(`[data-id="${nodeId(n)}"] .stHit`); if (!hit) return;
    el('circle', { class: 'stSel', cx: hit.getAttribute('cx'), cy: hit.getAttribute('cy'), r: +hit.getAttribute('r') + 4, fill: 'none', stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '3 5', opacity: .85 }, ng);
  }

  // ---------- the bubble beside the crystal ----------
  function info(n) {
    const a = ABILITIES[n.id], s = n.kind === 'base' || n.kind === 'ult' ? null : nodeState(h, slots, nodeOf(n));
    if ((n.kind === 'base' || n.kind === 'ult') && !isOpen(h, n.key)) return { kind: n.kind === 'ult' ? 'Ultimate' : 'Ability', name: a.name, text: 'You don\'t remember this one yet. It comes back to you as you fight.', st: 'Opens at level ' + opensAt(h.cls, n.key) };   // UNLOCK
    if (n.kind === 'base' || n.kind === 'ult') {
      const v = values(h, n.id), keys = Object.keys(v).filter(k => FIELDS[k]).slice(0, 4);
      const awName = t.aw[n.id] != null ? AWAKENINGS[n.id]?.[t.aw[n.id]]?.name : null;
      return { kind: n.kind === 'ult' ? `Ultimate (${keyLabel('R')})` : `Ability (${keyLabel(n.key)})`, name: awName || a.name,
        text: (NEW.abilityTips ? tipText(n.id, v) : /* ABILITY TIP: what it does, not how the tree works */ n.kind === 'ult' ? 'Grows with your class: it Awakens with your class path at level ' + LINE_RULES.advanceLevel + ' and reaches its Apex when you evolve at ' + LINE_RULES.evolveLevel + '.' : 'Rank it up, then pick one of two Awakenings that change how it works.'),
        st: `Rank ${p.ranks[n.id] || 0} of ${R.maxRank}`, stats: keys.map(k => `${FIELDS[k][0]} ${fmt(k, v[k])}`) };
    }
    if (n.kind === 'rank') {
      const now = values(h, n.id, n.r - 1, false), next = values(h, n.id, n.r, false), patch = a.ranks[n.r - 1]?.set || {};
      return { kind: a.name, name: 'Rank ' + n.r, text: Object.keys(patch).filter(k => FIELDS[k]).map(k => `${FIELDS[k][0]} ${fmt(k, now[k])} to ${fmt(k, next[k])}`).join('. ') || 'Stronger ' + a.name + '.', st: s.why, s };
    }
    if (n.kind === 'awaken') { const w = AWAKENINGS[n.id][n.j]; return { kind: 'Awakening of ' + a.name, name: w.name, text: w.text, st: s.why, s }; }
    if (n.kind === 'apex') { const w = AWAKENINGS[n.id][n.j]; return { kind: 'Apex of ' + w.name, name: w.apex.name, text: w.apex.text, st: s.why, s }; }
    if (n.kind === 'passive') return { kind: `Passive, rank ${s.rank} of ${TREE_RULES.passiveRanks}`, name: n.def.name, text: n.def.text + '.', st: s.why, s };
  }
  function show(n) {
    const i = n && info(n);
    if (!i) { bubble.classList.add('hide'); return; }
    const tc = touch(), s = i.s || {};
    const how = !tc && [s.canBuy && (s.swap ? 'Double-click to swap' : 'Double-click to learn'), s.canTakeBack && (town ? 'Right-click to take back' : 'Take back in town')].filter(Boolean).join('. ');
    bubble.innerHTML = `<div class="stKind">${i.kind}</div><h3>${i.name}</h3><p>${i.text}</p>` + (i.stats ? `<p class="stStats">${i.stats.join('<br>')}</p>` : '') +
      `<p class="stState">${i.st}</p>` + (how ? `<p class="stHow">${how}</p>` : '') +
      (tc && (s.canBuy || s.canTakeBack) ? `<div class="stBtns">${s.canBuy ? `<button type="button" data-op="learn">${s.swap ? 'Swap' : 'Learn'}</button>` : ''}${s.canTakeBack && town ? `<button type="button" class="alt" data-op="back">Take back</button>` : ''}</div>` : '');
    bubble.classList.remove('hide'); bubble.classList.toggle('touch', tc);
    bubble.querySelectorAll('[data-op]').forEach(b => b.onclick = () => go(n, b.dataset.op));
    place(n);
  }
  function place(n) {
    const hit = svg.querySelector(`[data-id="${nodeId(n)}"] .stHit`); if (!hit) return;
    const st = bubble.parentNode.getBoundingClientRect(), r = hit.getBoundingClientRect(), w = bubble.offsetWidth, hh = bubble.offsetHeight, gap = 10;
    let x = r.right - st.left + gap; if (x + w > st.width - 6) x = r.left - st.left - gap - w;
    x = Math.max(6, Math.min(st.width - w - 6, x));
    const y = Math.max(6, Math.min(st.height - hh - 6, r.top - st.top + r.height / 2 - hh / 2));
    bubble.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  }
  function flash(n, msg) { show(n); const p2 = document.createElement('p'); p2.className = 'stWarn'; p2.textContent = msg; bubble.append(p2); }
  function burst(n, big) {
    const [x, y] = n.at, f = svg.querySelector('.stFx'); if (!f) return;
    for (let i = 0; i < (big ? 3 : 1); i++) { const c = el('circle', { cx: x, cy: y, r: big ? 40 : 26, stroke: big ? '#fff' : col.c, class: 'stRipple' }, f); c.style.animationDelay = i * .15 + 's'; setTimeout(() => c.remove(), 1400); }
    const count = big ? 22 : 9;
    for (let i = 0; i < count; i++) {
      const a = Math.PI * 2 * i / count, d = (big ? 90 : 45) * (.7 + Math.random() * .6);
      const s = el('polygon', { points: `${x},${y - 5} ${x + 3},${y} ${x},${y + 5} ${x - 3},${y}`, fill: i % 3 ? col.c : '#fff', class: 'stSpark' }, f);
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      setTimeout(() => s.remove(), 1200);
    }
  }
}

function classNote(h, form, line) {
  const step = nextStep(h), paths = Object.values(line.branches).map(b => b.name).join(' or ');
  return {
    locked: `At level ${LINE_RULES.advanceLevel} your ${line.name} can walk the path of the ${paths}. Talk to the Class Master in Applebell Green.`,
    advance: `Your ${line.name} is ready to choose a path (${paths}). Talk to the Class Master in Applebell Green.`,
    wait: `Your ${form.title} evolves at level ${LINE_RULES.evolveLevel} at the Class Master in Applebell Green.`,
    evolve: `Your ${form.title} is ready to evolve. Talk to the Class Master in Applebell Green.`,
    final: `Your ${form.title} has reached its final form.`,
  }[step] || '';
}
