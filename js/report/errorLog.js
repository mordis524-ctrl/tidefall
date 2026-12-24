// WHAT WENT WRONG: remembers the last errors for "Report a problem" (js/ui/report.js). Nothing is sent anywhere.
// A plain script, loaded before the game (index.html), so it is there even when the game itself never starts.
(() => {
  const list = [], KEEP = 10, clean = t => String(t ?? '').replace(/https?:\/\/[^\s/]+\/(tidefall\/)?/g, '').replace(/[?&][^\s:)'"]*/g, '').slice(0, 260);   // no addresses, no passwords out of a link
  const spot = stack => { const m = String(stack || '').match(/([\w.-]+\.js)[^\s:)]*:(\d+)/g); return m ? m.slice(0, 3).map(s => s.replace(/\?[^:]*/, '')).join(' < ') : ''; };
  function add(kind, text, where = '') {
    text = clean(text); where = clean(where); const old = list.find(e => e.text === text && e.where === where), now = Date.now();
    if (old) { old.times++; old.last = now; return; }
    list.push({ kind, text, where, first: now, last: now, times: 1 }); if (list.length > KEEP) list.splice(3, 1);   // the first three stay: they are often the reason for the rest
    if (kind === 'error' && document.getElementById('load')) setTimeout(offer, 6000);
  }
  addEventListener('error', e => { const t = e.target; if (t && t !== window && (t.src || t.href)) add('file', 'Did not load: ' + (t.src || t.href)); else add('error', e.message, spot(e.error?.stack) || (e.filename || '').split('/').pop() + ':' + e.lineno); }, true);
  addEventListener('unhandledrejection', e => add('error', e.reason?.message || e.reason, spot(e.reason?.stack)));
  const say = console.error; console.error = function (...a) { try { const er = a.find(x => x instanceof Error); add('game', a.map(x => x instanceof Error ? x.message : typeof x === 'object' ? '' : x).join(' '), spot(er?.stack)); } catch { /* never in the way */ } return say.apply(this, a); };
  const open = why => import(new URL('js/ui/report.js', document.baseURI)).then(m => m.openReport({ why })).catch(() => {});
  // the graphics card gave up: the picture stands still for good, so say it
  document.addEventListener('webglcontextlost', e => { if (e.target.isConnected && e.target.width > 300) { add('error', 'The graphics card stopped (webglcontextlost)'); setTimeout(() => open('picture'), 600); } }, true);
  // stuck on the loading screen: a small button on it
  function offer() {
    const l = document.getElementById('load'); if (!l || l.style.opacity === '0' || l.matches('.go,.door') || document.getElementById('door') || document.getElementById('coopLobby') || l.querySelector('.ldStuck')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ldStuck'; b.textContent = 'Stuck? Report a problem'; b.style.cssText = 'position:absolute;right:20px;top:20px;padding:10px 18px;border-radius:14px;border:2px solid #7fe0cf;background:#0b2442e6;color:#f4fffd;font:700 16px Nunito,system-ui,sans-serif;cursor:pointer';
    b.onclick = () => open('stuck'); l.append(b);
  }
  setTimeout(offer, 90000);
  globalThis.tfErrors = { list, add, since: Date.now() };
})();
