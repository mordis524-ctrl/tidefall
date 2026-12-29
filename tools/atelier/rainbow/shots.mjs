// node shots.mjs out.png cols w h 'form:move:t:yaw:pitch:dist:ty' ...
import { createRequire } from 'module'; import fs from 'fs'; import http from 'http'; import path from 'path';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const [,, out, cols, w, h, place, ...L] = process.argv, root = '/home/claude/tidefall';
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }).listen(8790);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: '/home/claude/cdn/node_modules/three/' + r.request().url().split('three@0.170.0/')[1], contentType: 'text/javascript' }));
await p.goto(`http://localhost:8790/rainbow-boss-test.html?shots&place=${place}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
if (L[0] === 'len') console.log(JSON.stringify(await p.evaluate('window.lengths')));
else {
  const url = await p.evaluate(async ([L, cols]) => { const c = document.createElement('canvas'), s = document.querySelector('canvas'); c.width = s.width * cols; c.height = s.height * Math.ceil(L.length / cols); const g = c.getContext('2d'); L.forEach((l, i) => { const [f, m, t, ...r] = l.split(':'); window.show(f, m, +t, ...r.map(Number)); g.drawImage(s, i % cols * s.width, Math.floor(i / cols) * s.height); g.font = '20px sans-serif'; g.fillStyle = '#000'; g.fillText(m + ' ' + t, i % cols * s.width + 8, Math.floor(i / cols) * s.height + 22); }); return c.toDataURL('image/jpeg', .9); }, [L, +cols]);
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
}
await b.close(); srv.close();
