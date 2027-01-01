// TIDESTONE UI pieces shared by the Bag (js/stones/bagUi.js) and the Stonecutter (town service, opened from the pause menu):
// the weapon with its sockets, the stone pouch, the Stonewords book, and the first-discovery fanfare.
// It only changes the hero through js/stones/stoneRules.js; `ctx` passes in the game's hooks.
//   ctx = { hero(), weapon(), changed() (recalc + redraw + save), toast(t), sfx(n), banner(t, cls, sec), tip: {show(it, e), hide()} }
import { TIDEMARKS, GROUPS, markName } from '../data/tidemarks.js';
import { keyLabel } from '../controls/scheme.js';
import { RAR } from '../data/items.js';
import { STONES, ROMAN, MAX_RANK, COMBINE_COUNT, parseKey, stoneItem, stoneText, stoneName } from '../data/tidestones.js';
import { STONEWORDS, STONEWORD_ORDER, wordText } from '../data/stonewords.js';
import { pouchList, socketStone, unsocket, canCombine, combine, activeStoneword, wordOn, canBlend, blend, takeOffer, discover, fitSockets } from './stoneRules.js';
import { stonePicture } from './stoneArt.js';
import { picture } from '../itemArt.js';
import { GLASS } from '../hud/glassTide.js'; import { NEW } from '../data/newLooks.js';   // noStonewords
import { full } from '../screens/newBag.js';   // SCREENS: in the full-screen Bag one click is enough
import { icon } from '../ui/icons.js';   // ICONS: empty-slot ghost, stoneword mark
import { draggable, dropSpot } from '../ui/drag.js';   // DRAG (owner, Dec 20): stones and weapons move by dragging

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

// Tooltip HTML for a stone (key or item).
export function stoneTipHtml(key, count) {
  const s = parseKey(key); if (!s) return '';
  const c = RAR[stoneItem(s.id, s.rank).rar].c;
  let h = `<div class="n" style="color:${c}">${stoneName(s.id, s.rank)}</div><div class="t">Tidestone · Rank ${ROMAN[s.rank]}${count ? ' · ' + count + ' in pouch' : ''}</div>`;
  h += `<div class="s">${stoneText(s.id, s.rank)}</div>`;
  if (s.rank < MAX_RANK) h += `<div class="t nx">Rank ${ROMAN[s.rank + 1]}: ${stoneText(s.id, s.rank + 1)}</div>`;
  return h;
}

// After the weapon's stones change: is a stoneword spelled? The first time a hero spells one: big words and toast. No fanfare: its own sound (`wake`, js/stones/weaponLooks.js)
// plays at the same moment, and the victory tune lay on top of it, so nobody heard the fire take over the sword (the owner, Dec 29).
export function checkStoneword(ctx, root) {
  const id = activeStoneword(ctx.weapon()); if (!id) return null;
  if (discover(ctx.hero(), id)) {
    const w = STONEWORDS[id];
    ctx.banner?.('Stoneword found: ' + w.name, 'victory', 2.4);
    ctx.toast(w.name + ': ' + wordText(id, wordOn(ctx.weapon()).level) + ' (written in your Stonewords book)');
    for (const r of document.querySelectorAll('.weaponCard')) { r.classList.remove('wordFound'); void r.offsetWidth; r.classList.add('wordFound'); }
    root?.classList.add('wordFound');
  }
  return id;
}

// The weapon card: picture, name, line, and its sockets. Drag a set stone to the pouch (or double-click it) to take it out.
export function renderWeapon(box, ctx, { onWeapon, onTip, second } = {}) {   // second (DUAL) = adds the left hand (js/stones/leftHand.js)
  box.replaceChildren();
  const w = ctx.weapon(); box.className = 'weaponCard' + (w ? '' : ' none');
  const slot = el('button', 'slot wSlot'); slot.type = 'button';
  if (w) {
    fitSockets(w); const c = RAR[w.rar].c;
    slot.dataset.rarity = w.rar; slot.style.setProperty('--glint', c); slot.style.borderColor = c; slot.style.boxShadow = `inset 0 0 16px ${c}66`; slot.append(picture(w));
    slot.setAttribute('aria-label', w.name);
    slot.onpointerenter = e => onTip?.(w, e); slot.onpointerleave = () => ctx.tip?.hide();
    slot.onclick = e => onTip?.(w, e);   // DRAG: a click only shows the weapon; it never takes it off
    if (onWeapon) draggable(slot, { kind: 'worn', picture: () => picture(w), onStart: () => ctx.tip?.hide(), onDrop: spot => { if (spot?.classList.contains('lhand')) second?.swap(); else if (spot) onWeapon(); } });
    else slot.classList.add('still');
  } else { slot.innerHTML = `<span class="ghost">${icon('sword')}</span>`; slot.classList.add('empty'); }
  const info = el('div', 'wInfo');
  info.append(el('b', 'wName', w ? w.name : 'No weapon'));
  if (w) info.lastChild.style.color = w.rar === 'common' ? '#6b5560' : RAR[w.rar].c;
  info.append(el('small', 'wLine', w ? `${RAR[w.rar].n} weapon · ${w.stats?.dmg || 0} damage${NEW.noStones ? '' : ` · ${w.sockets} socket${w.sockets > 1 ? 's' : ''}`}` : 'Pick one from your Bag'));
  if (w?.ilvl) info.append(el('small', 'wLine', `Item level ${w.ilvl}`));   // SCALING: item level
  const sockets = el('div', 'sockets'), spell = wordOn(w);   // the word's stones light up together, a spare one stays apart
  for (let i = 0; i < (NEW.noStones ? 0 : w?.sockets || 0); i++) {
    const key = w.stones[i], sung = spell && i >= spell.at && i < spell.at + spell.count, b = el('button', 'socket' + (key ? ' full' : '') + (sung ? ' sung' : '') + (sung && i > spell.at ? ' linked' : '')); b.type = 'button';
    if (key) {
      const s = parseKey(key); b.style.setProperty('--gem', STONES[s.id].color); b.append(stonePicture(key));
      b.setAttribute('aria-label', stoneName(s.id, s.rank) + ', drag to your pouch or double-click to take out');
      const tipOf = e => ctx.tip?.show(stoneTipHtml(key) + '<div class="t">Drag it to your pouch, or double-click, to take it out</div>', e, STONES[s.id].color);
      const takeOut = () => { unsocket(ctx.hero(), w, i); ctx.sfx('pickup'); ctx.tip?.hide(); ctx.changed(); };
      b.onclick = e => full() ? e.detail < 2 && takeOut() : tipOf(e); b.ondblclick = e => full() && e.isTrusted || takeOut();   // DRAG: a click only shows the stone
      b.onpointerenter = tipOf; b.onpointerleave = () => ctx.tip?.hide();
      draggable(b, { kind: 'setStone', picture: () => stonePicture(key, { pips: false }), onStart: () => ctx.tip?.hide(), onDrop: spot => { if (spot) takeOut(); } });
    } else { b.setAttribute('aria-label', 'Empty socket'); b.title = 'Empty socket: drag a Tidestone here'; }
    b.dataset.socket = i; dropSpot(b, ['stone']);
    sockets.append(b);
  }
  if (!NEW.noStones) info.append(sockets);
  const id = spell?.id;
  if (id) { const ww = el('div', 'wWord'); ww.innerHTML = icon('sparkle'); ww.append(STONEWORDS[id].name + ', level ' + spell.level); info.append(ww); }
  if (w?.marks?.length) { const m = el('div', 'wMarks'); for (const x of w.marks) if (TIDEMARKS[x.id]) { const s = el('span', x.deep ? 'deep' : '', markName(x, keyLabel)); s.style.setProperty('--mark', GROUPS[TIDEMARKS[x.id].group].color); m.append(s); } info.append(m); }   // TIDEMARKS
  if (w?.powerName) info.append(el('div', 'wPower', w.powerName + ': ' + w.powerText));
  box.append(slot, info); second?.draw(box, slot);
  dropSpot(box, ['stone', 'bagWeapon']);   // DRAG: a stone dropped on the card goes in the first empty socket (or the socket under it)
}

// DRAG: a stone from the pouch was let go over `spot` (a socket, the weapon card, or nothing).
function dropStone(ctx, key, spot) {
  if (!spot) return;
  const w = ctx.weapon();
  if (!w) { ctx.toast('Equip a weapon first, then set stones in its sockets'); return; }
  const at = spot.dataset.socket != null ? +spot.dataset.socket : undefined;   // a full socket swaps: its stone goes back to the pouch
  if (socketStone(ctx.hero(), w, key, at) < 0) { ctx.toast('No empty socket. Drop it on a set stone to swap them'); return; }
  ctx.sfx('loot'); ctx.tip?.hide(); ctx.changed(); checkStoneword(ctx);
}

// The stone pouch: one tile per stack (stone + rank) with its count. Drag one onto a socket (or double-click) to set it.
// combine:true (the Stonecutter) adds a "Cut 3 into II" button under stacks that can be combined.
export function renderPouch(box, ctx, { combine: cutter = false } = {}) {
  box.replaceChildren(); dropSpot(box, ['setStone']);   // DRAG: a set stone dropped here comes out of the weapon
  const list = pouchList(ctx.hero());
  if (!list.length) { box.append(el('p', 'pouchEmpty', 'No Tidestones yet. Bosses always drop some; elites sometimes.')); return; }
  for (const s of list) {
    const tile = el('div', 'stoneTile'), b = el('button', 'slot stone'); b.type = 'button';
    const c = RAR[stoneItem(s.id, s.rank).rar].c;
    b.dataset.rarity = stoneItem(s.id, s.rank).rar; b.style.borderColor = c; b.style.boxShadow = `inset 0 0 12px ${STONES[s.id].color}88`;
    b.append(stonePicture(s.key, { pips: false }), el('span', 'rk', ROMAN[s.rank])); if (s.n > 1) b.append(el('span', 'cnt', '×' + s.n));
    b.setAttribute('aria-label', stoneName(s.id, s.rank) + ' × ' + s.n);
    const tipOf = e => ctx.tip?.show(stoneTipHtml(s.key, s.n) + '<div class="t">Drag it onto a socket, or double-click, to set it in your weapon</div>', e, STONES[s.id].color);
    b.onclick = e => full() && !cutter ? e.detail < 2 && set() : tipOf(e);   // DRAG: a click only shows the stone
    b.ondblclick = e => full() && !cutter && e.isTrusted || set();
    const set = () => {
      const w = ctx.weapon();
      if (!w) { ctx.toast('Equip a weapon first, then set stones in its sockets'); return; }
      if (socketStone(ctx.hero(), w, s.key) < 0) { ctx.toast('No empty socket. Drag a stone onto a set one to swap them'); return; }
      ctx.sfx('loot'); ctx.tip?.hide(); ctx.changed(); checkStoneword(ctx);
    };
    draggable(b, { kind: 'stone', picture: () => stonePicture(s.key, { pips: false }), onStart: () => ctx.tip?.hide(), onDrop: spot => dropStone(ctx, s.key, spot) });
    b.onpointerenter = tipOf;
    b.onpointerleave = () => ctx.tip?.hide();
    tile.append(b);
    if (cutter) {
      // one line under every stone, always the same: cut on the left, blend on the right (js: renderBlend fills in the right one)
      const keys = el('div', 'stoneKeys');
      if (canCombine(ctx.hero(), s.key)) {
        const cut = el('button', 'cut', 'Cut'); cut.type = 'button'; cut.setAttribute('aria-label', `Cut ${COMBINE_COUNT} into one of rank ${ROMAN[s.rank + 1]}`); cut.title = cut.getAttribute('aria-label');
        cut.onclick = () => {
          const r = combine(ctx.hero(), s.key, ctx.rng); if (!r) return; const k = parseKey(r.key), name = stoneName(k.id, k.rank);
          ctx.sfx(r.song ? 'stoneSong' : 'lootRare');
          ctx.toast(r.song === 'higher' ? `The stone sang! It came out one rank higher: ${name}` : r.song === 'back' ? `The stone sang! ${name}, and one stone came back` : `The Stonecutter made you a new ${name}`);
          ctx.changed(); const t = [...box.children].find(t => t.dataset.key === r.key); t?.classList.add('born', ...(r.song ? ['song'] : []));
        };
        keys.append(cut);
      } else keys.append(el('small', 'need', s.rank >= MAX_RANK ? 'Top' : `${s.n} / ${COMBINE_COUNT}`));
      const lay = el('button', 'lay', 'Blend'); lay.type = 'button'; lay.disabled = true; keys.append(lay); tile.append(keys);
    }
    tile.dataset.key = s.key;
    box.append(tile);
  }
}

// The Stonewords book: found pages show the recipe and effect; the rest are unread pages with a rumor.
export function renderBook(box, hero) {
  box.replaceChildren();
  const found = new Set(hero?.stones?.words || []);
  box.append(el('p', 'bookCount', `${found.size} of ${STONEWORD_ORDER.length} stonewords found`));
  for (const id of STONEWORD_ORDER) {
    const w = STONEWORDS[id], page = el('div', 'wordPage' + (found.has(id) ? ' found' : ''));
    if (found.has(id)) {
      page.append(el('b', '', w.name));
      const r = el('div', 'recipe'); w.stones.forEach((s, i) => { if (i) r.append(el('span', 'arrow', '›')); const g = stonePicture(s + ':1', { pips: false }); g.title = STONES[s].name; r.append(g); });
      page.append(r, el('p', '', wordText(id, 1)), el('small', '', `${w.stones.length} stones side by side, in this order. Its weakest stone sets its level.`));
      const sung = hero?.stones?.verses?.includes(id); page.append(el('p', 'verse' + (sung ? ' sung' : ''), sung ? 'Second verse: ' + w.verse.text : '')); if (!sung) page.lastChild.setAttribute('aria-label', 'An empty line');
    } else {
      if (GLASS) { const pad = el('div', 'recipe'); pad.innerHTML = `<span class="gtSecret">${icon('gemEmpty')}</span>`; page.append(pad); }
      page.append(el('b', '', 'An unread page'), el('p', 'rumor', '“' + w.rumor + '”'));
    }
    box.append(page);
  }
}

// THE STONECUTTER (town): weapon + sockets on the left, the pouch with Cut buttons on the right.
export function renderStonecutter(body, ctx) {
  const redraw = () => renderStonecutter(body, ctx);
  const c2 = { ...ctx, changed: () => { ctx.changed(); redraw(); } };
  body.replaceChildren();
  body.append(el('p', 'cutIntro', `Bring me ${COMBINE_COUNT} of a kind and I cut them into one of the next rank.`));
  const cols = el('div', 'cutCols'), left = el('section', 'cutWeapon'), right = el('section', 'cutPouch');
  left.append(el('h3', '', 'Your weapon')); const card = el('div'); left.append(card); renderWeapon(card, c2, { onTip: ctx.weaponTip });
  if (!NEW.noStonewords) { const book = el('div', 'book'); left.append(el('h3', '', 'Stonewords')); left.append(book); renderBook(book, ctx.hero()); }
  right.append(el('h3', '', 'Stone pouch')); const grid = el('div', 'pouch cutter'); right.append(grid); renderPouch(grid, c2, { combine: true });
  const bench = el('section', 'blend'); right.prepend(bench); renderBlend(bench, c2, grid);
  cols.append(left, right); body.append(cols);
}

// BLEND: three different stones of one rank go on the bench, three results come up, the player takes one.
let onBench = [];
function renderBlend(box, ctx, pouch) {
  const h = ctx.hero(), offer = h.stones?.offer; box.append(el('h3', '', 'Blend'));
  const tile = (key, title, act) => { const b = el('button', 'slot stone'); b.type = 'button'; const s = parseKey(key); b.dataset.rarity = stoneItem(s.id, s.rank).rar; b.style.borderColor = STONES[s.id].color; b.append(stonePicture(key, { pips: false }), el('span', 'rk', ROMAN[s.rank]));
    b.setAttribute('aria-label', title + stoneName(s.id, s.rank)); b.onclick = act; b.onpointerenter = e => ctx.tip?.show(stoneTipHtml(key), e, STONES[s.id].color); b.onpointerleave = () => ctx.tip?.hide(); return b; };
  const row = el('div', 'pouch bench');
  if (offer) {
    onBench = []; box.append(el('p', '', 'Three came out of the cut. Take one.'));
    for (const key of offer) row.append(tile(key, 'Take the ', () => { ctx.tip?.hide(); takeOffer(h, key); ctx.sfx('stoneSong'); ctx.toast('You took the ' + stoneName(parseKey(key).id, parseKey(key).rank)); ctx.changed(); }));
    row.classList.add('offer'); box.append(row); return;
  }
  onBench = onBench.filter(k => (h.stones?.pouch?.[k] || 0) > 0);
  box.append(el('p', '', 'Three different stones of one rank make one of the next. You choose which.'));
  const again = () => { box.replaceChildren(); renderBlend(box, ctx, pouch); };
  for (let i = 0; i < 3; i++) row.append(onBench[i] ? tile(onBench[i], 'Take back the ', () => { onBench.splice(i, 1); ctx.tip?.hide(); again(); }) : el('span', 'spot'));
  const go = el('button', 'cut', 'Blend'); go.type = 'button'; go.disabled = !canBlend(h, onBench);
  go.onclick = () => { if (blend(h, onBench, ctx.rng)) { onBench = []; ctx.sfx('lootRare'); ctx.changed(); } };
  row.append(go); box.append(row);
  for (const t of pouch.children) {   // each stack gets a small button that lays one on the bench
    const lay = t.querySelector('.lay'); if (!lay) continue; lay.disabled = true; lay.onclick = null; const s = parseKey(t.dataset.key), first = onBench[0] && parseKey(onBench[0]);
    if (s.rank >= MAX_RANK || onBench.length >= 3 || onBench.some(k => parseKey(k).id === s.id) || (first && first.rank !== s.rank)) continue;
    lay.disabled = false; lay.onclick = () => { onBench.push(t.dataset.key); ctx.sfx('loot'); again(); };
  }
}
