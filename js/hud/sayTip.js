// SAY IT (switch smallFixes): point at anything that has something to say, and a bubble in big letters says it. It takes the place of the browser's own
// little gray labels: every `title` on the page is shown here instead. The ability bar has a bubble of its own (js/hud/abilityTip.js).
//   createSayTips({ spots, blocked })
//     spots = [[css selector, () => [name, text]], ...]: parts of the fight screen that let clicks through to the world. Only their place counts.
//     blocked() = true while a window is open: then the spots rest, titles still work
const WAIT = 220;   // ms over it before the bubble opens
export function createSayTips({ spots = [], blocked = () => false }) {
  const tip = document.createElement('div'); tip.className = 'abTip sayTip'; tip.hidden = true; tip.style.zIndex = 60; document.body.append(tip);
  const css = document.createElement('style'); css.textContent = '.sayTip::after{display:none}.sayTip p{white-space:pre-line}.sayTip h4+p:empty{display:none}'; document.head.append(css);
  let at = null, soon = 0;
  const close = () => { clearTimeout(soon); at = null; tip.hidden = true; };
  function show(box, name, text) {
    const h = document.createElement('h4'), p = document.createElement('p'); h.textContent = name || ''; p.textContent = text || ''; tip.replaceChildren(...(name ? [h] : []), p); tip.hidden = false;
    const w = tip.offsetWidth, t = tip.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, (box.left + box.right) / 2 - w / 2)), up = box.top - t - 14;
    tip.style.left = x + 'px'; tip.style.top = (up > 8 ? up : Math.min(innerHeight - t - 8, box.bottom + 14)) + 'px';
  }
  function open(key, box, words) { if (key === at) return; close(); at = key; soon = setTimeout(() => { const [n, t] = words() || []; if (n || t) show(box(), n, t); }, WAIT); }
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (e.buttons) return close();
    const el = e.target.closest?.('[title],[data-say]');
    if (el && el.tagName !== 'CANVAS' && !el.closest('#abil')) {
      const t = el.getAttribute('title'); if (t !== null) { if (t) { el.dataset.say = t; if (!el.getAttribute('aria-label') && !el.textContent.trim()) el.setAttribute('aria-label', t); } else delete el.dataset.say; el.removeAttribute('title'); if (at === el) at = null; }
      if (el.dataset.say) return open(el, () => el.getBoundingClientRect(), () => el.isConnected ? ['', el.dataset.say] : null);
    }
    if (!blocked() && !e.target.closest?.('button,#abil')) for (const [css_, words] of spots) for (const q of document.querySelectorAll(css_)) {
      const r = q.getBoundingClientRect(); if (r.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom && q.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true })) return open(q, () => q.getBoundingClientRect(), words); }
    if (at) close();
  }, true);
  for (const ev of ['pointerdown', 'wheel', 'blur', 'keydown']) addEventListener(ev, close, true);
  return { close, tip };
}
