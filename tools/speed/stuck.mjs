// BREAKS THE LOADING ON PURPOSE and checks that nobody is ever left in front of a frozen bar (js/report/rescue.js).
//   node tools/speed/stuck.mjs [case ...]     --shot case file.png
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'); import http from 'http'; import fs from 'fs'; import path from 'path';
const root = new URL('../..', import.meta.url).pathname, THREE = process.env.THREE_DIR || '/home/claude/cdn/node_modules/three';
const MT = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const F = '/js/ui/wholeScreen.js', L = 'loads', B = /blocking/, W = /didn’t arrive/;
// name: [what goes wrong, link, what must happen]. n = how often this file was asked for
const CASES = {
  plain: [null, '', L], demo: [null, '?demo', L], together: [null, '?demo&town', L], keep: [null, '?play&zone=drownedKeep', L],
  'blocked': [(u, n) => u === F && 'abort', '', B], 'blocked, demo': [(u, n) => u === F && 'abort', '?demo', B], 'blocked, together': [(u, n) => u === F && 'abort', '?demo&town', B],
  'fails once': [(u, n) => u === F && n === 1 && 503, '', L], 'fails twice': [(u, n) => u === '/js/game/combat.js' && n <= 2 && 503, '?demo', L], 'always fails': [(u, n) => u === '/js/game/combat.js' && 503, '', W],
  'hangs once': [(u, n) => u === '/js/game/combat.js' && n === 1 && 'hang', '', L], 'three blocked': [(u, n) => u === 'three' && 'abort', '', B], 'three hangs once': [(u, n) => u === 'three' && n === 1 && 'hang', '', L],
  'style hangs once': [(u, n) => u === '/css/coop.css' && n === 1 && 'hang', '', L], 'no 3D': ['nogl', '', /3D graphics/], 'offline later': [(u, n) => /\/js\/game\//.test(u) && 'abort', '', B],
};
const shot = process.argv.indexOf('--shot'), only = shot > 0 ? [process.argv[shot + 1]] : process.argv.slice(2); let bad = 0;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const srv = http.createServer((r, s) => { const f = path.join(root, decodeURIComponent(r.url.split('?')[0]).replace(/^\/tidefall\//, '/').replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); s.end(d); }); }); await new Promise(r => srv.listen(0, r));
for (const [name, [wrong, link, want]] of Object.entries(CASES)) {
  if (only.length && !only.includes(name)) continue; const cx = await b.newContext({ viewport: shot > 0 ? { width: 1280, height: 640 } : { width: 480, height: 270 } }), p = await cx.newPage(), asked = {}; let loads = 0; p.on('framenavigated', () => loads++);
  if (wrong === 'nogl') await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await p.route('**/*', async r => {
    const U = new URL(r.request().url()), cdn = U.host === 'cdn.jsdelivr.net', u = cdn ? (/three\.module\.js/.test(U.pathname) ? 'three' : U.pathname) : U.pathname.replace(/^\/tidefall/, ''); asked[u] = (asked[u] || 0) + 1;
    const x = typeof wrong === 'function' && wrong(u, asked[u]); if (x === 'hang') return; if (x === 'abort') return r.abort('blockedbyclient'); if (x) return r.fulfill({ status: x, body: '' });
    if (cdn) return r.fulfill({ body: fs.readFileSync(U.pathname.replace(/^\/npm\/three@[\d.]+\//, THREE + '/')), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });
    if (U.host.startsWith('localhost')) return r.continue(); return r.abort();
  });
  const t0 = Date.now(); await p.goto(`http://localhost:${srv.address().port}/tidefall/${link}`, { waitUntil: 'commit' }); let end = '';
  while (!end && Date.now() - t0 < 110000) { await new Promise(r => setTimeout(r, 700)); end = await p.evaluate(() => { const l = document.getElementById('load'), h = l?.querySelector('.ldHelp'); return h ? h.innerText.replace(/\s+/g, ' ') : document.body && !l && globalThis.tfStyles ? 'loads' : ''; }).catch(() => ''); }
  const ok = want instanceof RegExp ? want.test(end) : end === want; if (!ok) bad++; if (shot > 0) await p.screenshot({ path: process.argv[shot + 2] });
  console.log((ok ? 'ok    ' : 'WRONG ') + name.padEnd(19), Math.round((Date.now() - t0) / 1000) + 's', loads > 1 ? `started over ${loads - 1}x` : '', want === L && ok ? '' : end || 'still a frozen bar'); await cx.close();
}
console.log(bad ? bad + ' wrong' : 'all good'); await b.close(); srv.closeAllConnections?.(); srv.close(); process.exit(bad ? 1 : 0);
