// NEVER STUCK ON THE LOADING SCREEN. One file of the game that doesn't arrive used to stop the bar for good, without a word.
// Now: it looks for the missing file, fetches it again and starts over by itself (twice at most). If that doesn't help it says what is
// wrong in plain words, with a button. A plain script, loaded before the game (index.html), because the game itself may be what is missing.
// Checks: tools/speed/stuck.mjs breaks the loading on purpose.
(() => {
  const KEY = 'tf_rescue', TRIES = 2, QUIET = 25, WAIT = 12000, load = () => document.getElementById('load');
  const tries = () => { try { return +sessionStorage.getItem(KEY) || 0; } catch { return TRIES; } }, note = n => { try { n ? sessionStorage.setItem(KEY, n) : sessionStorage.removeItem(KEY); } catch { /* storage blocked */ } };
  const short = u => u.replace(new URL('.', document.baseURI).href, '').replace(/^https?:\/\//, '').split('?')[0];
  // still loading, and nobody is being waited for (the password, the co-op lobby, "Click to begin")
  const covered = () => { const l = load(); return !!l && l.style.opacity !== '0' && !l.matches('.go,.door') && !document.getElementById('door') && !document.getElementById('coopLobby'); };
  let busy = false;

  // ---------- which file is it? Reads the game's own scripts from the first one on, the way the browser does ----------
  async function get(url, cache) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), WAIT);
    try { const r = await fetch(url, { cache, signal: stop.signal }); if (!r.ok) return { bad: 'server' }; return { text: await r.text() }; } catch { return { bad: stop.signal.aborted ? 'slow' : 'blocked' }; } finally { clearTimeout(t); }
  }
  async function look(cache) {
    const map = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, seen = new Set(), queue = [], bad = [];
    const add = (name, from) => { let u = null; if (/^\.{0,2}\//.test(name)) u = new URL(name, from).href; else for (const k in map) if (name === k || (k.endsWith('/') && name.startsWith(k))) u = map[k] + name.slice(k.length); if (u && !seen.has(u)) { seen.add(u); queue.push(u); } };
    add('./js/main.js', document.baseURI);
    const first = /\/js\/(main|world|game\/start)\.js$/, worker = async () => {
      for (;;) {
        const u = queue.shift(); if (!u) { if (!running) return; await new Promise(r => setTimeout(r, 20)); continue; }
        running++; let r = await get(u, cache); if (r.bad) r = await get(u, 'reload');   // 'reload' = past the browser's own copy, which may be the broken one
        if (r.bad) bad.push({ url: u, why: r.bad });
        else { const code = r.text; for (const m of code.matchAll(/(?:^|[;}\s])(?:import|export)\s[^'"();]*?from\s*['"]([^'"]+)['"]|(?:^|[;\s])import\s*['"]([^'"]+)['"]/g)) add(m[1] || m[2], u);
          if (first.test(u)) for (const m of code.matchAll(/import\(['"]([^'"]+)['"]\)/g)) if (!/lobby|gate|opening|demo|island|land\/|ambience|mapGame/.test(m[1])) add(m[1], u); }
        running--;
      }
    }; let running = 0;
    await Promise.all(Array.from({ length: 12 }, worker)); return bad;
  }

  // ---------- in plain words ----------
  function tell(title, text) {
    const l = load(); if (!l || l.querySelector('.ldHelp')) return; const b = document.createElement('div'); b.className = 'ldHelp'; b.setAttribute('role', 'alertdialog'); b.setAttribute('aria-label', title);
    b.innerHTML = `<style>.ldHelp{position:absolute;left:50%;top:54%;transform:translate(-50%,-50%);box-sizing:border-box;width:min(560px,calc(100% - 32px));max-height:calc(100% - 32px);overflow:auto;padding:26px 28px;border-radius:24px;text-align:center;color:#eafcff;font:18px/1.5 Nunito,system-ui,sans-serif;background:linear-gradient(#123a5cf2,#0b2442f2);border:2px solid #7fe0cf;box-shadow:0 0 0 5px #0a1c36,0 18px 50px #000a;user-select:text;-webkit-user-select:text}
.ldHelp h2{margin:0 0 10px;font:700 28px/1.2 Fraunces,Georgia,serif;color:#ffd98a}.ldHelp p{margin:0 0 18px;overflow-wrap:anywhere}.ldHelp button{margin:4px;padding:12px 22px;border-radius:14px;border:2px solid #0a1c36;background:linear-gradient(#ffe3a0,#f3b64c);color:#2a1a05;font:800 18px Nunito,system-ui,sans-serif;cursor:pointer}.ldHelp button+button{background:#0b2442;border-color:#4d9fb0;color:#eafcff}.ldHelp button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.ldStuck{display:none!important}</style><h2></h2><p></p><button type="button">Try again</button><button type="button">Report a problem</button>`;
    b.querySelector('h2').textContent = title; b.querySelector('p').textContent = text; const [again, report] = b.querySelectorAll('button');
    again.onclick = () => { note(0); location.reload(); }; report.onclick = () => import(new URL('js/ui/report.js', document.baseURI)).then(m => m.openReport({ why: 'stuck' })).catch(() => {});
    l.append(b); again.focus();
  }
  function explain(bad) {
    if (navigator.onLine === false) return tell('You’re offline', 'The game can’t reach the internet right now. Check your connection, then try again. Your heroes are safe.');
    const b = bad.find(x => x.why === 'blocked') || bad[0]; globalThis.tfErrors?.add('file', 'Missing: ' + bad.slice(0, 4).map(x => short(x.url) + ' (' + x.why + ')').join(', '));
    if (!b) return tell('The game got stuck', 'Everything arrived, but it still didn’t start. Try again. If it keeps happening, send us a report. Your heroes are safe.');
    if (b.why === 'blocked') return tell('Something is blocking the game', `Your browser didn’t let one file through: ${short(b.url)}. That is almost always an ad blocker. Turn it off for this page, then try again. Your heroes are safe.`);
    tell('One file didn’t arrive', `The game is still waiting for ${short(b.url)}. The connection may be slow or the website busy. Give it a minute, then try again. Your heroes are safe.`);
  }

  async function rescue() {
    if (busy || !covered()) return; busy = true; const n = tries();
    const bad = await look(n ? 'reload' : 'default'); if (!covered()) { busy = false; return; }
    if (!bad.length && n < TRIES) { note(n + 1); location.reload(); return; }   // it is here now: start over
    explain(bad);
  }

  // ---------- when? ----------
  const lost = /dynamically imported module|importing a module script|module script failed/i;
  addEventListener('unhandledrejection', e => { const t = String(e.reason?.message || e.reason); if (lost.test(t)) rescue(); else gl(t); });
  addEventListener('error', e => { const t = String(e.message); if (e.target?.type === 'module' || lost.test(t)) rescue(); else gl(t); }, true);   // a script that stops at its very first lines says it here, not above
  function gl(t) { if (/creating webgl context/i.test(t) && covered()) tell('3D graphics didn’t start', 'Your browser couldn’t start its 3D graphics. Close other tabs and games, restart the browser, and make sure “hardware acceleration” is on in its settings. Then try again. Your heroes are safe.'); }
  // nothing new for a long while, before the game's own code runs (--k .46): a file hangs. Only while this tab is looked at and the browser isn't busy.
  let count = 0, still = 0, last = Date.now();
  const watch = setInterval(() => {
    const now = Date.now(), gap = now - last; last = now;
    if (!load()) { clearInterval(watch); note(0); return; }
    if (!covered() || document.hidden || gap > 2500 || +load().style.getPropertyValue('--k') >= .455) { still = 0; return; }
    const c = performance.getEntriesByType('resource').length; if (c !== count) { count = c; still = 0; } else if (++still === QUIET) rescue();
  }, 1000);
})();
