// THE BAG (character sheet, key I): page 1 = the hero in a window + the weapon with its Tidestone sockets;
// page 2 = stats, then tabs: Bag (weapons), Tidestones (the pouch), Stonewords (the book).
// Moved out of js/main.js for the Tidestones redesign. It changes gear only through js/equip.js and js/stones/stoneRules.js.
//   deps = { st, hero(), recalc(), toast(t), sfx(n), banner(t,cls,sec), drop(it), saveSoon(), wallet(hero) }
import { fists } from '../tessSword/rules.js'; import { WORDS as SWORDWORDS } from '../data/tessSword.js';   // TESSSWORD
import { RAR, STAT, SLOTS, weaponNamesFor } from '../data/items.js';
import { TREASURE } from '../data/treasure.js';
import { equipLeft, equipWeapon, secondWeapon, unequipLeft, unequipWeapon, settle, swapHands, handsText } from '../equip.js';
import { DUAL } from '../data/dualWield.js';   // DUAL: the weapon in the left hand
import { canDual, fitsLeft } from '../dualRules.js';
import { createLeftHand } from './leftHand.js';
import { CLASSES } from '../data/classes.js';
import { wordOn, fitSockets } from './stoneRules.js';
import { STONEWORDS, wordText } from '../data/stonewords.js';
import { stoneTipHtml, renderWeapon, renderPouch, renderBook, checkStoneword } from './stoneUi.js';
import { picture } from '../itemArt.js';
import { stonePicture } from './stoneArt.js';
import { createStatsPanel } from '../stats/statsPanel.js';   // STATS: totals box + Stats tab
import { createBagStage } from '../items3d/bagStage.js';   // 3D ITEM: the weapon turns in its hover card (switch: js/data/itemShow.js)
import { BAG_SHOW } from '../data/itemShow.js';
import { GLASS } from '../hud/glassTide.js';   // GLASS TIDE: the weapons and the pouch side by side, cards over the hero
import { markName, markText, TIDEMARKS, GROUPS } from '../data/tidemarks.js';   // TIDEMARKS
import { bossTable } from './weaponDrops.js';
import { ORANGE_RULE } from '../data/oranges.js';
import { keyLabel } from '../controls/scheme.js';
import { drawWho, cardSpot } from '../hud/glassBag.js';
import { icon } from '../ui/icons.js';   // ICONS: socket gems, stoneword mark, compare arrows
import { STONES, parseKey } from '../data/tidestones.js';
import { FULL, full, itemCard, nowCard, setup } from '../screens/newBag.js';   // SCREENS: the full-screen Bag
import { BAG_WORDS } from '../data/newScreens.js';
import { NEW } from '../data/newLooks.js';   // noStonewords
import { STILL } from '../ui/stillSigns.js';   // STILL WATER: js/screens/stillBag.js
import { calm, fitCard, inHandCell, loadAhead, setupStill, socketRings } from '../screens/stillBag.js';
import { padKeys } from '../controls/scheme.js';
import { draggable, dropSpot } from '../ui/drag.js';   // DRAG (owner, Dec 20): weapons move between the Bag and the weapon slot by dragging

const $ = id => document.getElementById(id);
const HINTS = {
  bag: 'Click a weapon to see it. Drag it onto your weapon (or double-click) to equip it' + (NEW.noStones ? '' : '; your stones move with you') + '. Right-click to drop it.',
  glassBag: 'Drag a weapon ' + (NEW.noStones ? '' : 'or a stone ') + 'onto your weapon, or double-click it. Right-click drops a weapon.',
  stones: 'Drag a stone onto a socket (or double-click it). Drag a set stone back here to take it out.',
  words: 'Stones set in the right order wake a stoneword. Found ones are written here.',
  stats: 'Class = your class and level' + (NEW.noStones ? '' : ' · Stones = Tidestones in your weapon') + ' · Souls = your Soul Altar',
};

export function createBag(deps) {
  const { st } = deps;
  const fresh = new Set();   // items that just arrived from the treasure: they glow in the bag for a few seconds
  let tab = 'bag';
  const tip = $('tip'), view = createBagStage();
  const stats = deps.stats ? createStatsPanel(deps.stats) : null;   // STATS: deps.stats = statsInfo() in js/main.js

  // ---- tooltip ----
  let docked = false;   // a weapon's card stands beside the Bag instead of following the pointer
  function moveTip(e) { tip.classList.toggle('nbDock', full()); if (docked || full()) return; const w = tip.offsetWidth, hh = tip.offsetHeight; let x = e.clientX + 16, y = e.clientY + 12; if (x + w > innerWidth - 8) x = e.clientX - w - 16; if (y + hh > innerHeight - 8) y = innerHeight - hh - 8; tip.style.left = Math.max(8, x) + 'px'; tip.style.top = Math.max(8, y) + 'px'; }
  function hideTip() { tip.style.display = 'none'; view.hide(); if (STILL) calm(view, st.eq.weapon); }
  function showHtml(h, e, color, pic) { docked = false; view.hide(); tip.innerHTML = h; tip.classList.toggle('nbHas', !!tip.querySelector('.nbNums'))/* SPEED: css/stillWater.css asked :has(.nbNums), and that cost every damage number 3 ms */; if (pic) tip.prepend(pic); tip.style.borderColor = color; tip.style.display = 'block'; moveTip(e); }
  // Beside the Bag's own things (weapon card, stats, tabs, slots), level with the slot: right of them if it fits, else left, over the
  // hero's side. No room on either side (narrow screens): it follows the pointer as before.
  function dockTip(e) {
    if (full()) { docked = true; return; }   // SCREENS: it has a place of its own, css/newBag.css
    if (!$('inv').classList.contains('open') || !tip.offsetWidth) return;
    if (GLASS) {
      const x = cardSpot(e.currentTarget, tip.offsetWidth, BAG_SHOW.gap), at = e.currentTarget?.getBoundingClientRect?.(); if (x == null) return;
      docked = true; tip.style.left = x + 'px'; tip.style.top = Math.min(innerHeight - tip.offsetHeight - 8, Math.max($('hubTabs').getBoundingClientRect().bottom + 8, (at?.height ? at.top + at.height / 2 : e.clientY) - tip.offsetHeight / 2)) + 'px'; return;
    }
    const own = ['weaponCard', 'stats', 'packTabs', 'bag'].map(id => $(id)?.getBoundingClientRect()).filter(r => r?.width), w = tip.offsetWidth, h = tip.offsetHeight, G = BAG_SHOW.gap;
    const L = Math.min(...own.map(r => r.left)) - G - w, R = Math.max(...own.map(r => r.right)) + G, x = R + w <= innerWidth - 8 ? R : L; if (!own.length || x < 8) return;
    const at = e.currentTarget?.getBoundingClientRect?.(), mid = at?.height ? at.top + at.height / 2 : e.clientY;
    docked = true; tip.style.left = x + 'px'; tip.style.top = Math.max(8, Math.min(innerHeight - h - 8, mid - h / 2)) + 'px';
  }
  const statRows = it => Object.entries(it.stats || {}).filter(([k]) => STAT[k]).map(([k, v], i) => `<div class="${i ? 'a' : 's'}">${STAT[k].f(v)} ${STAT[k].n}</div>`).join('');
  function socketsLine(it) {
    if (NEW.noStones || !it.sockets) return ''; if (STILL) return socketRings(it);
    const gems = Array.from({ length: it.sockets }, (_, i) => { const k = it.stones?.[i]; return k ? icon('gem', { color: STONES[parseKey(k)?.id]?.color }) : icon('gemEmpty'); }).join('');
    return `<div class="sk"><span class="gems">${gems}</span> ${it.sockets} socket${it.sockets > 1 ? 's' : ''}</div>`;
  }
  // TIDEMARKS: what its magic does, one line each. A deep one glows.
  const marksLines = it => (it.marks || []).filter(m => TIDEMARKS[m.id]).map(m => { const g = GROUPS[TIDEMARKS[m.id].group];
    return `<div class="mark${m.deep ? ' deep' : ''}" style="--mark:${g.color}">${icon(g.icon, { color: g.color })}<span><b>${m.deep ? 'Deep ' : ''}${markName(m, keyLabel)}</b> ${markText(m, keyLabel)}</span></div>`; }).join('');
  // LOOT TABLE: under the Bag, what this dungeon's boss can drop, with this hero's real chances
  function dropsLine() {
    let box = $('bossDrops'); if (!box) { box = document.createElement('p'); box.id = 'bossDrops'; box.className = 'bossDrops'; $('bag').after(box); }
    const d = deps.drops?.(), t = d && bossTable(d.boss, d.kinds, deps.hero()?.loot?.[d.boss]); box.hidden = !t; if (!t) return;
    const pct = v => Math.round(v * 100) + '%', c = t.colors;
    box.innerHTML = `<b>${d.name}</b> drops one weapon: <span style="color:${RAR.magic.c}">${RAR.magic.n} ${pct(c.magic)}</span>, <span style="color:${RAR.rare.c}">${RAR.rare.n} ${pct(c.rare + c.epic)}</span>.`
      + t.oranges.map(o => ` <span style="color:${RAR.legendary.c}">${o.name} ${pct(o.chance)}</span>${o.chance < 1 ? `, certain within ${o.left} win${o.left === 1 ? '' : 's'}` : ''}.`).join('');
  }
  // it = an item (weapon, or anything with a name) or a stone item; cmp = compare with the equipped weapon.
  function showTip(it, e, cmp) {
    if (it.stone) return showHtml(stoneTipHtml(it.key || it.stone + ':' + it.rank), e, RAR[it.rar]?.c || '#fff', stonePicture(it));
    const R0 = RAR[it.rar] || RAR.common, hands = handsText(it);
    let h = `<div class="n" style="color:${R0.c}">${it.name}</div><div class="t">${R0.n} ${SLOTS[it.slot]?.n || 'Item'}${hands ? ' · ' + hands : ''}</div>${it.ilvl ? `<div class="t">Item level ${it.ilvl}</div>` : ''}${statRows(it)}${socketsLine(it)}`;   // SCALING: item level (named weapons have none)
    if (full()) { const eq = left?.picking && st.eq.left || st.eq.weapon, word = it === st.eq.weapon && wordOn(it), dual = cmp && canDual(deps.hero()) && fitsLeft(it) && st.inv.includes(it) && !left?.picking && !padKeys();
      h = itemCard(it, eq, { compare: !!cmp && it.slot === 'weapon' && eq !== it, hands, sockets: socketsLine(it), marks: marksLines(it), how: dual ? BAG_WORDS.left : '', word: word ? `<div class="pw">${icon('sparkle')}${STONEWORDS[word.id].name}, level ${word.level}: ${wordText(word.id, word.level)}</div>` : '' }); return finish(); }   // SCREENS
    if (it.powerName) h += `<div class="pw orange">${icon('star')}${it.powerName}: ${it.powerText}</div>`;
    h += marksLines(it);
    const word = it === st.eq.weapon && wordOn(it);
    if (word) h += `<div class="pw">${icon('sparkle')}${STONEWORDS[word.id].name}, level ${word.level}: ${wordText(word.id, word.level)}</div>`;
    const eq = left?.picking && st.eq.left || st.eq.weapon;   // DUAL: choosing for the left hand compares with what is in it
    if (cmp && it.slot === 'weapon' && eq !== it) {
      const keys = new Set([...Object.keys(it.stats || {}), ...Object.keys(eq?.stats || {})]); let rows = '';
      for (const k of keys) { if (!STAT[k]) continue; const d = (it.stats?.[k] || 0) - (eq?.stats?.[k] || 0); if (Math.abs(d) < 1e-6) continue; const v = Math.round(Math.abs(d) * 100) / 100;
        rows += `<div class="${d > 0 ? 'up' : 'dn'}">${icon(d > 0 ? 'up' : 'down')} ${STAT[k].f(v).replace(/^[+−]/, '')} ${STAT[k].n}</div>`; }
      const ds = NEW.noStones ? 0 : (it.sockets || 0) - (eq?.sockets || 0); if (ds) rows += `<div class="${ds > 0 ? 'up' : 'dn'}">${icon(ds > 0 ? 'up' : 'down')} ${Math.abs(ds)} socket${Math.abs(ds) > 1 ? 's' : ''}</div>`;
      h += `<hr><div class="t">${eq ? (left?.picking ? 'Compared to your left hand' : 'Compared to your weapon') : 'You have no weapon equipped'}</div>${rows}`;
    }
    if (cmp && canDual(deps.hero()) && fitsLeft(it) && st.inv.includes(it) && !left?.picking) h += `<div class="t">Double-click: right hand. Shift + double-click: left hand.</div>`;   // DUAL
    if (it.flavor) h += `<div class="f">${it.flavor}</div>`;
    finish();
    function finish() {
    const pic = picture(it);
    if (!view.can(it)) { showHtml(h, e, R0.c, pic); dockTip(e); if (STILL && full()) fitCard(tip); return; }
    const box = document.createElement('div'); box.className = 'tip3d'; box.style.setProperty('--glint', R0.c); box.append(pic);   // the picture shows until the 3D weapon is in
    showHtml(h, e, R0.c, box); dockTip(e); if (STILL && full()) fitCard(tip); view.show(it, box);
    }
  }
  addEventListener('pointermove', e => { if (tip.style.display === 'block') moveTip(e); });
  const tipApi = { show: (html, e, color) => showHtml(html, e, color), hide: hideTip };

  // ---- actions ----
  function changed() { deps.recalc(); render(); deps.saveSoon(); checkStoneword(ctx); }
  const ctx = { hero: deps.hero, weapon: () => st.eq.weapon, changed, toast: deps.toast, sfx: deps.sfx, banner: deps.banner, tip: tipApi };
  function equipFromBag(i, hand) {   // hand 'left' (DUAL)
    const it = st.inv[i]; if (!it) return; if (fists(deps.hero())) { deps.sfx('uiNo|'); deps.toast(SWORDWORDS.later); return; }   // TESSSWORD
    const p = (hand === 'left' ? equipLeft : equipWeapon)(deps.hero(), st.eq, it);
    if (p.error) { deps.sfx('uiNo|'); deps.toast(p.error); return; }
    if (st.inv.length - 1 + p.out.length > TREASURE.bagSize) { st.inv.splice(i, 1); (deps.hero().overflow ??= []).push(p.out.pop()); st.inv.splice(i, 0, ...p.out); st.eq = p.eq; deps.toast('Bag is full, one weapon waits with your treasure'); left?.done(); hideTip(); changed(); return; }
    st.eq = p.eq; st.inv.splice(i, 1, ...p.out); left?.done();
    deps.sfx('gearNew|pickup'); if (p.note) deps.toast(p.note);
    hideTip(); changed();
  }
  function unequip() {
    if (st.inv.length >= TREASURE.bagSize) { deps.toast('Bag is full'); return; }
    const had = st.eq.weapon?.stones?.some(Boolean); const p = unequipWeapon(deps.hero(), st.eq); if (!p) return;
    st.eq = p.eq; st.inv.push(...p.out); if (had && !p.kept && !NEW.noStones) deps.toast('Your Tidestones went to your pouch');
    hideTip(); changed();
  }
  // DUAL: the left hand in the weapon card: click it and pick a weapon, or drag one onto it
  const left = DUAL.on ? createLeftHand({ st, hero: deps.hero, toast: deps.toast, sfx: deps.sfx, showTip: (it, e) => showTip(it, e, false), hideTip, redraw: () => render(),
    swap() { const p = swapHands(deps.hero(), st.eq); if (!p) return; st.eq = p.eq; deps.sfx('gearNew|pickup'); if (p.note) deps.toast(p.note); hideTip(); changed(); },
    takeOff() { if (st.inv.length >= TREASURE.bagSize) { deps.toast('Bag is full'); return; } const p = unequipLeft(st.eq); if (!p) return; st.eq = p.eq; st.inv.push(...p.out); deps.sfx('gearNew|pickup'); hideTip(); changed(); } }) : null;
  // Anything the hero may no longer hold goes to the bag (or waits with the treasure if the bag is full). Always recalcs,
  // so a hero loaded from an old save gets stats without the old armor.
  function settleGear() {
    if (left && deps.hero()) { const h = deps.hero(), C = CLASSES[h.cls]; secondWeapon(h, st.eq, C?.powers?.includes('dualWield') ? weaponNamesFor(C.weapons) : null); }   // DUAL
    const out = settle(deps.hero(), st.eq);
    for (const it of st.inv) fitSockets(it);
    for (const it of out) { if (st.inv.length < TREASURE.bagSize) st.inv.push(it); else { const h = deps.hero(); if (h) { h.overflow ??= []; h.overflow.push(it); } } }
    deps.recalc();
    if (out.length) deps.toast(out.map(it => it.name).join(', ') + ' went to your bag');
  }

  // ---- drawing ----
  function slotBtn(it) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'slot' + (it ? '' : ' empty');
    if (it) { b.dataset.rarity = it.rar; b.append(picture(it)); const c = RAR[it.rar]?.c || '#fff'; b.style.setProperty('--glint', c); b.style.borderColor = c; b.style.boxShadow = `inset 0 0 14px ${c}66`; b.setAttribute('aria-label', it.name);
      if (NEW.noStones) b.setAttribute('aria-label', it.name); else if (it.sockets) b.setAttribute('aria-label', `${it.name}, ${(it.stones || []).filter(Boolean).length} of ${it.sockets} sockets filled`);   // the dots themselves come with picture() (js/itemArt.js)
    }
    return b;
  }
  let render = draw; function draw() {
    const hero = deps.hero();
    $('wallet').textContent = hero ? deps.wallet(hero) : '';
    // the treasure button only shows while gear is still waiting to go in the bag
    const waiting = hero?.overflow?.length || 0; $('pastTreasure').hidden = !waiting; $('pastTreasure').textContent = 'Treasure waiting · ' + waiting;
    // page 1: the weapon and its sockets under the hero
    if (hero) { renderWeapon($('weaponCard'), ctx, { onWeapon: unequip, onTip: (w, e) => showTip(w, e, false), second: left && canDual(hero) ? left : undefined }); if (FULL) nowCard($('weaponCard'), st.eq.weapon); if (STILL) fitCard($('weaponCard')); }
    // page 2: stats (two columns), then the open tab
    if (stats) { stats.preview(null); stats.totals($('stats')); }   // STATS: totals from the real recalc (js/stats/statsPanel.js)
    for (const b of document.querySelectorAll('#packTabs button')) b.setAttribute('aria-pressed', b.dataset.tab === tab);
    for (const p of document.querySelectorAll('#inv .tabPage')) p.hidden = p.dataset.tab !== tab && !(!NEW.noStones && GLASS && tab === 'bag' && p.dataset.tab === 'stones');
    $('inv').dataset.page = tab; if (GLASS) { drawWho(hero, st); if (tab === 'bag' && hero) renderPouch($('pouch'), ctx); }
    $('invHint').textContent = left?.picking && tab === 'bag' ? DUAL.words.pick : FULL && (tab === 'bag' || tab === 'stones') ? (padKeys() ? BAG_WORDS.hintPad : tab === 'bag' ? STILL ? BAG_WORDS.hintStill : BAG_WORDS.hint : BAG_WORDS.stones) : GLASS && tab === 'bag' ? HINTS.glassBag : HINTS[tab].replaceAll(' · ', GLASS ? ', ' : ' · ');
    const n = hero?.stones ? Object.values(hero.stones.pouch).reduce((a, b) => a + b, 0) : 0;
    if (!NEW.noStones) document.querySelector('#packTabs [data-tab=stones]').textContent = 'Tidestones' + (n ? (GLASS ? ' ' : ' · ') + n : '');
    if (tab === 'bag') {
      const bag = $('bag'), top = bag.scrollTop; bag.innerHTML = ''; dropSpot(bag, ['worn', 'wornLeft']); left?.mark(bag); if (STILL && st.eq.weapon) { const w = st.eq.weapon, b = inHandCell(slotBtn(w), e => showTip(w, e, false), hideTip); bag.append(b); draggable(b, { kind: 'worn', picture: () => picture(w), onStart: hideTip, onDrop: spot => { if (spot?.classList.contains('lhand')) left?.swap(); else if (spot) unequip(); } }); }   // DRAG: the worn weapon dropped on the Bag comes off
      for (let i = 0; i < TREASURE.bagSize; i++) {
        const it = st.inv[i]; const b = slotBtn(it); if (it && fresh.has(it)) b.classList.add('fresh');
        if (it) {
          if (left?.picking) { b.classList.toggle('fits', fitsLeft(it)); b.classList.toggle('fitsNot', !fitsLeft(it)); }
          b.addEventListener('click', e => { if (left?.picking) equipFromBag(i, 'left'); else if (full()) { if (e.detail < 2) equipFromBag(i, e.shiftKey && canDual(hero) ? 'left' : undefined); }/* SCREENS: one click equips, the second one of a quick double click is not for the weapon that just came off */ else showTip(it, e, true); });   // DRAG: a click only shows the weapon
          if (left && canDual(hero) && fitsLeft(it)) b.dataset.left = '';   // CONTROLLER: the upper button puts it in the left hand (ITEMS in js/data/controller.js)
          b.addEventListener('dblclick', e => full() && e.isTrusted ? 0 : equipFromBag(i, e.shiftKey && canDual(hero) ? 'left' : undefined));
          draggable(b, { kind: 'bagWeapon', picture: () => picture(it), onStart: hideTip, onDrop: spot => { if (spot) equipFromBag(i, spot.classList.contains('lhand') ? 'left' : undefined); } });
          b.addEventListener('contextmenu', e => { e.preventDefault(); st.inv.splice(i, 1); deps.drop(it); render(); hideTip(); });
          b.addEventListener('pointerenter', e => { showTip(it, e, true); stats?.preview(it); });
          b.addEventListener('pointerleave', () => { hideTip(); stats?.preview(null); });
          // keyboard: a focused weapon opens the same card beside its slot
          b.addEventListener('focus', () => { stats?.preview(it); if (b.matches(':focus-visible')) { const r = b.getBoundingClientRect(); showTip(it, { clientX: r.right, clientY: r.top, currentTarget: b }, true); } });
          b.addEventListener('blur', () => { stats?.preview(null); hideTip(); });
        }
        bag.appendChild(b);
      }
      if (STILL) bag.scrollTop = top; $('bagN').textContent = st.inv.length + ' / ' + TREASURE.bagSize; dropsLine();
    } else if (tab === 'stones' && hero) renderPouch($('pouch'), ctx);
    else if (tab === 'words') renderBook($('book'), hero);
    else if (tab === 'stats' && stats) stats.table($('statsPage'));
    if (STILL && tip.style.display !== 'block') calm(view, st.eq.weapon);
  }
  if (GLASS) $('pouch').addEventListener('wheel', e => { if (tab !== 'bag') return; e.preventDefault(); $('pouch').scrollLeft += e.deltaY || e.deltaX; }, { passive: false });   // one row of stones: the wheel moves along it
  if (NEW.noStonewords) { document.querySelector('#packTabs [data-tab=words]')?.remove(); $('packTabs').classList.add('two'); } if (NEW.noStones) document.querySelector('#packTabs [data-tab=stones]')?.remove();          // no book of stonewords any more
  for (const b of document.querySelectorAll('#packTabs button')) b.addEventListener('click', () => { tab = b.dataset.tab; hideTip(); render(); });
  dropSpot(document.querySelector('#packTabs [data-tab=bag]'), ['worn', 'wornLeft']); if (!NEW.noStones) dropSpot(document.querySelector('#packTabs [data-tab=stones]'), ['setStone']);   // DRAG: the tab names take drops too

  const api = { render, showTip, hideTip, close3d: view.rest, view, settleGear, fresh, ctx, setTab(t) { tab = t; } };
  setupStill(); loadAhead(view, st, deps.hero); const more = setup(api); if (more) { const was = api.render; api.render = render = () => { was(); more(); }; }   // SCREENS
  return api;
}
