// CONTROLLER CHECKS: the real game in a browser without a window, its clock stepped by hand, with a pretend controller plugged in.
// Needs playwright and three@0.170.0 (BOT_MODULES = the folder that holds node_modules, BOT_CHROME = the browser).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { BUTTONS } from '../../js/data/controller.js';
const here = path.dirname(new URL(import.meta.url).pathname), root = path.resolve(here, '../..'), mods = process.env.BOT_MODULES || root;
const { chromium } = createRequire(path.join(mods, 'x.js'))('playwright'), three = path.join(mods, 'node_modules/three');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.ttf': 'font/ttf' };

function inPage(buttons) {
  const real = performance.now.bind(performance); let T = 1000, q = []; performance.now = () => T; window.requestAnimationFrame = f => q.push(f); window.cancelAnimationFrame = () => {};
  window.__real = real; window.__pump = (ms = 1000 / 30) => { T += ms; const l = q; q = []; for (const f of l) f(T); };
  const pad = { index: 0, id: 'pretend', mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), vibrationActuator: { type: 'dual-rumble', playEffect: (t, o) => { (window.__rumbles ||= []).push(o); return Promise.resolve('complete'); } } };
  let plugged = false; navigator.getGamepads = () => plugged ? [pad, null, null, null] : [null, null, null, null];
  window.__pad = { plug(on) { plugged = on; }, set(name, v) { const b = pad.buttons[buttons[name]]; b.value = v; b.pressed = v > 0; }, axes(...a) { a.forEach((v, i) => { if (v !== null) pad.axes[i] = v; }); }, rest() { pad.axes.fill(0); for (const b of pad.buttons) { b.value = 0; b.pressed = false; } } };
}
export async function open(query, { w = 1280, h = 720, keep = null, wait = true, during = null } = {}) {
  const server = http.createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'); fs.readFile(path.join(root, f), (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); }); });
  await new Promise(r => server.listen(0, r));
  const browser = await chromium.launch({ executablePath: process.env.BOT_CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const p = await browser.newPage({ viewport: { width: w, height: h } }), errors = [];
  p.on('pageerror', e => errors.push('PAGE ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (m.type() === 'error' && !/404|ERR_/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  await p.route('https://cdn.jsdelivr.net/**', r => { const f = new URL(r.request().url()).pathname.replace(/^\/npm\/three@[\d.]+\//, three + '/'); r.fulfill({ body: fs.readFileSync(f), contentType: 'text/javascript' }); });
  await p.addInitScript(inPage, BUTTONS); if (keep) await p.addInitScript(k => { for (const [a, b] of Object.entries(k)) if (localStorage.getItem(a) === null) localStorage.setItem(a, b); }, keep);
  const base = `http://localhost:${server.address().port}/`, g = {
    p, errors, base, browser,
    async go(q) { await p.goto(base + q); if (wait) await g.ready(); },
    // until the loading screen has gone: real waiting, the clock goes on a little each time
    async ready(max = 240) { const t = Date.now(); await p.evaluate(async () => { const c = await import(location.origin + '/js/core.js'); window.C = c; const r = c.renderer, rr = r.render; window.__draw = true; r.render = function (...a) { if (window.__draw) return rr.apply(r, a); }; });
      for (;;) { const gone = await p.evaluate(() => { window.__draw = true; window.__pump(1); const l = document.getElementById('load'); return !l || l.style.opacity === '0'; }).catch(() => false); if (gone) break; if (during) await during(g); if (Date.now() - t > max * 1000) throw Error('loading took too long ' + errors.join('\n')); await p.waitForTimeout(100); }
      await p.waitForTimeout(800); await p.evaluate(async () => { window.I = await import(location.origin + '/js/game/index.js'); }); await g.step(3); },
    step: (n = 1, draw = false) => p.evaluate(([n, draw]) => { window.__draw = draw; for (let i = 0; i < n; i++) window.__pump(); }, [n, draw]),
    // a press of a button, or holding it for some frames
    async tap(name, frames = 2, after = 4) { await p.evaluate(n => __pad.set(n, 1), name); await g.step(frames); await p.evaluate(n => __pad.set(n, 0), name); await g.step(after); },
    async taps(...names) { for (const n of names) await g.tap(n); },
    async stick(x, y, frames = 10) { await p.evaluate(([x, y]) => __pad.axes(x, y, null, null), [x, y]); await g.step(frames); await p.evaluate(() => __pad.axes(0, 0, null, null)); await g.step(1); },
    async flick(x, y, frames = 3) { await p.evaluate(([x, y]) => __pad.axes(null, null, x, y), [x, y]); await g.step(frames); await p.evaluate(() => __pad.axes(null, null, 0, 0)); await g.step(2); },
    plug: on => p.evaluate(on => __pad.plug(on), on), eval: (f, a) => p.evaluate(f, a), wait: ms => p.waitForTimeout(ms),
    // The picture as the player sees it. Short things (hover, fades) get a moment of real time first
    async shot(file) { await g.step(2, true); await p.waitForTimeout(450); await g.step(1, true); await p.waitForTimeout(150); await p.screenshot({ path: file, type: 'jpeg', quality: 90 }); },
    close: async () => { await browser.close(); server.close(); } };
  await g.go(query); return g;
}
