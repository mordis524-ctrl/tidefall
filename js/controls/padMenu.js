// CONTROLLER, walking through menus: one mover for every window of the game. It finds the window on top (WINDOWS in js/data/controller.js), goes
// from thing to thing by where they stand on the screen (js/controls/padSpace.js), and does what a mouse would do there: click, double-click,
// right-click, hover, drag. No window had to be rewritten for it; a new window needs a row in WINDOWS, a thing with its own clicks a row in ITEMS.
//   const menu = createPadMenu({ sfx, pad });   menu.window()   the row of the window on top, or null
//   menu.step(win, s, dt, now)   one frame      menu.soft(win, s)   the same for things on the fight screen      menu.rest()   nothing is chosen
import { ITEMS, REACHABLE, STICK, WINDOWS, WORDS } from '../data/controller.js';
import { glyph } from '../ui/padIcons.js';
import { board } from './padBoard.js';
import { closest, nextTo } from './padSpace.js';

const doc = document, L = WORDS.legend, seen = el => !!el && el.isConnected && (el.checkVisibility ? el.checkVisibility({ checkVisibilityCSS: true }) : el.getClientRects().length > 0);
const boxOf = el => (el.querySelector?.(':scope > .stHit') || el).getBoundingClientRect();   // a crystal of the skill tree = its round middle
const mouse = (type, r, more) => new MouseEvent(type, { bubbles: true, cancelable: true, clientX: (r.left + r.right) / 2, clientY: (r.top + r.bottom) / 2, ...more });
const point = (type, x, y, more) => new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 77, pointerType: 'pad', ...more });
const fire = (el, e) => { const own = el.setPointerCapture; el.setPointerCapture = () => {}; try { el.dispatchEvent(e); } finally { delete el.setPointerCapture; if (el.setPointerCapture !== own) el.setPointerCapture = own; } };   // the browser knows no pointer of ours to hold on to
export const key = (code, k = code, more = {}, to = null) => (to || (doc.activeElement && doc.activeElement !== doc.body && seen(doc.activeElement) ? doc.activeElement : doc.body)).dispatchEvent(new KeyboardEvent('keydown', { key: k, code, bubbles: true, cancelable: true, ...more }));

export function createPadMenu({ sfx = () => {} } = {}) {
  // ---------- what lies over everything: the ring around the chosen thing, the line of buttons, a word to the player ----------
  const layer = doc.createElement('div'); layer.id = 'padLayer'; layer.setAttribute('aria-hidden', 'true'); if ('popover' in layer) layer.popover = 'manual';
  const ring = doc.createElement('div'), legend = doc.createElement('div'), note = doc.createElement('div'); ring.id = 'padRing'; legend.id = 'padLegend'; note.id = 'padNote'; ring.hidden = legend.hidden = note.hidden = true; layer.append(ring, legend, note); doc.body.append(layer);
  let host = null, noteT = 0, legendKey = '';
  const lift = over => { try { if (host !== over || !layer.matches(':popover-open')) { host = over; layer.hidePopover?.(); layer.showPopover?.(); } } catch { /* an old browser: it stays in the page, under the browser's own dialogs */ } };

  let win = null, root = null, cur = null, last = null, carry = null, hold = null, drag = null, since = 0, waitT = 0;
  function window() { for (const w of WINDOWS) for (const el of doc.querySelectorAll(w.root)) if (w.shown ? el.style.display === w.shown : seen(el)) { w.el = el; return w; } return null; }

  const clipped = (el, r) => { for (let p = el.parentElement; p && p !== root?.parentElement; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowY + s.overflowX)) return false; if (/hidden|clip/.test(s.overflowY)) { const b = p.getBoundingClientRect(); if (r.right < b.left || r.left > b.right || r.bottom < b.top || r.top > b.bottom) return true; } } return false; };
  function things() {
    if (carry) { const all = [...doc.querySelectorAll('.dropCan')].filter(e => e !== carry.el && seen(e)); const small = all.filter(e => e.matches('.socket')); return (small.length ? small : all); }
    return [...root.querySelectorAll(REACHABLE)].filter(e => { if (e.disabled || e.type === 'hidden' || e.type === 'file' || e.closest('[inert]') || !seen(e)) return false; const r = boxOf(e); return r.width > 3 && r.height > 3 && !clipped(e, r); });
  }
  const isOn = b => b.getAttribute('aria-selected') === 'true' || b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on');
  const rule = el => el && ITEMS.find(i => el.matches(i.on)) || null;

  // ---------- choosing ----------
  function hover(el, on) {
    const r = boxOf(el), x = r.right - Math.min(6, r.width * .1), y = r.top + Math.min(6, r.height * .1);
    for (const [a, b] of on ? [['pointerover', 1], ['pointerenter', 0], ['mouseover', 1], ['mouseenter', 0]] : [['pointerout', 1], ['pointerleave', 0], ['mouseout', 1], ['mouseleave', 0]]) el.dispatchEvent(new (a.startsWith('p') ? PointerEvent : MouseEvent)(a, { bubbles: !!b, cancelable: !!b, clientX: x, clientY: y, pointerType: 'pad' }));
  }
  const still = () => !!win?.quiet && root.matches(win.quiet);          // a window that makes its own sounds
  function choose(el, { quiet = false, scroll = true } = {}) {
    if (el === cur) return; if (cur?.isConnected && !carry) hover(cur, false); cur = el; legendKey = ''; if (!el) { ring.hidden = true; return; }
    if (scroll) into(el); last = boxOf(el);
    if (carry) { moveTo(el); } else { if (el.focus) el.focus({ preventScroll: true }); hover(el, true); }
    if (!quiet && !still()) sfx('uiMove|cardTick', { volume: .55 });
  }
  function into(el) {   // only the boxes that are meant to be scrolled, never the page itself
    for (let p = el.parentElement; p && p !== root.parentElement; p = p.parentElement) {
      const s = getComputedStyle(p), b = p.getBoundingClientRect(), r = boxOf(el), k = p.currentCSSZoom || 1, m = p.clientHeight > 320 ? 58 : 14;   // room for a button that sticks to the bottom
      if (/auto|scroll/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 2) { if (r.top < b.top + m) p.scrollTop -= (b.top + m - r.top) / k; else if (r.bottom > b.bottom - m) p.scrollTop += (r.bottom - b.bottom + m) / k; }
      if (/auto|scroll/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 2) { if (r.left < b.left + m) p.scrollLeft -= (b.left + m - r.left) / k; else if (r.right > b.right - m) p.scrollLeft += (r.right - b.right + m) / k; }
    }
  }
  const wishes = () => (win.at || '').split(/,(?![^(]*\))/).map(q => q.trim()).filter(Boolean); let early = false;   // early = what should be chosen first isn't there yet (cards still being dealt)
  function first(list) {
    const a = doc.activeElement, mine = a && a !== doc.body && list.includes(a) && !a.matches('.close,[aria-label=Close]'), want = wishes(); early = false;
    if (mine && (!want.length || a.matches(win.at))) return a;                    // the window has chosen by itself
    for (const [i, q] of want.entries()) { const hit = list.find(e => e.matches(q)); if (hit) { early = i > 0; return hit; } }
    early = want.length > 0; if (mine) return a;
    const tabs = win.tabs ? list.filter(e => e.matches(win.tabs)) : [];   // nothing but the tabs: the open one
    return list.find(e => !e.matches('.close,[aria-label=Close],[aria-label=Resume]') && !tabs.includes(e)) || tabs.find(isOn) || list[0] || null;
  }
  // The window drew itself again: the same thing if it is still there, else whatever stands where it stood
  const nameOf = el => el.id || el.dataset?.id || '';
  function again() {
    const list = things(); if (!list.length) return choose(null); if (!last) return choose(first(list), { quiet: true });
    const id = again.id, same = id && list.find(e => nameOf(e) === id); choose(same || list[closest(last, list.map(boxOf))], { quiet: true });
  }

  // ---------- doing ----------
  const click = el => el.click ? el.click() : el.dispatchEvent(mouse('click', boxOf(el)));
  function startCarry(el) {
    const r = boxOf(el), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; hover(el, false); fire(el, point('pointerdown', x, y)); dispatchEvent(point('pointermove', x, y - 12));
    if (!doc.querySelector('.dragGhost')) { dispatchEvent(point('pointercancel', x, y)); return; }
    carry = { el, x, y }; const list = things(); cur = null; if (!list.length) return endCarry(false); choose(list.find(e => e.matches('.socket:not(.full)')) || list[0], { quiet: true }); sfx('itemNew|pickup');
  }
  const moveTo = el => { const r = boxOf(el); carry.x = (r.left + r.right) / 2; carry.y = (r.top + r.bottom) / 2; dispatchEvent(point('pointermove', carry.x, carry.y)); };
  function endCarry(drop) { const c = carry; carry = null; again.id = ''; last = c.el.isConnected ? boxOf(c.el) : last; cur = null; dispatchEvent(point(drop ? 'pointerup' : 'pointercancel', c.x, c.y)); again(); }
  function takeOff(el) {   // the weapon in his hand, dropped on the Bag
    const r = boxOf(el), to = doc.getElementById('bag'); if (!to || !seen(to)) return; const b = to.getBoundingClientRect(), x = (b.left + b.right) / 2, y = (b.top + b.bottom) / 2;
    hover(el, false); fire(el, point('pointerdown', (r.left + r.right) / 2, (r.top + r.bottom) / 2)); dispatchEvent(point('pointermove', x, y)); dispatchEvent(point('pointerup', x, y));
  }
  function act(el, how) {
    again.id = nameOf(el); last = boxOf(el);
    if (how === 'none') return; if (how === 'write') return write(el);
    if (how === 'double') el.dispatchEvent(mouse('dblclick', last)); else if (how === 'right') el.dispatchEvent(mouse('contextmenu', last, { button: 2 }));
    else if (how === 'leftHand') el.dispatchEvent(mouse('dblclick', last, { shiftKey: true }));
    else if (how === 'carry') startCarry(el); else if (how === 'takeOff') takeOff(el);
    else if (how === 'hold') { hold = el; fire(el, point('pointerdown', (last.left + last.right) / 2, (last.top + last.bottom) / 2)); }
    else click(el);
    if (el.matches('.lSlot')) { const fits = root.querySelector('#bag.picking .slot.fits'); if (fits) { cur = null; choose(fits, { quiet: true }); } }   // the left hand asks for a weapon: over to the first that fits
  }
  function write(el) { if (el.type === 'password') return; const from = { win, root }; board.open(el, () => { win = from.win; root = from.root; cur = null; last = boxOf(el); again.id = nameOf(el); const go = el.closest('.opName')?.querySelector('.opGo'); again(); if (go) choose(go, { quiet: true }); }); }
  function back() {
    if (win.stay && !board.on) return; if (!still()) sfx('uiBack|ribbon');
    if (board.on) return board.close();
    if (win.back) { const b = [...root.querySelectorAll(win.back)].find(e => seen(e) && !e.disabled); if (b) click(b); return; }
    if (root.localName === 'dialog') { const e = new Event('cancel', { cancelable: true }); if (root.dispatchEvent(e) && root.open) root.close(); return; }
    key('Escape');
  }
  // One value of a slider or a list, sideways
  function nudge(el, by) {
    if (el.localName === 'select') { const n = el.selectedIndex + by; if (n < 0 || n >= el.options.length) return true; el.selectedIndex = n; }
    else if (el.type === 'range') { const v = el.value; by > 0 ? el.stepUp() : el.stepDown(); if (el.value === v) return true; } else return false;
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true;
  }
  function turnPage(q, by) {
    const all = [...root.querySelectorAll(q)].filter(seen), on = all.findIndex(isOn); if (all.length < 2) return false;
    const next = all[(Math.max(0, on) + by + all.length) % all.length]; if (cur) hover(cur, false); cur = null; last = null; again.id = ''; click(next); sfx('uiMove|cardTick'); choose(first(things().filter(e => !e.matches(q))), { quiet: true }); return true;
  }
  let scroller = null, scrollAt = -9;
  function scrollBy(y, dt, now) {
    if (now - scrollAt > .4) { const can = e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY); scroller = null; for (let p = cur; p && p !== root.parentElement; p = p.parentElement) if (can(p)) { scroller = p; break; } scroller ||= [root, ...root.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 4 && can(e)).sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0] || null; }
    scrollAt = now; if (scroller) scroller.scrollTop += y * STICK.scroll * dt / (scroller.currentCSSZoom || 1);
  }
  // A drag that goes on as long as the stick is held: turning the hero, moving the map
  function pull(el, x, y) {
    if (!x && !y) { if (drag) { fire(drag.el, point('pointerup', drag.x, drag.y)); drag = null; } return; }
    if (!drag) { const r = el.getBoundingClientRect(); drag = { el, x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 }; fire(el, point('pointerdown', drag.x, drag.y)); }
    drag.x += x; drag.y += y; fire(drag.el, point('pointermove', drag.x, drag.y));
  }

  // ---------- the line of buttons at the bottom ----------
  function tell() {
    const r = rule(cur), say = r ? { ...(r.go !== 'none' ? { go: L.go } : {}), ...r.say } : { go: L.go }, rows = [];
    if (carry) rows.push(['south', L.here], ['east', L.cancel]);
    else if (board.on) rows.push(['south', L.go], ['west', L.erase], ['north', L.space], ['start', L.done]);
    else if (win.gate) return (legend.hidden = true);
    else if (win.talk) rows.push(['south', cur ? L.go : L.next], ['east', L.back]);
    else {
      if (say.go && cur) rows.push(['south', say.go]); if (say.side) rows.push(['left', ''], ['right', say.side]); if (say.other) rows.push(['west', say.other]); if (say.lift) rows.push(['north', say.lift]);
      if (win.tabs && [...root.querySelectorAll(win.tabs)].filter(seen).length > 1) rows.push(['l1', ''], ['r1', L.tabs]);
      if (win.tabs2 && [...root.querySelectorAll(win.tabs2)].filter(seen).length > 1) rows.push(['l2', ''], ['r2', L.tabs2]);
      if (win.map) rows.push(['stickL', L.move], ['r2', L.zoom]);
      if (win.back ? [...root.querySelectorAll(win.back)].some(seen) : !win.stay) rows.push(['east', root.querySelector('#bag.picking') ? L.cancel : L.back]);
    }
    const k = rows.join('|'); if (k === legendKey) return; legendKey = k; legend.hidden = !rows.length;
    legend.replaceChildren(...rows.map(([b, t]) => { const n = doc.createElement('span'), i = doc.createElement('i'); i.innerHTML = pic(b); n.append(i, t); n.classList.toggle('tight', !t); return n; }));
  }
  let pic = b => glyph(b);

  function leaveAll() { if (carry) endCarry(false); if (drag) pull(null, 0, 0); if (cur?.isConnected) hover(cur, false); if (hold) { fire(hold, point('pointerup', 0, 0)); hold = null; } }
  const api = {
    window, get on() { return !!win; }, get cur() { return cur; }, get carrying() { return !!carry; }, layer, set pic(f) { pic = f; legendKey = ''; },
    say(text, seconds = 5) { note.textContent = text; note.hidden = !text; noteT = seconds; lift(host); },
    rest() { if (win) { leaveAll(); win = root = cur = last = null; ring.hidden = legend.hidden = true; legendKey = ''; } },
    redraw() { legendKey = ''; },          // the signs changed
    // once a frame, also without a window: the word to the player leaves
    tick(dt) { if (noteT > 0 && (noteT -= dt) <= 0) note.hidden = true; },
    step(w, s, dt, now, scene) {
      if (w.el !== root) {
        if (carry) { carry = null; dispatchEvent(point('pointercancel', 0, 0)); } if (drag) pull(null, 0, 0); hold = null; win = w; root = w.el; cur = null; last = null; again.id = ''; since = now; legendKey = ''; waitT = .12;
        lift(root.closest?.('dialog[open]') || (root.localName === 'dialog' ? root : null));
      }
      win = w; waitT -= dt;
      if (w.gate) { ring.hidden = legend.hidden = true; if (s.any) key('Enter'); return; }
      if (carry && !carry.el.isConnected) { carry = null; cur = null; }
      if (cur && (!seen(cur) || cur.disabled || !carry && !root.contains(cur))) cur = null;
      if (!cur) { last ? again() : choose(first(things()), { quiet: true }); if (w.talk && cur) waitT = .35; }
      if (early && s.any) early = false; if (early && !carry) { const best = [...root.querySelectorAll(wishes()[0])].find(e => seen(e) && !e.disabled); if (best) { early = false; if (best !== cur) choose(best, { quiet: true }); } }
      // steps
      const step = w.map && !s.down.up && !s.down.down && !s.down.left && !s.down.right ? null : s.step;
      if (step && !(scene?.(s, w))) {
        const flat = step === 'left' || step === 'right';
        if (!(flat && cur && nudge(cur, step === 'left' ? -1 : 1))) if (cur && root.tfNext) { const to = root.tfNext(cur, step); if (to) choose(to); /* WATERMENUS: a window that knows its own lines */ } else { const list = things(), boxes = list.map(boxOf), i = cur ? nextTo(boxOf(cur), boxes, step) : closest(last || root.getBoundingClientRect(), boxes); if (i >= 0) choose(list[i]); }
      }
      // buttons
      const r = rule(cur);
      if (waitT <= 0) {
        if (board.on && !carry) { if (s.hit.west) board.erase(); if (s.hit.north) board.space(); if (s.hit.l2 || s.hit.l3) board.shift(); if (s.hit.start) { board.done(); return; } }
        if (s.hit.south) {
          if (carry) endCarry(true); else if (w.talk && !cur) { root.click(); } else if (cur) act(cur, r?.go || 'click'); else if (w.tap) root.click();
        } else if (s.hit.east) { carry ? endCarry(false) : back(); }
        else if (s.hit.west && r?.other && !carry) act(cur, r.other); else if (s.hit.north && r?.lift && !carry) act(cur, r.lift); else if (s.hit.north && w.north && !carry) { const b = [...root.querySelectorAll(w.north)].find(seen); if (b) click(b); }
        else if (s.hit.start && !carry) back(); else if (s.hit.select && w.map) back();
        else if ((s.hit.l1 || s.hit.r1) && !carry) { if (!scene?.(s, w) && w.tabs) turnPage(w.tabs, s.hit.l1 ? -1 : 1); }
        else if ((s.hit.l2 || s.hit.r2) && !carry && w.tabs2) turnPage(w.tabs2, s.hit.l2 ? -1 : 1);
      }
      if (hold && !s.down.south) { fire(hold, point('pointerup', 0, 0)); hold = null; }
      if (!root?.isConnected || w.el !== root) return;
      // sticks
      if (w.map) {
        const cv = root.querySelector('canvas'); if (s.left.far) pull(cv, -s.left.x * STICK.mapPan * dt, -s.left.y * STICK.mapPan * dt); else pull(cv, 0, 0);
        const by = (s.down.r2 ? 1 : 0) - (s.down.l2 ? 1 : 0); zoomT = by ? zoomT - dt : 0; if (by && zoomT <= 0) { zoomT = .16; const b = root.querySelectorAll('.chartScale button')[by > 0 ? 2 : 0]; if (b && !b.disabled) click(b); }
      } else {
        const turn = w.turn && doc.querySelector(w.turn); if (turn && Math.abs(s.right.x) > Math.abs(s.right.y)) pull(turn, s.right.x * STICK.turn * dt, 0); else { if (drag) pull(null, 0, 0); if (s.right.far) scrollBy(s.right.y, dt, now); }
      }
      frame();
    },
    // Things on the fight screen: the cross goes from one to the next, confirm clicks (js/controls/padRun.js asks first whether nobody is fighting)
    soft(w, s) {
      if (w.el !== root) { root = w.el; win = w; cur = null; last = null; legendKey = ''; lift(null); }
      if (cur && !seen(cur)) cur = null; if (!cur) choose(first(things()), { quiet: true });
      if (s.step && (s.down.up || s.down.down || s.down.left || s.down.right)) { const list = things(), i = cur ? nextTo(boxOf(cur), list.map(boxOf), s.step) : 0; if (i >= 0) choose(list[i]); }
      if (s.hit.south && cur) { act(cur, 'click'); s.hit.south = false; }
      for (const k of ['up', 'down', 'left', 'right']) s.hit[k] = false; frame(true);
    },
  };
  let zoomT = 0;
  // the ring follows the thing, also while it grows or the page scrolls
  function frame(soft) {
    if (!cur || !seen(cur)) { ring.hidden = true; } else {
      const r = boxOf(cur), s = getComputedStyle(cur), slim = cur.type === 'range' ? 12 : 0, k = cur.currentCSSZoom || 1, round = cur.matches('.stNode') ? r.width / 2 : Math.min(Math.max(slim, (parseFloat(s.borderTopLeftRadius) || 0) * (s.borderTopLeftRadius.includes('%') ? r.width / 100 : k)), r.width / 2, r.height / 2), g = 5;
      ring.hidden = false; ring.style.cssText = `width:${r.width + g * 2}px;height:${r.height + g * 2}px;transform:translate(${r.left - g}px,${r.top - g}px);border-radius:${round + g}px`; last = r;
    }
    ring.classList.toggle('soft', !!soft); if (soft) legend.hidden = true; else { tell(); if (!legend.hidden) legend.classList.toggle('high', !!win?.talk); }
  }
  return api;
}
