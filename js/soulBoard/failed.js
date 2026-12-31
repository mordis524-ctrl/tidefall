// THE SOUL BOARD COULDN'T BE BUILT (switch `soulBoard`): its page says so, and why, instead of showing the old Souls page without a word. js/game/start.js puts it in G.soulBoard. It loads nothing itself.
export function failedPage(error) {
  console.warn('The soul board could not be built', error); document.getElementById('soulBoardPage')?.remove();
  const why = String(error?.message || error || 'Unknown').slice(0, 300), card = /webgl/i.test(why), el = document.createElement('div'); el.id = 'soulBoardPage'; el.className = 'screen'; el.setAttribute('aria-label', 'Souls');
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:8%;box-sizing:border-box;text-align:center;background:#02060b;color:#eaf6f7;font:500 24px/1.4 Figtree,Nunito,sans-serif';
  const line = (text, css) => { const p = document.createElement('p'); p.textContent = text; p.style.cssText = 'margin:0;max-width:34em;' + css; box.append(p); };
  line('The soul board couldn’t open', 'font-size:44px;color:#fff'); line(card ? 'Your browser didn’t give it the graphics card. Close other game tabs, then reload.' : 'Part of it didn’t load. Reload the page to try again.', ''); line('Reason: ' + why, 'font-size:20px;color:#a9cbd3'); el.append(box);
  const place = () => { el.style.cssText = el.classList.contains('hubPage') ? 'position:fixed;inset:0;z-index:1;display:block;width:auto;height:auto;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#02060b' : ''; };          // its own style sheet may be what didn't load
  new MutationObserver(place).observe(el, { attributes: true, attributeFilter: ['class'] }); document.body.append(el);
  return { failed: why, el, isOpen: false, open: place };
}
