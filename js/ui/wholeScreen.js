// This file must never be called fullscreen.js: ad blockers throw that name away on github.io (scam pages use it), and then the whole game
// can't start. It happened to the owner on Dec 24. Check names with tools/speed/adblock.mjs.
// FULL SCREEN: a button in Settings (also from the title) and in the pause menu. F11 does its own thing and still works.
// Esc: browsers use it to leave full screen. Where they allow it (Chrome, Edge: navigator.keyboard.lock) Esc stays the game's own key,
// so it closes the Bag or opens the pause menu as always, and holding Esc leaves full screen. Everywhere else the Esc that leaves full
// screen does only that: no menu opens or closes with it.
// Going to another zone loads a new page, and every browser leaves full screen then. The game remembers it for this tab and goes back
// with the first click or key in the new place (browsers only allow it after one).
const doc = document, root = doc.documentElement, WISH = 'tf_full_screen', HOLD_MS = 450;
const store = v => { try { v ? sessionStorage.setItem(WISH, '1') : sessionStorage.removeItem(WISH); } catch { /* storage blocked */ } };
const wished = () => { try { return !!sessionStorage.getItem(WISH); } catch { return false; } };
const can = !!(doc.fullscreenEnabled && root.requestFullscreen), byKey = matchMedia('(display-mode: fullscreen)');
let locked = false, leaving = false, leftAt = -1e9, downAt = 0;

export const isFull = () => !!doc.fullscreenElement;
async function enter() {
  try {
    await root.requestFullscreen({ navigationUI: 'hide' }); store(true);
    if (navigator.keyboard?.lock) { await navigator.keyboard.lock(['Escape']); locked = isFull(); }
  } catch { store(false); }   // the browser said no
}
const toggle = () => isFull() ? doc.exitFullscreen().catch(() => {}) : enter();

function paint() {
  const full = isFull(), f11 = !full && byKey.matches;   // F11 can only be left with F11
  for (const [id, on, off] of [['setFull', 'Full screen: on', 'Full screen: off'], ['pFull', 'Leave full screen', 'Full screen']]) {
    const b = doc.getElementById(id); b.textContent = full || f11 ? on : off; b.setAttribute('aria-pressed', id === 'setFull' && (full || f11)); b.disabled = f11; b.title = f11 ? 'Press F11 to leave' : '';
  }
}
function esc(e) {
  if (e.key !== 'Escape' || !e.isTrusted) return;
  const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (e.type === 'keyup') {   // a short press is the game's Esc; a long one left full screen
    if (downAt && performance.now() - downAt < HOLD_MS && isFull()) { stop(); (doc.activeElement || doc.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true })); }
    downAt = 0; return;
  }
  if (locked && isFull()) { if (doc.querySelector('dialog:modal')) { if (e.repeat) stop(); return; } if (!e.repeat) downAt = performance.now(); stop(); return; }   // the browser's own dialogs close by themselves
  if (isFull() || performance.now() - leftAt < 350 || (e.repeat && downAt)) stop();
}

export function initFullScreen() {
  for (const b of doc.querySelectorAll('[data-full]')) b.hidden = !can;
  if (!can) return;
  for (const id of ['setFull', 'pFull']) doc.getElementById(id).addEventListener('click', toggle);
  doc.addEventListener('fullscreenchange', () => { if (!isFull()) { locked = false; navigator.keyboard?.unlock?.(); leftAt = performance.now(); if (!leaving) store(false); } paint(); });
  byKey.addEventListener('change', paint);
  addEventListener('beforeunload', () => { leaving = true; });
  addEventListener('keydown', esc, true); addEventListener('keyup', esc, true);
  if (wished()) {   // he came here from another zone in full screen
    const again = e => { if (e.key === 'Escape') { store(false); off(); } else if (navigator.userActivation?.isActive ?? true) { off(); enter(); } };
    const off = () => { for (const t of ['pointerup', 'keydown']) removeEventListener(t, again, true); };
    for (const t of ['pointerup', 'keydown']) addEventListener(t, again, true);
  }
  paint();
}
